#!/bin/bash
# run.sh "<args>" ... : several matches.mjs runs side by side, printed in order
cd /home/games/online/games/dune-spice-run
i=0; T=$(mktemp -d /tmp/claude-0/s/473610495019/scratchpad/work/dune-td/r.XXXX)
for a in "$@"; do i=$((i+1)); (eval timeout 170 node tools/matches.mjs $a > $T/$i 2>&1) & done; wait
for f in $(ls $T | sort -n); do cat $T/$f; echo; done; rm -r $T
