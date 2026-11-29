# V78 Planner Lifecycle RC3

## Baseline and delivery

- Application branch `v78-database-development`, [draft PR #7](https://github.com/alexandrestp337/Tak-Dex/pull/7).
- RC2 rollback checkpoint `84d5c1e3647a82f32f55820fe05a5005dea98871`, functional preview revision 56. Re-publish that checkpoint for a preview rollback. Keep the user's current storage intact.
- RC3 uses shell `takdex-v78.0.0-functional.4`. Its visible header is `V78 Planner Lifecycle RC3` on the owner preview. The [preview build stamp](https://tak-dex-v77-development.freeclout8.chatgpt.site/preview-build.json) gives the exact application commit. [Owner-only functional preview](https://tak-dex-v77-development.freeclout8.chatgpt.site/)
- Production baseline `0db535bd8b3c3945052489f75997e1d4987669d9`. Database expansion is paused at `9398b4e4eca4b6db7e2732b60fb17d293d5eb5ae`. The paused donor work and the separate visual preview are outside this candidate.

## Root causes and transitions

| Before | RC3 behavior |
| --- | --- |
| The RC2 During removal cleared the visible stage and left `duringTargetId` on the Final record. After reload the synthetic Growlithe → Arcanine plan still drew both species in the empty During slot. Final retained the correct Virbank Complex origin, but its route picker omitted direct Arcanine acquisition. | An edited slot stores each stage as an independent record. Removing During preserves Final's proven route and draws only the surviving stage. During can be added again using its own verified route. The reverse transition preserves During and returns Final to **Keep [species]**. |
| Both Pokémon selectors could route a same-family choice through the combined record and recalculate both movesets. Older already-split records could also key During on the Final species while storing the real During choice in a separate field. | Choose, route change, reset, lock and removal scope to the active stage. Legacy target fields are read and converted on structural edit while preserving the other stage. Same-species planning uses separate moves and locks. The existing explicit **Plan [endpoint]** action can create both stages when Final is unset. |
| A new During set in the equivalent fixture offered four eligible moves. The report of only three moves in the owner's original plan lacks the original Growlithe storage needed to identify the fourth slot's history. | Persisted manual clears survive. A fresh selection or re-add obtains a fresh legal set. If the ranked search cannot complete four moves, it checks other feasible Unova training combinations; the existing move note explains genuinely open slots. |
| Final inheritance on owned Pokémon could shift a During move into a different empty slot. Recommendations and limited machine allocation sometimes read whichever stage was on screen. | Eligible inheritance stays in its original slot and yields to explicit picks, clears and duplicate checks. Availability uses the selected deadline and owned moves where applicable. Recommendation teammates, machine allocation and Final learnset lookups use their relevant stage. |
| Automatic capture matching worked from the projected stage and could ignore a valid acquisition when a previous, unrelated actual Pokémon was still associated. | Ownership review checks both stages, retains the existing same-PID or explicit reassignment rules, and blocks claiming the same individual in another logical slot. Confirmed capture keeps read-only acquisition history with supported map links. Incompatible branches and backward evolution remain blocked for owned individuals. |
| Refreshing planner cards removed and reinserted the entire editor on each render, interrupting search while the layout was otherwise unchanged. | Card updates preserve the mounted editor at its existing grid position. Changing the selected row still repositions it using the same layout. |

On-disk plan envelopes keep their existing schema. Final remains in `slots`, and separate During selections use `independentSlots`. Loading requires no reimport or team reset. Confirmations and storage conflict recovery continue to use the existing controls. A stale tab cannot overwrite a newer stage change.

## Verification

The RC2 reproduction used a synthetic Black 2 plan with a Growlithe origin at Virbank Complex · Inner, Final Arcanine and three stored During moves plus an explicit fourth-slot clear. Baseline removal and reload showed `Growlithe, Arcanine` in the empty slot. Baseline Final offered no direct Arcanine trade. A fresh baseline Arcanine During re-add gave Fire Fang, Thunder Fang, Bite and Rock Smash through the selected available path. The two original Tepig and Pignite exports were used separately for private reassignment checks. They are absent from the repository and preview package.

| Check | Evidence |
| --- | --- |
| Lifecycle matrix | Playwright through the application UI at 412 CSS px dark, 360 light and 1280 dark. Checks both stage orders, an explicit endpoint, legacy conversion, alternate routes, removal and cancellation, fresh legal recommendations, same-species selections, independent locks and resets, reload, portable JSON and cross-tab stale removal. |
| RC2 and functional regressions | Chromium mobile dark and light for dual artwork and contextual Pokédex return, inherited moves and clears, deadlines, progression, Pignite → Emboar, Eevee branching, party reorder and evolution, and read-only Virbank Complex capture history linking to the existing Virbank City map marker. |
| RC1 reassignment and upgrade | Chromium using both original owner exports, confirmed and cancelled rebinding, duplicate species, stale save, inactive-stage ownership, in-place v56 upgrade, offline reload and cache preservation. |
| Navigation and maps | Existing DEV2 integration and DEV3 browser suites for Pokédex, Move Checker, and contextual map return. Existing Gen VI browser suite exercises X, Y, Omega Ruby and Alpha Sapphire online and offline. |
| Focused Node suite | 79 tests covering save parsing and reference samples, Gen VI data, shell version and Offline Data, battle, map artwork, and import. App and worker syntax and `git diff --check` also ran. |

```sh
python .github/v78/map-integration-local.py --port 8961
NODE_PATH=/workspace/work/node_modules node .github/v78/planner-rc3-browser.cjs
NODE_PATH=/workspace/work/node_modules node .github/v78/planner-rc2-browser.cjs
NODE_PATH=/workspace/work/node_modules node .github/v78/functional-browser.cjs
NODE_PATH=/workspace/work/node_modules node .github/v78/reassignment-browser.cjs "$TEPIG_EXPORT" "$PIGNITE_EXPORT"
NODE_PATH=/workspace/work/node_modules node .github/v78/dev2-integration.cjs http://127.0.0.1:8961
NODE_PATH=/workspace/work/node_modules node .github/v78/dev3-browser.cjs http://127.0.0.1:8961
TD_MAP_URL=http://127.0.0.1:8961/ NODE_PATH=/workspace/work/node_modules node .github/v78/map-gen6-browser.cjs
TAKDEX_REFERENCE_SAVES=/workspace/work/retail-saves node --test .github/v76/{save,reference}.test.cjs .github/v78/{dev63-data,dev5-offline,dev3-battle,map-artwork,import}.test.cjs
```

The RC2 ledger records an obsolete Egg donor count and retired DEV1/DEV2 browser selectors. RC3 uses the focused current suites and leaves those unrelated assertions open. Physical Android is untested.

## Owner acceptance pending

1. In an existing Growlithe → Arcanine plan, remove During and reload. Check that Final keeps its route, then change it and add Growlithe again. Check art, route and four legal moves for the fresh entry when eligible.
2. Plan Arcanine in both tabs. Clear or reset a move and lock one tab. Check the other tab, then reload. For a During-first plan, use **Keep [species]** in Final and check that later edits stay separate.
3. Check a known During move in its corresponding untouched Final slot. Manually pick or clear the Final slot and change the deadline. Check that the explicit choice wins and the existing availability indication still updates.
4. On an existing owned plan, check party reorder, evolution or confirmed reassignment. Confirm the right party Pokémon is used, the route remains reviewable, and planned moves and locks survive. Cancel any reassignment to check that it has no effect.
