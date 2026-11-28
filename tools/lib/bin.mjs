import {readdir} from 'node:fs/promises';
import {delimiter,join} from 'node:path';
import {spawn} from 'node:child_process';
import {isFile} from './cli.mjs';

const win=process.platform==='win32';
const env=process.env;
const dirs=(env.PATH||'').split(delimiter).filter(Boolean);
const inPath=names=>dirs.flatMap(dir=>names.map(name=>join(dir,name)));

async function entries(root,prefix) {
  if(!root) return [];
  try {
    return (await readdir(root)).filter(name=>name.startsWith(prefix)).sort((a,b)=>b.localeCompare(a,undefined,{numeric:true})).map(name=>join(root,name));
  } catch { return []; }
}

async function discover(variable,candidates) {
  const paths=env[variable]?[env[variable]]:candidates;
  for(const path of paths) if(await isFile(path)) return path;
  throw new Error(env[variable]?'Invalid '+variable+' executable '+env[variable]:'Set '+variable+' to the path of the required executable');
}

export async function chromiumPath() {
  const local=env.LOCALAPPDATA, roots=[env.ProgramFiles,env['ProgramFiles(x86)'],local].filter(Boolean);
  const products=['Google/Chrome/Application/chrome.exe','Microsoft/Edge/Application/msedge.exe','Chromium/Application/chrome.exe'];
  const playwright=win&&local?await entries(join(local,'ms-playwright'),'chromium-'):[];
  return discover('CHROME',win?[
    ...roots.flatMap(root=>products.map(path=>join(root,path))),
    ...playwright.map(root=>join(root,'chrome-win64/chrome.exe')),
    ...inPath(['chrome.exe','msedge.exe','chromium.exe'])
  ]:[
    ...inPath(['google-chrome','chromium','chromium-browser','microsoft-edge']),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
  ]);
}

export async function ffmpegPath(tool='ffmpeg') {
  const local=env.LOCALAPPDATA;
  const winget=win&&local?await entries(join(local,'Microsoft/WinGet/Packages'),'Gyan.FFmpeg_'):[];
  const builds=(await Promise.all(winget.map(dir=>entries(dir,'ffmpeg-')))).flat();
  return discover(tool.toUpperCase(),[
    ...inPath([tool+(win?'.exe':'')]),
    ...builds.map(dir=>join(dir,'bin',tool+'.exe'))
  ]);
}

export async function command(binary,args,{quiet=false,capture=false}={}) {
  return new Promise((resolve,reject)=>{
    const child=spawn(binary,args,{windowsHide:true,stdio:['ignore',capture?'pipe':quiet?'ignore':'inherit',capture?'pipe':'inherit']});
    const chunks=[], errors=[];
    if(capture){child.stdout.on('data',chunk=>chunks.push(chunk));child.stderr.on('data',chunk=>errors.push(chunk));}
    child.on('error',reject);
    child.on('exit',(code,signal)=>{
      if(code!==0) reject(new Error(binary+' exited with '+(code??signal)+(errors.length?'\n'+Buffer.concat(errors).toString():'')));
      else resolve(Buffer.concat(chunks));
    });
  });
}
