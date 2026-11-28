// Fail-closed hardware check for a disposable Linux/Colab runtime.
// Does not render the film or authorize production.
import puppeteer from 'puppeteer-core';
import {findChrome,gpuArgs} from './lib/chrome.mjs';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
if(process.platform!=='linux'||process.env.COLAB_GPU!=='1')throw Error('Run inside the selected disposable Linux GPU runtime with COLAB_GPU=1');
const smi=spawnSync('nvidia-smi',['--query-gpu=name,memory.total,driver_version','--format=csv,noheader'],{encoding:'utf8'});
if(smi.status!==0)throw Error('NVIDIA GPU not visible to the runtime: '+smi.stderr);
const browser=await puppeteer.launch({executablePath:findChrome(),headless:true,args:gpuArgs(),protocolTimeout:120000});
try{
 const page=await browser.newPage();
 const report=await page.evaluate(()=>{
  const c=document.createElement('canvas'),g=c.getContext('webgl2',{antialias:false});
  if(!g)throw Error('WebGL2 unavailable');
  const e=g.getExtension('WEBGL_debug_renderer_info');
  const renderer=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'unreported';
  const maxTexture=g.getParameter(g.MAX_TEXTURE_SIZE),maxSamples=g.getParameter(g.MAX_SAMPLES);
  const floatColor=!!g.getExtension('EXT_color_buffer_float');
  const f=g.createFramebuffer(),rb=g.createRenderbuffer();
  g.bindFramebuffer(g.FRAMEBUFFER,f);g.bindRenderbuffer(g.RENDERBUFFER,rb);
  g.renderbufferStorageMultisample(g.RENDERBUFFER,4,g.RGBA16F,64,64);
  g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,rb);
  const hdrMSAA=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE&&g.getError()===g.NO_ERROR;
  return {renderer,maxTexture,maxSamples,floatColor,hdrMSAA};
 });
 const ok=/NVIDIA/i.test(report.renderer)&&!/swiftshader|llvmpipe|software/i.test(report.renderer)&&report.maxTexture>=8192&&report.maxSamples>=4&&report.floatColor&&report.hdrMSAA;
 const result={...report,nvidiaSmi:smi.stdout.trim(),ok,checkedAt:new Date().toISOString()};
 console.log(JSON.stringify(result,null,2));
 fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/colab-gpu-preflight.json',JSON.stringify(result,null,2));
 if(!ok)throw Error('GPU preflight failed: do not render with software fallback or insufficient HDR capability');
}finally{await browser.close();}
