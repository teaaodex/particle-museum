// Dedicated port transport prototype. Bootstrap must authenticate the peer separately.
import {createReceiver} from './particle_museum_quality_receiver.mjs';
export function connectQualityPort({port,id,session,apply,fps=false,resolution=false}) {
  if(!port||typeof port.postMessage!=='function'||typeof port.addEventListener!=='function')throw new TypeError('Invalid port');
  const peer={};
  const receiver=createReceiver({id,session,parentWindow:peer,parentOrigin:'port',apply,fps,resolution});
  const listener=e=>receiver.receive({source:peer,origin:'port',data:e.data});
  let closed=false;
  port.addEventListener('message',listener);port.start();port.postMessage(receiver.ready);
  return {close(){if(closed)return;closed=true;port.removeEventListener('message',listener);try{receiver.close();}finally{port.close();}}};
}
