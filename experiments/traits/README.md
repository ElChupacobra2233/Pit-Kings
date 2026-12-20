# Matched parts in the pit

Run from the repository root with Node. The study loads local combat code and data, holds each fit constant through a cup and never touches a player profile. The original sweep used `f5931428`. The versioned patch was tested separately on `afab5a0`.

```sh
node experiments/traits/compare.cjs --check
node experiments/traits/compare.cjs --check --json
node experiments/traits/replay.cjs
```

## Decision

Give one standard pair a bonus. Let the player opt in at the garage after Patch's quest. Keep the switch off for older saves and the opening run. Lock it with the current build during a tournament. Sparring uses the selected rules. Watching a tape uses the recorded rules.

The first matched standard family in head, motor, arms, claws order wins. A matching head wins a two-pair tie. Three or four matches still grant one ability. Boss parts contribute their existing stats and never suppress a standard pair. A full boss rig can already clear all three cups.

| Pair | Trigger | Benefit |
| --- | --- | --- |
| Miner | Counter while aiming at a limb | Absorb up to 6 chip damage |
| Mammoth | Counter after removing the enemy arm | Absorb up to 4 |
| Atlas | Counter with a full meter after either break | Absorb up to 7 |
| Viper | Spend Overdrive on the exchange immediately following a claw break | Start the next exchange with 1 charge |

The first prototype made Mammoth's Guard strong even on body hits. Another refunded every Viper burst after a break. With repeated refunds, Viper heads appeared on 35 of 95 ordinary Main Event clears. Limiting the refund to the next exchange puts Viper heads on 27 of 87 clears, with a Viper pair active on 22. A held burst now costs the opportunity. The cap needs only the preceding break and the existing meter.

## What changes

All four variants share the same rivals, stats, buttons and counter rules. Sockets grant effects independently for Miner arms, Mammoth head, Atlas motor and Viper claws. Head matches require a standard head and at least one sibling. Pair matches use the rule above.

| Variant | Fits with an effect | Stack effects | Simple Main Event | Planned Main Event | Planned ordinary | Parts covered by a stat upgrade | Parts with an exclusive win |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 0 | 0 | 1,689 | 1,759 | 28 | 15 | 0 |
| Sockets | 1,105 | 241 | 1,880 | 1,999 | 92 | 8 | 3 |
| Head match | 508 | 0 | 1,798 | 1,891 | 64 | 1 | 4 |
| Pair | 928 | 0 | 1,874 | 1,996 | 87 | 1 | 8 |

**Build variety.** The 2,401 fits produce 1,148 distinct HP/power/guard triples. Only 32 builds escape strict stat dominance. With the full rack, 15 of 16 ordinary parts have a same-slot upgrade that raises at least one stat and lowers none. Mammoth's motor is the exception.

For each such part, try every strictly stronger replacement with each of 343 arrangements of the remaining slots. Score maximum surviving HP under three objectives per rival, giving zero for failure. The objectives are body-only KO, KO with a 90% arm and KO with a 90% claw. Ignore belt restrictions here. A part is *covered* when one stat upgrade matches or beats its score in every comparison. An *exclusive win* requires at least one case where the original part wins and every stat upgrade fails. With pairs, only Viper's motor stays covered, by Stormbell's. Eight parts can win an otherwise impossible comparison. All these narrow wins occurred against Furnace King. Further trials should include earlier opponents.

**Progression.** All four starters retain both opening cups with correct body counters. None can clear Main Event. Among mixed builds, planned Main Event clears rise from 417 to 561 of 768 one-boss fits, and from 801 to 835 of 864 two-boss fits. All 432 three-boss and all 81 boss-only fits still clear. The paired rules add 237 full-rack clears and lose none.

**Turn choices.** A full charge can demand a decision. Among ordinary fits, 62 clear Main Event when forced to spend immediately, and 87 when allowed to hold. Originally the counts were 24 and 28. Compared across immediate bursts aimed at body, arm or claw, 190 builds need the arm and 153 need the claw against Furnace King. Originally the counts were 170 and 108.

| Rival | Planned wins before | Planned wins with pairs | Repeated move with pairs | Sponsor stamps before | Stamps with pairs |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tin Lizzy | 2,401 | 2,401 | 2,401 | 241 | 241 |
| Ratchet | 2,401 | 2,401 | 2,401 | 241 | 241 |
| Iron Ox | 2,401 | 2,401 | 2,401 | 233 | 239 |
| Switchback | 2,401 | 2,401 | 2,401 | 256 | 256 |
| Flashpoint | 2,401 | 2,401 | 2,390 | 202 | 202 |
| Tesla Fang | 2,401 | 2,401 | 914 | 202 | 202 |
| Red Monarch | 2,399 | 2,401 | 0 | 1,878 | 1,887 |
| Black Tide | 2,367 | 2,396 | 5 | 1,782 | 1,863 |
| Furnace King | 1,759 | 1,996 | 0 | 862 | 1,034 |

**Spam risk.** All 2,401 fits still clear Scrapyard by repeating body Smash and bursting immediately. Only 18 clear High Voltage with that exact plan. Allowing a different repeated move and opening target for each rival, with or without immediate bursts, raises High Voltage clears from 895 to 914. No repeated plan clears Main Event or earns a sponsor stamp. Keeping the bonuses optional preserves the introductory balance. The original first cup remains lenient.

| Sponsor | Eligible | Simple before → after | Planned before → after | Must hold at least once with pairs |
| --- | ---: | ---: | ---: | ---: |
| Mara · Wrecker | 241 | 233 → 239 | 233 → 239 | 0 |
| Otis · Quickdraw | 256 | 138 → 138 | 202 → 202 | 64 |
| Vera · Showstopper | 1,888 | 329 → 386 | 862 → 1,034 | 734 |

The same build must beat all three rivals to count. No fit takes every belt. All nine existing sponsor walkthroughs still work. The ordinary 2211 build still beats Furnace King with 5 HP.

## How to teach it

Show the active pair as two linked, labeled sockets before fitting a part. Include the reason a tie resolved and a short explanation when boss parts leave no pair. Give the current family, affected move and numerical effect a single line on focus. Show actual HP prevented after a hit. On a Viper claw break, light the first meter pip and mark the Overdrive button with “+1 next charge” only while the refund is available. Keep a text cue under reduced motion. Avoid presenting a table of every move's forecast during the fight.

In practice try 3010, then fit Ratchet's claw for 3013. The highlighted family switches from Miner to Viper. Against Tesla Fang, the immediate burst leaves one charge, making a second burst possible on turn five. In a playtest, ask the player to explain the earlier burst and recreate it without prompting.

Build digits mean head, motor, arms and claws. Use A for arm, B for body and C for claw, followed by the move key. Use the usual targeting controls for those letters. Every route ends with a 90% cut.

| Build | Opponent | Exchanges | HP left |
| --- | --- | --- | ---: |
| 3013 | Tesla Fang | C2 C3 B4 B1 B4 B2 | 69 |
| 0024 | Furnace King | A3 A2 B4 A1 A3 A2 B4 B1 B2 B4 B2 | 3 |
| 4101 | Furnace King | A3 A2 B4 A1 A3 A2 B4 B1 B2 B4 B2 | 2 |
| 2352 | Furnace King | A3 A2 B4 A1 A3 B2 B4 B1 B2 B4 | 1 |
| 3103 | Furnace King | C3 C2 B4 B1 C3 B4 B3 B4 B2 | 4 |

## Reproducibility and limits

- Simple uses seven fixed policies. Counter every tell on body, arm or claw and spend immediately. For each joint also try waiting for the break, or spending on the body.
- Planned chooses body or one joint per fight. Branch between the correct counter and a charged burst, choose where to aim each exchange and stop after 64 turns. Clean recovery paths keep bursts off the joint. The search records the highest HP at each equal turn, enemy HP, charge, joint durability and fresh claw break. It replays discovered victory paths. This is a bounded policy comparison. Mixing both joints, trading, deliberate misses and human mistakes can change outcomes.
- The replay audit compares full exchanges on 64,827 original recordings. Applying pairs retroactively changes 7,091. Preserve the v1 inputs and stamp seed. Bind v2 to a separate seed and simulate the recorded rules even if today's switch differs. The versioned model also round-trips 2,295 sampled v2 tapes in this audit. The archived prototype reports zero new records because it predates the v2 reader.
- The simulations measure tactical reachability. Player discovery, excitement and willingness to return still require observed sessions.
