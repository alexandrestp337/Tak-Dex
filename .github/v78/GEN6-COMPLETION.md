# Gen VI completion ledger and paused checkpoint

Resume on `v78-database-development` from the commit containing this ledger. The accepted development baseline and live owner preview v39 are still `c6973155d4edc418d3cd07e436a8ce11e188b18a`. Development is paused at the owner's direction. Gen VI remains incomplete and Gen I awaits explicit owner acceptance of Gen VI.

## Work secured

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

## Exact resume steps

1. Recheck local HEAD and the remote before editing. Run `node .github/v78/gen6-inventory.cjs` and compare with `node .github/v78/gen6-inventory.cjs c697315`. Regenerate cross-checks using the local references in `/workspace/scratch/dev61-source` and PKHeX `a5311f9` in `/workspace/work/PKHeX`. The reviewed Safari HTML is preserved as `gen6-friend-safari-reviewed.html` in the reference directory.
2. On the local map preview, check that Route 104 South opens the southern encounter records in both ORAS editions and that Friend Safari links resolve to Kiloude City in X and Y. Check the new ORAS encounter additions after an offline reload. These browser checks were pending at pause.
3. Continue with source-checked ORAS DexNav Hidden Abilities, then named Shoal Cave tide rooms and remaining named cave cohorts. Keep anonymous rooms unresolved until an independent reference matches their species, method, levels, and floor. Extend the measurable retail denominator for trainers, forms and remaining map destinations before claiming completion.

There is no repository or tooling blocker to resuming. Conflicting retail sources and uncertain room or access mappings still limit those individual records. Do not resume research, implementation, broader testing, packaging, publication or Gen I until the owner lifts the pause.

## Phase 1 verification checkpoint

- Chromium at a 412 CSS-pixel mobile viewport opened Route 104 South, Scorched Slab and New Mauville for both Hoenn editions, and Friend Safari from Kiloude for both Kalos editions. It also exercised all eight Gyms per edition, map search, and selected contextual 6v6 return paths.
- The offline reload initially reproduced an Alpha Sapphire race. The Maps cached lookup received the raw encounter pack and could overwrite the already enriched New Mauville records. Maps now uses the same supplement merger for the saved pack. All four edition runs passed after downloading their maps and encounter packs and reloading offline.
