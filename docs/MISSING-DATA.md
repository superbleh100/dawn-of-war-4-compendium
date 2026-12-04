# Missing data: what to record in game

This is the list of game data the site does not have yet. Bob records it in game. Claude reads the video and updates the data files (see `DATA-UPDATES.md`).

Last full sweep: 2026-12-04, patch 1.0.3. Sources allowed: in-game tooltips and official patch notes only. Stratagems are done: we have all the stratagem data we will get.

## How to read the unit tables

Each faction starts with one row for every unit.

| Word | Meaning |
|---|---|
| **MISSING** | We do not have it. Record it. |
| CHECK | We have a value, but it is not sure. Look at it again. |
| none (Power) | The tooltip showed a Requisition cost and no Power cost. |
| none shown (Invuln. save) | The unit card showed no invulnerable save. We think that means 0. Confirm once for each faction. |
| after research | The value was read after research. It can be higher than the base value. |
| Base stats | HP, models, Armour and armour penetration before any research, at veterancy level 0. |

The Notes column says when research or a building upgrade changes the cost or time. Read those values **before** that research.

## How to use this list

1. Pick one faction. Do one session for it.
2. Start a Skirmish as that faction. Do not research anything yet.
3. Hover every unit in the build menu (cost, time, upkeep). Select every unit you make (base stats, invulnerable save).
4. Then do the research and the other screens on the list.
5. Hover each item for 1 to 2 seconds so the tooltip is clear.

---

## Space Marines

| Unit | Requisition | Power | Time | Upkeep | Invuln. save | Base stats | Notes |
|---|---|---|---|---|---|---|---|
| Captain | 350 | 30 | 30 s | 28/min | none shown | have | Armour penetration: card shows 4, data has 7. Check. |
| Chief Librarian | 350 | 50 | 30 s | 36/min | none shown | have |  |
| Company Master | 450 | 50 | 40 s | 40/min | 15% | have |  |
| Chaplain | 550 | 40 | 40 s | 40/min | 20% | have |  |
| Intercessor Squad | 400 | none | 15 s | 32/min | none shown | have |  |
| Assault Intercessor Squad | 400 | none | 15 s | 32/min | none shown | have |  |
| Infiltrator Squad | 350 | none | 10 s | 24/min | none shown | have | 15 s when built at the Chapter Keep. Armour: base data has 3, the unit card at Veterancy 1 after all research shows 4. Check the base value. |
| Outrider Squad | 450 | 15 | 20 s | 36/min | none shown | have | Built at the Armoury. |
| Eliminator Squad | 450 | none | 20 s | 36/min | none shown | have |  |
| Invictor Tactical Warsuit | 470 | 40 | 20 s | 38/min | none shown | have |  |
| Bladeguard Veteran Squad | 500 | 20 | 25 s | 40/min | 50% | have |  |
| Eradicator Squad | 450 | 20 | 25 s | 36/min | none shown | have |  |
| Terminator Squad | 550 | 40 | 30 s | 44/min | 15% | have | Time read before Fury of the First Company (it halves Terminator build time). |
| Redemptor Dreadnought | 550 | 55 | 30 s | 50/min | 0 base (15% after Armoured Spearhead) | have |  |
| Gladiator Reaper | 600 | 65 | 30 s | 48/min | 0 base (15% after Armoured Spearhead) | have |  |
| Repulsor Executioner | 700 | 85 | 45 s | 80/min | 0 base (15% after Armoured Spearhead) | have |  |
| Drop Pod | **MISSING** | **MISSING** | **MISSING** | **MISSING** | none shown | 1000 HP, Armour 4 (Storm Bolter Drop Pod) | How you call it in, its cost and its weapon damage are MISSING. |
| Thunderhawk | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | The Drop Pod video shows it fly in, but no tooltip. Hover it or its button. |


Research that changes cost or time: only Fury of the First Company (Terminator build time -50%). Building upgrades unlock units but do not change their cost.

### Other gaps, by screen

**Build menu**
- [ ] Build time of every building except the Sanctum.
- [ ] Auspex Shrine: everything (cost, time, HP, Armour, what it does).
- [ ] Drop Pod and Thunderhawk: how you get them (unit, stratagem or building).

**Unit card**
- [ ] Default weapon names. We guessed them for Intercessor, Assault Intercessor, Infiltrator, Outrider, Eliminator, Bladeguard Veteran, Eradicator and Terminator. Hover the weapon to get the real name.
- [ ] Armour of Contempt: what the second number means (for example 400/600 on Bladeguard, 400/450 on Outriders, 400/750 on Assault Intercessors).

**Wargear menu**
- [ ] Redemptor Dreadnought: the Anti-Infantry Pattern shows 150 R, 25 P, 15 s in the every-research video. The data has 70 R, 15 s for swapping back. Check both.
- [ ] Captain: name of the third loadout (rifle and ability).

**Research tooltips**
- [ ] Research cost: Space Marine research tooltips show only a time, no Requisition or Power. Confirm research is free.
- [ ] Research we do not have. The Chapel Barracks shows 5 research items; the site has 1 (Take And Hold). The Sanctum shows 4; the site has 2. Hover every research at the Chapel Barracks and the Sanctum. (Strategium is done.)
- [ ] HP research we cannot explain yet: after all research, Eliminators, Infiltrators and Outriders have +10% HP, the Redemptor +15% more than Reinforced Bulwarks gives, and the Invictor +35%. One of the missing research items likely causes it.

**Veterancy (one short match)**
- [ ] Level 1 is done: +10% of base HP (Intercessor 1400 to 1540). Get one unit to level 2 and higher. Note its HP at each level and the highest level.
- [ ] Damage: Space Marines deal more damage at each level, but the damage tooltip does not change. Look for the amount in any tooltip.

---

## Necrons

All Necron costs are in Dominion. There is no Power.

| Unit | Dominion | Time | Upkeep | Invuln. save | Base stats | Notes |
|---|---|---|---|---|---|---|
| Chronomancer | 45 | 29.8 s | 4/min | 40% after research | **MISSING** (have after research) |  |
| Necron Warriors | 12 | 14.9 s | 1/min | none shown | have |  |
| Immortals | 20 | 14.9 s | 2/min | none shown | **MISSING** (have after research) |  |
| Deathmarks | **MISSING** | **MISSING** | **MISSING** | none shown | **MISSING** (have after research) | Which building makes it is a guess (Tomb Citadel). Check. |
| Lychguards | 50 | 24.8 s | 6/min | none shown | **MISSING** (have after research) |  |
| Triarch Stalker | **MISSING** | **MISSING** | **MISSING** | none shown | **MISSING** (have after research) | Which building makes it is a guess (Tomb Citadel). Check. |
| Monolith | 120 | 44.7 s | 12/min | none shown | **MISSING** (have after research) | Time **CHECK**: 44.7 s in one video, 42.9 s in the other. |
| C'tan Shard of the Void Dragon | 150 | 39.8 s | 15/min | none shown | **MISSING** (have after research) |  |
| Canoptek Scarabs | 6 | 9.9 s | 1/min | none shown | have | Foundry times were read before Accelerated Wakening (-25% time). |
| Canoptek Spyder | 25 | 24.8 s | 3/min | none shown | **MISSING** (have after research) | Upkeep **CHECK**: 1 per minute with one Spyder, 3 per minute later. It may rise with each Spyder. |
| Canoptek Wraiths | 55 | 29.8 s | 6/min | 40% after research | **MISSING** (have after research) | Foundry times were read before Accelerated Wakening (-25% time). |
| Canoptek Doomstalker | 110 | 39.8 s | 8/min | none shown | **MISSING** (have after research) | Foundry times were read before Accelerated Wakening (-25% time). |
| Skorpekh Destroyers | 40 | 39.8 s | 4/min | none shown | **MISSING** (have after research) | Crypt times were read before Oblivion's Call (-25% time). |
| Lokhust Heavy Destroyer | 60 | 39.8 s | 6/min | none shown | **MISSING** (have after research) | Crypt times were read before Oblivion's Call (-25% time). |
| Skorpekh Lord | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | Everything is MISSING: no video shows it. Also which building makes it, and its wargear. |


Research that changes time: Accelerated Wakening (-25% time, Canoptek Foundry units) and Oblivion's Call (-25% time, Destroyer Crypt units). All times above were read before both. Necron times have decimals (14.9 s, 29.8 s) even with no research. INFERENCE: the game always applies a small time change. Upgrading the Tomb Citadel (II, III, IV) unlocks units but does not change their cost.

### Other gaps, by screen

**Build menu**
- [ ] Cost of a second Tomb Citadel, and of the Tomb Pylon.
- [ ] Protocol Relay: everything (cost, time, HP, Armour, what it does).

**Wargear menu**
- [ ] C'tan Shard: the locked fourth slot. Hover it.
- [ ] Canoptek Spyder: the name of the second column. We guessed Swarm Fabrication.
- [ ] Triarch Stalker: does Switch Weapon Profile come with the Heat Ray?
- [ ] Undying Legions I and II: cost and time.

**Building card**
- [ ] HP and Armour: Convergence of Dominion, Sentry Pylon, Gauss Pylon.

**Research tooltips**
- [ ] The fourth research at the Tomb Citadel.

---

## Orks

| Unit | Requisition | Power | Time | Upkeep | Invuln. save | Base stats | Notes |
|---|---|---|---|---|---|---|---|
| Warboss | 400 | 30 | 30 s | 30/min | none shown | **MISSING** (have after research) | Time was read late in the match. It is a round number, so probably before Da Green Tide (-15% time). Check. Which building makes it is a guess. Check. |
| Gretchin | **MISSING** | **MISSING** | **MISSING** | **MISSING** | none shown | have | Read cost and time before Get Stuck In! and Da Green Tide. Which building makes it is a guess. Check. |
| Mekboy | 100 | 10 | 15 s | 14/min | none shown | **MISSING** (have after research) | Which building makes it is a guess. Check. |
| Shoota Boyz | 160 | none | 15 s | 28/min | none shown | have |  |
| Slugga Boyz | 160 | none | 15 s | 28/min | none shown | **MISSING** (have after research) |  |
| Stormboyz | 210 | 5 | 15 s | 30/min | none shown | have |  |
| Flash Gitz | 250 | 25 | 20 s | 36/min | none shown | **MISSING** (have after research) | Cost read before Extra Teef (-25% cost). Time read before Get Stuck In! (-35%). |
| Meganobz | **MISSING** | **MISSING** | **MISSING** | **MISSING** | none shown | **MISSING** (have after research) | Read cost **before** Extra Teef (-25% cost) and time before Get Stuck In! (-35% time). Which building makes it is a guess. Check. |
| Bomb Squig Horde | 50 | 25 | 15 s | 20/min | none shown | **MISSING** (have after research) | Cost read before Beast Snagga Teef (-25% cost). |
| Beast Snagga Boyz | 150 | 15 | 15 s | 28/min | none shown | have | Cost read before Beast Snagga Teef (-25% cost). |
| Squighog Boyz | **MISSING** | **MISSING** | **MISSING** | **MISSING** | none shown | **MISSING** (have after research) | Read cost **before** Beast Snagga Teef (-25% cost). Which building makes it is a guess. Check. |
| Wurrboy | 200 | 30 | 25 s | 30/min | none shown | **MISSING** (have after research) | Cost read before Beast Snagga Teef (-25% cost). |
| Deffkoptas | **MISSING** | **MISSING** | **MISSING** | **MISSING** | none shown | **MISSING** (have after research) | Which building makes it is a guess (Scrap 'Eap). |
| Deff Dread | **MISSING** | **MISSING** | **MISSING** | **MISSING** | none shown | **MISSING** (have after research) | Which building makes it is a guess (Scrap 'Eap). |
| Gunwagon | 500 | 50 | 25 s | 60/min | none shown | **MISSING** (have after research) | Time was read late in the match. It is a round number, so probably before Da Green Tide (-15% time). Check. Which building makes it is a guess. Check. |
| Gorkanaut | 1000 | 120 | **MISSING** | **MISSING** | none shown | **MISSING** (have after research) | Cost read early. Which building makes it is a guess (Mekboy Workshop). |
| Nob | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | Everything is MISSING: no video shows it. Also which building makes it, and its wargear. |
| Beastboss | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | Everything is MISSING: no video shows it. Also which building makes it, and its wargear. |
| Beastboss on Squigosaur | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | Everything is MISSING: no video shows it. Also which building makes it, and its wargear. |
| Buzzsnap | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | Everything is MISSING: no video shows it. Also which building makes it, and its wargear. |


Research that changes cost or time:

| Research | Effect | Units |
|---|---|---|
| Extra Teef | -25% cost | Flash Gitz, Meganobz |
| Beast Snagga Teef | -25% cost | All Beast Snagga Hut units |
| Get Stuck In! | -35% time | All Boyz Fort units |
| Da Green Tide | -15% time | All units |
| Loadsa Scrap! | -20% cost | All buildings except the Gorkanaut |

Read costs and times before these. The early values we have were read before any research. Invulnerable save: no Ork unit card showed one.

### Other gaps, by screen

**Build menu**
- [ ] Listenin' Shack: everything (cost, time, HP, Armour, what it does).
- [ ] Power cost (if any): Boyz Fort, Waaagh! Banner, Cuvva.

**Wargear menu**
- [ ] Mobbin' Up I and II: cost and time.
- [ ] Beast Snagga Boyz: the two gun columns. We think both are Thump Gun.

**Building card**
- [ ] HP and Armour: Mega Bossbunka, Scrap 'Eap, Mekboy Workshop, Waaagh! Banner, Cuvva, Mek Gun, Bomb Squig Pen.

**Research tooltips**
- [ ] Research at the Scrap 'Eap.
- [ ] Which building has these. We guessed the Mekboy Workshop, but one note says the Mega Bossbunka: Loadsa Scrap!, Extra Gubbinz, 'Ard Case, Dakka Storm, Da Green Tide.

---

## Adeptus Mechanicus

Record this faction in a **fresh match**, at Network Strength 0.

| Unit | Requisition | Power | Time | Upkeep | Invuln. save | Base stats | Notes |
|---|---|---|---|---|---|---|---|
| Skitarii Marshal | 370 | 30 | 30 s | 30/min | 20% after research | **MISSING** (have after research) | Cost read at Network Strength 0 (full cost). |
| Cybernetica Datasmith | 90 | none | 10 s | 7/min | 15% | have | Cost read at Network Strength 0 (full cost). |
| Skitarii Rangers | 55 | none | 10 s | 15/min | 15% after research | **MISSING** (have after research) | Cost **discounted**: read at Network Strength IX. Full cost MISSING. |
| Skitarii Vanguards | 55 | none | 10 s | 15/min | 15% after research | **MISSING** (have after research) | Cost **discounted**: read at Network Strength IX. Full cost MISSING. |
| Sicarian Ruststalkers | **MISSING** | **MISSING** | **MISSING** | **MISSING** | 5% after research | **MISSING** (have after research) | Which building makes it is a guess. Check. |
| Ironstrider Ballistarius | **MISSING** | **MISSING** | **MISSING** | **MISSING** | 15% after research | **MISSING** (have after research) | Which building makes it is a guess. Check. |
| Corpuscarii Electro-priests | 138 | 11 | 25 s | 21/min | 15% after research | **MISSING** (have after research) | Cost **probably discounted** (INFERENCE: odd numbers, read late at high Network Strength). Full cost MISSING. |
| Kastelan Robot Maniple | **MISSING** | **MISSING** | **MISSING** | **MISSING** | 15% after research | **MISSING** (have after research) | Which building makes it is a guess. Check. |
| Kataphron Breachers | **MISSING** | **MISSING** | **MISSING** | **MISSING** | 10% after research | **MISSING** (have after research) | Which building makes it is a guess. Check. |
| Kataphron Destroyers | **MISSING** | **MISSING** | **MISSING** | **MISSING** | 10% after research | **MISSING** (have after research) | Which building makes it is a guess. Check. |
| Onager Dunecrawler | 440 | 48 | 40 s | 38/min | 20% after research | **MISSING** (have after research) | Cost **discounted**: read at Network Strength VIII. Full cost MISSING. |
| Skorpius Disintegrator | 496 | 88 | 40 s | 53/min | none shown | **MISSING** (have after research) | Cost **discounted**: read at Network Strength VIII. Full cost MISSING. Invulnerable save MISSING. |
| Knight Castellan | **MISSING** | **MISSING** | **MISSING** | **MISSING** | 15% after research | **MISSING** (have after research) | Comes from the Drop Keep or the Cog-Bound Alliance stratagem. |
| Technoarcheologist | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | **MISSING** | Everything is MISSING: no video shows it. Also which building makes it, and its wargear. |


What changes cost or upkeep:

| Cause | Effect |
|---|---|
| Network Strength of the building | Lower unit cost. About -10% at II, about -35% at VII. Read costs at Network Strength 0. |
| Autosermon of Deployment (research) | -20% Requisition upkeep for all units. Read upkeep before it. We do not know if it was done when the late upkeep values were read. |
| Optimised Fabrication (research) | Lower cost of Cogitator Relay (-50%) and fortifications (-25%). |

Time: Skitarii Rangers showed 10 s at Network Strength VIII and IX. INFERENCE: Network Strength does not change time.

### Other gaps, by screen

**Build menu**
- [ ] Sensorium: everything (cost, time, HP, Armour, what it does).
- [ ] Thermic Plasma Regulator: a research tooltip names it. Is it a building?
- [ ] Power cost (if any): Dominus Forgeshrine, War Cohort Altar, Cogitator Relay.

**Unit card**
- [ ] Skitarii Ranger Alpha, Skitarii Vanguard Alpha, Sicarian Ruststalker Princeps: are these the squad leaders, or separate units?

**Wargear menu**
- [ ] Force Augmentation I and II: cost and time.
- [ ] Kastelan Robot Maniple: cost and time of Protector Protocol.

**Building card**
- [ ] HP and Armour: Cogitator Relay, Emanatus Field Generator, Void Shield Generator.

**Research tooltips**
- [ ] Electromartyrs, Sanctified Electromartyrs, Greater Maniple Expansion, Battle Servitor Production.

---

## All factions

Do these during each faction session. The site has none of them yet.

- [ ] Speed of each unit (the site shows "coming soon").
- [ ] Weapon range of each unit.
- [ ] Sight range of each unit.
- [ ] Ability cooldown, energy cost and range. No tooltip has shown these yet. Check if a longer hover or a key (for example Alt) shows more.
- [ ] Veterancy: for each unit, the stats at each veterancy level (HP, Armour, damage, and anything else that changes). Select the unit at level 0, then again at each new level. Note how many levels there are and what XP each needs.
- [ ] Veterancy and research: keep veterancy and research apart. A unit at level 1 after research shows both changes at once. Space Marines: the every-research video shows all units at level 1.
- [ ] Upkeep change: does upkeep go up when you have more of the same unit? (Seen on the Canoptek Spyder.)
- [ ] Waaagh!: how much a Waaagh! Banner gives. (Orks gain Waaagh! by fighting and from Waaagh! Banners.)
- [ ] Dominion: how much the Dominion building gives. (Necrons gain Dominion from that one building.)

---

## Game modes and maps (menu session)

**Campaign screen**
- [ ] Mission list, story text and difficulty levels.

**Skirmish settings**
- [ ] Combat settings. The names were cut off on screen. Make the window wider or scroll.
- [ ] Default value of each setting.

**Match types**
- [ ] Rules text for Domination, Maelstrom and Defence.

**Last Stand**
Everything about Last Stand is missing except the menu screens. Record a full run.
- [ ] Gear items in each slot, for each of the 5 Commanders.
- [ ] XP needed for each level, and what each level unlocks.
- [ ] Waves: what comes, and when.
- [ ] Deployment Points, Medicae Supplies, wave multiplier, doppelgangers, Convergences of Dominion, and how an incapacitated Commander comes back.

**Multiplayer**
- [ ] Ranked rules.
- [ ] Map pool for 1v1, 2v2, 3v3 and Free For All.

**Maps (Skirmish map preview)**
- [ ] Manufactorum: the map is not in the map list we recorded.
- [ ] Cold Haven and Glacier's Ridge: a clearer preview. The lower building parts are missing from our drawings.

---

## Have it, but not on the site yet

These need no recording. Claude adds them from notes already taken.

- Captain stratagems (Battle Honours, Orbital Bombardment, Thunderhawk Cluster Bombs). The Glossary still says "coming soon" (notes: `space-marines/notes-addendum.md`).
- Chaplain, Chief Librarian and Company Master stratagems (same notes).
