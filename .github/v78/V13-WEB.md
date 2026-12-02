# Web development for Android V13

The development and rollback baseline is Web V78-STABLE `e44d684506d88e9136c1d79bb421c790a98a92ac`. The database branch and draft PR #8 were suspended at `9a12a8831c981202f89f992556867f05d1365514` before Web edits. Shared requirements were reconciled against documentation `561dac7` and the owner assignment. The Web branch is `v78-v13-web-development`.

| Milestone and authority | Implementation and evidence to record | Status |
| --- | --- | --- |
| DEV1 · Latest launch decision and Master Handoff | During-only migration, canonical writer coordination, old imports, exact original backup, live single Planner. `planner-migration.js`, existing storage/import and Planner closure. Verify split/null, shared legacy, stale tabs, quota, sync, reload and legacy export. | Migration projection in progress |
| DEV2 · Launch, Planner presentation, required resources, defensive coverage and move-swap entries | Informational deadline across search and candidates. Shared move swapping and complete unambiguous actual move permutation. Snapshot resource count, contextual evolution labels/readiness/HMs and independently expandable defense categories. | Pending |
| DEV3 · Comparison approval and tab geometry clarification | Existing tabs with machine parity inside All Moves, By Type retained and Comparison. Current PP/actual stats and neutral score fixture. Existing app geometry is authoritative. | Pending |
| DEV4 · Battle forecast, difficulty, persistence and Gym selector entries | Guard unsupported outcomes, verified BW2 mode, persisted opponents and badge context. Use the archived delayed forecast and Gym examples. | Pending |
| DEV5 · Release procedures and assignment | Integrated automated/Chromium tests, 360/412/desktop and both themes, offline/migration/import/sync, exact private publication and denial check. | Pending |

### DEV1 source inventory

- Canonical `takdex-v78-state-v1` uses revisioned `teams`, `plans` and native `links`, with a shared IDB writer and compatibility projections. `app.js` Team Builder saves and `save-sync.js` native link/snapshot operations use this writer. Plan rows are keyed by game and team. Legacy same-page navigation holds ephemeral state separately.
- V78 canonical split plans write Final in `slots` and the independent During value in `independentSlots[index].during`. Explicit null wins even if Final exists. Older combined slots record `duringTargetId` or `duringSpecies` and `duringMoves`. Non-stage legacy plans require their own format handling. Acquisition `startId` by itself is insufficient evidence of a selected target. Import currently validates team envelope versions 1 and 2.
- `app.js` Planner closure contains stage projections, deadlines, recommendation filtering, both move editors, readiness/resource/HM, ownership reconciliation, candidate choice, reciprocal actions, acquisition and compact artwork. The old stage actions, counters, plan records and CSS must be revisited together. Native bridge contracts use the canonical writer and team snapshots, independently of the Planner's visible stage.
- Proposed storage projection keeps an exact original backup with the current plan, avoids filling from Final, and fails closed for ambiguous records. Before live activation, wire the canonical writer schema guard, import/export and explicit recovery status, then replace live staging. Compare deployed stable labels and styling by reusing existing components. The archived From During control and old Final forms counter are superseded.
