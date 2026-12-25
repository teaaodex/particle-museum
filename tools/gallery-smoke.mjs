import {chromium} from 'playwright';
import assert from 'node:assert/strict';

async function waitForOfflineCache(page,expectedCount,requireComplete=false,timeout=120000){
 const deadline=Date.now()+timeout;
 let state;
 do{
  state=await page.evaluate(async()=>{
   const entries=await(await caches.open('pm5-works-v1')).keys();
   return {count:entries.length,status:document.querySelector('#pm-offline-controls [role=status]')?.textContent||''};
  });
  if(state.count===expectedCount&&(!requireComplete||state.status.includes('保存確認 1000 / 1000 ・待機 0 ・取得中 0 ・失敗 0')))return state;
  await page.waitForTimeout(250);
 }while(Date.now()<deadline);
 throw Error(`Offline cache did not reach ${expectedCount} entries: ${JSON.stringify(state)}`);
}

const browser=await chromium.launch({headless:true});
try{
 for(const file of ['/']){
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',dialog=>{void dialog.accept()});
  await page.goto('http://127.0.0.1:8765'+file,{waitUntil:'load'});
  const count=()=>page.locator('#count').innerText();
  await page.waitForFunction(()=>document.querySelector('#count').textContent.includes('1000'));
  await page.evaluate(async()=>{await navigator.serviceWorker.ready});
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('#count').textContent.includes('1000')&&navigator.serviceWorker.controller);
  const pwa=await page.evaluate(async()=>{
   const manifestUrl=document.querySelector('link[rel=manifest]').href;
   const manifestResponse=await fetch(manifestUrl);
   const manifest=await manifestResponse.json();
   const icons=await Promise.all(manifest.icons.map(async icon=>({size:icon.sizes,type:icon.type,ok:(await fetch(new URL(icon.src,manifestUrl))).ok})));
   const artwork=await fetch('library/PM-001000/index.html');
   const cache=await caches.open('pm5-works-v1');
   return {startUrl:manifest.start_url,display:manifest.display,icons,artworkOk:artwork.ok,artworkCached:!!await cache.match(artwork.url),appleTouch:document.querySelector('link[rel=apple-touch-icon]')?.href,appleCapable:document.querySelector('meta[name=apple-mobile-web-app-capable]')?.content};
  });
  assert.match(pwa.startUrl,/index\.html$/);
  assert.equal(pwa.display,'standalone');
  assert.ok(pwa.icons.some(icon=>icon.size==='180x180'&&icon.type==='image/png'&&icon.ok));
  assert.ok(pwa.icons.some(icon=>icon.size==='192x192'&&icon.type==='image/png'&&icon.ok));
  assert.ok(pwa.icons.some(icon=>icon.size==='512x512'&&icon.type==='image/png'&&icon.ok));
  assert.ok(pwa.appleTouch?.endsWith('/icons/apple-touch-icon.png'));
  assert.equal(pwa.appleCapable,'yes');
  assert.ok(pwa.artworkOk&&pwa.artworkCached);
  await page.context().setOffline(true);
  await page.evaluate(()=>location.hash='effect/PM-001000');
  await page.waitForFunction(()=>!document.querySelector('#detail').hidden);
  await page.waitForFunction(()=>document.querySelector('#live').getAttribute('srcdoc')?.length>0);
  await page.reload();
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  await page.waitForFunction(()=>!document.querySelector('#detail').hidden&&document.querySelector('#live').getAttribute('srcdoc')?.length>0);
  await page.evaluate(()=>location.hash='settings/storage');
  await page.waitForSelector('#pm-offline-controls');
  await page.context().setOffline(false);
  await page.goto('http://127.0.0.1:8765/',{waitUntil:'load'});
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
  await page.evaluate(()=>location.hash='settings/storage');
  await page.waitForSelector('#pm-offline-controls');
  const offlineToggle=page.getByRole('switch',{name:'全作品の自動保存'});
  assert.equal(await offlineToggle.getAttribute('aria-checked'),'false');
  assert.ok(await page.getByRole('status').innerText());
  await offlineToggle.click();
  assert.equal(await offlineToggle.getAttribute('aria-checked'),'true');
  const savedState=await waitForOfflineCache(page,1000,true);
  assert.ok(savedState.status.includes('失敗 0'),savedState.status);
  await offlineToggle.click();
  assert.equal(await offlineToggle.getAttribute('aria-checked'),'false');
  await page.context().setOffline(true);
  await page.evaluate(()=>location.hash='effect/PM-000001');
  await page.waitForFunction(()=>!document.querySelector('#detail').hidden&&document.querySelector('#live').getAttribute('srcdoc')?.length>0);
  await page.context().setOffline(false);
  await page.goto('http://127.0.0.1:8765/#settings/storage',{waitUntil:'load'});
  await page.waitForSelector('#pm-offline-controls');
  await page.getByRole('button',{name:'オフライン保存を削除'}).click();
  await waitForOfflineCache(page,0);
  await page.goto('http://127.0.0.1:8765/index-streaming.html',{waitUntil:'load'});
  await page.waitForFunction(()=>document.querySelector('#count')?.textContent.includes('1000'));
  assert.deepEqual(errors,[]);
  console.log('root passed: catalog, search, category, reset, offline settings, legacy URL');
  await page.close();
 }
}finally{await browser.close();}
