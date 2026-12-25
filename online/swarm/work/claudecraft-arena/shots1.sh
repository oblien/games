cd /home/games/online/games/claudecraft-arena
STEP='window.__n=(window.__n||0)+1; const D=window.__demo; [()=>D.sheet([["warrior","smash",0.35],["shaman","smash",0.25],["rogue","smash",0.2],["mage","smash",0.25],["paladin","smash",0.4]]),()=>D.sheet([["warrior","strike1",0.12],["shaman","strike1",0.08],["rogue","strike2",0.12],["mage","strike1",0.08],["paladin","strike3",0.12]]),()=>D.sheet([["warrior","channel",0.6],["shaman","cast",0.9,{castT:3}],["rogue","cast",0.7,{castT:3}],["mage","cast",0.9,{castT:3}],["paladin","cast",0.9,{castT:3}]]),()=>D.states(),()=>D.props(),()=>D.hats("wizard")][window.__n-1]()'
timeout 420 node tools/preview.mjs fighters --assets fighters --seconds 400 --shots 6 --every 100 --step "$STEP"
date +%H:%M
