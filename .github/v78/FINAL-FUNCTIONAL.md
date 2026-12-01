# V78 final functional candidate

Baseline and rollback: accepted private v73, `d0bc7bcec3f2a77adc709ca48961238ffeb34481`. Development branch: `v78-database-development`. Review: [Draft PR #7](https://github.com/alexandrestp337/Tak-Dex/pull/7).

## Changes

- Black, White, Black 2 and White 2 read the TM/HM pouch from the active save bank, including its inventory block CRC. Positive quantities are required. An empty verified pouch reports **Not owned**. Missing or corrupt evidence reports **Inventory unverified**, unless a valid inventory is already available for the same trainer and edition. Other generations have no ownership indicator. The team and edition context follows the existing acquisition links. Ownership is independent of legality and does not transfer in a team JSON export.
- Automatic synchronization treats a changed pouch as a new observation even when the party and progression are identical. It refreshes ownership indicators in place, leaves plans and editing state intact, and keeps existing stale, replacement and trainer protections. The first identical validated read after upgrading can fill inventory evidence absent in an old checkpoint.
- 6v6 starts every attack and threat forecast at effective maximum HP, including HP-dependent mechanics. Subsequent simulated turns use simulated HP. Imported remaining HP stays in the party data. Quick Battle retains its existing behavior.
- Maps Items, NPCs & services uses the same entry layout as TM/HM and Move Tutors. The existing disclosure, entries and location navigation remain.
- The cache namespace is `takdex-v78.0.0-functional.3`. The header build label is injected only by the owner-preview shell. The isolated release shell keeps the About version and footer.

## Evidence

| Area | Status | Executed evidence |
| --- | --- | --- |
| Generation V parsing and reconciliation | Pass | Synthetic fixtures for four editions, all 101 machine IDs, empty pouch, zero quantities, unknown IDs and corrupt inventory. Chromium normal file import and native-style Web bridge at 360 dark, 412 light and 1280 dark. Same party/progression update, old checkpoint upgrade, invalid/stale reads, trainer/edition/team isolation, reload and acquisition links. |
| 6v6 maximum HP | Pass | Rendered Black 2 forecast used identical selected Pokémon, opponent and moves at 120, 60, 1 and 0 saved HP. Matchup text, damage bars and ranked strip were identical. The Node matrix varies both sides and covers Eruption, Blaze, Multiscale, Focus Sash and Hyper Beam. |
| Focused integrated regression | Pass | 66 relevant Node checks passed, four historical external-fixture alternatives skipped. Four RC6 browser lifecycle scenarios passed. DEV1 sync and recovery suites passed, including cross-tab edits, replacement lifecycle and actual Defense Curl team/plan export and reimport. |
| Isolated release shell and cache upgrade | Pass | Chromium upgraded v73 to the new worker, then reloaded offline with the saved team, plan, theme and downloaded map artwork intact. The isolated release shell had no preview header; the owner shell had it. No production publication is included. |
| Physical and manual coverage | Not tested | Physical Samsung, Android native storage/emulator bridge and real-world save samples were outside the run. Pokédex Advisor and Planner ownership labels use the same renderer, with no separate full browser path for those two contexts. |

The broader DEV1 browser runner stops in its storage sub-suite when Playwright tries to select the intentionally hidden deadline select; that runner predates the visible deadline dialog. The sync and recovery sub-suites were run independently. The current RC6 suite covers visible deadline/lifecycle interactions.

The block and item mappings use [PKHeX item storage](https://github.com/kwsch/PKHeX/blob/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Items/ItemStorage5.cs), [BW block layout](https://github.com/kwsch/PKHeX/blob/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Saves/Access/SaveBlockAccessor5BW.cs) and [B2W2 block layout](https://github.com/kwsch/PKHeX/blob/a5311f9f55a84376fd2e2499b25d9fb9640d9f2d/PKHeX.Core/Saves/Access/SaveBlockAccessor5B2W2.cs). Item IDs 328–419 and 618–620 map to TM01–95. IDs 420–425 map to HM01–06.

## Owner acceptance

1. Import a Black 2 save and check a known owned and unowned machine in Move Checker → TM / HM. Switch to a team without a valid save and verify **Inventory unverified**. Follow the map link and check that the machine reflects the originating team.
2. Import a later save in which only machine inventory changed. Reopen the same acquisition and confirm the update. Check that the plan and party remain intact.
3. Compare the same 6v6 matchup after importing saves with identical team and opponent setup but different remaining HP. Confirm the forecast stays unchanged and the actual team still shows the different HP.
4. Open Opelucid City and compare Items, NPCs & services with TM / HM. Verify the entry layout and location interactions.

## Final Web corrections

Rollback: owner-reviewed private v74, `1bbc8e669272165bbd98a58d4f482574dc19dc86`. The corrected shell uses `takdex-v78.0.0-functional.4`.

| Scope | v74 reproduced | Corrected candidate verified in Chromium |
| --- | --- | --- |
| VF-048 Battle mode | At 360 CSS px, the segmented control used 170 × 35 px buttons with a red gradient on the active button. Planner used 171 × 42 px tabs with a 2 px active underline. | Battle reuses the Planner tab class and shared rules. Both modes matched Planner's geometry, typography, padding, text and underline colors, and transparent background at 360 dark, 412 light and 1280 dark. Double mode remained selected when leaving and reopening Battle, and switching to Single hid the second opponent. |
| Black 2 Planner Strength, HM04 | The generic machine fallback added Castelia Sewers · Hugh with timing unverified. The HM story-gate path added Castelia Sewers with After badge 2. Both displayed Owned. | One route retains Castelia Sewers, Hugh, After badge 2 and one ownership annotation. Each of Owned, Not owned and Inventory unverified was verified. The sewer link opens its existing Castelia City map marker. Pignite's Flamethrower still shows separate level-up and TM35 routes. |
| Release shell | Owner metadata enables the review header on the private deployment. | The isolated v74-to-candidate service worker upgrade retained the saved team, plan, theme and downloaded map artwork on offline reload. The release shell excluded the review metadata and header and retained the About version and WHOASP credit. |

The focused battle and offline Node suites passed all 19 checks. The existing save/ownership browser suite passed at 360 dark, 412 light and 1280 dark, including TM/HM, Maps and contextual Move Checker ownership. Browser evidence uses synthetic fixtures. Physical-device and hosted offline-upgrade testing remain outside this run. Owner Web release approval remains open.

## V78-STABLE Web release

The owner approved private v75 at `5c57cca91f6849f1ed711139ffacb61ce2139162` for production through PR #7. The release updates the About version and shell cache to `takdex-v78.0.0-stable-web-final`. Production serves the repository shell without owner preview metadata. The existing `V78-STABLE` tag and commit `0db535bd8b3c3945052489f75997e1d4987669d9` identify the prior production rollback checkpoint. The accepted successor uses `V78-STABLE-WEB-FINAL`.
