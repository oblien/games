#!/bin/bash
# my files -> shared folder. Refuses when somebody else changed one of them since the last push
set -e
W=/tmp/claude-0/s/473610495019/scratchpad/work/odbrana-3d/rules; G=/home/games/online/games/odbrana-3d; M=$W/games/odbrana-3d
for f in $(cd $M && ls src/sim/*.js test/sim*.mjs); do
  [ "$f" = src/sim/balance.js ] && continue
  b=$W/base/${f#src/}; 
  if [ -f $G/$f ] && [ -f $b ] && ! cmp -s $G/$f $b; then echo "CHANGED BY SOMEBODY ELSE: $f"; diff $b $G/$f | head -20; exit 1; fi
done
for f in $(cd $M && ls src/sim/*.js test/sim*.mjs); do
  [ "$f" = src/sim/balance.js ] && continue
  if ! cmp -s $M/$f $G/$f; then cp $M/$f $G/$f.tmp-rules && mv $G/$f.tmp-rules $G/$f; echo "pushed $f"; fi
  mkdir -p $(dirname $W/base/${f#src/}); cp $M/$f $W/base/${f#src/}
done
