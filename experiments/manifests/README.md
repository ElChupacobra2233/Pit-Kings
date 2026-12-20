# Six crews to bring home

The train is running. Six crews are still out on the line. Take a manifest at Dispatch and bring the crew back by winning its three listed jobs in order. A payroll fragment comes home with each crew. The seventh team is Porter's. Its return belongs to Last Freight.

| Crew | Route on the board | Targets |
| --- | --- | --- |
| Lamp Gang | 01 → 10 → 17 | Motor, arm, head |
| Pump Dogs | 02 → 08 → 18 | Head, claw, motor |
| Kiln Hands | 03 → 07 → 13 | Claw, head, motor |
| Night Riveters | 04 → 09 → 14 | Head, motor, arm |
| Bell Riggers | 05 → 11 → 16 | Arm, head, claw |
| Boiler Choir | 06 → 12 → 15 | Motor, claw, head |

Each trip takes one job from each page of the campaign. Each crew visits three different restoration sites. The player can switch trips, leave and return, or play ordinary jobs. A missed haul costs nothing. The three wins remain recorded, with no expiry or reset.

## Dispatch integration

The Roll Call board is in `CutForParts/roll_call.gd` and `web/roll.js`. Both use the ordinary job and relic screens. These rules keep the two implementations in sync.

- Show the optional board after all 18 jobs and all six restorations. The pilot works with a salvage-only save. No tournament, research, expansion or real-world date is required.
- Read `yard.manifests[i]` for the crew name, brief, three zero-based job IDs and payslip text. Reveal the slip only at `yard.dispatch.legs[i] == 3`. Keep rescued crews readable afterward.
- On an explicit choice call `yard.start_trip(i)`. It selects a new trip or resumes a parked one. Switching preserves all legs. To continue the current trip, read `yard.trip_job()` directly. A repeated start returns false.
- Launch the ordinary job returned by `yard.trip_job()` only if the result is nonnegative. The method returns −1 while inactive, during a tournament or while a receipt needs attention. Restore the ordinary receipt first. The completed step is already saved.
- Use `yard.park_trip(expected)` with the displayed trip ID. A stale park action cannot stop a newly selected trip. A tournament locks changes and pauses tracking. It never deletes progress.
- `yard.finish(rig)` remains the sole settlement path. It records one matching job win before opening the ordinary relic choice. A loss, out-of-order win, extra play of an earlier stop or market shift cannot advance the trip. The ordinary crew and wallet state stay independent.
- A matching settlement creates a transient `yard.trip_result` with zero-based `id`, completed `leg` from 1 to 3 and `returned` set on the last leg. The last win parks the trip. An empty result after loading is expected. Use `yard.dispatch` for the durable board and `yard.crews_home()` for the total from zero through six.
- Offer the next stop after settling the receipt. Keep the regular replay and yard exits. Avoid automatically opening another job on load.

Version 6 keeps one optional `dispatch` field with an active trip index or −1, plus six completed-leg counts. Old saves start parked. Pending postgame saves keep their legs even though `yard.complete()` is temporarily false. A malformed current profile fails normal validation. Portable profiles follow the same schema. Neither a reward queue nor another payout exists.

## Pacing check

The [study](balance.cjs) searches all 640 partitions with one job per page, three distinct goals, three different relics and at least two machine decks on every trip. It minimizes the worst deviation from the mean three-job payout for each tool setup. Ties favor lower total variation in credits, catches and time. The chosen routes stay within **5.15%** of each setup's mean. Standard job earnings, relic prices and raw catch counts remain identical to replaying the same 18 ordinary jobs.

| Equipment | Credits per trip | Credits over all six | Physical catches |
| --- | ---: | ---: | ---: |
| Starter | 1,960–2,120 | 12,320 | 53 |
| Laser | 2,165–2,395 | 13,695 | 65 |
| Laser and sorter | 2,395–2,480 | 14,700 | 72 |
| Twin laser and sorter | 2,470–2,690 | 15,490 | 80 |
| Max gear with solved inputs | 2,470–2,690 | 15,595 | 81 |

The first four setups replay the recorded inputs with separated cuts. The last setup uses the [Night Market solver](../contracts/README.md). Catches count before stock caps. The study omits time spent learning, browsing or changing settings. It cannot establish how often players will choose to rescue another crew.

## Verification

Run from the repository root.

```sh
node experiments/manifests/balance.cjs --check
node tests/manifests.cjs --web
node tests/manifests.cjs
node tests/manifests.cjs --pack build/CutForParts.pck
```

The last two commands require Godot 4.8. The regression suite plays the initial campaign, transfers live receipts between clients, pauses and switches routes, and finishes all six rescues. Each real win is checked against an ordinary settlement with the same equipment, stock and wallet.
