# Local regression guide

Run from the Web checkout root with Node.js 22 or newer and Git. Keep the Git history available: the retained V77 ownership contract and the Planner migration browser test read pinned historical blobs with `git show`. A shallow checkout must obtain those objects before running the respective tests.

```sh
node .github/regression.cjs
```

The default lane runs the explicitly listed local Node suites. It needs no browser, dependency installation, service, or network access. A failed suite, unexpected skip, or TODO makes the command fail. Four optional retail-save comparisons report individual skips when their fixture directory is unset. To opt in, set `TAKDEX_REFERENCE_SAVES=/absolute/path/to/fixtures` and rerun the same command. Supply all four filenames and exact checksums pinned in [reference.json](v76/reference.json). A missing or changed file then fails. Keep raw saves, generated reports, screenshots and logs outside tracked source.

## Local browser and production package lanes

Use a locally available `playwright-core` (resolvable by Node) and Chromium at `/usr/bin/chromium`. If dependencies live outside the checkout, point `NODE_PATH` at the prepared modules directory. Serve the checkout root on loopback. The runner invokes each selected browser suite once, in order. Omitting suite names runs the entire current browser inventory.

```sh
# Terminal 1
python3 -m http.server 18776 --bind 127.0.0.1
# Terminal 2
node .github/regression.cjs browser http://127.0.0.1:18776/ migration opponent
node .github/regression.cjs browser http://127.0.0.1:18776/
```

For production-candidate checks, pass the previous deployed Web commit as a full SHA available in local Git history. Its service-worker cache version must differ from the tree under test. The package lane uses its own loopback origin and existing upgrade fixture. It checks the production shell, About and credit, failed worker installation and offline restoration, and successful upgrade retention. Run against the actual production candidate tree. Record the baseline and candidate SHAs separately.

```sh
node .github/regression.cjs package "$PREVIOUS_DEPLOYED_WEB_SHA"
```

Browser tests use shipped Web assets and scripted save, storage, catalog and navigation fixtures. They exercise the Web interface in Chromium. Hardware, mobile WebView, production hosting and external provider behavior require separate evidence. A local package pass does not establish hosted offline upgrades.

## Current contract inventory

The runner holds the exact executable inventory. The Node names below refer to existing `.test.cjs` paths under `.github/`. Browser names are runner keys. Some suites protect more than one contract.

| Contract | Maintained invocation or oracle | Remaining boundary |
| --- | --- | --- |
| AR01 — Planner migration | `v78/v13-migration`, `v78/import`, `migration`, `planner-state`. Check exact During projection, explicit empties, preserved backup and actual party, and old/failed write handling. | Native in-place upgrade remains a separate gate. |
| AR02 — Planner interaction | `v78/v13-planned-moves`, `planner-controls`, `planner-state`, `migration`. Check hold and keyboard reorder, independence from actual moves, slot selection, persisted editor state and contextual return. | Device touch and IME need separate validation. |
| AR03 — Linked save and conflicts | `v76/save`, `v77/progression`, `recovery`, `evolution`, `functional`. Synthetic raw bytes, exact identity, conflicting writes, recovery download, and party/resource synchronization. | Original A01 Android conflict remains unreproduced. A03 remains deferred. |
| AR04 — Evolution, acquisition and ownership | `v77/acquisition`, `v77/ranking`, `v77/round6`, `evolution`, `web-corrections`. Check matching identities, ownership ambiguity, legal retained moves, route gates and final form count. | R01 remains deferred. V77 first-winner behavior is a pinned historical oracle. Current ambiguity rejection runs separately. |
| AR05 — Move Checker | `move-checker`, `web-corrections`, `planner-controls`. Check edition-specific search and type filtering, focus, clear and dismissal. | Real keyboard and WebView behavior need device coverage. |
| AR06 — Battle scoring | `v76/battle`, `v78/dev3-battle`, `v78/v13-comparison-score`, `forecast`, `battle-layout`. Check offensive score, tactical eligibility, delayed damage, warnings and genuine unknowns. | Full mechanics and matchup coverage is open. |
| AR07 — 6v6 | `opponent`, `forecast`, `functional`. Check persistent identity, actual rendered stats, move and preset transitions, warning/rank outcomes and max-HP invariance. | Deferred probability and opponent-stat rules remain open. |
| AR08 — Shared controls, maps and links | `v78/map-artwork`, `battle-layout`, `map-links`, `planner-controls`, `functional`. Check selected mobile/desktop and theme flows, map geometry and cross-tool links. | Targeted coverage. Use the visual standards and acceptance evidence for additional variants. |
| AR09 — Offline | `v78/dev5-offline`, `package`, `migration`, `functional`. Check manifest and assets, dependency failures, worker rollback, and persistence on offline reload. | Hosted offline and physical airplane restart are separate checks. |
| AR10 — Native integration | Android JS bridge, JVM tests and physical gates below. | No Web lane validates real storage grants, bubble, haptics, IME, or emulator switching. |
| AR11 — Release packaging | `package` verifies local shell, About and version, footer, preview boundary, rollback and retention. | Verify actual hosted tree/fingerprints separately. Android adds signed APK identity and asset parity. |
| AR12 — Edition-specific data | `v76/data`, `v77/acquisition`, `v77/progression`, `v78/dev63-data`, `v78/dev71-moves`, `v78/map-artwork`; optional `v76/reference`. Check supported records, distinct edition gates, evidence and genuine unknowns. | These checks do not establish generation completeness. |

## Optional and historical evidence

- **Optional:** Black, White, Black 2 and White 2 retail comparisons use externally supplied files. A local directory unset yields four named skips. Invalid fixtures fail the run.
- **Historical:** release-specific scripts absent from the runner inventory stay at their existing paths, with their original reports. This includes the V76/V77 one-off browser entry points, V78 milestone/UI scripts, Gen VI map and offline render scripts, older Planner lifecycle scripts and release-specific evidence captures. Consult the matching report for a pinned source and prerequisites before running one. The legacy ownership assertion retained in the default lane uses its own pinned source, so it does not impose legacy behavior on current code.

## Android entry points for a separate authorized device or build run

From a pinned Android checkout, the existing mocked JS bridge invocation is `node tests/android-bridge.cjs http://127.0.0.1:8795/`, serving that checkout's complete `www` tree on loopback, including the artwork index and referenced images. It uses the same local Chromium prerequisites. For a packaged upgrade, `node tests/v13-packaged-upgrade.cjs OLD_APK_PUBLIC_DIR NEW_APK_PUBLIC_DIR EVIDENCE_DIR` takes unpacked `assets/public` trees from the two APKs and a temporary evidence directory. It is a Chromium simulation.

For native build and JVM checks, follow the Android repository's V13 build documentation and pinned toolchain (Node 22, JDK 21, SDK 35, Build Tools 34.0.0). The existing commands are `npm ci`, `npm run android:sync`, and `cd android && ./gradlew assembleRelease testDebugUnitTest lintDebug --console=plain`. Run `python3 scripts/verify-v13-assets.py APK WEB_CHECKOUT` from the Android repo for packaged Web asset parity. Separately check signing identity and a physical in-place upgrade, cold airplane restart, provider grants/revocation/relink, emulator return, bubble, haptics, keyboard and contextual Back. Record the device, APK identity and tested flows. This Web runner invokes none of those operations.

## Maintenance

Add regressions by contract. Extend an existing maintained suite where the fixture and oracle fit. Register additions in the explicit runner and update the contract matrix with changed coverage and prerequisites. Use synthetic or checksum-pinned fixtures. Require observed settled state and stable identities in browser waits. When investigating timing, record the first attempt and repeat separately, never silently retry in the harness. Keep previous reports and rollback evidence intact.

For a future separately authorized CI rollout, make the quick lane a first gate. Provision browser dependencies in a separate job with loopback serving and preserve first-failure logs as artifacts. Keep optional fixtures and Android signing/device gates separate. Do not move production or release operations into the regression runner.
