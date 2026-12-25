#!/bin/bash
# t.sh file [pattern]: one test file, compact output
cd /home/games/online/games/rainbow-mower
if [ -n "$2" ]; then timeout 100 node --test --test-reporter=spec --test-name-pattern="$2" test/$1 2>&1; else timeout 110 node --test --test-reporter=spec test/$1 2>&1; fi | grep -vE "^\s*(duration_ms|type:|\.\.\.|---)|^ℹ (suites|skipped|todo|cancelled)" | tail -${3:-70}
