import {connectQualityPort} from './particle_museum_quality_port.mjs';
// Token must be generated per iframe by the parent and embedded only in its audited endpoint.
export function createBootstrap({parentWindow,parentOrigin,id,session,token,apply,fps=false,resolution=false}) {
 if(!parentWindow||typeof parentOrigin!=='string'||!parentOrigin||parentOrigin==='*'||!/^PM-\d{6}$/.test(id)||typeof session!=='string'||!session||typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token)||typeof apply!=='function')throw new TypeError('Invalid bootstrap');
 let endpoint=null,closed=false;
 return {receive(event){
  const m=event?.data;
  if(closed||endpoint||event?.source!==parentWindow||event.origin!==parentOrigin||m?.type!=='pm-quality-init'||m.protocol!==1||m.id!==id||m.session!==session||m.token!==token||event.ports?.length!==1)return false;
  endpoint=connectQualityPort({port:event.ports[0],id,session,apply,fps,resolution});return true;
 },close(){closed=true;endpoint?.close();}};
}
export function newBootstrapToken(crypto=globalThis.crypto){const bytes=crypto.getRandomValues(new Uint8Array(32));return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');}
