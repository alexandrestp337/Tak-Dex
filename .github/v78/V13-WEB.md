# Web development for Android V13

The development and rollback baseline is Web V78-STABLE `e44d684506d88e9136c1d79bb421c790a98a92ac`. The database branch and draft PR #8 were suspended at `9a12a8831c981202f89f992556867f05d1365514` before Web edits. Shared requirements were reconciled against documentation `561dac7` and the owner assignment. The Web branch is `v78-v13-web-development`.

| Milestone and authority | Implementation and evidence to record | Status |
| --- | --- | --- |
| DEV1 · Latest launch decision and Master Handoff | During-only migration, canonical writer coordination, old imports, exact original backup, live single Planner. `planner-migration.js`, existing storage/import and Planner closure. Verify split/null, shared legacy, stale tabs, quota, sync, reload and legacy export. | Focused DEV1 checks passed |
| DEV2 · Launch, Planner presentation, required resources, defensive coverage and move-swap entries | Informational deadline across search and candidates. Shared move swapping and complete unambiguous actual move permutation. Snapshot resource count, contextual evolution labels/readiness/HMs and independently expandable defense categories. | Focused DEV2 checks passed |
| DEV3 · Comparison approval and tab geometry clarification | Existing tabs with machine parity inside All Moves, By Type retained and Comparison. Current PP/actual stats and neutral score fixture. Existing app geometry is authoritative. | Verified at `834f942` |
| DEV4 · Battle forecast, difficulty, persistence and Gym selector entries | Guard unsupported outcomes, verified BW2 mode, persisted opponents and badge context. Use the archived delayed forecast and Gym examples. | Focused DEV4 checks passed |
| DEV5 · Release procedures and assignment | Integrated automated/Chromium tests, 360/412/desktop and both themes, offline/migration/import/sync, exact private publication and denial check. | RC1 verified in private preview v77 |

### DEV1 source inventory

- Canonical `takdex-v78-state-v1` uses revisioned `teams`, `plans` and native `links`, with a shared IDB writer and compatibility projections. `app.js` Team Builder saves and `save-sync.js` native link/snapshot operations use this writer. Plan rows are keyed by game and team. Legacy same-page navigation holds ephemeral state separately.
- V78 canonical split plans write Final in `slots` and the independent During value in `independentSlots[index].during`. Explicit null wins even if Final exists. Older combined slots record `duringTargetId` or `duringSpecies` and `duringMoves`. Non-stage legacy plans require their own format handling. Acquisition `startId` by itself is insufficient evidence of a selected target. Import currently validates team envelope versions 1 and 2.
- `app.js` Planner closure contains stage projections, deadlines, recommendation filtering, both move editors, readiness/resource/HM, ownership reconciliation, candidate choice, reciprocal actions, acquisition and compact artwork. The old stage actions, counters, plan records and CSS must be revisited together. Native bridge contracts use the canonical writer and team snapshots, independently of the Planner's visible stage.
- Proposed storage projection keeps an exact original backup with the current plan, avoids filling from Final, and fails closed for ambiguous records. Before live activation, wire the canonical writer schema guard, import/export and explicit recovery status, then replace live staging. Compare deployed stable labels and styling by reusing existing components. The archived From During control and old Final forms counter are superseded.

### DEV1 coordinated migration and active view checkpoint

`planner-migration.js` now runs at the existing Planner entry, with local bundled species resolution for explicitly stored earlier targets. Canonical plan rows carry `planVersion: 1` and an exact `legacyPlanBackup`. The same coordinated write raises the storage envelope to schema 2, which the V78 writer rejects. Failed writes retain the schema 1 original. The compatibility projection omits the duplicate backup to avoid unnecessary local-storage overhead. Team exports write v3, while v1/v2 import remains accepted. Recovery is read-only with an export instruction if the During target or moves cannot be identified reliably. Current Planner startup exposes one plan and no stage selector or Final forms counter. The old stage-specific consumers are being removed and audited before DEV1 completion.

`node --test .github/v78/v13-migration.test.cjs .github/v78/import.test.cjs .github/v78/dev5-offline.test.cjs` passed 14 checks. The production baseline had a pre-existing brittle shell test assertion for the previous cache name. The V13 test now checks the branch's actual cache name and still compares the complete manifest against the actual HTML dependencies. Chromium at 412 CSS px verified the migrated Eevee display, the intentional empty slot despite saved Final data, the effective deadline, original backup, offline reload, stale V78 writer rejection and injected quota failure. This is an incremental checkpoint. Next finish the source audit and removal of obsolete stage-only calculations and run the older-export and active edit regressions before DEV2. No DEV5 publication gate has been reached.

### DEV1 single Planner consumers and targeted verification

Removed live dual-stage read/write and view selection from acquisition, move editing and recommendations, readiness, HM/resource consumers, choice confirmation and rendering. The Planner keeps actual party data separate from the selected plan. Source search for `duringTargetId`, `duringSpecies`, `duringMoves`, `independentSlots`, `stageDeadlines`, `During game` and `Final forms` found legacy fields only in the migration loader and the migration/import modules after excluding historical tests and documentation. The old CSS remains inert for compatibility with existing layout classes. The deadline is still subject to the previous effective League floor at this checkpoint. DEV2 replaces the floor and selection gating with the approved availability indicator.

The 412 CSS px Chromium fixture now also verifies cancel and confirm on a planned move, validation of the v3 envelope and recovery backup, and a real save-parser sync following migration. The sync leaves the selected earlier Eevee and explicit move clear intact. During implementation the move editor could close while asynchronous acquisition data refreshed. The existing hydration refresh now preserves an open editor, and the cancel/confirm flow passed. Local tests do not certify Android-native behavior.

The 14 focused migration/import/cache tests passed. A broader 36-case Node selection passed 34 and reproduced two baseline failures against the exact production `app.js`: the older imported-HP expectation (`89 !== 5`), and the legacy move harness's extracted-script parse error. DEV4/DEV5 should reconcile those suites with the current accepted source before treating them as release gates. The next milestone is DEV2, beginning with the informational deadline and shared availability ordering. No preview publication.

### DEV2 informational deadlines

The Planner uses the selected milestone rather than the former Final-mode League floor. The same three availability groups sort moves and Pokémon by displayed name. Late options remain selectable, and unknown Egg moves state “Acquisition not verified.” Pokémon selection and evolution preview retain all existing evidence and route details. The deadline does not remove selections. Selecting actual progression without a verified save displays unknown timing for non-owned candidates instead of assigning verified status.

The 412 CSS px Chromium flow confirmed a late Last Resort is searchable and selectable at Start of game, an unknown Wish appears separately, and the selected move remains after the deadline changes to Unrestricted. The Black 2 Magby autocomplete result stayed visible with a late status and could be added to the plan with the other slot unaffected. The migration, offline, cancel/confirm, save sync and quota safeguards in the same fixture passed. The 14 focused Node checks passed. Remaining DEV2 work is planned move swapping and actual-save permutation, species reconciliation, defensive disclosures and verified bag-backed resource counts.

### DEV2 planned move order and save synchronization

The expanded planned move control reuses the existing hold gesture and selector dialog. Mouse hold and Shift+Enter open the same swap dialog. Cancel preserves the plan, and an explicit swap can use an empty destination. Move choices, automatic provenance and manual flags stay aligned. The on-disk emulator save is read-only.

`planner-moves.js` accepts only a unique exact permutation of decoded move IDs for the same saved personality ID. A different move, duplicate IDs, ambiguous empty slots, a repeated snapshot or a different save identity do not trigger relocation. Team snapshot and plan substitutions share the existing coordinated write. The displayed comparison follows the four actual slot indices, and a live reorder refreshes the opened row without navigation. Also restored a defensive-coverage preview copy discovered by the browser regression. Rendering another candidate's hypothetical coverage had been able to change an in-memory slot until the next write because the DEV1 simplification had removed that copy.

The 17 focused Node cases and the Chromium sequence passed. The browser covered cancel, mouse hold, explicit empty swap, unchanged actual order after manual planning, decoded actual move inversion, and immediate rendered alignment with Magby in the neighboring slot preserved. Physical Android gestures remain outside Web certification.

### DEV2 synchronized resource quantities

The save parser reads only the checksum-verified active Gen V inventory block. The General Items pocket has 261 records of little-endian item ID and count. Tracked evolution materials, Heart Scales and tutor shards use the pinned item table. The resource count stays distinct from the TM/HM pouch. Verified missing entries display zero, invalid or unavailable evidence hides both quantity lines, and a new invalid inventory does not carry stale resource counts forward. Save sync reports a bag-only change through the normal Planner refresh. Quantities are edition-scoped and are omitted from team exports. [Pinned PKHeX BW inventory](https://github.com/kwsch/PKHeX/blob/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Items/Bags/PlayerBag5BW.cs) · [Pinned BW2 inventory](https://github.com/kwsch/PKHeX/blob/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Items/Bags/PlayerBag5B2W2.cs) · [Pinned item identities](https://github.com/kwsch/PKHeX/blob/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Resources/text/items/text_Items_en.txt)

The 26 focused Node cases passed, including four-edition raw inventory, pocket isolation, malformed counts and active-bank corruption. Chromium verified Hyper Voice's Blue Shard demand changes from Owned 0 / Remaining 6 to Owned 7 / Remaining 0 after bag-only sync, then hides both lines after an invalid inventory without dropping the planned move. Resource lines follow the existing before/after counts using existing semantic colors. Finish the actual-evolution fulfillment checks with the shared species reconciliation next.

### DEV2 evolution context, compact rows and independent defense counts

The live member and preserved earlier target no longer share a species label where the distinction matters. Fulfilled evolution resources and already-known moves follow the matched actual member. The HM overview shows an evolved carrier when it already knows the planned HM. Earlier plans retain the selected species, do not show a reverse arrow, and removal names the planned target. Readiness uses established actual moves for a member that has already evolved past the planned target and keeps unverified future moves explicit. Printed next-stage compatibility still uses the edition-specific planned learnset. Compact paired move labels use a 10 CSS px floor and natural word wrapping, preserving wide retained rows.

Both actual and planned defensive reports use the same calculation for badges and the expanded member tiles. Nonzero weak, resist and immune counts expand independently and use the shared thin chevron and six-slot tile geometry. Empty counts are noninteractive. Verified abilities are attributed and possible abilities are labeled where known. The Chromium fixture verified Golduck/Surf and Emboar/Strength carriers, unchanged Psyduck/Pignite and Eevee targets, separate Espeon artwork/context and removal confirmation, Magneton's exact 4× Ground weakness and Flygon's Levitate immunity. The expanded weakness and immunity panels stayed open independently. Rock Smash → Dragon Pulse rendered with a readable common font and no document overflow at 360, 412 and 1280 CSS px in both themes. The 26 focused Node cases and the separate full migration/availability/swap/bag Chromium sequence passed. Integrated DEV5 and physical Android tests remain pending. [Approved defense reference](https://github.com/alexandrestp337/Tak-Dex-Documentation/blob/main/references/v13/DEFENSIVE-COVERAGE.html)

### DEV3 Move Checker catalog and comparison

The existing tab component now shows All Moves and Comparison. All Moves embeds the existing machine controls and complete catalog. Exact TM/HM/TR lookup and compatibility use the selected edition and item, while standard move history and By Type remain available. Map links carry the selected machine team only when the link originated from an exact machine selection. Comparison uses the existing six-member strip and compact move cards with actual or labeled manual stats, decoded current/max PP where available, independent candidate base PP and explicitly unscored conditional moves.

Chromium verified the Zebstrika reference scores 8,677.5 and 8,040 with Spark +7.93%, 15/32 current PP for a three-boost fixture, the two 30% paralysis effects, refresh after raw save sync and unavailable status-move scoring. It also exercised Black 2 HM04 ownership/location context, map return, all 101 Black 2 machines, Sword TR00 and the preserved By Type entry. The 26 focused Node checks passed. Full cross-edition/offline coverage remains a DEV5 gate. [Approved Comparison reference](https://github.com/alexandrestp337/Tak-Dex-Documentation/blob/main/references/v13/MOVE-CHECKER-COMPARISON.html)


### DEV4 delayed, charging and recharge forecasts

Delayed attacks keep damage per hit and the turn-three note. Unsupported two-turn mechanics are excluded from numeric move and matchup ranks in Battle and 6v6. The earlier Future Sight and Doom Desire damage-only estimate applies their typeless interaction, while Gen V onward keeps type effectiveness. Known sun skips Solar Beam's charge. Power Herb consumption and semi-invulnerability are outside the forecast. Recharge attacks retain supported first-turn KO chances when the follow-up cannot be supported, including Gen I or recovery effects. A known unsupported incoming attack prevents a numeric overall win estimate.

The reconstructed Black 2 Espeon Lv 35 / Swanna Lv 39 Sitrus Berry fixture showed Future Sight at PWR 100, ACC 100%, 70–84 HP (62–74%), Air Slash at 30–36%, and no unsupported crown, KO guarantee or win percentage. This fixture uses explicit reproduced stats because the original raw save was unavailable. An ordinary Psychic alternate regained the crown. Chromium verified the single-move card and 6v6 state at 360, 412 and 1280 CSS px in both themes. All 20 battle unit cases passed, including the historical type distinction, sunny Solar Beam and immediate Hyper Beam/Giga Impact cases. The previous HP harness now tests raw contextual damage separately from the accepted full-HP forecast start. [Approved forecast reference](https://github.com/alexandrestp337/Tak-Dex-Documentation/blob/main/references/v13/DELAYED-ATTACK-FORECAST.html)


### DEV4 team difficulty, saved 6v6 opponents and Gym badges

Team Builder reuses the compact buttons directly below the New/Edit game selector. Unlinked BW2 teams default to Normal and can select any mode. The saved game takes precedence when its current Key System block checksum agrees with the active footer. We distinguish active difficulty from unlocked keys and reject unknown encoded difficulty. The setting updates the default Gym and first/rematch League variants and Planner readiness from verified presets. The bundled database has no checked Easy rosters. Readiness shows unknown coverage for that mode and 6v6 labels the Normal fallback. Team exports carry difficulty as a manual preference without claiming verified save provenance.

The last valid 6v6 opponent is keyed by saved team and edition. It stores the category, trainer, first/rematch variant, explicit override, edited or custom rows and the selected opponent. An invalid preset returns to the supported Elite Four default. Save synchronization preserves an actual explicit variant. Changing team or edition loads its own context, while normal in-page return and cold 6v6 re-entry preserve available scroll state. The existing picker appends badge number/name from map metadata. Shared Gym Readiness uses the same badge names. For Black and White, the three Striaton options share #1 and Lenora is #2. Clay's existing Black 2 Challenge and Normal drafts have four and three opponents respectively.

Chromium verified the eight BW2 badge labels, shared #1 in Black, right-side badge geometry, manual and verified linked difficulty, explicit Normal override under Challenge sync, selected opponent, custom move and level edits, reload, 6v6 scroll, team/edition switch and fallback at 360, 412 and 1280 CSS px in both themes. The save parser tests passed for Easy, both Normal encodings, Challenge, unknown codes, corrupted active Key System checksums and original Black/White exclusion. [Pinned PKHeX Key System implementation](https://github.com/kwsch/PKHeX/blob/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Saves/Substructures/Gen5/KeySystem5.cs) · [Pinned BW2 block table](https://github.com/kwsch/PKHeX/blob/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Saves/Access/SaveBlockAccessor5B2W2.cs) · [Gym picker reference](https://github.com/alexandrestp337/Tak-Dex-Documentation/blob/main/references/v13/GYM-TRAINER-SELECTOR.html)

### DEV5 integrated acceptance evidence

The integrated run reproduced a Comparison race. A background team save replaced the autocomplete during selection. The refresh now updates the team strip, stats, moves and comparison results with the existing search and suggestions still mounted. The Chromium test dispatches a same-team save while Discharge is visible and checks that the same input and option survive before making the selection.

| Requirement | Result | Evidence |
| --- | --- | --- |
| Single During-only plan, persistence, backward import and exact backup | Pass | `v13-migration-browser.cjs`, `v13-migration.test.cjs`, and `dev1-browser.cjs`. Exact intentional empties, old JSON import and actual team separation. |
| Deadlines, actual/planned identity, manual and synced move order, resources and defense | Pass | `v13-migration-browser.cjs`, `v13-planner-context-browser.cjs` and `v13-planned-moves.test.cjs`. Independent defensive details and paired move layout at 360, 412 and 1280 CSS px in dark and light. |
| Move Checker catalog, By Type, live comparison and acquisition links | Pass | `v13-move-checker-browser.cjs` and `final-map-links-browser.cjs`. Tested exact HM and TR selectors, 101 BW2 machine rows, edition-aware returning, numeric PP/score and nonnumeric status handling. |
| Regular Battle, 6v6 forecasts, Gym badges, difficulty and opponent persistence | Pass | `dev3-battle.test.cjs`, `v13-battle-forecast-browser.cjs`, `v13-opponent-browser.cjs` and `final-visual-battle-browser.cjs`. Verified routine, delayed and immediate recharge examples, explicit override, scroll, stored custom opponent and invalid fallback. |
| Offline upgrade, failed update, legacy user data and cache retention | Pass | `TD_UPGRADE_BASELINE=e44d684506d88e9136c1d79bb421c790a98a92ac node .github/v78/final-functional-package.cjs`. Actual Chromium workers proved failure rollback, then successful upgrade, offline reload, original team/plan/theme, downloaded map artwork, About and WHOASP credit. `map-pack-browser.cjs` also verified download, partial status, removal and Kalos map links. |
| Multi-tab and native bridge Web contracts | Pass | `dev1-browser.cjs` verified write conflicts, linked sequence and trainer checks, hydration races, relink/quarantine/ack and atomic import/export recovery. |
| Original raw Espeon/Swanna save and live physical Android V13 | Untested | The forecast used independently reconstructed stats. Four optional public raw-save reference cases need the external fixture directory. Physical Android integration and device verification are a separate authorized phase. |
| Exact Easy Mode rosters | Untested | Active mode identification is verified. Actual Easy trainer rows remain unverified, so readiness stays unknown and 6v6 labels its Normal fallback. |

All 112 applicable Node tests passed in the 116-case V76/V78 selection, with 4 external fixture cases skipped. Repaired stale regression harness assumptions about the worker shell, production Egg-move fixture counts, removed Planner tabs and the old dedicated machine tab. No database assets changed. Direct source search found the remaining stage terms in legacy import validation, identity recovery and the exact backup. The accepted production shell stays at V78-STABLE and includes no owner preview marker.

#### Owner review

- Open an older plan and check that its During team, moves, locks and intentional empty slots appear. Move the deadline and verify your selections persist as availability changes.
- Compare two moves for an actual team member. Open a known machine by number, review compatibility and return from its map.
- Choose BW2 difficulty in Team Builder. Open Clay in 6v6, override the preset, select an opponent and reload. Check that the preset, opponent and edits return.
- Check a delayed move against a known opponent. Per-hit damage should remain available and unsupported estimates should have no crown.

The Web rollback is `e44d684506d88e9136c1d79bb421c790a98a92ac`. An older writer should stay closed after a migrated plan first writes the new schema. Use the v3 export to retain the migrated plan and its original legacy backup before returning to an older Web version.

## RC2 correction checkpoint

Baseline was verified against draft PR #9 at `52e574d5e409c4e94bf0e8db1df9d457f9541f2d`. Production and the separate Gen VI checkpoint were verified before any edits. The 11 owner findings are in progress. No RC2 preview has been published at this checkpoint.

- C01/C02/C11. The same-window save synchronization updates the canonical plan revision. RC1's observer ignored those receipts when a plan write was pending, another Planner team was visible, or the draft differed from the stored row. The RC2 writer can advance only over an exact locally attested synchronization transition and keeps the ordinary revision check for real conflicts. Recovery downloads use a recognized versioned envelope. Older unsaved arrays remain importable, and recovery makes a separate copy. Reload requires confirmation. Downloads use a timestamp and unique suffix.
- C03/C05/C06. The matched-member evolution choices retain the selected earlier target alongside the live stage and preserve all four planned move slots on explicit advancement. Defensive coverage returns to the stable planned shared-weakness scope, retaining expandable counts for uncovered and partially compensated entries. Tile names fit to a shared readable floor and share row tracks.
- C04/C07/C09/C10. The old machine form is removed. The existing All Moves field supports full machine browse and numbers, and the shared filter panel moves its Clear control beside the relevant selector. The approved Comparison card hierarchy uses aligned metrics, both score bars, and signed candidate-relative results. Ownership appears only on acquisition disclosure headings with verified ownership.
- C08. 6v6 keeps trainer and variant preferences and restores verified rosters on reopen. Custom rosters use their existing deliberate Save action. Temporary edits are discarded on reset or reopening.

The existing Node selection passed 112 cases with 4 optional external raw-save fixtures skipped. Focused Chromium verified unified Move Checker and Comparison geometry at the three required widths and both themes. The remaining targeted recovery, evolution and combined regression evidence is pending at this checkpoint. Continue with `v13-migration-browser.cjs`, `dev1-browser.cjs`, `v13-planner-context-browser.cjs`, and the RC2 recovery fixtures before packaging.

### RC2 acceptance evidence

| Item | Result | Verification |
| --- | --- | --- |
| C01 · Write conflict and recovery | Pass | The exact RC1 checkpoint reproduced a single-window self-conflict when save synchronization committed a move reorder before a queued deadline write. RC2 kept both changes. An actual stale tab still triggered recovery. Download alone left the warning in place, cancel preserved it, and confirmed reload restored the last saved plan. Rapid writes, team switching and an offline edit also passed. |
| C02 · JSON import | Pass with fixture limitation | Legacy and current envelopes passed validation. Chromium used the normal file input and imported a downloaded recovery copy with no active team, preserving the original party, plan identity, lock, moves and empty slots. Historical unsaved arrays were covered in unit tests. The exact owner JSON was unavailable. |
| C03 · Evolution reconciliation | Pass | Raw Black 2 fixtures synchronized Pignite → Emboar, Blitzle → Zebstrika, Psyduck → Golduck and Eevee → Espeon. The planned identities remained until explicit selection. The existing selector advanced them in place, preserving PIDs, moves, locks and empty slots. HM carrier names, readiness output and the removal title used the current context. |
| C04 · Unified Move Checker | Pass | All 101 Black 2 machines browsed from the existing search. HM04, Sword TR00, individual compatibility refreshed automatically, map navigation and return, historical move links and By Type passed. The old machine form and compatibility button are absent. |
| C05 · Defensive coverage | Pass | The stable V78 source lists shared weaknesses of two or more planned members. RC2 keeps uncovered and partially compensated sections with separately expandable counts, and removes the extra scope. Chromium verified Magneton 4× Ground weakness and Flygon 0× Ground immunity. |
| C06 · Planner move rows | Pass | Measured matching top positions and heights across adjacent Psyduck and Blitzle cards for paired, retained and empty rows at 360, 412 and 1280 CSS px in both themes. Flame Charge → Shock Wave remained readable without clipping. |
| C07 · Comparison | Pass | Checked 2×2 selectors, top-right type badges and metric alignment against the approved reference at all six width/theme combinations. Spark 9,360 and Overheat 9,198 displayed red Overheat −1.73%. The live-save refresh, PP Ups and unavailable status scores passed. |
| C08 · 6v6 persistence | Pass | Preset category, trainer, selected opponent, variant, scroll and explicit preference survived reload. Edited preset levels reverted. The reset and reload restored an explicitly saved custom roster and discarded its temporary edits. Linked and manual BW2 difficulty both passed. |
| C09 · TM/HM ownership | Pass | The HM04 badge appeared once on the heading while collapsed and expanded. A subsequent complete empty inventory removed Owned. Acquisition content and map action remained accessible. Unknown and absent ownership do not render a label. |
| C10 · By Type filter | Pass | Clear filters aligned beside filter mode in By Type and beside game in All Moves. Measured at all six width/theme combinations. |
| C11 · Export filenames | Pass | Two consecutive Chromium exports had different filenames and identical valid JSON payloads. Recovery filenames use the same format. Browser-native security prompts remain under Chrome's control. |

Final test count was 113 passing Node tests, zero failures and four optional raw-save reference tests skipped. Chromium also covered failed and successful RC1 → RC2 worker installation, offline roster/artwork retention, During-only migration, deadline sorting, exact save-driven move swaps, resource counts, delayed forecasts, normal Battle, 6v6, map downloads and native-bridge Web contracts. Physical Android testing was outside scope. The old RC1 owner-only Site v77 is the preview rollback. Production stays on the accepted stable checkpoint documented above. Post-publication commit, fingerprint and denial evidence is recorded in the shared development ledger.

## RC3 · Owner acceptance follow-up

The work starts at verified RC2 `812cc4d19c48ced4e004af2e6e15c00cd40e414c` on draft PR #9. The owner accepted C01, C02, C03, C05, C11 and R01. This checkpoint addresses the six remaining corrections.

| Finding | Source and correction |
| --- | --- |
| C04 | The suggestion panel had `position:static` and moved the expanded filters by 264 CSS px in the RC2 fixture. Anchor it to search, cancel pending responses on dismissal, and treat the game as edition context independently of team/Pokémon restrictions. |
| C06 | RC2 measured the equal outer subgrid tracks. The actual retained move occupied only 19.83 px inside a 31.66 px track next to Flame Charge → Shock Wave at 360 px. Stretch the styled move surfaces through the existing tracks without changing the 10 px font floor or adding nested buttons. |
| C07 | Both cards use historical Base PP. Decoded current PP and PP Ups stay in the team record. |
| C08 | Remove Reset opponent. Normal 6v6 entry restores the authentic roster or explicitly saved custom preset using the existing forced roster path. Explicit Maps trainer entry also uses that path. |
| C09 | RC2 displayed a positive ownership badge against the machine title 144 px from the right edge on HM04. The shared header places the positive badge on the machine label line immediately before the existing chevron. |
| C10 | RC2 measured adjacent tracks rather than their controls, which rendered at 48 px and 32 px. Both actual controls now render at 44 px and have the same top coordinate. |

### Rendered acceptance evidence

| Finding | Focused browser result |
| --- | --- |
| C04 | The expanded, populated filter panel moved 0 CSS px while suggestions overlaid it and received hit tests. Explicit empty browse showed all 101 Black 2 machines. The filter toggle and outside click dismissed the panel, keyboard focus and Escape worked, and a team roster refresh recomputed visible suggestions. Selecting Black 2 or White 2 alone stayed neutral. Team and Pokémon restrictions activated Clear, and clearing preserved the edition. |
| C06 | The actual styled move surfaces shared top and bottom edges at 360, 412 and 1280 CSS px in both themes. At 360 px the retained Surf and paired Flame Charge/Shock Wave surfaces all measured 31.66 px. Rock Smash/Dragon Pulse, a wrapping Sacred Sword/Frenzy Plant stress row and empty rows shared the same alignment. The wrapping fixture is intentionally synthetic and makes no learnset claim. The legal interactive surface remains the containing Pokémon button. [RC2 tiles](rc3-evidence/rc2-planner-tiles.png) · [RC3 tiles](rc3-evidence/rc3-planner-tiles.png) |
| C07 | Zebstrika's Spark showed Base PP 20 beside Discharge's Base PP 15 in both themes. The underlying Spark fixture still had 15 remaining PP and three PP Ups. Actual stats, aligned score cards, the signed score delta and linked-save refresh passed. |
| C08 | Actual in-app departure and reopening restored the original Clay roster and the saved Swanna roster. Temporary level, stat and move edits were discarded on reopening. Reload, explicit Normal variant, selected opponent, scroll, linked difficulty, safe fallbacks and team/edition switching passed at all six viewport/theme combinations. |
| C09 | Black 2 HM04 Strength showed exactly one positive label on the summary, 26 px from the right edge and within 1 px of the machine number's vertical midpoint, before its existing chevron. Expanded view preserved the match, the map action and the acquisition details. Verified absence and unknown states hid the label, and late ownership refresh restored it. The Pokédex advisor and Planner Strength disclosures also passed. The Maps → Checker return fixture exposed a case-sensitive lookup of the uppercase machine identifier. Normalize it before checking the exact edition catalog so the original acquisition route and its team-specific ownership survive the round trip. [RC2 HM04](rc3-evidence/rc2-hm04-collapsed.png) · [RC3 HM04](rc3-evidence/rc3-hm04-collapsed.png) |
| C10 | All Moves and By Type measured 44/44 CSS px with coincident top edges in both active and disabled Clear states, at 360, 412 and 1280 CSS px in both themes. [RC2 All Moves](rc3-evidence/rc2-all-moves-controls.png) · [RC3 All Moves](rc3-evidence/rc3-all-moves-controls.png) · [RC2 By Type](rc3-evidence/rc2-by-type-controls.png) · [RC3 By Type](rc3-evidence/rc3-by-type-controls.png) |

### Regression and rollback

- `node --test .github/v76/*.test.cjs .github/v78/*.test.cjs` — 113 passed, 0 failed and 4 skipped external raw-save reference cases.
- `node .github/v78/<name>-browser.cjs http://127.0.0.1:18727/` — `v13-rc3-controls`, `v13-rc2-recovery`, `v13-rc2-evolution`, `v13-migration`, `v13-move-checker`, `v13-opponent`, `v13-planner-context` and `v13-battle-forecast` passed. The recovery suite checks C01/C02/C11, including a real stale-tab conflict. Raw-save evolution fixtures protect C03. Independent defensive disclosures and detailed multipliers protect C05. The migration and forecast checks protect R01 across Planner and Battle.
- `TD_MAP_URL=http://127.0.0.1:18727/ node .github/v78/final-map-links-browser.cjs` — 28 rendered link checks passed across both themes.
- `TD_UPGRADE_BASELINE=812cc4d19c48ced4e004af2e6e15c00cd40e414c node .github/v78/final-functional-package.cjs` — failed install preserved the old worker and offline shell. Successful RC2 → RC3 upgrade retained team, plan, theme and downloaded artwork while offline. The normal package kept V78-STABLE and the hosted package alone displayed the build stamp.
- Baseline reproductions used the exact RC2 assets at the separate local origin with `TD_RC2_BASELINE=1`. The generated screenshots are 360 CSS px in dark theme. Isolated browser routes used bundled local data and blocked external artwork fetches, so the test tiles show their fallback icons.
- Owner live-save evolution, physical Android and the four unavailable external raw saves remain unverified. Easy Mode fallback remains as documented above.
- Roll back the private review to owner-only Sites v78 (source `4565ecfa4493f9397a5145898f745909e8644dd1`, application `812cc4d19c48ced4e004af2e6e15c00cd40e414c`). Publication identity and the exact owner acceptance checkpoint are recorded in the shared Development Ledger.

## RC4 · Planner return and Move Checker follow-up

Owner-authorized baseline is RC3 `39ef1679d0987bb8e08e168e9aeb18f86fbba3ed` / Sites v79. The owner accepted RC3 C06/C08/C09/C10 and reported further work on C04/C07/R01. Production and the separate Gen VI draft remain at their documented checkpoints.

| Finding | Baseline and implementation |
| --- | --- |
| RC4-01 | The exact RC3 build reproduced zero tiles and `Cannot set properties of null (setting 'innerHTML')` after opening the inline editor, returning to Builder and selecting another team's plan. Planner put the editor inside the tile grid, then `load()` cleared the grid and destroyed the editor. Park the same editor outside the grid before replacing tiles, restore its saved slot without a write, and keep the committed team visible read-only if there is a failed write awaiting recovery. A normal visit no longer persists derived learnset hydration. |
| RC4-02 | On RC3 the locked Emboar fixture did not open the swap dialog on touch. The old handler rejected all locked Pokémon, registered only the small edit control and could lose its anchor in a live preview refresh. Reuse the existing Swap dialog for manual move ordering from the planned side, keep the Pokémon lock and protect the held preview during refresh. |
| RC4-03 | Typing H on RC3 preserved the value but lost focus. The filter layout reattached the ancestor containing the focused input on every keystroke. Keep that DOM mounted and update Clear in place. Dismiss searches on outside taps, keyboard departure or explicit controls, with movement and cancellation disqualifying the gesture. |
| RC4-04 | RC3 rendered an empty planned Rollout replacement as Rollout → ×. Resolve retained actual moves for both rendering and planning calculations. Explicit replacements take precedence, including when already assigned to another slot. Fallback is applied only to eligible matched Pokémon and never writes a replacement or changes a backup. |
| RC4-05 | The positive result used an unset dark-mode green variable and fell back to white text. Use the existing positive fallback, red and neutral tokens, and one larger bold style. |
| RC4-06 | The 360 px RC3 selector was 6 px short of the search field. Match their edges and remove leftover panel spacing while preserving the 44 px controls. |

Initial focused Chromium evidence covers the six width/theme configurations. At 360 px the Builder return shows six tiles in both normal and controlled failed-write states, H remains focused with caret at 1, touch holds open the existing dialog, and the filter edges match with 9 px above and below. Further integration and hosted verification follow.

### Focused RC4 verification

- `TD_RC3_BASELINE=1 node .github/v78/v13-rc4-browser.cjs <exact-RC3-origin>` reproduced 0 tiles, a removed editor, a render exception, failed locked-move touch hold, the non-retained Rollout row and focus loss after typing H. The reproduction uses a controlled Black 2 Emboar team and badge/deadline state, since the owner's original browser storage was unavailable.
- `node .github/v78/v13-rc4-browser.cjs http://127.0.0.1:18727/` passed at 360, 412 and 1280 CSS px in both themes. It checked actual touch input and dismissal versus dragging, a move hold during a team refresh, unchanged party, empty Pokémon slots, normal taps, cancellation, confirmed clears, real Builder navigation and team edit/cancel/save, same-plan re-entry without a plan write, zero uncaught errors and six visible tiles. The controlled failed write preserved the saved deadline, the recovery action and six read-only tiles.
- `node .github/v78/v13-migration-browser.cjs http://127.0.0.1:18727/` passed keyboard and mouse swap with an occupied destination, raw-save permutation, preserved legacy backup, resource and deadline checks, and recovery. At the occupied destination an actual move now appears in the swap popup instead of Empty. The test confirms the existing downgrade dialog when replacing an inherited move with a weaker choice.
- `node .github/v78/v13-move-checker-browser.cjs http://127.0.0.1:18727/` covered signed positive and negative results, equal and unavailable cases, comparison refresh, Base PP and machine navigation. The controlled Shadow Claw 7,420 vs Shadow Ball 9,280 fixture kept +25.07% while changing the RC3 white 13.33 px regular text to 17.92 px bold green in dark mode and the configured positive token in light mode.
- `node --test .github/v76/*.test.cjs .github/v78/*.test.cjs` ran 117 cases, with 113 passed, zero failed and four external raw-save fixtures skipped. Targeted Chromium also covered actual save evolution, same-tab writes and genuine stale tabs, recovery exports, defensive disclosure, 6v6 trainer and custom roster persistence, exact machine ownership/Maps return, regular and delayed battle forecasts, and 28 map-link checks.
- `TD_UPGRADE_BASELINE=39ef1679d0987bb8e08e168e9aeb18f86fbba3ed node .github/v78/final-functional-package.cjs` passed failed and successful RC3 → RC4 offline worker transitions with team, plan, theme and downloaded map artwork retained. The hosted build stamp is separate from the normal V78-STABLE shell.

Before/after screenshots at 360 CSS px, dark theme: [Rollout RC3](rc4-evidence/rc3-retained-rollout.png) and [RC4](rc4-evidence/rc4-retained-rollout.png) · [filters RC3](rc4-evidence/rc3-filter-panel.png) and [RC4](rc4-evidence/rc4-filter-panel.png) · [comparison RC3](rc4-evidence/rc3-comparison-td41-good.png) and [RC4](rc4-evidence/rc4-comparison-td41-good.png) · [restored swap popup](rc4-evidence/rc4-swap-dialog.png). Fixture images use local data and the standard placeholder when artwork requests are blocked.

Fallback keeps the matched individual's legal inherited move when the slot lacks a replacement. If another planned slot explicitly uses the same move, that slot takes priority. A proposed unrelated Pokémon or unverified acquisition route does not inherit moves from the old member. Stored moves, explicit empty Pokémon slots, locks and original backups keep their existing formats. Physical Android, owner live-save evolution, the exact Easy Mode rosters and four external raw-save references remain unverified. Touch and Chromium focus evidence cannot certify the device keyboard.

Preview rollback is RC3 Sites v79 (source `2fce167393fbf42f4a1f3942164269bf48252eb0`, app `39ef1679d0987bb8e08e168e9aeb18f86fbba3ed`). The preview publication stamp and fingerprints are recorded in the shared ledger. Acceptance remains with the owner.

## RC5 · Comparison scoring and known-move swaps

Baseline is owner-reviewed RC4 `353ab68ac28f37796f5e0ffa170bf3d5ab5167c2` / owner-only Sites v80. Owner passed RC4-01/03/04/06 and the limited normal-use smoke check, with RC4-02 and RC4-05 needing follow-up.

- **RC5-01.** Exact RC4 reproduced Stomp, Pursuit and Fly as unavailable while Thunder scored 9,954. Stomp was rejected because its conditional Minimize multiplier produced a range, Pursuit had a separate exclusion, and Fly was excluded alongside the charge-turn moves. Future Sight was caught by the recommendation exclusion list, independently of the accepted Battle forecast rules. Comparison now rates one unboosted hit using the historical power, accuracy, applicable stat and STAB. The move description explains conditions, extra hits and delays. For example, Pursuit uses its neutral non-switching power and Fly uses its verified hit power without dividing by charge turns. The score expresses offensive potential under equal defenses. Tactical Battle logic and known damage estimates continue to use their existing rules.
- **RC5-02.** Candidate search uses the shared direct learnset for the exact species/form and edition, including future levels and recorded machine, tutor and other edition routes. It leaves evolution-only and unverified candidates out. Pending searches and scores are checked against the active context. A still-legal candidate is preserved when switching context, and an invalid one is cleared. Recorded actual moves remain visible even when learnability or move metadata cannot be verified. The redundant compatibility footer is gone.
- **RC5-03.** Exact RC4 reproduced Psychic → Future Sight when moving Calm Mind to slot 3. The swap correctly carried the chosen effective moves, and acquisition/resource checks already recognized that Espeon knew Future Sight. The expanded row and learned-move counter now use that same known-move check. The arrows, move order, plan storage, lock and actual party are preserved.

| Controlled Black 2 fixture | RC4 | RC5 |
| --- | ---: | ---: |
| Zebstrika · Stomp | Unavailable | 6,890 |
| Zebstrika · Pursuit | Unavailable | 4,240 |
| Zebstrika · Thunder | 9,954 | 9,954 |
| Flygon · Fly | Unavailable | 10,089 |
| Espeon · Future Sight | Unavailable by Comparison policy | 17,400 |
| Emboar · Revenge before a damage-trigger bonus | Unavailable by Comparison policy | 9,540 |

[Baseline scores](rc5-evidence/rc4-stomp-thunder.png) · [RC5 scores](rc5-evidence/rc5-stomp-thunder.png) · [Baseline swap](rc5-evidence/rc4-planner-swap.png) · [RC5 swap](rc5-evidence/rc5-planner-swap.png)

The score audit walked the 661 bundled damaging records across the 34 supported editions using introduction generation and historical metadata. Among 12,411 record/edition evaluations, 10,590 yielded a valid score, and 1,821 lacked the needed context or verified metadata, including derived moves. This is a score-input audit, separate from edition learnset availability. It also identified Tachyon Cutter's zero-valued accuracy field, which is normalized only when the source explicitly states the move never misses. Status, inherently unresolved power/accuracy, and target-dependent attacker stats remain unscored. Hidden Power uses known IVs and edition rules where supplied. No inventory or battle data files changed.

### Verification

- `node --test .github/v76/*.test.cjs .github/v78/*.test.cjs` ran 120 tests. 116 passed, zero failed and four optional external raw-save fixtures were skipped. Three new tests pin scores, unsupported inputs and the historical catalog audit.
- The focused Chromium RC5 fixture checked both score cards, incompatible and missing learnsets, future level-up (Agility at level 42 with a level 41 Zebstrika), valid candidate retention on Pokémon and edition changes, and invalidation of Dragon Tail in Platinum. It exercised keyboard focus, selection and touch dismissal, live DOM at 360/412/1280 CSS px in both themes, and persisted the locked Espeon swap through reload. `TD_RC4_BASELINE=1` runs the exact baseline reproduction against an RC4 server.
- The existing Comparison/Move Checker check preserved Base PP, signed colors, scores and the controlled +25.07% result, linked save refresh, HM/TR, map return and By Type. The existing Battle forecast matrix passed in both themes at all three widths. Future Sight still displayed damage only and an alternative retained its crown. The Node Battle checks also covered Revenge activation, charging, recharge and randomized damage handling.
- The RC4 → RC5 worker test preserved the previous offline shell after an injected install failure and retained teams, plans, preferences and artwork after a successful offline upgrade. The normal release shell still uses V78-STABLE and the owner stamp stays confined to preview packaging.

The original owner save, physical Android behavior, exact Easy Mode rosters and four optional external saves remain unverified. The local learnset represents recorded legal routes and can be incomplete. No missing route is inferred as legal. This assignment makes no new claims about acquisition timing or future evolutions.

Preview rollback is RC4 Sites v80 (source `8d219655df355deef9e118894f3699e916254555`, app `353ab68ac28f37796f5e0ffa170bf3d5ab5167c2`). Exact hosted build identity and fingerprints are recorded in the shared ledger.

## V13 Web STABLE production packaging gate

The owner accepted RC5 `35d8c7a5bedc764e4323af1b50f40ccb2df6b869` through draft PR #9 and authorized a stable release after the mandatory packaging gate. The candidate updates only the public version metadata, the application's About version and the shell cache and application URL keys. The public shell displays **V13 Web STABLE** in About. The owner-preview banner still requires explicit owner-shell metadata, which is absent from the production candidate. No preview artifact was copied into the Pages source.

### Production package evidence

- The existing Chromium package test used the actual previous production sources at `e44d684506d88e9136c1d79bb421c790a98a92ac` and the exact candidate application assets. It rendered the candidate in a fresh context, after service-worker-controlled reload and after upgrading an existing profile and reloading offline. Each About view preserved the version and WHOASP credit and omitted the preview header and preview metadata. `/preview-build.json` returned 404. The independent simulated private shell still rendered its preview header.
- The injected asset failure left the old worker in control, with its offline shell usable. A successful retry retained the team, complete plan, theme and downloaded Black 2 artwork. [Fresh rendering](v13-stable-evidence/fresh.png) · [Cached reload](v13-stable-evidence/reloaded.png) · [Offline rendering after upgrade](v13-stable-evidence/offline-upgraded.png)
- Pages is configured to publish the repository root of `main`. The candidate report and screenshots live under `.github/`, outside the served application. The current public index, application and worker bytes still match the rollback SHA.

| Candidate asset | SHA-256 |
| --- | --- |
| `index.html` | `760c1331ea13bb972be5d8389c8ce45940c723ad1947ebbfc34ce9e6310d47de` |
| `app.js` | `da94521a7ed22265670e8e2fc239a03f558212f6118f67f21e3ccb19b445e4f0` |
| `sw.js` | `dff30f7427e4a703ab78e2856ae04297c9523fe8364eb0d32025c1d5e71f53e3` |
| `styles.css` | `cb352c0869a0d20794b04592bb600dac7e084a0ad64b6c729170f5a979057e79` |
| `manifest.webmanifest` | `03d58b4fc5edddcd27f9ae8b1720c6b03ffb9bab58866103ca9344130fc49ff6` |

### Release regression results

- `node --test .github/v76/*.test.cjs .github/v78/*.test.cjs` passed 116 cases, failed zero and skipped four optional external raw-save fixtures.
- `TD_UPGRADE_BASELINE=e44d684506d88e9136c1d79bb421c790a98a92ac node .github/v78/final-functional-package.cjs` passed fresh, cached/reloaded, failed upgrade and successful offline upgrade checks.
- Existing Chromium suites `v13-rc5-browser.cjs`, `v13-rc4-browser.cjs`, `v13-move-checker-browser.cjs`, and `v13-battle-forecast-browser.cjs` passed on candidate assets. Coverage included the RC5 swap and Comparison behavior, Planner re-entry, hold/focus, machine and map navigation and regular/delayed Battle forecasts.
- `v13-rc2-recovery-browser.cjs` and `v13-migration-browser.cjs` passed coordinated writes, genuine stale-tab conflict protection, recovery exports and imports, During-only migration and offline editing.
- `TD_MAP_URL=http://127.0.0.1:18727/ node .github/v78/final-functional-browser.cjs` passed manual save import, linked-save updates including pouch-only changes, trainer/game/team isolation, stale/invalid reads and ownership across a Maps round trip. Browser checks used bundled data and controlled save fixtures. Physical Android and owner live-save evolution remain outside this evidence.

### Publication and rollback

Owner acceptance of this production packaging evidence is pending. After acceptance, verify both PR head and main again, merge the exact reviewed patch, verify the merge tree and publish tag `V13-WEB-STABLE` on that production commit. Verify the matching GitHub Pages build and live asset hashes at the public URL, then exercise fresh and worker-controlled browser sessions. Record the resulting commit and hosted evidence in the shared ledger.

Production rollback anchor is `e44d684506d88e9136c1d79bb421c790a98a92ac`. If needed after release, restore that tree through a reviewed revert of the eventual PR merge, with no history rewrite. Confirm Pages reports the revert's build SHA and then verify the restored public assets and service-worker behavior. The upgrade test checks rollback on a failed install. It does not certify a downgrade of plans users have edited after a successful release. Retain the migration backups and browser storage.

## Post-STABLE Web corrections A01–A04

Baseline `92d4e0efdcc6250f0d9d6e832d07aaa76b9b88db` was checked against both GitHub main and the peeled V13-WEB-STABLE tag. Isolated branch `v13-web-corrections`. Production rollback remains `e44d684506d88e9136c1d79bb421c790a98a92ac`.

- **A01.** Stable passed rapid writes, navigation, linked move reorder interleaved with a plan write, genuine stale-tab rejection, recovery export/import and confirmed reload. The precise owner Android conflict was not reproduced. `persist` checks the observed plan revision and replays only recognized same-session move-order transitions. The warning previously appended two adjacent bare buttons. It now uses a wrapping shared button group with the established 6 px gap. Revision tracking and reload behavior are unchanged.
- **A02.** The old Final forms tile counted fulfilled planned slots, so restoring that expression would still tie the count to the plan. The replacement tile counts actual non-Egg party entries at terminal stages in the edition's existing species catalog, out of six party slots. Any indexed eligible evolution branch makes a species non-terminal. Known non-evolving species count, empty or unclassified entries do not. Decoded form records use their saved species ID. The other three counters and the two-by-two grid are unchanged.
- **A03 deferred.** `reconcileOwnership` updates identity bindings, fulfillment stage and ownership profile. It does not record whether a matching unevolved target is an explicit stage choice or an instruction to follow the live party. Migration also intentionally preserves the selected During target. Automatically changing species would risk overwriting that intent and carrying incompatible planned moves and acquisition targets. A safe next step would require a durable follow-party choice and validation of the target's existing moves and selected route before any mutation. The manual evolution and linked reconciliation paths remain available.
- **A04.** Exact stable reproduced Throat Chop from an implicit Black 2 team, with a Not yet introduced result. All Moves now uses the effective edition for suggestions and validates exact selection against bundled move records. By Type shares the same availability rules and uses edition exclusions as well as verified introduction metadata. Changing edition clears an unavailable result and retains the edition on Clear filters. Existing contextual historical references remain available. The catalog does not infer move removal solely from absent learnset or acquisition data; a comprehensive later-edition availability audit remains outside this correction.

### A01–A04 regression evidence

- `node --test .github/v76/*.test.cjs .github/v78/*.test.cjs` — 116 passed, zero failed and four optional external fixtures skipped.
- `v13-rc2-recovery-browser.cjs` — the real stale-tab warning restored a gap of at least 6 CSS px when the buttons fit or wrap at 360/412/1280 in both themes. Recovery download, cancellation, confirmed reload to the winning revision, linked-save overlap and repeat writes passed.
- `v13-rc2-evolution-browser.cjs` — Final form moved from 1/6 to 5/6 on four actual evolutions, including Eevee → Espeon. Non-evolving Throh counted from the start; the empty slot did not. Explicit prior planned species remained selected until advanced manually. Planned moves, identity and locks survived advancement.
- `v13-web-corrections-browser.cjs` — implicit Black 2 and explicitly selected Sun, keyboard exact search, invalidated result on edition switch, team filter/reset, 101-machine browse and contextual cross-generation reference passed. The 360/412/1280 both-theme run also checked By Type using a small validated type-index fixture and actual bundled move records.
- Existing Chromium RC5, Move Checker, Planner migration, forecast and linked-save/inventory suites passed. A timing-sensitive custom-opponent stat assertion failed once on both the candidate and exact stable baseline in the separate 6v6 harness. The linked-save forecast and opponent persistence flows were also exercised. No Battle code changed.
- The exact stable-to-candidate package test passed fresh, cached and offline-upgraded checks. Failed install preserved the old shell. Successful retry kept the existing team, plan, theme and downloaded Black 2 artwork. Simulated live hosted offline navigation remains unresolved. No physical device or original owner-save evidence is claimed.

## Final V13 Battle score correction

Baseline `dfef40ba2e247c597f0f94f410d3c719c706550e` matches production main and the peeled `V13.1-WEB-STABLE` tag. Android draft PR #4 was verified at `59a6423ee08dc35d8e72f3018eb9f3a35a99147d`. The correction branch is `v13-battle-score-final`; the stable Web SHA is the rollback.

Exact stable reproduced `Score —` with `Charges first` for Fly in Single Battle. `moveCard` in `v74-ux.js` computes both score bounds with `expectedPower`, then suppresses the score whenever `forecastNote` is nonempty. Future Sight and Hyper Beam also reproduced the suppression. Recommendation eligibility is independently guarded by `analyze`, `moveValue`, and the card sort. 6v6 uses win forecasts and damage instead. [Stable Fly card](v13-battle-score-evidence/baseline-fly.png)

Run `TD_SUPPRESSED_SCORE_BASELINE=1 node .github/v78/v13-battle-forecast-browser.cjs <exact-stable-origin>` to reproduce. The candidate makes the regular Battle label use the existing score even if the forecast is unavailable. 6v6 win forecasts, card sort, tactical exclusions, crowns, damage ranges and behavior notes use their original paths. Only `v74-ux.js` runtime logic changed. `index.html` and `sw.js` use matching shell and script version keys. The production-ready source has no owner preview stamp.

| Rendered controlled fixture | Stable | Candidate |
| --- | --- | --- |
| Black 2 Fly against Flying-weak Grass/Fighting target | — | 193 · Charges first |
| Emerald Fly, historical 70 base power | — | 150 · Charges first |
| Black 2 Future Sight | — | 197 · Hits on turn 3 |
| Black 2 Hyper Beam against a recovery-item target | — | 56 · Recharge after hit |
| Crunch | 45 | 45 |
| Revenge, activation unknown | 68–135 | 68–135 |
| Endeavor and Screech | — | — |

Fly's Black 2 fixture uses `round(90 × 0.95 × 4 × sqrt((100 + 30)/(72 + 30)) / 2)` from the existing formula, including the established charge-turn divisor. These are the app's existing matchup scores. No probability or guaranteed action is implied. [Candidate Fly card](v13-battle-score-evidence/candidate-fly.png)

- The updated existing forecast browser harness passed on the exact stable baseline in reproduction mode and the candidate at 360, 412 and 1280 CSS px in both themes. It uses shared Single and Double Battle rendering, checks the eligible move and crown, verifies no crown for a sole delayed or charging move, and retains the 6v6 forecast and damage assertions.
- The final Node regression ran 120 cases, with 116 passes, zero failures and four optional external save fixtures skipped. The first candidate run caught two verification setup issues. The fixture oracle had counted the Grass/Fighting target as 2× instead of 4×, and the worker key needed the matching application URL version. Both were corrected and rerun.
- Existing RC5, Move Checker, A01/A04 and stale-tab recovery browser scripts passed. No data, scoring formula, ranking, Planner or native changes. Rendered evidence is in this draft PR. Production publication and Android reintegration remain separate gates.


## V13.3 Web release candidate

V13.3-WEB STABLE brings together the reviewed Battle, navigation and Team Planner improvements in draft PR #13. The final visual changes align the expanded navigation divider with the primary indicator and emphasize score values in Single and Double Battle.

The application shell, About screen and service worker identify the same version. The owner preview adds its build stamp during private packaging. The published rollback checkpoint is [V13.2-WEB-STABLE](https://github.com/alexandrestp337/Tak-Dex/tree/V13.2-WEB-STABLE), commit `2ed78e7fba644383c3fab2393a989954fa04c912`.

## BAT-002 review candidate

The Unova presets now use reconstructed trainer IVs and natures only where a version-appropriate roster entry matches on species/form, level, held item and ordered moves. The stat display labels that provenance and explicitly marks zero EVs as assumed. Other entries retain estimated stats. Existing Challenge Mode stat-level corrections, manual offsets and imported player stats remain in use.

- PokeDaisy cartridge extraction, `717f4f49979f4aa5c4c8f4cd64638a0fa935d844`, `gen_gen5_guide.py` and English guides, supplies the roster identity. Dynamic-Calc `6d7bafe9a4de51a4de5eac51fbb87d4d5550b560`, `backups/bw.js` and `backups/bw2.js`, supplies the independently cross-matched decoded IV and nature values. Pokeweb `8b6619808386d0f53a6d95fd22da2258c25a57b8`, `models/trpok.rb`, documents the PID-to-nature reconstruction. The released data has no raw difficulty byte for independently regenerating every PID.
- Reconstructed coverage per game is 76/84 Black and White slots and 143/179 Black 2 and White 2 slots, including all 13 Colress slots per sequel. Sequel Elite Four and Iris normal/Challenge first battles and rematches are covered 108/108. Easy Mode variants, unresolved roster profiles and owner-specific Golduck Speed comparison remain outside the verified coverage.
- 6v6 moves and threats use full HP for forecasts. The Colress battle fixtures verify the known held Air Balloon's Ground immunity. Move Checker now restores the comparison on contextual return and allows titles to wrap at spaces.
- Preview rollback is accepted v88, Web `fcb62852732c983071e1ef6d444513b227a8e098` and Site source `45b0db4a210c8bd1f575afb99b1bf01c7ff0cffd`. The private issue contains the exact-head test and publication evidence.

### BAT-002 R2

Owned form and shiny artwork use the same resolver in saved teams, Builder, Battle and 6v6, Planner, and Move Checker. Cached shiny art remains usable offline. A missing shiny asset falls back to the normal artwork for the same form. Artwork uses the existing runtime cache and adds no bulk package download. Move Checker restores comparison state without requesting search focus. Touch-release cancellation is limited to shortcuts already activated through the bottom navigation's pointer handler.

## V14 Web Stable candidate

V14 packages the accepted v99 Web functionality from `1f99f084c19e884d31c06628ddb556cbab3c7eff` in draft PR #14. The production shell and About identify the build as **V14-WEB STABLE**. The service worker installs a new versioned shell and validates the release identifiers before activating it. The packaged Web app retains the existing app identity, origin, downloaded reference packs and artwork. Preview-only UI remains conditional on the private shell.

The accepted functionality includes the Generation VI acquisition and Trainer improvements, read-only X/Y/OR/AS main-file import, and scoped Mega Evolution and Primal Reversion battle analysis. Generation VI automatic save synchronization and relinking remain disabled pending reliable save ordering. Generation V retains its existing supported synchronization behavior.

The proposed production tag is `V14-WEB-STABLE`. The existing production and rollback revision is `46c193a7d72d0b016e073d3eb3cc7a6f9c759e00` (peeled `V13.3-WEB-STABLE`), with tree `598c08545af8c67596c01779c10e5da0990fb11d`. Publication requires approval of the exact production candidate tree. If rollback is later authorized, restore the previous tree through a reviewed revert and verify the resulting Pages build and worker. A failed-install recovery test does not establish safe downgrade of newer user edits.

Verification uses the exact production-shell package and previous stable revision on one loopback origin. It covers fresh navigation, an activated and reloaded worker, an interrupted install followed by recovery, and offline reload with team, plan, theme and downloaded artwork. The hosted regression workflow's focused PR lane verifies the exact candidate head separately. It does not establish a live GitHub Pages offline upgrade, and the package lane's loopback browser does not reproduce the known hosted offline-navigation limitation. This candidate evidence is separate from owner and native-device acceptance.

Package captures from the production candidate show About on [fresh load](web-014-package-evidence/fresh.png), [controlled reload](web-014-package-evidence/reloaded.png) and [offline after upgrade](web-014-package-evidence/offline-upgraded.png). The package test also verifies every service-worker shell entry and checks the cached application bytes against the candidate.
