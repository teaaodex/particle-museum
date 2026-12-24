import {previewTarget,capabilities} from './particle_museum_quality_capabilities.mjs';
// Transport-independent prototype. Caller must verify source Window and origin.
export function createBridge({controller,manifest,send,makeSession=()=>crypto.randomUUID()}) {
  const frames=new Map();
  function detach(frame){const state=frames.get(frame);frames.delete(frame);if(state?.ready)send(frame,{type:'pm-quality-target',protocol:1,id:state.entry.id,session:state.session,fps:null,scale:null});}
  function attach(frame,entry,context){
    detach(frame);
    const cap=capabilities(entry,manifest);
    if(!context.active||!context.auto||context.detail||(!cap.fps&&!cap.resolution))return null;
    const session=makeSession();
    frames.set(frame,{entry:{...entry},context:{...context},session,ready:false,last:null});
    return session;
  }
  function update(frame){
    const state=frames.get(frame);if(!state?.ready)return false;
    const target=previewTarget(controller,state.entry,manifest,state.context);
    const key=JSON.stringify(target);if(key===state.last)return false;
    send(frame,{type:'pm-quality-target',protocol:1,id:state.entry.id,session:state.session,...target});
    state.last=key;return true;
  }
  function receive(frame,message){
    const state=frames.get(frame);
    if(!state||!message||message.type!=='pm-quality-ready'||message.protocol!==1||message.id!==state.entry.id||message.session!==state.session)return false;
    state.ready=true;update(frame);return true;
  }
  function clear(){for(const frame of frames.keys())detach(frame);}
  return {attach,detach,receive,update,clear};
}
