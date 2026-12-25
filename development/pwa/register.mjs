import {mountOfflineControls} from './offline-controls.mjs';
export async function startPWA(){
 if(!('serviceWorker' in navigator)||!('caches' in window)||!window.isSecureContext)return false;
 const catalog=JSON.parse(document.getElementById('particle-catalog').textContent);
 const ids=catalog.effects.map(d=>d.id);
 const settings=document.getElementById('settings');
 if(!settings)throw Error('settings missing');
 const panel=document.createElement('div');panel.id='pm-offline-controls';panel.style.display='contents';
 mountOfflineControls(panel,ids);
 function render(){const slot=document.getElementById('pm-offline-slot');if(slot&&!slot.contains(panel))slot.replaceChildren(panel);}
 window.addEventListener('pm:settings-rendered',render);render();
 await navigator.serviceWorker.register(new URL('../../sw.js',import.meta.url));
 return true;
}
startPWA().catch(error=>console.warn('PWA initialization failed',error));
