# V78 Planner Lifecycle RC6

Baseline RC5 v59, `80914dc58d55563fabcf4137b11f78d978c0525c`, on `v78-database-development`. [Draft PR #7](https://github.com/alexandrestp337/Tak-Dex/pull/7). RC5 v59 is the rollback point. Restore its saved version while preserving owner browser storage. Production baseline `0db535bd8b3c3945052489f75997e1d4987669d9`.

## Reproduction and root cause

At 412 CSS px dark, the same continuous RC6 browser test failed against untouched RC5 with eight missing-control checkpoints. The representative Black 2 fixture includes Blitzle in party slot 3, a neighboring Pignite → Emboar plan, and independent Growlithe and Arcanine. The current owner snapshot was unavailable.

In the Final-first sequence the main method and details disappeared after **Use Arcanine**, **choose During Growlithe**, and **return to Final**. In the reverse sequence they disappeared for During-only Growlithe, after **Keep Growlithe** and **evolve Final Arcanine**, and after switching in either direction. The persisted route remained the Growlithe encounter at Virbank Complex. The diagnostic captured an empty, hidden main route host and the matching method in the confirmed candidate card under Change Pokémon. Refresh reopened the active populated editor with the candidate disclosure closed and showed the main controls again.

RC5 gave the active stage's acquisition renderer two possible destinations. The asynchronous confirmed candidate could take the main route and details once Change Pokémon was open, with a special exception for Final-only plans. RC5 tests searched across the entire editor and waited for any route match. That search accepted the confirmed candidate's copy, including when it had moved below the moves. The Final-only assertions covered the exception. Frequent refreshes also closed the candidate disclosure before later interactions.

RC6 keeps the active stage's acquisition in one editor location above the moves. Candidate previews retain their own route when browsing an unselected candidate. Opening, clearing or asynchronously refreshing a candidate cannot move or overwrite the active route. Repeated renders with identical acquisition markup preserve the current disclosure nodes. The independent routes, stage records, moves and ownership rules use the existing model.

## Verification procedure

With the local map server on port 8961 and Playwright available in `NODE_PATH`, run `node .github/v78/planner-rc6-browser.cjs`. The same test uses `TD_RC6_CASE=412:dark` against RC5 for the failing baseline. It checks the **visible main editor** after each action and before any reload, opens the method and details, checks Virbank Complex and Fire Stone where applicable, and follows both planning directions. Later refreshes check the retained state. The test asserts the unchanged actual party, neighboring owned plan, single artwork for Final-only and exact shortcut dimensions.

```sh
node .github/v78/planner-rc5-browser.cjs
node .github/v78/planner-rc4-browser.cjs
node .github/v78/planner-rc3-browser.cjs
node .github/v78/planner-rc2-browser.cjs
node .github/v78/functional-browser.cjs
node .github/v78/reassignment-browser.cjs "$TEPIG_EXPORT" "$PIGNITE_EXPORT"
TAKDEX_REFERENCE_SAVES=/workspace/work/retail-saves node --test .github/v76/{save,reference}.test.cjs .github/v78/{dev63-data,dev5-offline,dev3-battle,map-artwork,import}.test.cjs
```

## Verification results

| Check | Result |
| --- | --- |
| Unchanged RC5 v59 at 412 CSS px, dark | Fail as expected. Eight checkpoints lost the main acquisition controls while retaining the stored route. |
| RC6 at 360 and 412 CSS px, light and dark | Pass in all four cases. Both directions kept the main controls visible and usable before refresh. |
| RC1–RC5 browser regressions | Pass. Includes both original reassignment exports, stale-tab recovery, independent stages, locks, shortcut geometry, save synchronization and persistence. |
| Upgrade an existing v59 browser session, then go offline | Pass. Saved plans, artwork and the Black 2 encounter pack remained available. |
| Focused Node suite | 79 passed. |

The baseline harness was corrected to allow an absent During moves array on Final-only records. The first RC6 run at 412 CSS px light passed the acquisition assertions, then the final party comparison caught asynchronous move metadata enrichment. The party comparison now checks all other fields and the actual move choices by name. The light retry passed with the same acquisition assertions. The owner's exact current Growlithe save and planner snapshot was unavailable, so the acquisition regression used the representative fixture described above.

## Owner acceptance pending

1. On the existing team, select Final Arcanine via Growlithe, then use Arcanine in During and change During to Growlithe. Check both tabs without reloading. The method and details should stay above the moves.
2. Start from During Growlithe, use Keep Growlithe in Final and select its evolution. Check both tabs again, plus Fire Stone and Virbank Complex details.
3. Open Change Pokémon, search and clear a candidate, then refresh once. Check the active acquisition, stage choices, moves and locks.
