# Combat timing playtest

**Keep tactical combat as the default.** The hybrid clock deserves a trial as an optional challenge. The timed versions added pressure, but timing alone created no new decisions for a fast player. A small change in response speed could turn a clean salvage run into a knockout loss. Keep the campaign and component unlocks accessible without a timer.

## Play the comparison

Run `python3 experiments/combat/build.py` from the repository root. Open `build/Pit_Kings_Combat_Lab.html` in a modern desktop browser. The single file works offline. It includes the current Pit rules, arena renderer, fonts, fighters and sound. The build script excludes the normal save code. Results live only until the page closes or reloads. The lab earns no currency, parts or trophies.

In each bout, Fang Jack faces Flashpoint with identical equipment and enemy moves. Pick a mode by tapping its card or pressing a key.

| Key | Clock | What changes |
| --- | --- | --- |
| Q | Tactical | Unlimited time before each exchange. |
| W | Real time | Respond within 1.4 seconds for Jab, 1.8 for Guard and 2 for Smash. |
| E | Hybrid | The opener and the first decision after the meter fills have no deadline. Other exchanges use the same countdown as real time. Holding the charge does not extend the respite. |

Use **T** to cycle targets or tap the opponent's arm or claw. **1** interrupts Smash, **2** breaks Guard and **3** parries Jab. Spend three charges with **4** for Overdrive. Use **P** or **Esc** to pause, **L** while paused to leave the bout, **M** for audio and **Enter** to repeat the last mode.

Try aiming at the Mammoth claw and answering the opening Jab with Guard. Follow with Smash against Guard. Compare a few runs in different orders. Watch the cut condition, remaining HP and late count on the results screen. A missed deadline automatically gives the opponent a successful counter. It uses the normal losing move, including its single charge. The input clock stops during impact animations and when the window loses focus.

## Chromium comparison

On 2026-12-20, automated inputs selected the claw, countered every telegraph and spent Overdrive as soon as charged. Each row uses the same intended response delay in every mode. Late responses resolve automatically at expiry. Results show HP left and missed windows.

| Delay | Tactical | Real time | Hybrid |
| --- | --- | --- | --- |
| 0.5 s | Win, 68 HP, 0 late | Win, 68 HP, 0 late | Win, 68 HP, 0 late |
| 1.6 s | Win, 68 HP, 0 late | Loss in 8 turns, 3 late | Win, 8 HP, 2 late |
| 2.3 s | Win, 68 HP, 0 late | Loss in 4 turns, 4 late | Loss in 6 turns, 4 late |

Every win preserved 90% condition. At 1.6 seconds, the Jab deadline made the difference. Hybrid gave enough time to assess the opening target and decide how to spend charge. Its survivor had only 8 HP left. The comparison isolates reaction pressure within the existing exchange system. It does not test continuous movement, manual hitboxes or a physics brawler. Scripted inputs cannot establish which mode people prefer.

## Reproduce and extend

With Node.js, Playwright and Chromium installed, run `node experiments/combat/playtest.cjs --shots` after building. Set `CHROMIUM` to the browser executable if required. Captures appear in `build/combat-lab/`. The test uses keyboard, pointer and emulated touch. It checks that a late key cannot trigger an extra move, pausing and focus loss stop the clock, and holding charge does not keep hybrid untimed.

The test used Chromium 156 and Playwright 1.62.1 in headless Linux. It loaded the generated HTML in memory because this environment blocked direct `file://` navigation. The desktop response sweeps used Playwright's virtual clock. A separate wall-clock run verified the automatic first hit. Portrait tests used emulated touch and reduced motion. No external players or physical phones took part.

Before changing production combat, compare rematch choice, missed inputs and whether players can explain their salvage decision after each mode. Rotate the order across testers to reduce memorization of Flashpoint's pattern. If pressure mainly discourages target selection, keep it in optional challenges.
