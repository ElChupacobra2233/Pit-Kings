# Cut for Parts • Pit Kings

**Playtest 0.14.0 · Last Freight** | Single player | Build and fight robots, boss hunts, rival duels, prototypes, endless salvage and the 18-job Iron Valley campaign

A time clock is ticking under your scrapyard. The seven crews on its books were sold for parts. Their pay still goes to the man who runs the pit.

Three machines stand between your yard and the last car. Fix Tin on the sorting floor and tune in to Patch with **K**. Once you have a working family relay and all three of Tin’s repairs, **T** opens **Last Freight**. Pick a target, watch the opponent’s warning and counter its next move. Every win opens another stretch of the line.

The night train has left the station. The crew cars are empty. Once you’ve cleared all 18 jobs and restored Iron Valley’s six buildings, press **R** in the yard for **Roll Call**. Pick one of six crews, recover its three shipments and read the payroll slip it brings back.

Buy the conveyor after your first Scrapyard Cup. Press **F** at the yard to route incoming parts, fabricate missing gear or restore Foreman Tin. Every physical catch on a winning shift contributes one plate or winding while there is room. Standard gamepads now work in the [browser build](CONTROLS.md).

## Play now

This checkout includes editable source for the Godot and browser versions. Start with the [quick play guide](PLAY.md). See [HANDOFF.md](HANDOFF.md) for the current state and [ROADMAP.md](ROADMAP.md) for priorities.

Run these commands from the project root with Python 3 and Node.js installed. The first checks the game in a temporary copy. The second creates the playable file.

```sh
sh scripts/verify.sh --web
python3 web/build.py
```

Open **Cut_for_Parts_Pit_Kings.html** in a modern desktop browser with JavaScript enabled. All art, fonts, music and code are included. You can play offline. The browser version also has a portrait layout. Some mobile file viewers don't run scripts and may stay on the loading screen.

From the yard select **Pit Garage** or press **G**. Try a Viper head and a Mammoth arm on your starter robot. You’ve built Fang Jack. Open **Tournaments** and enter **Scrapyard**. In Godot the three cups appear right inside the garage.

## Return to Sender

Press **K** in the yard to hear Patch’s call. Recover a Viper claw, win a real tournament bout with it fitted and get the first conveyor running. You can find clues in any order. Make your choice on the lower rail, then use **Z** in the garage to try a family relay. The relay starts off, and you can audition it in free practice.

## Last Freight

Take on Turnstile, Boxcar and the Auditor in sequence. You can take the three fights before starting Roll Call. Finish or withdraw from a paying tournament first. A crew trip may stay active throughout. There is no entry fee, salvage, purse or equipment loss on the service track.

The plate on Turnstile remembers what you broke. Boxcar counts down to a ram. The Auditor seizes a fully charged Overdrive and brings down the press in the second phase. Your move cards show each consequence before you commit. Play as slowly as you like.

Return to the platform and press **H** for the latest story bout. Keep your regular tournament films. After all three victories and all six return trips, press **R** at the platform or select the seventh seal on Roll Call to see the ending. Your choice at the freight lift changes Porter’s last line. The yard stays playable afterward.

## Follow a lead

Press **I** in the yard or select **Journal**. In Godot click the left stick. The top card shows one useful next action and the four counts track jobs, town buildings, equipment and belts. Select it to go there. For example, start First Light, cut 4, pull left and use the remaining cuts. After the receipt, return to the yard with **L** and check what the journal suggests. A live cup takes priority, including on a transferred save. The journal never changes your equipment without an explicit selection.

## Build a fighter

Each new profile starts with a complete Miner, a spare Viper head and a Mammoth arm. Four interchangeable slots and seven families give 28 collectible components and 2,401 possible builds. The motor determines the torso and legs. Each arm or claw supplies a matching pair. The head and claws set the default ring name.

1. Win a salvage job, an Overdrive shift, a boss hunt or a rival duel. Your garage keeps each new component that reached a bin. This includes auto-rescued drops and both pieces of a joined arm and claw in the campaign. Losing a shift adds nothing.
2. You still get the full salvage payout. Installing a part is free and keeps the previous part in your collection. For another chance at a specific piece, replay its machine. A part lost to the shredder cannot be fitted.
3. Pick a slot, then choose an unlocked part to fit. Compare HP, power and guard. HP keeps you in the fight. Power increases outgoing damage. Guard absorbs incoming damage, including the small hits that can get through a correct counter.
4. Choose a locked part to check where to find it. Miner parts come with your starter frame. Mammoth and Atlas parts appear in campaign jobs 4–9 and 10–18 respectively. Regular Overdrive rigs and rival machines mix the first four families, including Viper. The remaining three families come from the matching boss hunts.

For a first boss build, hunt Crownjaw. Cut 2, 5 and 4 in order, letting each piece land before the next cut. Open the garage after the win and fit the Crownjaw motor and arm. For more parts per hunt, upgrade the cutting laser and the automatic sorter. Prototype gear affects salvage only. It cannot fight for you.

### Name it and keep it

Press **B** in the garage between tournaments. Press **N** to name the fighter. Use up to 14 letters A–Z, digits, spaces or hyphens. A blank name restores automatic naming. Left and right change paint. Choose bay 1, 2 or 3, then **S** to save the whole fighter or **Enter** to load one. Check the stat differences before loading. Paint and naming are free. Paint changes only the enamel on your machine.

In Godot, Y opens Builds from the garage. On the Builds screen use Y for the virtual keyboard, X to store and the shoulder buttons for paint. On the virtual keyboard the D-pad moves, A types, X deletes, Start accepts and B cancels.

## Enter the underground circuit

Each tournament costs nothing to enter. Your current build locks in for three bouts, with a full repair and a fresh energy meter between opponents. All opponents are computer-controlled. There is no time limit on choosing an action.

| Cup | Opponents in order | Purse |
| --- | --- | ---: |
| Scrapyard | Tin Lizzy, Ratchet, Iron Ox | $1,200 |
| High Voltage | Switchback, Flashpoint, Tesla Fang | $2,500 |
| Main Event | Red Monarch, Black Tide, Furnace King | $5,000 |

Read the incoming move, then choose a counter. Each successful counter earns two charges. Other basic moves earn one. The meter holds three.

| Key | Move | When to use it |
| --- | --- | --- |
| 1 | Jab | Interrupt an incoming Smash. |
| 2 | Smash | Break through Guard. |
| 3 | Guard | Parry a Jab and strike back. |
| 4 | Overdrive | Spend three charges to strike through any defense and take no damage. |

**Call your shot.** T cycles Body → Arm → Claw. Click a target or the rival’s limb, or use the controller shoulders. Body shots go straight to HP. Target a limb and up to half the hit goes into its joint. Break the arm to cut power by 6 or the claw to cut guard by 4 from the next exchange. One limb per bout. Clean counters preserve its value. Overdrive does more damage to the part.

**Bring it home.** Win to keep the separated part. Patch restores the first of each model for free. Duplicates carry condition and a serial into Spares. After the cup use **S** in the garage to inspect up to 24 spares. Compare the as-is quote to the profit after repair. **R** repairs, **S** sells and the arrows browse. Your permanent collection is safe. A full bin leaves duplicates behind. [Balance tables](ECONOMY_BALANCE.md) explain costs and buyer prices.

A cup win pays the full purse once and unlocks the next bracket. You can re-enter for another trophy and purse. Losing or withdrawing ends that run. All parts, prizes and earlier trophies stay yours. A stock Miner can beat the first two cups. The Main Event takes upgrades. Try a mix of Atlas and Viper components if you're avoiding the boss hunts.

**Browser controls** — Click or tap the garage slots and parts, or use 1–4 for the slots and left or right to cycle collected parts. Enter opens the tournaments. Q, W and E select a cup, as do 1–3 on the tournament screen. During a fight press Escape or P for the move guide. Choose Yard to pause a cup between attempts. Reopen the garage to resume the current bout from full health, or choose Withdraw to change your build.

**Godot controls** — Press G or the left shoulder button from the lot. Choose 1–4 for a slot. Navigate with arrows and Enter or with the D-pad and A. Q, W and E enter cups. Escape or B pauses a bout and offers withdrawal. Enter or A confirms the next bout when available.

## Fight Room

Press **F** in the garage or select Fight Room. Use Q, W and E to choose an unlocked cup. Select a rival with 1, 2 or 3 and press Enter to spar. You can spar even between bouts of a live cup. A practice KO never changes the bracket, your gear or your wallet. The ring gives counter advice and an immediate rematch.

In a real tournament the last finished bout is saved, including a defeat. **H** on the results screen plays the knockout in slow motion. In the Fight Room use **R** for the last fight, **P** to save it as a favorite and **V** to play the favorite. Replacing a pin defaults to keeping the old one. Your build, name and coat in the film stay as they were during that bout.

**During replay** use Space to pause, arrows to step, Home to restart, S to change speed or H for the finish. Click or drag the timeline to jump. Escape returns without changing the result. On a Godot controller use the View button from the garage. Start plays or pauses, the shoulders step, X jumps to the knockout and Y changes speed.

## Championships

After winning a cup, press **F** in the garage and **C** in the Fight Room. Choose a belt with Q, W or E and an opponent with 1–3. Enter starts a free trial. Finish any current tournament before entering. Each trial uses your actual build. Look for a reason to bring the starter back out of storage.

| Belt | Sponsor | Fit | Break at 90% | Finish |
| --- | --- | --- | --- | --- |
| Wrecker | Mara Voss | At least two Miner parts | Arm | Keep 75% HP or more |
| Quickdraw | Otis Pike | No boss parts | Claw | Win by turn seven |
| Showstopper | Vera Knox | At most two boss parts | Either limb | Knock out with Overdrive |

Aim at the requested part and counter until it comes off. Trading hits or using Overdrive on that joint damages the merchandise. If the trial slips away, **R** restarts when the miss appears. **N** after a success picks the next unstamped opponent. **C** returns to the board. A stamp stays with its rival. Earn all three for that belt. These exhibitions leave your wallet, inventory, cup record and tournament films alone.

## Night Market

Press **N** in the yard or select **Night Market**. Choose **Hunt** under Crownjaw or open **Rivals** to take on Mara Voss. You can start either path immediately. The first victory on each contract earns its blueprint. Choose **Black Market** on the results screen to meet Patch and build it.

## After hours

**Bosses** wear two shields. Cut the marked joints to expose the core. The board changes when the second shield breaks. Catch the core in a salvage bin and hit the quota. If the shredder gets the core, try again. You can win every hunt with the original three cuts.

**Rivals** play a three-cut sequence on the same machine with starter equipment. Their score updates as you cut. Beat their final haul to win. A tie goes to the rival. Look for the fuse to set up a jackpot. The owners use repeatable, simulated moves so you can learn their tactics.

| Opponent | Watch for | Bounty | Blueprint | Regular price | Benefit |
| --- | --- | ---: | --- | ---: | --- |
| Crownjaw | Left bumper reverses | $300 | Arc magnet | $400 | One more pulse |
| Stormbell | Both bumpers reverse | $500 | Ghost belt | $640 | One more rescue |
| Kilnheart | Two new furnace pins | $850 | Split laser | $880 | One more cut |
| Mara Voss, Redline Salvage | Banks the motor early | $250 | Gold sieve | $480 | $100 extra per win |
| Otis Pike, Low Tide Metals | Saves a pulse for the motor | $450 | Storm cell | $1,080 | One more pulse and rescue |
| Vera Knox, Prism Works | Opens with a jackpot | $750 | Vault drive | $1,480 | $250 extra for a boss win or winning with a jackpot |

- First wins pay the bounty plus your haul and unlock the next opponent on that path. Rematches still pay the full haul and applicable prototype premium. Each successful rival duel advances to the next of three layouts. A loss leaves the layout, wallet, bounty and Overdrive streak intact.
- Winning Scrapyard posts a new bounty for Mara. High Voltage posts one for Otis, and Main Event for Vera. Win a rematch to collect. Each rival can hold one offer. First wins preserve an existing offer.
- Every fourth completed regular Overdrive run posts a double bounty for an unlocked boss. You can retry it until you win or finish another regular Overdrive run. The bonus doubles the bounty alone.
- Patch discounts one design by 25%. The deal rotates after every completed Overdrive run, hunt or duel, even on losses. The shop takes in-game salvage only.
- Build a prototype once to keep it. Select a built design to equip or remove it for free. One can be active at a time in Overdrive, hunts and duels. Regular workshop gear stacks with it. The story campaign uses workshop gear alone.
- In the browser, use the left and right arrows to change tabs. Press 1–3 to start a contract on the open tab, or 1–6 to select a blueprint in the shop and Enter to act on it. In Godot, 1–3 switch tabs. On a controller, press the right shoulder button in the yard to open the market, then navigate with the D-pad and A.

**First hunt hint** — Leave both bumpers alone. Cut joint 2 and wait for the arm to land. Cut 5 and let the other arm land. Cut 4 to bank the exposed motor. The $390 haul and $300 bounty will cover the Arc magnet.

## Overdrive and the yard

Choose **Play Overdrive** and cut the green lightning joint first. The dotted cable shows the other two parts that will break free. Guide all three into the two glowing salvage bins to earn a jackpot. Even if you lose one part, you can still make the quota. Use the remaining cuts, then let the last parts land. One win banks the entire haul.

### Walk the yard

Click a building to walk there and enter. Tap the street to move freely, or use WASD or the arrows. Press E at the nearest station. While you're outside, 1–4 walk to the stations in order, O starts Overdrive, N opens the Night Market and C continues the campaign. Press L to get back to the yard during a shift. Returning to the yard leaves the current attempt behind. Any unclaimed campaign relic needs a decision first.

| Station | What you can do |
| --- | --- |
| Overdrive | Take on randomized machines made of Miner, Mammoth, Atlas and Viper modules. Each completed round brings a fresh machine. |
| Workshop | Buy more cuts, magnet charges and automatic rescues. Gear works in all modes. |
| Dispatch | Select a campaign job. Win relics to repair the railway town or sell them to fund equipment. |
| Expand | Install the sorting conveyor for $750, fire up the plasma smelter for $2,200 and launch the salvage airship for $4,750. |

### How Overdrive pays

- Every machine has six independent joints. One fuse cut releases up to three parts, with the two linked joints breaking 0.2 and 0.4 seconds after your cut. Cutting a linked part first breaks that chance at a jackpot.
- The marked dollar figure is your quota. Reach it to collect your full score, including the jackpot. A miss resets the winning streak and pays nothing. Money already earned, gear and yard buildings stay with you.
- Every win adds 20 percentage points to the next rate, up to 280% after nine straight wins. The quota also rises. Each expansion adds a permanent 25 percentage points to the value of parts and the jackpot, up to a combined 355%. Buildings leave the quota unchanged.
- A fresh layout appears after a completed round. Retry a live machine to practice its bumper settings. Pulses affect all parts still in free fall, including the ones you sent toward the opposite bin.
- The jackpot is an in-game bonus for skillful salvage. There are no purchases with real money.

## Iron Valley campaign

Choose Campaign for the story. A winter blackout has stranded a railway town. Recover parts from nine mining rigs, turn the lights back on and bring the last train home.

On the first machine, cut the cyan **4** joint and quickly press **Left** while the motor falls. The two lit bins on the sides will pay for whatever lands in them. The center shredder eats parts. Spend the rest of your cuts and wait for everything to land. You need both the marked part and the posted salvage amount to collect your pay.

| Action | Mouse, touch or keyboard |
| --- | --- |
| Cut a part | Click or tap a joint, or press 1 to 6 |
| Pull falling parts left or right | A or D, left or right arrow, or a pulse button |
| Flip a striped bumper | Q or E, or tap the bar |
| Open the scrapyard or the job list | Y or J |
| Retry the current job for free | R |
| Pause and read the manual | P or Escape |
| Install or sell a recovered part | I or S, or select a button |
| Toggle music and effects | M |

In the Godot yard, use the controller D-pad to walk, A to enter, Start for Overdrive and Y for the campaign. In a shift, use the D-pad to select joints and A to cut. The shoulder buttons pulse. Up and down flip the left and right bumpers. X opens the yard, Back opens the jobs, Y retries, and Start opens the manual. Use the D-pad and A in menus.

### Campaign rewards

- Each job pays the total you caught if you meet both goals. Failed jobs cost nothing. The job list lets you replay any unlocked shift.
- A motor pays $200. The head, turbine or exhaust stacks pay $150. An arm with the claw still attached pays $105. Cut the claw first and you can collect $60 for it and $95 for the remaining arm. A claw attached to an arm won't count as a loose claw.
- Cutting one shoulder changes the direction the next central part will fall. A magnetic pulse affects every loose part at once. Parts can bounce off pegs and bumpers independently and pass through each other.
- Each completed shift awards a specific relic. Install it to repair one of six sites, or sell it to buy gear sooner. Replay that shift to recover another copy. You can sell spares once the associated site is running.
- The laser increases your available cuts, the magnet adds pulses and the automatic sorter can divert a doomed drop into a side bin. Each has two upgrade levels. Retry or start the next job to use new equipment. If you detach everything early, the shift ends even if you have spare cuts.
- The three Miner rigs each have one deck, the three Mammoths have two each, and the three Atlases have three each. The lift moves between sections of the same machine. Finish all 18 shifts and restore all six sites to see the train depart.

## Saves

The game saves automatically between shifts. The browser uses `cut_iron_07` and `cut_iron_07_bak` in local storage. Desktop uses `user://scrapyard7.cfg` with a rolling `.bak` copy. Each installation has its own saves. A different browser, filename or local file policy may give this version separate storage. Private browsing and blocked storage can prevent saving.

On the first launch with access to a v6 career, this version copies the verified save, rolling backup and valid **Undo Last Import** history. If the primary is damaged it can recover from the backup. The original v6 files stay intact. Once upgraded, an older game will play a separate career. Early versions 2 through 5 are checked only when no v7 or v6 copy exists. If any copy needs a newer build, this game opens a compatible current save or backup read-only. If neither can be read, it starts a temporary yard. **Export Copy** saves only the open session. Autosave, Import and Undo remain disabled until you return to a compatible build. Keep an exported copy before changing versions or moving an HTML file. Both current editions can import v6 and v7 portable files. New exports use v7.

In-flight parts reset when reopening. Cup progress saves between bouts. An unfinished fight restarts at the beginning of that bout. A loss or victory is recorded when the final move resolves. Films are optional and are re-simulated against the current rules. Changes to combat can invalidate old recordings without affecting progression. Keep one copy of the game open per profile. If another instance has written a newer save, the stale copy warns you and stops overwriting it. When all available saves are damaged the game can still run in memory.

Older versions did not log the exact pieces that landed in each bin. When importing, the garage credits guaranteed campaign targets and defeated boss cores alongside the starter kit. Optional parts can be recovered by replaying the machines.

### Take a game with you

1. Return to the yard between bouts or shifts. Open **Journal** with **I**, then **Options** with **O** or the right shoulder. Choose **Export Copy**. Save the file ending in `.pitking.json`. The browser uses its download destination. No accounts or network connection are needed.
2. On the destination, return to **Options**, select **Import File** and choose that file. Review the incoming name, credits, equipment, campaign and tournament status. **Keep Current** is selected first. Choose **Replace Save** to complete the import.
3. The destination keeps its sound and motion preferences. A confirmed replacement also keeps one **Undo Last Import** snapshot across restarts and normal saves. A subsequent import replaces that snapshot. Keep separate exported copies for long-term backups.

A portable file replaces the whole profile, including replays and spares. Combining saves would let one victory pay twice. Invalid files, stale sessions and failed writes leave the active game unchanged. Export the in-memory game if a storage warning appears. Older HTML builds without the Journal need access to the same browser storage for the first upgrade. Keep the original file and back it up before using a newer build at its location.

## Desktop project

Import **CutForParts/project.godot** into Godot 4.8 and press F5. The native version uses landscape mode. To build the native data pack and launch it, run the following from the repository root with the matching Godot engine.

```sh
mkdir -p build
godot --headless --path CutForParts --import
godot --headless --path CutForParts --export-pack "Windows Desktop" ../build/CutForParts.pck
godot --main-pack build/CutForParts.pck
```

The included Windows Desktop x86-64 preset needs Godot 4.8 Windows export templates. With those installed, run the following from the repository root to build an unsigned executable.

```sh
godot --headless --path CutForParts --export-release "Windows Desktop" ../build/CutForParts.exe
```

With matching Linux and Windows templates, build both unsigned desktop packages and the offline HTML with this command. Supply the matching Godot LICENSE.txt, COPYRIGHT.txt and AUTHORS.md in one directory. Omit the licenses argument for HTML only.

```sh
python3 scripts/package.py --desktop-licenses /path/to/godot-notices --out build/playtest
```

Each desktop archive contains the executable with embedded data, a play guide and license notices. Keep the Livery editor plugin enabled. It packs all 175 alternate enamel plates losslessly, along with 35 source SVGs for fallback. The project has no Steamworks integration, cloud saves or online services.

## Development and verification

**CutForParts/journal.json** supplies the next-action cards. **CutForParts/orders.json** describes the layouts, goals and story. **CutForParts/economy.json** contains contracts, designs, costs, benefits and relic values. **CutForParts/pit.json** sets fighter bonuses, move messages, rival patterns, difficulty and purses. The renderers share these files, fonts, graphics and audio. Update both implementations of any changed rule in **rig.gd** and **web/rig.js** for physics or **yard.gd** and **web/yard.js** for progression and shop rules. Fight rules live in **pit.gd** and **web/pit.js**. The garage uses **builds_view.gd**, **enamel.gd**, **web/builds.js** and **spares_view.gd** for builds, paint and pricing. The remaining presentation code lives in **main.gd**, **pit_view.gd**, **web/game.js**, **web/overdrive.js**, **web/garage.js** and **web/night.js**.

For the full isolated suite, use Python 3, Node.js, Godot 4.8 on PATH as `godot`, and the software canvas module. The game itself has no npm dependency.

```sh
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
sh scripts/verify.sh --full
```

For individual checks use these commands after creating the build directory.

```sh
python3 web/build.py
godot --headless --path CutForParts --import
node tests/parity.cjs
node tests/overdrive.cjs
node tests/battle.cjs
node tests/market.cjs
node tests/pit.cjs
node tests/garage.cjs
node tests/sever.cjs
node tests/trade.cjs
node tests/profiles.cjs
node tests/builds.cjs
node tests/yard_controls.cjs
node tests/tape.cjs
node tests/sponsors.cjs
node tests/transfer.cjs
node experiments/contracts/balance.cjs --check
node experiments/sponsors/balance.cjs --check
godot --headless --path CutForParts --script ../tests/native_game_test.gd
godot --headless --path CutForParts --export-pack "Windows Desktop" ../build/CutForParts.pck
```

The parity suite checks one winning route per job with starter equipment and compares the two simulations across 1,620 schedules. The Overdrive test compares a further 320 schedules including burst timing and prize accounting. It independently checks all 512 lane layouts with each of four initial bumper orientations, including a winning strategy with starter tools for each layout. Another 144 schedules compare bosses, duels and loadouts for a combined 2,084 cross-engine simulations. The market test covers payouts, discounts, saving and equipping prototypes. The fight suite compares 2,401 builds against nine opponents, plus 54 alternate move sequences. The garage suite earns every part in a single profile and plays through all nine bouts with exact purse checks. The Godot interface test uses a temporary profile. The routes in **tests/routes.json** and **tests/duels.json** use zero-based indices and 120 ticks per second. Reading them will spoil the puzzles.

For software-rendered layout and interface tests, install `@napi-rs/canvas` (tested with 0.1.100) in Node.js. Run `node tests/preview.cjs` to exercise both layouts and write screenshots to the tests directory. This harness simulates a browser environment. For the gameplay montage, run `bash tests/record.sh` with FFmpeg installed. It records the game at 30 fps, plays intervening jobs and bouts off-camera in one profile, and mixes the 32-second Scrap Circuit theme and sound effects against recorded events.

For real browser playthroughs install Playwright for Python and Node and use Chromium. After building the HTML, run `python3 tests/browser_playtest.py --contracts --shots build/playtest-shots`, `node tests/builds_ui.cjs --shots`, `node tests/film_ui.cjs --shots`, `node tests/belts_ui.cjs --shots` and `node tests/office_ui.cjs --shots`. With Godot 4.8 on PATH, run `node tests/exchange_ui.cjs` to play a single tournament across both clients. Use `--pack file.pck` for the exported game data or `--shots` with a graphical display. For native footage use `bash scripts/showcase.sh --check` to rehearse, `bash scripts/showcase.sh --stills build/stills` to render selected PNGs or `bash scripts/showcase.sh` to encode the game at 1080p30 with FFmpeg, NumPy and SciPy. The script needs a graphical display or Xvfb. See [test results](PLAYTEST_RESULTS.md) for the distinction between emulated and physical devices.

The optional [combat lab](COMBAT_LAB.md) compares untimed, hybrid and real-time response windows on a separate, save-free build.

## Last Freight verification and capture

After importing with Godot 4.8, use a new empty folder and an absolute path for these two earned sample saves. The first starts at the service track. The second has all seven crews home.

```sh
godot --headless --path CutForParts --script ../tests/last_shift.gd -- --sample-dir=/absolute/empty/folder
node tests/rail_sample.cjs Cut_for_Parts_Pit_Kings.html /absolute/empty/folder
node tests/rail_ui.cjs Cut_for_Parts_Pit_Kings.html --shots
node tests/terminus_ui.cjs Cut_for_Parts_Pit_Kings.html --shots
bash scripts/showcase.sh --last-freight --check
```

To record at 1080p30, replace `--check` with `output.mp4 --stills stills`. Provide a graphical display, or use Linux with xvfb-run. This edit includes the ending. The art and sound generators include `tests/reunion_art.cjs`, `tests/terminus_audio.py` and `tests/reunion_audio.py`.

## Credits

The foundry is original procedural artwork. Recreate it with `node tests/foundry_art.cjs build/foundry.png` using the pinned canvas version above. The worker, industrial street, modular robots, arena, garage, fighting machines, bosses, blueprints, portraits, gear, relics and town are original vector art. The generator scripts are **tests/robot_art.cjs**, **tests/heavy_art.cjs**, **tests/items.cjs**, **tests/viper_art.cjs**, **tests/worker.cjs**, **tests/lot.cjs**, **tests/boss_art.cjs**, **tests/owners.cjs**, **tests/night_art.cjs**, **tests/pit_art.cjs**, **tests/fighter_art.cjs**, **tests/belt_art.cjs** and **tests/village.cjs**. The original soundtrack and effects are synthesized with **tests/iron_music.py**, **tests/rush_music.py**, **tests/titans_music.py**, **tests/arena_music.py**, **tests/workbench_music.py**, **tests/synthesize_audio.py** and **tests/breaker_audio.py** using NumPy and SciPy. Barlow Condensed and DM Sans are distributed under the SIL Open Font License. The license files accompany the fonts in the art folder and are embedded in the HTML.
