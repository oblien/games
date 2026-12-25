#!/bin/bash
cd /home/games/online/games/nightfall
for n in 1 2 3; do
  timeout 280 node test/online.mjs --lab plain > /tmp/claude-0/s/473610495019/scratchpad/work/nightfall-plan/online-try$n.log 2>&1 && { echo "OK on try $n" >> /tmp/claude-0/s/473610495019/scratchpad/work/nightfall-plan/online-try$n.log; break; }
  grep -q "startup timed out\|did not start" /tmp/claude-0/s/473610495019/scratchpad/work/nightfall-plan/online-try$n.log || break
done
