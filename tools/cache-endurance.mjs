import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
const report=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.clear()});
 await page.route('**/library/**/index.html',async route=>{await route.continue()});
 await page.goto('http://127.0.0.1:8765/index-streaming.html');
 await page.waitForFunction(()=>parseInt(document.querySelector('#count').textContent)===1000);
 await page.evaluate(()=>{prefs.autoplay=false;sync();clearPreviews()});
 await page.waitForTimeout(300);
 const result=await page.evaluate(async()=>{
  const ids=JSON.parse(document.querySelector('#particle-catalog').textContent).effects.map(d=>d.id);
  const samples=[];
  sourceCache.clear();
  for(let i=0;i<ids.length;i++){
   await loadSource({id:ids[i]});
   if(sourceCache.size!==Math.min(i+1,64))throw Error('Cache size mismatch at '+i);
   if(i===63){
    await loadSource({id:ids[0]});
    if([...sourceCache.keys()].at(-1)!==ids[0])throw Error('LRU refresh failed');
   }
   if(i===64&&(!sourceCache.has(ids[0])||sourceCache.has(ids[1])))throw Error('LRU eviction failed');
   if((i+1)%100===0)samples.push({loaded:i+1,entries:sourceCache.size,characters:[...sourceCache.values()].reduce((s,v)=>s+v.length,0),heapBytes:performance.memory?.usedJSHeapSize??null});
  }
  return {samples,finalEntries:sourceCache.size};
 });
 report.push({...result,errors});
 assert.equal(result.finalEntries,64);
 assert.deepEqual(errors,[]);
 await page.close();
}finally{await browser.close();await fs.writeFile('cache-endurance-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}
