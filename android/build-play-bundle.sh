#!/usr/bin/env bash
# Builds and validates an unsigned candidate. Never uses the debug key as an upload key.
set -euo pipefail
export PUZZLEY_ANDROID_MODE=play
exec bash "$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)/build-debug.sh" "$@"
