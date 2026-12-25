cd /home/games/online/games/claudecraft-arena
STEP='window.__n=(window.__n||0)+1; const D=window.__demo; [()=>D.sheet([["warrior","smash",0.35],["shaman","smash",0.25],["rogue","smash",0.2],["mage","smash",0.25],["paladin","smash",0.4]]),()=>D.hats("wizard"),()=>D.hats("mage"),()=>D.props(),()=>D.lineup("lobby"),()=>D.runners()][window.__n-1]()'
timeout 420 node tools/preview.mjs fighters --assets fighters --seconds 400 --shots 6 --every 100 --step "$STEP"
date +%H:%M
