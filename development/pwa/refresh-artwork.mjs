/* Verify bytes before replacing any cached artwork. */
export async function refreshArtwork({id,entry,cache,base,fetcher=globalThis.fetch,crypto=globalThis.crypto}){
 if(!/^PM-[0-9]{6}$/.test(id)||Number(id.slice(3))<1||Number(id.slice(3))>1000||!entry||!/^[a-f0-9]{64}$/.test(entry.sha256)||!Number.isSafeInteger(entry.bytes)||entry.bytes<1)throw new TypeError('invalid inventory entry');
 const url=new URL('library/'+id+'/index.html',base).href;
 async function matches(response){
  if(!response)return false;
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength!==entry.bytes)return false;
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  return hash===entry.sha256;
 }
 if(await matches(await cache.match(url)))return 'unchanged';
 const response=await fetcher(url,{cache:'no-store'});
 if(!response.ok||response.redirected||!response.headers.get('content-type')?.includes('text/html')||!await matches(response.clone()))throw Error('artwork integrity mismatch');
 await cache.put(url,response);
 return 'updated';
}
