const CACHE='pm5-works-v1';

export function createPrefetch({fetcher=globalThis.fetch,storage=globalThis.caches,connection=globalThis.navigator?.connection,concurrency=2,allowMetered=false,onProgress=()=>{}}={}){
 if(!Number.isInteger(concurrency)||concurrency<1||concurrency>4)throw new TypeError('invalid concurrency');
 const queue=new Set(),running=new Map(),tasks=new Set(),done=new Set(),failed=new Set();
 let paused=true,disposed=false;
 const eligible=id=>/^PM-[0-9]{6}$/.test(id)&&Number(id.slice(3))>=1&&Number(id.slice(3))<=1000;
 const url=id=>new URL('library/'+id+'/index.html',globalThis.location.href).href;
 const allowed=()=>!disposed&&!paused&&globalThis.navigator?.onLine!==false&&globalThis.document?.visibilityState!=='hidden'&&!connection?.saveData&&(allowMetered||connection?.type==='wifi'||connection?.type==='ethernet');
 function report(){onProgress({queued:queue.size,running:running.size,done:done.size,failed:failed.size,paused});}
 function abortRunning(){for(const controller of running.values())controller.abort();}
 function retryFailed(){for(const id of failed){failed.delete(id);if(!done.has(id)&&!running.has(id))queue.add(id);}}
 async function run(id,controller){
  try{
   const cache=await storage.open(CACHE),key=url(id);
   if(!await cache.match(key)){
    const response=await fetcher(key,{signal:controller.signal});
    if(!response.ok||response.redirected||!response.headers.get('content-type')?.includes('text/html'))throw Error('invalid artwork response');
    await cache.put(key,response);
   }
   done.add(id);
  }catch{
   if(controller.signal.aborted&&!disposed)queue.add(id);
   else if(!disposed)failed.add(id);
  }finally{
   running.delete(id);
   report();
   pump();
  }
 }
 function pump(){
  if(!allowed()){report();return;}
  while(running.size<concurrency&&queue.size){
   const id=queue.values().next().value;
   queue.delete(id);
   const controller=new AbortController();
   running.set(id,controller);
   const task=run(id,controller);
   tasks.add(task);
   void task.then(()=>tasks.delete(task),()=>tasks.delete(task));
  }
  report();
 }
 function networkChanged(){
  if(!allowed())abortRunning();
  else{retryFailed();pump();}
  report();
 }
 function visibilityChanged(){
  if(globalThis.document?.visibilityState==='hidden')abortRunning();
  else{retryFailed();pump();}
  report();
 }
 globalThis.addEventListener?.('online',networkChanged);
 globalThis.addEventListener?.('offline',networkChanged);
 globalThis.document?.addEventListener?.('visibilitychange',visibilityChanged);
 connection?.addEventListener?.('change',networkChanged);
 function removeListeners(){
  globalThis.removeEventListener?.('online',networkChanged);
  globalThis.removeEventListener?.('offline',networkChanged);
  globalThis.document?.removeEventListener?.('visibilitychange',visibilityChanged);
  connection?.removeEventListener?.('change',networkChanged);
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  queue.clear();
  abortRunning();
  removeListeners();
  report();
 }
 return {
  enqueue(ids){
   if(disposed)return;
   for(const id of ids)if(eligible(id)&&!done.has(id)&&!running.has(id)){failed.delete(id);queue.add(id);}
   pump();
   report();
  },
  pause(){if(disposed)return;paused=true;abortRunning();report();},
  resume(){if(disposed)return;paused=false;retryFailed();pump();},
  async clear(){
   if(disposed)return false;
   dispose();
   await Promise.allSettled(tasks);
   const deleted=await storage.delete(CACHE);
   done.clear();
   failed.clear();
   report();
   return deleted;
  },
  dispose
 };
}
