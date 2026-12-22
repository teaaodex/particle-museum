import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
const start=Number(process.env.START||1),end=Number(process.env.END||1000);
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results=[];let next=start;
try{await Promise.all(Array.from({length:4},async()=>{
 const page=await browser.newPage({viewport:{width:320,height:240},deviceScaleFactor:1});
 await page.addInitScript(()=>{let seed=123456;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)});
 try{while(next<=end){
  const id='PM-'+String(next++).padStart(6,'0'),errors=[];
  const onError=e=>errors.push(e.message);page.on('pageerror',onError);
  try{
   const html=await fs.readFile('library/'+id+'/index.html','utf8');
   const match=html.match(/\/\*CONFIG\*\/([\s\S]*?)\/\*END\*\//);
   if(!match)throw Error('Missing CONFIG');
   const config=JSON.parse(match[1]);
   const sample=async(values)=>{
    await page.goto('about:blank');
    await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
    await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
    await page.goto('http://127.0.0.1:8765/library/'+id+'/index.html');
    await page.evaluate(values=>window.postMessage({type:'params',values},'*'),values);
    await page.clock.runFor(800);
    const image=await page.screenshot({timeout:10000});
    return createHash('sha256').update(image).digest('hex');
   };
   const a=await sample(config),b=await sample(config),parameters=[];
   for(const [key,value] of Object.entries(config)){
    const changed=typeof value==='number'?(value===0?10:value*0.5):typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?(value.toLowerCase()==='#ff00ff'?'#00ff00':'#ff00ff'):null;
    if(changed===null){parameters.push({key,status:'unsupported'});continue;}
    const c=await sample({...config,[key]:changed});
    parameters.push({key,status:a!==b?'inconclusive':a===c?'no-visible-change':'visible-change'});
   }
   results.push({id,parameters,errors});
  }catch(e){results.push({id,errors:[...errors,e.message]});}finally{page.off('pageerror',onError);}
 }}finally{await page.close();}
}));}finally{await browser.close();}
results.sort((a,b)=>a.id.localeCompare(b.id));
const counts={};for(const r of results)for(const p of r.parameters||[])counts[p.status]=(counts[p.status]||0)+1;
await fs.writeFile('parameter-report-'+start+'.json',JSON.stringify({tested:results.length,counts,results},null,2));
console.log(JSON.stringify({tested:results.length,counts,review:results.flatMap(r=>(r.parameters||[]).filter(p=>p.status!=='visible-change').map(p=>({id:r.id,...p}))),errors:results.filter(r=>r.errors.length)},null,2));
if(results.length!==end-start+1||results.some(r=>r.errors.length))process.exitCode=1;
