// Explicit opt-in only. Never infer support from canvas or animation APIs.
export function capabilities(entry, manifest) {
  if (!entry || typeof entry.id !== 'string' || typeof entry.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(entry.sha256)) return {fps:false,resolution:false};
  const record = manifest instanceof Map ? manifest.get(entry.id) : undefined;
  if (!record || record.sha256 !== entry.sha256 || record.protocol !== 1) return {fps:false,resolution:false};
  return {fps:record.fps === true,resolution:record.resolution === true};
}
export function previewTarget(controller, entry, manifest, {active=false,auto=false,detail=false}={}) {
  if (!active || !auto || detail) return {fps:null,scale:null};
  return controller.target(capabilities(entry,manifest));
}
