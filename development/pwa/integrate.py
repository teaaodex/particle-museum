from pathlib import Path
import sys

def integrate(source):
    anchor = '<title>Particle Museum 5.0</title>'
    head_tags = [
        '<link rel="manifest" href="./manifest.webmanifest">',
        '<meta name="theme-color" content="#111319">',
        '<link rel="apple-touch-icon" sizes="180x180" href="./icons/apple-touch-icon.png">',
        '<meta name="apple-mobile-web-app-capable" content="yes">',
        '<meta name="apple-mobile-web-app-title" content="Particle Museum">',
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    ]
    for tag in head_tags:
        if source.count(tag) > 1:
            raise ValueError("Multiple PWA head tags: " + tag)
        if tag not in source:
            if source.count(anchor) != 1:
                raise ValueError("Expected exactly one integration anchor: " + anchor)
            source = source.replace(anchor, anchor + tag, 1)
    script = '<script type="module" src="./development/pwa/register.mjs"></script>'
    if source.count(script) > 1:
        raise ValueError("Multiple PWA registration scripts")
    if script not in source:
        anchor = ';route();</script>'
        if source.count(anchor) != 1:
            raise ValueError("Expected exactly one integration anchor: " + anchor)
        source = source.replace(anchor, anchor + script, 1)
    safe_area = '@media(max-width:760px){header{padding-top:calc(14px + env(safe-area-inset-top,0px));padding-left:calc(16px + env(safe-area-inset-left,0px));padding-right:calc(16px + env(safe-area-inset-right,0px))}}'
    if source.count(safe_area) > 1:
        raise ValueError("Multiple iOS safe-area styles")
    if safe_area not in source:
        anchor = '</style>'
        if source.count(anchor) != 1:
            raise ValueError("Expected exactly one app stylesheet")
        source = source.replace(anchor, safe_area + anchor, 1)
    return source

if __name__ == "__main__":
    source, output = map(Path, sys.argv[1:])
    if source.resolve() == output.resolve():
        raise ValueError("Use a separate output path")
    result = integrate(source.read_bytes().decode("utf-8"))
    with output.open("xb") as handle:
        handle.write(result.encode("utf-8"))
