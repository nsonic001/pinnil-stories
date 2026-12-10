#!/bin/sh
set -eu
cd "$(dirname "$0")/preview"
exec python3 -m http.server "${PORT:-8139}" --bind 127.0.0.1
