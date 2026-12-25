import {mountOfflineControls} from './offline-controls.mjs';
export async function startPWA(){
 if(!('serviceWorker' in navigator)||!('caches' in window)||!window.isSecureContext)return false;
 const catalog=JSON.parse(document.getElementById('particle-catalog').textContent);
 const ids=catalog.effects.map(d=>d.id);
 const settings=document.getElementById('settings');
 if(!settings)throw Error('settings missing');
 const panel=document.createElement('div');panel.id='pm-offline-controls';
 mountOfflineControls(panel,ids);
 function render(){
  if(settings.hidden)return;
  const section=location.hash.split('/')[1];
  const list=settings.querySelector('.setting-list');
  if(!list)return;
  if(!section){
   if(list.querySelector('[data-pm-offline]'))return;
   const b=document.createElement('button');b.type='button';b.className='setting-link';b.dataset.pmOffline='true';
   b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/></svg><span><strong>オフライン保存</strong><small>作品の事前取得・保存状況</small></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
   b.onclick=()=>location.hash='settings/offline';list.append(b);
  }else if(section==='offline'&&!settings.contains(panel)){
   const back=document.createElement('button');back.type='button';back.textContent='設定に戻る';back.onclick=()=>location.hash='settings';
   const heading=document.createElement('h2');heading.textContent='オフライン保存';
   settings.replaceChildren(back,heading,panel);
  }
 }
 new MutationObserver(render).observe(settings,{childList:true,subtree:false,attributes:true,attributeFilter:['hidden']});
 // drawSettings replaces the list synchronously on hash changes.
 window.addEventListener('hashchange',render);render();
 await navigator.serviceWorker.register(new URL('../../sw.js',import.meta.url));
 return true;
}
startPWA().catch(error=>console.warn('PWA initialization failed',error));
