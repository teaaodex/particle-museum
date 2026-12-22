import fs from 'node:fs/promises';
import vm from 'node:vm';
const errors=[];let count=0,scripts=0;
for(let i=1;i<=1000;i++){
 const id='PM-'+String(i).padStart(6,'0'),path='library/'+id+'/index.html';
 try{
 const html=await fs.readFile(path,'utf8');count++;
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){
 if(/\bsrc\s*=/.test(m[1])||/type\s*=\s*["'](?:application\/json|importmap)/i.test(m[1]))continue;
 scripts++;try{new vm.Script(m[2],{filename:path});}catch(e){errors.push({id,error:e.message});}
 }
 }catch(e){errors.push({id,error:e.message});}
}
const report={works:count,scripts,errors};await fs.writeFile('syntax-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(errors.length||count!==1000)process.exitCode=1;
