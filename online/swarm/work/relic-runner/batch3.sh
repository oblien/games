cd /home/games/online/games/relic-runner
echo "== equal friends"; for n in 2 4 6 8; do node tools/prove.mjs --runs 10 --n $n | tail -1; done
echo "== all beginners"; for n in 2 4 6; do node tools/prove.mjs --runs 8 --n $n --skill 0 | tail -1; done
echo "== all experts"; for n in 2 4 6; do node tools/prove.mjs --runs 8 --n $n --skill 1 | tail -1; done
echo "== match"; node tools/prove.mjs --match 16 --skill 0,0.2,0.4,0.6,0.8,1
echo done
