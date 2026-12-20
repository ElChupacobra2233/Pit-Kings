# A second use for a clean catch

Foreman Tin used to run the freight lift. Recover his frame, rebuild his switchgear and bring him home by air. A missing socket competes with that restoration for the same metal and copper. A veteran with every socket still has a finite project.

## Rules to teach on the machine

- A won shift delivers one offcut per physical catch after the conveyor opens. Arms always yield steel plate and motors always yield copper winding. Set the claw and head switches for future deliveries. They start on plate and winding respectively.
- Fixed outputs reserve space first. A mixed part tries its selected bin and then the other. Show what filled up. A full line never deletes a caught socket, reduces the haul or silently sells anything.
- A missing standard socket requires two permanent parts of that model. A boss socket requires the smelter and a victory over that boss. Only the selected missing socket is built. The player still decides whether to fit it.
- A manual order spends both stock and credits immediately. A pending relic or open tournament locks changes. Losing, clicking a gate, watching an animation, fighting and leaving the game open supply no material.

| Socket | Plate | Winding | Credits |
| --- | ---: | ---: | ---: |
| Head | 3 | 6 | $150 |
| Motor | 2 | 7 | $150 |
| Arm | 7 | 2 | $150 |
| Claw | 6 | 3 | $150 |

Boss costs double. Spending $150 or $300 covers even the full resale value of a later fighting duplicate, including a clean recovery from the crew depot. Fabrication creates no spare and changes no quote, fit, preset, win or fight record.

| Expansion | Capacity per bin | Foreman Tin | Plate | Winding | Credits |
| --- | ---: | --- | ---: | ---: | ---: |
| Conveyor | 12 | Frame | 10 | 4 | $400 |
| Smelter | 18 | Switchgear | 6 | 14 | $1,200 |
| Airship | 24 | Airlift | 20 | 20 | $3,200 |

Each new stage needs more of one material than the previous station could hold. Completion records stage 3. It pays no cash or passive bonus. Keep the finished porter in view as a permanent trophy.

## Why physical catches

The comparison reuses the [Night Market solver](../contracts/README.md) with a 36-tick decision gap at 120 Hz. It installs the first copy of each relic and sells duplicates. Contracts begin one win each, so all three rival boards occur in order 2, 3, 1. Counts measure potential deliveries before bin limits.

| 18 wins | Flat 3 per win | All socket IDs | Duplicate IDs only | Physical catches |
| --- | ---: | ---: | ---: | ---: |
| Starter campaign | 54 | 67 | 60 | 54 |
| Max campaign | 54 | 107 | 100 | 81 |
| Starter contracts | 54 | 72 | 58 | 72 |
| Max contracts, Vault Drive | 54 | 99 | 80 | 99 |
| Max contracts, Split Laser | 54 | 108 | 89 | 108 |

Flat awards miss extra catches. Counting IDs double-counts the free claw on an intact arm. Paying only duplicates makes first discoveries worse. Physical delivery preserves the reward for spending a cut to save both halves separately. Existing starter cash remains $10,790 for the campaign and $9,670 for these rematches.

Across 256 Overdrive attempts from seed 74, starter tools with a conveyor banked 598 catches on 199 wins by cutting motor first, or 822 on 211 wins by cutting the glowing fuse first. At fixed rank 1 the same comparison was 678 versus 935. With all expansions, max tools and Vault Drive, live ranks gave 1,202 versus 1,262. Better equipment blunts the cost of a poor opening. The fastest solved repeat here is Otis Pike at about 49 starter or 60 max catches per minute. These are throughput estimates for practiced inputs and omit shopping time.

## Do the switches matter?

Start with empty bins and enough cash for a missing socket. Leave the switches alone, or direct both to the larger shortage before each attempt and use defaults on a tie. The last column searches all four settings per shift with perfect foresight. Entries are mean attempts, including misses, over every starting point of each 18-board rotation or 240 consecutive Overdrive starts.

| Order | Default | Steer | Best possible |
| --- | ---: | ---: | ---: |
| Starter campaign arm | 5.61 | 3.78 | 3.72 |
| Starter contracts motor | 4.50 | 3.11 | 3.11 |
| Starter Overdrive motor | 5.84 | 3.86 | 3.86 |
| Max Vault Drive Overdrive motor | 4.71 | 2.45 | 2.45 |
| Max Vault Drive Overdrive arm | 2.35 | 2.41 | 2.25 |

Directing every mixed catch can overcorrect when arms already dominate. Keep the default useful and show both shortages. Across the 30 comparisons, the 90th percentile with deliberate routing stayed within five attempts.

## A fresh yard and a complete rack

The modeled career starts with job 1 and the first cup, repairs and sells two arms, fits the recovered Viper claw and buys the conveyor. Take Crownjaw and Mara next, finish the other 17 jobs and four contracts, then win High Voltage. Buy expansions as soon as affordable. The upgrade path prioritizes one laser and one auto sorter after the conveyor. The count starts with the first delivery. Extra attempts past 23 come from Overdrive.

| Starter priority | Socket ready | Frame | Switchgear | Airlift |
| --- | ---: | ---: | ---: | ---: |
| Restoration, default | — | 5 | 14 | 23 |
| Viper arm first, default | 3 | 9 | 14 | 25 |
| Crownjaw head first, default | 10 | 12 | 19 | 30 |
| Crownjaw head first, steer | 6 | 10 | 17 | 29 |
| Upgrades, steer | — | 3 | 8 | 18 |

The upgraded route catches Crownjaw's head on the first hunt, clearing the goal without spending. Starter gross including the two sales is $20,959. The original $19,610 purchase route plus all three restoration bills leaves a $3,451 shortfall. Upgrading early raises gross to $23,719 and reduces that shortfall to $691. The restoration stays optional for campaign completion.

A complete rack with all stations, zero starting credits and Vault Drive clears the three stages on Overdrive attempts 3, 12 and 18 with defaults. Changing the switch settings on five visits clears them on attempts 3, 7 and 16, with no overflow instead of ten lost offcuts. Steering on every shortage took 12 changes on the starter campaign without saving a single shift. Avoid a forced visit between jobs.

## Verification

Run from the repository root.

```sh
node experiments/linebench/balance.cjs --check
node experiments/linebench/balance.cjs --json
node tests/fabrication.cjs --web
node tests/fabrication.cjs
node tests/fabrication.cjs --pack build/CutForParts.pck
```

The last two commands require Godot 4.8. The study compares five tool sets, 18 careers and nine complete-rack starts. Use `--trace` to see a steered Crownjaw order. The regression test compares real rig settlements, all 6,912 routing cases, duplicate inputs, transfers and stale orders. Everything runs in memory or temporary files. Human sessions still need to test whether players notice lost fixed outputs and choose an order without prompting.
