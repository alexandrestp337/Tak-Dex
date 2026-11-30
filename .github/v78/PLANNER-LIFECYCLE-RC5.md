# V78 Planner Lifecycle RC5

Baseline `aee0cb5c06eb75db7672f715a92834ca2aed8057` on `v78-database-development`, [draft PR #7](https://github.com/alexandrestp337/Tak-Dex/pull/7). RC4 private preview v58 is the rollback point. Restore that saved deployment while retaining browser storage. Production baseline verified at `0db535bd8b3c3945052489f75997e1d4987669d9`.

## Evidence and correction

- The representative Black 2 fixture started with Blitzle Lv. 19 in party position 3, a neighboring Pignite → Emboar plan, and independently saved Growlithe and Arcanine. After clearing both stages and selecting only Final Arcanine, RC4 stored `[null, 59]` and the valid Virbank route while drawing Growlithe → Arcanine in the card and editor title before and after reload. The original current owner snapshot was unavailable. The RC1 upgrade checks use the original private reassignment exports separately.
- Planned artwork now uses explicit During/Final selections or an associated actual Pokémon's forward evolution. The route's prerequisite species remains available to route and requirement rendering. Final-only Arcanine retains its Virbank Complex acquisition and Fire Stone details. The baseline route was persisted and renderable. In RC5 the Final-only route and details stay beside the evolution controls even when Change Pokémon opens or displays a confirmed candidate.
- The 412 CSS px baseline Use Arcanine button measured about 113 × 37 px and sat above Change Pokémon. Use Blitzle measured 336 × 44 px. Both reciprocal shortcuts now use the existing full-width party-action group after search and filters, immediately above eligible actual-party actions. The same group presents the shortcut when all actual individuals are assigned elsewhere. Selections still run through the existing legality and ownership checks. No storage schema or styling rules changed.

## Reproduce and verify

Run `python .github/v78/map-integration-local.py --port 8961` and set `NODE_PATH` to the Playwright dependency directory. Run the RC5 browser suite with `--baseline` against RC4 to reproduce the original defect.

```sh
node .github/v78/planner-rc5-browser.cjs
node .github/v78/planner-rc4-browser.cjs
node .github/v78/planner-rc3-browser.cjs
node .github/v78/planner-rc2-browser.cjs
node .github/v78/functional-browser.cjs
node .github/v78/reassignment-browser.cjs "$TEPIG_EXPORT" "$PIGNITE_EXPORT"
TAKDEX_REFERENCE_SAVES=/workspace/work/retail-saves node --test .github/v76/{save,reference}.test.cjs .github/v78/{dev63-data,dev5-offline,dev3-battle,map-artwork,import}.test.cjs
```

## Verification

- The continuous RC5 browser sequence passed at 360 and 412 CSS px in dark and light. It checks persisted occupancy, artwork, title, routes and moves before and after refresh, the dimensions and order of both shortcuts, an unchanged actual party, and Final locks and choices across During edits.
- The RC4 lifecycle regression passed both mobile cases, including the shortcut when actual candidates are already claimed. RC3 passed at 412 dark, 360 light and 1280 dark, including independent locks and reset, portable import/export and cross-tab conflict protection.
- RC2 and the functional suite passed both mobile themes, including manual move choices and clears, same-slot inheritance and deadlines, Pokédex and map return, Eevee branch protection and saved party evolution/reordering.
- Both original private RC1 exports passed explicit reassignment and Cancel. The v58-to-RC5 service worker upgrade retained the existing browser plan, Black 2 encounter pack and artwork cache while offline.
- All 79 focused Node checks passed, along with JS syntax and Git whitespace validation. No required check was skipped and no browser retries were needed. The RC4 regression's shortcut locator and the upgrade fixture's baseline were updated for RC5. Physical Android and broad Gen VI browser checks were out of scope.

The [owner-only functional preview](https://tak-dex-v77-development.freeclout8.chatgpt.site/) exposes the exact source commit and active release in its [build stamp](https://tak-dex-v77-development.freeclout8.chatgpt.site/preview-build.json). Draft PR #7 records the verified hosting version and saved rollback.

## Owner acceptance pending

1. Open the existing team. Clear both planned stages for the relevant slot and confirm that Blitzle remains available through Change Pokémon. Select Final Arcanine with the Growlithe route. Check for one planned artwork and the Virbank and Fire Stone details immediately and after refresh.
2. In During, check **Use Arcanine** above **Use Blitzle**, with matching dimensions. Use the shortcut explicitly, then change During to Growlithe. Check that the Final route, moves and lock survive. Remove During and confirm that Final returns to one artwork.
3. With During Growlithe only, check **Keep Growlithe** at the same position in Final, then use the existing evolution selector. Refresh and verify both stages and the neighboring owned plan.
