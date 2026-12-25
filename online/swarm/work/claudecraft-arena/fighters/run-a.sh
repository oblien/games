cd /home/games/online/games/claudecraft-arena
STEP='window.__n=(window.__n||0)+1; const D=window.__demo, C=["warrior","shaman","rogue","mage","paladin"]; [()=>D.sheet([...C.map((c,i)=>[c,"smash",[0.37,0.27,0.22,0.27,0.42][i]]),["warrior","fall",1.2],...C.map((c)=>[c,"strike1",0.13]),["rogue","down",0.5]]),()=>D.birds(),()=>D.props(),()=>D.hats("horns"),()=>D.states(),()=>D.sheet([...C.map((c)=>[c,"ult",0.45]),["mage","cast",0.8,{castT:1.3}],...C.map((c)=>[c,"mark",0.2]),["warrior","channel",0.7]])][window.__n-1]()'
timeout 560 node tools/preview.mjs fighters --assets fighters --seconds 540 --shots 6 --every 100 --step "$STEP"
date +%H:%M:%S
