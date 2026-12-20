# Last Freight

Gable Marr stamped out seven Iron Valley rail crews for parts and used their shift tags to keep collecting their wages. Porter 7's records lead down to the old line. Three machines stand between the player and the payroll press.

Run from the repository root. These tests use disposable fights and leave player saves untouched.

```sh
node experiments/rail/compare.cjs --check
node experiments/rail/compare.cjs --check --json
node tests/lastfreight.cjs
node experiments/rail/compare.cjs --check --native
```

The optional native sweep requires Godot 4.8 on PATH as `godot`. It checks one safe plan and one attempted misread per fit, ruleset, rival and starting memory. A failed guided plan is kept and the next alternative is tried. Each exchange gets a replay stamp. The initial run matched all 414,254 exchanges across 57,633 fights. The temporary command file is removed on exit.

## How to read a fight

The usual Jab, Smash, Guard and Overdrive rules apply. The enemy advertises its next move and one additional hazard. Damage to either combatant persists through the phase change. The change happens **after** resolving the hit, takes no extra turn and immediately replaces the next move with the first move in the rival's rush pattern.

| Rival | HP / power / guard | Tell | Phase change |
| --- | --- | --- | --- |
| Turnstile | 132 / 34 / 8 | The plate follows the last hit that dealt damage. Change targets. | Lose either limb or reach half HP. Plate drops. |
| Boxcar | 146 / 42 / 8 | Ram on exchanges 4, 8, 12 and so on. Cut the arm or use Overdrive on impact. | Lose the arm or reach half HP. Only a lost arm disables the ram. |
| The Auditor | 160 / 36 / 9 | At full charge, the live coil eats Overdrive. Counter to open one safe exchange, or cut the claw. | Lose the claw or reach half HP. The press starts unless its arm is already gone. |

A hit into Turnstile's plate bounces for 12 damage and deals no damage to body or joint. A jammed Overdrive costs 36 HP and the charge. A blocked basic earns no charge. The plate starts on the body, then remembers the part lost in the last **completed** fight, even on a player loss. A completed fight with both limbs intact resets it to body. Abandoning the fight changes nothing.

Boxcar's ram adds up to 72 damage. The Auditor's press adds up to 66. An arm break or knockout on that exchange cancels the impact. The first ram display reads 4, 3, 2, NOW. On Boxcar's NOW, Overdrive is safe. On the Auditor's NOW, **start at full charge and land a basic counter**. Spending Overdrive usually triggers the press.

### Exact timing at the press

If the phase changes on exchange 3, the following sequence applies. A change on another exchange moves the entire schedule with it.

| Next exchange | Cue | Viper example with the enemy claw intact before exchange 3 |
| --- | --- | --- |
| 3 | OVERDRIVE JAMMED | Counter the claw at full charge. Break it. |
| 4 | PRESS IN 3 | Spend Overdrive immediately. A Viper pair refunds 1 charge. |
| 5 | PRESS IN 2 | Counter to go from 1 to 3. |
| 6 | PRESS NOW | Counter again, starting with 3. No extra damage. |
| 7 | PRESS IN 4 | Free to spend. The next NOW is exchange 10. |

A player without Viper can hold the meter through exchange 6. If the Auditor loses the arm first, the coil remains active until half HP. The second phase then starts with the press already disabled. One severed part is the normal per-fight limit.

## Signals, milestones and playback

- Use `LastFreight` from `web/lastfreight.js` or `res://last_freight.gd`. Load the browser module after the normal tape module. Keep the campaign unlock in the caller.
- `restore(progress, recording)` accepts missing data. `dump()` returns only `{cleared,memory}`. Memory 0 means first meeting. Values 1, 2 and 3 mean body, arm and claw. `next()` yields 0, 1, 2 or -1 after all three clears.
- `offer(yard,id)` separates story order (`open`) from current availability (`eligible`, `reason`). It also returns `name`, `parts`, `brief`, `cleared` and `memory`. Refit between bouts. An active cup, pending receipt, unavailable build or concurrent fight blocks entry.
- `start(yard,id,rules)` returns a fresh settled Pit or null. Only that Pit owns a fourth roster entry at cup 3. Use the ordinary Pit again on exit. Rules 1 and 2 mean standard and paired combat.
- Draw `p.cue().title` and `hint` alongside the normal move. `kind` selects plate, ram, siphon, press or none. `hot` marks an active plate or jam, or an impact due now. `left` includes this turn, so 1 means NOW. `slot` identifies a protected target. `cost` is the nominal penalty. Signal with text as well as color.
- Use `p.preview(action,slot)` for exact consequences. `trigger` names a triggered hazard or is empty. `blocked` overrides ordinary hit and counter feedback. `penalty` is **already included** in `taken`. The same fields appear on `p.last`. `p.last.transition` marks the exchange that changed phase.
- Call `record(p)` once after every successful `p.act(action)`. Call `finish(yard,p)` at a terminal result. It returns true only on the first legal clear of the next rival. Save `dump()` and `reel()` after losses and repeat victories too. `cancel()` abandons the active attempt. There is no purse, spare, trophy, campaign win or sponsor stamp.
- Recordings use a separate `event: 1` and retain combat version `v`. `LastFreight.validate(data)` verifies the opening grudge, commands, phase state and terminal result. `LastFreight.seek(data,turn)` reconstructs a settled copy, including turn 0. Keep these records separate from the two normal KO slots. Playback cannot advance a milestone. A future change to the hazard rules needs a new event version and the old simulator for existing recordings.

## Balance study

The sweep uses the production rules on all 2,401 fits. Each fit stays fixed for the series. The solver can choose a different plan for each rival. Counts are builds with at least one qualifying plan in each fight. They measure reachable wins under these policies. They do not estimate human win rates.

| Variant | Fixed basic | Basic with hazard timing | Seven counter plans | One suggested plan per rival | Safe signal-aware win | Clean 90% cut and win |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Rush patterns only, pairs | 69 | 69 | 2,401 | 2,401 | 2,401 | 2,401 |
| Hazards, stationary body plate, pairs | 0 | 15 | 2,382 | 2,401 | 2,401 | 2,401 |
| Moving plate and memory, standard | 0 | 15 | 0 | 2,392 | 2,401 | 2,400 |
| Moving plate and memory, pairs | 0 | 15 | 0 | 2,401 | 2,401 | 2,401 |

**Policies.** Fixed basic tries three moves, three starting targets and either immediate Overdrive or none. Basic with hazard timing still uses only one basic move but responds to the special warnings. The seven plans counter every attack, choosing body, arm or claw with instant Overdrive, saving Overdrive until a cut, or spending it on the body during a limb attack. Five signal-aware variants read the hazards, switch away from the plate and time the meter. Safe requires a win with no hazard triggered. The suggested plans aim for arm, arm, claw respectively.

**Tradeoffs.** With pairs, fixed basic wins zero fights against any of the three rivals. All 15 fits that ignore ordinary attack intent and survive by reacting to hazards use four boss parts. The arm typically buys safety and the claw often buys time. Ties are omitted from the comparisons.

| Rival | Suggested turns | Arm ends with more HP | Claw ends with more HP | Faster via arm | Faster via claw |
| --- | ---: | ---: | ---: | ---: | ---: |
| Turnstile | 5–9 | 2,092 | 252 | 0 | 1,290 |
| Boxcar | 5–9 | 1,856 | 543 | 0 | 1,707 |
| The Auditor | 5–10 | 2,070 | 330 | 0 | 618 |

**Rematches.** All four Turnstile memories admit a safe win on every fit with either ruleset. On an arm rematch, replaying the exact opening victory commands fails for every fit. A player who reads the plate switches the first target and can win again. Deliberately bouncing one opening counter still permits every paired build to recover.

**Pressure.** Every suggested Boxcar arm plan disarms before the first impact. Every claw plan sees that impact. Every suggested Auditor claw plan reaches the press. Deliberately missing the first Auditor warning triggered a penalty in 2,399 of the 2,401 paired fights and lost 596. The remaining two knockouts landed before the impact. Even at full charge, 2,400 of 2,401 fits held Overdrive for at least one exchange on this route.

| Ram damage | Fixed basic wins | Body counters, instant Overdrive | Claw counters, instant Overdrive | Losses with one missed ram on timed claw route | Of those, boss-only losses |
| --- | ---: | ---: | ---: | ---: | ---: |
| 60 | 0 | 1,476 | 1,646 | 1,220 | 3 of 81 |
| 66 | 0 | 1,070 | 1,150 | 1,587 | 6 of 81 |
| 72 | 0 | 671 | 676 | 1,902 | 18 of 81 |

Keep the first playtest at 72 with free immediate retries and a visible lethal forecast. A first-time player choosing the claw has little room for a missed count. Watch whether they can distinguish the ram from the press, whether they spot the phase change before committing a move and whether the arm strategy feels rewarding even when it cancels the spectacle. Try 66 if the warning remains too punishing. Reserve a balance decision until actual player observations are available.
