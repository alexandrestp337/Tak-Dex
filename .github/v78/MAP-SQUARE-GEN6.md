# Universal map camera and Gen VI coverage

Development resumes from private preview v38 and checkout `2c30e0f` on `v78-database-development`. This checkpoint retains all original artwork files and checksums. The internal renderer checkpoint is `1f9a9a5`. Main and public production are outside scope.

## Phase 1 · Square viewport and alignment

| Requirement | Verification |
| --- | --- |
| FireRed as the size reference | At 360 CSS px, the accepted viewport measured 316 × 311.8125 CSS px. The candidate uses the same 316 CSS px width and makes the height equal to the width. The responsive layout sets that same square geometry for all 15 bitmaps. |
| Complete artwork at opening and minimum zoom | Bitmap maps use centered aspect-preserving fit in regular mode and fullscreen. Pan is constrained independently on each axis so a smaller image remains centered until that axis fills. Reset and repeated zoom-out both restore the full artwork. |
| Empty space at minimum zoom | The previous renderer clipped regular-mode drawing to the initial image rectangle. This permanently limited its drawing area while zooming. The bitmap now clips to the viewport. Zoom increases image coverage until all renderer margins disappear. Printed borders and intrinsic transparency are preserved. |
| Alignment | Canvas, SVG pins, road hit paths, pointer coordinates and focus labels use the same camera. Black and White retain their accepted normalized anchor percentages in a viewBox matching the exact native artwork aspect ratio. |
| Interactions and offline | Existing selection, map search, route hit targets, pinch, offline storage and contextual Back remain in place. Returning from a Gen VI Gym battle restores the freed bitmap with the previous map selection and viewport. |

## Phase 2 · Verified X/Y and ORAS progress

| Region, both editions | Numbered routes | Gym entries | NPCs and services | Mapped features |
| --- | ---: | ---: | ---: | ---: |
| X / Y | 22 | 8 | 9 | 61 |
| Omega Ruby / Alpha Sapphire | 34 | 8 | 8 | 80 |

- Added 29 ORAS route targets to cover all 34 numbered routes at regional scale. Added 17 compared-to-artwork ORAS landmark targets, including Petalburg Woods, Safari Zone, Shoal Cave, Sea Mauville and the Sealed Chamber. A line is a clickable regional segment, not an assertion about the full route boundary or earliest access. Route 104 still needs individually verified southern and northern subarea targets. Existing encounter and TM/HM records now resolve to many newly placed locations. [ORAS location reference](https://www.serebii.net/pokearth/hoenn/) · [ORAS TM/HM catalog](https://pokemondb.net/omega-ruby-alpha-sapphire/tms)
- Added all 16 regional Gym targets linked to existing first-challenge trainer presets. Badge, leader and edition are searchable. The artwork’s Gym symbol or unambiguous building sets the clickable target. The Cyllage gym target follows the actual coastal city between Routes 8 and 10. The original X/Y artwork prints a second “Santalune City” label there. Added Tower of Mastery as a separate Shalour landmark. [X/Y Gyms](https://pokemondb.net/x-y/gymleaders-elitefour) · [ORAS Gyms](https://pokemondb.net/omega-ruby-alpha-sapphire/gymleaders-elitefour) · [Tower of Mastery](https://bulbapedia.bulbagarden.net/wiki/Tower_of_Mastery)
- Added version-specific services and rod acquisitions, including the two Move Reminders, the Route 16 Fishing Shack, the Route 118 fisherman, Name Raters, Move Deleters and Hidden Power checks. NPCs within a town or route use that verified map area and retain their more precise in-game descriptions. The paired ORAS hideouts share the verified artwork destination at Lilycove. TM97 keeps the correct edition-specific hideout name. [X/Y NPC sources](https://www.serebii.net/xy/useful.shtml) · [ORAS NPC sources](https://www.serebii.net/omegarubyalphasapphire/useful.shtml) · [Old Rod](https://bulbapedia.bulbagarden.net/wiki/Old_Rod) · [Good Rod](https://bulbapedia.bulbagarden.net/wiki/Good_Rod) · [Super Rod](https://bulbapedia.bulbagarden.net/wiki/Super_Rod) · [Friend Safari](https://bulbapedia.bulbagarden.net/wiki/Friend_Safari)

### Generation-completion criterion

**Gen VI remains in progress.** Mark a generation complete only when every verified city, Gym, numbered route, landmark, and gameplay-relevant NPC, service or acquisition site is reachable through the correct edition’s map or a clearly labeled verified parent area. A target needs artwork-backed placement, source-backed edition and access information where known, applicable database links, and interaction and offline checks. Keep unverified locations and gates open without inventing coordinates or requirements. Remaining Gen VI work includes finer route subareas and cave entrances, remaining specialized NPCs and version-dependent acquisition sites, Mirage locations, and the previously open Kalos Route 21 and Route 22 fishing timings.

## Evidence

Application cache `takdex-v78.0.0-map.4`. Physical Samsung and Android WebView checks remain outside the browser result.

- 45 geometry checks passed after verified downloads and a network-disabled reload at 360, 412 and 1280 CSS px. All 15 artworks remained fully visible at minimum zoom and covered 100% of the viewport at maximum zoom. The greatest measured difference between bitmap and overlay projection across the 698 active target rows was 0.00013 CSS px. [Numeric trace](map-evidence/square-fit/offline.log) · [Fullscreen screenshots](map-evidence/square-fit)
- The mobile interaction suite passed across all 24 editions. The four Gen VI edition checks covered all eight gyms per edition, first-challenge 6v6 navigation and return, rod and service search, and the edition-correct TM97 destination. [Map interaction checks](map-evidence/square-fit/interactions.log) · [Gen VI checks](map-evidence/square-fit/gen6.log)
- 14 Node checks passed, along with the Offline Data controls and service-worker upgrade/rollback checks. [Node results](map-evidence/square-fit/node.log) · [Offline Data result](map-evidence/square-fit/pack-ui.log) · [Worker result](map-evidence/square-fit/worker.log)
