# DEV7.2 R3 acceptance report

Baseline `92e719ff84ad228d77342a590f8fc08374767432` on `v78-database-development`. Review is on draft PR #7 and the existing owner-only preview. The [approved Offline Data R2 reference](Tak-Dex_Offline_Data_Design_R2.html) is preserved byte for byte.

| Finding | Result | Evidence |
| --- | --- | --- |
| 1. Button styling | PASS | Team creation and Builder actions use the approved normal palette. Remove uses a red outline and red label. The screenshot set includes populated and empty Builder states, both themes and both mobile widths. The geometry comparison against DEV7.1 preserves the existing dimensions. |
| 2. Planning deadline | PASS for Web | Black 2 opens a themed picker using the existing dialog and button styles. Tested selected state, touch selection, arrow keys and Enter, and a Final deadline changing the acquisition warning. The During and Final model and persisted selection are reused. |
| 3. Stats Reset | PASS | The shared dialog shows Reset stats?, Cancel and Reset. Cancel and Escape left the level and stat overrides in place. Explicit Reset restored the imported level and all six stats, survived reload and showed the restored level in 6v6. Manual reset still restores the calculated baseline. |
| 4. Hidden Power | PASS | The six-column history table fit the rendered content at 360/412 CSS px in both themes with no horizontal overflow. Chromium verified the 31–70 and 30–70 rows and single-line power cells. The historical metadata and selected row styling are unchanged. |
| 5. Available moves hold and drag | PARTIAL | The overlapping move-name button now paints transparently above the larger selection button and shares vertical touch panning with the row’s controls. A real Chromium touch sequence exercised hold, drag, release, normal tap, contextual return and acquisition expansion. The original Samsung rendering artifact could not be reproduced or verified on a physical device. |
| 6. Offline Data | PASS | The two-panel layout follows R2 and preserves game-option status labels. A populated Red and Blue fixture survived the DEV7.1 upgrade. Switching to a partial Sapphire pack kept both downloaded rows. Removing Blue targeted Blue only and updated its indicator. Clear all emptied the inventory and preserved the team-storage fixture. The app retains its own header, footer, and live status text. |

[Rendered evidence and test logs](dev72-evidence/). Application changes are in `app.js`, `styles.css`, `v74-ux.js`, `index.html` and `sw.js`. DEV6.3 data is byte-identical. The [DEV7.1 ledger](DEV7.1.md) retains the earlier database and historical mechanics gaps. Samsung browser acceptance and Android V11 RC2 remain separate. Production and the stable tag were untouched.
