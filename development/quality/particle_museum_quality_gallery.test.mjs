import test from 'node:test';import assert from 'node:assert/strict';
import {createGalleryQuality} from './particle_museum_quality_gallery.mjs';
const entry={id:'a',sha256:'a'.repeat(64)},origin='https://example.test';
function setup(){let n=0;const sent=[],win={postMessage:(...args)=>sent.push(args)},frame={contentWindow:win};const g=createGalleryQuality({manifest:new Map([['a',{...entry,protocol:1,fps:true,resolution:true}]]),makeSession:()=>String(++n)});g.setContext({active:true,auto:true});const session=g.attach(frame,entry,origin);const event={source:win,origin,data:{type:'pm-quality-ready',protocol:1,id:'a',session}};return {g,frame,event,sent};}
test('verified handshake and exact destination',()=>{const {g,event,sent}=setup();assert.ok(g.receive(event));assert.equal(sent[0][1],origin);assert.equal(sent[0][0].fps,60);});
test('wrong origin or source rejected',()=>{const {g,event}=setup();assert.equal(g.receive({...event,origin:'null'}),false);assert.equal(g.receive({...event,source:{}}),false);});
test('detach rejects late ready',()=>{const {g,event,frame}=setup();g.detach(frame);assert.equal(g.receive(event),false);});
test('reuse rejects old session',()=>{const {g,event,frame}=setup();g.attach(frame,entry,origin);assert.equal(g.receive(event),false);});
test('detail clears registrations',()=>{const {g,event}=setup();g.setContext({active:true,auto:true,detail:true});assert.equal(g.receive(event),false);});
test('opaque origin and unknown artwork rejected',()=>{const {g,frame}=setup();assert.equal(g.attach(frame,entry,'null'),null);assert.equal(g.attach(frame,{...entry,id:'b'},origin),null);});
test('load changes quality target',()=>{const {g,event,sent}=setup();g.receive(event);for(let i=0;i<180;i++)g.sample(60);assert.equal(sent.at(-1)[0].fps,45);});
