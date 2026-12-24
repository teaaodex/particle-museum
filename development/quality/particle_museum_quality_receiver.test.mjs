import test from 'node:test';
import assert from 'node:assert/strict';
import {createReceiver} from './particle_museum_quality_receiver.mjs';
import {createBridge} from './particle_museum_quality_bridge.mjs';
import {QualityController} from './particle_museum_quality_controller.mjs';
const parentWindow={},parentOrigin='https://example.test',id='a',session='s';
function setup(opts={}){const applied=[];const r=createReceiver({id,session,parentWindow,parentOrigin,apply:t=>applied.push(t),fps:true,resolution:true,...opts});const event=(patch={},extra={})=>({source:parentWindow,origin:parentOrigin,data:{type:'pm-quality-target',protocol:1,id,session,fps:30,scale:.85,...patch},...extra});return {r,applied,event};}
test('ready handshake',()=>assert.deepEqual(setup().r.ready,{type:'pm-quality-ready',protocol:1,id,session}));
test('valid target and duplicate',()=>{const {r,event,applied}=setup();assert.ok(r.receive(event()));assert.equal(r.receive(event()),false);assert.deepEqual(applied,[{fps:30,scale:.85}]);});
test('wrong source and origin',()=>{const {r,event}=setup();assert.equal(r.receive(event({},{source:{}})),false);assert.equal(r.receive(event({},{origin:'null'})),false);});
test('wrong session id protocol and type',()=>{const {r,event}=setup();for(const p of [{session:'old'},{id:'b'},{protocol:2},{type:'other'}])assert.equal(r.receive(event(p)),false);});
test('invalid settings',()=>{const {r,event}=setup();for(const p of [{fps:0},{fps:'30'},{scale:NaN},{scale:2},{scale:undefined}])assert.equal(r.receive(event(p)),false);});
test('unsupported features',()=>{const {r,event}=setup({resolution:false});assert.equal(r.receive(event()),false);assert.ok(r.receive(event({scale:null})));});
test('close restores native settings and rejects late messages',()=>{const {r,event,applied}=setup();r.receive(event());r.close();r.close();assert.equal(r.receive(event()),false);assert.deepEqual(applied.at(-1),{fps:null,scale:null});assert.equal(applied.length,2);});
test('wildcard origin rejected',()=>assert.throws(()=>setup({parentOrigin:'*'}),TypeError));
test('bridge to receiver integration',()=>{const {r,event,applied}=setup();const controller=new QualityController(),entry={id,sha256:'a'.repeat(64)};const bridge=createBridge({controller,manifest:new Map([[id,{...entry,protocol:1,fps:true,resolution:true}]]),makeSession:()=>session,send:(_,data)=>assert.ok(r.receive({...event(),data}))});bridge.attach(1,entry,{active:true,auto:true});assert.ok(bridge.receive(1,r.ready));for(let i=0;i<180;i++)controller.sample(60);assert.ok(bridge.update(1));assert.deepEqual(applied,[{fps:60,scale:1},{fps:45,scale:1}]);});
