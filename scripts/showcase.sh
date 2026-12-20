#!/usr/bin/env bash
# Create a 1080p30 trailer from one deterministic, isolated native playthrough.
# Requires Godot 4.8 and Python 3. Use Xvfb on a displayless Linux host.
# Movie capture also needs FFmpeg with libx264, ffprobe, NumPy and SciPy.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
usage='Usage: bash scripts/showcase.sh [--freight | --roll-call | --last-freight] [output.mp4 [--stills directory] | --check | --stills directory]'
variant=()
rail=false
frames=1248
default_output=Pit-Kings.mp4
if [[ ${1:-} == --freight ]]; then
  variant=(--freight)
  frames=1632
  default_output=Return-to-Sender.mp4
  shift
elif [[ ${1:-} == --last-freight ]]; then
  rail=true
  frames=1656
  default_output=Last-Freight.mp4
  shift
elif [[ ${1:-} == --roll-call ]]; then
  variant=(--roll-call)
  frames=900
  default_output=Roll-Call.mp4
  shift
fi
mode=movie
stills=
output=${1:-"$root/build/$default_output"}
case "$output" in
  --check) mode=check ;;
  --stills) mode=stills; stills=${2:?"$usage"} ;;
  --help|-h) echo "$usage"; exit 0 ;;
  *.mp4)
    if [[ ${2:-} == --stills ]]; then stills=${3:?"$usage"}; fi
    ;;
  *) echo "$usage" >&2; exit 2 ;;
esac
case "$(godot --version)" in
  4.8.*) ;;
  *) echo 'Use Godot 4.8.' >&2; exit 1 ;;
esac
if [[ $mode == movie ]]; then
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
cp "$root/tests/showcase.gd" "$root/tests/showcase_rail.gd" "$root/tests/routes.json" "$work/"
project="$work/CutForParts"
if ! godot --headless --path "$project" --import > "$work/import.log" 2>&1 || grep -Eq 'SCRIPT ERROR|ERROR:' "$work/import.log"; then
  cat "$work/import.log" >&2
  exit 1
fi
if [[ $rail == true ]]; then
  cp "$root/tests/"{scene_case,freight_ui,line_ui,tin_shift,roll_call,last_shift}.gd "$root/tests/duels.json" "$work/"
  godot --headless --path "$project" --script ../last_shift.gd -- "--sample-dir=$work" 2>&1 | tee "$work/shift.log"
  if grep -Eq 'SCRIPT ERROR|ERROR:' "$work/shift.log" || [[ ! -s "$work/Last-Freight.pitking.json" ]]; then exit 1; fi
  variant=("--last-freight=$work/Last-Freight.pitking.json")
fi
godot --headless --path "$project" --script ../showcase.gd -- "${variant[@]}" 2>&1 | tee "$work/check.log"
check_run() {
  if grep -Eq 'SCRIPT ERROR|ERROR:' "$1"; then exit 1; fi
  grep -Fq "Showcase $frames frames. 0 failures." "$1"
}
check_run "$work/check.log"
if [[ $mode == check ]]; then exit 0; fi

# A graphical display is required. Xvfb also works with Mesa software rendering.
display=()
if command -v xvfb-run >/dev/null; then
  display=(xvfb-run -a -n 96 -s '-screen 0 1920x1080x24')
  export LP_NUM_THREADS=2
fi
capture=()
if [[ $mode == movie ]]; then capture+=("--capture=$work"); fi
if [[ -n $stills ]]; then
  mkdir "$work/stills"
  capture+=("--stills=$work/stills")
fi
"${display[@]}" godot --path "$project" --resolution 1836x1080 --audio-driver Dummy \
  --fixed-fps 30 --script ../showcase.gd -- "${variant[@]}" "${capture[@]}" 2>&1 | tee "$work/capture.log"
check_run "$work/capture.log"
if [[ -n $stills ]]; then
  images=("$work/stills/"*.png)
  [[ ${#images[@]} == 18 ]]
  mkdir -p "$stills"
  cp "${images[@]}" "$stills/"
  printf 'Captured 18 native PNGs in %s\n' "$stills"
  if [[ $mode == stills ]]; then exit 0; fi
fi
python3 "$root/tests/showcase_mix.py" "$project/audio" "$work/events.json" "$work/mix.wav"
ffmpeg -loglevel error -y -i "$work/picture.mp4" -i "$work/mix.wav" -c:v copy \
  -bsf:v 'h264_metadata=sample_aspect_ratio=1/1:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1' \
  -aspect 16:9 -c:a aac -b:a 192k -metadata title='Cut for Parts • Pit Kings' -movflags +faststart "$work/film.mp4"
ffmpeg -v error -threads 2 -xerror -i "$work/film.mp4" -f null -
ffprobe -v error -show_streams -of json "$work/film.mp4" | python3 -c '
import json, sys
frames=int(sys.argv[1])
video, audio = json.load(sys.stdin)["streams"]
assert (video["codec_name"], video["width"], video["height"]) == ("h264",1920,1080)
assert video["avg_frame_rate"] == "30/1" and int(video["nb_frames"]) == frames
assert video["display_aspect_ratio"] == "16:9" and video["pix_fmt"] == "yuv420p"
assert all(video[tag] == "bt709" for tag in ("color_space", "color_transfer", "color_primaries"))
assert (audio["codec_name"], audio["channels"], audio["sample_rate"]) == ("aac", 2, "48000")
assert all(abs(float(s["duration"])-frames/30) < .033 for s in (audio, video))
' "$frames"
mv "$work/film.mp4" "$output"
printf 'Verified native showcase at %s\n' "$output"
