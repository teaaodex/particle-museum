// Fail closed: only explicitly audited artwork revisions are eligible.
export function parseQualityManifest(raw) {
  if (!raw || raw.schemaVersion !== 1 || !Array.isArray(raw.entries)) throw new TypeError('Invalid manifest');
  const manifest = new Map();
  for (const e of raw.entries) {
    if (!e || !/^PM-\d{6}$/.test(e.id) || !/^[a-f0-9]{64}$/.test(e.sha256) || e.protocol !== 1 || typeof e.fps !== 'boolean' || typeof e.resolution !== 'boolean' || (!e.fps && !e.resolution) || manifest.has(e.id)) throw new TypeError('Invalid or duplicate artwork entry');
    manifest.set(e.id, Object.freeze({sha256:e.sha256,protocol:1,fps:e.fps,resolution:e.resolution}));
  }
  return manifest;
}
