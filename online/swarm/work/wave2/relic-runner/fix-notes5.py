import sys
p=sys.argv[1]; t=open(p,encoding='utf-8').read()
R=[
("| Works with 2, with 12 | weak, crowded | good, fair | good, good with the rules below |","| Works with 2, with 12 | weak, crowded | good, fair | good, fair (section 6) |"),
("**Room.** 2 to 12 players, bots fill up to 6","**Room.** 2 to 12 players, best with 4 to 8, bots fill up to 6"),
("| Fun | 7 of 10 as designed. A race with ghosts on the same road would be a 3 |",
 "| Fun | 7 of 10 as designed, a judgement that assumes the role swap reads clearly. Nearer 5 or 6 with the fallback in section 8. A race with ghosts on the same road would be a 3 |"),
]
for a,b in R:
    n=t.count(a)
    if n!=1: print('NOT UNIQUE',n,a[:80]); continue
    t=t.replace(a,b)
open(p,'w',encoding='utf-8').write(t); print('ok',t.count('\n')+1,'lines')
