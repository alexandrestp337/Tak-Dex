# Gen VI targeted refinement 2

Baseline `5a0fce784764729e0f75ed1bbb7f084ff55c5915` on `v78-database-development`. This increment is limited to Kalos Routes 21 and 22.

## Verified changes and evidence

StrategyWiki describes entering the southeast river with Surf before descending the waterfall. The independent ArrPeeGeeZ walkthrough identifies that upper water near the Victory Road entrance and lists Psyduck and Azumarill under Route 22 Surf. PokémonDB corroborates the two Surf encounters in both X and Y. The established field-use gate is the Rumble Badge. The provider now times those two existing grouped Surf records at rank 3 in each edition and displays the upper-river instruction even when an earlier route is preferred. The records do not imply that the lower river is accessible before Waterfall. [Upper and lower river navigation](https://strategywiki.org/wiki/Pok%C3%A9mon_X_and_Y/Route_22) · [Route 22 walkthrough and species](https://www.arrpeegeez.com/2022/08/pokemon-x-and-y-walkthrough-part-4.html) · [Edition-specific encounter table](https://pokemondb.net/location/kalos-route-22) · [Surf field-use requirement](https://bulbapedia.bulbagarden.net/wiki/List_of_TM_and_HM_locations_in_Generation_VI)

| Edition | Route 22 timed Surf | Overall timed groups | Earlier walking, yellow flowers, and TM26 |
| --- | ---: | ---: | --- |
| X | 0 → 2 | 510 → 512 | Unchanged |
| Y | 0 → 2 | 510 → 512 | Unchanged |
| Omega Ruby and Alpha Sapphire | Outside scope | Unchanged | Existing locations preserved |

Each X/Y edition keeps its eight rank-0 walking groups, eight rank-8 yellow-flower groups, and the batch 1 TM26 Strength requirement. No fishing, Route 21, or raw encounter rows changed.

## Unresolved

- Route 22 Old, Good and Super Rod tables are edition-scoped, but the references do not locate the first accessible casting tile for each bundled group. Existing method notes remain. [Serebii Route 22](https://www.serebii.net/pokearth/kalos/route22.shtml)
- Route 21 walkthroughs describe the normal approach from Snowbelle after Wulfric, but that itinerary alone does not establish an access gate. A player report describes reaching the route earlier in X. Earliest west-gate access remains unconfirmed in both editions, and no badge rank has been assigned to any Route 21 method. A targeted retail check of Snowbelle's west exit before Wulfric in each edition is the next evidence needed. [Walkthrough sequence](https://www.thonky.com/pokemon-x-y/derniere-way) · [Earlier X entry report](https://www.reddit.com/r/ProfessorOak/comments/gu2oor/) · [Route 21 encounter tables](https://www.serebii.net/pokearth/kalos/route21.shtml)

Only the acquisition provider, cache metadata and targeted tests changed. The visual standard, raw packs, production and Android remain on their prior baselines.

## Acceptance evidence

- 11 Node tests passed across Gen VI records and offline metadata. The route fixture verifies both species per edition, earlier walking, yellow flowers, TM26, untouched fishing and Route 21 timing, and edition isolation.
- Focused Chromium passed in X at 360 px dark and Y at 412 px light. It checked the rendered Pokédex and TM/HM Checker, the Planner availability engine at two and three badges using the Surf-only route fixture, and offline reload.
- All four legacy DEV6.2 Chromium runs passed. A worker update from batch 1 retained populated Red and Blue packs, supported individual removal and clear-all, and passed rollback and offline reload checks.
- No physical cartridge validation was performed. This checkpoint completes the supported upper-Surf change. Route 21 first entry and Route 22 fishing remain open.
