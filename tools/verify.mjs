import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import {captureConfig,captureOptions,withBrowser} from './lib/capture.mjs';
import {execute,options,output} from './lib/cli.mjs';

const hash=png=>createHash('sha256').update(Buffer.from(png,'base64')).digest('hex');

await execute(async args=>{
  const arg=options(args,captureOptions);
  const config=captureConfig(arg,{width:960,height:540,spp:2,quality:'preview'});
  const proof=await withBrowser(config,async ({page,device})=>{
    const frame=2490;
    const settings=[frame,config.spp,config.shutter];
    const first=await page.evaluate(args=>window.verdant.renderFrame(...args),settings);
    // Render a different lighting realm before returning to the exact same frame.
    await page.evaluate(()=>window.verdant.renderShot(6,3.5,1,0));
    const second=await page.evaluate(args=>window.verdant.renderFrame(...args),settings);
    assert.equal(hash(first.png),hash(second.png),'Frame PNGs changed with capture order');
    await writeFile(await output('out/determinism-frame.png'),Buffer.from(first.png,'base64'));
    return {frame,sha256:hash(first.png),device,width:first.stats.width,height:first.stats.height,spp:config.spp};
  });
  const interaction=await withBrowser(config,async ({page,device,errors})=>{
    await page.waitForSelector('#interface:not([hidden])');
    await page.click('#settings summary');
    await page.click('#debug');
    await page.waitForFunction(()=>document.querySelector('#diagnostics').textContent.includes('Position '));
    await page.select('#resolution','640x360');
    await page.waitForFunction(()=>document.querySelector('canvas').width===640);
    await page.select('#shot','6');
    await page.$eval('#time',slider=>{slider.value='3.6';slider.dispatchEvent(new Event('input',{bubbles:true}));});
    await page.waitForFunction(()=>document.getElementById('clock').textContent.startsWith('3.6'));
    await page.click('#play');
    await page.waitForFunction(()=>Number(document.getElementById('time').value)>3.65);
    await page.click('#play');
    assert.equal(await page.$eval('#play',button=>button.textContent),'Play shot');
    await page.click('#orbit');
    const before=await page.$eval('#diagnostics',node=>node.textContent.split('\n').find(line=>line.startsWith('Position ')));
    await page.mouse.move(430,190);
    await page.mouse.down();
    await page.mouse.move(511,220,{steps:8});
    await page.mouse.up();
    await page.waitForFunction(previous=>document.getElementById('diagnostics').textContent.split('\n').find(line=>line.startsWith('Position '))!==previous,{},before);
    assert.equal(await page.$eval('#orbit',button=>button.getAttribute('aria-pressed')),'true');
    await page.click('#orbit');
    await page.select('#shot','5');
    await page.$eval('#time',slider=>{slider.value='6.8';slider.dispatchEvent(new Event('input',{bubbles:true}));});
    await page.waitForFunction(()=>document.getElementById('clock').textContent.startsWith('6.8'));
    await page.click('#debug');
    await page.click('#settings summary');
    await page.screenshot({path:await output('out/preview-desktop.png')});
    await page.setViewport({width:420,height:840,deviceScaleFactor:1,hasTouch:true,isMobile:true});
    await page.screenshot({path:await output('out/preview-narrow.png')});
    const fit=await page.$eval('.controls',node=>{
      const r=node.getBoundingClientRect();
      return r.right<=innerWidth&&r.left>=0&&r.bottom<=innerHeight;
    });
    assert.equal(fit,true);
    await page.click('#settings summary');
    await page.select('#quality','draft');
    await page.waitForFunction(()=>new URLSearchParams(location.search).get('q')==='draft'&&window.verdantReady);
    await page.click('#settings summary');
    await page.select('#modules','sanctuary');
    await page.waitForFunction(()=>Object.keys(window.verdant?.stats()||{}).join()==='sanctuary'&&window.verdantReady);
    assert.deepEqual(errors,[]);
    return {device,checks:['ready','camera and stats','resolution','shot selection','scrubbing','play/pause',
      'orbit drag','narrow layout','quality reload','module reload']};
  },{preview:true,width:1120,height:700});
  const file=await output('out/browser-verification.json');
  await writeFile(file,JSON.stringify({proof,interaction},null,2)+'\n');
  console.log(JSON.stringify({file,proof,interaction},null,2));
});
