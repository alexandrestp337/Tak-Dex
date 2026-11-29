# Gen VI completion ledger

Work continues on `v78-database-development` and draft PR #7. The accepted pre-phase baseline was `c6973155d4edc418d3cd07e436a8ce11e188b18a`. Phase 1 resumed from paused commit `0fe17855b5b40de7f27409a451fc9e75e65edaaf`. Gen VI remains incomplete and Gen I awaits owner acceptance of Gen VI.

## Work secured before Phase 1

- Added a reproducible inventory for all four editions. It measures shipped species, forms and documented form requirements, encounters and access, move records and learnsets, machines, tutors, evolutionary family links, breeding, Hidden Abilities and interactive targets. Counts from the shipped data measure current coverage. A separate retail denominator and independent verification are still required to mark a category complete.
- Added source-checked X/Y Friend Safari data for 183 species with distinct Generation VI Hidden Abilities. Including existing breeding explanations, 184 base species per edition now have a documented method. The data requires all three Safari slots to be unlocked even when the Pokémon appears in the first or second slot. [Friend Safari tables and access](https://bulbapedia.bulbagarden.net/wiki/Friend_Safari) · [Pinned PKHeX reference](https://github.com/kwsch/PKHeX/tree/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Resources)
- Added 69 independently cross-checked ORAS encounter groups per edition across Scorched Slab, New Mauville and five coastal towns. The original encounter packs remain unchanged. Added Gym and HM acquisition ranks, separating item pickup from field use, and linked verified map destinations including Friend Safari, ORAS Victory Road and Route 104 South. [Scorched Slab](https://bulbapedia.bulbagarden.net/wiki/Scorched_Slab) · [New Mauville](https://bulbapedia.bulbagarden.net/wiki/New_Mauville) · [X/Y machines](https://pokemondb.net/x-y/tms) · [ORAS machines](https://pokemondb.net/omega-ruby-alpha-sapphire/tms)

| Category | X | Y | Omega Ruby | Alpha Sapphire | Remaining verification |
| --- | ---: | ---: | ---: | ---: | --- |
| Base species indexed | 721/721 | 721/721 | 721/721 | 721/721 | Independent edition-level stats, types, abilities, form boundaries and obtainable roster audit |
| Legacy form IDs with acquisition requirements | 39/63 | 39/63 | 66/90 | 66/90 | Check the retail form inventory independently, including special forms |
| Move IDs indexed | 617/617 | 617/617 | 621/621 | 621/621 | Verify historical mechanics, level-up, evolution learnsets, tutors and version exceptions |
| Visible encounter groups | 947 | 946 | 871 | 868 | Reconcile against retail tables and settle partial method and location gates |
| Verified supplemental ORAS groups | — | — | 470 | 467 | Remaining anonymous cave rooms, tides, and special methods and encounters |
| Hidden Ability acquisition documented | 184 | 184 | 2 | 2 | ORAS DexNav and other legal methods, plus remaining X/Y families |
| Machines with locations | 105/105 | 105/105 | 107/107 | 107/107 | Remaining acquisition ranks, subareas and access requirements |
| Direct Egg move examples / indexed base-species Egg move pairs | 634/3,106 | 622/3,106 | 235/3,109 | 215/3,109 | Remaining donors, chain breeding, versions, incense and events |
| Regional Gym and League presets | 8 Gym, 5 League | 8 Gym, 5 League | 8 Gym, 5 League | 8 Gym, 5 League | Retail trainer denominator, story coverage, ordinary trainers, rematches and multi-battles |
| Numbered routes and Gym targets | 22 routes, 8 Gyms | 22 routes, 8 Gyms | 34 routes, 8 Gyms | 34 routes, 8 Gyms | Finer subareas, missing NPCs/services, dynamic or unplaced Mirage sites, and contextual verification |

All 17 focused Node tests already run passed before the pause. This checkpoint has no new Chromium, service-worker upgrade, or deployment result.

## Historical pause instructions

1. Recheck local HEAD and the remote before editing. Run `node .github/v78/gen6-inventory.cjs` and compare with `node .github/v78/gen6-inventory.cjs c697315`. Regenerate cross-checks using the local references in `/workspace/scratch/dev61-source` and PKHeX `a5311f9` in `/workspace/work/PKHeX`. The reviewed Safari HTML is preserved as `gen6-friend-safari-reviewed.html` in the reference directory.
2. On the local map preview, check that Route 104 South opens the southern encounter records in both ORAS editions and that Friend Safari links resolve to Kiloude City in X and Y. Check the new ORAS encounter additions after an offline reload. These browser checks were pending at pause.
3. Continue with source-checked ORAS DexNav Hidden Abilities, then named Shoal Cave tide rooms and remaining named cave cohorts. Keep anonymous rooms unresolved until an independent reference matches their species, method, levels, and floor. Extend the measurable retail denominator for trainers, forms and remaining map destinations before claiming completion.

The owner lifted this pause for the scheduled Phase 1 run. Conflicting retail sources and uncertain room or access mappings still limit individual records.

## Phase 1 verification checkpoint

- Chromium at a 412 CSS-pixel mobile viewport opened Route 104 South, Scorched Slab and New Mauville for both Hoenn editions, and Friend Safari from Kiloude for both Kalos editions. It also exercised all eight Gyms per edition, map search, and selected contextual 6v6 return paths.
- The offline reload initially reproduced an Alpha Sapphire race. The Maps cached lookup received the raw encounter pack and could overwrite the already enriched New Mauville records. Maps now uses the same supplement merger for the saved pack. All four edition runs passed after downloading their maps and encounter packs and reloading offline.

The owner-only preview initially served this verification checkpoint as v40. The authenticated response matched build stamp `e879f6225c13f7d117fc6901e22eb82d558997ac` and five source fingerprints. Anonymous requests returned HTTP 403.

## Phase 1 database refinement

| Measure | X | Y | Omega Ruby | Alpha Sapphire |
| --- | ---: | ---: | ---: | ---: |
| Visible encounter groups | 947 → 947 | 946 → 946 | 871 → 991 | 868 → 988 |
| Encounter groups with a verified timing gate | 512 → 512 | 512 → 512 | 451 → 526 | 448 → 523 |
| Supplemental groups | — | — | 470 → 590 | 467 → 587 |
| Species represented by regional encounter records | 358 → 358 | 357 → 357 | 213 → 225 | 210 → 222 |
| Base species with a documented Hidden Ability method | 186 → 237 | 186 → 234 | 2 → 79 | 2 → 75 |
| Searchable NPCs, landmarks and services | 9 → 11 | 9 → 11 | 8 → 12 | 8 → 12 |
| Mapped encounter areas | 45/46 | 45/46 | 65/76 | 65/76 |

The revised Hidden Ability baseline uses the same sparse historical slot patches as the application. The earlier inventory undercounted existing routes for two X/Y species. The current inventory counts 638 base species with a Hidden Ability in each app catalog. That figure includes Pokémon absent from an edition's retail obtainability roster.

- **Hoenn:** Added 120 supplemental encounter groups per edition across Shoal Cave, Granite Cave, Meteor Falls, the Cave of Origin and Seafloor Cavern. Room names, versions and encounter methods come from the location articles. Each level range was independently checked against the pinned PKHeX retail encounter resources. Shoal Cave records name both tide windows, the Ice Room, rod requirements and the separate post-Cave-of-Origin DexNav gate. The unique level-17 Snorunt horde identifies its legacy B3F group as the Ice Room. Anonymous horde floors still retain their source labels where a unique assignment is unavailable. [Shoal Cave](https://bulbapedia.bulbagarden.net/wiki/Shoal_Cave) · [Granite Cave](https://bulbapedia.bulbagarden.net/wiki/Granite_Cave) · [Meteor Falls](https://bulbapedia.bulbagarden.net/wiki/Meteor_Falls) · [Cave of Origin](https://bulbapedia.bulbagarden.net/wiki/Cave_of_Origin) · [Seafloor Cavern](https://bulbapedia.bulbagarden.net/wiki/Seafloor_Cavern)
- **Hidden Abilities:** Added edition-specific Kalos Horde and Hoenn DexNav examples using the original encounter slots and Generation VI personal tables. The DexNav examples distinguish native outdoor encounters from additional species unlocked by Groudon or Kyogre and identify Search Level 10 as the first nonzero Hidden Ability chance. Existing Friend Safari details remain available. [Horde mechanics](https://bulbapedia.bulbagarden.net/wiki/Horde_Encounter) · [DexNav mechanics](https://bulbapedia.bulbagarden.net/wiki/DexNav) · [Pinned PKHeX retail data and ability names](https://github.com/kwsch/PKHeX/tree/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Resources)
- **Interactive maps:** Linked the Kalos Day Care and Ambrette Fossil Lab and the two Hoenn Day Care locations, Shell Bell exchange and Ice Rock. All additions use established regional anchors. The two Hoenn cave regions with no standalone anchor retain the verified parent destinations, Sootopolis City and Route 128. [Kalos Route 7](https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_7) · [Ambrette Town](https://bulbapedia.bulbagarden.net/wiki/Ambrette_Town) · [Hoenn Route 117](https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_117) · [Battle Resort](https://bulbapedia.bulbagarden.net/wiki/Battle_Resort)
- **Offline:** The schema now recognizes supplemental Horde rows. The cache version and revised asset URLs advance to `78.0.0-gen6.3`. The original encounter packs and maps retain their bytes.

### Reproduction and verification

1. Run `dev63-oras-encounters.py` with the saved reference HTML directory and the pinned PKHeX checkout to reproduce `db74/oras-encounter-additions.json`. Repeat with `--include-existing` and pass that output to `gen6-oras-dexnav.py` after its PKHeX argument. Run `gen6-kalos-horde.py` with the same PKHeX checkout to reproduce the Kalos table. Location articles used by the generator are stored in `/workspace/scratch/dev61-source`.
2. `node --test .github/v78/{dev63-data,dev5-offline,map-artwork}.test.cjs` passed 20/20. The Gen VI mobile browser suite passed in all four editions online and offline at 412 CSS px. It covers both Kalos Friend Safaris and the Route 7 Day Care, both Hoenn Route 104 South records, Scorched Slab, New Mauville, Shoal Cave, Meteor Falls, versioned abilities, eight Gyms per game, map search and contextual 6v6 return.
3. The all-map Chromium offline test verified 15 full artwork downloads and 45 offline map and viewport combinations at 360, 412 and 1280 CSS px. It checked the original aspect ratios, complete regular and fullscreen fitting, overlay alignment, zoom and pan, and removal of letterboxing as zoom increases. Maximum measured anchor deviation was 0.00013 canvas px.
4. The worker upgrade test passed with the archived pre-Phase 1 development shell at `/workspace/work/map-phase2/accepted`, including failed essential upgrade retention, retry without an optional map, optional JSON repair and offline reload. Physical-device and Android verification were outside this Web phase.

### Next checkpoint scope

1. Continue with the Hoenn Safari Zone and Victory Road. For each named room or bike-gated quadrant, match edition, species, method and levels against the location article and the appropriate retail encounter rows. Use the parent map coordinate when the artwork has no internal point. Do this before naming the ambiguous Shoal Cave legacy horde floors or remaining anonymous rooms.
2. Extend ORAS Hidden Ability sources to verified native cave and water encounters, horde-only and fishing-only active searches, and event or breeding transfers. Distinguish wild search from inheritance. Expand breeding acquisition only with verified parents, methods, timing and edition restrictions.
3. Reconcile the 11 unresolved Hoenn encounter-area groups, including rotating Mirage categories and aerial encounters, and Kalos roamers against artwork and retail mechanics. Represent moving or conditional destinations accordingly. The inventory still lacks independent retail completion denominators for encounter groups, legal forms, move availability and trainer rosters beyond the eight Gyms and five League entries per edition.
4. Re-run the Gen VI inventory, focused Node tests and the mobile browser cases for each added cohort. Publish another owner-only checkpoint only after the required verification. Stop after the separately scheduled Phase 2 and await owner instructions.

## Phase 1 finished

- Validated Web checkpoint and rollback point: `b523a43d19d999c827b3ef55b6ceb6c25b140647`.
- The owner-only preview v41 serves that exact build stamp. Authenticated checks confirmed five source fingerprints, and anonymous requests returned HTTP 403. [Owner-only development preview](https://tak-dex-v77-development.freeclout8.chatgpt.site/)
- This handoff commit changes only the ledger. Resume from the latest pushed checkpoint after verifying the branch and draft PR #7. The five regional cave sources, retail resource pin, counts, passing tests, and exact next work appear above.
- Phase 1 is finished. No background work or automatic goal continuation is scheduled by this run. Phase 2 is the separately scheduled one-time continuation at 7:45 AM EST on November 29, 2026. Gen VI remains incomplete.

## Immediate continuation after Phase 1

The owner reviewed Phase 1 and authorized immediate work from `f942678`. Phase 2 remains scheduled for 7:45 AM EST in the same workspace and will take over from the latest verified checkpoint once this run has handed off.

- Matched four numbered Safari Zone areas and both Victory Road tables independently to the pinned ORAS retail encounter slots. Added 91 encounter groups per edition, taking visible total groups from 991 to 1,082 in Omega Ruby and 988 to 1,079 in Alpha Sapphire. Of the added groups, 72 per edition have a progression rank. Regional encounter species rose from 225 to 236 and 222 to 233. Safari access separates Acro and Mach Bike use for tall and long grass, including Surf where needed. Shared interior records link to the existing map anchors. [Hoenn Safari Zone](https://bulbapedia.bulbagarden.net/wiki/Hoenn_Safari_Zone) · [Hoenn Victory Road](https://bulbapedia.bulbagarden.net/wiki/Victory_Road_(Hoenn))
- Expanded documented ORAS Hidden Ability sources from 79 to 132 in Omega Ruby and 75 to 128 in Alpha Sapphire. The generator uses the verified edition-specific encounter tables and historical personal data. The new cases cover native cave and water encounters, the Safari grass requirements, direct horde encounters, and fishing species that require active DexNav search in water. Existing sourced examples retain priority. [DexNav mechanics and limitations](https://bulbapedia.bulbagarden.net/wiki/DexNav) · [Horde mechanics](https://bulbapedia.bulbagarden.net/wiki/Horde_Encounter)
- The focused Node suites passed 21/21. The four-edition mobile Chromium suite passed online and offline with Safari Zone, Victory Road and the new Hidden Ability paths tested in both Hoenn games.

### Breeding and map context checkpoint

- Direct, source-checked Egg move parent examples grew from 634 to 864 in X, 622 to 854 in Y, 235 to 424 in Omega Ruby, and 215 to 388 in Alpha Sapphire. All previously documented recipient and move combinations remain. The generator now covers directly obtainable breedable maternal base species with a verified gate through rank 7, including female-only species. It checks compatible historical Egg Groups, actual donor availability, original level-up data and the recipient’s retail Egg move table. Incense, split-species and form-specific cases remain separate review work. [Generation VI breeding mechanics](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_breeding)
- All 11 off-artwork Hoenn encounter categories gained access context, plus the roaming Kalos bird sightings in X and Y. The map can show the encounter information without adding a false marker. Fixed named sites describe nearby landmarks and their soaring conditions. Rotating Mirage destinations and sky encounters remain dynamic. The final Kalos capture stays associated with Sea Spirit’s Den. [Mirage spots](https://bulbapedia.bulbagarden.net/wiki/Mirage_spot) · [Soaring](https://bulbapedia.bulbagarden.net/wiki/Soaring_in_the_sky) · [Sea Spirit’s Den](https://bulbapedia.bulbagarden.net/wiki/Sea_Spirit%27s_Den)
- Focused suites passed 22/22. Chromium verified both Kalos roaming directory entries, the Hoenn Nameless Cavern directory entry in each edition, absence of a false map point, and edition-specific Egg move parent data after an offline reload.

### Legacy forms and machine timing checkpoint

- All 63 shipped X/Y legacy form IDs per edition and all 90 shipped ORAS IDs per edition now have a documented requirement or availability status, up from 39 and 66. This covers the indexed form IDs and does not establish full retail cosmetic, regional pattern or event variant coverage. Eternal Flower Floette is explicitly unreleased in Gen VI. The added notes distinguish battle-only transformations, held-item and fusion mechanics, gendered evolution, size-preserving trade evolution, and version-specific fishing. [X/Y forms](https://www.serebii.net/xy/forms.shtml) · [ORAS forms](https://www.serebii.net/omegarubyalphasapphire/formchange.shtml) · [Gen VI form mechanics](https://bulbapedia.bulbagarden.net/wiki/List_of_Pok%C3%A9mon_with_form_differences)
- Verified machine timing increased from 33 to 77 of 105 records per Kalos version, and from 16 to 77 of 107 per Hoenn version. Sources cover fixed prices, badge and story prerequisites, puzzles, friendship, floor access, tides and transport. Corrected the opening ranks for Slateport’s approach, Route 110 and the affected Mauville routes after verifying that Mr. Briney only sails to Slateport after the Letter is delivered to Steven. Regenerated the Egg move data from the corrected progression without losing any recipient and move combinations. [X/Y machine index](https://pokemondb.net/x-y/tms) · [ORAS machine index](https://www.serebii.net/omegarubyalphasapphire/tmhm.shtml) · [Mr. Briney](https://bulbapedia.bulbagarden.net/wiki/Mr._Briney) · [Trick House](https://bulbapedia.bulbagarden.net/wiki/Trick_House) · [Sea Mauville](https://bulbapedia.bulbagarden.net/wiki/Sea_Mauville)
- The focused Node suites passed 24/24. Chromium exercised the new Shalour and Sea Mauville machine search results, rendered the different Giratina Origin requirements in X and Alpha Sapphire, and reloaded all four Gen VI editions offline. The machine locations shown in Maps use the same verified timing source as acquisition.

### Retail wild locations and rotating Mirage spots

- Added a reproducible comparison with the pinned PKHeX wild slots at the species and parent-location granularity. X and Y each represent 382/382 pairs, including the Route 7 Berry Fields subarea. Omega Ruby and Alpha Sapphire each represent 614/614 after adding the missing lake, sea, hideout, Route 112, Mt. Pyre, Sky Pillar and Sealed Chamber groups. The comparison excludes each edition’s inaccessible opposite hideout. These retail denominators exclude gifts, static encounters, Friend Safari, and event transfers and do not certify every individual method or level. Run `python .github/v78/gen6-retail-wild.py /workspace/work/PKHeX`.
- Reconciled the 32 Mirage cave, forest, island and mountain locations against their individual location articles and checked 110 grouped records per edition against the retail slots. The overlay supersedes matching species and method cohorts in the older pack while preserving its original bytes and retaining unrelated records. Graveler’s Rock Smash level range in the forest west of Route 105 remains unresolved because the location article lists 33–38 and the pinned retail reference does not support level 33. [Mirage spot location index](https://bulbapedia.bulbagarden.net/wiki/Mirage_spot) · [Disputed range](https://bulbapedia.bulbagarden.net/wiki/Mirage_Forest_(west_of_Route_105))
- All three regional comparisons are reproducible using the saved location articles and pinned PKHeX data. ORAS currently displays 1,212 encounter groups per edition including 917 supplemental entries. The 69 plotted encounter parent locations per Hoenn version now include Sealed Chamber through the Route 134 anchor. The new Frillish routes require post-Cave-of-Origin DexNav while surfing, including the editions’ level bounds.
- Focused Node suites passed 25/25. Chromium passed all four Gen VI editions online and offline, with Sea Mauville, Sealed Chamber, and the detailed Mirage Cave Onix names checked in both Hoenn games.
