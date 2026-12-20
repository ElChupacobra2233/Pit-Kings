#!/bin/sh
# Usage: sh scripts/verify.sh [--web|--full]
# No installation or network access. All generated files go into a temporary copy.
set -eu
case "${1:---web}" in
  --web|web) mode=web ;;
  --full|full) mode=full ;;
  -h|--help) echo 'Usage: sh scripts/verify.sh [--web|--full]'; exit 0 ;;
  *) echo 'Usage: sh scripts/verify.sh [--web|--full]' >&2; exit 2 ;;
esac
root=$(CDPATH= cd -P "$(dirname "$0")/.." && pwd)
cd "$root"
for tool in python3 node; do
  command -v "$tool" >/dev/null || { echo "Missing $tool on PATH." >&2; exit 1; }
done
if [ "$mode" = full ]; then
  command -v godot >/dev/null || { echo 'Full mode requires Godot 4.8 on PATH as godot.' >&2; exit 1; }
  case "$(godot --version)" in
    4.8.*) ;;
    *) echo 'Full mode requires Godot 4.8.' >&2; exit 1 ;;
  esac
  canvas_path=$(node -p "require('node:path').resolve(require.resolve('@napi-rs/canvas/package.json'), '../../..')") || {
    echo 'Full mode requires @napi-rs/canvas. The tested version is 0.1.100.' >&2; exit 1;
  }
  export NODE_PATH="$canvas_path${NODE_PATH:+:$NODE_PATH}"
fi

work=$(mktemp -d "${TMPDIR:-/tmp}/pit-kings.XXXXXXXX")
work=$(CDPATH= cd -P "$work" && pwd)
trap 'cd "$root"; rm -rf "$work"' EXIT
trap 'exit 1' HUP INT TERM
export XDG_DATA_HOME="$work/profile" XDG_CACHE_HOME="$work/cache" XDG_CONFIG_HOME="$work/config"
export PYTHONDONTWRITEBYTECODE=1
python3 - "$work" <<'PY'
from pathlib import Path
from shutil import copy2, copytree, ignore_patterns
import sys

dst = Path(sys.argv[1])
for folder in ('CutForParts', 'web'):
    copytree(folder, dst / folder, ignore=ignore_patterns('.godot', '__pycache__', 'node_modules'))
(dst / 'tests').mkdir()
for pattern in ('*.gd', '*.cjs', '*.json'):
    for f in Path('tests').glob(pattern):
        copy2(f, dst / f)
(dst / 'build').mkdir()
PY
cd "$work"
python3 web/build.py
node <<'JS'
'use strict'
const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const html = fs.readFileSync('Cut_for_Parts_Pit_Kings.html', 'utf8')
const source = html.split('<script>')[1]?.split('</script>')[0]
assert(source && html.includes('<canvas id="game"'), 'Expected the standalone game')
assert(!/@[a-z]+@/.test(html), 'Unexpanded build placeholder')
new vm.Script(source, {filename:'PitKings.bundle.js'})
for (const f of fs.readdirSync('web').filter(s => s.endsWith('.js'))) {
  const js = fs.readFileSync('web/' + f, 'utf8').replace(/\r\n/g, '\n')
  assert(source.includes(js), 'Missing module ' + f)
}
// Use the bundled data and physics modules, without the DOM or a canvas package.
const start = source.indexOf('const ORDERS=')
const assetEnd = source.indexOf(';\n', source.indexOf('const asset='))
assert(start >= 0 && assetEnd > start, 'Missing embedded data')
const logic = ['rig', 'yard', 'pit'].map(f => fs.readFileSync('web/'+f+'.js', 'utf8')).join('\n')
const {Rig,Yard,Pit,asset} = vm.runInNewContext(source.slice(start,assetEnd+1)+'\n'+logic+'\n;({Rig,Yard,Pit,asset})')
let count=0
for (const dir of ['art','audio']) {
  for (const f of fs.readdirSync('CutForParts/'+dir)) {
    if (!/\.(png|svg|ttf|wav)$/.test(f)) continue
    const flac='web/music/'+f.replace(/\.wav$/,'.flac')
    const path=f.endsWith('.wav')&&fs.existsSync(flac)?flac:'CutForParts/'+dir+'/'+f
    const data=fs.readFileSync(path).toString('base64')
    const key=f.slice(0,f.lastIndexOf('.')).replace('robot_','')
    assert(data && (f.endsWith('.ttf') ? html.includes(data) : asset[key]?.endsWith(','+data)), 'Bad asset '+f)
    count++
  }
}
const r=new Rig(), y=new Yard({seed:74}), p=new Pit()
function run(route) {
  for (const side of route.flips) assert(r.toggle(side))
  for (const [i,id] of route.order.entries()) {
    assert(r.cut(id))
    for (let t=0;t<740&&!r.done;t++) {
      if(i===route.pulse[0] && t===route.pulse[1]) assert(r.pulse(route.pulse[2]))
      r.step(1/120)
    }
  }
  assert(r.done && r.won && y.finish(r))
  assert(!y.finish(r), 'Duplicate payout')
}
const routes=require('./tests/routes.json'), duels=require('./tests/duels.json')
assert.equal(routes.length,18)
assert.equal(duels.length,6)
for (const [i,route] of routes.entries()) {
  r.reset(i)
  run(route)
  assert(y.resolve(!y.installed[y.pending]))
}
assert(y.complete())
for (const [i,route] of duels.entries()) {
  assert(r.battle_reset(i))
  run(route)
}
assert(y.forge(0))
r.rush_reset(74,1,0)
run({order:[2,3,1],flips:[],pulse:[]})
assert(r.jackpot && y.pots===1)
assert(y.mount(0,3) && y.mount(2,1) && y.enter(0))
const wallet=y.cash
for(let i=0;i<3;i++){
  assert(p.start(0,i,y.fit))
  for(let n=0;n<64&&!p.done;n++) assert(p.act(p.energy===3?3:(p.intent+2)%3))
  assert(p.won && y.resolve_bout(p) && !y.resolve_bout(p))
}
assert.equal(y.cash-wallet,p.cups[0].prize)
const saved=new Yard(JSON.parse(JSON.stringify(y.dump())))
assert(saved.complete() && saved.cup_open(1) && saved.built[0] && saved.cash===y.cash)
console.log('Web checks passed. Bundle syntax, '+count+' assets, 18 jobs, 6 contracts, forging, jackpot, first cup and saves.')
JS
node tests/yard_controls.cjs
node tests/music.cjs
node tests/bindings.cjs
if [ "$mode" = web ]; then
  node tests/sever.cjs --web
  node tests/trade.cjs --web
  node tests/fabrication.cjs --web
  node tests/manifests.cjs --web
  node tests/profiles.cjs --web
  node tests/migration.cjs --web
  node tests/builds.cjs --web
  node tests/tape.cjs --web
  node tests/lastfreight.cjs --web
  node tests/rail_profiles.cjs --web
  node tests/sponsors.cjs --web
  node tests/pairs.cjs --web
  node tests/freight.cjs --web
  node tests/transfer.cjs --web
  exit 0
fi

# The existing cross-engine tests expect a godot executable on PATH.
godot_check() {
  log="$work/$1.log"
  shift
  if ! godot --headless "$@" >"$log" 2>&1 || grep -Eq 'SCRIPT ERROR|ERROR:' "$log"; then
    cat "$log" >&2
    exit 1
  fi
}
godot_check import --path CutForParts --import
for suite in parity overdrive battle market pit garage sever trade fabrication manifests profiles builds tape lastfreight sponsors pairs freight transfer; do
  node "tests/$suite.cjs"
done
node tests/rail_profiles.cjs --scene
node tests/migration.cjs --scene
godot_check music --path CutForParts --script ../tests/music.gd
cat music.log
godot_check idle --path CutForParts --script ../tests/idle_ui.gd
cat idle.log
godot_check native --path CutForParts --script ../tests/native_game_test.gd
cat native.log
godot_check breakers --path CutForParts --script ../tests/breakers.gd
cat breakers.log
godot_check controls --path CutForParts --script ../tests/yard_controls.gd
cat controls.log
godot_check first_light --path CutForParts --script ../tests/first_light.gd
cat first_light.log
godot_check bindings --path CutForParts --script ../tests/controls_ui.gd
cat bindings.log
godot_check pad_prompts --path CutForParts --script ../tests/pad_prompts.gd
cat pad_prompts.log
godot_check shop_input --path CutForParts --script ../tests/shop_input.gd
cat shop_input.log
godot_check roster --path CutForParts --script ../tests/roster.gd
cat roster.log
godot_check paint --path CutForParts --script ../tests/paint_pack.gd
cat paint.log
godot_check film --path CutForParts --script ../tests/film_ui.gd
cat film.log
godot_check belts --path CutForParts --script ../tests/belts_ui.gd
cat belts.log
godot_check office --path CutForParts --script ../tests/office_ui.gd
cat office.log
godot_check freight_ui --path CutForParts --script ../tests/freight_ui.gd
cat freight_ui.log
godot_check line_ui --path CutForParts --script ../tests/line_ui.gd
cat line_ui.log
godot_check tin_shift --path CutForParts --script ../tests/tin_shift.gd
cat tin_shift.log
godot_check roll_call --path CutForParts --script ../tests/roll_call.gd
cat roll_call.log
for scene in rail_ui last_shift; do
  godot_check "$scene" --path CutForParts --script "../tests/$scene.gd"
  cat "$scene.log"
done
godot_check pack --path CutForParts --export-pack 'Windows Desktop' "$work/build/CutForParts.pck"
test -s build/CutForParts.pck
godot_check launch --main-pack "$work/build/CutForParts.pck" --quit-after 5
godot_check packed_roster --main-pack "$work/build/CutForParts.pck" --script "$work/tests/roster.gd"
cat packed_roster.log
godot_check packed_intro --main-pack "$work/build/CutForParts.pck" --script "$work/tests/first_light.gd"
cat packed_intro.log
godot_check packed_bindings --main-pack "$work/build/CutForParts.pck" --script "$work/tests/controls_ui.gd"
cat packed_bindings.log
godot_check packed_pad_prompts --main-pack "$work/build/CutForParts.pck" --script "$work/tests/pad_prompts.gd"
cat packed_pad_prompts.log
godot_check packed_paint --main-pack "$work/build/CutForParts.pck" --script "$work/tests/paint_pack.gd"
cat packed_paint.log
godot_check packed_film --main-pack "$work/build/CutForParts.pck" --script "$work/tests/film_ui.gd"
cat packed_film.log
godot_check packed_belts --main-pack "$work/build/CutForParts.pck" --script "$work/tests/belts_ui.gd"
cat packed_belts.log
godot_check packed_office --main-pack "$work/build/CutForParts.pck" --script "$work/tests/office_ui.gd"
cat packed_office.log
godot_check packed_freight --main-pack "$work/build/CutForParts.pck" --script "$work/tests/freight_ui.gd"
cat packed_freight.log
godot_check packed_line --main-pack "$work/build/CutForParts.pck" --script "$work/tests/line_ui.gd"
cat packed_line.log
godot_check packed_tin --main-pack "$work/build/CutForParts.pck" --script "$work/tests/tin_shift.gd"
cat packed_tin.log
godot_check packed_roll --main-pack "$work/build/CutForParts.pck" --script "$work/tests/roll_call.gd"
cat packed_roll.log
for scene in rail_ui last_shift; do
  godot_check "packed_$scene" --main-pack "$work/build/CutForParts.pck" --script "$work/tests/$scene.gd"
  cat "packed_$scene.log"
done
node tests/fabrication.cjs --pack "$work/build/CutForParts.pck"
node tests/pairs.cjs --pack "$work/build/CutForParts.pck"
node tests/freight.cjs --pack "$work/build/CutForParts.pck"
node tests/manifests.cjs --pack "$work/build/CutForParts.pck"
node tests/transfer.cjs --pack "$work/build/CutForParts.pck"
node tests/lastfreight.cjs --pack "$work/build/CutForParts.pck"
node tests/rail_profiles.cjs --pack "$work/build/CutForParts.pck"
node tests/migration.cjs --pack "$work/build/CutForParts.pck"
node tests/preview.cjs
echo 'Full checks passed. The temporary web build, screenshots, profile and Godot pack will be removed.'
