# Tak-Dex development

- Verify the requested branch, remote head and accepted baseline before editing. Work on the dedicated development branch and keep the existing draft PR current. Merge, publish or deploy only when the user authorizes that specific destination and checkpoint.
- Work within the current correction round. Keep web and Android baselines separate and preserve the approved interface, responsive proportions, navigation and “Developed by WHOASP” footer.
- Preserve saved teams, routes, plans, manual move choices, locks, preferences, JSON compatibility and offline assets. Treat emulator saves as read-only and keep observed save progression separate from planning milestones.
- Use game- and version-specific evidence for mechanics, availability and timing. Preserve genuine unknowns. Keep new source evidence, acceptance results and limitations in the existing release report under `.github/`.
- Verify corrections through normal browser flows and run the relevant shared regressions. Keep browser and physical-device results distinct. Record failures and untested requirements explicitly. Use the [local regression guide](.github/REGRESSION.md) and register maintained tests by contract in the shared runner.
- Bump cache keys for changed deployed assets. Keep release documentation out of the preview package and public asset lists.
- Follow the [source-verified visual design standard](.github/v78/VISUAL_DESIGN_STANDARD.md). Owner-approved component geometry takes precedence over shared defaults. Obtain explicit owner approval before changing a protected variant.
- At handoff, record the branch and PR disposition, exact checkpoint and any rollback or evidence links. Keep temporary logs and generated captures outside tracked source unless deliberately retained as evidence. On release, verify the README's release pointer and public navigation against the actual candidate. Preserve historical refs and artifacts pending explicit approval for any destructive change.
