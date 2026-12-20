# Economy and balance

The garage rewards a deliberate break. Your first copy gives you a permanent build option. Later copies can fund the next shift. All dollar values are in-game scrap credits.

## What a victory pays

- A won bout can yield one actual arm or claw from the opposing build. Body-only wins, unbroken joints and losses yield no fighting parts. The third win also pays the cup purse.
- Patch restores a first copy for free. The receipt shows its condition at recovery. The rack holds a fully usable part, including the matching pair. It cannot be sold. Fit it once the tournament ends.
- A duplicate goes into the 24-place spares bin at its recovered condition. Sell it immediately for working cash or pay for a repair before selling. The bin holds up to eight full tournaments of spares. At capacity a duplicate stays behind with no automatic sale or replacement. A new rack unlock still goes through.
- Each successful bout banks its own salvage. A later loss or withdrawal ends the cup without clawing back earlier recoveries. A cup locks fitting, repairs and sales. A pending campaign relic also blocks those transactions.
- Catching parts in a salvage shift still pays the original haul and unlocks new rack entries. It never pays a second time by sending the same catch to the spares bin.

## Quotes

Rarity follows the installed family. The player can choose a target before committing a move. No hidden roll determines whether the part is rare.

| Tier | Families | Buyer | Repaired arm | Repaired claw |
| --- | --- | --- | ---: | ---: |
| Common | Miner, Mammoth | Mara Voss | $80 | $65 |
| Rare | Atlas, Viper | Otis Pike | $150 | $120 |
| Legendary | Crownjaw, Stormbell, Kilnheart | Vera Knox | $270 | $230 |

A clean counter sequence preserves 90% condition. A damaging trade costs 20 points and Overdrive costs 40 when it hits the joint. Condition bottoms out at 20%. Wear affects the targeted joint alone.

Buyers pay wholesale for damaged parts and retail for a repaired, tested part. The two prices and repair fee come from the same quote. Let `c` be condition from 1 through 100 and `R` be the repaired price.

```text
as-is price = floor(R × (2500 + 55 × c) / 10000) for c < 100
as-is price = R for c = 100
repair fee  = ceil((R − as-is price) × 60 / 100)
net revenue after repair and sale = R − repair fee
```

The 25% scrap floor makes even a rough break valuable. The 80% wholesale ceiling gives the repair bench a purpose on clean cuts. A repair captures at most 40% of the gap as additional profit. It requires cash upfront and can happen only once per spare. A cleaner break always earns at least as much after costs as a dirtier one.

| Example | Condition | Sell now | Repair fee | Sell repaired | Net after fee | Additional profit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Tin Lizzy's Miner arm | 50% | $42 | $23 | $80 | $57 | $15 |
| Tin Lizzy's Miner arm | 90% | $59 | $13 | $80 | $67 | $8 |
| Ratchet's Viper claw | 90% | $89 | $19 | $120 | $101 | $12 |
| Black Tide's Kilnheart arm | 90% | $201 | $42 | $270 | $228 | $27 |

The original test schedule paid $74 for a clean Miner arm and charged $4 to repair it, yielding just $2 extra after sale. The wholesale ceiling raises that benefit to $8 while keeping the restored price of $80.

## Tournament pacing

These are deterministic simulations of individual cup runs with the target families already unlocked. They measure turns and payouts. They do not measure play time or human difficulty. Each run counters every attack and spends a full charge as soon as the selected joint is broken. The body comparison spends a full charge at the first opportunity.

| Cup | Build | Three targets | Body turns | Targeted turns | Purse | Sell all damaged | Net if repaired |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| Scrapyard | Miner | Arm, claw, arm | 17 | 19 | $1,200 | $207 | $235 |
| High Voltage | Miner | Arm, arm, arm | 24 | 29 | $2,500 | $333 | $378 |
| Main Event | Crownjaw head, Kilnheart elsewhere | Claw, arm, arm | 18 | 20 | $5,000 | $573 | $650 |

The last two columns are extra income beyond the purse. A new starter taking the Scrapyard route gets two tradable arms and the Viper claw unlock. With clean breaks the arms sell for $118 total, or $134 after refurbishment costs. The purse alone funds the $750 conveyor and $350 magnet with $100 left over.

## Other income and spending

- Salvage only pays on a successful shift. Campaign relics can repair the town or be sold for $140–$500. Overdrive can increase salvage rates through a win streak and three yard expansions. Boss and rival bounties range from $250 to $850 before bonuses.
- The six workshop upgrades cost $7,050 in total. The three expansions cost $7,700. All six prototypes cost $4,960 at list prices, or $3,720 if every purchase takes the rotating discount. Unlocks still require the matching contract wins.
- Total one-time cash demand is $19,710 at list prices. Four Main Event purses could cover it. This is a late-game pacing risk. Before raising costs, test optional manufacturing or cosmetic projects that let veteran players spend surplus credits on a visible goal. Track how often players withdraw early to sell and how often they use the bench once rich.

## Night Market in 0.9

A first contract win pays the posted bounty and the full haul. A rematch without a posting pays the haul and any prototype premium. The three rival layouts rotate on a win. A loss preserves the offer and layout. Each cup win posts one repeat bounty for its owner. Scrapyard posts $250 for Mara, High Voltage $450 for Otis and Main Event $750 for Vera. Another win before collection keeps one offer. First wins leave that offer intact. Every fourth regular Overdrive completion can still post a double boss bounty.

Championships award nine cosmetic stamps in three sets. They never fund a purchase, recover a part, advance a cup, refresh a bounty or replace a film. A trial can be retried for free.

The [solved-route comparison](experiments/contracts/README.md) models roughly $5,341 per minute from unsponsored rematches with starter tools, down from $10,683 with unlimited bounties. Campaign replays pay about $5,508 in the same model and starter Overdrive pays $5,957. These estimates exclude time spent learning a route. One pass through the 18 campaign jobs, six first contracts and two opening cups produces $20,825. With the initial $100 discount the one-time purchases total $19,610, leaving $1,215. A fully equipped Overdrive route still pays much faster than ordinary play.

## Integrity and verification

The shared tuning data lives in [economy.json](CutForParts/economy.json) and [pit.json](CutForParts/pit.json). Both game engines use the same rule order.

- Only an unsettled result matching the active cup, bout and fitted build can pay. A shift also carries its own settlement flag, reset on a new attempt. This rejects a stale shift even after another rig pays or the profile is restored.
- Players can abandon an unfinished shift while another cut, automatic chain or moving part can still affect the board. Once the last part lands and no cuts remain possible, the game records both wins and losses immediately. The 0.84-second pause before the call is for presentation. A pending campaign relic stays available after a restart. The Overdrive seed and streak already reflect the result. This requires working local storage.
- Spare IDs persist after an empty bin. A transaction refers to a specific item, so repeated clicks cannot consume the next item in the list. Receipts are transient. Profiles store the spare copies and serial counter. Older saves start with an empty bin and keep tournament progress.
- Restore bounds the inventory, rejects duplicate IDs and invalid items, checks permanent ownership and recomputes rarity. This protects normal play and malformed data. Offline saves remain editable by their owner.

Run `node tests/trade.cjs` to compare complete snapshots across the browser and Godot. It covers 350 transaction steps and all 1,400 combinations of slot, family and condition, including price monotonicity, one-time repair and sale. Run `node tests/trade.cjs --web` for just the browser logic.

## Moving progress

A transfer takes one complete snapshot. There is no union of inventories, purses, stamps or receipts. An already claimed result stays settled, and a pending relic retains its one install or sale decision. Rolling back an offline save can restore older progress. A checksum detects accidental file damage. It cannot prevent a player from editing their own offline files.

## The two lower rail channels

The switch is free between tournaments. It cannot change the winning cut after the fact. Both channels use the same first-copy and full-bin rules. Neither applies to practice, sponsor challenges or replays.

| Channel | When applied | Example |
| --- | --- | --- |
| Depot Line | Add 20 condition to a newly stored spare, capped at 100. Leave the recorded break unchanged. | A 90% Viper claw enters the bin at 100%. It can sell for $120, with no repair fee. |
| Pit Radio | Win the cup final and remove one limb at 90% or better. Pay an additional tenth of the base purse, rounded down. | A clean Scrapyard final pays $1,320. High Voltage pays $2,750. Main Event pays $5,500. |

The depot gives value across several ordinary wins. The broadcast rewards a demanding final, even when the bin is full. Neither channel changes the size or number of Night Market bounties. Track whether high-tier play makes the broadcast automatic. A missed cut should leave a reason to return to the depot.

The [paired equipment study](experiments/traits/README.md) evaluated every four-slot fit. With planned play, ordinary Main Event clears increased from 28 to 87 of 256. That improves the value of early parts but leaves Viper motors covered by a boss alternative. These solver outcomes describe possible finishes, not the odds that a new player succeeds.

## Sorting and fabrication in 0.12

The $750 conveyor opens two bins of 12. The $2,200 smelter increases each to 18 and enables defeated boss designs. The $4,750 airship increases each to 24. These are the same three purchases that improve Overdrive pay.

| Blueprint | Plates | Windings | Price | Requirement |
| --- | ---: | ---: | ---: | --- |
| Head | 3 | 6 | $150 | Two known parts of this family |
| Motor | 2 | 7 | $150 | Same |
| Arm | 7 | 2 | $150 | Same |
| Claw | 6 | 3 | $150 | Same |
| Boss part | Twice its slot | Twice its slot | $300 | Win that hunt and own the smelter |
| Tin's frame | 10 | 4 | $400 | Conveyor |
| Switchgear | 6 | 14 | $1,200 | Smelter and frame |
| Airlift | 20 | 20 | $3,200 | Airship and switchgear |

Only the six physical shapes can be credited. Arms and motors reserve fixed stock first. Heads and claws take the chosen path or divert into free space. In automatic mode prioritize the highest unfilled fraction, then the greater shortage, then the emptier bin. The last manual settings break exact ties. Completed orders revert to balancing. Bonus catch IDs never create another drop. All purchases require a fresh quote with no live tournament or pending relic. A fabricated unlock cannot enter the resale loop. Stock overflow never charges the player.

Use `node tests/foreman_study.cjs --check` to reproduce the pace study from repository root. The starter salvage route took 11 return jobs to finish Airlift after the 18-job campaign, or 10 with Tin. Adding one laser and a rescue sorter lowered those to five and four. The mixed optimizer had enough for Airlift by attempt 17 with either mode. Tin halved manual adjustments there. The modeled mean for an Overdrive target of a missing Stormbell motor fell from 11.22 to 6.97 attempts across 32 starter seeds. These are strategy comparisons on scripted inputs. Difficulty, boredom and perceived fairness still need human sessions.

## Roll Call in 0.13

Crew trips are sequences of regular replays. A job that matches the next stop records its win before the relic choice. One normal haul and one relic settlement are the entire cash award. A sale counts once. No crew bonus, double delivery or cash payment follows a slip, a signal or a return. A lost job keeps all previous stops.

The [six-route study](experiments/manifests/README.md) uses the same 18 wins with several gear sets. Stock gear and the recorded inputs give $1,960–2,120 per crew, $12,320 total and 53 caught components before bin limits. Two lasers and a sorter give $15,490 and 80 catches. Choosing a better cut order can still improve a haul. Starting at the original $10,640 departure, every stock replay and sale leaves $22,960 in the test career. The surplus after the last repair needs a purpose. Test elective crew work and refurbishment against simply repeating a high-paying pit fight.

## Last Freight and the end of a shift

Access requires the third repair and the family relay. The fights cost nothing and pay no money, parts, stock or duplicate prizes. A loss keeps the private recording and Turnstile’s memory. A win can move the three-step progress counter forward once. Rescuing the last crew does not add a seventh paid manifest.

| Checkpoint on the reproducible route | Cash | Plates | Windings |
| --- | ---: | ---: | ---: |
| Tin repaired | $7,085 | 4 | 0 |
| Second Scrapyard Cup complete | $8,285 | 4 | 0 |
| All three service-track KOs | $8,285 | 4 | 0 |
| All six three-stop trips complete | $20,605 | 24 | 24 |

The last $12,320 comes from the ordinary catches and relic sales. This route earns every reward legally. It ends with both bins full and few useful purchases left. The next test should let players spend surplus spares, labor and machine capacity on their own goals. Charging an entry fee at the final car would simply punish players who reached it with lean builds.

Rapid confirmation after selecting a blueprint or Tin’s priority used to spend up to a full recipe. The UI now holds off the next confirmation for 400 ms. The recipe and affordability checks still run when the player chooses to spend.
