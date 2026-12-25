p='/home/games/online/games/rooftails/docs/DESIGN.md'
s=open(p,encoding='utf8').read()
R=[
("| 5 short rounds | until the clock is empty |","| First to 3 wins with 2 players, otherwise 4 rounds, 90 s at most each | until the clock is empty |"),
("at clock 120, 90, 70, 50, 30, 18 and 6, each scattered by 0 to 3 s |","at clock 120, 90, 70, 50, 30, 18 and 6, each scattered by 0 to 3 s. Longer hunts add one at 150, shorter hunts skip the early ones |"),
("A lone television is never a trap for the player who copied it.","If that still leaves fewer than 3, copies are added until there are 3. A lone television is never a trap for the player who copied it."),
("IN THE YARD 5/12|","IN THE YARD 4/12|"),
("+ 1 bot         |","+ 2 bots        |"),
("| 5 cats  Bots: fill to 6 |","| 4 cats  Bots: fill to 6 |"),
("Both fonts ship with the reference games.","Both fonts ship with the reference games. Record their licences in `art/CREDITS.md`."),
("| Lobby, results | 88 BPM night-market funk: bass, soft keys, plucks | Odbrana's track (`3d/audio/track.mp3`), credited |","| Lobby, results | 88 BPM night-market funk: bass, soft keys, plucks | Odbrana's track (`3d/audio/track.mp3`), credited. If its origin cannot be documented, synthesise this cue too |"),
]
for a,b in R:
    n=s.count(a)
    assert n==1,(n,a)
    s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s)
print('applied',len(R))
