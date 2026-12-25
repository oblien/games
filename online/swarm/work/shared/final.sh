#!/bin/bash
# one job per browser start, each bounded to 58 s inside snap.mjs
cd /tmp/claude-0/s/473610495019/scratchpad/work/shared
run() { timeout 600 node snap.mjs "$1" 2>&1 | grep -v '^\[slots\]'; }
run '[{"name":"final-phone-medium","hash":"q=medium","w":390,"h":844,"dpr":2,"mobile":true,"seconds":2}]'
run '[{"name":"final-phone-low","hash":"q=low","w":844,"h":390,"dpr":2,"mobile":true,"seconds":2}]'
run '[{"name":"final-desktop-ultra","hash":"q=ultra","w":1280,"h":720,"seconds":2}]'
echo done
