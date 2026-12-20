# Pit Kings development handoff

## Current baseline

Version 0.5.0 is a single-player prototype with an 18-job campaign, randomized Overdrive salvage, three bosses, three rival owners, six prototype designs and a four-slot garage. Seven component families make 28 collectible parts. Three tournament cups have three opponents each. The same game rules run in Godot and the browser.

Build with `python3 web/build.py`. Open the generated HTML offline. Press G from the yard, fit the Viper head and Mammoth arms, then enter Scrapyard. The first opponent opens with Smash. Jab interrupts it. Guard counters Jab and Smash breaks Guard. Overdrive consumes three charges.

On the baseline the suites exercise 2,084 salvage simulation schedules and compare 21,609 fight outcomes. The inventory test earns all 28 components in one playthrough. The tests use automated inputs. Real browser testing and physical device testing are useful next steps.

## Proposed next milestone • Damage and salvage

The previous build stops at the knockout. A proposed next playtest lets a player knock a component off a rival, take it back to the garage, fit it and sell damaged spares to a scrapyard owner. This proposal is a starting point for the next task. Version 0.5.0 has no damage or resale mechanics yet.

When the task requests this milestone, build and verify the following in small playable steps.

1. **Combat.** Add readable damage to a detachable arm or claw. Make a deliberate move affect breakage. Show damage and detachment in the arena, with a clear tactical consequence. Keep fights winnable and give reduced-motion players an equivalent cue.
2. **Recovery.** On a win, offer the actual dislodged part, retaining its slot, family and condition. Distinguish a new permanent unlock from a spare. Prevent duplicate rewards after a retry, reload or rapid clicks.
3. **Garage and trade.** Support fitting recovered parts and selling spare damaged equipment for in-game cash to named rival owners. Display the quote before sale. Never strand the player without a usable robot or silently remove a permanent unlock. Respect the locked build during a tournament.
4. **Persistence.** Add backward-compatible migration, including a v0.5 profile with a tournament in progress. Keep the campaign, wallet, blueprints, installed upgrades, trophies and older saves intact.
5. **Verification.** Exercise a full fight, recovery, fitting, sale and reload in both implementations. Cover a loss, no drop, duplicate settlement and unavailable inventory. Inspect portrait and landscape screens. Run the baseline suites and new tests and leave a reviewable branch with a concise playtest guide.

For a long task, record completed steps, the next action and exact verification results in a short progress file on the working branch. After a restart, inspect the branch and rerun the last check before continuing. Continue through test failures and routine implementation choices. If a dependency is unavailable, do the remaining independent work and document the unverified portion.
