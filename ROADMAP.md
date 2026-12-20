# Pit Kings development priorities

The first release candidate is a self-contained premium game. No account, currency sales, paid rolls or timed pressure to return. The test for each feature is whether it changes the next decision in the yard, garage or pit.

## Current priority

Roll Call brings six crews home. The seventh car is still sealed. Next, make Last Freight playable after repairing Tin and following Patch’s radio. Give its three rivals different counterplay, a payoff for the payroll slips and a replayable ending. Keep this route open to players who prefer fighting. Follow with build tradeoffs, remapping and ways for a rescued crew to put surplus materials to work.

## 1 · Win the part you picked

1. **Implemented.** Give the player a visible choice between a quick body KO and taking a real limb. Telegraph the trade in lost damage and the benefit in power or guard. Show wear, separation and the disabled opponent.
2. **Implemented.** Settle a bout once. Restore a first copy for the permanent collection, keep a duplicate at its actual condition and offer a named buyer's quote. Let players see the net return from repair before spending.
3. **Automated checks pass.** Prove this with a first-cup route in both engines, on a migrated profile and with no rewards after a loss. Cover paused and repeated inputs, motion sensitivity, controller navigation, reloads and corrupt saves.
4. **Guided route available.** Check that an unfamiliar player can discover targeting and deliberately equip Ratchet's claw without reading the manual. Preserve a fast path for veterans. Record footage of one choice paying off across modes.

## 2 · Give each build a job

- **Implemented.** Save distinct named fighters with reversible paint and instant previews. Show changes before mounting and enforce the tournament lock. Compare combinations against real rivals.
- **Implemented.** A family relay gives four pairs distinct timing and targeting incentives. [The fit study](experiments/traits/README.md) measures effects on 2,401 configurations. Split motor, chassis, legs and tools when their silhouette, power draw and speed create visible tradeoffs.
- **Playtest available.** Practice without payouts and compare the turn system against the two timing variants in COMBAT_LAB.md. Test with slow-input players. Keep untimed play intact.

## 3 · Make a championship mean something

The Fight Room records knockouts. Nine live sponsor challenges now award three belts. Cup wins renew rival bounties on rotating boards. Next add a visible bracket, phase changes and rivals who remember how they lost. Gate difficulty on decisions and preparation. Verify players can explain a loss and name a useful next upgrade.

## 4 · Make the yard the reason to fight again

**Implemented.** The conveyor turns real catches into limited stock. Tin can prioritize a blueprint. The next yard pass should show where workers live and how they change the machinery. Let named workers and new lots change throughput visibly. Price auctions, dealer requests and automated lines against active play before scaling. Avoid idle waits and irreversible debt.

## 5 · Connect Iron Valley

**Playable.** Patch’s optional radio trail leads to Porter 7 and Gable Marr’s payroll fraud. Either of two routes changes the economy. Taking three-job manifests in Roll Call returns six crews. Reserve the seventh for Porter’s last trip. Introduce a rival who reads the player's last target and make every dangerous attack answerable at the player's pace. Plan a finite ending before New Game Plus.

## Release gates across all milestones

- Preserve shared rule data, deterministic tests, prior profiles, keyboard, pointer, portrait browser and native controller routes. Test every major change in an exported pack and inspect representative captures.
- Verify actual Windows and handheld performance, scalable UI, remapping, motion and audio controls. Finish an asset provenance audit, title clearance, localization pass and installer checks before store preparation.
- Validate the $14.99 proposition in observed external sessions. Track time to first deliberate break, first fitted upgrade, voluntary rematch and one-hour return by consent. Passing automated tests cannot establish willingness to pay.
