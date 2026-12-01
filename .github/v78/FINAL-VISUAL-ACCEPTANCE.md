# V78 visual acceptance follow-up

The immutable comparison baseline and rollback is private v71, `d439d6c846d8dea478f2a3742c86f2c53696f4f3`. Draft PR #7 remains open on `v78-database-development`. The production reference is `0db535bd8b3c3945052489f75997e1d4987669d9`.

The owner’s Move Replacement R2, Autocomplete R3 and Map Details R2 HTML were rendered in Chromium. The app reuses the existing footer button geometry, unsaved-dialog dimensions, autocomplete components, Planner card tokens and fullscreen location disclosure. R3 supersedes individually outlined autocomplete rows. No reference HTML or original owner screenshot is in the public application tree.

## Findings

| Owner fixture | Finding and disposition |
| --- | --- |
| 190729 | VF-012/020. Paired move cards put the type badge beside the name, category beneath and complete PWR/ACC tokens on the following line. Status values and comparative green/red colors remain. The Black 2 fixture includes Flame Wheel → Flare Blitz. |
| 191018 | VF-020. Available moves use the same heading/category/metrics ordering with independently actionable move and detail controls. Timing and filters remain attached to each result. |
| 191944 | VF-023. Gy in Black 2 Marshal slot 1 exposed a legacy neutral outer border and three rounded rows. One accent outline now surrounds three square rows with neutral separators only between rows. The app uses the R3 style across popup renderers. |
| 192051 | VF-043. The generic roster change handler used to commit the input on every keystroke and clear species-specific metadata. An opponent slot now accepts a verified suggestion or explicit Clear only. Escape and invalid blur restored the original species in the fixture. The fixture uses the same roster at the default level (56 versus 57 in the screenshot) and the local sprite fallback. |
| 192249 | VF-029/044. Map to location to directory uses the existing 8px card gap. The empty 412px case went from 68px to 31px high. |
| 192353 | VF-023. Regular and fullscreen Opel suggestions use R3. The descriptive rows retain their metadata. |
| 192438 | VF-016. Real Opelucid tutor and TM82 records now share a neutral entry renderer with title then acquisition detail. Fullscreen attaches the same panel and retains a single visible location heading. |
| 192535 | VF-045. SVG label follows the projected map destination. In the 412px drag, the marker reached x=-3.96px. v71 clamped the visible label to x=87.19px. The corrected label is at x=-3.96px and hidden. |
| 193315 | VF-046. Actual Thunderbolt → Agility replacement retained warning content and cancel/accept behavior. At 412px, 37px controls became equal-width 28px controls with 6px radii. The dialog kept its 15px outer radius. |
| 193621 | VF-019. Move Checker By Type/More changed from 33px/40px to equal 32px height, matching vertical bounds. Planner upper My Team changed from 37px to 32px. The same footer geometry is used for equivalent ordinary upper navigation. |
| 193736 | VF-030. Growlithe with no ability selected uses the shared field and stack gaps. True ability selector and equal actions are preserved. |
| 194103 | VF-035. Trapinch with Hone Claws uses the shared tile renderer in the actual Selected team bar, where the prior row-only selector never matched. Both lines of “↑ Flygon · TM01” use centered tile-width text. |
| 194209 | VF-041. About’s Database Coverage uses the existing 44px More navigation style in the existing reference card. Its About version now comes from the app’s build constant. |
| Pignite Rollout | VF-020. Builder metrics use inline text flow beside the Rock badge and preserve the full conditional power explanation. The accuracy token wraps as one unit. |
| 6v6 return and collapse | VF-022/024. The normal reopen path saved the DOM but called a scroll reset. It now restores the last visible editor scroll. The 55px legacy summary minimum is overridden in collapsed opponent rows only. |

## Testing and evidence

Use `TD_MAP_URL=<local app URL> node .github/v78/final-acceptance-browser.cjs`; use `STAGE=before` to compare against the v71 assets from Git. `TD_APPROVED_LAYOUTS` points to the extracted HTML and `TD_VISUAL_EVIDENCE` chooses the render directory. Width and theme are set by `WIDTH` and `THEME`. The private documentation ledger carries the screenshot pairs and the inventory across source and runtime.

The first full run covered the core owner flows at 360, 412 and 1280 CSS px in both themes, including inline Rollout, the 6v6 draft invariant and restored scroll, one/multiple autocomplete results, rendered compact warning, Trapinch compatibility and anchored regular map label. The 412px RC6 planner lifecycle passed. Four offline shell/metadata tests passed. The broad Node invocation exposed a historical test harness failure in `dev71-moves.test.cjs`. It extracts a hardcoded source line that has contained preview DOM setup since v71. An isolated diagnostic then found stale pre-expansion egg-coverage counts. The baseline harness and database were left intact.

The genuine remaining verification limits include physical Samsung/Android, hosted offline upgrades, exact historical Quick Compare geometry and the original Pokédex two-tab artifact, and any conditional flow marked unverified in the private inventory. Owner acceptance remains pending.

## Final owner follow-up after v72

The owner’s five preliminary functional checks on v72 passed. The final follow-up preserves those flows and adds the three scoped refinements.

- VF-029. The map and side column reuse the 8px card stack. A legacy important directory margin added 8px to the second interval. Removing that margin makes both intervals 8px with a selected or cleared location. The accepted empty panel stays 31px tall in the fixture.
- VF-007. The old compact Planner measured each already-shrunk label independently. Fitting uses the measured row and arrow geometry and picks a common readable single-line size where possible. It fits whole words at one common size when the width cannot support both full names at 10px. In the Blitzle → Zebstrika fixture at 412px, Quick Attack and Thunderbolt went from 11.948px and 6.55px to 11.5px each, both on one line. Flame Charge stays full width at 163px. At 360px both use 10.56px and Quick Attack wraps between words. At 1280px both use the full 12.48px peer type size.
- VF-047. Removed the conflicting accent and selected-ink overrides for map navigation. All discovered shared link variants use the standard foreground. Icons, underlines, button layout, routing and separate acquisition status colors retain their existing definitions. The private inventory distinguishes actual city links from League headings, which do not generate links.

The final release shell is `78.0.0-visual.13`. The six application matrix logs use 21 rendered popup checks each, plus owner geometry, paths and preserved behavior. The confirmation component was run for 28 variants at each of the six width/theme combinations, with exact stateful Thunderbolt → Agility reproduction. During and Final builds use the same legal selection and persistence paths. Synthetic auto-recalculation previously dismissed the 6v6 move suggestions mid-search. The new fixture checks that an automatic recalculation leaves the suggestions visible.

`final-owner-refinements-browser.cjs` compares the v72 fixture to the current app with `TD_BASELINE=854ab8f` for reference and no baseline flag for the candidate. `final-map-links-browser.cjs` verifies actual links and routing in both themes. The two original suite failures in V76 Battle (missing `pretty` in its VM) and the V76 offline source harness failure also reproduce with frozen v71 bytes. The current offline shell checks pass. No production or native change was made.
