/* Particle Museum PWA foundation. Scope-relative, works on GitHub Pages. */
const SHELL='pm5-shell-v11', WORKS='pm5-works-v1';
const base=new URL(self.registration.scope);
const app=new URL('index.html',base).href;
const shellFiles=['manifest.webmanifest','icons/pm.svg','icons/apple-touch-icon.png','icons/pm-192.png','icons/pm-512.png','development/pwa/prefetch.mjs','development/pwa/offline-controls.mjs','development/pwa/register.mjs'].map(p=>new URL(p,base).href);
const artwork=/^library\/PM-[0-9]{6}\/index\.html$/;
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(SHELL).then(cache=>cache.addAll([app,...shellFiles].map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys()){if(/^pm5-shell-v[0-9]+$/.test(key)&&key!==SHELL)await caches.delete(key);}await self.clients.claim();})()));
async function artworkResponse(request){
 const cache=await caches.open(WORKS);
 const hit=await cache.match(request);
 if(hit)return hit;
 const response=await fetch(request);
 if(response.ok&&!response.redirected&&response.headers.get('content-type')?.includes('text/html')){
  try{await cache.put(request,response.clone());}catch{}
 }
 return response;
}
async function shellResponse(request){
 const cache=await caches.open(SHELL);
 const hit=await cache.match(request);
 if(hit)return hit;
 try{
  const response=await fetch(request);
  if(response.ok&&!response.redirected){
   try{await cache.put(request,response.clone())}catch(error){console.warn('Unable to cache PWA shell resource',request.url,error)}
  }
  return response;
 }catch(error){
  console.warn('PWA shell resource unavailable',request.url,error);
  return new Response('PWA resource unavailable. Reconnect and reload the app.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 }
}
// Keep the app document and its modules on the same installed generation.
async function appResponse(request){
 const cache=await caches.open(SHELL);
 const hit=await cache.match(app);
 if(hit)return hit;
 try{
  const response=await fetch(new Request(app,{cache:'reload'}));
  if(response.ok&&!response.redirected&&response.headers.get('content-type')?.includes('text/html')){
   try{await cache.put(app,response.clone())}catch(error){console.warn('Unable to cache PWA app shell',error)}
  }
  return response;
 }catch(error){
  console.warn('PWA app shell unavailable',error);
  return new Response('Application cache unavailable. Reconnect and reload after updating.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 }
}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 const relative=url.pathname.slice(base.pathname.length);
 if(artwork.test(relative)&&!url.search)event.respondWith(artworkResponse(request));
 else if(!url.search&&shellFiles.includes(url.href))event.respondWith(shellResponse(request));
 else if(request.mode==='navigate'&&(relative===''||relative==='index.html'||relative==='index-streaming.html'))event.respondWith(appResponse(request));
});
