import {createPrefetch} from './prefetch.mjs';

const CACHE='pm5-works-v1';

function formatBytes(bytes){
 if(!Number.isFinite(bytes))return '不明';
 if(bytes<1024)return Math.round(bytes)+' B';
 if(bytes<1024*1024)return (bytes/1024).toFixed(1)+' KB';
 return (bytes/(1024*1024)).toFixed(1)+' MB';
}

function createChartSegment(className,label){
 const segment=document.createElement('span');
 segment.className='storage-chart-segment '+className;
 segment.style.flex='0 0 0%';
 segment.title=label;
 segment.setAttribute('aria-hidden','true');
 return segment;
}

function createLegendItem(className,label){
 const element=document.createElement('div');
 element.className='storage-legend-item';
 const swatch=document.createElement('span');
 swatch.className='storage-swatch '+className;
 swatch.setAttribute('aria-hidden','true');
 const name=document.createElement('span');
 name.textContent=label;
 const value=document.createElement('strong');
 value.textContent='計測中';
 element.append(swatch,name,value);
 return {element,value};
}

export function mountOfflineControls(container,ids){
 const key='pm5-offline-enabled';
 let enabled=false,persistenceMessage='',storageTimer=0;
 try{enabled=localStorage.getItem(key)==='1'}catch(error){console.warn('Unable to read offline preference',error)}
 const style=document.createElement('style');
 style.textContent=`
 .storage-overview,.storage-offline{padding:18px;background:var(--surface);border:1px solid var(--line);border-radius:14px}
 .storage-overview h3,.storage-offline h3,.storage-group-heading h3{margin:0;font-size:16px;letter-spacing:-.2px}
 .storage-overview{display:grid;gap:14px}
 .storage-total{display:flex;align-items:end;justify-content:space-between;gap:12px;padding:14px;background:var(--bg);border-radius:10px}
 .storage-total-value{display:block;font-size:30px;line-height:1.15;font-weight:700;letter-spacing:-1px;font-variant-numeric:tabular-nums}
 .storage-total small,.storage-stat small,.storage-note{display:block;color:var(--muted);font-size:12px}
 .storage-stat{min-width:0;padding:12px;background:var(--bg);border-radius:10px}
 .storage-stat strong{display:block;margin-top:3px;font-size:17px;font-variant-numeric:tabular-nums}
 .storage-data-breakdown{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 .storage-data-breakdown .storage-stat{padding:10px}
 .storage-chart{display:grid;gap:10px;padding:12px;background:var(--bg);border-radius:10px}
 .storage-chart-bar{display:flex;width:100%;height:16px;overflow:hidden;border-radius:8px;background:var(--control)}
 .storage-chart-segment{min-width:0;height:100%;transition:flex-basis .25s ease}
 .storage-chart-segment.works{background:var(--accent)}
 .storage-chart-segment.app{background:#7f8c9f}
 .storage-chart-segment.local{background:#a58bd3}
 .storage-chart-segment.other{background:#5f6673}
 .storage-chart-bar[data-empty=true]{background:linear-gradient(90deg,var(--control) 0 50%,transparent 50% 100%);background-size:10px 10px}
 .storage-legend{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .storage-legend-item{display:grid;grid-template-columns:10px minmax(0,1fr) auto;align-items:center;gap:7px;min-width:0;font-size:12px;color:var(--muted)}
 .storage-legend-item strong{color:var(--ink);font-size:13px;font-variant-numeric:tabular-nums}
 .storage-legend-item span:nth-child(2){min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .storage-swatch{width:10px;height:10px;border-radius:3px}
 .storage-swatch.works{background:var(--accent)}
 .storage-swatch.app{background:#7f8c9f}
 .storage-swatch.local{background:#a58bd3}
 .storage-swatch.other{background:#5f6673}
 .storage-chart-note{margin:0;color:var(--muted);font-size:12px}
 .storage-offline{display:grid;gap:14px}
 .storage-progress-row{display:grid;grid-template-columns:1fr auto;gap:8px 12px}
 .storage-progress-row progress{grid-column:1/-1;grid-row:2}
 .storage-progress-label{grid-column:1;grid-row:1}
 .storage-percent{grid-column:2;grid-row:1;justify-self:end;color:var(--accent);font-variant-numeric:tabular-nums}
 .storage-offline-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
 .storage-switch-row{display:flex;align-items:center;gap:12px}
 .storage-switch-row .desc{flex:1}
 .storage-switch-row small{display:block}
 .storage-progress{width:100%;height:10px;display:block;accent-color:var(--accent)}
 .storage-progress-label{display:flex;justify-content:space-between;gap:12px;font-size:13px;font-variant-numeric:tabular-nums}
 .storage-progress-label strong{font-size:15px}
 .storage-counts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 .storage-count{padding:10px;background:var(--bg);border-radius:9px}
 .storage-count strong{display:block;font-size:21px;line-height:1.2;font-variant-numeric:tabular-nums}
 .storage-count small{font-size:12px;color:var(--muted)}
 .storage-count.is-running strong{color:var(--accent)}
 .storage-count.is-failed strong{color:#e06b6b}
 .storage-activity{margin:0;color:var(--muted);font-size:12px}
 .storage-visually-hidden{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
 .storage-group-heading{margin-top:14px;padding:4px 2px}
 .storage-group-heading p{margin:3px 0 0;color:var(--muted);font-size:12px}
 .storage-settings-group{display:grid;gap:8px;margin-top:8px;padding:16px;background:var(--surface);border:1px solid var(--line);border-radius:14px}
 .storage-settings-group h3{margin:0;font-size:16px}
 .storage-settings-group>p{margin:0;color:var(--muted);font-size:12px}
 .storage-action-list{display:grid;gap:8px;margin-top:4px}
 .storage-action-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 12px;background:var(--bg);border-radius:10px}
 .storage-action-row .desc{flex:1;min-width:0}
 .storage-action-row small{display:block;color:var(--muted);font-size:12px}
 .storage-action-row button{min-width:132px;min-height:44px}
 .storage-action-row .storage-danger{color:#d44747;border-color:#d4474755}
 .storage-offline>button,.storage-delete-slot>button{width:100%;min-height:48px;text-align:left}
 .storage-delete-slot{display:grid;gap:8px}
 .storage-delete-button{color:#e06b6b!important;border-color:#e06b6b55!important}
 @media(max-width:520px){.storage-overview,.storage-offline,.storage-settings-group{padding:14px}.storage-total-value{font-size:27px}.storage-count{padding:8px}.storage-legend{grid-template-columns:1fr}.storage-data-breakdown{grid-template-columns:1fr}.storage-data-breakdown .storage-stat{display:flex;align-items:center;justify-content:space-between}.storage-data-breakdown .storage-stat strong{margin:0}.storage-action-row{align-items:stretch;flex-direction:column;gap:8px}.storage-action-row button{width:100%}}
 `;
 document.head.append(style);
 const panel=document.createElement('div');
 panel.className='storage-offline';
 const overview=document.createElement('section');
 overview.className='storage-overview';
 overview.setAttribute('aria-labelledby','storage-overview-heading');
 const overviewTitle=document.createElement('h3');
 overviewTitle.id='storage-overview-heading';
 overviewTitle.textContent='ストレージ使用状況';
 const total=document.createElement('div');
 total.className='storage-total';
 const totalInfo=document.createElement('div');
 const totalLabel=document.createElement('small');
 totalLabel.textContent='このサイト全体の使用量';
 const totalValue=document.createElement('strong');
 totalValue.className='storage-total-value';
 totalValue.textContent='計測中…';
 totalInfo.append(totalLabel,totalValue);
 const localInfo=document.createElement('div');
 localInfo.className='storage-stat';
 const localLabel=document.createElement('small');
 localLabel.textContent='設定・お気に入り・履歴';
 const localValue=document.createElement('strong');
 localValue.textContent='計測中…';
 localInfo.append(localLabel,localValue);
 total.append(totalInfo,localInfo);
 const chart=document.createElement('div');
 chart.className='storage-chart';
 chart.setAttribute('role','group');
 chart.setAttribute('aria-label','ストレージ内訳');
 const chartBar=document.createElement('div');
 chartBar.className='storage-chart-bar';
 chartBar.setAttribute('role','img');
 chartBar.setAttribute('aria-label','ストレージ内訳グラフ');
 chartBar.dataset.empty='true';
 const segments={
  works:createChartSegment('works','作品キャッシュ'),
  app:createChartSegment('app','アプリ本体・キャッシュ'),
  local:createChartSegment('local','設定・お気に入り・閲覧履歴'),
  other:createChartSegment('other','ブラウザーのその他データ')
 };
 Object.values(segments).forEach(segment=>chartBar.append(segment));
 const legend=document.createElement('div');
 legend.className='storage-legend';
 const legendItems={
  works:createLegendItem('works','作品キャッシュ'),
  app:createLegendItem('app','アプリ本体・キャッシュ'),
  local:createLegendItem('local','設定・履歴'),
  other:createLegendItem('other','その他')
 };
 Object.values(legendItems).forEach(item=>legend.append(item.element));
 const chartNote=document.createElement('p');
 chartNote.className='storage-chart-note';
 chartNote.textContent='内訳はブラウザーから取得できる推定値です。';
 chart.append(chartBar,legend,chartNote);
 const breakdown=document.createElement('div');
 breakdown.className='storage-data-breakdown';
 const storageMetrics=[['pm2fav','お気に入り'],['pmHistory','閲覧履歴'],['pmPrefs','設定']].map(([key,label])=>{
  const card=document.createElement('div');card.className='storage-stat';
  const name=document.createElement('small');name.textContent=label;
  const value=document.createElement('strong');value.textContent='…';
  card.append(name,value);breakdown.append(card);return {key,value};
 });
 const scope=document.createElement('p');
 scope.className='storage-note';
 scope.textContent='サイト全体の値には作品キャッシュやアプリ本体などが含まれます。内訳はブラウザーから取得できないため、設定データとは分けて表示しています。';
 const quota=document.createElement('small');
 quota.className='storage-note';
 overview.append(overviewTitle,total,chart,breakdown,scope,quota);
 container.append(overview);
 const offlineTitle=document.createElement('div');
 offlineTitle.className='storage-offline-head';
 const offlineHeading=document.createElement('h3');
 offlineHeading.textContent='オフライン保存';
 offlineTitle.append(offlineHeading);
 panel.append(offlineTitle);
 function row(name,detail,extraClass=''){
  const element=document.createElement('div');element.className='setting-row';
  if(extraClass)element.classList.add(extraClass);
  const description=document.createElement('div');description.className='desc';
  const title=document.createElement('strong');title.textContent=name;
  const small=document.createElement('small');small.textContent=detail;
  description.append(title,small);element.append(description);panel.append(element);
  return {element,small};
 }
 const toggle=document.createElement('button');
 toggle.type='button';toggle.className='setting-switch';toggle.setAttribute('role','switch');toggle.setAttribute('aria-label','全作品の自動保存');
 const switchRow=row('全作品の自動保存','最大1,000作品を取得します。通信量に注意してください。','storage-switch-row');
 switchRow.element.append(toggle);
 const progressRow=row('保存状況','保存状態を確認中…');
 const progress=document.createElement('progress');
 progress.max=Math.max(ids.length,1);progress.value=0;progress.className='storage-progress';progress.setAttribute('aria-label','保存済み作品数');
 const progressLabel=document.createElement('div');
 progressLabel.className='storage-progress-label';
 const savedLabel=document.createElement('strong');
 savedLabel.textContent='保存済み 0';
 const totalLabelCount=document.createElement('span');
 totalLabelCount.textContent='/ '+ids.length+' 作品';
 progressLabel.append(savedLabel,totalLabelCount);
 const percent=document.createElement('strong');
 percent.className='storage-percent';
 percent.textContent='0%';
 progressRow.element.replaceChildren(progressLabel,progress,percent);
 progressRow.element.classList.add('storage-progress-row');
 const counts=document.createElement('div');
 counts.className='storage-counts';
 function countCard(label,className=''){
  const card=document.createElement('div');card.className='storage-count '+className;
  const value=document.createElement('strong');value.textContent='0';
  const caption=document.createElement('small');caption.textContent=label;
  card.append(value,caption);counts.append(card);return value;
 }
 const queuedCount=countCard('待機');
 const runningCount=countCard('取得中','is-running');
 const failedCount=countCard('失敗','is-failed');
 panel.append(counts);
 const liveStatus=document.createElement('span');liveStatus.className='storage-visually-hidden';liveStatus.setAttribute('role','status');panel.append(liveStatus);
 const activityLabel=document.createElement('p');activityLabel.className='storage-activity';panel.append(activityLabel);
 const retry=document.createElement('button');retry.type='button';retry.textContent='未取得作品を再確認';panel.append(retry);
 const clear=document.createElement('button');clear.type='button';clear.textContent='オフライン保存を削除';panel.append(clear);
 clear.className='storage-delete-button';
 const clearSlot=document.createElement('div');
 clearSlot.className='storage-delete-slot';
 clearSlot.append(clear);
 panel.append(clearSlot);
 container.append(panel);

 function localStorageSizes(){
  return storageMetrics.map(({key,value})=>{
   try{
    const size=new Blob([localStorage.getItem(key)||'']).size;
    value.textContent=formatBytes(size);
    return size;
   }catch(error){
    value.textContent='取得不可';
    console.warn('Unable to measure local settings data',error);
    return 0;
   }
  });
 }
 async function cacheUsage(cacheName){
  if(!await caches.has(cacheName))return 0;
  const cache=await caches.open(cacheName);
  const requests=await cache.keys();
  let bytes=0;
  await Promise.all(requests.map(async request=>{
   try{
    const response=await cache.match(request);
     if(response)bytes+=(await response.blob()).size;
   }catch(error){console.warn('Unable to measure cache entry',request.url,error)}
  }));
  return bytes;
 }
 async function appShellUsage(){
  const names=await caches.keys();
  const shellNames=names.filter(name=>/^pm5-shell-v[0-9]+$/.test(name));
  const sizes=await Promise.all(shellNames.map(cacheUsage));
  return sizes.reduce((sum,size)=>sum+size,0);
 }
 function updateChart(usage,works,app,local){
  const categories=[
   ['works',works],
   ['app',app],
   ['local',local],
   ['other',Math.max(0,usage-works-app-local)]
  ];
  const denominator=usage>0?usage:categories.reduce((sum,entry)=>sum+entry[1],0);
  for(const [name,size] of categories){
   const percent=denominator>0?(size/denominator)*100:0;
   segments[name].style.flex=`0 0 ${Math.max(0,percent).toFixed(4)}%`;
   legendItems[name].value.textContent=formatBytes(size);
  }
  chartBar.dataset.empty=denominator>0?'false':'true';
  chartBar.setAttribute('aria-label','ストレージ内訳。作品キャッシュ '+formatBytes(works)+'、アプリ本体・キャッシュ '+formatBytes(app)+'、設定・履歴 '+formatBytes(local)+'、その他 '+formatBytes(Math.max(0,usage-works-app-local)));
 }
 async function refreshStorage(){
  const cache=await caches.open(CACHE);
  const requests=await cache.keys();
  const saved=requests.filter(request=>/\/library\/PM-[0-9]{6}\/index\.html$/.test(new URL(request.url).pathname)).length;
  savedLabel.textContent='保存済み '+saved;
  percent.textContent=(ids.length&&saved?((saved/ids.length)*100).toFixed(1):'0')+'%';
  progress.value=Math.min(saved,ids.length);
  const localUsage=localStorageSizes().reduce((sum,size)=>sum+size,0);
  localValue.textContent=formatBytes(localUsage);
  let estimate=null,persisted=null;
  if(typeof navigator.storage?.estimate==='function')estimate=await navigator.storage.estimate();
  if(typeof navigator.storage?.persisted==='function')persisted=await navigator.storage.persisted();
  const usage=estimate?.usage;
  const appUsage=await appShellUsage();
  const worksUsage=await cacheUsage(CACHE);
  totalValue.textContent=estimate?formatBytes(usage):'取得できません';
  updateChart(Number.isFinite(usage)?usage:(worksUsage+appUsage+localUsage),worksUsage,appUsage,localUsage);
  quota.textContent=estimate?'推定上限 '+formatBytes(estimate.quota):'このブラウザーではサイト全体の容量推定に対応していません。';
  const retention=persistenceMessage||(persisted===true?'保存領域の保持許可あり':persisted===false?'ブラウザーが保存データを消去する場合があります':'保存領域の保持状態を確認できません');
  quota.textContent+=(quota.textContent?' ・ ':'')+retention;
  if(Number.isFinite(usage)&&Number.isFinite(estimate?.quota)&&estimate.quota>0){
   const usedPercent=Math.min(100,(usage/estimate.quota)*100);
   chartNote.textContent='推定上限の '+usedPercent.toFixed(1)+'% を使用しています。内訳はブラウザーから取得できる推定値です。';
  }else{
   chartNote.textContent='内訳はブラウザーから取得できる推定値です。';
  }
 }
 function storageFailed(error){
  totalValue.textContent='取得に失敗';
  quota.textContent='サイト全体の使用量を取得できませんでした。';
  console.warn('Unable to inspect offline storage',error);
 }
 function scheduleStorageRefresh(){
  clearTimeout(storageTimer);
  storageTimer=setTimeout(()=>{void refreshStorage().catch(storageFailed)},350);
 }
 function reportProgress(state){
  queuedCount.textContent=state.queued;
  runningCount.textContent=state.running;
  failedCount.textContent=state.failed;
  const activityText=navigator.onLine===false?'オフライン':navigator.connection?.saveData?'データ節約中は待機':state.paused?'一時停止中':state.queued||state.running?'保存中':'確認完了';
  liveStatus.textContent='保存確認 '+state.done+' / '+ids.length+' ・待機 '+state.queued+' ・取得中 '+state.running+' ・失敗 '+state.failed+' ・'+activityText;
  activityLabel.textContent=activityText;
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
   progress.value=0;savedLabel.textContent='保存済み 0';percent.textContent='0%';
   await refreshStorage();
  }catch(error){
   queue=createQueue();
   activityLabel.textContent='オフライン保存の削除に失敗しました。';
   liveStatus.textContent='オフライン保存の削除に失敗しました。';
   console.warn('Unable to clear offline artwork cache',error);
  }finally{
   toggle.disabled=false;clear.disabled=false;sync();
  }
 };
 function onVisibilityChange(){if(document.visibilityState==='hidden')queue.pause();else sync()}
 function onNetworkChange(){retry.disabled=!enabled||navigator.onLine===false}
 function onSettingsRendered(){
  void refreshStorage().catch(storageFailed);
 }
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
