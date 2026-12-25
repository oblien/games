cd /home/games/online/games/crystal-garden
rm -f /tmp/claude-0/s/473610495019/scratchpad/work/cg-*.txt
i=0; while IFS= read -r line; do i=$((i+1)); v="${line%%|*}"; a="${line#*|}"; (echo "== $v $a"; env $(echo "$v" | grep -o "MEAN=[0-9.]*") RULES="$(echo "$v" | sed "s/ *MEAN=[0-9.]*//")" node tools/simulate.mjs $a) > /tmp/claude-0/s/473610495019/scratchpad/work/cg-$i.txt 2>&1 & done; wait
for f in /tmp/claude-0/s/473610495019/scratchpad/work/cg-*.txt; do echo; cat $f | tr '\n' ' ' | sed 's/  */ /g'; done
