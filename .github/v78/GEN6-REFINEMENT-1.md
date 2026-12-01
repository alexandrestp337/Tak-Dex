# Gen VI targeted refinement 1

Baseline `7dbe3dfcde371abcc5ed307d3a0fefb0071234ea` on `v78-database-development`, private preview v35 and draft PR #7. This batch closes the verified lower Route 22 flower and TM26 access gaps in X and Y. The prior [DEV6.1](DEV6.1.md), [DEV6.2](DEV6.2.md), [DEV6.3](DEV6.3.md) and [DEV7.1](DEV7.1.md) inventories continue to govern the remaining encounter, breeding and move timing gaps.

## Accepted records

- In X and Y the lower yellow-flower patch requires Surf and Waterfall. Field use of Waterfall requires the Iceberg Badge. Eight existing direct encounter groups now have rank 8 in each edition. The cohort is Azumarill, Bibarel, Diggersby, Dunsparce, Farfetch’d, Litleo, Psyduck and Riolu. The upper walking path remains at rank 0. The sources confirm the same patch and species in both editions. Existing encounter levels and alternative methods are unchanged. [Kalos Route 22 field access and encounters](https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_22#Trivia) · [PokémonDB encounter table](https://pokemondb.net/location/kalos-route-22) · [Waterfall field-use badges](https://bulbapedia.bulbagarden.net/wiki/Waterfall_(move)#Outside_of_battle)
- In X and Y, TM26 Earthquake is in the lower section of Route 22 and also requires Strength. The location and its rank-8 requirement now resolve through the existing machine provider. Omega Ruby and Alpha Sapphire still identify Seafloor Cavern. [Route 22 item requirements](https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_22#Items) · [PokémonDB X/Y TM list](https://pokemondb.net/x-y/tms)

| Edition | Bundled groups | Timed before → after | Conditional or partial after | Changed machine records |
| --- | ---: | ---: | ---: | ---: |
| X | 947 | 502 → 510 | 437 | 1 |
| Y | 946 | 502 → 510 | 436 | 1 |
| Omega Ruby | 407 | 212 → 212 | 189 | 0 |
| Alpha Sapphire | 407 | 212 → 212 | 189 | 0 |

The ORAS figures describe the original bundle and exclude the six rows per edition already filtered at display time and the separate 401/398 supplemental groups. A comparison of every grouped row against DEV7.4 found exactly the 16 expected timing changes. The focused test checks the exact species cohort without duplicates, the unchanged early grass, unknown water subareas, unknown conditions and edition isolation.

## Verification and continuation

- **Pass** · 11 Node tests for Gen VI data, version isolation and worker manifest integrity.
- **Pass** · X at 360 px dark and Y at 412 px light. Chromium followed the usual Pokédex and TM/HM Checker paths, verified both Riolu methods and TM26, and reloaded the provider offline.
- **Pass** · Four existing DEV6.2 Chromium runs across both mobile widths and themes. The older Egg fixture assertions now inspect the DEV7.4 Pokédex disclosure.
- **Pass** · Worker upgrade/rollback with populated Red and Blue packs, independent removal and clear-all. The focused tests read the new Gen VI requirements offline. No physical cartridge or Android test was performed.

The shared provider is the only changed data file. `index.html` and `sw.js` change only the provider cache URL and shell namespace. The original `db74/` files, Pokédex and Planner templates, approved visual standard and storage code are byte-identical. Sources were retrieved November 28, 2026.

The bounded flower and TM cohort is complete for the bundled records. Continue later with Route 22 Surf and fishing subareas, then first entry and off-path methods on Route 21, followed by ORAS cave-room and sea-route gates. Differences such as the upper level listed for yellow-flower Psyduck in the pinned bundle and PokémonDB remain open for an encounter-level audit. Preserve the existing ranges pending reconciliation. No full retail or Gen VI completeness claim is made.
