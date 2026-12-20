# Known issues and release risks

## Play and economy

- The first cup is lenient. Every fit clears it with repeated Smash and full-charge Overdrive. High Voltage also admits every build with perfect counters. Most starter parts become strictly weaker than boss equipment. The Main Event difficulty spike needs an intermediate mastery goal.
- Fixed contract boards allow a fast repeat route. A starter can fund the entire workshop and all three expansions by repeating one rival. Repeat tournaments can also exhaust the current money sinks. Keep the first victory valuable. Test the incentive to move between modes before changing rewards.
- Only one front limb can be salvaged in a bout. Only arms and claws separate in the pit. A motor still determines the torso and legs. There is no player-side persistent wear, independently mounted weapon system, complete championship ladder or transferable match replay yet.
- Recorded fights depend on the current rules. If the inputs stop producing the expected outcome the game ignores that recording. Keep external gameplay clips of important fights.
- The 24-place bin leaves excess duplicates behind. The player can always keep a new unlock. The bench always yields a positive return after repair. Test this against situations where holding cash matters.

## Platform and presentation

- Saves are local and separate by client. File-based browser storage depends on the host and origin. Moving the HTML may make progress appear absent. Keep the old file. A rolling backup can recover the previous valid snapshot, including an earlier bout if the latest save was damaged. Interrupted shifts and incomplete bouts restart.
- Native presentation uses a fixed landscape canvas. Check on small displays. Browser portrait testing so far uses emulated devices. Physical controllers, touch, native Windows, handhelds, high-DPI, color vision deficiencies and screen readers need human checks.
- Fighter names support 14 Latin letters, digits, spaces and hyphens. Font coverage, localization and text scaling remain open. Timing lab results are synthetic. There has been no controlled external player study.
- The Windows executable is unsigned. Wine tests do not establish Windows compatibility. Software rendering is useful for repeatable QA and does not demonstrate target GPU frame rates. No cloud sync, Steamworks, store publication, achievements, installer, crash reporting or storefront metadata.
- The old background is replaced by original procedural art. Verify all chain-of-title records, source licenses and the final product name before commercial distribution.
