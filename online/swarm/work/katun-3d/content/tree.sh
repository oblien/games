#!/bin/bash
# Private copy of the rules for experiments with numbers that belong to others: tree.sh <name>
D=/tmp/claude-0/s/473610495019/scratchpad/work/katun-3d/content/tree-$1/games/katun-3d
mkdir -p $D && rm -rf $D/src && cp -r /home/games/online/games/katun-3d/src $D/src && rm -rf $D/src/engine $D/src/world $D/src/actors && mkdir -p $D/test && cp /home/games/online/games/katun-3d/test/*.mjs $D/test/
ln -sfn /home/games/online/shared $D/../../shared; ln -sfn /home/games/online/testkit $D/../../testkit; cp /home/games/online/games/katun-3d/package.json $D/
echo $D
