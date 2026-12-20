"""Assemble the offline sparring lab using this checkout's own web build."""
from pathlib import Path
import json
import re
import subprocess
import sys
import tempfile

here = Path(__file__).resolve().parent
root = here.parents[1]
web = root / "web"
build = root / "build"
build.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(dir=build) as scratch:
    src = Path(scratch) / "bundle.html"
    subprocess.run([sys.executable, web / "build.py", src], check=True, stdout=subprocess.PIPE)
    html = src.read_text(encoding="utf-8")

# Keep the normal engine and arena renderer, but omit the production save
# functions, application startup and event handlers. Missing anchors fail loudly.
game = (web / "game.js").read_text(encoding="utf-8")
def section(start, end):
    i = game.index(start)
    return game[i:game.index(end, i)]

shared = "".join([
    section("const canvas=", "const names="),
    section("function syncMusic(", "function tipFor("),
    section("function rect(", "function gear("),
    section("function button(", "function modeLine("),
    section("function cursor(", "canvas.addEventListener("),
])
if html.count(game) != 1:
    raise RuntimeError("The source bundle changed. Check the lab's shared drawing code.")
html = html.replace(game, shared + (here / "lab.js").read_text(encoding="utf-8"))
if any(token in html for token in ("localStorage", "sessionStorage", "indexedDB")):
    raise RuntimeError("Sparring builds must have no storage access")

# Only embed graphics and sounds used in the pit. Keep both font licenses.
assets = re.search(r"^const asset=(.+);$", html, re.M)
sounds = "arena bell crash guard miss punch sever smash toggle win".split()
keep = {k: v for k, v in json.loads(assets[1]).items()
        if k == "pit" or k in sounds or re.fullmatch(r"f\d+_\w+", k)}
html = html.replace(assets[1], json.dumps(keep))
html = re.sub(r"<title>.*?</title>", "<title>Pit Kings • Combat Lab</title>", html)
html = re.sub(r'aria-label="[^"]*"', 'aria-label="Combat Lab. Q tactical, W real time, E hybrid. '
              '1 to 4 attack. T changes target. P pauses. M toggles sound."', html, count=1)
html = html.replace("Starting the salvage line…", "Opening the test pit…")
html = html.replace("Win the bout to claim this part.", "Sparring only. No parts or cash awarded.")
html = html.replace("Target a joint to salvage it on a win.", "Target a joint to practice a salvage cut.")
html = html.replace("detail=p.won?cupFinish(p)", "detail=p.won?'Practice bout complete.'")
out = build / "Pit_Kings_Combat_Lab.html"
out.write_text(html, encoding="utf-8")
print(out, out.stat().st_size)
