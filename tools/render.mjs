// Sequential GPU renderer. Adapted workflow from Golden Temple (see CREDITS.md).
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import {spawn,spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes} from 'node:crypto';
import {findChrome,gpuArgs,assertDevServer} from './lib/chrome.mjs';
import {acquireGpuLock} from './lib/lock.mjs';
import {unpackPQ10,hdrEncoderArgs} from './lib/hdr-packing.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const o={w:1920,h:1080,fps:60,spp:8,from:0,to:0,out:'out/verdant-reliquary.mp4',crf:14,preset:'slow',port:5190,extra:'',timeout:300,hdr:0};
for(let i=2;i<process.argv.length;i++){
 const k=process.argv[i].replace(/^--/,'');
 if(!(k in o)||i+1===process.argv.length)throw new Error('Unknown or missing option '+k);
 o[k]=typeof o[k]==='number'?Number(process.argv[++i]):process.argv[++i];
}
o.to ||=70*o.fps;
if(![0,1].includes(o.hdr))throw new Error('Invalid HDR mode');
for(const k of ['w','h','fps','spp','from','to','port','timeout'])if(!Number.isSafeInteger(o[k]))throw new Error('Invalid integer '+k);
if(o.w<2||o.h<2||o.w%2||o.h%2||o.w>8192||o.h>8192||o.fps<1||o.fps>120||o.spp<1||o.spp>64||o.from<0||o.to<=o.from||o.to>70*o.fps||o.port<1024||o.port>65535||o.timeout<5)throw new Error('Invalid render dimensions or frame range');
const VITE_PORT=process.env.VITE_PORT||5173;
const out=path.resolve(ROOT,o.out),tmp=out+'.partial.mp4';
fs.mkdirSync(path.dirname(out),{recursive:true});
await assertDevServer(VITE_PORT);const chrome=findChrome();
const unlock=await acquireGpuLock(ROOT);
let browser,server,ff,ffDone,frames=0,done=false,failure=null,last=Date.now(),t0=last;
const token=randomBytes(16).toString('hex');
const size=o.w*o.h*4;
try{
 ff=spawn('ffmpeg',o.hdr?hdrEncoderArgs(o,tmp):['-hide_banner','-loglevel','warning','-y','-f','rawvideo','-pix_fmt','rgba','-s',o.w+'x'+o.h,'-r',String(o.fps),'-i','-','-vf','vflip,format=yuv420p','-an','-c:v','libx264','-preset',o.preset,'-crf',String(o.crf),'-profile:v','high','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',tmp],{stdio:['pipe','inherit','inherit']});
 ffDone=new Promise(resolve=>{ff.on('error',e=>{failure=e;resolve(-1)});ff.on('close',code=>{if(code!==0)failure=new Error('FFmpeg exit '+code);resolve(code)});});
 ff.stdin.on('error',e=>{failure=e;});
 server=http.createServer((req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');res.setHeader('Access-Control-Allow-Headers','*');
  if(req.method==='OPTIONS'){res.writeHead(204);res.end();return;}
  const url=new URL(req.url,'http://localhost');
  if(req.method!=='POST'||url.searchParams.get('token')!==token){res.writeHead(403);res.end();return;}
  if(url.pathname==='/done'){if(frames!==o.to-o.from){failure=new Error('Missing frames');res.writeHead(409);}else{done=true;res.writeHead(200);}res.end();return;}
  if(url.pathname!=='/frame'){res.writeHead(404);res.end();return;}
  const parts=[];let bytes=0;req.on('data',chunk=>{bytes+=chunk.length;if(bytes>size){failure=new Error('Oversized frame');req.destroy();}else parts.push(chunk);});
  req.on('end',()=>{
   if(failure||bytes!==size||Number(url.searchParams.get('i'))!==o.from+frames||frames>=o.to-o.from){failure||=new Error('Frame order/size mismatch');res.writeHead(409);res.end();return;}
   ff.stdin.write(o.hdr?unpackPQ10(Buffer.concat(parts)):Buffer.concat(parts),err=>{
    if(err){failure=err;res.writeHead(500);res.end();return;}
    frames++;last=Date.now();res.writeHead(200);res.end('ok');
    if(frames<4||frames%30===0)console.log('[render]',frames+'/'+(o.to-o.from),'frames',((last-t0)/frames/1000).toFixed(2),'s/frame');
   });
  });
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(o.port,'127.0.0.1',resolve);});
 browser=await puppeteer.launch({executablePath:chrome,headless:true,args:[...gpuArgs(),'--force-device-scale-factor=1'],defaultViewport:{width:o.w,height:o.h,deviceScaleFactor:1},protocolTimeout:o.timeout*1000,userDataDir:path.join(ROOT,'out','.chrome-profile')});
 const page=await browser.newPage();
 if(process.env.COLAB_GPU==='1'){const gpu=await page.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2'),e=g?.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'';});if(!/NVIDIA/i.test(gpu)||/swiftshader|llvmpipe|software/i.test(gpu))throw new Error('Render browser is not using NVIDIA hardware: '+gpu);console.log('[gpu] verified',gpu);}
 page.on('pageerror',e=>{failure=e;});page.on('console',m=>{const s=m.text();if(m.type()==='error'&&!s.includes('favicon'))console.error('[page]',s);else if(/\[(gpu|info|world)\]/.test(s))console.log('[page]',s);});
 const q=new URLSearchParams(o.extra);
 for(const [k,v] of Object.entries({mode:'render',w:o.w,h:o.h,fps:o.fps,spp:o.spp,from:o.from,to:o.to,port:o.port,token,hdr:o.hdr}))q.set(k,String(v));
 await page.goto('http://localhost:'+VITE_PORT+'/?'+q,{waitUntil:'load',timeout:o.timeout*1000});
 while(!done&&!failure){await new Promise(r=>setTimeout(r,400));const e=await page.evaluate(()=>window.__ERROR||null).catch(e=>{failure=e;return null;});if(e)failure=new Error(e);if(Date.now()-last>o.timeout*1000)failure=new Error('No frame within timeout');}
 if(failure)throw failure;
 ff.stdin.end();const code=await ffDone;
 if(code!==0||frames!==o.to-o.from)throw new Error('Encoder or frame count failure');
 const p=spawnSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames,width,height,r_frame_rate,codec_name,pix_fmt,color_primaries,color_transfer,color_space','-of','json',tmp],{encoding:'utf8'});
 if(p.status!==0)throw new Error('ffprobe failed: '+p.stderr);
 const v=JSON.parse(p.stdout).streams[0];if(Number(v.nb_read_frames)!==frames||v.width!==o.w||v.height!==o.h)throw new Error('Encoded stream validation failed');
 if(o.hdr&&(v.codec_name!=='hevc'||v.pix_fmt!=='yuv420p10le'||v.color_primaries!=='bt2020'||v.color_transfer!=='smpte2084'||v.color_space!=='bt2020nc'))throw new Error('HDR stream metadata mismatch '+JSON.stringify(v));
 fs.renameSync(tmp,out);console.log('[render] verified '+frames+' frames '+o.w+'x'+o.h+' at '+v.r_frame_rate+' -> '+out);
}catch(e){console.error('[render] FAILED:',e.message);process.exitCode=1;}
finally{
 if(browser)await browser.close().catch(()=>{});
 if(ff&&!ff.killed&&ff.exitCode===null){ff.stdin.destroy();ff.kill();}
 if(server)server.closeAllConnections();if(server)server.close();
 if(process.exitCode&&fs.existsSync(tmp))fs.unlinkSync(tmp);
 unlock();
}
