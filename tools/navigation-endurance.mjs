import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
const report=[];
try{
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport,isMobile:viewport.width===390,hasTouch:viewport.width===390});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/index-streaming.html');
  await page.waitForFunction(()=>parseInt(document.querySelector('#count').textContent)===1000);
  const samples=[];
  for(let i=0;i<100;i++){
   const id='PM-'+String(i*10+1).padStart(6,'0');
   await page.evaluate(id=>location.hash='effect/'+id,id);
   await page.waitForFunction(()=>!document.querySelector('#detail').hidden);
   await page.waitForFunction(()=>!!document.querySelector('#live')?.getAttribute('srcdoc'));
   const frame=page.frameLocator('#live');
   await frame.locator('canvas,svg,body').first().waitFor({state:'attached'});
   await page.waitForTimeout(250);
   assert.equal(await page.locator('iframe').count(),1);
   await page.locator('#close').click();
   await page.waitForFunction(()=>!document.querySelector('#gallery').hidden);
   if((i+1)%10===0)samples.push(await page.evaluate(n=>({visits:n,cacheEntries:sourceCache.size,heapBytes:performance.memory?.usedJSHeapSize??null,frames:document.querySelectorAll('iframe').length}),i+1));
  }
  report.push({viewport,samples,errors});
  assert.ok(samples.every(s=>s.cacheEntries<=64&&s.frames<=16));
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser.close();await fs.writeFile('navigation-endurance-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}
