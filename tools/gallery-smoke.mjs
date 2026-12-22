import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
try{
 for(const file of ['index.html','index-streaming.html']){
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/'+file,{waitUntil:'load'});
  const count=()=>page.locator('#count').innerText();
  await page.waitForFunction(()=>document.querySelector('#count').textContent.includes('1000'));
  const catalog=await page.locator('#particle-catalog').textContent().then(JSON.parse);
  assert.equal(catalog.effects.length,1000);
  const target=catalog.effects.find(d=>d.id==='PM-001000');
  assert.ok(target);
  await page.locator('#search').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},target.name);
  await page.waitForFunction(()=>{const n=parseInt(document.querySelector('#count').textContent);return n>0&&n<1000});
  assert.ok(await page.locator('[data-effect-id="PM-001000"]').count());
  await page.locator('#search').evaluate(e=>{e.value='';e.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.waitForFunction(()=>document.querySelector('#count').textContent.includes('1000'));
  const category=target.cat;
  await page.locator('#categories button').filter({hasText:category}).first().evaluate(e=>e.click());
  const expected=catalog.effects.filter(d=>d.cat===category).length;
  await page.waitForFunction(n=>parseInt(document.querySelector('#count').textContent)===n,expected);
  await page.locator('#clearSearch').evaluate(e=>e.click());
  await page.waitForFunction(()=>document.querySelector('#count').textContent.includes('1000'));
  await page.evaluate(()=>{location.hash='effect/PM-001000'});
  await page.waitForFunction(()=>!document.querySelector('#detail').hidden);
  await page.locator('#pause').click();
  assert.match(await page.locator('#pause').innerText(),/再生/);
  await page.locator('#pause').click();
  const rate=page.locator('#params input[type=range]').first();
  const original=await rate.inputValue();
  await rate.fill(original==='20'?'21':'20');
  await page.locator('#reset').click();
  assert.equal(await rate.inputValue(),original);
  await page.locator('#fav').click();
  await page.locator('#close').click();
  await page.waitForFunction(()=>!document.querySelector('#gallery').hidden);
  assert.deepEqual(errors,[]);
  console.log(file+' passed: catalog, search, category, reset');
  await page.close();
 }
}finally{await browser.close();}
