import fs from 'node:fs/promises';
const manifest=JSON.parse(await fs.readFile('catalog-manifest.json','utf8'));
const read=async p=>fs.readFile(p,'utf8');
const raw=(await Promise.all(manifest.metadataFiles.map(async p=>JSON.parse(await read(p)).effects))).flat();
const names=["モアレ干渉","フーリエ曲線","放射波紋","幾何学モーフ","軌道ネットワーク","スケルトンローディング","タブ遷移","ステップ進捗","アコーディオン遷移","状態インジケーター","対数極座標干渉","交差位相波面","光学位相渦","タルボットカーペット","ジュリア軌道","距離場等高線","重心座標プリズム","領域歪み縞","五回対称波場","対数螺旋位相"];
for(const [i,id] of manifest.missingMetadataIds.entries()){const h=await read('library/'+id+'/index.html');const config=JSON.parse(h.match(/\/\*CONFIG\*\/([\s\S]*?)\/\*END\*\//)[1]);raw.push({id,name:h.match(/<title>(.*?)<\/title>/)[1],ja:names[i],config,technology:/<canvas/.test(h)?'canvas2d':/<svg/.test(h)?'svg':'css'});}
const byId=new Map(raw.map(d=>[d.id,d]));if(raw.length!==600||byId.size!==600)throw Error('Metadata count mismatch');
const additions=[];
for(const w of manifest.works.slice(400)){const d=byId.get(w.id);if(!d)throw Error('Missing '+w.id);const html=await read(w.path);const config=JSON.parse(html.match(/\/\*CONFIG\*\/([\s\S]*?)\/\*END\*\//)[1]);const cat=d.cat||d.category||'追加作品',tech=d.technology||'canvas2d';const parameters=Object.keys(config).filter(k=>!['rate','speed','size','color'].includes(k)).map(key=>({key,label:key===d.key?d.label||key:key,min:0,max:100,step:1}));additions.push({id:d.id,name:d.name,ja:d.ja,cat,motion:d.motion||'粒子表現',tone:d.tone||'可変色',technology:tech,config,parameters,html,searchTags:{subject:{ja:[d.ja],en:[d.name]},category:{ja:[cat],en:[cat]},technology:{ja:[tech],en:[tech]},parameter:{ja:parameters.map(p=>p.label),en:parameters.map(p=>p.key)}}});}
const sources=new Map(await Promise.all(manifest.works.map(async w=>[w.id,await read(w.path)])));
const path='index.html';
let c=await read(path);
const m=c.match(/<script type="application\/json" id="particle-catalog">([\s\S]*?)<\/script>/);
if(!m)throw Error('Catalog script missing from '+path);
const a=JSON.parse(m[1]);
a.effects=a.effects.filter(d=>Number(d.id.slice(3))<=400).concat(additions.map(({html,...rest})=>rest));
a.effects=a.effects.map(({html,...rest})=>{if(!sources.has(rest.id))throw Error('Missing source '+rest.id);return rest;});
if(a.effects.length!==1000||new Set(a.effects.map(d=>d.id)).size!==1000)throw Error('Catalog count mismatch');
c=c.slice(0,m.index)+m[0].replace(m[1],()=>JSON.stringify(a).replace(/</g,'\\u003c'))+c.slice(m.index+m[0].length);
c=c.replaceAll('Particle Museum 4.5.5','Particle Museum 5.0');
await fs.writeFile(path,c);
console.log(path+' : 1000 works');
