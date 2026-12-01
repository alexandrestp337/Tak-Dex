# V78 reassignment acceptance candidate

Baseline owner-only preview v54, branch `v78-database-development`, commit `9666b5f8f42b0eb6462cbbb43a38c70dec878758`. Draft PR #7. Production baseline `0db535bd8b3c3945052489f75997e1d4987669d9`.

## Root cause and recovery

Both original owner exports import through the normal file picker. The earlier export has Tepig on the active party and the Emboar plan refers to its PID. In the later export the active party has Pignite with a different PID while the Emboar plan still stores Tepig's PID as both origin and fulfilled identity. The earlier and later records share all six IVs, nature and ability, and their levels progress from 8 to 18. These are supporting observations. The owner confirmed external shiny editing changed the PID.

The v54 planner skipped the match review for plans that already had a saved PID. Its existing Use Pokémon action was restricted to empty slots. Neither path could repair the filled Emboar slot. Import preserved the saved association as exported, exposing the same defect as the existing browser state.

The filled slot now offers compatible party individuals with distinct saved identities. Each choice uses the existing confirmation dialog. Candidate suggestions can use IVs, nature, ability and level progression when the plan has a prior verified observation. Legacy plans without that observation still offer compatible candidates with party position and level. No attribute matches are treated as proof or applied automatically. The planner checks ownership across During and Final, including inactive stages, and checks the candidate again before writing. The selected identity follows subsequent sync and party reorder.

Reassignment retains the saved target, stage choices, move lists, manual choices and lock. It updates the ownership fields, recalculates the live route and derived learnset, and keeps the provenance of a previously chosen acquisition route. The confirmed owner fixture restores Pignite and Emboar artwork, the remaining Lv. 36 requirement, stage-specific moveset titles and both Pokédex actions. No separate Pokédex navigation change was needed.

The existing header shows `V78 Reassignment RC1` from the running application script. The service worker installs the new shell as a unit and checks that the script matches the shell version. Within-deadline copy is visually hidden while its accessible text, acquisition color and the late or unknown states remain.

## Verification

| Status | Evidence |
| --- | --- |
| Pass | v54 baseline reproduction using both original JSON files. The later export shows the previous match absent and offers no reassignment action in the filled slot. |
| Pass | Unchanged original exports through the file picker. Cancel leaves the plan unchanged. Confirm repairs the PID and preserves stored moves, stage choices and lock. Dark mobile Chromium verifies both Pokédex actions and Back, with Lv. 36 and both stage titles. |
| Pass | Existing browser storage staged under v54 and upgraded in place. Verification includes a locked plan with matching prior traits, protection for an individual already owned by an inactive During stage, the visible active build, retained map cache, and an offline reload. |
| Pass | Checksummed Gen V save updates test same-identity evolution, party reordering, a second intentional reassignment, two compatible same-species individuals and suppression of ambiguous duplicate PIDs. Wider browser smoke covers the earlier functional candidate and the Planner storage and navigation flows. |
| Pass | 79 focused Node checks covering retail and synthetic save parsing, import compatibility, Battle, acquisition data and offline shell and artwork integrity. |
| Baseline failures | Older DEV1 and DEV2 browser harnesses use retired selectors. The older DEV7.1 inventory test pins an obsolete Egg donor count. These were already reproduced on the baseline in the [previous correction report](FUNCTIONAL-CORRECTIONS.md). |
| Deferred | Physical Android validation, global visual overhaul, the deadline information dialog, and the exact scope of earned TM/HM inventory indicators. |

The originals were used as private fixtures and are excluded from Git and the preview. To reproduce, run `node .github/v78/reassignment-browser.cjs <earlier-export> <later-export>` with Playwright Chromium available and `TD_MAP_URL` pointing to the local checkout. The browser test serves the baseline shell for its in-place upgrade case. Use `--baseline` with v54 to reproduce the original symptom.

## Owner acceptance

1. Open the existing Emboar slot and choose **Use Pignite**. Cancel once, then confirm. Check that the previous-match message goes away without resetting or removing the slot.
2. Check During and Final moves, lock, Pignite → Emboar art, and Lv. 36. Hold the card and try both Pokédex links and Back. Reload or sync a newer save and confirm the same individual stays assigned.
3. Reload the preview and check the header for **V78 Reassignment RC1**. Check that saved teams are present and the green acquisition styling remains without the extra visible “Within deadline” line.
