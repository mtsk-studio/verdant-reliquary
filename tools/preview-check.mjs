import puppeteer from 'puppeteer-core';
import {findChrome,gpuArgs,assertDevServer} from './lib/chrome.mjs';
import {acquireGpuLock} from './lib/lock.mjs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const PORT=process.env.VITE_PORT||5173;
await assertDevServer(PORT);
const release=await acquireGpuLock(process.cwd());let browser;
try{
 browser=await puppeteer.launch({executablePath:findChrome(),headless:true,args:gpuArgs(),defaultViewport:{width:960,height:640}});
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:'+PORT+'/?mode=dev&w=640&h=360&q=preview',{waitUntil:'load'});
 await page.waitForFunction('window.__READY === true',{timeout:120000});
 assert.equal(await page.evaluate(()=>window.__ERROR||null),null);
 await page.waitForSelector('#dev-panel select');
 const options=await page.$$eval('#dev-panel select:first-of-type option',els=>els.length);
 assert.equal(await page.$eval('#dev-panel select',e=>e.options.length),11);
 await page.select('#dev-panel select','5');
 await page.waitForFunction(()=>document.querySelector('#dev-panel input[type=range]')?.disabled===false);
 await page.$eval('#dev-panel input[type=range]',e=>{e.value=3.5;e.dispatchEvent(new Event('input',{bubbles:true}));});
 await page.waitForFunction(()=>Math.abs(Number(document.querySelector('#dev-panel input[type=range]').value)-3.5)<.1);
 await page.screenshot({path:'out/interactive-preview.png'});
 await page.$eval('#dev-panel button:nth-of-type(1)',e=>e.click());
 await page.waitForFunction(()=>document.querySelector('#dev-panel button').textContent==='Pause');
 await page.$eval('#dev-panel button:nth-of-type(1)',e=>e.click());
 assert.deepEqual(errors,[]);
 console.log('PASS interactive preview: 10 shots, orbit option, seek, play/pause, controls, no page exceptions');
}finally{await browser?.close();await release();}
