import sys
p=sys.argv[1]; t=open(p,encoding='utf-8').read()
R=[
("**The bell.** It tolls first at 0:26, then every 15 to 25 s. The body that is last in line crumbles. From 8 s before, that runner sees LAST IN LINE.",
 "**The bell.** Bells are spread evenly from 0:26 to the last one, at 1:14 with up to 6 players and at 1:32 from 7 players on. At each bell bodies crumble from the back of the line\nuntil the number in the table is left, lent ones included. From 8 s before, a runner in danger sees LAST IN LINE."),
("Up to 6 players the last bell is 30 s before the gate. From 7 players on, two bodies run until 12 s before it, so eleven masks do not hunt a single target for half a minute.",
 "So small groups fight 30 s for the last body. From 7 players on two bodies run until 12 s before the gate, because eleven masks hunting one target for half a minute is dull."),
("trap that takes somebody else's. Whoever sits on the last body at the gate escapes.",
 "trap that takes somebody else's. Whoever sits on the last body at the gate escapes. The title stays Relic Runner."),
("| Wearer's browser | Its own body: `s`, lane, jump, slide. No correction from the network, so it always feels local |",
 "| Wearer's browser | Its own body: `s`, lane, jump, slide. Only shoves, tackles and the pack pace come from outside, so moving always feels local |"),
("| Own path: `s`, lane, action, epoch, newest trap |","| Own path (`s`, lane, action, epoch) or mask lane, newest trap |"),
]
for a,b in R:
    n=t.count(a)
    if n!=1: print('NOT UNIQUE',n,a[:70]); continue
    t=t.replace(a,b)
open(p,'w',encoding='utf-8').write(t); print('ok',t.count('\n')+1,'lines')
