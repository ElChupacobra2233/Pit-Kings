#!/usr/bin/env bash
# Create a 1080p30 trailer from one deterministic, isolated native playthrough.
# Usage: bash scripts/showcase.sh [build/Pit-Kings.mp4]  or  --check
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
output=${1:-"$root/build/Pit-Kings.mp4"}
case "$(godot --version)" in
  4.8.*) ;;
  *) echo 'Use Godot 4.8.' >&2; exit 1 ;;
esac
if [[ $output != --check ]]; then
  command -v ffmpeg >/dev/null
  command -v ffprobe >/dev/null
  python3 -c 'import numpy, scipy'
  mkdir -p "$(dirname "$output")"
fi

work=$(mktemp -d "${TMPDIR:-/tmp}/pit-kings-video.XXXXXXXX")
work=$(cd "$work" && pwd)
trap 'rm -rf "$work"' EXIT
export XDG_DATA_HOME="$work/profile" XDG_CACHE_HOME="$work/cache" XDG_CONFIG_HOME="$work/config"
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
python3 - "$root" "$work" <<'PY'
from pathlib import Path
from shutil import copytree, ignore_patterns
import sys

src, dst = map(Path, sys.argv[1:])
copytree(src / "CutForParts", dst / "CutForParts", ignore=ignore_patterns(".godot"))
PY
cp "$root/tests/showcase.gd" "$work/"
project="$work/CutForParts"
if ! godot --headless --path "$project" --import > "$work/import.log" 2>&1 || grep -Eq 'SCRIPT ERROR|ERROR:' "$work/import.log"; then
  cat "$work/import.log" >&2
  exit 1
fi
godot --headless --path "$project" --script ../showcase.gd 2>&1 | tee "$work/check.log"
grep -q 'Showcase 1152 frames. 0 failures.' "$work/check.log"
if [[ $output == --check ]]; then exit 0; fi

# A graphical display is required. Xvfb also works with Mesa software rendering.
display=()
if command -v xvfb-run >/dev/null; then
  display=(xvfb-run -a -n 96 -s '-screen 0 1920x1080x24')
  export LP_NUM_THREADS=2
fi
"${display[@]}" godot --path "$project" --resolution 1836x1080 --audio-driver Dummy \
  --fixed-fps 30 --script ../showcase.gd -- --capture="$work" 2>&1 | tee "$work/capture.log"
if grep -Eq 'SCRIPT ERROR|ERROR:' "$work/capture.log"; then exit 1; fi
python3 "$root/tests/showcase_mix.py" "$project/audio" "$work/events.json" "$work/mix.wav"
ffmpeg -loglevel error -y -i "$work/picture.mp4" -i "$work/mix.wav" -c:v copy \
  -c:a aac -b:a 192k -metadata title='Cut for Parts • Pit Kings' -movflags +faststart "$work/film.mp4"
ffmpeg -v error -threads 2 -xerror -i "$work/film.mp4" -f null -
ffprobe -v error -show_streams -of json "$work/film.mp4" | python3 -c '
import json, sys
video, audio = json.load(sys.stdin)["streams"]
assert (video["codec_name"], video["width"], video["height"]) == ("h264",1920,1080)
assert video["avg_frame_rate"] == "30/1" and int(video["nb_frames"]) == 1152
assert audio["codec_name"] == "aac" and audio["channels"] == 2
assert all(abs(float(s["duration"])-38.4) < .033 for s in (audio, video))
'
mv "$work/film.mp4" "$output"
printf 'Verified native showcase at %s\n' "$output"
