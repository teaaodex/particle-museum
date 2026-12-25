import {webkit} from 'playwright';
import assert from 'node:assert/strict';

const browser=await webkit.launch({headless:true});
try{
 const context=await browser.newContext();
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'load'});
 await page.waitForFunction(()=>document.querySelector('#count')?.textContent.includes('1000'));
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});
 await page.reload();
 await page.waitForFunction(()=>navigator.serviceWorker.controller);
 const pwa=await page.evaluate(async()=>{
  const manifestUrl=document.querySelector('link[rel=manifest]').href;
  const manifest=await fetch(manifestUrl).then(response=>response.json());
  const icons=await Promise.all(manifest.icons.map(async icon=>({size:icon.sizes,type:icon.type,ok:(await fetch(new URL(icon.src,manifestUrl))).ok})));
  const artwork=await fetch('library/PM-000001/index.html');
  const cache=await caches.open('pm5-works-v1');
  return {display:manifest.display,startUrl:manifest.start_url,icons,artworkOk:artwork.ok,cached:!!await cache.match(artwork.url)};
 });
 assert.equal(pwa.display,'standalone');
 assert.match(pwa.startUrl,/index\.html$/);
 assert.ok(pwa.icons.some(icon=>icon.size==='180x180'&&icon.ok));
 assert.ok(pwa.icons.some(icon=>icon.size==='192x192'&&icon.ok));
 assert.ok(pwa.icons.some(icon=>icon.size==='512x512'&&icon.ok));
 assert.ok(pwa.artworkOk&&pwa.cached);
 await context.setOffline(true);
 await page.evaluate(()=>location.hash='effect/PM-000001');
 await page.waitForFunction(()=>!document.querySelector('#detail').hidden&&document.querySelector('#live').getAttribute('srcdoc')?.length>0);
 await page.reload();
 await page.waitForFunction(()=>navigator.serviceWorker.controller);
 await page.waitForFunction(()=>!document.querySelector('#detail').hidden&&document.querySelector('#live').getAttribute('srcdoc')?.length>0);
 await page.evaluate(()=>location.hash='settings/storage');
 await page.waitForSelector('#pm-offline-controls');
 await context.setOffline(false);
 assert.deepEqual(errors,[]);
 console.log('WebKit passed: manifest, service worker, cached work and offline restart');
 await context.close();
}finally{
 await browser.close();
}
