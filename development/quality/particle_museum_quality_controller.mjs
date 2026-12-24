// Experimental gallery-only policy. No artwork mutation or browser hooks.
export const tiers = Object.freeze([
  Object.freeze({fps:60,scale:1}), Object.freeze({fps:45,scale:1}),
  Object.freeze({fps:30,scale:.85}), Object.freeze({fps:24,scale:.7})
]);
export class QualityController {
  constructor(){this.reset();}
  reset(){this.level=0;this.mean=0;this.count=0;this.bad=0;this.good=0;}
  sample(ms,{active=true,auto=true,detail=false}={}){
    if(!active||!auto||detail){this.reset();return tiers[0];}
    if(!Number.isFinite(ms)||ms<=0||ms>=250)return tiers[this.level];
    this.mean=this.count?this.mean*.9+ms*.1:ms;
    if(++this.count<90)return tiers[this.level];
    this.count=0;
    if(this.mean>48){this.bad++;this.good=0;}
    else if(this.mean<25){this.good++;this.bad=0;}
    else {this.bad=0;this.good=0;}
    if(this.bad>=2){this.level=Math.min(3,this.level+1);this.bad=0;}
    if(this.good>=4){this.level=Math.max(0,this.level-1);this.good=0;}
    return tiers[this.level];
  }
  target({fps=false,resolution=false}={}){
    const t=tiers[this.level];return {fps:fps?t.fps:null,scale:resolution?t.scale:null};
  }
}
