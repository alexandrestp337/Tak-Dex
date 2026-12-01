# V78 Functional Corrections acceptance candidate

Development started from verified checkpoint `9398b4e4eca4b6db7e2732b60fb17d293d5eb5ae` on `v78-database-development`, draft PR #7. The production SHA at preflight was `0db535bd8b3c3945052489f75997e1d4987669d9`. The Gen VI database work remains in the branch history. See the [Gen VI completion ledger](GEN6-COMPLETION.md) for the pause and recovery point.

## What changed

| Area | Evidence and change |
| --- | --- |
| Save evolution and plan identity | A checksummed Black 2 fixture reproduced Tepig artwork after PID 117 had evolved into Pignite and moved behind a second Tepig. The Pokémon association remained correct in the reproduced case. Rendering used the saved During species even after the bound Pokémon advanced. Separately, Final used only the stored Final move array. The planner now projects the living stage, matches durable identities independently of the species, and fills untouched empty Final slots with eligible During choices in display and analysis. The stored choices, levels and locks remain intact. An exact legacy owned-route PID can repair a missing binding. Missing or ambiguous identity evidence does not transfer ownership to another individual. |
| Evolution routes and navigation | Both stage cards show the actual and intended artwork while evolution is pending, with the existing level cue above the arrow. The achieved evolution uses one image. Both Pokédex actions return to the same editor. An actual Umbreon cannot continue a planned Jolteon branch on that individual. The existing Jolteon choice remains in the plan for review. |
| Planning deadlines | The same selected deadline controls both stages. During uses the earlier of the selection and the first Elite Four challenge. Final uses the later cutoff. Candidate lists and recommendation inputs use the scoped cutoff. Existing late moves remain selected and red, verified within-cutoff moves are green, and unresolved timing is grey. Already known eligible moves can be kept. Unrestricted survives export and import. A legacy plan with two saved deadlines and no unified selection starts with the deadline for its current stage. Both legacy values remain in the record. |
| Pokédex, move search and damage | The selected legal ability refreshes the defensive breakdown. Search ranks exact and prefix matches first. Upward Battle menus display the best match nearest the field. Move Checker search respects supported historical introduction and Gen VI edition availability. Direct historical links can still explain later or unreleased moves. Always-hit moves display an explicit accuracy label. Forecasts begin at max HP while current-HP-dependent effects retain the observed HP. |
| Acquisition details and import warning | Shared acquisition markup supports sentence breaks for breeding, move reminder and evolution details. The portable JSON warning is produced when a plan's fulfilled PID is absent from the exported active party. The import retains the plan and PID. An export cannot establish whether that individual is boxed or unavailable, so the warning's behavior remains as before. |

The Black and Black 2 personal tables encode Koffing's regular, second and hidden ability slots as `26, 26, 26` (Levitate). Black 2 Koffing shows Ground immunity and Psychic 2×. Bronzor provides the legal toggle test: Levitate gives Ground immunity and Heatproof gives Ground 2×. [Black 2 retail personal table](https://github.com/kwsch/PKHeX/blob/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Resources/byte/personal/personal_b2w2) · [Ability slot offsets](https://github.com/kwsch/PKHeX/blob/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/PersonalInfo/Info/PersonalInfo5B2W2.cs)

## Verification

| Status | Check |
| --- | --- |
| Pass | 412 CSS px mobile Chromium in dark and light. Synthetic checksummed Black 2 evolution sequence, a same-species party member, reordering, legacy ownership repair, retained and explicitly cleared moves, locked-plan deadline changes, postgame and unrestricted cutoff, both Pokédex actions and contextual return, restart, stale and repeated save handling, and a conflicting Eevee branch. |
| Pass | Mobile Chromium verifies version-legal ability changes, Black 2 and Gen VI Move Checker suggestions and always-hit labeling, and measured upward regular-Battle result placement. |
| Pass | Four public Gen V retail saves passed the existing parser reference checks. The public saves did not contain a matching evolution pair, so the evolution sequence used the generated fixture above. The focused Node run passed 78 checks. The optional older acquisition suite adds three passes and the baseline count failure below. Tests also cover Gen V damage roll accuracy, current-HP moves, portable exports and offline integrity. |
| Pass | X, Y, Omega Ruby and Alpha Sapphire mobile online and offline smoke. Maps, encounters, breeding records, evolutions and historical move data remain available. |
| Pass | Existing Planner integration for persisted trade-route fulfillment, same-PID evolution, cross-tab storage, portable exports and contextual navigation. Existing move editor return and acquisition path browser checks cover mobile and desktop. |
| Fail on baseline and candidate | The old DEV7.1 acquisition inventory test pins 634 X Egg donor rows. Both revisions return 2,011 after the verified Gen VI expansion. The older DEV1 and DEV2 browser scripts stop on hidden or retired selector controls. The current flows use the deadline dialog and evolution buttons, which are exercised by the focused candidate scenarios. |
| Deferred | Physical Samsung and Android-native integration, the approved deadline information dialog pending its source reference, earned TM/HM indicators pending scope confirmation, and the separate global visual assignment. |

For exact browser reproduction, serve the development worktree locally with the existing map artwork opt-in and run `node .github/v78/functional-browser.cjs` with Playwright Chromium available and `TD_MAP_URL` set to the server URL. The separate browser scripts are `map-gen6-browser.cjs`, `dev2-integration.cjs` and `dev3-browser.cjs`. Keep versioned shell assets together when reviewing service worker updates.

## Owner acceptance

1. Sync the same Pokémon through an evolution and a party reorder. Check both artwork states, the moveset title, and both Pokédex returns. Check that a different Eevee evolution keeps the existing plan for review.
2. Try Badge 4, postgame and unrestricted. In both stages, check that confirmed late alternatives disappear from ordinary results, selected moves stay in place, and a legal retained move remains available.
3. Compare Black 2 Koffing and Bronzor defenses, use Swift in Move Checker, and try finding Origin Pulse in X and Omega Ruby. Check the nearest result in upward Battle search.
4. Check the max-HP forecast against a save with a damaged party member. A current-HP move such as Super Fang should still use the observed HP for that move's damage.

## Owner acceptance follow-up

The owner found a changed-PID case beyond the v54 same-PID evolution fixture. The [reassignment acceptance candidate](REASSIGNMENT-CORRECTION.md) records the original-export reproduction, in-place recovery and the new build label.

### Planner progression RC2

The [Planner Correction RC2 ledger](PLANNER-CORRECTION-RC2.md) records the v55 reproduction, shared evolution context, unowned moveset comparison and preview-only version label.
