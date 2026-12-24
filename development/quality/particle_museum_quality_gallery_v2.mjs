import {createBridge} from './particle_museum_quality_bridge_v2.mjs';
import {QualityController} from './particle_museum_quality_controller.mjs';
// Browser adapter prototype. Caller supplies verified artwork hash and exact origin.
export function createGalleryQuality({manifest,makeSession,controller=new QualityController()}) {
  const frames=new Map();
  let active=false;
  const bridge=createBridge({manifest,controller,makeSession,send(frame,message){const r=frames.get(frame);if(r&&frame.contentWindow===r.window)r.window.postMessage(message,r.origin);}});
  function detach(frame){bridge.detach(frame);frames.delete(frame);}
  function clear(){bridge.clear();frames.clear();controller.reset();}
  function setContext({active:visible=false,auto=false,detail=false}={}){const next=visible&&auto&&!detail;if(!next)clear();active=next;}
  function attach(frame,entry,origin){detach(frame);if(!active||!frame?.contentWindow)return null;try{const u=new URL(origin);if(!['http:','https:'].includes(u.protocol)||u.origin!==origin)return null;}catch{return null;}
    const session=bridge.attach(frame,entry,{active:true,auto:true});if(session)frames.set(frame,{window:frame.contentWindow,origin});return session;
  }
  function receive(event){if(!active)return false;for(const [frame,r] of frames){if(event.source===r.window&&event.origin===r.origin&&frame.contentWindow===r.window)return bridge.receive(frame,event.data);}return false;}
  function sample(ms){if(!active)return;controller.sample(ms);for(const frame of frames.keys())bridge.update(frame);}
  return {attach,detach,clear,setContext,receive,sample};
}
