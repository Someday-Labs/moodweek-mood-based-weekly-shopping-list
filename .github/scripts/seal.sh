#!/usr/bin/env bash
# Builds the report envelope and encrypts it to the orchestrator's key (phase 4b D6, D7).
# Only the ciphertext leaves the runner: the envelope holds the Builder's report and the run's
# result (cost, turns), which stay private.
#
#   seal.sh <age binary> <recipient> <build id> <result.json> <report.json or ""> <out file>
set -euo pipefail
age=$1 recipient=$2 build_id=$3 result=$4 report=$5 out=$6
MAX_REPORT=32768

t=$(mktemp -d)
trap 'rm -rf "$t"' EXIT
jq -e 'type == "object"' "$result" > /dev/null 2>&1 || echo '{}' > "$result"

if [ -z "$report" ] || [ ! -f "$report" ]; then
  err=missing
elif [ "$(wc -c < "$report")" -gt "$MAX_REPORT" ]; then
  err=too_large
elif ! jq -e . "$report" > /dev/null 2>&1; then
  err=invalid_json
else
  err=
fi

if [ -z "$err" ]; then
  jq -c --arg id "$build_id" --slurpfile r "$result" '{v: 1, buildId: $id, result: $r[0], report: .}' "$report" > "$t/envelope.json"
else
  jq -nc --arg id "$build_id" --arg e "$err" --slurpfile r "$result" '{v: 1, buildId: $id, result: $r[0], reportError: $e}' > "$t/envelope.json"
fi
"$age" -r "$recipient" -o "$out" "$t/envelope.json"
echo "Report envelope sealed (${err:-report included})"
