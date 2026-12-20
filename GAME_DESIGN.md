# Cut for Parts · Pit Kings

**Win their best weapon. Make it yours. Beat their sponsor with it.**

The scrapyard is a workshop for building an underdog, and the pit is another place to find scrap. Keep the physical identity of a part through every handoff. A Viper claw on Ratchet should look and feel like the claw fitted in the garage.

## First session

The street offers two routes. A salvage job teaches how to cut and catch. A garage visit lets the player fit the free Viper head and Mammoth arms, then test them against Tin Lizzy. Scrapyard is free. Defeat costs a run, never a permanent part. A salvaged duplicate is a first repair job. Ratchet carries a different claw and gives the player a reason to choose a particular target.

## Design constraints

- Make choices readable in the machine. Keep the attached limb, its damage state and its eventual absence visible. Use labels as well as color, communicate a break without requiring sound or animation, and preserve the opponent's silhouette.
- Give body hits a speed advantage. Arm removal limits incoming damage, claw removal makes follow-up attacks stronger. A deliberate counter should preserve more resale value than brute force.
- Keep assembly safe. A won part permanently unlocks its model. Trade only a separately tracked spare. Lock the fighter until a cup ends. Restore health between bouts and commit the result before celebrating.
- Favor context over interruption. Teach the next useful decision on the screen where it matters. Keep story optional during repeats.
- Preserve the existing steel-blue plates, amber and cyan signals, condensed lettering, bold black contours and synthesized industrial score. Reserve full-screen emphasis for the moment something important changes.

## Technical direction

Godot owns the desktop presentation. The offline canvas edition is a second client for quick testing. Keep the 120 Hz rig, atomic pit turns and the yard ledger independent of animation. Balance lives in shared JSON. New rules need deterministic traces in both clients. Separate presentation modules at natural boundaries instead of replacing the existing renderer.
