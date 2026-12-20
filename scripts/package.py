"""Build local unsigned playtests. Never publishes or contacts a release service.

Provide the Godot license directory with LICENSE.txt, COPYRIGHT.txt and
AUTHORS.md from the running engine's release. Both Godot-prefixed and stock
license names are supported. The project supplies its own font notices.
"""
import argparse
import hashlib
from pathlib import Path
import os
import re
import tempfile
import subprocess
import sys
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
PROJECT = ROOT / 'CutForParts'
VERSION = re.search(r'config/version="([^"]+)"', (PROJECT / 'project.godot').read_text())[1]
DESKTOP = {'Windows': ('Windows Desktop', 'exe'), 'Linux': ('Linux x86_64', 'x86_64')}


def command(*args, env=None):
    result = subprocess.run(args, env=env, cwd=ROOT, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    if result.returncode or 'SCRIPT ERROR:' in result.stdout or 'ERROR:' in result.stdout:
        raise SystemExit(result.stdout)
    return result.stdout.strip()


def notices(folder):
    files = list((PROJECT / 'art').glob('OFL-*.txt'))
    if len(files) < 2:
        raise SystemExit('Missing font notices')
    for name in ('LICENSE.txt', 'COPYRIGHT.txt', 'AUTHORS.md'):
        full = folder / ('Godot-' + name)
        files.append(full if full.is_file() else folder / name)
    if any(not f.is_file() or not f.stat().st_size for f in files):
        raise SystemExit('Missing desktop license files')
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--desktop-licenses', type=Path, help='Also export Windows and Linux with these Godot licenses')
    parser.add_argument('--out', type=Path, default=ROOT / 'dist' / VERSION)
    args = parser.parse_args()
    out = args.out.resolve()
    out.mkdir(parents=True, exist_ok=True)
    tmp = ROOT / 'build'
    tmp.mkdir(exist_ok=True)
    base = 'Pit-Kings-' + VERSION
    html = out / (base + '.html')
    command(sys.executable, 'web/build.py', html)
    payload = html.read_text(encoding='utf-8')
    if '<canvas id="game"' not in payload or '@game@' in payload:
        raise SystemExit('Incomplete web build')
    products = [html]
    if args.desktop_licenses:
        legal = notices(args.desktop_licenses)
        if not command('godot', '--version').startswith('4.8.'):
            raise SystemExit('Desktop exports require Godot 4.8')
        command('godot', '--headless', '--path', PROJECT, '--import')
        for label, (preset, suffix) in DESKTOP.items():
            binary = tmp / ('CutForParts.' + suffix)
            command('godot', '--headless', '--path', PROJECT, '--export-release', preset, binary)
            # Loading a pack opens the main scene and normally writes a save.
            with tempfile.TemporaryDirectory(dir=tmp) as profile:
                env = dict(os.environ, XDG_DATA_HOME=profile, APPDATA=profile, HOME=profile)
                command('godot', '--headless', '--main-pack', binary, '--quit-after', '15', env=env)
            archive = out / f'{base}-{label}-x64.zip'
            with ZipFile(archive, 'w', compression=ZIP_DEFLATED, compresslevel=6) as z:
                z.write(binary, binary.name)
                z.write(ROOT / 'PLAY.md', 'PLAY.md')
                for source in legal:
                    z.write(source, 'licenses/' + source.name)
            with ZipFile(archive) as z:
                if z.testzip() or z.getinfo(binary.name).file_size != binary.stat().st_size:
                    raise SystemExit('Archive validation failed')
            products.append(archive)
    sums = ''.join(f'{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.name}\n' for path in products)
    (out / 'SHA256SUMS.txt').write_text(sums)
    print(sums, end='')


if __name__ == '__main__':
    main()
