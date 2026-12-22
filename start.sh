#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_ROOT"

export PORT="${PORT:-3000}"
DIST_DIR="$PROJECT_ROOT/dist"
WEB_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
OUTPUT_JSON="$WEB_DIR/deployment-output.json"

if [[ -f package.json ]]; then
  if [[ -f package-lock.json ]]; then
    /usr/bin/time -p npm ci --no-audit --no-fund
  else
    /usr/bin/time -p npm install --no-audit --no-fund
  fi
else
  echo 'No package.json found; no project dependencies to install.'
fi

/usr/bin/time -p node "$PROJECT_ROOT/scripts/build.mjs"

/usr/bin/time -p mkdir -p "$WEB_DIR"
/usr/bin/time -p bash -c 'printf "{\"project\":\"%s\",\"directory\":\"%s\"}\n" "$1" "$2" > "$3"' _ "$PROJECT_ROOT" "$DIST_DIR" "$OUTPUT_JSON"

echo "Starting static server on port $PORT from $DIST_DIR"
/usr/bin/time -p node "$PROJECT_ROOT/scripts/serve.mjs"
