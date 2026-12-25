import sys
p='/home/games/online/games/posljednji-junak-3d/docs/DESIGN.md'
s=open(p,encoding='utf8').read()
R=[
("| Mission | 3:00-4:30 | Play. Late joiners drop in |","| Mission | 2:50-4:40 | Play. Late joiners drop in |"),
("| **Defend** 3:15 |","| **Defend** 3:30 |"),
("| **Summit** 4:15-4:35 |","| **Summit** 4:10-4:40 |"),
("| Four Fighter bots, each mission script, 50 seeds | 3:00-4:45 in 80% of runs","| Four Fighter bots, each mission script, 50 seeds | 2:45-4:45 in 80% of runs"),
("- **Hop!** Three pulses in the last second, 0.33 s apart. Everyone","- **Hop!** Three pulses in the last 1.5 s, 0.5 s apart, on the beat of the music. Everyone"),
("| Story | x0.75 | x0.6 | Gold flash starts 0.40 s before contact |","| Story | x0.75 | x0.6 | Gold flash comes 0.10 s earlier and the parry window is 0.10 s longer |"),
("- Rally charge (O): +4.8 per foe, +12 per parry, +36 per leader. New: +10 per objective for everyone.","- Rally charge (O): starts at 35, +4.8 per foe, +12 per parry, +36 per leader. New: +10 per objective for everyone, and a player's\n  first match starts at 50 so the first Kolo comes early."),
("| Within 0.84 s after a parry. Stuns 0.66 s |","| Within 0.84 s after a parry. Stuns 0.66 s, pushes 254 |"),
("| 5:40 | First light: heroes deal double damage, soldiers start to run. 6:00 the sun is up | - |","| 5:40 | First light: heroes deal double damage, soldiers start to run. 6:00 the sun is up. A boss still standing runs too, without a bonus | - |"),
("| **Novak**, warden of Banjani (O) | Guardian | 130 | 172 |","| **Novak**, warden of Banjani (O) | Guardian | 125 | 172 |"),
("In Megdan the passives are trimmed:","Vuk, Jela and Milica start with rank 1 of Quick hands, Mountain tea and Grey falcon, Novak with Heart of steel (O). Their cards for that gift begin at rank 2.\n\nIn Megdan the passives are trimmed:"),
("| Gift 1-3 | 1 2 3 | Tap card | D-pad |","| Gift 1-3 | 1 2 3 | Tap card | D-pad left, up, right |"),
("| Emote wheel | T | Tap own portrait | D-pad up |","| Emote wheel | T | Tap own portrait | D-pad down |"),
("Spectating (carried off, or room full):","Spectating (carried off, or only watching):"),
("the original audio is 2.5 MB","the original audio is 2.6 MB"),
("This is what keeps 64 soldiers readable.","This is what keeps 64 soldiers readable. Health, damage and speed are the 3D edition's (O), warnings are longer than there."),
("| Soldier | 1 | 21 | 8 | 49 |","| Soldier | 1 | 21 | 15 | 64 |"),
("| Runner | 1.5 | 16 | 11 | 91 |","| Runner | 1.5 | 16 | 18 | 101 |"),
("| Guard | 3 | 55 | 13 | 39 |","| Guard | 3 | 55 | 20 | 51 |"),
("| Sharpshooter | 3 | 21 | 12 | 49 |","| Sharpshooter | 3 | 21 | 12 | 64 |"),
("| Sapper | 3 | 21 | 17 | 49 |","| Sapper | 3 | 21 | 17 | 64 |"),
("| Outrider | 3 | 16 | 11 | 116 |","| Outrider | 3 | 16 | 18 | 129 |"),
("| Drummer | 4 | 21 | 8 | 49 |","| Drummer | 4 | 21 | 15 | 64 |"),
("| Field medic | 4 | 21 | 8 | 49 |","| Field medic | 4 | 21 | 15 | 64 |"),
("| Shield bearer | 4 | 65 | 13 | 33 |","| Shield bearer | 4 | 65 | 20 | 43 |"),
("**Camp leader** (health 800): rush 0.85 s wind-up, 227 u. One of three signatures (O): calls three runners, a line of three shells, or a ring of shells.\nGolden swing every 9 s.","**Camp leader** (health 800, 25 damage): rush 0.85 s wind-up, 227 u. One of three signatures (O): calls three runners, a line of three shells, or a ring of shells\n(22 damage each, orange discs that fill for 1.4-1.9 s). Golden swing every 9 s."),
("| Drummer | 150 / 160 | Drumstick 8 |","| Drummer | 150 / 160 | Drumstick 12 |"),
("| Shield bearer | 220 / 140 | Shove 6, push 120 |","| Shield bearer | 220 / 140 | Shove 10, push 120 |"),
("| Sharpshooter | 110 / 165 | Butt 8 |","| Sharpshooter | 110 / 165 | Butt 12 |"),
("| Sapper | 120 / 165 | Spade 8 |","| Sapper | 120 / 165 | Spade 12 |"),
("duel rounds (median 17 s for two, 30 s for four, 39 s for eight, ring-outs 62 / 48 / 34%), snapshot size, level pace.","duel rounds (median 17 s for two, 30 s for four, 39 s for eight, ring-outs 62 / 48 / 34%, the eight-player run used a 380 u ring, 350 u is chosen to get\nmore ring-outs), snapshot size, level pace."),
("Every number here lives in one file, `src/sim/tune.js`, under a readable name.","Every number here lives in one file, `src/sim/tune.js`, under a readable name.\n\nContents: 0 decision · 1 pitch · 2 rules, netfeel, combined moves · 3 modes, maps, heroes, weapons, gifts, foes, bosses · 4 bots · 5 first 60 seconds ·\n6 screens and controls · 7 art, sound, juice · 8 joining and leaving · 9 scoring and progression · 10 build order and checks"),
]
bad=[a[:60] for a,b in R if s.count(a)!=1]
if bad: print('NOT UNIQUE/FOUND',bad); sys.exit(1)
for a,b in R: s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s); print('patched',len(R))
