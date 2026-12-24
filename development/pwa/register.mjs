import {mountOfflineControls} from './offline-controls.mjs';
export async function startPWA(){
 if(!('serviceWorker' in navigator)||!('caches' in window)||!window.isSecureContext)return false;
 const catalog=JSON.parse(document.getElementById('particle-catalog').textContent);
 const ids=catalog.effects.map(d=>d.id);
 await navigator.serviceWorker.register(new URL('../../sw.js',import.meta.url));
 const settings=document.getElementById('settings');
 if(!settings)throw Error('settings missing');
 const panel=document.createElement('div');panel.id='pm-offline-controls';
 settings.after(panel);panel.hidden=settings.hidden;
 new MutationObserver(()=>{panel.hidden=settings.hidden}).observe(settings,{attributes:true,attributeFilter:['hidden']});
 mountOfflineControls(panel,ids);
 return true;
}
startPWA().catch(error=>console.warn('PWA initialization failed',error));
