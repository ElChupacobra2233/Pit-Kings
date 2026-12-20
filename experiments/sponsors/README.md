# Sponsor rematches

Run this Node.js experiment from the repository root. It loads the current browser rules and shared data in memory. No save files are touched. Baseline results use `267198d`.

```sh
node experiments/sponsors/balance.cjs --check
node experiments/sponsors/balance.cjs --check --json
```

## Why rematches

All 2,401 builds clear both opening cups with body counters and immediate Overdrive. Even repeating Smash with Overdrive clears Scrapyard for every build. With a full rack, 15 of 16 standard parts have a same-slot replacement that improves at least one stat without reducing another. Only the Mammoth motor escapes.

Main Event already rewards targeting. Of 256 standard builds, 9 clear it on body alone and 24 with a choice of tactics. Against Furnace King, 170 builds win only by targeting the arm and 108 only by targeting the claw among the three immediate Overdrive tactics.

Adding 20 HP, 4 power and 1 guard to every opponent still leaves both early cups open to every build across seven tactics. Main Event drops from 1,689 builds to 689, including zero standard builds.

One wrong response turns a win into a loss in 1.5% of trials against Tesla Fang, 18.1% against Red Monarch, 48.5% against Black Tide and 81.4% against Furnace King. Let players retry that rival directly.

## Proposed rules

A cup win opens optional rematches with its three rivals. Give one permanent stamp per rival and a cosmetic belt at three stamps. Offer free retries and refitting between bouts. No cash or salvage rewards. Show eligibility before entry and live progress during the fight.

| Sponsor and cup | Build restriction | Win condition | Eligible | Simple | Planned |
| --- | --- | --- | ---: | ---: | ---: |
| Mara Voss · Scrapyard | At least two Miner slots | 90% arm, finish with at least 75% HP | 241 | 233 | 233 |
| Otis Pike · High Voltage | No boss parts | 90% claw, win by turn 7 inclusive | 256 | 138 | 202 |
| Vera Knox · Main Event | At most two boss parts | Either limb at 90%, Overdrive knockout | 1,888 | 329 | 862 |

Counts require one build to clear all three rivals. Six standard builds clear Vera. All 64 standard Power 18 builds need planning to clear Otis. No build cleared every sponsor in this search.

### Reproduce at the controls

Read build digits as head, motor, arms and claws. Miner is 0, Mammoth 1, Atlas 2 and Viper 3. In each bout press T once for arm or twice for claw. A break returns aim to body. Use 1 Jab, 2 Smash, 3 Guard and 4 Overdrive in roster order.

| Sponsor | Build | Targets | First | Second | Third |
| --- | --- | --- | --- | --- | --- |
| Mara | 3010 | Arm, arm, arm | 134314 | 312432 | 2134234 |
| Otis | 3013 | Claw, claw, claw | 1134314 | 324234 | 2341143 |
| Vera | 2211 | Arm, claw, claw | 31324134314 | 1324114214 | 3214324124 |

3010 is a starter. Recover Ratchet's claw in regular Scrapyard for 3013. Alternatively, 3010 meets Otis's goal against Tesla Fang using `2341124`, saving the second burst for turn 7. The stock Job 10 route unlocks 2211, which beats Furnace King with 5 HP left.

## Method and limits

- **Pools** start independently. Job and Contract use the first N stock routes in [routes.json](../../tests/routes.json) and [duels.json](../../tests/duels.json). Cup N x2 plays cups 1 through N twice each with the Miner, targeting arms then claws. Only actual catches expand those racks. Counts assume access to the fight. Standard assumes all four ordinary families. Subsequent pools add Crownjaw, Stormbell and Kilnheart cumulatively. Boss only uses those last three.
- **Normal** counters every tell. Spend full charge on the chosen target (body, arm or claw). For either limb also try waiting for the break or diverting charged shots to body. **Simple** applies sponsor conditions to these seven tactics. **Planned** also explores countering to body or one limb and spending or holding a charged body shot. Search stops at 64 turns. Other tactics may succeed.
- **Mistakes** substitute each alternative basic move once at every non-burst step of a winning body route, then resume correct play. Trials have equal weight. Human difficulty and enjoyment need playtesting.
- **Checks** require all 18 stock shifts, four starters through both opening cups and none through Main Event by the seven tactics. They replay the routes above and require at least 200 Mara clears, 100–255 Otis clears, a planning benefit at Power 18, 1–40 standard Vera clears and zero three-sponsor builds under the search.
