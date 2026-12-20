"""Exercise a trusted Linux release ZIP with real X11 window, key and pointer events."""

import argparse
import hashlib
from importlib.util import find_spec
import json
import os
from pathlib import Path
import shutil
import stat
import subprocess
import sys
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
FOLDERS = {
    "HOME": "home",
    "XDG_CONFIG_HOME": "config",
    "XDG_CACHE_HOME": "cache",
    "XDG_DATA_HOME": "data",
    "XDG_RUNTIME_DIR": "run",
    "XDG_STATE_HOME": "state",
    "TMPDIR": "tmp",
}
PROFILE_DIR = "godot/app_userdata/Cut for Parts"


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def extract(source, dest):
    """Reject unexpected paths and packaging mistakes before trying the executable."""
    with zipfile.ZipFile(source) as archive:
        entries = archive.infolist()
        if len(entries) > 1000 or sum(e.file_size for e in entries) > 800 * 1024 * 1024:
            raise ValueError("Unexpectedly large archive")
        paths = set()
        for entry in entries:
            path = Path(entry.filename)
            if (
                path.is_absolute()
                or ".." in path.parts
                or path in paths
                or stat.S_ISLNK(entry.external_attr >> 16)
            ):
                raise ValueError(f"Unsafe or duplicate ZIP member {path}")
            paths.add(path)
        bins = [e for e in entries if Path(e.filename).name == "CutForParts.x86_64"]
        if len(bins) != 1 or not (bins[0].external_attr >> 16) & 0o111:
            raise ValueError("Expected one CutForParts.x86_64 with executable permission")
        archive.extractall(dest)  # Reads and checks the CRC of every member.
        binary = dest / bins[0].filename
        binary.chmod(0o700)
        return binary


def migrated_fixture(data, case):
    # Test the game's own upgrade path. An intentionally partial v5 yard has
    # First Light and the first cup cleared. All actual material gains happen in play.
    data.mkdir(parents=True)
    yard = dict(
        cash=1460,
        seed=7731,
        unlocked=1,
        installed=[True],
        seen=[True],
        best=[260],
        cleared=[True],
        cups=[1],
        fit=[0, 0, 0, 3],
        rack=[[], [], [], [False, False, False, True]],
    )
    if case == "overlays":
        # Seed an affordable Airlift so an unintended purchase is observable.
        yard.update(cash=3300, expansion=3, line={"stock": [20, 20], "stage": 2, "gates": [0, 1]})
    source = data / "scrapyard5.cfg"
    source.write_text("[iron]\nyard=" + json.dumps(yard) + "\njob=1\nsilent=true\nreduced=true\n")
    return source


def run(args, case):
    out = args.out / case
    out.mkdir()
    with tempfile.TemporaryDirectory(prefix="pit-live-") as tmp:
        root = Path(tmp).resolve()
        binary = extract(args.archive, root / "archive")
        env = dict(
            os.environ,
            LC_ALL="C.UTF-8",
            XDG_SESSION_TYPE="x11",
            LP_NUM_THREADS="1",
            LIBGL_ALWAYS_SOFTWARE="1",
            NO_AT_BRIDGE="1",
            OPENBLAS_NUM_THREADS="1",
            OMP_NUM_THREADS="1",
        )
        for key in ("DBUS_SESSION_BUS_ADDRESS", "SESSION_MANAGER", "WAYLAND_DISPLAY", "DISPLAY", "XAUTHORITY"):
            env.pop(key, None)
        for key, folder in FOLDERS.items():
            (root / folder).mkdir(mode=0o700)
            env[key] = str(root / folder)
        (root / "home/Downloads").mkdir()
        (root / "config/user-dirs.dirs").write_text('XDG_DOWNLOAD_DIR="$HOME/Downloads"\n')
        if case in ("workshop", "overlays"):
            source = migrated_fixture(root / "data" / PROFILE_DIR, case)
            previous = source.read_bytes()
        settings = {
            "archive": args.archive.name,
            "archive_sha256": digest(args.archive),
            "linux_sha256": digest(binary),
            "size": args.size,
            "case": case,
            "rounds": args.rounds,
            "shots": args.shots,
        }
        (out / "build.json").write_text(json.dumps(settings, indent=2) + "\n")
        cmd = [
            "xvfb-run",
            "-a",
            "-n",
            "121",
            "-s",
            "-screen 0 1600x900x24 -noreset",
            "dbus-run-session",
            "--",
            sys.executable,
            "-B",
            "-u",
            str(HERE / "session.py"),
            str(binary),
            str(out),
        ]
        with (out / "session.log").open("w") as log:
            rc = subprocess.run(cmd, cwd=root, env=env, stderr=log).returncode
        if rc:
            print((out / "session.log").read_text(errors="replace")[-2000:], file=sys.stderr)
            return 1
        if case in ("workshop", "overlays") and previous != source.read_bytes():
            raise RuntimeError("The game changed the legacy profile")
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, help="Trusted Pit Kings Linux release ZIP")
    parser.add_argument("out", type=Path, help="New report directory")
    parser.add_argument("--case", choices=("all", "menus", "workshop", "overlays", "tutorial"), default="all")
    parser.add_argument("--shots", action="store_true", help="Capture PNGs with ImageMagick")
    parser.add_argument("--size", choices=("1190x700", "960x540", "1360x800"), default="1190x700")
    parser.add_argument("--rounds", type=int, default=2, help="Menu repetitions, from 1 to 30")
    args = parser.parse_args()
    args.archive = args.archive.resolve()
    args.out = args.out.resolve()
    if args.out.exists() or not args.archive.is_file() or not 1 <= args.rounds <= 30:
        parser.error("Supply a Linux ZIP, a new output directory and 1 to 30 rounds.")
    tools = ["xvfb-run", "Xvfb", "xauth", "dbus-run-session", "xfwm4"]
    if args.shots:
        tools.append("import")
    missing = [name for name in tools if not shutil.which(name)]
    if not find_spec("Xlib"):
        missing.append("python-xlib")
    if missing or sys.platform != "linux":
        print("SKIP missing", ", ".join(missing or ["Linux"]))
        return 77
    args.out.mkdir(mode=0o700, parents=True)
    for case in ("menus", "workshop", "overlays") if args.case == "all" else (args.case,):
        if run(args, case):
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
