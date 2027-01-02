// Newest first. Run node js/ui/releases.js > CHANGELOG.md after adding a release.
// Embedded so the archive also works when index.html is opened offline.
const releaseNotes = `
## 2.10 — Engine & Frame-Rate Overhaul

- Faster startup and map loading — Deferred heavy audio samples and Westbridge airport assets until after startup, tiled city/airport surface patterns, and replaced quadratic nav-graph linking with spatial buckets for much quicker raids across all three maps.
- Smoother horde AI & pathfinding — Upgraded infected navigation to search nearest nodes cheapest-first, deduplicate bidirectional link traces, avoid allocation churn in crowded hordes, and prevent wedged infected from stalling frame times.
- Upgraded rendering & lighting pipeline — Cached room spill lighting, street pools, walker/leaper gait sprites, airport conveyor luggage, gridmetal stairs, light fixtures, and exit signs, while skipping proven-empty sight samples.
- Safehouse computer & hotfixes — Fixed Safehouse Dispatch map selection when airport assets load on demand and added repeatable frame-time benchmarking.

## 2.9 — Dynamic Maps 2.0

- Watch for overturned freight trucks on Blackwater streets and Route 9. Crashes, cargo spills, work crews’ equipment and checkpoints change the lanes you can take.
- Westbridge now rearranges baggage trolleys, loose suitcases and seat rows around the terminal. Check the luggage for supplies.
- Sunburn and Westbridge vary your starting position within the same arrival area. Extraction points and landmarks stay put.
- Some ordinary doors start damaged or broken. On Blackwater and Sunburn, look for cracked glass, open vault routes and partly boarded windows.

## 2.8 — Inventory & Field Handling

- Item rotation & manual placement — Press R while dragging to rotate gear across raid backpacks and Depot storage, placing items onto any open cells.
- Quick transfers — Double-click equipped gear, packed items or ground loot during raids to transfer between your loadout, backpack and floor.
- Weapon unloading — Strip loaded rounds and reserves from unwanted weapons before scrapping or leaving them behind.
- Ground inventory — View and manage nearby dropped items right from your backpack menu while keeping physical world pickup unchanged.
- Drag comparison & backpack swapping — Dragging gear over an occupied slot previews green and red stat differences. Equipping a new backpack transfers compatible contents automatically.
- Favorites & inventory foley — Star (★) valuable equipment to guard against accidental selling or scrapping, backed by distinct sounds for metal, fabric, glass, ammunition and medical gear.

## 2.7 — Sunburn Freight Yard & Field Gear

- Explore the weigh station, trading post and scrapyard. Vault the diner counter or motel windows, find the Room 03 key, flood the apron or lure infected with the payphone.
- F equips empty slots and packs spare gear automatically. Shift + F always packs. Rolled packs take two cells. Carry melee weapons home and scrap guns for more metal at higher rarities.
- Locked facilities stay behind closed doors. The Quartermaster and Companions have separate entrances. Choose new hairstyles, beards, jackets and pants in the bathroom.
- Infected take longer to stand before attacking. Sleepers, military convoys, crash sites and supply drops are rarer.
- Veil XL now needs one smoke grenade and Shard needs one grenade in addition to their materials.
- Export shorter save codes. Older codes still load.

## 2.6 — Sunburn Interiors & Exploration

- The motel has furnished rooms, searchable medicine cabinets and luggage that changes rooms between raids. Look for tools in the garage and cash at reception.
- New players get a three-step briefing, three P1911s, one AK-47, two grenades and two smoke grenades in storage. The Quartermaster sells replacement P1911s.
- Finish one raid for the Workshop, two for the Infirmary and three for the Quartermaster and Companion room. Each unlock includes a short introduction.
- New saves begin in Blackwater. Extract three times to open Sunburn and six times for Westbridge. Existing saves keep access. Settings now offers a full reset with confirmation.
- Named weapons have a red Special tier above Legendary. Their drop chances are down 75%, including a base 5% roll in sealed cases.
- Inventory filters pack matching items at the top while preserving the All layout.
- Both weapon slots can stay empty on deployment. Returning a gun to a full rack preserves its fitting and purchase history. Purchases still require rack space.

## 2.5 — Desert Atmosphere

- Sunburn extends west with seven motel rooms around a parking court, reception, laundry and service rooms.
- Route 9 gets drifting dust, passing clouds, heat shimmer, tumbleweeds, circling shadows and desert wind that softens indoors.
- Rebuilt the freight truck, pipe hauler and diesel tanks. Pumps and tanks take repeated bullet hits before leaking. Spilled fuel burns with animated flames, smoke and embers.

## 2.4 — Sunburn Interactive

- Play the jukebox for 30 seconds or sound the flatbed horn to pull infected away from your route.
- Lower the lift on infected, ignite leaking stove gas or set off a chain reaction at the pumps.
- Restore power for medical supplies and find the master key to Motel 03.
- Six local infected outfits and new details around the diner and motel. Stalkers no longer spawn on Sunburn.

## 2.3.1 — Sunburn Environmental Overhaul

- Route 9 — Worn road markings, tyre tracks, desert scrub, detailed pumps, garage tools, motel rooms and chrome-trimmed diner booths.
- Indoor light — Flashlights work in daylight interiors. Open doors admit daylight, and shadows retain detail in the diner and garage.

## 2.3 — Sunburn Gas & Diner

- Route 9 — A third raid at high noon. Explore the diner, motel and garage with difficulty and loot value both rated 2/5.
- Interactions — Raise the garage lift, restore corridor lighting or ignite spilled fuel.
- Exits — Take the quiet Back Alley pickup from wave 3 for half payout or hold the Route 9 barricade from wave 6 for full payout.

## 2.2.1 — Dispatch & Rewards

- Van computer — Open Contracts, Daily or Weekly beside Maps. The former radio room is now open armory space. Retired radio upgrades return their coins, salvage and materials on safehouse entry.
- Extraction — Regular raid coin payouts are halved. Valuable sales and mission and rescue rewards retain their base values.
- Completed missions — Finished contracts, daily tasks and weekly operations rise to the top with green checkmarks and a gold Claim button. Tab badges count unclaimed rewards.
- Claim all — Collect every pending reward across all boards at once, including previous days. Coins fly into your wallet and the receipt lists XP and new blueprints.

## 2.2 — Safehouse Evolution

- Living quarters — Arrange a free curio cabinet and legendary weapon mount. Display up to six valuables safely outside market stock and return them at their original extraction rates.
- Furnishings — Build a coffee station for extra stamina regeneration and a cleaning bench for lower recoil. Use each before departure for five minutes of benefits. A placed kennel cushion halves Scout’s recovery time.
- Interiors — Choose floorboards and trim, cycle reading lights, check the dispatch TV and play After Hours on either record console. Watch the reef tank come alive.
- Records — Review medals, raid highlights, six recent extraction photos and a memorial for your last twelve losses.

## 2.1 — Dynamic Events 2.0

- Blackwater and Westbridge — Downed helicopters, abandoned convoys and emergency radio calls now appear in random order alongside existing events. Follow the colored markers or check the map.
- Crash sites — Search the flight case for a valuable and a control chip. The impact draws infected before you arrive.
- Military convoys — Recover a rare firearm, ammunition and a servo motor between the vehicles. Opening either type of case makes noise and drops the contents on the ground.
- Vehicle art — Rebuilt the military cargo truck, Humvee and patrol truck with folded canvas, equipment racks, weathered bodywork and split windshields.
- Emergency broadcasts — Answer the field radio within 150 seconds to open a one-minute helicopter pickup. Hold the zone for 14 seconds for full extraction value. The signal attracts infected.
- Raid reports — Recovering a flight case, searching a convoy and answering a relay earn separate score entries. Added recorded vehicle and impact sounds, hazard lights, smoke and animated radio displays.

## 2.0 — Companion 2.0

- Kennel bay — Scout, Kite and Axle now have four bond ranks. Earn 10 points per successful extraction and another two for petting Scout once between raids.
- Scout — A slimmer cream muzzle, tan coat, curled tail and red scarf carry through from his portrait to his raid sprite. Unlock teal and gold scarves, a field harness and saddlebags.
- At home — Visit Scout at his bed. He wags his tail, stretches, scratches, naps and follows you around the safehouse after a pet.
- Orders — Tell Scout to search, follow, stay, guard or return. Recorded barks warn of danger. Guard can knock down an attacker, and a trained Scout can restore 20 HP once per raid.
- Training — Kite gains damage, range and faster fire. Axle repairs more per tick and works faster. After a failed raid, companions recover at home for two minutes or return sooner with care.

## 1.9 — Siege & Infected 2.0

- Siege — Reinforce destructible barricades in stages and move cabinets to block entrances on both maps. Doors and barricades need five seconds without damage before repairs can begin.
- Lunge adjustment — Ordinary infected now start closer and travel at most 48 units. The warning, Jumper leap and Wrecker charge are unchanged.
- Breaches — Infected can grab, lunge and build pressure in crowds. Watch for infected that appear dead, feed on bodies or move differently from the rest.
- Zombie destruction — Wounds, stumbles, missing limbs and falls now respond to nearby cover. Injured infected can keep crawling after a fall.
- Last moments — The player falls into the scene. Nearby infected close in and feed as the death screen fades up. Close crowds overlap less, and indoor raids spend less time processing distant activity.

## 1.8 — Weapon mastery & wave progression

- Service records — Track kills, headshots, personal bests and weapon-specific challenges across both maps. Earn five ranks from Issued to Master, with finishes and engravings shown on workbench-style weapon art.
- Wave rewards — Waves 5, 15 and 25 grant trait choices. Waves 10 and 20 bring special caches. Milestone badges mark each achievement.
- Permanent rewards — Unlock the rescue jacket at wave 30, the AWM blueprint at 40 and the Sentinel trophy at 50.
- HUD — Kill chains show a number starting at five kills. Removed the skull and timer. Long extraction reports scroll while the exit controls stay visible.

## 1.7 — Loot, rewards & combat feedback

- Discoveries — Improved the reveal when searching furniture, the way loot lands and the feedback when you pick it up or move it in your inventory.
- Valuables — Every type gets a faint floor glow in its rarity color. Crafting materials keep their ordinary ground sprites without a glow or special reveal.
- Cashing out — Recovered valuables appear in the raid report with individual prices and a total. Market receipts make bulk sales easier to check.
- Combat — Added stronger finishing-hit feedback and clearer impact effects while keeping extended kill chains unobtrusive.
- Performance — Optimized corpse rendering and indoor lighting. Added a 30-wave benchmark for long raids.

## 1.6 — Immersion & trait combinations

- Field ambience — Local uniforms, infected movement, environmental scenes and recorded sounds give Blackwater and Westbridge distinct surroundings.
- Safehouse — Radios, generators, animated monitors, dripping taps and resting companions bring the building to life. Removed indoor rain audio.
- Traits — Expanded repeatable ranks, legendary effects, tradeoffs and pair bonuses. New pixel icons and stronger freezing and lightning effects show when combinations trigger.
- Survival — Rebalanced Catch breath, Second wind, passive stamina, Scrap medic, Parasite and Redline. Fortify increases barricade health and Field crew repairs damage between waves.
- Firepower — Split loot bonuses, automated Reclaim and Reserve swap, and improved Kickback, Phase shift, Ice rounds, Relay, Overload, Deep pockets, Echo shot, Cold steel and fallback rewards.
- Distractions — Most infected respond to distraction tools, with the beacon drawing more. Fixed lingering door attacks in the sound mix and softened fog transitions at entrances.

## 1.5 — Survivor & raid balance

- Appearance — Use the bathroom mirror to choose gender, complexion, hair and everyday clothes. Your choices carry into raids, equipment portraits and the inventory.
- Survivor — Refined body proportions, facial features and visible gear. Movement reflects carried weight and clothing picks up signs of the raid. Idle infected now shift and move in place.
- Loot tables — More discoveries fit their surroundings, with fewer repeat drops. Blackwater starts with smaller waves and less premium loot. Westbridge brings tougher waves and better odds of quality gear.
- Menus — Unified typography, spacing, inspection, transitions and button sounds. Unequipped armor stays in reserve and leaves the slot empty.
- Extraction value — Each valuable keeps its route multiplier permanently. The market groups matching items by value and sells the highest first. A half-value extraction stays half value.

## 1.4 — Environmental overhaul

- Pavement — Rebuilt roads, sidewalks, airport aprons and weathered markings. Bridge decks now continue the adjoining asphalt and lane paint.
- Vegetation — Redrew trees, bushes and ground cover on both maps. Wind and rotor wash move foliage and loose debris.
- Interiors — Added material detail to rooms and furnishings. Restored hover comparisons between weapons or armor and equipped gear.
- Visibility — Improved indoor weather masking, doorway transitions and performance in fog. Reduced work on lighting, crowds, corpse piles and debris during late waves.
- Raid choices — Added rarity colors, combinations, a one-second selection delay and compact tradeoff emblems. Restored legendary weapons to the Night Crate.

## 1.3 — Nightwatch & Blackwater streets

- New name — Deadshift became Nightwatch. Blackwater gained changing street obstructions that vary routes between raids.
- Vehicles — See across low hoods and trunks. Updated car paint, roof shading, police strobes and light falling on nearby walls. Added more streetlights and softer distant shadows.
- Alarms — A windshield indicator marks armed cars. Looting one sets it off. Nearby runners sprint to the sound, with larger groups in later waves and jumpers mixed in.
- Street encounters — Thinned loose lootable props, reduced legendary pack and vest drops, improved roaming horde awareness and gave Screamers a clearer attack warning.
- Fixes — Removed unintended crafting limits. Optimized sight checks, weather, projectiles, shared crowd poses, blood pools, footprints and corpse decals.

## 1.2 — Valuables & the Quartermaster

- Trade goods — Watches, jewelry, electronics, currency, collectibles and rare finds stay in storage after extraction. A coin emblem identifies valuables in raids without revealing the price.
- Market — Select individual quantities or sell in bulk. Prices usually swing up to 20% and occasionally 40%. Heavy selling depresses the bid, which recovers over several real days.
- Trading — Integrated the shop and market, folded supply pressure into the price and ranked Top Movers by gains. The yacht pays face value regardless of market swings.
- Economy — Rescaled coin prices and payouts, raised weapon and companion prices and updated resale values.
- Equipment — Rebuilt the raid inventory around pockets and gear grids. Drag wearable loadout items from storage onto the character.
- Infected — Added directional reactions, trips over corpses, falls through windows and pressure from groups at barricades.

## 1.1 — Extraction & field equipment

- Six routes — Aircraft, helicopters, boats and ground vehicles approach and depart with sampled engines, searchlights, rotor wash, survivor boarding and an evacuation camera that fades into the summary.
- Missed footing — Leaving the zone sends the vehicle away and drains progress gradually. Step back in to resume before the countdown runs out.
- Utility vests — Carry four to fourteen usable items by tier. The shop stocks only the first three backpack and utility vest tiers. Companions moved up and standard utility moved into crafting.
- Medicine — Combined trauma care and Field Medicine in a scrollable list ordered by cost. Basic care is available immediately. Upgrades unlock advanced recipes. Bleeding treatments can be used without a bleed.
- Interface — Added computer sounds to dispatch, removed map spoilers, replaced intrusive raid messages with visual cues and moved daily reward collection to the radio. Fixed weapon alignment when peeking.

## 1.0 — Field medicine & physical loot

- Injuries — Bleeding, fractures, infection and pain now call for different treatments. Added bandages, splints, painkillers, antibiotics and advanced bone care with treatment animations.
- Starter supplies — New survivors receive three bandages and three field splints. Use medicine directly from the backpack without occupying utility slots.
- Ground loot — Items tumble, bounce and settle. Aim near the pickup you want. Ambulances, garages and offices carry different supplies, with distinct sounds for exceptional discoveries.
- Atmosphere — Added flickering signs, leaks, curtains, wildlife and moving vegetation. The Night Crate gained a new reveal. Quieter recorded footsteps distinguish six surfaces.
- Scoring — Raised the requirements for high extraction grades, added a second to the break per wave and rewarded survivor evacuations. Added the game favicon.

## 0.9 — Storage & safehouse restoration

- Restoration — Upgrade worn floors, furniture and lighting. Clearer starting rooms leave space for extremely rare furnishings found on raids, including six additional collectible pieces.
- Inventory — Added quick transfers and sorting. Early stack splitting gave way to individual draggable items with saved grid positions.
- Item sizes — Crafting materials occupy single gray cells with full-color artwork. Gloves, helmets, boots and vests use different footprints. Centered larger icons and reduced rarity tinting and labels.
- Backpacks — Physical packs change capacity, carry weight and movement. Common through rare packs are sold at the shop. Epic and legendary packs are rare raid finds.
- Blueprints — Moved earned component recipes to the Workshop with illustrated ingredient cards. Hidden recipes stay hidden until earned. Removed the pipe bomb recipe from that crafting list.

## 0.8 — Weapon handling & destruction

- Reloads — Added visible magazine changes, separate empty and tactical reloads, chambering and distinct pistol, rifle, shotgun and revolver actions. Swapping weapons interrupts the reload.
- Handling — Heavy weapons take longer to raise. Guns lower near walls. Spent magazines stay with casings, and automatic fire leaves muzzle smoke.
- Melee and movement — Added timed heavy strikes, sampled impacts, weapon-specific swings, knockback, directional slides and smoother vaults and landings.
- Damage — Furniture breaks, windows shatter and debris remains. Bullet dents pick up the surface color. Heavier weapons are more likely to sever limbs.
- Lighting and fixes — Improved reflections, shadows and interior lamps. Fixed infected passing through doors, stalled window attacks and rebuilding blasted doorways. Reduced Carrier frequency.

## 0.7 — Gunplay & spatial sound

- Firearms — Tuned recoil by weapon, added pixel muzzle flashes, smaller muted shell casings, surface impacts and clearer hit feedback.
- Recordings — Gave 34 weapons distinct gunshot samples. Timed recorded reload actions to their animations and kept them quieter than firing.
- Acoustics — Smaller rooms damp echoes while open halls carry sound. Added directional footsteps, gear movement, weapon swaps, looting, distant infected and a new Screamer voice.
- Weather audio — Timed thunder to strike distance and rebuilt wind, rain, indoor fog ambience and outdoor drizzle with stereo recordings.
- Navigation — Improved doorway routing, obstacle avoidance and flanking. Reduced crowd and corpse costs around the police station. Simplified the raid and safehouse HUD.

## 0.6 — The Infected

- New infected — Sleepers lie in wait, Carriers bring a new threat and Blind infected hunt by sound on both maps.
- Behavior — Infected investigate flashlight beams, feed on corpses, crawl after losing legs and move through narrow entrances in groups.
- Variation — Added clothing, body types, decomposition stages and distinct faded, ragged roaming hordes.
- Waves — Hid the remaining-infected counter. Early waves queue below 10% remaining or fewer than ten enemies. After wave 20 the threshold drops to 5%.
- Intermission — Set the base break to 35 seconds with up to 25 credits for calling the next wave early. Refined health, stamina, reload and utility indicators.

## 0.5 — High Stakes

- Restricted rooms — Both maps gained rare keys, locked rooms and signature legendary weapons. Legendary guns and armor left the shop.
- Progression — Quartermaster upgrades unlock weapon and field gear tiers. Workshop tiers gate Shard, Echo, Lifeline and Backfeed. Infirmary upgrades gate advanced care.
- Resale — Sell spare armor and recovered guns. Found guns resell for half the equivalent purchased weapon. Ordinary fittings come off at extraction while permanent ones stay bound.
- Events — Made military drops rarer, removed horde arrows and improved group cohesion. Survivors sprint the final stretch to extraction and board automatically.
- Reports — Only completed actions contribute visible score rows, including rescues and raid events. Daily objectives track automatically. Moved living quarters out of the main facility list and removed movement bonuses.

## 0.4 — Dynamic raids & equipment

- Raid events — Added military airdrops, survivor escorts and massive roaming hordes on both maps. Horde members move more slowly and respond to nearby gunfire.
- Weather — Drizzle, thunderstorms, dense fog, clear nights and local blackouts change visibility and power. Longer weather intervals, more active lightning during storms and softer outage boundaries followed.
- Riot officer — Introduced shielded infected alongside segmented armor plates and equipment weight.
- Stamina — Melee, building barricades, vaulting and Ctrl slides consume stamina. Base recovery starts after eight seconds at one point per second. Endurance and Catch breath improve recovery.

## 0.3 — Radio contracts & crafting

- Radio room — Added linked missions, rotating contracts, dailies and weekly operations with blueprint rewards. Story missions later joined Contracts in sequence. Shorter rotations and harder weekly goals followed.
- Long Watch — Escort yellow-vest technicians from deployment to the nearest of three relay stations. Defend the crew through normal waves and earn rewards for survivors.
- Materials — Added rarity-based components with detailed icons and location-specific drops. Materials land on the ground, empty stocks stay hidden and search odds fell by 30%.
- Facilities — Added five upgrade levels, supply runs, illustrated facility banners, admin grants and persistent gear on physical racks and shelves.
- Workshop — Added extended smoke, shrapnel grenades and recoverable tripod lights. Choose one permanent fitting per weapon. It locks its slot and is lost with the gun.
- Infirmary and armory — Added crafted medicine, temporary raid treatments and improved Quick Wrap art. Purchased guns enter storage and can be sold for 75% of their price.

## 0.2 — Westbridge & the safehouse

- Terminal 2 — Added Westbridge International Airport with satellite gates, a glass skybridge, staff corridors, airport signs, shops, luggage, radar control and a military checkpoint.
- Aircraft — Rebuilt cockpits, cabins, tails and side boarding. Removed two aircraft. A locked cargo plane gained netted pallets, wall seats, a timed breach and a horde response. Added the airport Bomber.
- Airfield — Powered moving walkways carry players, loot and infected. Windows show the actual aircraft and vehicles with slight blur and parallax. Outside, sharp tarmac continues past fences and sandbags.
- Safehouse — Rebuilt rooms, street lighting and boarded windows. Restored combat controls and shooting range targets with damage readings. Added field notes, a stationary infected and clearer furniture paths.
- Dispatch — Walk into the van under a cutaway roof and use its CRT computer. Both surveys show rooftops, difficulty and loot ratings. Fixed blocked doors, isolated spawns and invisible collisions across maps.

## 0.1 — Blackwater

- First deployment — Launched as Deadshift with persistent safehouse progression, saved gear, XP, skills, a Quartermaster, the Night Crate and three extraction routes with different risks and rewards.
- City — Built the police headquarters, bank vault, evidence rooms, holding cells, sewers, Memorial Park, east-side homes, narrow alleys, waterfront and Night Exchange yacht.
- Night raids — Added darkness-sensitive searches, police patrols, destructible transformers, generators, night vision, flashlight controls, sneaking, corner peeking and back attacks.
- Combat — Added alternate fire, melee knockdowns, wall cases, socketed attachments, workbenches, wearable armor and companion portraits. Tuned runners, jumpers, Stalkers, Screamers and Wreckers.
- Presentation — Introduced pixel lettering, amber controls, map pins, compact comparisons, refreshed weapons, vegetation, furniture and water. Improved save recovery, loading and rendering.
`.trim()

if(typeof window==='undefined')console.log('# Nightwatch changelog\n\nVersions 0.1–2.0 group the original updates and their follow-up fixes retrospectively.\n\n'+releaseNotes)
