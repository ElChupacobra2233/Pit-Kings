# Resume development

Use `dev/breakers`. Inspect `git status -sb` and the last commits. Read [AGENTS.md](AGENTS.md), [HANDOFF.md](HANDOFF.md) and [KNOWN_ISSUES.md](KNOWN_ISSUES.md). Run `sh scripts/verify.sh --web` first. Use Godot 4.8 and @napi-rs/canvas 0.1.100 for `sh scripts/verify.sh --full`. Keep profiles and packages outside Git.

Follow [PLAY.md](PLAY.md) from a fresh save. I opens the Journal, O opens Options and Enter follows a lead from the Journal. Test `node tests/office_ui.cjs --shots` and `node tests/exchange_ui.cjs` after a browser build. Preserve the pre-import snapshot across normal saves and validate every new optional progress field on both platforms.

Play Return to Sender with K. Test a new yard and a previous profile. Run `node tests/freight_ui.cjs --shots` and `node tests/link_ui.cjs --shots`. Run the Godot scene with `godot --headless --path CutForParts --script ../tests/freight_ui.gd`. Preserve the two recording versions. Do not resolve a tournament from a replay, trial or spar.

The 0.12 floor opens with F in the yard. Run `godot --headless --path CutForParts --script ../tests/tin_shift.gd` for the full earned route, `node tests/freight_ui.cjs --workshop --shots` for the focused browser test and `node tests/line_touch.cjs --shots` for the long touch route. Run `node tests/pad_ui.cjs --shots` to verify standard controller focus and hold behavior. The full career must finish at $7,085 and four plates without fabricated funds.

Roll Call is playable from the yard with R after the train departs. Run `godot --headless --path CutForParts --script ../tests/roll_call.gd` and `node tests/roll_ui.cjs --shots`. To export a sample with all 18 jobs earned and six trips untouched, pass `-- --sample=/absolute/new-file.pitking.json` to that Godot command. Use a fresh file in an existing directory. Test it with `node tests/roll_sample.cjs Cut_for_Parts_Pit_Kings.html /absolute/new-file.pitking.json`. Importing in the game replaces progress. Keep a separate backup.

Last Freight is playable with T after Tin and the relay. Run `node tests/migration.cjs --scene` and the source and package checks in `scripts/verify.sh`. Run the journey in `tests/last_shift.gd` with `-- --sample-dir=/absolute/empty/folder`. Check the samples in `tests/rail_sample.cjs` and the UI in `tests/terminus_ui.cjs` and `tests/rail_ui.cjs`. The native and browser playthroughs must yield identical fights. Opening a future save must leave all local records intact.

Next, align pad prompts with actual input and implement reversible remapping. Test a new pair of running gear and a power tradeoff in the garage. Show secondary effects before purchase or fitting. Protect records before introducing any new loadout values. Keep every old replay on its original rules.

See [ROADMAP.md](ROADMAP.md) for the larger sequence. Keep the active branch separate from main. Never publish to a store or change repository visibility as part of development.
