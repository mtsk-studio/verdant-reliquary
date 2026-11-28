import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {performance} from 'node:perf_hooks';
import puppeteer from 'puppeteer-core';
import {createServer} from 'vite';
import {integer,number,value,flag,output} from './cli.mjs';
import {chromiumPath} from './bin.mjs';
import {presets} from '../../src/core/env.js';

export const captureOptions={width:value,height:value,spp:value,shutter:value,quality:value,seed:value,
  modules:value,'allow-software':flag,angle:value};

export function captureConfig(arg, defaults={}) {
  const width=integer(arg.width,'width',160,4096,defaults.width??1280);
  const height=integer(arg.height,'height',90,2304,defaults.height??720);
  const spp=integer(arg.spp,'spp',1,32,defaults.spp??4);
  const shutter=number(arg.shutter,'shutter',0,1,.5);
  const quality=arg.quality??defaults.quality??'final';
  if(!Object.hasOwn(presets,quality)) throw new Error('Quality must be draft, preview, or final');
  return {width,height,spp,shutter,quality,seed:arg.seed,modules:arg.modules,
    allowSoftware:arg['allow-software']??false,angle:arg.angle||process.env.ANGLE};
}

export async function withBrowser(settings,job,{preview=false,width=settings.width,height=settings.height}={}) {
  const executablePath=await chromiumPath();
  const parent=resolve('out/.browser');
  await mkdir(parent,{recursive:true});
  const profile=await mkdtemp(join(parent,'run-'));
  // Keep Chromium profile and crash state under the project.
  const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,strictPort:true,watch:null},clearScreen:false});
  let browser;
  try {
    await server.listen();
    const port=server.httpServer.address().port;
    const backend=settings.angle||(process.platform==='win32'?'d3d11':undefined);
    const args=['--enable-gpu','--ignore-gpu-blocklist','--enable-webgl','--disable-gpu-watchdog',
      '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-breakpad','--disable-crash-reporter'];
    if(backend) args.push('--use-angle='+backend);
    if(backend==='swiftshader') args.push('--enable-unsafe-swiftshader');
    browser=await puppeteer.launch({executablePath,headless:true,userDataDir:profile,
      defaultViewport:{width,height,deviceScaleFactor:1},protocolTimeout:180000,args});
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(String(error)));
    page.on('console',message=>{if(message.type()==='error')errors.push(message.text()+' ('+message.location().url+')');});
    const query=new URLSearchParams({q:settings.quality,w:String(width),h:String(height)});
    if(!preview) query.set('mode','capture');
    if(settings.seed!==undefined) query.set('seed',settings.seed);
    if(settings.modules!==undefined) query.set('modules',settings.modules);
    const url='http://127.0.0.1:'+port+'/?'+query;
    await page.goto(url,{waitUntil:'networkidle0',timeout:60000});
    await page.waitForFunction(()=>window.verdantReady||window.verdantError,{timeout:90000});
    const status=await page.evaluate(()=>({error:window.verdantError,device:window.verdant?.device}));
    if(status.error) throw new Error(status.error);
    const software=/(swiftshader|llvmpipe|software|basic render|softpipe|warp)/i.test(status.device.renderer);
    if(software&&!settings.allowSoftware) throw new Error('Chromium selected a software device. Use --allow-software explicitly for a CPU capture. Reported device: '+status.device.renderer);
    const result=await job({page,device:{...status.device,software},url,errors});
    const lateError=await page.evaluate(()=>window.verdantError);
    if(lateError) throw new Error(lateError);
    return result;
  } finally {
    try { await browser?.close(); }
    finally {
      await server.close();
      // profile is created by mkdtemp directly under the verified output parent
      if(resolve(profile).startsWith(parent+ (process.platform==='win32'?'\\':'/'))) {
        await rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:230}).catch(error=>console.warn(error.message));
      }
    }
  }
}

export async function pngFile(page,kind,values,path) {
  const start=performance.now();
  const result=await page.evaluate((method,params)=>window.verdant[method](...params),kind,values);
  const target=await output(path);
  const pixels=Buffer.from(result.png,'base64');
  if(pixels.subarray(0,8).toString('hex')!=='89504e470d0a1a0a') throw new Error('Invalid canvas PNG');
  await writeFile(target,pixels);
  return {path:target,bytes:pixels.length,milliseconds:Math.round(performance.now()-start),...result.stats};
}
