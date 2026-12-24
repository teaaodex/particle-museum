import {QualityController} from './particle_museum_quality_controller.mjs';
// Call after the existing concurrency policy; it retains priority.
export function createQualityMonitor({controller=new QualityController(),parent,settleSamples=180}={}) {
 if(!parent || !Number.isInteger(settleSamples)||settleSamples<0) throw new TypeError('invalid monitor options');
 const frames=new Set(); let previousBudget=null, cooldown=0;
 function prune(){if(typeof parent.has==='function')for(const frame of frames)if(!parent.has(frame))frames.delete(frame);}
 function reset(){parent.clear();frames.clear();controller.reset();previousBudget=null;cooldown=0;}
 function sample(ms,{active=false,auto=false,detail=false,budget}={}){
  prune();
  if(!active||!auto||detail){reset();return controller.level;}
  if(!Number.isInteger(budget)||budget<1)return controller.level;
  if(previousBudget!==null&&budget!==previousBudget){cooldown=settleSamples;controller.count=0;controller.bad=0;controller.good=0;controller.mean=0;}
  previousBudget=budget;
  if(!Number.isFinite(ms)||ms<=0||ms>=250)return controller.level;
  if(cooldown>0){cooldown--;return controller.level;}
  const before=controller.level;controller.sample(ms,{active,auto,detail});
  if(before!==controller.level)for(const frame of frames)parent.update(frame);
  return controller.level;
 }
 return {sample,reset,prepare(frame,entry,context){frames.delete(frame);const credentials=parent.prepare(frame,entry,context);if(credentials)frames.add(frame);return credentials;},connect(frame){return frames.has(frame)&&parent.connect(frame);},detach(frame){frames.delete(frame);parent.detach(frame);},size:()=>{prune();return frames.size;}};
}
