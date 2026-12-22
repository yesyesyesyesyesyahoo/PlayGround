#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_ROOT"

if [[ -z "${CAPTURE_URL:-}" || -z "${CAPTURE_DIR:-}" ]]; then
  echo 'CAPTURE_URL and CAPTURE_DIR are required.' >&2
  exit 1
fi

/usr/bin/time -p node "$PROJECT_ROOT/scripts/capture.mjs"
