import fs from 'node:fs';
import path from 'node:path';
const alive=pid=>{try{process.kill(pid,0);return true;}catch(e){return e.code==='EPERM';}};
export async function acquireGpuLock(root,timeout=300000){
 const lock=path.join(root,'out','.gpu.lock');fs.mkdirSync(path.dirname(lock),{recursive:true});const start=Date.now();
 while(true){
  try{const fd=fs.openSync(lock,'wx');fs.writeFileSync(fd,String(process.pid));fs.closeSync(fd);break;}
  catch(e){if(e.code!=='EEXIST')throw e;try{const pid=Number(fs.readFileSync(lock,'utf8'));if(Number.isSafeInteger(pid)&&pid>0&&!alive(pid))fs.unlinkSync(lock);}catch{}}
  if(Date.now()-start>timeout)throw new Error('GPU lock busy');await new Promise(r=>setTimeout(r,500));
 }
 let released=false;
 function unlock(){if(released)return;released=true;try{if(Number(fs.readFileSync(lock,'utf8'))===process.pid)fs.unlinkSync(lock);}catch{}}
 process.once('exit',unlock);return unlock;
}
