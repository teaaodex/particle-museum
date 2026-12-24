import test from 'node:test';import assert from 'node:assert/strict';import {createQualityMonitor} from './particle_museum_quality_monitor.mjs';
function setup(){const calls=[];const parent={prepare:(_,e)=>e.ok?{}:null,connect:()=>true,detach:f=>calls.push(['detach',f]),clear:()=>calls.push(['clear']),update:f=>calls.push(['update',f])};return {calls,m:createQualityMonitor({parent})};}
const ctx={active:true,auto:true,budget:8};function run(m,n,ms=60,c=ctx){let l;for(let i=0;i<n;i++)l=m.sample(ms,c);return l;}
test('downgrade once and update registered frames only',()=>{const {m,calls}=setup();m.prepare('a',{ok:true},ctx);m.prepare('b',{},ctx);assert.equal(run(m,179),0);assert.equal(run(m,1),1);assert.deepEqual(calls,[['update','a']]);});
test('budget change discards partial window and settles',()=>{const {m}=setup();run(m,179);const c={...ctx,budget:7};assert.equal(run(m,180,60,c),0);assert.equal(run(m,179,60,c),0);assert.equal(run(m,1,60,c),1);});
test('recovery uses four windows',()=>{const {m}=setup();run(m,180);assert.equal(run(m,359,16),1);assert.equal(run(m,1,16),0);});
test('detail clears connections and resets quality',()=>{const {m,calls}=setup();m.prepare('a',{ok:true},ctx);run(m,180);assert.equal(m.sample(60,{...ctx,detail:true}),0);assert.equal(m.size(),0);assert.deepEqual(calls.at(-1),['clear']);});
test('detached frame receives no updates',()=>{const {m,calls}=setup();m.prepare('a',{ok:true},ctx);m.detach('a');run(m,180);assert.deepEqual(calls,[['detach','a']]);});
test('invalid samples do not advance policy',()=>{const {m}=setup();run(m,500,Infinity);assert.equal(run(m,179),0);assert.equal(run(m,1),1);});

test('expired connections are pruned before quality updates',()=>{
 const live=new Set(),updates=[];
 const parent={prepare:f=>{live.add(f);return {};},has:f=>live.has(f),connect:()=>true,detach:f=>live.delete(f),clear:()=>live.clear(),update:f=>updates.push(f)};
 const m=createQualityMonitor({parent});
 m.prepare('expired',{},ctx);m.prepare('live',{},ctx);
 live.delete('expired');
 assert.equal(run(m,180),1);
 assert.deepEqual(updates,['live']);
 assert.equal(m.size(),1);
 live.delete('live');assert.equal(m.size(),0);
});
