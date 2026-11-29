# V78 Planner Correction RC2 acceptance ledger

Started from owner-only preview v55 at `4ea9c28fefada1a2ff7900e7c941dd4d4d1b657b` on `v78-database-development`, draft PR #7. Production `main` was `0db535bd8b3c3945052489f75997e1d4987669d9`.

## Root causes and corrections

- The v55 card could look ahead to the Final form while the editor title chose only the active moveset stage. Long-press navigation used a third interpretation of the same slot. Card, title and Pokédex actions now use the same resolved pair. Pending Pignite → Emboar and Psyduck → Golduck are shown in both stages. Once the assigned Pokémon reaches its Final form, both stages show that species alone. During and Final retain their separate moves and acquisition rules.
- An unowned legacy plan could carry an earlier species in its selected acquisition route without a During target ID. The card required an explicit stage target to draw two forms, so it showed a single Growlithe in During and a single Arcanine in Final. Both now show Growlithe → Arcanine, the Fire Stone and both Pokédex options. Planned acquisition remains unowned until the party is matched. The card uses the acquisition origin for an unowned path. The evolution selector keeps alternate acquisition plans available while the Pokémon is unowned. Once a live individual is assigned to that family, the selector cannot send it backward or across an incompatible Eevee branch.
- In v55 the equivalent Growlithe fixture already derived Flame Wheel in Final, but it also pulled Ember into a different empty slot. The comparison displayed empty origins because it read only the actual party. For a compatible unowned plan, Final now inherits the eligible During move in the same untouched slot. Explicit Final moves and clears take precedence. Eligible earlier-form learnsets and the During deadline inform inheritance. When a tighter deadline makes an inherited move late, the derived Final move disappears until the deadline permits it again. The saved During move and any explicit Final entries stay in place.
- Unowned Final comparisons use the During moves as their baseline. An unchanged move name appears once, a changed move shows the before and after, and the empty-origin mark is reserved for a genuinely empty During position. The learned-move count and actual-party retention checks continue to use the assigned party member.
- The running-app label is visible with the owner-preview flag. The source release shell omits that flag and hides the empty label. Internal version metadata, cache keys and validated app and shell versions remain available for release diagnostics.

## Verification

| Status | Evidence |
| --- | --- |
| Pass | v55 baseline on 412 CSS px Chromium reproduced single Growlithe and Arcanine cards, the Pignite-only During title, empty comparisons and Ember moving into another Final slot. The precise current Growlithe plan was unavailable. The regression uses a persisted equivalent and checks the Arcanine slot from the earlier private exports during the v55 upgrade. |
| Pass | Dark and light mobile Chromium verified the shared cards and titles, the Fire Stone, Lv. 36, Pokédex links and Back, acquisition of Growlithe, and the single achieved Arcanine and Golduck states. Move checks cover unchanged inheritance, explicit overrides and clears, an empty source, a later During edit, lock, reload and deadline changes. |
| Pass | The unchanged owner exports and the saved v55 storage envelope exercise confirmed reassignment and Cancel, plan retention, duplicate-identity protection and save sync. Browser upgrade checks cover the owner-preview build label and offline reload. The release configuration hides the label. |
| Pass | 79 focused Node checks, including reference saves, import compatibility, Battle, data and offline cache integrity. The existing functional browser suite covers Eevee and same-individual evolution. X, Y, Omega Ruby and Alpha Sapphire passed online and offline map, encounter and historical-data smoke. The existing Planner integration passed trade fulfillment, cross-tab storage and contextual Back. |
| Earlier baseline failures | Retired DEV1 and DEV2 harness selectors and the obsolete Egg donor count in DEV7.1 are documented in the [functional corrections report](FUNCTIONAL-CORRECTIONS.md). |
| Deferred | Physical Android validation, wider visual work, database expansion and production release. |

Run `node .github/v78/planner-rc2-browser.cjs` with Playwright Chromium and `TD_MAP_URL` pointing to the local checkout. Run `reassignment-browser.cjs` with the two private owner files to check import and upgrade. The local artwork server accepts `--owner-preview` to opt in to the label. Owner-only Sites packaging adds the same flag to the private artifact. Release builds use the source shell without this flag.

## Owner checklist

1. Check Pignite → Emboar and Psyduck → Golduck in both tabs. Compare the title with the card and try both Pokédex options. Check the single species view when the assigned Pokémon reaches Final.
2. Open the unowned Growlithe → Arcanine plan. Check the Fire Stone, During → Final comparisons, and that an explicit Final move or clear is preserved when editing During or changing the deadline.
3. Reload the private preview and confirm **V78 Planner Correction RC2** is visible. Check the existing plan and reassignment after reload. Acceptance remains open for the owner's checklist and additional feedback.
