# Development log

## 2026-12-20 · Baseline at e002d5b

- Created dev/breakers from the imported 0.5.0 build. Keep main unchanged.
- Established Godot 4.8 stable, native OpenGL software rendering on a dedicated X display, Node canvas, Chromium and the official Windows export template.
- Reproduced a five-turn stock Miner victory with 88 HP. The result advances the bracket but carries no opponent equipment into the garage. The ring already animates individual registered sprites, so targeted breakage can reuse the existing rigs.
- The highest priority is the missing fight-to-garage connection. See ROADMAP.md and GAME_DESIGN.md.

## 2026-12-20 · 0.6.0 · Breakers

- Added body, arm and claw targeting, independent durability, conditional damage, exposed sockets, falling parts, smoke, sparks, KO motion and a reduced-motion route. Kept body combat compatible. The browser and Godot share joint data.
- Added permanent unlocks, a 24-place serialised stock, prices by model and condition, repair, resale and buyer portraits. Moved settlement ahead of the victory animation. Fixed a reusable finished-shift receipt and a hidden native trade screen.
- Added a v6 read-through profile with previous-snapshot recovery, failure messaging, old save migration and stale-writer detection. Kept the prior version as a migration source.
- Exported offline HTML plus unsigned Windows and Linux playtests at `0ca98c2`. Additional browser framing correction at `c05a9e8`. Verified the desktop builds, including an active v5 tournament under Wine. Created a timing lab and retained untimed fights by default. Added a reproducible 1080p native recording at `8f86398`.

## 2026-12-20 · 0.7.0 · Garage

- `3379177` adds three named presets. A bay stores a four-part reference, a name and paint. Every load rechecks all four unlocks. `aa4c0f5` adds defensive profile tests for malformed optional fields.
- `b1aad75` fixes repeat endings, queued fuse focus and reduced-motion jackpot effects. Browser job lists, shop and expansion work from the keyboard.
- `eda90a9` replaces the original concept backdrop with an original procedural transfer hall. It was generated twice and compared byte for byte.
- `b239bf0` adds the native paint booth, six finishes, an on-screen keyboard, previews and safe overwrite. Godot's normal SVG import discards the source text. An editor export plugin includes the 35 original pieces. The packed roster test now explicitly exercises them.
- `d7dcd61` is the shipped-to-playtest snapshot for the garage. The offline file and unsigned desktop builds have been verified. `c5e9c33` adds the 41.6 second edit and still capture mode.

## 2026-12-20 · 0.8.0 · Ringside

- `267198d` reconstructs each recorded bout from the original fit, paint, name, target and move. A version and an outcome stamp let the game discard corrupt or stale recordings while retaining the rest of the save. The stamp is a consistency check. The yard ledger remains the authority for payouts.
- `465bab4` adds an offline build calculator for three candidate championship challenges. Merely increasing every opponent's HP, power and guard failed to reduce the pool of winning builds in the first two cups and removed every ordinary build in the third under the tested policies.
- `92f0b86` opens the native Fight Room. Practice is available during a tournament but always spawns a separate opponent and cannot settle a bout. Players can replay a finish or the entire match and keep a favorite. Fixed still-frame motion and an inconsistent turn indicator after reviewing captures.
- `cde64be` and `ce33f36` complete the browser Fight Room, shared controls and verification. The 0.8.0 archives were built from `ce33f36`.

## 2026-12-20 · 0.9.0 · Champions

- `9413bd2` rotates rival jobs after victories and ties repeat bounties to their sponsor cups. `d798cca` includes the portable contract payout comparison. All original first-win rewards remain.
- `54cf35f` adds the original Night Shift score, music fades and on-demand browser audio. Two lossless tracks fit in a smaller download than the previous raw audio.
- `eecec85` adds the challenge rules and three original illustrated belts. Every stamp is verified from a live fight before saving. `f593142` shares pointer tests across a draw and lets idle menus sleep. `6c196d7` flushes dry capture frames and corrects the Iron Ox film in the browser recording.
- `e767790` adds the Championship screens, eligibility previews, goal-specific retry, next-rival action, case and trial results. The 0.9.0 browser file and unsigned Linux and Windows archives were built from this commit.

## 2026-12-20 · 0.10.0 · Shift Log

- `afab5a0` includes both portable readers, the undo write path and the browser bundle hook. Rebuild starting here for the portable format. The preceding codec commit alone lacks its HTML include.
- `0d6c059` precomputes the colored fighter plates at desktop export time. Zstandard reduces the on-demand work without storing the lower mip levels. Source SVGs remain available. The export now costs about 5.68 MiB more than SVG-only.
- Added an optional journal of next steps, profile comparisons, an import confirmation that initially keeps the existing game and a separate rollback file. Retained direct yard controls, regular rolling backups, local device settings and older migration sources.

## 2026-12-20 · 0.10.1 · Shift Log

- `495e29a` restores canvas focus immediately on submit, cancel, auto-name and Escape. Chromium sometimes kept the hidden input active, swallowing the next shortcuts. The fix also reached development in `e2312f7`.
- `5ded3cb` adds opt-in X11 testing of the exported Linux file picker, including undo after a restart. Older files, backups and platform preferences are preserved.

## 2026-12-20 · 0.11.0 · Return to Sender

- `4feff20` versions the paired rules, previews the effects and protects old tapes. `1c22597` makes the player's radio route part of the real tournament ledger. `4572536` adds original paint plates, portrait art and radio, lock and train sounds with reproducible generators.
- `5520238` adds the skippable lift ride and connects the first job, Viper refit, cup, conveyor and route choice in Godot and the browser. A separate garage switch controls the new pair abilities. Keep existing journals, belt progress and pinned replays valid.

## 2026-12-20 · 0.12.0 · Clocking In

- `320edee` records the previous lower rail story as a 54.4-second gameplay video with 56 actual cues. `b86e3a1` and `1fbc13c` add fabrication and automatic priorities in both simulations. `7b78c78` draws the conveyor, bins, gates and Tin's repair stages.
- `ba09c0c` scores idle and running machinery. `09c36b9` moves two older browser pieces to verified lossless audio copies. `8115264` adds browser gamepad support and a controller name grid.
- `5ef95c8` opens the Godot workshop. `b1c5e70` pauses the idle renderer. `ce9ac09` fixes keyboard focus and adds the reproducible pace study. `864da04` highlights the exact crafted socket and verifies the entire career from zero stock.

- `05db529` completes the browser workshop, adaptive tall-phone cards, hold guards, comparison and input checks. `d8eccad` and `bbe4b84` add the full paid route to verification and reproduce Linux menu, profile and overlay behavior against a trusted archive. The software renderer now uses the actual embedded PNG for each asset. A receipt offers direct Yard and Gear access.

## 2026-12-20 · The first shift

- Verified all 0.12.0 downloads from a frozen archive. Rechecked the previous Linux save and its old knockout. Hardened X11 file selection and key repeats.
- Put First Light on the fresh yard, added a short slow-motion pull beside the motor, and made haul messages show whether the player still needs money or more cuts. Protected the underlying result buttons from repeat taps on a relic. Added keyboard and controller focus and expanded the portrait garage target.

## 2026-12-20 · 0.13.0 · Roll Call

- `30f50b3` records six three-stop return routes with the normal replay wallet. `6457385` and `59a649d` bring the station to life with clockwork tickets, rescue portraits, seals, an original score and crew calls. `f424c01` connects the six manifests in both engines. The first full test run passed.
- `77d7e69`, `700b885` and `162e47d` improve idle drawing, pointer focus, intercom releases and the recovery notice. `0cb52e2` closes an Overdrive retry loophole during the reveal delay. `39a37bd` puts an SOS on the train, keeps the active crew in the Journal and protects the next ticket. A reproducible campaign save can now be exported through the regular verification path.

## 2026-12-20 · The seventh car

- Frozen 0.13.0 at `559fe15` passed all three distribution checksums. A first run of the separate profile capture started before the import cache was ready. A fresh run after import earned the full 18-job save and passed all crew routes.
- `95beb4a` adds three simulated Last Freight encounters, a grudge and an independent fight film. `cbae53a` adds the original arena, rivals, a 48-second score and four warnings. `bbcb73a` captures Roll Call in a real 900-frame native playthrough.
- Fixed repeated spending and accidental sales in post-release testing. The fresh Godot yard now sends Enter to First Light and keeps E on the current station. Explicit walking restores station confirmation.

## 2026-12-20 · 0.14.0 · Last Freight

- Integrated the native and browser service track in `8543383` and `b314ab3`. Three tactical rivals use a shared temporary roster. Added a dedicated film and a replayable ending with two lines for the two radio outcomes. Original score and artwork landed in `cd41174` and `7ffb11d`.
- The browser guide now teaches the first pull. Fixed missed X11 hover events, duplicate purchases, repeated sales and an immediate fabrication after a second confirmation. An early controller run exposed the last case 108 ms after selecting the Viper arm.
- `6aec64f` moves autosaves into v7 storage. Original v6 data is read-only. Preserve the distinct backup and Undo record, and never replace a newer format. The native and browser test careers agree on the final KO recording.
- The first combined full-career test stopped at $20,605 with both stock bins full. Repeat trips and the lack of reasons to use those bins are a design priority.
