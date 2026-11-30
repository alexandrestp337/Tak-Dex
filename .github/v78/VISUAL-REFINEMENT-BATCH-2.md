# V78 Visual Refinement Batch 2

Rollback is owner preview v61 and application commit `cb0d442f834f0f2f906e036f2a9c3db848658e6d`. Scope follows the owner’s backlog reconciliation and the accepted source geometry.

| Requirement | Candidate treatment |
| --- | --- |
| Shared action semantics | Replaced the ordinary red-gradient default with the neutral theme surface. Scoped selected styles remain. Destructive actions use transparent fill and red outlines, including the team deletion and confirmation variants. Protected controls retain their local dimensions. |
| VF-004 | Four Builder searches use a 36 px input and adjacent 36 px square Move Checker action, with 26 px circular clear inside and move metadata below. Empty or uncommitted input disables Checker. |
| VF-005 | Builder and team footer actions share 32 px height, padding, type and radius. Save is shortened. The existing left/right grouping remains. |
| VF-006 | Removed excess top padding and first-title margins in team and shared action dialogs. Existing action grid is retained. |
| VF-007 and P01 | Compact tile text uses width-aware sizing and wraps at word boundaries. Existing subgrid aligns corresponding rows, preserving arrows and full-width retained moves. Empty-slot labels are centered in their status row. Existing shared evolution artwork, status, type, lock and editor structure remains. |
| VF-008 and P02 | Route/evolution controls use the deadline chevron geometry. Native single selects use a thin visual indicator with a forced-colors fallback. Candidate search keeps the square funnel and shared circular clear. Stable RC6 route rendering and shortcut order remain. |
| VF-001–003 | Kept full-width weakness groups, expanded paired move geometry and the compact dual Pokédex hold dialog. |
| Historical standards | Kept the existing suggestion layouts, R2 unsaved action grid, Stat Reset confirmation and Offline Data variants, Pokédex inline acquisition disclosure, Move Checker parent-only disclosure, and Battle/6v6 move markup. Shared button and selector styles apply where equivalent. |
| Deferred | The historical deadline information dialog still lacks exact approved reference evidence in the current handoff. Quick Compare design remains ambiguous. No changes to Builder editor attachment geometry or the existing P01 artwork, arrow and padlock geometry without a separately measured mismatch. No additional historical clutter removals were inferred. |

Targeted geometry and lifecycle regression uses `TD_VISUAL_BATCH2=1 node .github/v78/planner-rc6-browser.cjs` with the existing local app server and Chromium. The compact tile fixture adds Superpower and retains the two adjacent evolution pairs. Release cache and changed assets use `78.0.0-visual.2`.
