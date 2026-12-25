#!/bin/bash
# other people's files -> mirror (never touches my files)
G=/home/games/online/games/odbrana-3d; M=/tmp/claude-0/s/473610495019/scratchpad/work/odbrana-3d/rules/games/odbrana-3d
rsync -a --exclude dist --exclude out --exclude 'src/sim/*' --exclude 'test/sim*' $G/ $M/
cp -p $G/src/sim/balance.js $M/src/sim/balance.js
