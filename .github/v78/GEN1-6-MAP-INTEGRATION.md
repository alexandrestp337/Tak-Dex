# Gen I–VI map integration · intake checkpoint

Baseline `be50ebcfbd876b24f35f9cdfa742d4c7ea308e19`, `v78-database-development`, draft PR #7, owner-only preview v37. The GitHub repository is public. This checkpoint is local pending the input archive and a rights review.

## M01 · Partial · Edition and artwork inventory

The planned filenames and sizes come from the owner's assignment. Each pending file still needs byte, image, rights and landmark verification before integration. The original archive is 85,555,221 bytes according to the assignment, with expected SHA-256 `8b83ebe500feb37db6779ed4379784be4c9dcc7594776e72c42c6f55c586fe92`. The attachment transfer accepts up to 32 MiB and no workspace copy of the archive was found.

| Editions | Accepted baseline | Target source | Pixel dimensions |
| --- | --- | --- | --- |
| Red, Blue | Map unavailable | Gen1_Red_Blue.png | 7520 × 6400 |
| Yellow | Map unavailable | Gen1_Yellow.png | 8192 × 8192 |
| Gold, Silver, Crystal | Map unavailable | Gen2_GSC.jpg, combined Kanto/Johto | 5124 × 2026 |
| Emerald | Hoenn schematic | Gen3_Emerald.jpg | 5074 × 2724 |
| FireRed, LeafGreen | Map unavailable | Gen3_FRLG.jpg, Kanto only | 3629 × 3581 |
| Ruby, Sapphire | Map unavailable | Gen3_Ruby_Sapphire.jpg | 5074 × 2724 |
| Diamond, Pearl | Map unavailable | Gen4_Diamond_Pearl.jpg | 4881 × 3277 |
| HeartGold, SoulSilver | Map unavailable | Gen4_HGSS.jpg, combined Kanto/Johto | 6933 × 2308 |
| Platinum | sinnoh-platinum-game-map.png, 3000 × 3000 | Gen4_Platinum.jpg | 4881 × 3277 |
| Black | unova-black-v78.jpg | Preserve current source | 4557 × 3510 verified |
| White | unova-white-v78.jpg | Preserve current source | 4557 × 3510 verified |
| Black 2 | unova-black-2-v74.jpg | Preserve current source | 4469 × 3579 verified |
| White 2 | unova-white-2-v74.jpg | Preserve current source | 4469 × 3579 verified |
| Omega Ruby, Alpha Sapphire | Map unavailable | Gen6_ORAS.jpg | 5140 × 3112 |
| X, Y | Map unavailable | Gen6_XY.jpg | 4111 × 3892 |

The owner identifies Gen I images as alternative stitched artwork. Attribution and redistribution for all incoming assets are pending inspection. Sevii is intentionally outside the artwork inventory. Preserve any existing data-only destinations.

| Preserved source | Verified SHA-256 |
| --- | --- |
| Black | df4e6a961841bf2748cbec62dbcaeaf6cf0ebd2c508f9e10b6386ee7504f3884 |
| White | 5b9ef567b10500ca4a371ae5ac0d7b7d1dffbe1d42dbe5df72fcebaab940889c |
| Black 2 | 7d37e13456d0dfe97e74226b02b88a37f780e4ca8ab9706ce53bc2ffad21574c |
| White 2 | baaf6bed2c7a4638ff1fb299f0b100a574d52e28f94952623281c441b8d5865d |

## M02–M06 · Verified baseline and outstanding integration

| Requirement | Status | Evidence or continuation |
| --- | --- | --- |
| M02 · Calibration | Blocked for new maps | Calibrate against actual artwork before assigning any coordinates. The existing four editions retained Striaton City selection in all tested viewport cases. Exhaustive artwork alignment has not been tested. |
| M03 · Interaction | Partial | Existing Village Bridge, tutor, TM and HM contextual navigation and fullscreen return passed in the shared Chromium suite. Existing Unova selection survived zoom. New artwork actions and links remain untested. |
| M04 · Offline | Partial | All four current maps loaded after an offline reload at each measured width, with previously warmed caches. New shared-artwork pack ownership, explicit download and upgrade validation require the actual assets. |
| M05 · Performance | Partial | Gen V canvas snapshots were 2,656,800 pixels at 360 CSS px and DPR 3, 1,351,360 at 412 px and DPR 2, and 1,049,600 at 1280 px and DPR 1. These are allocations, not latency or device results. Decode, switching and mobile performance of the new artwork remain untested. |
| M06 · Regression and delivery | Partial | 24 existing-map Chromium cases passed. No renderer, data, cache, asset, Android or hosted change was made. New map acceptance, PR updates and preview remain pending. |

Git history `d18bd14`, `f23d159`, `3a97d5a` and `6c19d80` establishes the shared rendering baseline. `maps.js` draws from the full-resolution source into a viewport-sized high-DPI canvas and uses the same transform for SVG hit targets. Keep regular meet, fullscreen slice, and multi-location meet fitting aligned between both layers. Preserve the theme-colored canvas fill and its clipping geometry. The visual register's VIS-14 filter redesign remains separate.

Once the archive is accessible, verify its hash and safe extraction first. Use that verified inventory to calibrate the new maps and then validate shared offline pack handling, all editions, and permitted owner-only publication. Local Chromium captures and logs are under `/workspace/work/map-integration-preflight/`.
