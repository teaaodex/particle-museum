import fs from 'node:fs/promises';
const ids=Array.from({length:1000},(_,i)=>'PM-'+String(i+1).padStart(6,'0'));
for(const id of ids){const b=await fs.readFile('thumbnails/'+id+'.jpg');if(b.length<100||b[0]!==255||b[1]!==216)throw Error('Invalid JPEG '+id);}
for(const p of ['index.html','index-streaming.html']){
 let h=await fs.readFile(p,'utf8');
 const old="art.style.backgroundImage=snapshots[d.id]?'url('+snapshots[d.id]+')':'';";
 const next="art.style.backgroundImage='url(thumbnails/'+d.id+'.jpg)';";
 if(!h.includes(next)){if(!h.includes(old))throw Error('Gallery hook missing '+p);h=h.replace(old,next);await fs.writeFile(p,h);}
}
console.log('Validated and linked 1000 JPEG thumbnails');
