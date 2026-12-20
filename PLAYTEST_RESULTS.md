# Playtest results

## Baseline · 0.5.0

- The standalone web check passed all 150 embedded assets, 18 jobs, six contracts, forging, jackpot, first cup and save checks.
- Godot 4.8 on Linux with Mesa llvmpipe, 1360 × 800. Scripted G, Q, Jab, Guard, Overdrive, Guard, Jab reached the first win at 88 HP and advanced to Ratchet. Inspected the lot, garage, opening exchange and victory dialog.
- Existing software canvas tests exercised landscape and portrait. Baseline tests use scripted inputs. No physical controller or player interviews are implied.

## 0.6.0 · Breakers

- The clean full suite passed on Godot 4.8 stable and Node. It compares 2,084 salvage schedules, 21,609 body-policy bouts, 54 alternative body sequences, 43,218 limb-policy bouts and 72 mixed sequences. The 200 trade steps include all 1,400 price and repair combinations. These are deterministic program checks.
- The native graphical test, Chromium keyboard play at 1360 × 800 and Chromium emulated touch at 390 × 844 reached a full first cup, kept the 90% Viper claw, fitted it, repaired a spare and verified the $1,326 wallet after both sales and reload. Checked visible socket, detached part, result, fit and trade frames. A render bug where the native spare desk accepted input over a different scene was fixed and given a pixel check.
- v6 tests exercised old in-progress tournaments, backup recovery, blocked writes, stale instances and corrupted records. Repeating a finished shift or bout did not create another payment. The original v5 profile stayed byte-identical.
- Packaged Windows and Linux x64 archives passed integrity checks. The Windows executable ran under Wine from an in-progress v5 cup through recovery and sale. The Linux executable completed a first win. No physical Windows machine, GPU or controller was used.
- Captured 1,152 native frames in one profile at 30 fps over 38.4 seconds with 65 synchronized sound events. Inspected frames and decoded the H.264 and stereo AAC streams. See COMBAT_LAB.md for response-window experiments.

## 0.7.0 · Garage

- Compared 100 shared preset operations and exercised all 2,401 possible fits. Confirmed independent slot arrays, locked cup behavior, invalid names, corrupted bays and non-duplication of gear and cash.
- `tests/roster.gd` passed keyboard, pointer and simulated gamepad routes including the virtual keyboard. A blank name restores automatic naming. The exported pack loaded all 35 editable SVG plates. Inspected 1360 × 800 Mesa captures for six finishes, a full roster, rename, overwrite, garage and fight.
- Measured the new foundry PNG at 1,225,749 bytes, previously 1,664,293. Verified identical renders and inspected native and browser fixtures. Both keyboard and emulated touch caught the $200 motor.
- Confirmed the train appears on first completion and stays away after a post-ending replay across receipt reload. Testing a queued fuse advanced controller selection immediately. Reduced motion displayed no jackpot coins against 96 normally. Chromium job lists, workshop and expansion bought the $550 laser and $750 conveyor and retained the $700 remainder after reload.
- All 0.7 checks passed in a temporary copy. Both real browser layouts completed the three targeted bouts, sold two spares and reloaded at $1,326. The browser roster tests cover keyboard, mouse, tap, naming, repainting, safe overwrite, three-bay persistence and color isolation on identical opponents.
- Tested the release archives from `d7dcd61`. The extracted Linux and Windows games each named, painted and stored a new fighter before winning the first round and saving one arm. Linux saved VALVE in Afterburn. Windows via Wine saved CABLE in Deep Tide. Wine reported unsupported display features during startup. The game ran on Mesa software rendering. No native Windows, hardware input or GPU test is implied.
- The 41.6 second native edit followed one profile through Signal Ox, the Atlas refit, the $1,200 cup, the sale, the Viper claw and the PAYBACK rematch. All 1,248 frames decoded. The game produced 69 matching sound events. Eighteen selected PNGs rendered identically with the source and with the Windows executable’s embedded data loaded in Linux Godot.

## 0.8.0 · Ringside

- Compared 54 recorded fights across both engines and reconstructed 425 individual positions. Rejected 60 malformed records. An additional JS run encoded and replayed 43,218 fully targeted bouts. Practice and playback could not settle even a matching active cup.
- Graphical Godot, headless source and the packed Fight Room passed practice, mid-cup rematch, actual wins and losses, highlight, scrubbing, controller navigation, slow motion, focus loss, safe pinning and profile reload. Rewinding a break restores the missing arm. A different current paint or name has no effect on the film. A malformed reel is ignored separately from a valid pinned bout and save.
- A frozen joint still had moving exposed cables. Replaced the wall clock in their animation with the elapsed time of the effect. Two rendered images captured 81 simulation ticks apart now match byte for byte while paused. Added practice coaching for the most frequently missed counter.
- See [sponsor experiment](experiments/sponsors/README.md) for the 2,401-fit difficulty sweep. These checks use prescribed inputs. No human retention or accessibility claims follow from them.
- Chromium keyboard and emulated portrait touch passed practice, playback and reload. Reopened an extracted 0.8 Linux build with a pinned Tin Lizzy victory, played the pin and checked the saved bracket. The Windows archive ran under Wine through Ratchet practice with no active cash tournament or payout.

## 0.9.0 · Champions

- The Night Market route in Chromium on desktop and touch survived five reloads, two losses and a KO replay. Mara’s sponsored second layout paid $960. The third paid $675. The wallet reached $3,795 as the cycle returned to the first layout. See the [payout comparison](experiments/contracts/README.md) for the modeled repeat earnings.
- Both engines compared 2,401 eligibility masks and 31 sponsor bouts including 13 invalid or stale attempts. Tested a full first cup and Wrecker in Godot with keyboard, pointer and synthetic controller events. A fixture supplied qualifying trophies and parts for the other two championships. Checked a missed finish, early retry, a duplicate stamp, nine stamps after reload, an active cup lock, unchanged ledger and intact recording. Inspected the title cards, challenge meter, trial result and garage in 1360 × 800.
- Chromium first-cue scheduling in the audio harness improved from a median 309 ms to 26 ms with three small effects prepared on startup. This measures browser scheduling, not acoustic latency. Matched native idle captures after the pointer and redraw optimization. Physical input, speakers, target hardware and unscripted players remain untested.
- Browser recording rehearsal peaked at 274 MiB after flushing each frame. The 960-frame capture peaked at 272 MiB. Twelve sample frames and all 40 sound cue times matched the earlier edit.
- Desktop Chromium and emulated 390 × 844 touch cleared all nine trials, including one stamp played at normal speed per layout. Later cup tests provide owned parts and trophies, and fast-forward the visual delay between actual keyboard and pointer events. Checked retries, rematches, alternate targets, locked and invalid builds, pin protection, late loss, no double award, reduced motion, saves and reloads.
- The isolated full 0.9 suite passed with 157 assets, 350 transaction steps, 1,400 quotes and the championship, roster and film checks in the Windows-target pack. Loaded the Linux archive with an in-progress Linux 0.8 profile and pinned win. Completed the cup at $1,200 with Mara’s offer. Then loaded that copy in the Windows archive via Wine, fitted Fang Jack and won all three Wrecker stamps. The saved cash, offer and pin were intact. Wine reported its usual dispatcher and SDR feature warnings. No Windows hardware was used.
- `python3 tests/browser_playtest.py --contracts` joins the existing claw and two sales to the replay and full Mara rotation. Both Chromium layouts banked $1,326 before Mara and $3,921 after three wins, two losses and multiple reloads. The extra $126 compared with the body-hit route above comes from the spare sales.
