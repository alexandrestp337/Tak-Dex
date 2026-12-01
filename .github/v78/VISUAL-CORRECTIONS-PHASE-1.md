# V65 owner audit corrections, Phase 1

Baseline and rollback are private v65 at `1bf41653483fd870a49f5262ecedd205c8232d09`. Review is on draft PR #7.

| Finding | Change and reused UI | Verification |
| --- | --- | --- |
| VF-012 | The move editor occupies a full-width row inside the existing comparison grid. It uses the grid gap and shared selection radius on all four corners. The move card retains its selected border. | Measure both edges, spacing and four corners; open populated suggestions and close in During and Final. |
| VF-013 | When a late acquisition disclosure supplies the red indicator, the redundant standalone marker is visually hidden. The accessible status and route-specific details remain. Unknown and action-specific warnings remain visible. | Deadline regression exercises known late/within cases in both stages. |
| VF-014 | Removed the outer 6px override so deadline help inherits the same dialog shape as the deadline selector. | Compare computed corners with the selector and check Escape and focus return. Close sizing and copy are unchanged. |
| VF-015 | Selected Gym opponent coverage groups hits by roster slot, including duplicate species, with three cards per row sharing the six roster tracks. Reuses existing artwork resolver, roster card geometry and type-colored move badges. Aligned move rows use subgrid. | Rendered owner R1 layout reference and compared actual coverage at the three widths. Clay/Excadrill fixture exercises 0/1/2/3/4/6 members and up to four badges; checks shared tracks, row alignment and switching opponent. Existing identical-stage suppression, status calculations and League detail stay in place. |
| VF-016 | Fullscreen location content uses one map sheet surface, with inset scrolling content separated from the header. Nested regular and fullscreen headings share the existing disclosure chevron, inset and divider rhythm. | Test Opelucid City tutor disclosure in both map modes, heading bounds and scroll overflow, and other local disclosure groups when present. Existing Links, map state and filter layout remain in place. |

Run `NODE_PATH=/workspace/work/node_modules node .github/v78/visual-phase1-browser.cjs` with the local server. Set `TD_PHASE1_REFERENCE` to the owner HTML to render it directly in the same suite. The app fixture uses existing knowledge and artwork resolution; the reference's example artwork and stylesheet were not imported. Physical-device layout and owner acceptance remain separate. This phase does not close unrelated earlier Maps findings.
