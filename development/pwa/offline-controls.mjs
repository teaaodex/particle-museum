import {createPrefetch} from './prefetch.mjs';
export function mountOfflineControls(container,ids){
 const key='pm5-offline-enabled';
 let enabled=false;try{enabled=localStorage.getItem(key)==='1'}catch{}
 const panel=document.createElement('section');
 const heading=document.createElement('h2');heading.textContent='オフライン保存';
 const status=document.createElement('p');status.setAttribute('role','status');
 const toggle=document.createElement('button');toggle.type='button';
 const retry=document.createElement('button');retry.type='button';retry.textContent='未取得作品を再確認';
 panel.append(heading,status,toggle,retry);container.append(panel);
 const queue=createPrefetch({allowMetered:true,onProgress:p=>{status.textContent='保存確認 '+p.done+' / '+ids.length+' ・取得中 '+p.running+' ・失敗 '+p.failed;}});
 function sync(){toggle.textContent=enabled?'自動保存を停止':'全作品の自動保存を開始（通信量に注意）';if(enabled){queue.enqueue(ids);queue.resume()}else queue.pause();}
 toggle.onclick=()=>{enabled=!enabled;try{localStorage.setItem(key,enabled?'1':'0')}catch{}sync()};
 retry.onclick=()=>{if(enabled)queue.enqueue(ids)};
 window.addEventListener('pagehide',()=>queue.pause());
 window.addEventListener('pageshow',sync);
 sync();
 return queue;
}
