#!/usr/bin/env bash
# Add one title from TMDB, sync its cast, then run the catalog checks.
#
#   npm run catalog:new -- "<TMDB query>" <franchise-id> [accent] [add-title flags…]
#
# Examples:
#   npm run catalog:new -- "Guardians of the Galaxy" guardians_of_the_galaxy "#6A1D1C"
#   npm run catalog:new -- "Thor" thor "#1d4ed8" --dry-run
#
# Extra flags (--dry-run, --force, --id, --type, --season…) go to add-title.mjs.
# The franchise name defaults to the query, as add-title only uses it (and the
# accent) when the franchise does not exist yet.
set -euo pipefail

if [[ $# -lt 2 ]]; then
  sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
  exit 1
fi

query=$1
franchise=$2
shift 2
accent="#7c5cff"
if [[ $# -gt 0 && $1 != --* ]]; then
  accent=$1
  shift
fi

cd "$(dirname "$0")/.."

step() { printf '\n===== %s\n' "$1"; }

step "add-title"
node scripts/add-title.mjs --query "$query" --franchise "$franchise" \
  --franchise-name "$query" --accent "$accent" --cast "$@"

for arg in "$@"; do
  if [[ $arg == --dry-run ]]; then
    echo "dry run: catalog left untouched, checks skipped"
    exit 0
  fi
done

step "duplicate credits in $franchise"
node scripts/double.mjs --id "$franchise"

step "posters"
node scripts/download-posters.mjs

step "imdb ids"
node scripts/fetch-imdb-ids.mjs

step "unused characters and actors"
node scripts/removable.mjs
