# Cut for Parts · Pit Kings

**Win their best weapon. Make it yours. Beat their sponsor with it.**

The scrapyard is a workshop for building an underdog, and the pit is another place to find scrap. Keep the physical identity of a part through every handoff. A Viper claw on Ratchet should look and feel like the claw fitted in the garage.

## First session

The street offers two routes. A salvage job teaches how to cut and catch. A garage visit lets the player fit the free Viper head and Mammoth arms, then test them against Tin Lizzy. Scrapyard is free. Defeat costs a run, never a permanent part. A salvaged duplicate is a first repair job. Ratchet carries a different claw and gives the player a reason to choose a particular target.

Show the first instruction on the machine. During a new player's first motor drop, play its first 0.4 seconds at quarter speed and place a live magnet switch near the drop. Return to normal on a pulse or another cut. The 120 Hz physics, bins, payout and later jobs stay the same. A quota is provisional until the last cut settles. Report the price still needed or the cuts still to use.

## Design constraints

- Make choices readable in the machine. Keep the attached limb, its damage state and its eventual absence visible. Use labels as well as color, communicate a break without requiring sound or animation, and preserve the opponent's silhouette.
- Give body hits a speed advantage. Arm removal limits incoming damage, claw removal makes follow-up attacks stronger. A deliberate counter should preserve more resale value than brute force.
- Keep assembly safe. A won part permanently unlocks its model. Trade only a separately tracked spare. Lock the fighter until a cup ends. Restore health between bouts and commit the result before celebrating.
- Favor context over interruption. Teach the next useful decision on the screen where it matters. Keep story optional during repeats.
- Preserve the existing steel-blue plates, amber and cyan signals, condensed lettering, bold black contours and synthesized industrial score. Reserve full-screen emphasis for the moment something important changes.

## Technical direction

Godot owns the desktop presentation. The offline canvas edition is a second client for quick testing. Keep the 120 Hz rig, atomic pit turns and the yard ledger independent of animation. Balance lives in shared JSON. New rules need deterministic traces in both clients. Separate presentation modules at natural boundaries instead of replacing the existing renderer.

## Fight to fit

Aim can change before every exchange. Body ends a dangerous bout faster. Arm reduction changes the cost of the opponent's attack, while claw reduction changes the value of every later hit. The player decides whether to spend Overdrive on the joint and accept a worse item, or counter for longer and preserve condition. A silhouette, a durability number, a warning label and a sound all communicate the break. The first copy always belongs to the collection. Only duplicates go on the counter at Patch's shop.

The garage stores three independent identities alongside the current machine. Paint follows the fighter through the cage and stays off the opposing machine and the unpainted loot. A preset can never bypass a locked tournament or supply a part the current profile does not own. Names, artwork and previews should let viewers recognize a player's individual fighter in a short clip.

## Evaluation

The simplest repeatable route to victory remains too effective. Keep an accessible, untimed entry. Give experienced players a reason to inspect a rival's tells, bring a specific loadout and return for a better finish. The current trial uses three response windows. See COMBAT_LAB.md for the experiment and its limits. Preserve a no-stakes place to experiment before adding pressure.

## The practice ring and the replay

Let a player learn how to beat a particular rival and show off a hit without risking a trophy run. Preview the first attack and the opponent's actual stats. A free spar uses the current machine. The result gives immediate feedback for a common missed counter or a damaged part. Let the player retry immediately. Reserve loot and the automatic last-fight recording for a real win or loss.

Keep one rolling fight and one deliberate favorite. A knockout shortcut returns to the same result card. A full replay re-simulates tactical decisions, including missed moves and the state of every target. It must show the original fighter after a refit. It must be safe to scrub backward through a payout or to replay a pinned loss with a different tournament open.

## A reason to bring the starter

Mara wants intact arms and barely scratched fighters. Otis runs a seven-turn shift with no boss gear. Vera wants a finish that brings down the lights. Each owner backs one cup and offers a three-stamp belt. The player can inspect a locked belt, see how many qualifying parts are installed and retry a ruined cut immediately. Sponsor matches use the ordinary move rules. A stamp persists, a duplicate stays a duplicate, and the exhibition never changes the tournament ledger.

After a cup, its sponsor posts a bounty in the yard. Play a rival duel for the bonus on a new layout. Losing keeps the offer. This gives a champion a reason to work with the cutters again, without making another tournament mandatory for ordinary salvage.

## The yard journal

Offer one useful decision from the live profile. An unfinished cup takes priority. A missed claw is another opportunity to target Ratchet. The first job introduces a pulse and reminds the player to use the remaining cuts. A fitting lead opens a preview. The player must still choose what to install. Veterans keep direct access to each station.

A desktop demo and a browser playtest can share one career by explicit transfer. The comparison shows what the player is about to lose and defaults to keeping it. An import keeps device preferences, preserves one undo slot and carries forward finished results. The player can resume between fights without buying another copy of a part.

## Return to Sender

Patch hears a clock under a yard with no basement. The lift key has become a fighting claw. The first job reveals the signal, the claw needs a real win to charge it and the conveyor supplies the missing drive. This makes the same item a collectible, a weapon and a story prop. Players who found the claw through a different job keep that achievement. Patch reads progress in any order.

Porter 7 carries the names of seven missing crews. Gable Marr sold the machines for scrap but collected their wages. The depot reads the names at roll call and puts a crew on the repair bench. The pit broadcasts the evidence and offers a premium for a clean championship finish. The player picks which channel to keep live. Both routes unlock the same equipment mechanics. Switching channels between cups is deliberate and free.

### Family relay

On the first visit, show the pair the current build would activate before asking the player to turn anything on. A fitted pair lights the matching parts and shows how to trigger a benefit. A second pair cannot stack. Resolve ties by the first paired socket in head, motor, arm and claw order. Boss parts keep their stat advantage. The new choice is whether to use an ordinary pair to control the next exchange.

- Miner absorbs up to six when countering into a limb.
- Mammoth absorbs up to four on counters after breaking the arm.
- Atlas holds full charge after a break to block up to seven on a counter.
- Viper refunds one charge on the exchange immediately after breaking the claw, provided the player spends Overdrive. Break too early and there is no burst to refund.

Show the actual amount on the move and again at the moment of impact. Do not count blocked damage after a finishing hit. A trial or spar can run these rules without settling a tournament. Record which rule set the player chose and replay it independently of the current garage switch.

## Clocking In

The first conveyor gives the same cut two consequences. Breaking a claw in the pit can complete a build. Catching a claw on a shift can now supply one of two bins. Flip each gate before leaving. An arm is always plate stock. A motor always supplies a winding. Each winning physical catch routes exactly once. A full bin will divert a mixed catch. Lost volume stays visible in the delivery summary. The purchase receipt changes the garage selection, never the installed fighter.

The visible machine is the control. Click one side of the track to choose that destination or use the center switch. A paddle, material icon and words agree even with reduced motion or no audio. Fixed lines have labels and no focus stops. The last delivery is transient. Stock and decisions are saved independently of the machine animation.

The blueprint book includes every part. In the main view the suggested blueprint prioritizes affordable research, material shortage and then family completion. Players can select any other blueprint and see why it is locked. A price remains visible even if stock is short. The machine confirms each purchase with one stamped receipt. Cycling back through it never pays again.

Foreman Tin was left folded under a broken time clock. The three repairs rebuild his frame, eyes and access to the lift. His second repair lets players leave a standing order for scarce stock while they hunt. His decisions are reproducible. Moving a gate always restores manual control. No stock or wages accumulate while the game is closed.

### Questions for an observed playtest

- After their first cup, do players know how to earn and route a winding?
- Ask a player to finish the Viper family. Which part feels worth building instead of waiting for another drop?
- Can players tell when a full bin causes waste? Do they understand that setting an automatic priority changes future drops?
- When the next repair needs twenty of each resource, do players seek another fight, replay a job, or stop?

## An empty train

The first campaign payoff still belongs to the rebuilt town. The return train rolls past six working buildings. The tower spells SOS. Reduced motion keeps the beacon lit and describes the signal in text. The player can answer the call immediately, keep exploring or come back from the yard.

Roll Call is a collection of six people and their crews. A ticket shows the stranded captain, three jobs and a personal reason to get home. Each route crosses all three campaign pages. A successful trip changes that captain’s expression, lights a seal and reveals one payroll slip. The slip belongs to that crew and stays readable. Six voices, a station tune and the last whistle make it possible to hear which ticket is selected and when the last crew returns.

Only one crew is tracked. Switching preserves the other stops. The next objective follows the player into the job, relic receipt, yard and Journal. An abandoned job can lose a haul in progress. A confirmed landing stays banked. Six arrivals expose a seventh seal, a missing porter and the payroll fraud.

The first test for this chapter is whether a player leaves the board with a favorite crew. The second is whether they volunteer for a second rescue after reading a slip. Count voluntary returns and ask who the player thinks received the wages. Check that the clue is legible with no sound and no animation.

## Last Freight

The campaign asks what became of the crews. The service track asks who profited. Its two gates are actions the player already understands. Repairing Tin restores access to the track. Following the radio gives the family relay and the evidence against Marr. The switch for relay powers can stay off. The player may free the train before bringing all six captains home.

Each machine asks a different question.

| Rival | What matters | An answer you can see |
| --- | --- | --- |
| Turnstile | Where did the last hit land? | The plate moves there. Alternate targets. Later attempts start with the broken limb guarded, or the body if both limbs survived. |
| Boxcar | Which turn will the ram strike? | Use the countdown to break the arm, keep charge for impact or finish the fight first. |
| The Auditor | Is it safe to spend? | A counter at full charge opens the jammed coil. Take the claw early, or save the arm cut for the press. |

Each move card quotes the full damage after a hazard. The signal on the film belongs to the move on screen. Share the combat rules, animated parts and transport with standard fights. Keep the event roster, progression and film separate. Quitting an unfinished attempt discards only the attempt.

After all three wins and six completed trips, the player can bring the seventh car home. Nell and Porter meet on the platform. Their arms pivot into a shared mechanic’s greeting in the first bar of the music. Nell answers her old distress call with OK. The player can leave immediately and revisit the scene without receiving another payout. Reduced motion holds the finished pose. Both earlier radio choices are honored.
