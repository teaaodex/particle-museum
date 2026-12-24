from pathlib import Path
import sys

def integrate(source):
    replacements = [
        ('<title>Particle Museum 5.0</title>', '<title>Particle Museum 5.0</title><link rel="manifest" href="./manifest.webmanifest"><meta name="theme-color" content="#111319">'),
        (';route();</script></html>', ';route();</script><script type="module" src="./development/pwa/register.mjs"></script></html>'),
    ]
    for old, new in replacements:
        if source.count(old) != 1:
            raise ValueError("Expected exactly one integration anchor: " + old)
        source = source.replace(old, new, 1)
    return source

if __name__ == "__main__":
    source, output = map(Path, sys.argv[1:])
    if source.resolve() == output.resolve():
        raise ValueError("Use a separate output path")
    result = integrate(source.read_bytes().decode("utf-8"))
    with output.open("xb") as handle:
        handle.write(result.encode("utf-8"))
