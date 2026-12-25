import fs from 'node:fs/promises';
const expected=Array.from({length:1000},(_,i)=>'PM-'+String(i+1).padStart(6,'0'));
const html=await fs.readFile('index.html','utf8');
const catalog=html.match(/<script type="application\/json" id="particle-catalog">([\s\S]*?)<\/script>/);
if(!catalog)throw Error('Catalog script missing from index.html');
const data=JSON.parse(catalog[1]);
const ids=data.effects.map(d=>d.id);
if(ids.length!==1000||new Set(ids).size!==1000||expected.some(id=>!ids.includes(id)))throw Error('index.html coverage');
for(const d of data.effects){if(Object.hasOwn(d,'html'))throw Error('Unexpected embedded source '+d.id);await fs.access('library/'+d.id+'/index.html');}
if(html.split('pm-offline-slot').length!==2||html.split('development/pwa/register.mjs').length!==2)throw Error('PWA settings integration missing or duplicated in index.html');
console.log('index.html: 1000 unique IDs, separate artwork sources, and PWA settings integration verified');
