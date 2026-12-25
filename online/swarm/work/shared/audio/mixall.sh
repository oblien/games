#!/bin/bash
cd /tmp/claude-0/s/473610495019/scratchpad/work/shared/audio
for s in "$@"; do node mix.mjs "$s" 2>&1 | grep -E "LUFS|limit|error|Error" | head -2; done
echo ALLDONE
