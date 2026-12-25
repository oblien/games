cd /home/games/online/games/crystal-garden
run() { echo "== $1 | $2"; RULES="$1" node tools/simulate.mjs $2 | grep -E "slaps:|tugs:|contacts|pours per|good pours|poured by|dry pots|stones per|treasure /|lead changes|season 1|season 2|scores|idle share|wins by" | tr -d "\n" | sed 's/  */ /g'; echo; }
run '{}' '60 4 normal'
run '{"SIZE":6}' '60 4 normal'
run '{"JUGS":3}' '60 4 normal'
run '{"SIZE":6,"JUGS":2.75}' '60 4 normal'
run '{}' '90 4 easy,normal,normal,hard'
