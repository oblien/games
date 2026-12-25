cd /home/games/online/games/claudecraft-arena
STEP='window.__n=(window.__n||0)+1; const D=window.__demo; [()=>{D.calm();D.place(0,0,8,3.1);D.place(1,1.2,3.5,0);D.place(2,-3,4,1);D.place(3,3,1,-0.5);D.play("warrior.smash",0,1)},()=>D.play("mage.big",3,0),()=>D.fire("fall",{to:4,by:1,help:3,what:"mage.smash"}),()=>D.play("paladin.smash",4,1)][window.__n-1]()'
timeout 400 node tools/preview.mjs game --seconds 380 --shots 4 --every 100 --step "$STEP"
date +%H:%M
