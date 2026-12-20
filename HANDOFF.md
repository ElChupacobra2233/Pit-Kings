# Pit Kings development handoff

Work on `dev/breakers`. The archived baseline is `e002d5b` (0.5.0). Keep generated packages, profiles, editor settings and capture output out of Git. The project owner has requested that the existing public visibility stay unchanged. No merge, release or expenditure is authorized.

Read [AGENTS.md](AGENTS.md) and [README.md](README.md). Check [NEXT_SESSION.md](NEXT_SESSION.md) for the active milestone, [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) for recovery points and [KNOWN_ISSUES.md](KNOWN_ISSUES.md) for risks. Run `sh scripts/verify.sh --web` and inspect the current branch before editing. Full verification requires Godot 4.8 and @napi-rs/canvas 0.1.100. Run `sh scripts/verify.sh --full` after integration. Use an isolated profile when launching the actual game.

## Playable loop

Press G from the yard to enter the pit garage. The original 18-job campaign, generated Overdrive boards, three hunts, three rivals, six designs, 28 components and three tournament cups remain playable. [PLAY.md](PLAY.md) has a tested starter route from Tin Lizzy’s arm to Ratchet’s claw, the cup purse and a refit.

- 0.6 links arena damage to actual equipment. A victory recovers the broken component. The first copy becomes a permanent unlock. A serialised spare has its own condition, price and repair fee. See [ECONOMY_BALANCE.md](ECONOMY_BALANCE.md).
- 0.7 adds the nameplate, paint booth and three independent garage builds. The tournament lock applies to the entire active configuration. It also replaces the foundry with a reproducible illustration and fixes ending, keyboard and focus bugs.
- 0.8 adds a no-payout practice ring, saved tournament replays and a knockout viewer. Recordings are optional and discarded independently on validation failure.
- 0.9 connects cups to the Night Market, rotates its rival boards and opens nine challenge fights. Each championship tests a different build restriction, cut and finish. Only a live trial can earn a stamp. The 32-second Night Shift track plays in the garage.
- 0.10 adds the Journal, portable save transfers and one-step undo. Transfer is an explicit replacement. Do not merge wallets or trust a selected file as ConfigFile text. The browser and Godot validate the same canonical JSON and recheck the current slot before replacing it. `node tests/exchange_ui.cjs` plays a cup across both.
- 0.11 adds the optional lower rail story and four family abilities. `freight.gd` / `web/freight.js` stage the radio and lift. Yard owns route, proof of a win and the opt-in switch. Match previews use `Pit.preview`. Tape versions pin the rule set to the recording, including in old saves.
- 0.12 makes the conveyor a sorting floor. `fabrication.gd` and `web/fabrication.js` compute routing and quotes. Yard owns stock, research checks and single-use payments. Delivery is a notification. Its animation must never settle a shift. `line_shop.gd` and `web/line.js` control the new screen. Their layout modules consume the same dimensions and original art. Browser input also supports the standard Gamepad API. See [CONTROLS.md](CONTROLS.md).
- 0.13 adds a return trip for each crew after the first departure. The board in `roll_call.gd` and `web/roll.js` only selects or parks. All credit belongs to Yard. A restored receipt can display the previous stop without replaying an award. [Trip data and payout study](experiments/manifests/README.md) and [sample save instructions](NEXT_SESSION.md) cover the earned route.
- 0.14 adds three non-paying fights after Tin and the relay. LastFreight owns one story record and one independently validated reel. Never add the event to the regular cups. The Epilogue is derived from six completed tickets and three sequential wins. The meeting animation, its 1.8-second contact cue and the reduced-motion pose never commit progress.
- Desktop uses `user://scrapyard7.cfg`, `.bak`, and the portable `.before-import` Undo. Browser equivalents are `cut_iron_07`, `_bak` and `_before_import`. A successful v6 migration leaves a `.migrated` or `_migrated` marker to prevent rollback to v6 if the current snapshots disappear. Never overwrite v6 slots. Only a first launch without current or v6 data may check v5 through v2.
- Versions and unfamiliar Yard keys are checked on startup and again before writing. New optional fields must default safely when absent. Before introducing values older readers could discard, raise the same minimum reader number in both transfer codecs. A missing reader means revision 1. Protect newer primary, backup and Undo files from replacement. Only the compatible open session may be exported. Keep v6 portable import distinct from the v7 writes in Options. Run `node tests/migration.cjs --scene` after Godot import or `node tests/migration.cjs --pack build/CutForParts.pck` against an export.

## Architecture

Godot is the primary game. `main.gd` owns navigation, save I/O, the salvage board and street. `pit_view.gd` owns tournament flow and delegates to the roster, resale desk and wreckage drawing modules. The browser client renders the same rules through a separate canvas implementation. `web/build.py` packages all local assets, scripts and shared data into one HTML file. Each new JS file needs exactly one matching placeholder in `web/page.html`.

Keep economic mutations in Yard. Keep Rig simulation fixed at 120 ticks per second. Pit actions resolve atomically and only approved results can advance a tournament. Visual effects consume those results. Test saves at transaction boundaries, including rapid input, withdrawal, losses, stale saves and interrupted writes. The Livery export plugin supplies the original fighter SVG paths for repainting in release builds.

## Evidence and limits

[PLAYTEST_RESULTS.md](PLAYTEST_RESULTS.md) separates scripted runs, headless parity checks and actual graphical tests. [MARKET_RESEARCH.md](MARKET_RESEARCH.md) and [COMBAT_LAB.md](COMBAT_LAB.md) explain the evidence behind the game direction. A scripted test can catch regressions. It cannot confirm that a new player understands aiming or would pay for the game.
