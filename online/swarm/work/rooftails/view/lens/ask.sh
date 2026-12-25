#!/bin/bash
# ask.sh file.json|'{json}' [seconds to wait]   sends one job to serve.mjs and shows its log
B=/tmp/claude-0/s/473610495019/scratchpad/work/rooftails/view/lens/box; N=$(date +%s%N)
if [ -f "$1" ]; then cp "$1" "$B/$N.tmp"; else printf '%s' "$1" > "$B/$N.tmp"; fi
mv "$B/$N.tmp" "$B/$N.ask"
for i in $(seq 1 $(( ${2:-110} * 2 ))); do [ -f "$B/$N.done" ] && break; sleep 0.5; done
cat "$B/$N.log" 2>/dev/null; [ -f "$B/$N.done" ] || echo "(still working, log $B/$N.log)"
