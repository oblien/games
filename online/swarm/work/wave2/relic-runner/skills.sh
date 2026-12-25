cd /home/games/online/games/relic-runner
echo "beginners"; nice -n 5 node tools/prove.mjs --runs 10 --n 2,4,8 --skill 0 | tail -3
echo "shorter warning is not possible below MASK.minWarn, so more traps: rate x2"; nice -n 5 node tools/prove.mjs --runs 10 --n 2,4,8 --skill 0.3 --rate 2 | tail -3
echo "density 1.5, rate 2"; nice -n 5 node tools/prove.mjs --runs 10 --n 2,4,8 --skill 0.3 --rate 2 --density 1.5 | tail -3
