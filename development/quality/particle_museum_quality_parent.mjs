import {newBootstrapToken} from './particle_museum_quality_bootstrap.mjs';
import {capabilities,previewTarget} from './particle_museum_quality_capabilities.mjs';
// Caller must embed returned credentials in the audited endpoint before loading srcdoc.
export function createParent({controller,manifest,crypto=globalThis.crypto,Channel=globalThis.MessageChannel,timeout=5000}){
 const states=new Map();
 function detach(frame){const s=states.get(frame);if(!s)return;states.delete(frame);clearTimeout(s.timer);try{if(s.ready)s.port.postMessage({...s.base,type:'pm-quality-target',fps:null,scale:null});}finally{s.port?.close();}}
 function prepare(frame,entry,context){detach(frame);const cap=capabilities(entry,manifest);if(!context.active||!context.auto||context.detail||(!cap.fps&&!cap.resolution))return null;
 const base={protocol:1,id:entry.id,session:newBootstrapToken(crypto)};const token=newBootstrapToken(crypto);states.set(frame,{base,token,entry:{...entry},context:{...context}});return {...base,token,...cap};}
 function update(frame){const s=states.get(frame);if(!s?.ready)return false;const target=previewTarget(controller,s.entry,manifest,s.context);const key=JSON.stringify(target);if(key===s.last)return false;s.port.postMessage({...s.base,type:'pm-quality-target',...target});s.last=key;return true;}
 function connect(frame){const s=states.get(frame);if(!s||s.port||!frame.contentWindow)return false;const c=new Channel();s.port=c.port1;s.port.onmessage=e=>{const m=e.data;if(states.get(frame)!==s||s.ready||m?.type!=='pm-quality-ready'||m.protocol!==1||m.id!==s.base.id||m.session!==s.base.session)return;s.ready=true;clearTimeout(s.timer);update(frame);};s.port.start();s.timer=setTimeout(()=>{if(states.get(frame)===s)detach(frame);},timeout);try{frame.contentWindow.postMessage({...s.base,type:'pm-quality-init',token:s.token},'*',[c.port2]);}catch(e){c.port2.close();detach(frame);return false;}return true;}
 return {prepare,connect,update,detach,clear(){for(const f of states.keys())detach(f);},has:frame=>states.has(frame),size:()=>states.size};
}
