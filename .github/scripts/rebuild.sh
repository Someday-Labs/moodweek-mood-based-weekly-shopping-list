#!/usr/bin/env bash
# Rebuilds the Builder's commits on a clean checkout of the base commit (phase 4b D4, D5).
# Runs in publish (no model, no API key), from a copy taken before any patch is applied.
# Only each commit's diff and a cleaned one-line subject are kept; the author, committer and
# everything else in the Builder's commits are ours.
#
#   rebuild.sh <base sha> <series dir> <max diff lines> <messages dir>
#
# Writes the Builder's original messages (uncut) to <messages dir>/messages.txt for the secret scan.
set -euo pipefail
base=$1 series=$2 max_lines=$3 msgs=$4
mkdir -p "$msgs"
: > "$msgs/messages.txt"
t=$(mktemp -d)
trap 'rm -rf "$t"' EXIT

G() { git -c core.hooksPath=/dev/null -c user.name=someday-builder -c user.email=builder@users.noreply.github.com "$@"; }

[ "$(G rev-parse HEAD)" = "$(G rev-parse "$base^{commit}")" ] || { echo "::error::publish must start at the base commit"; exit 1; }
shopt -s nullglob
patches=("$series"/*.patch)
[ ${#patches[@]} -gt 0 ] || { echo "::error::Build produced no changes"; exit 1; }

for p in "${patches[@]}"; do
  G mailinfo "$t/msg" "$t/diff" < "$p" > "$t/info"
  subject=$(sed -n 's/^Subject: //p' "$t/info")
  { printf '%s\n' "$subject"; cat "$t/msg"; printf '\n'; } >> "$msgs/messages.txt"
  # One line, no control characters, no @ (no mentions), at most 72 characters.
  clean=$(SUBJECT="$subject" node -e '
    const s = [...(process.env.SUBJECT ?? "").split("\n")[0].replace(/[\u0000-\u001f\u007f-\u009f]/g, "").replace(/@/g, "＠").trim()];
    process.stdout.write((s.length > 72 ? s.slice(0, 71).join("").trimEnd() + "…" : s.join("")) || "step")')
  if [ ! -s "$t/diff" ]; then echo "Skipped empty commit: $clean"; continue; fi
  G apply --index --binary "$t/diff"
  G commit -q --no-verify -m "$clean"
done

n=$(G rev-list --count "$base"..HEAD)
[ "$n" -gt 0 ] || { echo "::error::Build produced no changes"; exit 1; }
G log --format='%h %s' "$base"..HEAD

# The report must never be in a commit (D4). --no-renames: a rename can't hide it.
# Not grep -q: under pipefail it exits early and git's SIGPIPE fails the pipeline (P2).
if G log --no-renames --format= --name-only "$base"..HEAD | grep -x build-report.json > /dev/null; then
  echo "::error::A commit contains build-report.json"; exit 1
fi

lines=$(G diff --numstat "$base"..HEAD | awk '{a+=$1; d+=$2} END {print a+d+0}')
echo "Diff lines: $lines (max $max_lines)"
if [ "$lines" -gt "$max_lines" ]; then echo "::error::Diff too large ($lines > $max_lines)"; exit 1; fi
