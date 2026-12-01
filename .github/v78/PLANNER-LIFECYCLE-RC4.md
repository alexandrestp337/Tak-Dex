# V78 Planner Lifecycle RC4

Baseline `2c2fa12bf4eb24b620c53a06e574e9a5711cf796`, branch `v78-database-development`, [draft PR #7](https://github.com/alexandrestp337/Tak-Dex/pull/7). The verified rollback is functional Preview v57 (RC3). Rollback uses that saved version and preserves browser storage. Production `main` was verified at `0db535bd8b3c3945052489f75997e1d4987669d9`.

## Reproduction and corrections

The continuous regression uses a representative Black 2 browser envelope. It contains a real party position for Blitzle Lv. 19, an adjacent locked Pignite → Emboar plan and independent Growlithe / Arcanine plan records with distinct routes, explicit moves and clears. The owner's exact Growlithe envelope was unavailable. The original owner exports are used privately in the separate reassignment regression.

- After clearing both stages on RC3, stored species were `[null, null]` while the card and editor still displayed Blitzle before and after reload. The display used the party member at the same index when there was no plan. RC4 removes that fallback. A stage that still has an explicit sibling can show the sibling as a planning cue, with no active moveset title. The explicit **Use Blitzle** action remains available through Change Pokémon.
- After selecting Growlithe and evolving Final into Arcanine, clearing the confirmed candidate via search removed its route markup while leaving the main route region hidden. The Virbank route remained in storage and reappeared on reload. This reproduced the presentation defect through candidate invalidation; the exact original screenshot timing was unavailable. RC4 renders the active record's route in the main stage region while the candidate is loading or absent. The placement switches to the confirmed preview only when it belongs to the same plan and stage. That preview is refreshed from the same current route.
- Empty During now offers **Use Arcanine** when Final is Arcanine. Empty Final retains **Keep Growlithe**. Both are explicit choices through the existing selection flow. The During shortcut checks During route eligibility and builds a fresh moveset. Existing ownership checks and the branching evolution selector still apply. No storage migration was added.

## Verification commands

Run the local map server with `python .github/v78/map-integration-local.py --port 8961`. Run browser tests with Playwright available in `NODE_PATH`. Tests use real UI and, within the owner sequence, continuous local storage through all refreshes.

```sh
node .github/v78/planner-rc4-browser.cjs
node .github/v78/planner-rc3-browser.cjs
node .github/v78/planner-rc2-browser.cjs
node .github/v78/functional-browser.cjs
node .github/v78/reassignment-browser.cjs "$TEPIG_EXPORT" "$PIGNITE_EXPORT"
TAKDEX_REFERENCE_SAVES=/workspace/work/retail-saves node --test .github/v76/{save,reference}.test.cjs .github/v78/{dev63-data,dev5-offline,dev3-battle,map-artwork,import}.test.cjs
```

## Verification evidence

- Continuous RC4 sequence passed dark mobile Chromium at 412 CSS px and light mobile at 360 CSS px. The test checks immediate and reloaded route, title, artwork and persisted stage occupancy. It checks explicit overrides and clears, fresh recommendations, both reuse directions and the neighboring owned plan. A separate 412 CSS px run of the same tail explicitly assigned Blitzle to a different slot and confirmed that reuse remains available when no actual individual can be selected.
- The RC2 and functional suites passed in dark and light Chromium. They exercise in-place inheritance and deadline cutoffs, contextual Pokédex and map return, late moves, same-PID evolution and reordered party data, the Eevee branch guard and rejected stale or repeated sync.
- Both original private RC1 exports passed import and explicit reassignment, Cancel and duplicate protection. The v57-to-RC4 service worker upgrade kept the existing storage envelope, active build identification, downloaded artwork cache and offline reload.
- The RC3 lifecycle regression passed the 412 and 360 CSS px mobile checks and exercises independent stage order, locks and resets, legacy conversion, export/import, mounted editor and stale-tab conflict. The first run timed out waiting for a Pokémon search during parallel browser runs. The harness gives this Playwright search action 25 seconds on retry. No runtime timeout was changed.
- All 79 focused Node tests passed. App, worker and test syntax and Git whitespace checks passed. The database, map sources and styles are byte-identical to RC3.
- The earlier baseline run reproduced both display defects and the missing shortcut before its last assertion compared unrelated default move metadata added by storage normalization. The test now checks the neighboring plan's decisions and identity fields. The older DEV1/DEV2 selectors and obsolete DEV7.1 Egg count are recorded baseline debt. Broad Gen VI browser rechecks and physical Android were deferred for this round.

The [owner-only functional preview](https://tak-dex-v77-development.freeclout8.chatgpt.site/) exposes the exact source commit and active version in its [build stamp](https://tak-dex-v77-development.freeclout8.chatgpt.site/preview-build.json). Draft PR #7 records the verified hosting version. The release shell displays the RC4 build label only with the owner-preview metadata.

## Owner acceptance

1. Open the existing team and change Final Arcanine from trade to obtaining Growlithe. Check that the route is visible immediately and after refresh and that During remains as planned.
2. Remove During and then Final. Check that Blitzle remains in the actual party and is available as an explicit choice. Both planned stages should be empty after refresh.
3. Add Growlithe in During. Use **Keep Growlithe** in Final and evolve to Arcanine with the existing selector. Check the route, title and stage choices before and after refresh.
4. Remove During, choose **Use Arcanine**, then change During back to Growlithe. Check that Final's route, moves and lock stay in place. Repeat removal and recreation on Final. Use the existing saved state for testing.
