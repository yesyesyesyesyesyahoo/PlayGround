#!/usr/bin/env bash
set -euo pipefail
timed(){ /usr/bin/time -p "$@"; }

cd "$(dirname "${BASH_SOURCE[0]}")"
: "${CAPTURE_URL:?Set CAPTURE_URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR}"
timed mkdir -p "$CAPTURE_DIR"
timed node scripts/capture.mjs
