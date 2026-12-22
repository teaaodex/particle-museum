import fs from 'node:fs/promises';
const expected=Array.from({length:1000},(_,i)=>'PM-'+String(i+1).padStart(6,'0'));
for(const path of ['index.html','index-streaming.html']){
 const html=await fs.readFile(path,'utf8');
 const data=JSON.parse(html.match(/<script type="application\/json" id="particle-catalog">([\s\S]*?)<\/script>/)[1]);
 const ids=data.effects.map(d=>d.id);
 if(ids.length!==1000||new Set(ids).size!==1000||expected.some(id=>!ids.includes(id)))throw Error(path+' coverage');
 for(const d of data.effects){const source=await fs.readFile('library/'+d.id+'/index.html','utf8');if(path==='index.html'&&d.html!==source)throw Error('Embedded source mismatch '+d.id);if(path==='index-streaming.html'&&Object.hasOwn(d,'html'))throw Error('Unexpected embedded source '+d.id);}
 console.log(path+': 1000 unique IDs and source files verified');
}
