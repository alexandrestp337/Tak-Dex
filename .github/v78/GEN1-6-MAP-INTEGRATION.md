# Gen I–VI map integration · acceptance ledger

Development branch `v78-database-development` started at `be50ebcfbd876b24f35f9cdfa742d4c7ea308e19` (owner preview v37, draft PR #7). The repository is public. The owner authorized committing all 11 supplied originals to the development branch, updating draft PR #7, and publishing the existing owner-only preview. Redistribution rights remain unverified. Technical acceptance below and the owner’s publication authorization are separate. Main and production are outside this release.

| Requirement | Status | Verification and remaining work |
| --- | --- | --- |
| M01 · Inventory and edition mapping | **Pass locally** | Four replacement ZIPs passed CRC validation. All 11 original images passed decoding and dimension checks. The inventory records the actual files received, not the hash of the original combined archive. 20 added or upgraded edition maps and four preserved Unova editions share 15 distinct images. |
| M02 · Calibration | **Pass for integrated coverage** | Reviewed numbered overlays against all 11 supplied originals and corrected misplaced features. The final catalog contains 297 mapped features, including 162 towns or cities, 73 route paths and 62 landmarks. The browser checked each catalog point or route vertex against its corresponding painted bitmap at all three viewport widths. Unplaced features retain directory fallback where source data exists. |
| M03 · Interactions | **Partial** | Selection, route touch targets, two-finger pinch, fullscreen, zoom, Reset, search, Kalos Earthquake acquisition and honest Sevii and Mirage Cave fallbacks verified. Chromium confirmed established Black 2 Pokédex, TM/HM and tutor return flows. New-region NPC, service and item coverage only uses established sources. Navigation from every source panel in every new edition was not exercised. |
| M04 · Offline storage | **Pass for map images** | 15 explicit downloads totaling 120,051,367 bytes passed SHA-256, byte length and MIME verification, then rendered at 360, 412 and 1280 CSS px with the network disabled. Shared-edition removal, clear, missing-map fallback, Offline Data UI, worker upgrade and rollback also passed. Full Pokémon reference pack delivery remains outside this image check. |
| M05 · Viewport and performance | **Pass in Chromium** | 45 offline viewport runs measured regular meet, fullscreen slice, zoom/pan and reset. Canvas coverage showed no renderer gaps. Original borders and transparency remain. Four Unova images matched the accepted build in regular and fullscreen geometry and sampled pixels. Largest catalog anchor displacement under pan/zoom was 0.0008 CSS px. Physical Samsung and native WebView validation remain open. |
| M06 · Regression and delivery | **Pass for the Web candidate** | 14 Node checks passed. The local checkpoint includes exact original bytes and reviewed captures. Deployments for public production and native Android are outside scope. |


## Edition inventory

Each new path is relative to the application, with the first 12 hexadecimal digits of its SHA-256 as the version parameter for new maps. Unova retains its accepted URLs. Shared editions reference the same file, and the local feature opt-in controls whether the expanded catalog replaces the previous map selector. Outside the opted-in preview, Emerald retains the Hoenn schematic and Platinum retains its existing bitmap.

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

The four incoming archives contained 88,472,847 bytes of artwork after extraction. `Maps Tak-Dex.zip` supplied both Gen I maps and ORAS. `map tak 2.zip` supplied GSC, FRLG and Ruby/Sapphire. `map tak 3.zip` supplied HGSS, Platinum and X/Y. `Map tak 4.zip` supplied Emerald and Diamond/Pearl. Existing artwork credits are preserved in the original bytes, including the printed MewMaps mark on the nine Gen II–VI originals. Red/Blue and Yellow are owner-supplied stitched alternatives, with creator and redistribution terms unconfirmed. The ZIPs establish delivery provenance. They establish no redistribution terms. Dedicated Sevii artwork remains outside scope.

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

The new offline cache stores one hash-validated bitmap per artwork and a receipt per edition. Existing packs without a receipt become partial when that edition requires the optional map. Data-only locations never borrow old overlay coordinates. Map artwork installs independently of shell startup. Explicit Unova downloads use the same per-edition receipts and preserve the original lazy runtime cache fallback. A normal image request still reads the verified pack during an offline reload with HTTP caching disabled. Only explicit pack downloads bypass that verified entry for repair. The prior shell and the normal team, plan, preferences and encounter stores retain their existing schemes.

- Baseline and rollback checkpoint `be50ebcfbd876b24f35f9cdfa742d4c7ea308e19`.
- Artwork and renderer intake checkpoint `ec3a6b1`.
- Map and offline implementation `085b92e`.
- Initial local acceptance checkpoint `70a6a96`.
- Recalibrated artwork and offline implementation `e7a76fd19205d809fd28fd00c98a3ed84b588398`. Shell cache identifier `takdex-v78.0.0-map.2`.
- Application files changed are `app.js`, `index.html`, `map-artwork.js`, `maps.js`, `styles.css` and `sw.js`. Existing `db74/` records, acquisition data and production artwork are unchanged.

## Reproduce and hand off to Android V12

Run `python .github/v78/map-integration-local.py` from the checkout and open `http://127.0.0.1:8940/`. The launcher enables the same 24-edition catalog as the owner preview and serves the byte-identical tracked originals over loopback. Plain Web builds keep the prior Emerald and Platinum options unless their host opts in. The numbered [artwork overlays](map-evidence/alignment), [offline fullscreen captures](map-evidence/offline), [Chromium trace](map-evidence/browser.log) and [Offline Data UI result](map-evidence/pack-ui.log) are excluded from deployed site files.

For Android V12, carry forward the committed map files and registry as a matched set and verify their recorded SHA-256 values after packaging. The current app unregisters Web service workers in Capacitor, so native asset delivery and native persistence need independent validation. Verify decode and pinch/pan on the target Samsung handset, especially the 8192 × 8192 Yellow artwork. No native implementation or native acceptance was performed here.

## Square viewport continuation

The [square viewport and Gen VI acceptance ledger](MAP-SQUARE-GEN6.md) supersedes the original fullscreen slice geometry in this checkpoint. It records the FireRed size reference, the shared aspect-preserving camera, and the generation-completion standard for verified interactive map coverage.
