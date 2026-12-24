import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MessageChannel} from 'node:worker_threads';
import {webcrypto} from 'node:crypto';
import {createBootstrap,newBootstrapToken} from './particle_museum_quality_bootstrap.mjs';
const parent={}, token='a'.repeat(64), id='PM-000001',session='s';
const data={type:'pm-quality-init',protocol:1,id,session,token};
for(const [name,change] of [['valid',{}],['wrong parent',{source:{}}],['wrong origin',{origin:'https://other.test'}],['wrong token',{data:{...data,token:'b'.repeat(64)}}],['wrong session',{data:{...data,session:'old'}}],['missing port',{ports:[]}]])test(name,()=>{const {port1,port2}=new MessageChannel();const b=createBootstrap({parentWindow:parent,parentOrigin:'null',id,session,token,apply(){}});try{const e={source:parent,origin:'null',data,ports:[port2],...change};assert.equal(b.receive(e),name==='valid');if(name==='valid')assert.equal(b.receive(e),false);b.close();assert.equal(b.receive(e),false);}finally{b.close();port1.close();port2.close();}});
test('random token',()=>{const a=newBootstrapToken(webcrypto);assert.match(a,/^[a-f0-9]{64}$/);assert.notEqual(a,newBootstrapToken(webcrypto));});
