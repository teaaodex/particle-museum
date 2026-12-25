from pathlib import Path
import sys

def integrate(source):
    if source.count('<link rel="manifest" href="./manifest.webmanifest">') > 1:
        raise ValueError("Multiple manifest links")
    if '<link rel="manifest" href="./manifest.webmanifest">' not in source:
        anchor = '<title>Particle Museum 5.0</title>'
        if source.count(anchor) != 1:
            raise ValueError("Expected exactly one integration anchor: " + anchor)
        source = source.replace(anchor, anchor + '<link rel="manifest" href="./manifest.webmanifest"><meta name="theme-color" content="#111319">', 1)
    script = '<script type="module" src="./development/pwa/register.mjs"></script>'
    if source.count(script) > 1:
        raise ValueError("Multiple PWA registration scripts")
    if script not in source:
        anchor = ';route();</script>'
        if source.count(anchor) != 1:
            raise ValueError("Expected exactly one integration anchor: " + anchor)
        source = source.replace(anchor, anchor + script, 1)
    return source

if __name__ == "__main__":
    source, output = map(Path, sys.argv[1:])
    if source.resolve() == output.resolve():
        raise ValueError("Use a separate output path")
    result = integrate(source.read_bytes().decode("utf-8"))
    with output.open("xb") as handle:
        handle.write(result.encode("utf-8"))
