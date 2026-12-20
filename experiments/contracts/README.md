# Contract payout experiment

This compares the cost of a full workshop with the money earned from first wins. It also compares repeat jobs, rematches, sponsored fights and Overdrive on solved routes.

Run from the repository root with Node.js. The script uses the current browser rules and the checked-in test routes. It needs no package installation, browser, Godot project import or player profile. It holds saves in memory and prints results to standard output.

```sh
node experiments/contracts/balance.cjs --check
node experiments/contracts/balance.cjs --instant --check
node experiments/contracts/balance.cjs --json
```

The default run prints tables. Use `--json` with either timing model for machine-readable output. The script always checks that simulated routes settle and reload safely. Add `--check` to pin the expected payouts, standard module collection, rematch bonuses and Overdrive win counts. After an intentional balance change, compare the tables with the previous build before updating those expectations.

## Can a player finish without repeating a job?

The starter Miner earns $10,790 from the 18 campaign jobs by installing the first copy of each relic and selling duplicates. The first six contracts pay $6,335. Scrapyard and High Voltage add $3,700. This path earns **$20,825** before purchases. Buying every tool upgrade, expansion and prototype costs $19,610 with the current $100 Arc Magnet discount. That leaves $1,215 without claiming any rematch bounty or repeating a fight. These are solved routes. A first-time player can earn less.

## Does a rematch crowd out other ways to earn?

| Tested schedule | Payout | Modeled cash per minute |
| --- | ---: | ---: |
| Six first wins, used to model the former unlimited bounties | $6,335 | $10,683 |
| Six original boards, full salvage only | $3,235 | $5,455 |
| Six original boards, hypothetical half salvage rounded up | $1,618 | $2,728 |
| Three sweeps of all six contracts, no offers | $9,670 | $5,341 |
| 18 campaign replays with all relics sold | $12,470 | $5,508 |
| Job 13, Fresh tracks, one replay | $955 | $9,124 |
| 256 Overdrive attempts, starter tools | $154,340 | $5,957 |
| Three Scrapyard wins each followed by Mara | $6,445 | $3,822 |
| Three High Voltage wins each followed by Otis | $10,980 | $5,134 |
| Three Main Event wins each followed by Vera, boss build | $19,380 | $11,143 |
| Three contract sweeps, max tools and Vault Drive | $16,725 | $8,923 |
| 256 Overdrive attempts, max tools, all expansions and Vault Drive | $536,699 | $19,580 |

Keeping the full haul brings repeat contracts close to campaign replay earnings and rewards targeting valuable parts. Halving salvage penalizes skill and makes the listed part prices misleading. Strong individual routes such as Fresh tracks still beat the average. Late Overdrive can outpace every other tested schedule. Check whether it leaves too little reason to revisit the pit once players own the workshop.

## What the estimates include

- Physics runs at 120 Hz. The model allows 0.30 seconds between cuts and per bumper flip, 1.50 seconds per menu or board transition and 0.75 seconds per campaign receipt. It uses the desktop result delays of 0.50 seconds and 2.25 seconds after a jackpot, whichever ends later. A regular pit turn uses 125 ticks plus 0.30 seconds to decide. `--instant` removes the modeled input and menu times while retaining physics, animation and result delays.
- The script tries both overlapping and fully separated cuts with all four bumper settings and an optional recorded pulse. It keeps the highest winning score, breaking ties by time. The rotated boards start with the fuse. Search time and unsuccessful trial routes are excluded. The comparison measures play with known solutions.
- Overdrive starts at seed 74. It cuts the marked fuse, then available parts in motor, head, arms and claws order. It uses no pulse or bumper flip and includes rank changes and losses. Starter gear won 202 of 256 attempts and max gear won 235 with default timings. The middle loadout has one laser level, one sorter level and one expansion.
- Pit runs counter every telegraphed attack and use Overdrive at full charge. The boss build uses a Crownjaw head with Kilnheart motor, arms and claws. Sale runs assume the full rack, target a limb and hold Overdrive until it breaks. Sales deduct repair costs and include time for targeting, repairs and trading. The paired runs use body hits, starter cutting tools and one sponsored rival win after each cup, spanning all three rival boards.

The script estimates game time from inputs. It does not measure human reaction times, learning, menu exploration, hardware performance or player enjoyment. Use observed playtests to evaluate those.
