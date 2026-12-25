import {createPrefetch} from './prefetch.mjs';
export function mountOfflineControls(container,ids){
 const key='pm5-offline-enabled';
 let enabled=false;try{enabled=localStorage.getItem(key)==='1'}catch{}
 const panel=document.createElement('div');panel.className='setting-list';
 function row(name,detail){const r=document.createElement('div');r.className='setting-row';const d=document.createElement('div');d.className='desc';const title=document.createElement('strong');title.textContent=name;const small=document.createElement('small');small.textContent=detail;d.append(title,small);r.append(d);panel.append(r);return r;}
 const toggle=document.createElement('button');toggle.type='button';toggle.className='setting-switch';toggle.setAttribute('role','switch');toggle.setAttribute('aria-label','全作品の自動保存');row('全作品の自動保存','通信量に注意してください。').append(toggle);
 const progressRow=row('保存状況','');const status=progressRow.querySelector('small');status.setAttribute('role','status');
 const progress=document.createElement('progress');progress.max=ids.length;progress.value=0;progress.setAttribute('aria-label','保存済み作品数');progress.style.cssText='width:min(40%,220px);accent-color:var(--accent)';progressRow.append(progress);
 const retry=document.createElement('button');retry.type='button';retry.className='setting-link';retry.textContent='未取得作品を再確認';panel.append(retry);container.append(panel);
 const queue=createPrefetch({allowMetered:true,onProgress:p=>{progress.value=p.done;status.textContent='保存確認 '+p.done+' / '+ids.length+' ・取得中 '+p.running+' ・失敗 '+p.failed;}});
 function sync(){toggle.setAttribute('aria-checked',String(enabled));retry.disabled=!enabled;if(enabled){queue.enqueue(ids);queue.resume()}else queue.pause();}
 toggle.onclick=()=>{enabled=!enabled;try{localStorage.setItem(key,enabled?'1':'0')}catch{}sync()};
 retry.onclick=()=>{if(enabled)queue.enqueue(ids)};
 window.addEventListener('pagehide',()=>queue.pause());
 window.addEventListener('pageshow',sync);
 sync();return queue;
}
