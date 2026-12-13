#!/usr/bin/env bash
set -euo pipefail

lane=${1:?Choose quick, focused, full-browser or package}
case "$lane" in quick|focused|full-browser|package) ;; *) exit 2 ;; esac
work=$(mktemp -d "${RUNNER_TEMP:-/tmp}/takdex-web.XXXXXX")
cleanup() {
  rm -rf -- "$work"
}
trap cleanup EXIT
unset TAKDEX_REFERENCE_SAVES TD_RELEASE_EVIDENCE TD_VISUAL_EVIDENCE

run_lane() {
  case "$lane" in
    quick) node .github/regression.cjs ;;
    package) node .github/regression.cjs package "${TD_PREVIOUS_WEB_SHA:-}" ;;
    focused) python3 .github/ci/web/run-browser.py migration battle-layout forecast move-checker battle-artwork-touch planner-double-coherence gen6-save gen6-data gen6-acquisition gen6-transform web015-runtime map-pack ;;
    full-browser) python3 .github/ci/web/run-browser.py ;;
  esac
}

# Print the single attempt to the job log. Upload only fixed-format summaries.
result=0
run_lane >"$work/first-attempt.log" 2>&1 || result=$?
cat "$work/first-attempt.log"
if (( result != 0 )) && [[ -n ${TD_CI_FAILURE_FILE:-} ]]; then
  {
    printf 'lane=%s\nexit=%s\ncommit=%s\n' "$lane" "$result" "$(git rev-parse HEAD)"
    if [[ $lane == quick ]]; then
      awk '/^# (pass|fail|skipped|todo) [0-9]+$/ {print}' "$work/first-attempt.log"
    elif [[ $lane == focused || $lane == full-browser ]]; then
      awk '/^\[browser\] [a-z-]+ (PASS|FAIL)$/ {
        tested++
        if ($3 == "FAIL") {printf "first_failed_suite_index=%d\n", tested; exit}
      }' "$work/first-attempt.log"
    fi
  } >"$TD_CI_FAILURE_FILE"
fi
exit "$result"
