# Tak-Dex — living visual design register
Revision 19 | 2026-11-28 | Final baseline approval pending

## Workflow and handover
This branch is documentation-only; do not merge it into the application or deploy it. The project manager maintains this register on demand and as new feedback arrives. Future general handover TXT documents link to this register rather than duplicate it. Keep stable IDs, exact owner requirements, evidence, revision history, approval status and protected exceptions. Inspect latest accepted source and computed styles before rendering; verify both themes at 360/412 CSS px and desktop. Obtain owner approval of baseline standards BEFORE app-wide implementation. Preserve previously approved sizes/layouts unless explicitly authorized; consistency is not forced uniformity. Consolidate related work, resume rather than restart unnecessarily, and use internal checkpoints across five-hour allowance windows. Include all referenced evidence in Codex assignments and verify packaging. Document approved exact CSS in VISUAL_DESIGN_STANDARD.md. Never claim physical or browser testing that did not occur.

## Current authority
Accepted Web UI DEV7.4: 7dbe3dfcde371abcc5ed307d3a0fefb0071234ea, preview v35, branch v78-database-development, draft PR7. [Existing source-verified standard](../v78/VISUAL_DESIGN_STANDARD.md). Subsequent database work ongoing; verify latest accepted source before edits.
Android RC2 8be597fd78c9f106c0b587369ade998790ec0fc5 physically accepted 10/10; stable packaging 9e56366a204f968baf4a6bdf41834847ff71747c built, signing/upgrade/merge/tag deferred. No new APK for nonblocking visual feedback.
Final visual DEV: inventory and render standards, owner approval, then application-wide implementation; then functional audit/Web release and Android V12.

## Render and approval register
All VIS entries require final baseline rendering and owner approval; historical approvals remain binding until specifically revised.

| ID | Render target | Requirements / evidence |
|---|---|---|
| VIS-01 | Standard buttons | Compare height, width, padding, radius, typography, border and states. Custom Opponent Save/Delete oversized: owner explicitly requests reconsider dimensions. My Team radius standard to choose; linked-save four equal columns protected, radius may be reconsidered with approval. Evidence: oversized_opponent_buttons, linked_save_radius. |
| VIS-02 | Destructive and disabled buttons | Red outline/red text rather than red fill; normal neutral buttons; disabled states consistent. Include Custom Opponent Delete and Unlink/Delete team comparison. |
| VIS-03 | Collapsed selectors | Compare Battle native selector and approved first Planning deadline variant; remain different, final standard to approve. Protect overall approved dimensions/placement. Evidence: deadline, battle_selector, remaining_selector_variation. |
| VIS-04 | Expanded selector menus | Theme-aware menus; preserve keyboard, focus, scrolling, selection and dynamic Offline Data indicators. |
| VIS-05 | Searchable dropdown | Owner direction: dropdown/results outer box red outline; individual results grey borders. Preserve results container and cards; no removal for single result. Input inactive grey, focused red and selected-result treatment to render/approve as proposed refinements. Apply to Pokémon/move/item/location searches where appropriate. Evidence: search_results_red_borders, unavailable_move_details. |
| VIS-06 | Text inputs/focus | Compare neutral fill/border, focused outline, text, placeholders, clear button size/radius, padding and disabled states. |
| VIS-07 | Chevrons | Disclosure right collapsed/down expanded, not up. Proportional to text (.5em, stroke .125em), inline gap .375em for Pokédex methods; selector down arrow distinct. No duplicate arrows. Preserve accepted R6 and parent-only Move Checker layout. |
| VIS-08 | Cards/containers/spacing | Compare borders, radii, inner spacing, separators and nested hierarchy. Protect approved local layouts. |
| VIS-09 | Typography | Establish sizes/weights and hierarchy; scale icons to adjacent label. |
| VIS-10 | Move cards | Compare approved Battle/6v6 name top-left/type top-right/category below, STAB and metrics; search card category/metric format candidates for approval, not automatic redesign. |
| VIS-11 | Dialogs | Compare standard actions and confirmation sizes; red-filled Import OK inconsistent. Protect approved unsaved Pokémon three-action layout and Stats Reset confirmation. |
| VIS-12 | Location links | Preserve actual inline ⌖ symbol, map-link color, underline and contextual navigation. |
| VIS-13 | Themes/responsiveness | Verify both themes and mobile/desktop with approved exceptions. |

## Protected historical references
- [DEV7.1 R2 two button layouts](../v78/Tak-Dex_DEV7.1_Two_Button_Layouts_R2.html): native four equal columns, 28px height, 4px gap, 6px radius, 1px border, 3px horizontal padding, 11px/600; unsaved Pokémon three actions 28px height, 6px gap, 6px radius, 12px/600. Native radius specifically queued for reconsideration; no silent resize.
- [Offline Data R2](../v78/Tak-Dex_Offline_Data_Design_R2.html): approved two panels, 36px selector/action, 76px wide/32px min Remove; preserve indicators and pack behavior.
- [Pokédex R6](../v78/Tak-Dex_DEV7.4_Pokedex_Reference_R6.html) and DEV7.4 physical acceptance: compact independent Move Reminder/Egg/Tutor detailed acquisitions; label beside chevron, collapsed default, map link and requirements retained. Actual label ~13.33px, arrow ~6.66px. Move Checker must NOT inherit nested disclosures; retain only parent heading and direct details.
- Stats Reset hit area 32x32, icon 15px; confirmation title only Reset stats?, Cancel/Reset; Hidden Power compact six-column table; planner evolution 7px divider clearance, two columns; move filter Clear filters matches own Water tile, not other panel. See existing GitHub standard.
- Battle/6v6 approved shared metric alignment, move name no wrap preferred, damage bars and turn-order information protected. Preserve footer Developed by WHOASP.

## Nonvisual findings (separate)
Edition-specific move search filtering: Dragon Ascent and Dragon Cheer must not appear for Black 2; ORAS vs XY edition distinctions; consistent known type badge/search/detail metadata; accuracy 0% for bypassed checks incorrect, distinguish always hits/none. Audit globally during database/functional work. Import warning about acquisition outside exported party: investigate stale/legitimate metadata, not proven corruption.

## Asset inventory and transfer status
Original local package Tak-Dex_Visual_Standard_Handover.zip (revision 1) contains 16 entries: original register, four HTML references, ten screenshots and SHA256SUMS.txt. Existing repository references linked above remain accessible from this branch. The local ZIP and screenshot binaries have not yet been transferred to GitHub; do not claim complete asset upload. Outstanding local files: approved_references/Tak-Dex_DEV7.1_Button_Reference.html; approved_references/Tak-Dex_DEV7.1_Two_Button_Layouts_R2.html; approved_references/Tak-Dex_Offline_Data_Design_R2.html; approved_references/Tak-Dex_DEV7.4_Pokedex_Reference_R6.html; feedback/deadline.png; feedback/battle_selector.png; feedback/pokedex_before.png; feedback/rejected_nested_disclosures.png; feedback/remaining_selector_variation.png; feedback/oversized_opponent_buttons.png; feedback/linked_save_radius.png; feedback/import_dialog_warning.png; feedback/unavailable_move_details.jpeg; feedback/search_results_red_borders.jpeg; SHA256SUMS.txt. Preserve original evidence bytes. The register is not a substitute for the entire project roadmap.

## Revision history
- R1: local visual handover package, VIS-01–13 and reference evidence.
- R2: GitHub documentation branch; changed maintenance protocol to on-demand delivery and repository-based handover; binary upload pending.

## VIS-14 — Interactive Maps expanded filter (pending render and approval)
Owner feedback 2026-11-28: expanded filter wastes vertical space; remove redundant “Show” label. Proposed for approval: one compact row with landmark selector and Clear filters, preserve usable touch targets, existing filter toggle, selected state, filtering/reset behavior and responsive geometry. Inspect accepted source before rendering; do not implement until approved. Screenshot evidence supplied as 1795913757938.jpeg (binary transfer pending). Include in final visual cleanup, not map artwork integration.

- R3: Added VIS-14 map filter compactness feedback and pending reference.

## VIS-14 extension — Fullscreen map search/filter (pending render and approval)
Owner feedback 2026-11-29: place funnel at end of fullscreen search bar, matching existing searchable-filter patterns. Compact expanded panel: remove Show label; use landmark selector and Clear filters on one row where feasible, preserve touch targets and map area. Inspect current accepted components before rendering. Evidence 1795932316629.jpeg; binary upload pending.

## Functional carry-forward — persistent map view
When leaving Interactive Maps for another Tak-Dex screen and returning, restore fullscreen/regular state, edition, exact camera zoom and pan, selection/highlight, search and filter state including disclosure. Preserve shared artwork/overlay transform; explicit Reset and edition switching retain intended semantics. Test normal navigation and contextual return, both regular and fullscreen. No change to current scheduled Gen VI work.

## VIS-15 — Gym readiness independent disclosures (concept approved)
Each gym independently expandable; all open at zero badges; newly completed gyms collapse on recognized progression, next/upcoming expanded by default; manual disclosure states survive ordinary rerenders/navigation. Preserve gym header, status, map link, existing Pokémon artwork/cards and A/P coverage. Use source-verified proportional right/down chevron; final rendered baseline pending. Evidence 1795932068731.jpeg; binary upload pending.

- R4: Record fullscreen filter extension, persistent map state and approved Gym readiness concept.

## VIS-14 — Owner approval and regular-mode extension
Owner approved the fullscreen compact arrangement on 2026-11-29: search field with funnel at its end, expanded panel with landmark selector and Clear filters on one row, no Show label. Apply the same search/filter arrangement in regular mode. Move game selector to a separate full-width row above search; remove redundant Search & zoom text (retain accessible label). Preserve existing search, filter and game-selection behavior and approved map geometry. Fullscreen retains search/filter only, no added game selector. Concept approved; exact source-derived geometry to be rendered and confirmed in final baseline review. Additional screenshot 1795932514561.jpeg; binary transfer pending.

- R5: Owner approves compact fullscreen arrangement and extends it to regular maps with game selector above search and redundant heading removed.

## VIS-11 extension — Compact Pokémon long-press action dialog
Owner feedback 2026-11-29: existing Pokémon action menu (Espeon example, Open Pokédex / Cancel) is vertically oversized. Render a compact variant for approval using source-verified shared dialog and button standards; reduce excessive title spacing, padding and button height where approved, preserve title and both actions. Do not invent dimensions or silently change protected dialog layouts. Evidence 1795932831519.jpeg; binary transfer pending.

## VIS-15 extension / functional requirement — Gym and Elite Four Pokémon long press
Long-press any Pokémon in Team Planner Gym readiness or Elite Four readiness to invoke the same existing Pokémon action menu (Open Pokédex / Cancel). Reuse the existing interaction/component, preserve ordinary tap coverage details, scrolling, contextual return and independent gym disclosures. Verify touch behavior on Samsung, including absence of native text toolbar. Evidence 1795932770287.jpeg and 1795932831519.jpeg; binary transfer pending. Integrate during final refinement, not ongoing database development.

- R6: Add readiness Pokémon long-press parity and compact action dialog; regular/fullscreen map filter layout VIS-14 explicitly approved by owner.

## VIS-11 — Owner-approved Pokémon action dialog arrangement
Owner approved the compact horizontal concept: Pokémon name as title, Open Pokédex and Cancel in one row, equal-width neutral buttons, reduced vertical padding and title spacing. Reuse for equivalent two-action Pokémon menus across the app; preserve distinct previously approved dialogs and existing actions. Exact height, radius, typography and gaps remain subject to source-derived final visual standard approval. No implementation before final visual DEV.

- R7: Record owner approval of horizontal Pokémon action dialog.

## VIS-11 — Three-action Pokémon dialog variant
Owner requests two equal-width Pokédex actions side by side on the first row (retain species-specific labels), with full-width Cancel below. Compact vertical padding and title spacing; same neutral button standard as approved two-action Pokémon dialog. Verify longest supported labels at mobile widths, preserve actions and contextual return. Arrangement requested by owner; exact rendered baseline pending final approval. Evidence 1795933043180.jpeg; binary upload pending. This local variant does not supersede the approved three-action unsaved Pokémon confirmation.

- R8: Record compact three-action Pokémon dialog arrangement.

## VIS-11 — Final approved Pokémon action menu naming and layout
Owner approved the revised three-action concept and explicitly requested the equivalent single-Pokémon change. Both use the title “Open Pokédex” and species-only action labels (no redundant Pokédex prefix). Single Pokémon: equal-width species button and Cancel on one row. Two Pokémon: equal-width species buttons on first row, full-width Cancel below. Neutral styling, compact padding and title spacing. This supersedes earlier VIS-11 Pokémon action menu title/label arrangements, not unrelated confirmation dialogs. Validate long species/form names at mobile widths; exact dimensions follow final source-verified approved dialog standard. Preserve existing actions and contextual return.

- R9: Owner-approved unified Pokédex action menu title and species-only buttons for both variants.

## VIS-11 — Quick compare and comparison action dialog
Owner approved compact Quick compare structure: retain candidate name, both slot rows, Replace actions, dividers and side-by-side Close/Open Compare actions with existing disabled behavior; reduce vertical padding, spacing and button heights according to final approved standards. Owner also approved comparison action menu with equal-width Compare/Open Pokédex on first row and full-width Cancel below. Owner raised long Pokémon name concern; proposed title “{species A} vs. {species B}” removes redundant wording, permits natural wrapping for exceptional long species/form names without clipping or excessive shrinking; title refinement pending owner approval. Preserve all existing comparison and navigation behavior, previously approved exceptions. Source-verified rendering and exact dimensions remain pending final design review. Evidence 1795933396480.jpeg and 1795933441622.jpeg; binary transfer pending.

- R10: Record approved Quick compare compaction and comparison action arrangement; shortened title proposed pending approval.

## VIS-11 — Final comparison title approval
Owner explicitly approved the shortened comparison title “{species A} vs. {species B}” on 2026-11-29. Prefer one line; allow natural wrapping for exceptionally long species/form names, without clipping or excessive font shrinking. Compare and Open Pokédex remain equal-width neutral actions on the first row, Cancel full width below. Quick compare compaction also remains approved. Exact geometry follows final source-verified standards; no implementation yet.

- R11: Owner approves shortened comparison title and long-name handling, resolving R10 pending decision.

## FUNC — Ability-aware Pokédex matchups
Owner requests dynamic Type Strengths & Weaknesses based on selected ability. Black 2 Koffing with Levitate currently shows Ground 2x despite selected ability; expected ordinary Ground damaging attacks 0x, Psychic remains 2x. Recalculate immediately on ability/edition/species change using shared historical battle mechanics; no ability selected retains base typing, do not assume unknown ability. Account for applicable immunities, multipliers and conditional offensive/defensive effects with explicit conditions and exceptions (e.g. Mold Breaker, Gravity); distinguish type effectiveness from damage modifiers and status move interactions. Verify legal historical abilities, including screenshot's Stench (Hidden) in Black 2, rather than assume legality. Preserve layout. Regression evidence 1795933851345.jpeg; binary transfer pending. Final functional audit, not ongoing Gen VI overnight development.

- R12: Add ability-aware Pokédex matchup requirement.

## FUNC — Search relevance ordering regression audit
Owner reiterates previously requested prefix-first search ranking. Exact name first, then starts-with query, then contains query, deterministic alphabetical ordering within equivalent groups (proposed tie-break); preserve applicable aliases and edition eligibility. Screenshot 1795934344802.jpeg shows Gy -> Gyarados, Elgyem, Scraggy; this alone does not establish a prefix ordering failure since the prefix match is first. Test queries with multiple prefix and substring matches across Pokémon, moves, items and locations; inspect existing approved ranking rules and shared search helpers before changing. Preserve selection and keyboard behavior. Final functional audit; screenshot binary transfer pending. Individual red result borders separately covered by VIS-05.

- R13: Record search ranking regression audit.

## FUNC — Eevee planned evolution state mismatch
Owner screenshot 1795934976763.jpeg: selected card shows Eevee/Normal/+ Plan Final/four empty moves while editor title shows Espeon · Moveset progression. Investigate selected stage, draft vs committed plan, evolution and move state, rendering and persistence; reproduce before correcting, ensure card/editor consistent with committed state and clearly identify any unsaved draft. Preserve other slots and During/Final independence. Final functional refinement.

## VIS-01/02/11 additional regression evidence
1795935004841.jpeg Remove Eevee from Final confirmation uses filled red Remove; apply approved destructive outline/red text and compact dialog standard. 1795935068663.jpeg evolution chooser Keep Eevee uses red fill; apply neutral standard. Preserve actions and protected geometry unless approved. Screenshot binaries pending transfer.

## FUNC — Search direction clarification (supersedes R13 interpretation)
Owner clarified best match must be closest to input: downward list highest relevance at top, upward list highest relevance at bottom. Screenshot Gy shows Gyarados farthest from input, confirming visual ordering issue. Preserve logical relevance and keyboard navigation, test both opening directions, exact/prefix/substring ordering. VIS-05 red outer container and grey result borders unchanged.

- R14: Record Eevee plan mismatch, additional button evidence and corrected search direction requirement.

## VIS-01 additional evidence — Pokémon selection confirmation
Owner identifies Select Espeon (1795935164824.jpeg) as equivalent to Keep Eevee: both are ordinary non-destructive Pokémon selection confirmations and should use standard neutral styling, not red fill. Preserve Cancel and existing actions; no separate baseline or layout change requested. Include in global button audit; screenshot binary upload pending.

- R15: Add equivalent Select Pokémon button regression evidence to VIS-01.

## FUNC — Eevee evolution planning follow-up
Owner reports resetting the plan resolved the earlier card/editor mismatch, suggesting stale state but not proving root cause. Still required manually searching Espeon in Final despite Eevee already planned. Provide normal direct evolutionary selection across During game and Final, preserving lineage, compatible moves, independent stage movesets and edition-specific evolution conditions (Espeon friendship/daytime in Black 2). Do not require unrelated replacement search for legitimate evolution. Reproduce branching evolution workflow, stage transitions, reset/reload and persistence; preserve existing approved planner geometry and other slots. Evidence 1795935276285.jpeg; binary transfer pending. Consolidate with R14 functional finding; no interruption of scheduled database work.

- R16: Record successful reset workaround and remaining direct evolution planning requirement.

## FUNC — Maximum HP battle calculation baseline
Owner clarifies imported remaining/current HP must not affect battle calculations; use maximum HP and assume full health by default. Preserve imported current HP as data if already collected, but exclude from default damage percentages, KO estimates, survivability, ranking and recommendations. For HP-dependent moves/abilities use full-health baseline, distinguish conditional ranges or explicitly modeled battle conditions where already supported; do not add new controls without approval. Preserve regular Battle's existing level-independent base-stat calculation contract and 6v6 actual-stat calculations. Test identical Pokémon with different imported current HP but same maximum HP: identical default results. Audit both engines and shared coverage where applicable; no unrelated data collection or UI changes. Final functional refinement; current implementation not yet verified.

- R17: Record maximum-HP-only default calculation requirement.

## VIS-09 — Description text width and line spacing
Owner feedback: Move Checker Assurance description (1795936865373.jpeg) appears to wrap prematurely and has excessive vertical line spacing. Inspect actual source, computed available width, line-height, whitespace and source text newlines before determining cause. Render full available inner-card width, natural wrapping, compact consistent paragraph spacing; preserve intentional meaningful formatting. Audit equivalent move/ability/informational descriptions globally. Final visual baseline approval required for exact typography and spacing; screenshot binary transfer pending.

- R18: Add description width and line-height regression evidence.

## FUNC — Dual-Pokémon card long-press parity
Owner reports Pignite → Emboar dual card opens only Pignite action menu (1795937210497.jpeg), whereas Blitzle → Zebstrika correctly offers both (1795937245352.jpeg). Every dual-Pokémon card must offer both displayed species on long press, independent of ownership, planned evolution, stage, fulfillment or lock state. Reuse approved VIS-11 Open Pokédex dialog with two equal species buttons above full-width Cancel. Preserve single-species behavior, normal tap, navigation and contextual return. Reproduce and inspect actual implementation before correction; root cause unverified. Final functional refinement; screenshot binaries pending transfer.

- R19: Record dual-Pokémon long-press parity regression.
