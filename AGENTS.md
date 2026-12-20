# Working on Pit Kings

This repository contains the editable Cut for Parts game. Check PLAYTEST_RESULTS.md for the latest verified versions. For a handoff, read HANDOFF.md and README.md. The active user request determines the scope.

## Get oriented

- Run `sh scripts/verify.sh --web` before changes. It uses Python 3 and Node.js with no package installation. Reproduce a failure before changing a mechanic.
- The browser game is assembled by `python3 web/build.py`. Edit the source files in web/ and the shared data in CutForParts/. Do not patch a generated HTML file. The default output is ignored by Git.
- Godot 4.8 opens CutForParts/project.godot. The two implementations share images, sound, fonts and the shared JSON files. Keep the original assets and font licenses intact.
- Changes to game rules generally affect matching files in both engines. Update tests as part of the same change. Preserve offline play, desktop and portrait controls, controller support in Godot and existing campaign progress.

## Code map

| Area | Godot | Browser |
| --- | --- | --- |
| Salvage physics at 120 Hz | CutForParts/rig.gd | web/rig.js |
| Inventory, payouts, saves and tournament progress | CutForParts/yard.gd | web/yard.js |
| Turn resolution | CutForParts/pit.gd | web/pit.js |
| Assembly and combat presentation | CutForParts/pit_view.gd | web/garage.js |
| Garage roster and paint | CutForParts/builds_view.gd, enamel.gd, addons/livery | web/builds.js |
| Practice and replay | CutForParts/tape.gd, film_view.gd, film_layout.gd | web/tape.js, web/film.js |
| Sponsor trials and awards | CutForParts/sponsors.gd, belts_view.gd, belts_layout.gd | web/sponsors.js, web/belts.js |
| Journal and suggested activities | CutForParts/office.gd, office_layout.gd, journal.gd, journal.json | web/office.js, web/journal.js |
| Profile store and portable JSON | CutForParts/profile_store.gd, save_transfer.gd | web/game.js, web/transfer.js, web/port.js |
| Startup and menus | CutForParts/main.gd | web/game.js, web/night.js, web/overdrive.js |
| Lower rail and relay | CutForParts/freight.gd, freight_layout.gd, link_view.gd | web/freight.js and web/link.js |
| Sorting and fabrication | CutForParts/fabrication.gd, line_shop.gd, line_layout.gd | web/fabrication.js, line.js, line_view.js |
| Last Freight battles and records | CutForParts/last_freight.gd, last_freight_pit.gd, rail_ring.gd and rail_ring_layout.gd | web/lastfreight.js and web/railview.js |
| Platform and ending | CutForParts/terminus.gd, terminus_layout.gd and homecoming.gd | web/terminus.js and web/reunion.js |
| Roll Call and the six manifests | CutForParts/roll_call.gd, roll_layout.gd, yard.gd and economy.json | web/roll.js and web/yard.js |
| Standard controller | Godot input per scene | web/gamepad.js, CONTROLS.md |
| Balance and story data | CutForParts/orders.json, economy.json, journal.json, freight.json and pit.json | Same sources, embedded at build time |

## Verify and deliver

1. Run the smallest relevant test after each change. Use `sh scripts/verify.sh --full` in an environment with Godot 4.8 and @napi-rs/canvas 0.1.100. This also checks an exported PCK. It uses a temporary profile.
2. For UI work, inspect representative frames in landscape and portrait. Exercise keyboard and pointer controls. State which checks used software canvas or headless Godot and which ran on real devices.
3. Save and reload before and after every new transaction. A duplicate click or a reload must never duplicate money, parts, or a trophy. Preserve old saves on upgrade.
4. Work in a topic branch. Keep build products, player profiles and machine settings out of Git. Summarize changes, evidence and remaining issues for review. Keep distribution, visibility changes, merging and publishing separate from game development unless explicitly requested.
