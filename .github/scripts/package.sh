#!/usr/bin/env bash
# Turns the Builder's work into a patch series (phase 4b D2, D3, D6).
# Runs in the build job after Claude, on a work tree the Builder could edit. This file is never run
# from that tree: build.yml fetches it from the base commit through the API first.
#
#   package.sh <base sha> <max commits> <out dir>
#
# Writes <out>/patch/*.patch (one per commit, empty commits included) and, if the Builder wrote
# one, <out>/report.json (moved out of the tree before git runs, so it can't be committed).
set -euo pipefail
base=$1 max_commits=$2 out=$3
mkdir -p "$out/patch"

[ -d .git ] && [ ! -L .git ] || { echo "::error::.git is not a plain folder"; exit 1; }

# The report leaves the tree before git sees it, whatever .gitignore says (P2r).
if [ -f build-report.json ] && [ ! -L build-report.json ]; then mv build-report.json "$out/report.json"; fi
rm -f build-report.json

# Nothing in the tree's git config or hooks may run here: this step is outside the sandbox (D3).
# The tree's config is replaced by one with the remote only; that also drops the credential
# helper claude-code-action adds (P1).
url=$(git config --file .git/config --get remote.origin.url 2>/dev/null || true)
rm -f .git/config
printf '[core]\n\trepositoryformatversion = 0\n\tfilemode = true\n\tbare = false\n[remote "origin"]\n\turl = %s\n\tfetch = +refs/heads/*:refs/remotes/origin/*\n' "$url" > .git/config
rm -rf .git/hooks .git/info/attributes
G() {
  git -c core.hooksPath=/dev/null -c core.fsmonitor=false -c core.pager=cat -c diff.external= \
    -c user.name=someday-builder -c user.email=builder@users.noreply.github.com "$@"
}

G merge-base --is-ancestor "$base" HEAD || { echo "::error::The Builder's history doesn't start from the base commit"; exit 1; }
if [ -n "$(G rev-list --merges "$base"..HEAD)" ]; then echo "::error::The Builder's history has merge commits"; exit 1; fi

G add -A
G diff --cached --quiet || G commit -q --no-verify -m "uncommitted changes"

n=$(G rev-list --count "$base"..HEAD)
echo "Commits: $n (max $max_commits)"
if [ "$n" -eq 0 ]; then echo "::error::Build produced no changes"; exit 1; fi
if [ "$n" -gt "$max_commits" ]; then echo "::error::Too many commits ($n > $max_commits)"; exit 1; fi
G format-patch -q --binary --no-stat -o "$out/patch" "$base"..HEAD
