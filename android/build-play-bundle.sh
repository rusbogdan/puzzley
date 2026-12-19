#!/usr/bin/env bash
# Builds and validates an unsigned candidate. Never uses the debug key as an upload key.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
npm --prefix "$root" run build:store
python3 "$root/android/build-store.py"
if [[ -n "${1:-}" && "$root/out/puzzley-play-unsigned.aab" != "$1" && ! "$root/out/puzzley-play-unsigned.aab" -ef "$1" ]]; then
    mkdir -p "$(dirname "$1")"
    cp "$root/out/puzzley-play-unsigned.aab" "$1"
fi
