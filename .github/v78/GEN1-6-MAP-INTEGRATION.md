# Gen I–VI map integration · acceptance ledger

Development branch `v78-database-development` started at `be50ebcfbd876b24f35f9cdfa742d4c7ea308e19` (owner preview v37, draft PR #7). The GitHub repository is public. The code and evidence below are a local acceptance checkpoint. The private hosted preview and PR #7 remain at the previous checkpoint while permission to publish the new imagery is unverified.

| Requirement | Status | Verification and remaining work |
| --- | --- | --- |
| M01 · Inventory and edition mapping | **Pass locally** | Four replacement ZIPs passed CRC validation. All 11 original images passed decoding and dimension checks. The inventory records the actual files received, not the hash of the original combined archive. 20 added or upgraded edition maps and four preserved Unova editions share 15 distinct images. |
| M02 · Calibration | **Partial** | 298 measured features across the new artworks, including 162 towns or cities, 74 route paths and 62 landmarks. Representative town, route and landmark captures exist for each artwork. Routes with no calibrated path and unplaced landmarks stay in the directory where source data exists. Complete visual validation of all 298 anchors and full location coverage remain open. |
| M03 · Interactions | **Partial** | Selection, route touch targets, two-finger pinch, fullscreen, zoom, Reset, search, Kalos Earthquake acquisition and honest Sevii and Mirage Cave fallbacks verified. Chromium confirmed established Black 2 Pokédex, TM/HM and tutor return flows. New-region NPC, service and item coverage only uses established sources. Navigation from every source panel in every new edition was not exercised. |
| M04 · Offline storage | **Partial** | The first screen and hidden saved-team map selection requested no new artwork. Tests verified pack download via Offline Data, size metadata, partial status, confirmation and removal. With outbound network disabled, previously downloaded Red/Blue, Yellow and Kalos artwork rendered after reload. The shared Red/Blue file survived removal of one receipt, and the dedicated map cache could be cleared. Existing-worker rollback, upgrade and preservation of seeded encounter caches passed. Full populated reference/artwork pack upgrades and download of all 11 offline map files were not exercised. |
| M05 · Mobile performance | **Partial** | Chromium covered widths of 360 and 412 CSS px in both themes and 1280 px in dark mode. Regular bitmap proportions match the source. Fullscreen retains the accepted slice/pan behavior. Largest viewport canvas measured 3,040,560 pixels under the six-million-pixel cap, and original assets remained at full resolution. Yellow reached its painted and selected state in 250–699 ms across the tested browser profiles. Red took 268–787 ms. These end-to-end times include loading, decoding and rendering. Decoded process memory and physical Samsung/Android validation remain untested. |
| M06 · Regression and delivery | **Partial** | 13 focused Node checks, 84 per-edition Chromium viewport checks, 11 representative route touch and landmark checks, shared contextual checks and the worker regression passed. The local artwork and its derivative captures stay outside Git. Hosted acceptance is blocked pending permission for the 11 images and confirmation of the permitted owner-only destination. No production, main or Android changes. |

## Edition inventory

Each new path is relative to the application, with the first 12 hexadecimal digits of its SHA-256 as the version parameter. Shared editions reference the same file, and the local feature opt-in controls whether the expanded catalog replaces the previous map selector. Outside the opted-in preview, Emerald retains the Hoenn schematic and Platinum retains its existing bitmap.

| Editions | Before | Full-resolution original | Bytes | Measured anchors for review |
| --- | --- | --- | ---: | --- |
| Red, Blue | Unavailable | `map-artwork/Gen1_Red_Blue.png` · 7520 × 6400 | 12,031,478 | Pallet Town · Route 1 · Seafoam Islands |
| Yellow | Unavailable | `map-artwork/Gen1_Yellow.png` · 8192 × 8192 | 4,999,493 | Pallet Town · Route 1 · Seafoam Islands |
| Gold, Silver, Crystal | Unavailable | `map-artwork/Gen2_GSC.jpg` · 5124 × 2026 | 2,749,964 | New Bark Town · Route 43 · Lake of Rage · Pewter City in Kanto |
| Ruby, Sapphire | Unavailable | `map-artwork/Gen3_Ruby_Sapphire.jpg` · 5074 × 2724 | 7,571,658 | Littleroot Town · Route 117 · Granite Cave · Battle Tower |
| Emerald | Hoenn schematic | `map-artwork/Gen3_Emerald.jpg` · 5074 × 2724 | 7,504,661 | Littleroot Town · Route 117 · Granite Cave · Battle Frontier |
| FireRed, LeafGreen | Unavailable | `map-artwork/Gen3_FRLG.jpg` · 3629 × 3581 | 4,976,364 | Pallet Town · Route 4 · Mt. Moon · Sevii data-only |
| Diamond, Pearl | Unavailable | `map-artwork/Gen4_Diamond_Pearl.jpg` · 4881 × 3277 | 10,869,091 | Twinleaf Town · Route 202 · Lake Verity |
| Platinum | sinnoh-platinum-game-map.png, 3000 × 3000 | `map-artwork/Gen4_Platinum.jpg` · 4881 × 3277 | 10,811,719 | Twinleaf Town · Route 202 · Lake Verity |
| HeartGold, SoulSilver | Unavailable | `map-artwork/Gen4_HGSS.jpg` · 6933 × 2308 | 8,199,654 | New Bark Town · Route 43 · Lake of Rage · Pewter City in Kanto |
| X, Y | Unavailable | `map-artwork/Gen6_XY.jpg` · 4111 × 3892 | 9,580,190 | Lumiose City · Route 22 · Santalune Forest |
| Omega Ruby, Alpha Sapphire | Unavailable | `map-artwork/Gen6_ORAS.jpg` · 5140 × 3112 | 9,178,575 | Littleroot Town · Route 117 · Battle Resort |
| Black | Existing | `unova-black-v78.jpg` · 4557 × 3510 | Preserved | Striaton City |
| White | Existing | `unova-white-v78.jpg` · 4557 × 3510 | Preserved | Striaton City |
| Black 2 | Existing | `unova-black-2-v74.jpg` · 4469 × 3579 | Preserved | Striaton City, Village Bridge |
| White 2 | Existing | `unova-white-2-v74.jpg` · 4469 × 3579 | Preserved | Striaton City |

The four incoming archives contained 88,472,847 bytes of artwork after extraction. Existing artwork credits are preserved in the original bytes, including the printed MewMaps mark on the nine Gen II–VI originals. Red/Blue and Yellow are owner-supplied stitched alternatives, with creator and redistribution terms unconfirmed. The ZIPs establish delivery provenance. They establish no redistribution terms. Dedicated Sevii artwork remains outside scope.

### Original files

| Original | SHA-256 |
| --- | --- |
| Gen1_Red_Blue.png | `19dfcd082fcfb9a2e4fe01b998aea58f4ae42d82fa4d526f279743bc2b5d62e2` |
| Gen1_Yellow.png | `0d1bcde8148f3ab7a94c09090864e8c181938b789da0737dd07e989fa6c3f21b` |
| Gen2_GSC.jpg | `d8b215772749bd973e34f5cc58f0f54206a90256384324a6db0d07586f487fd0` |
| Gen3_Emerald.jpg | `ce347ca87d541b9973eb63910ec80069b768dab7765454f2878f7a20c4a70127` |
| Gen3_FRLG.jpg | `029c3ff00d8ed33b5fe4be5f3e84c7161a7458a91f78c46f0100c729e75451b1` |
| Gen3_Ruby_Sapphire.jpg | `4ec718d0bf314b218bc7f068837b1f972c6fe93e41cb285a8b6910b46cba281e` |
| Gen4_Diamond_Pearl.jpg | `a0abf9b8cc3f522902730ea0c319ee1a666b81c1b33fb953568f2808635ffe5d` |
| Gen4_HGSS.jpg | `691a99ca036245a32314fd9d550628d5ccc607dd2a6e702db9ce160f0af6f250` |
| Gen4_Platinum.jpg | `f2745d8abbe3f8cc1ed59b6ef88075b388f591b8dc79b0fc47fc7d84beef94ea` |
| Gen6_ORAS.jpg | `446e2a1ce06e2d294272d9857ac6816df198ac3dcdac98baef9d7867127ce38a` |
| Gen6_XY.jpg | `e7c560031b6b4abe1d7878c268c6fb6e69306c8d0234f3b3b053009946a7ebf5` |

| Preserved source | Verified SHA-256 |
| --- | --- |
| Black | df4e6a961841bf2748cbec62dbcaeaf6cf0ebd2c508f9e10b6386ee7504f3884 |
| White | 5b9ef567b10500ca4a371ae5ac0d7b7d1dffbe1d42dbe5df72fcebaab940889c |
| Black 2 | 7d37e13456d0dfe97e74226b02b88a37f780e4ca8ab9706ce53bc2ffad21574c |
| White 2 | baaf6bed2c7a4638ff1fb299f0b100a574d52e28f94952623281c441b8d5865d |

## Rendering, storage and checkpoints

The Gen V bitmap layer and SVG transform are shared. The new maps use coordinates from their individual artwork. A route tested between Jubilife and Sandgem initially selected the nearby town because its pointer target overlapped the short path. New artwork now uses the Gen V hit radius, and the touch regression verifies both Sinnoh maps. The renderer retains full-detail source pixels, uses one active decoded new artwork per map page, and clears it on a different artwork or when leaving Maps. Region masks and coordinates for the existing Unova maps were preserved. Printed backgrounds or empty stitched areas are part of the source and remain visible.

The new offline cache stores one hash-validated bitmap per artwork and a receipt per edition. Existing packs without a receipt become partial when that edition requires the optional map. Data-only locations never borrow old overlay coordinates. Map artwork installs independently of shell startup. The prior shell and the normal team, plan, preferences and encounter stores retain their existing schemes.

- Baseline and rollback checkpoint `be50ebcfbd876b24f35f9cdfa742d4c7ea308e19`.
- Artwork and renderer intake checkpoint `ec3a6b1`.
- Map and offline implementation `085b92e`.
- Tested application checkpoint `6667fb03fd06ddcb88bb3b0530f78d66a2c44d42`. Shell cache identifier `takdex-v78.0.0-map.1`.
- Application files changed are `app.js`, `index.html`, `map-artwork.js`, `maps.js`, `styles.css` and `sw.js`. Existing `db74/` records, acquisition data and production artwork are unchanged.

The local captures and logs are in `/workspace/work/map-integration-preflight/` on this workspace. `final-rendered/` contains 52 candidate screenshots named by edition and viewport or feature. The earlier Gen V captures and `gen5-baseline.log` are the before evidence. The owner-provided artwork and visual QA captures are kept out of the public asset list.

The reproducible loopback preview is served by `map-integration-local.py` with the separately retained originals. The Chromium map and Offline Data suites run against that server. The Node artwork suite optionally verifies the original bytes by reading `TD_MAP_ORIGINALS`. No hosting upload is required to reproduce these checks.
