import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MessageChannel} from 'node:worker_threads';
import {once} from 'node:events';
import {connectQualityPort} from './particle_museum_quality_port.mjs';
const msg={type:'pm-quality-target',protocol:1,id:'a',session:'s',fps:30,scale:.85};
for(const [name,m,expected] of [['valid',msg,true],['wrong session',{...msg,session:'old'},false],['wrong id',{...msg,id:'b'},false],['invalid fps',{...msg,fps:99},false]])test(name,async()=>{
 const {port1,port2}=new MessageChannel();const values=[];const ready=once(port1,'message');const endpoint=connectQualityPort({port:port2,id:'a',session:'s',fps:true,resolution:true,apply:v=>values.push(v)});
 try{assert.equal((await ready)[0].type,'pm-quality-ready');port1.postMessage(m);port1.postMessage({...msg,fps:24});
 await new Promise((resolve,reject)=>{const deadline=Date.now()+1000;function poll(){if(values.some(v=>v.fps===24))resolve();else if(Date.now()>deadline)reject(new Error('timeout'));else setTimeout(poll,5);}poll();});
 assert.equal(values.length,expected?2:1);endpoint.close();assert.deepEqual(values.at(-1),{fps:null,scale:null});endpoint.close();assert.equal(values.length,expected?3:2);
 }finally{endpoint.close();port1.close();}
});
