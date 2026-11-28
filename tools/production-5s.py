"""Resumable V13 film production, 5 seconds per durable checkpoint.
Prepare-only is default. Never renders without --start and explicit approval.
Persistent storage must be a real mounted Google Drive (not /content storage).
"""
import argparse,hashlib,json,os,shutil,subprocess,sys,time,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
FPS=24;TOTAL=1680;CHUNK=120;W=1920;H=1080;SPP=8
def sha(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
 return h.hexdigest()
def run(args,**kwargs):return subprocess.run(args,cwd=ROOT,check=True,**kwargs)
def digest():return run(['node','--input-type=module','-e',"import {bundleDigest} from './tools/lib/bundle-digest.mjs'; console.log(bundleDigest(process.cwd()))"],capture_output=True,text=True).stdout.strip()
def atomic_json(p,x):
 t=p.with_suffix(p.suffix+'.tmp')
 with t.open('w',encoding='utf-8') as f:json.dump(x,f,indent=2);f.flush();os.fsync(f.fileno())
 os.replace(t,p)
def inspect(p,n):
 try:
  v=json.loads(run(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,avg_frame_rate,pix_fmt,nb_read_frames,duration','-of','json',str(p)],capture_output=True,text=True).stdout)['streams'][0]
  return v['codec_name']=='h264' and v['width']==W and v['height']==H and v['r_frame_rate']==v['avg_frame_rate']=='24/1' and v['pix_fmt']=='yuv420p' and int(v['nb_read_frames'])==n and abs(float(v['duration'])-n/FPS)<.002
 except (OSError,subprocess.CalledProcessError,KeyError,ValueError,IndexError):return False
def copy_checked(src,dst):
 tmp=dst.with_suffix(dst.suffix+'.partial')
 with src.open('rb') as a,tmp.open('wb') as b:shutil.copyfileobj(a,b,1024*1024);b.flush();os.fsync(b.fileno())
 h=sha(src)
 if sha(tmp)!=h:raise RuntimeError('Persistent copy hash mismatch')
 os.replace(tmp,dst)
 if sha(dst)!=h:raise RuntimeError('Committed copy hash mismatch')
 return h
def ranges():return [(a,min(TOTAL,a+CHUNK)) for a in range(0,TOTAL,CHUNK)]
def checkpoint(storage,a,b):
 name=f'frames-{a:04d}-{b-1:04d}'
 return storage/(name+'.mp4'),storage/(name+'.json')
def verified(storage,a,b,h):
 video,meta=checkpoint(storage,a,b)
 if not video.is_file() or not meta.is_file():return False
 try:
  d=json.loads(meta.read_text())
  return d['bundle']==h and d['start']==a and d['endExclusive']==b and d['sha256']==sha(video) and inspect(video,b-a)
 except (OSError,KeyError,ValueError):return False
def main():
 p=argparse.ArgumentParser();p.add_argument('--start',action='store_true');p.add_argument('--approval',default='');p.add_argument('--storage',type=Path,default=Path('/content/drive/MyDrive/VerdantReliquary/V13/Production-24fps'));p.add_argument('--source',type=Path,default=Path('/content/Verdant_V13_Production.zip'));p.add_argument('--dry-run',action='store_true');args=p.parse_args()
 if args.dry_run:
  assert len(ranges())==14 and sum(b-a for a,b in ranges())==1680 and all(b-a==120 for a,b in ranges())
  print(json.dumps({'width':W,'height':H,'fps':FPS,'spp':SPP,'frames':TOTAL,'ranges':ranges(),'productionStarted':False}));return
 h=digest();print('BUILT_BUNDLE',h,flush=True)
 if not args.start:
  print('PREPARED ONLY; no animation rendering authorized.');return
 if args.approval!=h:raise RuntimeError('Explicit start approval must match built bundle SHA256')
 if os.environ.get('COLAB_GPU')!='1' or sys.platform!='linux':raise RuntimeError('Colab NVIDIA runtime required')
 drive=Path('/content/drive');storage=args.storage.resolve()
 if not os.path.ismount(drive) or not storage.is_relative_to((drive/'MyDrive').resolve()):raise RuntimeError('Mount Google Drive before starting. Temporary disk is NOT durable.')
 storage.mkdir(parents=True,exist_ok=True)
 # Durable source artifact; no silent replacement of another revision.
 if not args.source.is_file():raise RuntimeError('Production source archive missing')
 archive=storage/'Verdant_V13_Production.zip'
 if archive.exists() and sha(archive)!=sha(args.source):raise RuntimeError('Persistent source belongs to another revision')
 if not archive.exists():copy_checked(args.source,archive)
 # Separate revision/quality identity; completed segments are not mixed.
 identity=storage/'identity.json'
 expected={'bundle':h,'width':W,'height':H,'fps':FPS,'spp':SPP,'frames':TOTAL,'chunk':CHUNK,'sourceSHA256':sha(archive)}
 if identity.exists() and json.loads(identity.read_text())!=expected:raise RuntimeError('Checkpoint identity mismatch')
 atomic_json(identity,expected)
 run(['node','tools/colab-preflight.mjs'])
 lock=ROOT/'out'/'.production-5s.lock';lock.parent.mkdir(exist_ok=True)
 try:
  fd=os.open(lock,os.O_CREAT|os.O_EXCL|os.O_WRONLY);os.write(fd,str(os.getpid()).encode());os.close(fd)
 except FileExistsError:raise RuntimeError('Production lock exists; inspect process before resuming')
 work=ROOT/'out'/'production-5s';work.mkdir(exist_ok=True)
 try:
  completed=[];status=storage/'status.json'
  for a,b in ranges():
   if digest()!=h:raise RuntimeError('Build changed during production')
   v,m=checkpoint(storage,a,b)
   if verified(storage,a,b,h):
    completed.append([a,b]);print('RESUMED_CHECKPOINT',a,b,flush=True);continue
   # Recover an interrupted durable commit using its pre-written checksum.
   pending=m.with_suffix('.json.pending');partial=v.with_suffix('.mp4.partial')
   if pending.exists():
    try:
     record=json.loads(pending.read_text())
     candidate=v if v.exists() else partial
     if record['bundle']==h and record['start']==a and record['endExclusive']==b and candidate.exists() and sha(candidate)==record['sha256'] and inspect(candidate,b-a):
      if candidate!=v:os.replace(candidate,v)
      os.replace(pending,m)
      if verified(storage,a,b,h):
       completed.append([a,b]);print('RECOVERED_COMMIT',a,b,flush=True);continue
    except (OSError,ValueError,KeyError):pass
   # Preserve incomplete/corrupt artifacts without trusting them.
   for orphan in [v,m,pending,partial]:
    if orphan.exists():os.replace(orphan,orphan.with_name(orphan.name+'.unverified-'+str(time.time_ns())))
   atomic_json(status,{'phase':'rendering','completed':completed,'active':[a,b],'framesVerified':sum(y-x for x,y in completed),'total':TOTAL,'bundle':h})
   local=work/v.name
   if not inspect(local,b-a):
    local.unlink(missing_ok=True)
    run(['node','tools/render.mjs','--w',str(W),'--h',str(H),'--fps',str(FPS),'--spp',str(SPP),'--from',str(a),'--to',str(b),'--out',str(local),'--crf','14','--preset','medium','--extra','v8=1&q=final&probeSize=256&cool=0&restEvery=0','--timeout','900'])
   if not inspect(local,b-a):raise RuntimeError('Segment validation failed')
   checksum=sha(local)
   atomic_json(pending,{'bundle':h,'start':a,'endExclusive':b,'frames':b-a,'sha256':checksum,'bytes':local.stat().st_size,'fps':FPS,'width':W,'height':H,'spp':SPP})
   if copy_checked(local,v)!=checksum:raise RuntimeError('Local source changed during copy')
   os.replace(pending,m)
   if not verified(storage,a,b,h):raise RuntimeError('Durable checkpoint failed')
   completed.append([a,b]);atomic_json(status,{'phase':'checkpointed','completed':completed,'framesVerified':sum(y-x for x,y in completed),'total':TOTAL,'bundle':h})
   print('DURABLE_CHECKPOINT',a,b,checksum,flush=True)
  # Assemble locally from exact verified ranges, with no re-encoding.
  segments=[]
  for a,b in ranges():
   if not verified(storage,a,b,h):raise RuntimeError('Missing checkpoint before assembly')
   v,_=checkpoint(storage,a,b);local=work/v.name
   if not local.exists() or sha(local)!=sha(v):shutil.copy2(v,local)
   segments.append(str(local))
  film=work/'Verdant_Reliquary_V13_FHD24.mp4'
  run(['node','tools/assemble.mjs',str(film),*segments])
  report=work/'technical-report.json'
  run(['node','tools/verify-film.mjs',str(film),str(report),'24'])
  copy_checked(film,storage/film.name);copy_checked(report,storage/report.name)
  atomic_json(status,{'phase':'technical_candidate_complete','framesVerified':TOTAL,'total':TOTAL,'bundle':h,'sha256':sha(film),'visualApproval':False})
  print('FULL_FILM_VERIFIED',storage/film.name,flush=True)
 finally:lock.unlink(missing_ok=True)
if __name__=='__main__':main()
