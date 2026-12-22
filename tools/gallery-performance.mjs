import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report=[];
try{
 for(const file of ['index.html','index-streaming.html'])for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport,deviceScaleFactor:1,isMobile:viewport.width===390,hasTouch:viewport.width===390});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const start=performance.now();
  await page.goto('http://127.0.0.1:8765/'+file,{waitUntil:'load'});
  await page.waitForFunction(()=>parseInt(document.querySelector('#count').textContent)===1000);
  const readyMs=Math.round(performance.now()-start);
  const measure=()=>page.evaluate(()=>({tiles:document.querySelectorAll('[data-effect-id]').length,frames:document.querySelectorAll('iframe').length,documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,heapBytes:performance.memory?.usedJSHeapSize??null,resourceBytes:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0),navigationMs:Math.round(performance.getEntriesByType('navigation')[0]?.duration||0)}));
  const initial=await measure();
  for(let i=0;i<8;i++){await page.evaluate(i=>window.scrollTo(0,document.documentElement.scrollHeight*i/7),i);await page.waitForTimeout(180);}
  const scrolled=await measure();
  await page.evaluate(()=>location.hash='effect/PM-001000');
  await page.waitForFunction(()=>!document.querySelector('#detail').hidden);
  const detail=await measure();
  report.push({file,viewport,readyMs,initial,scrolled,detail,errors});
  await page.close();
 }
}finally{await browser.close();await fs.writeFile('performance-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}
assert.equal(report.length,4);
assert.ok(report.every(r=>!r.errors.length),'Browser errors detected');
