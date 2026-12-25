import sys,re
p=sys.argv[1]; t=open(p,encoding='utf-8').read()
R=[
("| Effort | About 3 hours elapsed for three agents in parallel, about 8 agent-hours in total |",
 "| Effort | About 3 hours elapsed for three agents in parallel, about 8 agent-hours in total, range 2.5 to 4.5 hours **[estimate]**. Basis in section 7 |\n| Overlap | Close to the Galop study (`galop.md`). Do not build both as they stand, see section 3 |"),
("The library already has four racers (Too Close, Galop, −34°, Tramontane), another reason against A. B survives inside C.",
 "The library already has four racers (Too Close, Galop, −34°, Tramontane), another reason against A. B survives inside C.\n\n**Overlap with Galop.** Its study (`S/swarm/wave2/galop.md`) arrived at a similar shape: lanes, jumping, shoving, taken players hunt at once, one survivor, a gate at the end. Nacre also turns\nthe last player into a hunter. What only Relic Runner has: friends *are* the obstacles, and one hit swaps both roles at once, many times per run. If only one lane game gets built, Galop is the cheaper and\nsafer one (its study: 2.26 MB, simulation runs without rendering, already seeded, no model work, about 2.5 hours). If both get built, give one of them a different ending."),
("at 1:14 with up to 6 players and at 1:32 from 7 players on.","at 1:14 with up to 5 players and at 1:32 from 6 players on."),
("So small groups fight 30 s for the last body. From 7 players on two bodies run until 12 s before the gate, because eleven masks hunting one target for half a minute is dull.",
 "So groups of up to 5 fight 30 s for the last body. From 6 players on two bodies run until 12 s before the gate. In the model this cuts the longest loose stretch with 6 players\nfrom 42 to 46 s down to 27 to 28 s, and eleven masks hunting one target for half a minute would be dull."),
("First snatch after 7 to 13 s of running **[modelled]**.","First snatch after 7 to 15 s of running **[modelled]**."),
("longest loose time before the finale at most 30 s\n  in 90% of runs.","longest loose time before the finale at most 25 s\n  in 90% of runs (the model gives 20 to 21 s)."),
("| Big rooms: little to do per mask in the finale | JOIN, two bodies until 12 s before the gate. Test with 12 bots, lower capacity to 8 if it stays dull |",
 "| Big rooms: little to do per mask in the finale, and with 12 players the temple lends 13 to 16 bodies per run, so bodies are no longer scarce | Best size is 4 to 8. JOIN, two bodies until 12 s before the gate. Test with 12 bots, lower capacity to 8 if it stays dull |"),
("waiting for browser and Blender slots and looking at pictures. If time is short,",
 "waiting for browser and Blender slots and looking at pictures. Basis: at 04:36 six teams of this job had 119 to 252 KB of source each, about 30 to 40 minutes after their design notes, so the\nbuilding step is grounded. None of them had finished testing, so integration, fixing and polish are a guess. If time is short,"),
("The first version of the pacing model was too slow and used one CPU core for 60 s before its limit stopped it. The table comes from a smaller version (5 s).",
 "The first version of the pacing model was too slow and used one CPU core for 60 s before its limit stopped it. The table comes from `pacing_final.py` and `pacing_bell.py`, which need less than 1 s each.\nThe miss chances in it are assumptions. The comparison with Galop and Nacre rests on their written studies, not on their code."),
]
for a,b in R:
    n=t.count(a)
    if n!=1: print('NOT UNIQUE',n,a[:80]); continue
    t=t.replace(a,b)
new='''## 6. Pacing check

Small paper model with the bell table above, 24 runs per row, 104 s runs, 13% or 20% failed reactions **assumed**. It leaves out WRATH, JOIN, charms and shoves. With so few runs single values
move by several seconds. It says nothing about fun, only about rhythm.

| Players | Snatches per run | First snatch (median) | Average time loose | Longest loose stretch (reached in 1 run of 10) | Bodies lent per run |
|---|---|---|---|---|---|
| 2 (no bots) | 4 to 7 | 11 to 15 s | 11 to 14 s | 20 s | below 1 |
| 4 | 14 to 19 | 7 to 15 s | 9 to 11 s | 32 to 33 s | 1 |
| 6 | 18 to 24 | 8 s | 9 to 11 s | 27 to 28 s | 3 to 4 |
| 8 | 23 to 29 | 7 s | 10 s | 22 to 29 s | 6 to 8 |
| 12 | 24 to 32 | 7 to 8 s | 12 to 13 s | 28 to 29 s | 13 to 16 |

Practically every player wore a body in every run. Before the last bell nobody was loose much longer than 20 s, because the temple lends bodies. The price shows in the last column: with 12 players
bodies stop being scarce, and scarcity is the point of the game. With 11 loose masks in the last 12 s each gets a trap only every 8 to 9 s. That is why JOIN and the two-body finale exist.
Scripts: `S/work/wave2/relic-runner/pacing_final.py` and `pacing_bell.py`.

'''
i=t.index('## 6. Pacing check'); j=t.index('## 7. Work packages'); t=t[:i]+new+t[j:]
open(p,'w',encoding='utf-8').write(t); print('ok',t.count('\n')+1,'lines',len(t.encode()),'bytes')
