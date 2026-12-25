import {createPrefetch} from './prefetch.mjs';

const CACHE='pm5-works-v1';

function formatBytes(bytes){
 if(!Number.isFinite(bytes))return '不明';
 if(bytes<1024)return bytes+' B';
 if(bytes<1024*1024)return (bytes/1024).toFixed(0)+' KB';
 return (bytes/(1024*1024)).toFixed(1)+' MB';
}

export function mountOfflineControls(container,ids){
 const key='pm5-offline-enabled';
 let enabled=false,persistenceMessage='',storageTimer=0;
 try{enabled=localStorage.getItem(key)==='1'}catch(error){console.warn('Unable to read offline preference',error)}
 const panel=document.createElement('div');
 panel.style.display='contents';
 function row(name,detail){
  const element=document.createElement('div');element.className='setting-row';
  const description=document.createElement('div');description.className='desc';
  const title=document.createElement('strong');title.textContent=name;
  const small=document.createElement('small');small.textContent=detail;
  description.append(title,small);element.append(description);panel.append(element);
  return {element,small};
 }
 const toggle=document.createElement('button');
 toggle.type='button';toggle.className='setting-switch';toggle.setAttribute('role','switch');toggle.setAttribute('aria-label','全作品の自動保存');
 row('全作品の自動保存','最大1,000作品を取得します。通信量に注意してください。').element.append(toggle);
 const progressRow=row('保存状況','保存状態を確認中…');
 progressRow.small.setAttribute('role','status');
 const progress=document.createElement('progress');
 progress.max=ids.length;progress.value=0;progress.setAttribute('aria-label','保存済み作品数');progress.style.cssText='width:min(40%,220px);accent-color:var(--accent)';
 progressRow.element.append(progress);
 const savedRow=row('オフライン作品','保存件数を確認中…');
 const storageRow=row('端末ストレージ','使用量を確認中…');
 const retry=document.createElement('button');retry.type='button';retry.textContent='未取得作品を再確認';panel.append(retry);
 const clear=document.createElement('button');clear.type='button';clear.textContent='オフライン保存を削除';panel.append(clear);
 container.append(panel);

 async function refreshStorage(){
  const cache=await caches.open(CACHE);
  const requests=await cache.keys();
  const saved=requests.filter(request=>/\/library\/PM-[0-9]{6}\/index\.html$/.test(new URL(request.url).pathname)).length;
  savedRow.small.textContent='Cache Storageに保存済み: '+saved+' / '+ids.length+' 作品';
  let estimate=null,persisted=null;
  if(typeof navigator.storage?.estimate==='function')estimate=await navigator.storage.estimate();
  if(typeof navigator.storage?.persisted==='function')persisted=await navigator.storage.persisted();
  const usage=estimate?formatBytes(estimate.usage):'このブラウザーでは容量推定に非対応';
  const quota=estimate?formatBytes(estimate.quota):'';
  const retention=persistenceMessage||(persisted===true?'保存領域の保持許可あり':persisted===false?'ブラウザーが保存データを消去する場合があります':'保存領域の保持状態を確認できません');
  storageRow.small.textContent=(estimate?'このサイトの使用量 '+usage+' / 推定上限 '+quota:usage)+' ・ '+retention;
 }
 function storageFailed(error){
  storageRow.small.textContent='ストレージ情報の取得に失敗しました。';
  console.warn('Unable to inspect offline storage',error);
 }
 function scheduleStorageRefresh(){
  clearTimeout(storageTimer);
  storageTimer=setTimeout(()=>{void refreshStorage().catch(storageFailed)},350);
 }
 function reportProgress(state){
  progress.value=Math.min(state.done,ids.length);
  const activity=navigator.onLine===false?'オフライン':navigator.connection?.saveData?'データ節約中は待機':state.paused?'一時停止中':state.queued||state.running?'保存中':'確認完了';
  progressRow.small.textContent='保存確認 '+state.done+' / '+ids.length+' ・待機 '+state.queued+' ・取得中 '+state.running+' ・失敗 '+state.failed+' ・'+activity;
  retry.disabled=!enabled||navigator.onLine===false;
  scheduleStorageRefresh();
 }
 function createQueue(){
  return createPrefetch({allowMetered:true,onProgress:reportProgress});
 }
 let queue=createQueue();
 function persistPreference(){
  try{localStorage.setItem(key,enabled?'1':'0')}catch(error){console.warn('Unable to save offline preference',error)}
 }
 function sync(){
  toggle.setAttribute('aria-checked',String(enabled));
  retry.disabled=!enabled||navigator.onLine===false;
  clear.disabled=false;
  if(enabled){queue.enqueue(ids);queue.resume()}else queue.pause();
 }
 async function requestPersistence(){
  if(typeof navigator.storage?.persist!=='function'){
   persistenceMessage='このブラウザーでは保存領域の保持要求に非対応です。';
  }else{
   try{persistenceMessage=await navigator.storage.persist()?'保存領域の保持許可あり':'保存領域の保持は保証されません。';}
   catch(error){persistenceMessage='保存領域の保持状態を確認できません。';console.warn('Unable to request persistent storage',error)}
  }
  void refreshStorage().catch(storageFailed);
 }
 toggle.onclick=()=>{
  if(!enabled&&!window.confirm('最大1,000作品を端末に保存します。通信量と空き容量に注意してください。iPhone/iPadでは保存完了までアプリを前面で開いてください。開始しますか？'))return;
  enabled=!enabled;
  persistPreference();
  sync();
  if(enabled)void requestPersistence();
 };
 retry.onclick=()=>{if(enabled&&navigator.onLine!==false){queue.enqueue(ids);queue.resume()}};
 clear.onclick=async()=>{
  if(!window.confirm('保存済みのオフライン作品をすべて削除し、自動保存を停止しますか？'))return;
  enabled=false;persistPreference();toggle.disabled=true;retry.disabled=true;clear.disabled=true;
  try{
   await queue.clear();
   queue=createQueue();
   progress.value=0;
   await refreshStorage();
  }catch(error){
   queue=createQueue();
   progressRow.small.textContent='オフライン保存の削除に失敗しました。';
   console.warn('Unable to clear offline artwork cache',error);
  }finally{
   toggle.disabled=false;clear.disabled=false;sync();
  }
 };
 function onVisibilityChange(){if(document.visibilityState==='hidden')queue.pause();else sync()}
 function onNetworkChange(){retry.disabled=!enabled||navigator.onLine===false}
 function onSettingsRendered(){void refreshStorage().catch(storageFailed)}
 window.addEventListener('pagehide',()=>queue.pause());
 window.addEventListener('pageshow',sync);
 window.addEventListener('online',onNetworkChange);
 window.addEventListener('offline',onNetworkChange);
 window.addEventListener('pm:settings-rendered',onSettingsRendered);
 document.addEventListener('visibilitychange',onVisibilityChange);
 sync();
 void refreshStorage().catch(storageFailed);
 return queue;
}
