# V78 Visual Refinement Batch 1

Baseline and rollback are owner preview v60 and application commit `a447097c5553aa9ab037bc19f70242b1a32d15ef`. The scope comes from the accepted R5 deltas and VF-001–003 in Tak-Dex-Documentation. The RC6 Planner lifecycle remains the functional baseline.

- Shared disclosures use the Planning deadline chevron dimensions and stroke. Planner action dialogs use compact themed neutral actions. Candidate comparison gives each weakness group the full available width and lets type badges wrap within it.
- The Pokémon editor uses a compact move search, a square Move Checker action with an accessible label, and the Evolve / Save / Remove order. New and Edit team share button treatment.
- Expanded Planner move pairs share padding, typography and metric alignment. PWR and ACC use the full width of each card and can wrap for longer values. The expanded editor has integrated lower corners.
- The Planner dual Pokémon hold opens **Open in Pokédex**, with equal-width species actions and a full-width Cancel. The existing hold targets and navigation handlers are reused.
- P02 retains the existing aligned search and funnel, reciprocal shortcut order and RC6 acquisition layout. The circular search clear, native picker chevrons, wider dialog rollout, and additional adjustments to already aligned artwork, padlock and empty-slot geometry are deferred. No R6 layout was adopted.

The cache shell and changed CSS/JS asset URLs use `78.0.0-visual.1`. The focused verification command is `TD_VISUAL_BATCH1=1 node .github/v78/planner-rc6-browser.cjs` with Playwright and the existing local app server.
