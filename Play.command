#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ "$(uname -sm)" != "Darwin arm64" ]; then
  echo "The portable runtime is for Apple silicon. See README.md for other platforms." >&2
  exit 1
fi
if [ ! -x ./runtime/bin/node ] || [ ! -d ./node_modules/playwright-core ] || [ ! -x "./browser/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing" ]; then
  echo "Checking the local runtime archive…"
  if ! shasum -a 256 -c portable/SHA256SUMS; then
    echo "The local runtime is missing or incomplete. Fetch it with git lfs pull while online." >&2
    exit 1
  fi
  /usr/bin/tar -xzf portable/mac-arm64.tar.gz
fi
exec ./runtime/bin/node tools/play.mjs "$@"
