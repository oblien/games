import sys
p=sys.argv[1]; t=open(p,encoding='utf-8').read()
R=[
("Marks: **[read]** seen in the code, **[computed]** worked out from file or code numbers, **[modelled]** from a small paper model, **[not run]** untested.",
 "Unmarked facts about the code were read in the source. **[computed]** worked out from file or code numbers, **[modelled]** from a small paper model, **[estimate]** a guess, **[not run]** untested."),
("| clips Run (0.7 s) and Idle only | keep Run |","| clips Run (0.7 s) and Idle (2 s) only | keep both |"),
("5. **Silence.** After 0.8 s without input a bot brain runs the body, still snatchable.",
 "5. **Silence.** After 0.8 s without input a bot brain runs the body, still snatchable.\n6. **Trust.** A modified browser could lie about its own lane. The host only checks that the path is plausible. Fine among friends, not for ranked play."),
("Whole `game.js`, `net.js`, `lobby.js` and the shared guides were read.","`game.js`, `net.js` and `lobby.js` were read in full, the shared guides too (audio only in part)."),
]
for a,b in R:
    n=t.count(a)
    if n!=1: print('NOT UNIQUE',n,a[:70]); continue
    t=t.replace(a,b)
open(p,'w',encoding='utf-8').write(t); print('ok',t.count('\n')+1,'lines')
