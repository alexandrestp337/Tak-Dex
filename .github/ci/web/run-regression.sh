#!/usr/bin/env bash
set -euo pipefail

lane=${1:?Choose quick, focused, full-browser or package}
case "$lane" in quick|focused|full-browser|package) ;; *) exit 2 ;; esac
work=$(mktemp -d "${RUNNER_TEMP:-/tmp}/takdex-web.XXXXXX")
server_pid=
cleanup() {
  if [[ -n $server_pid ]]; then
    kill "$server_pid" 2>/dev/null || true
    wait "$server_pid" 2>/dev/null || true
  fi
  rm -rf -- "$work"
}
trap cleanup EXIT
unset TAKDEX_REFERENCE_SAVES TD_RELEASE_EVIDENCE TD_VISUAL_EVIDENCE

run_lane() {
  case "$lane" in
    quick) node .github/regression.cjs ;;
    package) node .github/regression.cjs package "${TD_PREVIOUS_WEB_SHA:-}" ;;
    focused|full-browser)
      local origin=http://127.0.0.1:18776/
      python3 -m http.server 18776 --bind 127.0.0.1 >"$work/http.log" 2>&1 &
      server_pid=$!
      if ! curl --silent --fail --retry 8 --retry-connrefused --max-time 2 "$origin" -o /dev/null ||
         ! kill -0 "$server_pid" 2>/dev/null; then
        printf '%s\n' 'Loopback server failed to start.' >&2
        cat "$work/http.log" >&2
        return 1
      fi
      if [[ $lane == focused ]]; then
        node .github/regression.cjs browser "$origin" migration battle-layout
      else
        node .github/regression.cjs browser "$origin"
      fi
      ;;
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
