"""Build an opt-in manifest from explicitly reviewed artwork revisions."""
import argparse
import hashlib
import json
import re
from pathlib import Path

CHECKS = ('standalone', 'timing', 'touch', 'parameters', 'restore', 'browser')

def register(library, reviews):
    root = Path(library).resolve()
    if not root.is_dir() or not isinstance(reviews, list):
        raise ValueError('invalid library or reviews')
    entries, seen = [], set()
    for review in reviews:
        ident = review.get('id', '')
        if not re.fullmatch(r'PM-[0-9]{6}', ident) or not 1 <= int(ident[3:]) <= 1000 or ident in seen:
            raise ValueError('invalid or duplicate artwork ID')
        seen.add(ident)
        fps, resolution = review.get('fps'), review.get('resolution')
        if review.get('approved') is not True or type(fps) is not bool or type(resolution) is not bool or not (fps or resolution):
            raise ValueError('explicit capability approval required')
        checks = review.get('checks', {})
        if any(checks.get(k) is not True for k in CHECKS) or not str(review.get('evidence') or '').strip():
            raise ValueError('review evidence required')
        path = (root / ident / 'index.html').resolve()
        if not path.is_relative_to(root):
            raise ValueError('artwork outside library')
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        if review.get('sha256') != digest:
            raise ValueError('reviewed artwork hash mismatch')
        entries.append(dict(id=ident, sha256=digest, protocol=1, fps=fps, resolution=resolution))
    return dict(schemaVersion=1, entries=sorted(entries, key=lambda e:e['id']))

if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('library', type=Path)
    p.add_argument('reviews', type=Path)
    p.add_argument('output', type=Path)
    a = p.parse_args()
    if a.output.resolve().is_relative_to(a.library.resolve()):
        p.error('output must be outside library')
    result = register(a.library, json.loads(a.reviews.read_text(encoding='utf-8')))
    with a.output.open('x', encoding='utf-8') as f:
        json.dump(result, f, indent=2)
