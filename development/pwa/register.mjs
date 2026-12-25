import {mountOfflineControls} from './offline-controls.mjs';

function timeout(promise,milliseconds,message){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error(message)),milliseconds);
  promise.then(value=>{clearTimeout(timer);resolve(value)},error=>{clearTimeout(timer);reject(error)});
 });
}

function waitForController(){
 if(navigator.serviceWorker.controller)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>finish(Error('Service Worker did not control the app')),15000);
  function finish(error){
   clearTimeout(timer);
   navigator.serviceWorker.removeEventListener('controllerchange',onChange);
   if(error)reject(error);else resolve();
  }
  function onChange(){if(navigator.serviceWorker.controller)finish()}
  navigator.serviceWorker.addEventListener('controllerchange',onChange);
  onChange();
 });
}

export async function startPWA(){
 if(!('serviceWorker' in navigator)||!('caches' in window)||!window.isSecureContext)throw Error('PWA requires a secure context, Service Worker, and Cache Storage');
 const catalog=JSON.parse(document.getElementById('particle-catalog').textContent);
 const ids=catalog.effects.map(d=>d.id);
 const settings=document.getElementById('settings');
 if(!settings)throw Error('settings missing');
 await timeout(navigator.serviceWorker.register(new URL('../../sw.js',import.meta.url)),30000,'Service Worker registration timed out');
 await timeout(navigator.serviceWorker.ready,30000,'Service Worker installation timed out');
 await waitForController();
 const panel=document.createElement('div');panel.id='pm-offline-controls';panel.style.display='contents';
 mountOfflineControls(panel,ids);
 function render(){const slot=document.getElementById('pm-offline-slot');if(slot&&!slot.contains(panel))slot.replaceChildren(panel);}
 window.addEventListener('pm:settings-rendered',render);render();
 return true;
}
function showFailure(error){
 console.warn('PWA initialization failed',error);
 function render(){
  const slot=document.getElementById('pm-offline-slot');
  if(!slot)return;
  const row=document.createElement('div');row.className='setting-row';
  const description=document.createElement('div');description.className='desc';
  const title=document.createElement('strong');title.textContent='オフライン機能を利用できません';
  const detail=document.createElement('small');detail.setAttribute('role','status');detail.textContent='HTTPS/localhostと通信状態を確認し、ページを再読み込みしてください。';
  description.append(title,detail);row.append(description);slot.replaceChildren(row);
 }
 window.addEventListener('pm:settings-rendered',render);render();
}
startPWA().catch(showFailure);
