# DEV6.3 · Gen VI evidence and database checkpoints

Baseline `ea98698831039c748b97e6f3205e4bb9cdfaca47` ([DEV6.2](DEV6.2.md)). Branch `v78-database-development`, [draft PR #7](https://github.com/alexandrestp337/Tak-Dex/pull/7). Production baseline remains `0db535bd8b3c3945052489f75997e1d4987669d9`. The executor does not expose live allowance usage.

## Checkpoint 1 · X/Y first League challenge

Both versions now expose all four Elite Four members plus Diantha, up from 0 to 5 first-challenge presets and 22 party slots per version. The existing opponent editor loads the verified levels, attacks, abilities and held items. Malva's Pyroar is recorded as female and references the shared species stat block (668). The current sprite provider uses shared species artwork. Diantha's Gourgeist uses Average Size and Wikstrom's Aegislash uses Shield Forme at entry. Mega Stones are held items; no automatic Mega or Stance Change simulation was added.

Preserved unknowns on the two unresolved conflicting fields. Drasna's Noivern lists the three moves common to both references (Air Slash, Dragon Pulse, Flamethrower); the fourth is disputed between Super Fang and Boomburst. Diantha's pre-Mega Gardevoir ability remains unset because the sources disagree about Trace versus Synchronize. The Gardevoirite is recorded. [Bulbapedia Drasna](https://bulbapedia.bulbagarden.net/wiki/Drasna) · [Bulbapedia Diantha](https://bulbapedia.bulbagarden.net/wiki/Diantha) · [Serebii X/Y League](https://www.serebii.net/xy/elitefour.shtml) · [PokémonDB X/Y level and roster cross-check](https://pokemondb.net/x-y/gymleaders-elitefour)

Verified roster selectors for X and Y, Malva's level 63 female Pyroar with Hyper Voice and Rivalry, the hydrated Fire/Normal species record, and the three undisputed Noivern attacks in Chromium. The previous X/Y machine, encounter, and offline smoke tests also passed at 360 and 412 CSS px across both themes. The shell metadata test passed. Sources accessed November 28, 2026.

## Checkpoint 2 · X/Y story opponent presets

Added 40 season-independent story presets across both versions (159 individual roster slots per version). The 36 rival presets cover Calem and Serena at five opposing encounters and the Kiloude City rematch, with all three player starter choices. The Poké Ball Factory and the Secret HQ allied parties are excluded from opponent selection. Also added all three Lysandre fights and AZ's post-League parade fight. Starter-variant parsing checked each rival roster against the expected starter family and validated all move and species keys against the compact index.

Chromium passed the story selector in both editions, including Lysandre's final held Gyaradosite and Serena's Greninja when the player chose Fennekin. Opponents and attacks remain in the original 6v6 components. [Calem game parties](https://bulbapedia.bulbagarden.net/wiki/Calem_(game)) · [Serena game parties](https://bulbapedia.bulbagarden.net/wiki/Serena_(game)) · [Lysandre parties](https://bulbapedia.bulbagarden.net/wiki/Lysandre#Pok%C3%A9mon_X_and_Y_3) · [AZ party](https://bulbapedia.bulbagarden.net/wiki/AZ)

## Checkpoint 3 · X/Y and ORAS progression

- X/Y audited additional land and water groups on Routes 13–20 and the upper Route 22 path. Verified timing rose from 191 to 361 grouped rows in each edition. Area entry and fishing/Surf unlocks are separate. Route 21 and the lower Route 22 water access remain open. [Kalos Route 13](https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_13) · [Kalos Route 16 factory gate](https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_16#Trivia) · [Kalos Route 19](https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_19) · [Kalos Route 22](https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_22)
- ORAS timing rose from 92 to 161 grouped rows in each edition. This includes the sea routes 105–109, separate Route 107 Dive access, additional land hordes, and Southern Island's story gift. Conditional notes rose from 13 to 121 per edition. Daily Mirage entries now show the Eon Flute and rotating-location condition. Southern Island shows one story gift for the native Eon Pokémon, while the opposite Pokémon shows the Eon Ticket requirement. The known duplicate native static row is filtered only in the rendered Pokédex. Downloaded and bundled source packs are carried forward. [Hoenn Route 107](https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_107) · [Hoenn Route 111](https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_111) · [Southern Island](https://bulbapedia.bulbagarden.net/wiki/Southern_Island) · [Mirage spots](https://bulbapedia.bulbagarden.net/wiki/Mirage_spot)

Passed targeted Chromium checks for the exact grouped timing totals and all four Southern Island game/species combinations at 360/412 px in both themes. Verified gift versus static presentation and absence of a broken Hoenn map button. These are audited subsets of 947 X, 946 Y and 407 raw grouped rows per ORAS edition, not retail-completeness denominators.

## Checkpoint 4 · Gen VI form legality and acquisition labels

The PokéAPI form table was checked by the first version group attached to each alternate Pokémon ID. The 27 ORAS-first IDs are contiguous (10064–10090) and no later alternate Pokémon IDs belong to XY or ORAS in the pinned table. The app now excludes the ORAS-first forms from X/Y as well as later IDs from both version groups. Species represented by the same underlying Pokémon ID, such as cosmetic variants, still use the existing provider. This is a form compatibility correction, distinct from encounter availability.

The existing Pokédex acquisition area now shows Mega Evolution as temporary, the Red/Blue Orb for Primal Reversion, Dragon Ascent for Mega Rayquaza, Cosplay Pikachu's first Contest Spectacular gift, and Hoopa's Prison Bottle change. Added no permanent Mega or Primal encounter. [Pinned form table](https://github.com/PokeAPI/pokeapi/blob/de6760be38b60a3024f1d9054330ff265f0dc619/data/v2/csv/pokemon_forms.csv) · [Mega Evolution](https://bulbapedia.bulbagarden.net/wiki/Mega_Evolution) · [Cosplay Pikachu](https://bulbapedia.bulbagarden.net/wiki/Cosplay_Pikachu) · [Prison Bottle](https://bulbapedia.bulbagarden.net/wiki/Prison_Bottle)

The Chromium suite passed version legality cases for Mega Charizard X, Mega Rayquaza, Primal Groudon and Ash-Greninja, and the rendered Primal Groudon acquisition row in both ORAS editions and themes. This verifies data visibility and form filtering, not Mega battle transitions.

## Checkpoint 5 · Direct Egg move parent examples

Added a compact, separately validated offline data pack for 152 direct Egg move examples. Each result links a selected recipient and Egg move to a male parent in a compatible Egg Group, the parent's level-up learn method for that edition, and a documented local encounter with method, level range and access condition. The existing Pokédex acquisition rows display the correct Day Care and mention relearning a past level-up move. The pack is staged with the shell and does not invalidate existing reference packs.

| Edition | Documented examples | Pinned Egg moves for the reviewed recipient set |
| --- | ---: | ---: |
| X | 40 | 63 |
| Y | 37 | 63 |
| Omega Ruby | 38 | 110 |
| Alpha Sapphire | 37 | 107 |

The reviewed recipients include the native starters and selected local families. The generator requires same-version level-up data, a compatible group, a possible male parent, and a locally timed catch. Cases that would need tutors, chained breeding, incense, event/transfer evidence, or unverified local encounters remain outside this subset. The validation also caught an overbroad earlier Route 22 assumption. Only the verified upper-path walking rows retain the initial-area gate, reducing the final X/Y timed total from 361 to 353 each.

Reproduction runs `node .github/v78/dev63-egg-parents.cjs /workspace/scratch/dev61-source`. Sources include the [pinned gender and Egg Group tables](https://github.com/PokeAPI/pokeapi/tree/de6760be38b60a3024f1d9054330ff265f0dc619/data/v2/csv), [Gen VI Egg move inheritance](https://bulbapedia.bulbagarden.net/wiki/Egg_Move#Generation_VI), and the verified route gates documented in this and the prior reports. Chromium checked Camouflage via Stunfisk in X versus Skrelp in Y, including the rendered method, and loaded the Egg move pack after a browser reload offline. Syntax and release metadata parity passed.

## Checkpoint 6 · Later locations and conditional encounters

- In each X/Y edition, 491 bundled groups now have timed gates. The later cave and city cohort adds seven fishing locations and reviewed Terminus Cave floors. Separately, 401 X groups and 400 Y groups have conditional or partial access notes. Victory Road's eight-badge gate is documented without assuming exact subarea access. Reflection, Frost and Glittering Cave notes preserve uncertain room access. Trash can notes distinguish Lost Hotel Tuesdays from Pokémon Village Thursdays while retaining their daily cans. [Terminus Cave](https://bulbapedia.bulbagarden.net/wiki/Terminus_Cave) · [Kalos Victory Road](https://bulbapedia.bulbagarden.net/wiki/Victory_Road_(Kalos)) · [Lost Hotel](https://bulbapedia.bulbagarden.net/wiki/Lost_Hotel) · [Pokémon Village](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Village)
- Each ORAS edition now has 197 timed groups and 168 conditional notes. Added Safari Zone bike areas, Mt. Pyre, Sky Pillar, New Mauville, Battle Resort gifts, Lavaridge eggs, Shoal Cave tides, and the Regi and soaring legend prerequisites. On the Pokédex, corrected the source's Uxie/Mesprit time assignment and removed the stray Giratina Sunday condition. Consolidated duplicate Pathless Plain days into one row per species. Ho-Oh now identifies the outside beam while Lugia identifies the submerged control room. Raw encounter files remain unchanged. [Sealed Chamber](https://bulbapedia.bulbagarden.net/wiki/Sealed_Chamber) · [Nameless Cavern](https://bulbapedia.bulbagarden.net/wiki/Nameless_Cavern) · [Pathless Plain](https://bulbapedia.bulbagarden.net/wiki/Pathless_Plain) · [Soaring in the sky](https://bulbapedia.bulbagarden.net/wiki/Soaring_in_the_sky) · [Sea Mauville](https://bulbapedia.bulbagarden.net/wiki/Sea_Mauville)
- Regenerating parent routes from the newly timed catch records increased coverage to 41 X, 38 Y, 41 Omega Ruby and 40 Alpha Sapphire examples. The eligible reviewed denominators remain 63, 63, 110 and 107 respectively.

Chromium passed exact timing counts and the rendered Regice, Cobalion and Uxie acquisition checks, as well as prior fossil, Eon, tutor, form and Egg move fixtures at 360/412 px in both themes. Manifest parity passed. These counts describe bundled grouped rows and can include partial subarea notes. They do not establish total retail coverage.

## Checkpoint 7 · ORAS story opponent presets

Added 42 story presets and 133 party slots per edition. The shared cohort has all five opponent locations for Brendan and May with three starter choices each, four Wally fights, and two Zinnia fights. The editions add their own villain bosses and admins (Maxie/Courtney in Omega Ruby, Archie/Matt in Alpha Sapphire). Ally parties and multi-battles with additional trainers remain outside these singles presets. Identifiers were checked against the bundled Pokémon and move indexes. [Brendan](https://bulbapedia.bulbagarden.net/wiki/Brendan_(game)) · [May](https://bulbapedia.bulbagarden.net/wiki/May_(game)) · [Wally](https://bulbapedia.bulbagarden.net/wiki/Wally) · [Zinnia](https://bulbapedia.bulbagarden.net/wiki/Zinnia) · [Maxie](https://bulbapedia.bulbagarden.net/wiki/Maxie) · [Archie](https://bulbapedia.bulbagarden.net/wiki/Archie) · [Courtney](https://bulbapedia.bulbagarden.net/wiki/Courtney) · [Matt](https://bulbapedia.bulbagarden.net/wiki/Matt)

Chromium checked both version-specific selectors, Wally's Victory Road Gallade, Zinnia's Sky Pillar Salamence, and the preceding acquisition and offline checks at both widths and themes. Mega Stones are verified held items. Mid-battle form changes use the existing simulator's limits.

## Checkpoint 8 · Full annotation of the pinned encounter snapshot

| Edition | Raw grouped rows | Verified timing | Conditional or partial notes | Displayed duplicates removed |
| --- | ---: | ---: | ---: | ---: |
| X | 947 | 502 | 445 | 0 |
| Y | 946 | 502 | 444 | 0 |
| Omega Ruby | 407 | 212 | 189 | 6 |
| Alpha Sapphire | 407 | 212 | 189 | 6 |

Every displayed group now has a milestone gate or a sourced note. Conditional and partial notes still include unknown first-access timing, particularly for lower Route 22, some cave branches and special encounters with variable schedules. Newly audited examples include Berry Fields pests, both sides of Lost Hotel, the remaining Terminus Rock Smash groups, Granite Cave's Mach Bike floors, Meteor Falls, route-specific Devon Scope encounters, Heatran, and Spiritomb. Spiritomb's conflicting duplicate is collapsed to one sourced row. [Kalos Berry Fields](https://bulbapedia.bulbagarden.net/wiki/Berry_fields_(Kalos)) · [Granite Cave](https://bulbapedia.bulbagarden.net/wiki/Granite_Cave) · [Scorched Slab](https://bulbapedia.bulbagarden.net/wiki/Scorched_Slab) · [Sea Mauville](https://bulbapedia.bulbagarden.net/wiki/Sea_Mauville) · [Mossdeep Space Center](https://bulbapedia.bulbagarden.net/wiki/Mossdeep_Space_Center)

The final count is for the existing snapshot plus the known display corrections. Retail routes absent from that snapshot remain a separate database gap. `dev63-data.test.cjs` checks all displayed rows, version-scoped Egg move data and offline schema. Targeted Chromium and release metadata assertions passed.

## Checkpoint 9 · Supplemental ORAS encounter cohorts

Added 177 Omega Ruby and 175 Alpha Sapphire grouped rows in 12 reviewed woods, tunnel and numbered route cohorts. These are absent from the corresponding grouped keys in the pinned PokéAPI snapshot. They cover ordinary walking, tall grass, Rock Smash, Surf, all three rods and post–Cave of Origin DexNav. The source checker uses PokémonDB's edition, subarea, method and level cells, then requires both level bounds for the same species, edition and named location in the PKHeX legality table. PKHeX does not separate the ORAS standard water and walking methods, so those distinctions come from the location tables. Method or level disagreements and unrecognized details are excluded.

[PokémonDB Route 111](https://pokemondb.net/location/hoenn-route-111) · [Route 114](https://pokemondb.net/location/hoenn-route-114) · [Route 117](https://pokemondb.net/location/hoenn-route-117) · [Petalburg Woods](https://pokemondb.net/location/hoenn-petalburg-woods) · [Pinned PKHeX legality comparison](https://github.com/kwsch/PKHeX/tree/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Resources/legality/wild/Gen6). No source pages, artwork or PKHeX binaries are packaged. The generator consumes locally retrieved public location pages and a local PKHeX checkout.

The shell stages the small supplemental asset and merges it at read time with bundled or already-downloaded packs. Raw counts and saved pack contents remain intact. The same changes corrected duplicate rendered Hoenn rows by using the game-specific place label for both timing and encounter display. Verified the actual Trapinch Route 111 row at levels 20–22 with the Go-Goggles gate, and Petalburg Woods Phantump gated behind DexNav. Chromium validated both editions, old-cache and fresh-bundle input, and use after an offline browser reload. Regenerated Egg move examples from confirmed supplemental donors, reaching 42 X, 39 Y, 52 Omega Ruby and 50 Alpha Sapphire.

## Checkpoint 10 · Fossils and fixed trades

Added game-specific Pokédex acquisition records for fossil revivals and selected fixed NPC trades. X/Y shows the Hall of Fame excavation gate and the correct source edition for Helix, Dome, Root and Claw Fossils. ORAS identifies the Route 111 fossil choice, Mirage unlock, version-specific fossils and the required held-item trade for Jaw or Sail. Revivals are level 20. Fixed trades distinguish Shauna's opposing starter based on the player's original choice, game-specific hotel trades and the three ORAS in-game trades. These records supplement the displayed acquisition details without making conditional NPC trades unconditional planner recommendations.

The data assertions and four Chromium viewports/themes passed, including the rendered difference between X's cross-edition trade requirement and Y's Glittering Cave Helix Fossil. [Fossils](https://bulbapedia.bulbagarden.net/wiki/Fossil) · [Glittering Cave](https://bulbapedia.bulbagarden.net/wiki/Glittering_Cave) · [In-game trades](https://bulbapedia.bulbagarden.net/wiki/In-game_trade#Generation_VI) · [X/Y trade details](https://www.serebii.net/xy/ingametrade.shtml)

## Checkpoint 11 · Historical Egg Group and learnset verification

Expanded the direct-parent search to selected native starters and local families plus breedable first stages with a named catch route by milestone 4. The generator now uses the original X/Y or ORAS Pokémon personal table for gender and Egg Groups and requires the recipient Egg move and the donor's level-up move and level to agree with PKHeX. This removed cases that relied on later group changes, including Gible receiving Sand Tomb from Trapinch and Ralts receiving Confuse Ray from Volbeat. The shown route is one verified option per move. The search does not establish the fastest route or cover chain breeding, incense-required babies, form-dependent paths, event donors or transfers.

| Edition | Families assessed | Pinned Egg moves assessed | Verified direct parent examples |
| --- | ---: | ---: | ---: |
| X | 91 | 894 | 634 |
| Y | 91 | 898 | 622 |
| Omega Ruby | 37 | 441 | 209 |
| Alpha Sapphire | 37 | 436 | 201 |

The bundle is 365 KB uncompressed and 26 KB gzip. Data and rendered Chromium checks passed, including Poochyena's Covet from a male Slakoth from Petalburg Woods in both ORAS editions, and the separate native Camouflage donors in X and Y. Reproduce with `node .github/v78/dev63-egg-parents.cjs /workspace/scratch/dev61-source /workspace/work/PKHeX`. [Pinned PKHeX sources](https://github.com/kwsch/PKHeX/tree/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Resources/byte) · [Egg Group historical changes](https://bulbapedia.bulbagarden.net/wiki/Egg_Group#Changes)

## Checkpoint 12 · Resolve four disputed X/Y trainer fields

Filled Drasna's Noivern's fourth move as Super Fang and Diantha's level 68 Gardevoir's starting ability as Trace. The Japanese League walkthrough and play diary independently list Super Fang, agreeing with the Bulbapedia and Thonky rosters. The Pokémon X Champion play diary includes a cartridge screenshot of Gardevoir tracing Rivalry before Mega Evolution, and a separately documented Pokémon Y run reports Gardevoir tracing Anticipation in the Champion battle. Korrina's level 29 Gym Mienfoo uses Inner Focus and Ramos's level 30 Jumpluff knows Grass Knot, supported by multiple edition-specific guides and independent play diaries. The remaining difference from the early Serebii lists is recorded here rather than propagated to additional trainer encounters.

Chromium checked the hydrated Gardevoir ability, Noivern's four attacks and both Gym record corrections at 360/412 px in light and dark themes. [League play diary](https://game.airis0.com/posts/pokemon-xy-play10/) · [Pokémon X Champion gameplay](https://www.yukisirodiary.info/entry/2025/12/28/223626) · [Pokémon Y Champion gameplay](https://www.smogon.com/forums/threads/a-burmy-run-through-pok%C3%A9mon-y.3664607/) · [Shalour Gym](https://pente.koro-pokemon.com/xy/gymleader-koruni.shtml) · [Coumarine play diary](https://game.airis0.com/posts/pokemon-xy-play4/)

## Checkpoint 13 · ORAS offshore routes and additional land cohorts

Expanded the cross-checked overlay to 352 Omega Ruby and 349 Alpha Sapphire groups, up by 175 and 174. This adds another 15 cohorts across Route 115, Route 122, Routes 124–134, Fiery Path and Jagged Pass. Separates access to Route 122 from the Lilycove hideout gate for Routes 124–127. The southern coastal routes record Surf from Mossdeep or the currents west of Pacifidlog plus the relevant rods or late DexNav unlock. Earliest exact first access for the southern cohort remains open. Underwater tables and anonymous cave rooms are excluded from this batch.

Supplemental coverage is 182 timed and 170 conditional or partial groups in Omega Ruby, and 179 timed and 170 conditional or partial groups in Alpha Sapphire. The breeding expansion was regenerated and now covers 230 of 462 assessed moves across 39 families in Omega Ruby and 210 of 445 across 38 families in Alpha Sapphire. Chromium verified Horsea on Route 132 with both Super Rod and currents requirements, preserving the existing route, edition and offline reload checks. [PokémonDB Route 132](https://pokemondb.net/location/hoenn-route-132) · [Route 124 gate](https://www.thonky.com/pokemon-omega-ruby-alpha-sapphire/hoenn-route-124) · [Ocean currents walkthrough](https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pok%C3%A9mon_Omega_Ruby_and_Alpha_Sapphire/Part_19)

## Checkpoint 14 · Mega Stones and additional form requirements

All 30 Mega forms in the bundled X/Y form set and all 48 in the ORAS form set now have an edition-appropriate acquisition explanation. The X/Y data distinguishes the Hall of Fame and sundial upgrade, the daily 8 PM window for hidden stones, native edition versus trade, and the expired Torchic distribution. ORAS lists the correct starter and story gift editions, alternate stone seller, Delta Episode sources, and relevant HM or bike requirements. Rayquaza retains its Dragon Ascent requirement. This describes acquisition and in-game transformations using the existing Pokédex rows. It does not simulate them.

Added the edition-specific labs or meteorites for Rotom and Deoxys, and a battle-only note for Blade Forme Aegislash. Per-form data assertions and rendered X versus Y Charizardite X checks passed in all four mobile/theme runs along with the existing Primal, trainer, encounters and offline cases. [Official Pokémon X/Y Mega Stone guide](https://assets.pokemon.com/assets/cms2-en-uk/pdf/video-game/pokemon-xy/MegaStoneGuide_LowRez.pdf) · [Serebii ORAS Mega guide](https://www.serebii.net/omegarubyalphasapphire/megaevolutions.shtml) · [ORAS location cross-check](https://oraswiki.com/items/mega-stones/) · [X/Y form changes](https://www.serebii.net/xy/forms.shtml) · [ORAS form changes](https://www.serebii.net/omegarubyalphasapphire/formchange.shtml)

## Checkpoint 15 · Dive, coastal DexNav and selected hidden abilities

Added 49 more supplemental groups per ORAS edition, including 21 Dive/seaweed groups and 28 coastal or opening-route DexNav groups. Route 128 now distinguishes underwater Relicanth at level 35 from surface fishing. Route 104 retains separate north and south base levels. Routes 105–109 identify the Cave of Origin and Surf conditions and retain the Skrelp/Clauncher version difference. The base levels describe the reference slots and do not include DexNav chaining bonuses. [Underwater locations](https://bulbapedia.bulbagarden.net/wiki/Underwater) · [Route 128 data](https://pokemondb.net/location/hoenn-route-128) · [Route 104 subareas](https://oraswiki.com/locations/routes/route-104/) · [Skrelp](https://oraswiki.com/pokemon/skrelp/) · [Clauncher](https://oraswiki.com/pokemon/clauncher/)

The existing Pokédex ability selector shows Friend Safari and breeding requirements for the X/Y starter families' first and middle stages, plus documented DexNav sources for ORAS Ralts and Shroomish. No general availability claim was added for other hidden abilities. [X/Y hidden abilities](https://www.serebii.net/xy/hiddenability.shtml) · [Friend Safari unlocks](https://bulbapedia.bulbagarden.net/wiki/Friend_Safari) · [ORAS DexNav](https://bulbapedia.bulbagarden.net/wiki/DexNav)

## Consolidated coverage

Timing and note counts compare the DEV6.2 baseline against DEV6.3. Notes include access conditions with uncertain exact timing. Each row is a grouped species, subarea and encounter method record. The supplemental denominator comprises only the source-verified addition, not all retail encounters.

| Edition | Timed in DEV6.2 → DEV6.3 | Conditional or partial in DEV6.2 → DEV6.3 | New supplemental groups | Documented direct Egg move routes |
| --- | ---: | ---: | ---: | ---: |
| X | 191 → 502 | 210 → 445 | 0 | 634 / 894 |
| Y | 191 → 502 | 210 → 444 | 0 | 622 / 898 |
| Omega Ruby | 92 → 415 | 13 → 387 | 401 | 235 / 462 |
| Alpha Sapphire | 92 → 412 | 13 → 387 | 398 | 215 / 445 |

There are five new X/Y League and 40 X/Y story presets per edition plus 42 ORAS story presets per edition. All four disputed X/Y trainer fields from the prior checkpoints now have corroborating evidence. The public bundle grew by 408 KB uncompressed across the two additive data packs. No original bundled encounter pack changed.

## Verification

| Check | Result |
| --- | --- |
| Gen VI records, acquisition counts, Mega forms, historical breeding, offline data shapes and metadata | Pass. 10 Node tests across the data and offline suites. Syntax, footer credit and explicit shell manifest assertions passed. |
| DEV6.1 and DEV6.2 Chromium suites | Pass. Eight runs at 360 and 412 CSS px across light and dark themes. Verified the new League, story, acquisition, form, hidden ability and breeding cases through the existing controls, plus historical move and machine checks. |
| Offline upgrade from the original DEV6.2 checkpoint | Pass. Essential-asset failure kept the old worker. The new shell activated with a missing optional map, repaired invalid optional JSON and reloaded offline with saved state. Chromium also read both new packs after reload. |
| Both data generators | Pass. Both regenerated outputs match the committed JSON byte for byte. |
| Import compatibility | Pass. Three tests exercised legacy/v1/v2 and independent During/Final plan choices. |
| Native Android and complete retail encounter verification | Not tested. Outside this checkpoint's evidence. |

Cache namespace `takdex-v78.0.0-dev6.3.16`. The private preview's `preview-build.json` is generated from the exact reviewed source commit. No data migration, production publish or branch merge is needed for private acceptance.

## Remaining work

- Extend the retail encounter inventory beyond the checked snapshot and overlay, especially anonymous cave rooms, remaining special methods, DexNav cases with conflicting tables, individual Mirage rotations and exact access on some southern sea routes.
- Expand the remaining hidden-ability and breeding cohorts, including chain breeding, incense, alternate breeding forms, version-exclusive event parents and transfers. Direct paths listed here are verified options. They are not a fastest-path guarantee.
- Ordinary trainer rosters and multi-battle variants remain partial. The pre-Mega and Shield Forme preset data do not change existing battle simulation. Female Pyroar uses the shared artwork.
- Gen I inventory remains unstarted. Gen VI has documented retail gaps and takes priority under this assignment.
