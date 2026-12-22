#!/usr/bin/env bash
set -euo pipefail
timed(){ /usr/bin/time -p "$@"; }

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
WEB_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
PORT="${PORT:-3000}"
DIST_DIR="$PROJECT_DIR/dist"

timed mkdir -p "$WEB_DIR"

# Static project: no package dependencies to install. Build a self-contained
# static directory inside the project so only runtime assets are served.
if [[ -f package.json ]]; then
  if [[ -f package-lock.json ]]; then
    timed npm ci --no-audit --no-fund
  else
    timed npm install --no-audit --no-fund
  fi
  if timed node -e 'const p=require("./package.json");process.exit(p.scripts&&p.scripts.build?0:1)'; then
    timed npm run build
  fi
fi
timed node scripts/build.mjs "$PROJECT_DIR" "$DIST_DIR"

timed node -e 'const fs=require("fs");fs.mkdirSync(process.argv[1],{recursive:true});fs.writeFileSync(process.argv[2]+"/deployment-output.json",JSON.stringify({project:process.argv[3],directory:process.argv[4]})+"\n")' "$WEB_DIR" "$WEB_DIR" "$PROJECT_DIR" "$DIST_DIR"

# Serve the built directory in the foreground.
timed node scripts/serve.mjs "$DIST_DIR" "$PORT"
