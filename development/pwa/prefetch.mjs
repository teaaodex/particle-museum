/* Bounded foreground/idle prefetch. Does not instantiate artwork iframes. */
export function createPrefetch({fetcher=globalThis.fetch,storage=globalThis.caches,connection=globalThis.navigator?.connection,concurrency=2,allowMetered=false,onProgress=()=>{}}={}){
 if(!Number.isInteger(concurrency)||concurrency<1||concurrency>4)throw new TypeError('invalid concurrency');
 const queue=new Set(),running=new Map(),done=new Set(),failed=new Set();
 let paused=true,disposed=false;
 const eligible=id=>/^PM-[0-9]{6}$/.test(id)&&Number(id.slice(3))>=1&&Number(id.slice(3))<=1000;
 const url=id=>new URL('library/'+id+'/index.html',globalThis.location.href).href;
 const allowed=()=>!disposed&&!paused&&!connection?.saveData&&(allowMetered||connection?.type==='wifi'||connection?.type==='ethernet');
 function report(){onProgress({queued:queue.size,running:running.size,done:done.size,failed:failed.size,paused});}
 async function run(id,controller){
  try{
   const cache=await storage.open('pm5-works-v1'),key=url(id);
   if(!await cache.match(key)){
    const response=await fetcher(key,{signal:controller.signal});
    if(!response.ok||response.redirected||!response.headers.get('content-type')?.includes('text/html'))throw Error('invalid artwork response');
    await cache.put(key,response);
   }
   done.add(id);
  }catch{if(controller.signal.aborted&&!disposed)queue.add(id);else if(!disposed)failed.add(id);}
  finally{running.delete(id);report();pump();}
 }
 function pump(){
  if(!allowed())return;
  while(running.size<concurrency&&queue.size){
   const id=queue.values().next().value;queue.delete(id);
   const controller=new AbortController();running.set(id,controller);void run(id,controller);
  }
  report();
 }
 function pause(){paused=true;for(const c of running.values())c.abort();report();}
 function resume(){if(disposed)return;paused=false;pump();}
 function enqueue(ids){if(disposed)return;for(const id of ids)if(eligible(id)&&!done.has(id)&&!running.has(id)){failed.delete(id);queue.add(id);}pump();report();}
 function networkChanged(){if(!allowed()){for(const c of running.values())c.abort();}else pump();}
 connection?.addEventListener?.('change',networkChanged);
 return {enqueue,pause,resume,dispose(){disposed=true;queue.clear();pause();connection?.removeEventListener?.('change',networkChanged);}};
}
