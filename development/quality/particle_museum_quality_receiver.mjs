// Opt-in artwork endpoint. No global animation or canvas overrides.
export function createReceiver({id,session,parentWindow,parentOrigin,apply,fps=false,resolution=false}) {
  if(typeof id!=='string'||!id||typeof session!=='string'||!session||!parentWindow||typeof apply!=='function'||typeof parentOrigin!=='string'||!parentOrigin||parentOrigin==='*')throw new TypeError('Invalid endpoint');
  let closed=false,last=null;
  const ready={type:'pm-quality-ready',protocol:1,id,session};
  function receive(event){
    if(closed||event?.source!==parentWindow||event.origin!==parentOrigin)return false;
    const m=event.data;
    if(!m||m.type!=='pm-quality-target'||m.protocol!==1||m.id!==id||m.session!==session)return false;
    if(!(m.fps===null||(fps&&[60,45,30,24].includes(m.fps))))return false;
    if(!(m.scale===null||(resolution&&[1,.85,.7].includes(m.scale))))return false;
    const target={fps:m.fps,scale:m.scale},key=JSON.stringify(target);
    if(key===last)return false;
    apply(target);last=key;return true;
  }
  function close(){if(closed)return;closed=true;apply({fps:null,scale:null});}
  return {ready,receive,close};
}
