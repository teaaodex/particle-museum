"""Read-only candidate inventory; never grants quality capabilities."""
import argparse, hashlib, json, re
from pathlib import Path

PATTERNS = {
    'canvas2d': r'getContext\s*\(\s*[\'\"]2d[\'\"]',
    'webgl': r'getContext\s*\(\s*[\'\"](?:experimental-webgl|webgl2?)[\'\"]',
    'raf': r'\brequestAnimationFrame\s*\(',
    'timer': r'\b(?:setInterval|setTimeout)\s*\(',
    'css_animation': r'@(?:-webkit-)?keyframes\b',
    'svg': r'<svg\b',
    'external_script': r'<script\b[^>]*\bsrc\s*=',
}

def audit(root):
    root = Path(root)
    if not root.is_dir(): raise ValueError('library directory missing')
    entries = []
    for path in sorted(root.glob('PM-*/index.html')):
        ident = path.parent.name
        if not re.fullmatch(r'PM-\d{6}', ident): continue
        raw = path.read_bytes()
        source = raw.decode('utf-8', errors='replace')
        signals = [k for k,v in PATTERNS.items() if re.search(v,source,re.I)]
        entries.append({'id':ident,'sha256':hashlib.sha256(raw).hexdigest(),'signals':signals,'status':'review_required'})
    expected = {f'PM-{i:06d}' for i in range(1,1001)}
    found = {e['id'] for e in entries}
    return {'count':len(entries),'missing':sorted(expected-found),'unexpected':sorted(found-expected),'entries':entries,'approved':0}

if __name__ == '__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('library',type=Path); p.add_argument('output',type=Path)
    a=p.parse_args()
    if a.output.resolve().is_relative_to(a.library.resolve()): p.error('output must be outside library')
    result=audit(a.library)
    with a.output.open('x',encoding='utf-8') as f: json.dump(result,f,ensure_ascii=False,indent=2)
    raise SystemExit(1 if result['missing'] or result['unexpected'] else 0)
