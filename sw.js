/* Particle Museum PWA foundation. Scope-relative, works on GitHub Pages. */
const SHELL='pm5-shell-v9', WORKS='pm5-works-v1';
const base=new URL(self.registration.scope);
const app=new URL('index.html',base).href;
const shellFiles=['manifest.webmanifest','icons/pm.svg','icons/pm-192.png','icons/pm-512.png','development/pwa/prefetch.mjs','development/pwa/offline-controls.mjs','development/pwa/register.mjs'].map(p=>new URL(p,base).href);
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
// Keep the app document and its modules on the same installed generation.
async function appResponse(request){
 const cache=await caches.open(SHELL);
 const hit=await cache.match(app);
 if(hit)return hit;
 // Do not mix an unversioned network document with installed modules.
 return new Response('Application cache unavailable. Reconnect and reload after updating.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 const relative=url.pathname.slice(base.pathname.length);
 if(artwork.test(relative)&&!url.search)event.respondWith(artworkResponse(request));
 else if(!url.search&&shellFiles.includes(url.href))event.respondWith(caches.open(SHELL).then(async cache=>{const hit=await cache.match(request);return hit||new Response('Application module cache unavailable',{status:503});}));
 else if(request.mode==='navigate'&&(relative===''||relative==='index.html'||relative==='index-streaming.html'))event.respondWith(appResponse(request));
});
