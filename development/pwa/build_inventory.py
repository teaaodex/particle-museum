# Build-time inventory; run from repository root with Python 3.
import hashlib
import json
from pathlib import Path

def build(root):
    root = Path(root)
    entries = {}
    for number in range(1, 1001):
        ident = f"PM-{number:06d}"
        path = root / "library" / ident / "index.html"
        data = path.read_bytes()
        entries[ident] = {"sha256": hashlib.sha256(data).hexdigest(), "bytes": len(data)}
    return {"schemaVersion": 1, "entries": entries}

if __name__ == "__main__":
    root = Path(__file__).resolve().parents[2]
    inventory = build(root)
    output = root / "pwa-inventory.json"
    temp = output.with_suffix(".tmp")
    temp.write_text(json.dumps(inventory, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf-8")
    temp.replace(output)
