"""Assemble one offline file from the HTML template and shared Godot assets."""
from base64 import b64encode
import json
from pathlib import Path
import sys
import hashlib
import wave

here = Path(__file__).resolve().parent
src = here.parent / 'CutForParts'
mime = {'.png': 'image/png', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.ttf': 'font/ttf'}


def enc(path):
    # Stock FLAC STREAMINFO stores the checksum of the original PCM samples.
    # The web copies use lossless compression to keep downloads small.
    if path.suffix == '.wav' and path.stem in ('yard', 'workbench', 'freight', 'linefloor', 'linebeat', 'rush', 'titans', 'platform', 'homesix', 'terminus', 'arena', 'daybreak', 'lfunseal', 'lfclasp'):
        flac = (here / 'music' / (path.stem + '.flac')).read_bytes()
        with wave.open(str(path)) as stream:
            pcm = stream.readframes(stream.getnframes())
        if flac[:4] != b'fLaC' or flac[26:42] != hashlib.md5(pcm, usedforsecurity=False).digest():
            raise ValueError(f'Stale FLAC for {path.name}. Refresh the lossless web copy')
        return 'data:audio/flac;base64,' + b64encode(flac).decode('ascii')
    return 'data:' + mime[path.suffix] + ';base64,' + b64encode(path.read_bytes()).decode('ascii')


def build():
    assets = {}
    for folder in ['audio', 'art']:
        for path in sorted((src / folder).iterdir()):
            if path.suffix not in ('.svg', '.png', '.wav'):
                continue
            key = path.stem.removeprefix('robot_')
            if key in assets:
                raise ValueError(f"Duplicate asset key {key}")
            assets[key] = enc(path)

    html = (here / 'page.html').read_text(encoding='utf-8')
    values = {'assets': json.dumps(assets)}
    for key, name in [('pitdata', 'pit'), ('orders', 'orders'), ('economy', 'economy'), ('journaldata', 'journal'), ('freightdata', 'freight')]:
        values[key] = (src / f'{name}.json').read_text(encoding='utf-8')
    for font in ('display', 'ui'):
        values[font] = enc(src / 'art' / f'{font}.ttf')
    for path in sorted(here.glob('*.js')):
        values[path.stem] = path.read_text(encoding='utf-8')
    for key, value in values.items():
        placeholder = f'@{key}@'
        if html.count(placeholder) != 1:
            raise ValueError(f"Expected one {placeholder} in page.html")
        html = html.replace(placeholder, value)
    licenses = '\n'.join(f.read_text(encoding='utf-8') for f in sorted((src / 'art').glob('OFL*.txt')))
    return html.replace('</html>', '<!--\n' + licenses.replace('--', '—') + '\n-->\n</html>')


if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else here.parent / 'Cut_for_Parts_Pit_Kings.html'
    out.write_text(build(), encoding='utf-8')
    print(out, out.stat().st_size)
