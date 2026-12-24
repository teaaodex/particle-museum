import test from 'node:test';
import assert from 'node:assert/strict';
import {createBridge} from './particle_museum_quality_bridge.mjs';
import {QualityController} from './particle_museum_quality_controller.mjs';
const entry={id:'a',sha256:'a'.repeat(64)},ctx={active:true,auto:true};
function setup(){let seq=0;const sent=[],controller=new QualityController();const bridge=createBridge({controller,manifest:new Map([['a',{...entry,protocol:1,fps:true}]]),send:(f,m)=>sent.push([f,m]),makeSession:()=>String(++seq)});return {bridge,sent,controller};}
const ready=session=>({type:'pm-quality-ready',protocol:1,id:'a',session});
test('unknown artwork excluded',()=>{const {bridge}=setup();assert.equal(bridge.attach(1,{...entry,id:'b'},ctx),null)});
test('detail excluded',()=>{const {bridge}=setup();assert.equal(bridge.attach(1,entry,{...ctx,detail:true}),null)});
test('manual excluded',()=>{const {bridge}=setup();assert.equal(bridge.attach(1,entry,{...ctx,auto:false}),null)});
test('wait for ready',()=>{const {bridge,sent}=setup();bridge.attach(1,entry,ctx);assert.equal(bridge.update(1),false);assert.equal(sent.length,0)});
test('only supported target sent',()=>{const {bridge,sent}=setup();const s=bridge.attach(1,entry,ctx);assert.ok(bridge.receive(1,ready(s)));assert.equal(sent[0][1].fps,60);assert.equal(sent[0][1].scale,null)});
test('recycled frame rejects old session',()=>{const {bridge,sent}=setup();const s=bridge.attach(1,entry,ctx);bridge.attach(1,entry,ctx);assert.equal(bridge.receive(1,ready(s)),false);assert.equal(sent.length,0)});
test('wrong frame rejected',()=>{const {bridge}=setup();const s=bridge.attach(1,entry,ctx);assert.equal(bridge.receive(2,ready(s)),false)});
test('duplicate suppressed and changed target sent',()=>{const {bridge,sent,controller}=setup();const s=bridge.attach(1,entry,ctx);bridge.receive(1,ready(s));assert.equal(bridge.update(1),false);for(let i=0;i<180;i++)controller.sample(60);assert.ok(bridge.update(1));assert.equal(sent[1][1].fps,45)});
test('detach and clear invalidate sessions',()=>{const {bridge}=setup();let s=bridge.attach(1,entry,ctx);bridge.detach(1);assert.equal(bridge.receive(1,ready(s)),false);s=bridge.attach(1,entry,ctx);bridge.clear();assert.equal(bridge.receive(1,ready(s)),false)});
