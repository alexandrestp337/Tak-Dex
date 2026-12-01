# Consolidated owner audit corrections

Baseline and rollback are private v66 `d023899c0f32e9c1ce229815026b54cd89e1641e`, draft PR #7. Group A was staged independently, followed by the integrated work and cleanup. Production stays at `0db535bd8b3c3945052489f75997e1d4987669d9`.

| Finding | Disposition |
| --- | --- |
| VF-012 | Preserved and re-measured Phase 1 inline editor bounds, gap, all corners and stage controls. |
| VF-013 | Preserved the Phase 1 screen-reader-only duplicate deadline marker and red route indicator. |
| VF-014 | Preserved the peer dialog radius and measured Escape focus return. |
| VF-015/027 | Both Gym and League use the six-track roster grid, three qualifying cards per row and compact Planner badge rules. Duplicate slots, STAB, existing equivalence suppression and no-hit text remain. Clay fixtures cover six counts including zero. |
| VF-016 | Single fullscreen location heading, aligned regular card edges even at desktop, established map disclosure treatment. Opelucid City and map bounds tested. |
| VF-017/018 | Document-and-magnifier SVG in the unchanged 36px Checker square. Redundant instruction removed. |
| VF-019 | Compacted applicable heading, Builder, By Type and tool navigation actions while retaining protected square filters and selectors. All Android-only variants remain unverified. |
| VF-020 | Type badges precede full-width wrapping metrics in Planner comparison, suggestions and Battle cards. Targeted damage fixture covers conditional populated rows. |
| VF-021 | Existing controls now appear together within Battle settings, with static section titles, inline base values and a two-column stats grid. |
| VF-022 | Kept custom opponent preset, name and mode state through return. In-app navigation fixture exercises custom state. |
| VF-023/038 | Red suggestion outlines and neutral row separators. Hidden redundant browse affordances retain existing keyboard pathways; Compare fields measure against their adjacent game picker. |
| VF-024 | Compacted collapsed opponent card summaries while keeping the existing controls. Additional conditional row sizing variants remain unverified. |
| VF-025/042 | Shared paired grid tracks align adjacent damage bars. Light mode uses the established theme edge token for the empty segment. Positive and negative colors remain. |
| VF-026 | Comparison gesture is attached to the selected matchup header in Battle and 6v6. 6v6 affirmative and ranked-strip negative keyboard gesture tested. Physical hold remains unverified. |
| VF-028 | History icon shares the existing square filter and input geometry. Inline panel shows edition labels and clears the expanded state on pick. Cross-edition selection tested. |
| VF-029/030 | Shared result gaps replace separate Where to get margins. Tighter Pokédex ability and action spacing retains the existing selectors and buttons. |
| VF-031/037/039 | Removed generic advisor, type-checker and comparison explanations, including Quick takeaways. Preserved the data, shortcuts and actual move effects. |
| VF-032/033 | Evidence summary follows By Type cards. Encounter renderer receives the active edition and links only resolved map locations. Full map return and alias inventory remains unverified. |
| VF-034 | Description paragraphs normalize incidental hard line breaks and use available width; Earthquake measured with all six history columns present. |
| VF-035 | Centered secondary compatibility text without changing grid or type colors. |
| VF-036 | Deduplicates only equivalent presentation rows using raw location, displayed fields and normalized condition order. Tests retain different seasons. Raw encounters are untouched. |
| VF-040/041 | Compact Offline Data header and Database Coverage inside the existing Storage & offline card. Destination verified in the tools browser fixture. |

VF-009 and VF-011 were carried forward without another redesign, pending owner acceptance. Exact historical Quick Compare geometry and the original Pokédex two-tab artifact remain unavailable. Physical Samsung/Android and hosted offline upgrade remain unverified.

The HTML references were rendered directly in Chromium without importing the sample styles or artwork. Run `final-visual-browser.cjs`, `final-visual-battle-browser.cjs` and `visual-phase1-browser.cjs` with the local app server and Playwright. The integrated screen matrix uses 360, 412 and 1280 CSS px in light and dark. The populated Battle fixture adds three geometry/theme cases.

The final screenshot inspection exposed a specificity conflict that stacked Builder base values on the next line. The final fixture checks the actual text bounds for all six labels at 360, 412 and 1280 CSS px. All three cases passed after correcting the Builder scope. A separate Black 2 By Type fixture opened the linked map location, returned to the expanded encounter and confirmed the evidence summary below the last card. The final shell uses cache version `78.0.0-visual.11`.
