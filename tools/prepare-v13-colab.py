from pathlib import Path
import argparse,os,sys,io,zipfile,base64,hashlib,json,shutil,subprocess as sp,time,urllib.request
p=argparse.ArgumentParser();p.add_argument('--archive',type=Path,default=Path('/content/Verdant_V13_Production.zip'));p.add_argument('--start',action='store_true');p.add_argument('--approval',default='');args=p.parse_args()
ROOT=Path('/content/verdant-v13-production')
ROOT.mkdir(exist_ok=True)
source=args.archive.resolve()
with zipfile.ZipFile(source) as z:
    manifest=json.loads(z.read('v13-manifest.json'))
    for name,h in manifest['files'].items():
        dst=(ROOT/name).resolve()
        assert dst.is_relative_to(ROOT.resolve())
        raw=z.read(name);assert hashlib.sha256(raw).hexdigest()==h
        if not dst.exists() or hashlib.sha256(dst.read_bytes()).hexdigest()!=h:
            dst.parent.mkdir(parents=True,exist_ok=True);dst.write_bytes(raw)
print('VERIFIED_SOURCE',manifest['bundleSHA256'],len(manifest['files']),flush=True)
def run(args,**kwargs):return sp.run(args,cwd=ROOT,check=True,**kwargs)
env=os.environ.copy()
env.pop('COLAB_CPU',None)
env.update(COLAB_GPU='1',ANGLE='vulkan',VITE_PORT='5193')
gpu=sp.check_output(['nvidia-smi','--query-gpu=name,driver_version,memory.total','--format=csv,noheader'],text=True).strip()
print('GPU',gpu,flush=True)
driver=gpu.splitlines()[0].split(',')[1].strip()
chrome=shutil.which('google-chrome-stable') or shutil.which('google-chrome')
if not chrome:
    run(['wget','-q','-O','/tmp/verdant-chrome.deb','https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb'])
    run(['apt-get','update','-qq'])
    run(['apt-get','install','-y','/tmp/verdant-chrome.deb'])
    chrome=shutil.which('google-chrome-stable') or shutil.which('google-chrome')
assert chrome
env['CHROME']=chrome
existing=Path('/content/verdant-v12b-live')
if not (ROOT/'node_modules').is_dir():
    if (existing/'node_modules').is_dir() and (existing/'package-lock.json').read_bytes()==(ROOT/'package-lock.json').read_bytes():
        (ROOT/'node_modules').symlink_to(existing/'node_modules',target_is_directory=True)
    else:run(['npm','ci'],env=env)
stage=Path('/content/verdant-nvidia-'+driver)
libs=stage/'usr/lib/x86_64-linux-gnu'
icd=stage/'nvidia_icd.json';egl=stage/'nvidia_egl.json'
if icd.is_file() and egl.is_file() and libs.is_dir():
    env.update(LD_LIBRARY_PATH=str(libs)+':'+env.get('LD_LIBRARY_PATH',''),VK_DRIVER_FILES=str(icd),VK_ICD_FILENAMES=str(icd),__EGL_VENDOR_LIBRARY_FILENAMES=str(egl))
def preflight():
    return sp.run(['node','tools/colab-preflight.mjs'],cwd=ROOT,env=env).returncode==0
if not preflight():
    run(['apt-get','update','-qq'])
    major=driver.split('.')[0]
    stage=Path('/content/verdant-nvidia-'+driver);stage.mkdir(exist_ok=True)
    for pkg in ['libnvidia-gl-'+major,'libnvidia-gpucomp-'+major]:
        info=sp.check_output(['apt-cache','madison',pkg],text=True)
        candidates=[x.split('|')[1].strip() for x in info.splitlines() if '|' in x and x.split('|')[1].strip().split('-')[0].removeprefix('1:')==driver]
        assert candidates, f'No matching NVIDIA graphics package: {driver} {pkg}'
        sp.run(['apt-get','download',pkg+'='+candidates[0]],cwd=stage,check=True)
    for deb in stage.glob('*.deb'):run(['dpkg-deb','-x',str(deb),str(stage)])
    libs=stage/'usr/lib/x86_64-linux-gnu'
    icd=stage/'nvidia_icd.json';icd.write_text(json.dumps({'file_format_version':'1.0.0','ICD':{'library_path':str(libs/'libGLX_nvidia.so.0'),'api_version':'1.3.0'}}))
    egl=stage/'nvidia_egl.json';egl.write_text(json.dumps({'file_format_version':'1.0.0','ICD':{'library_path':str(libs/'libEGL_nvidia.so.0')}}))
    env.update(LD_LIBRARY_PATH=str(libs)+':'+env.get('LD_LIBRARY_PATH',''),VK_DRIVER_FILES=str(icd),VK_ICD_FILENAMES=str(icd),__EGL_VENDOR_LIBRARY_FILENAMES=str(egl))
    assert preflight(),'GPU preflight failed'
assert json.loads((ROOT/'out/colab-gpu-preflight.json').read_text())['ok']
print('GPU_PREFLIGHT_PASSED',flush=True)


h=run(['node','--input-type=module','-e',"import {bundleDigest} from './tools/lib/bundle-digest.mjs'; console.log(bundleDigest(process.cwd()))"],capture_output=True,text=True).stdout.strip()
assert h==manifest['bundleSHA256']
run(['python','tools/production-5s.py','--dry-run'])
storage=Path('/content/drive/MyDrive/VerdantReliquary/V13/Production-24fps')
mounted=os.path.ismount('/content/drive') and Path('/content/drive/MyDrive').is_dir()
print('PERSISTENT_DRIVE_MOUNTED',mounted,flush=True)
if mounted:
    storage.mkdir(parents=True,exist_ok=True)
    test=storage/'.v13-write-probe'
    test.write_bytes(b'Verdant durable storage probe');assert test.read_bytes()==b'Verdant durable storage probe';test.unlink()
    dest=storage/'Verdant_V13_Production.zip'
    if dest.exists():assert hashlib.sha256(dest.read_bytes()).hexdigest()==hashlib.sha256(source.read_bytes()).hexdigest()
    elif dest.resolve()!=source:
        tmp=dest.with_suffix('.zip.partial');shutil.copyfile(source,tmp)
        assert hashlib.sha256(tmp.read_bytes()).hexdigest()==hashlib.sha256(source.read_bytes()).hexdigest()
        os.replace(tmp,dest);assert hashlib.sha256(dest.read_bytes()).hexdigest()==hashlib.sha256(source.read_bytes()).hexdigest()
    print('DURABLE_SOURCE_VERIFIED',str(dest),flush=True)
if not args.start:
    print('V13_PREPARED_NO_RENDER_STARTED',h,flush=True);sys.exit(0)
if args.approval!=h:raise RuntimeError('Explicit user start approval required')
if not mounted:raise RuntimeError('Mount Google Drive first; no temporary-disk-only production')
server=sp.Popen(['python','-m','http.server','5193','--bind','127.0.0.1','--directory',str(ROOT/'dist')],cwd=ROOT,stdout=sp.DEVNULL,stderr=sp.DEVNULL)
try:
    for _ in range(30):
        if server.poll() is not None:raise RuntimeError('server failed')
        try:urllib.request.urlopen('http://127.0.0.1:5193/',timeout=2).close();break
        except Exception:time.sleep(1)
    else:raise RuntimeError('server not ready')
    run(['python','tools/production-5s.py','--start','--approval',h,'--storage',str(storage),'--source',str(source)],env=env)
finally:
    server.terminate();server.wait(timeout=10)
