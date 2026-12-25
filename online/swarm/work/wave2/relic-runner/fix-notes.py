import sys
p=sys.argv[1]; t=open(p,encoding='utf-8').read()
R=[
("`initializeGame` (3D, lines 2-1066)","`initializeGame` (3D, lines 2-1065)"),
("inside `simulate` 968-972: jump 11.6 m/s","inside `simulate`, line 969: jump 11.6 m/s"),
("`updateCourse` 813-841 and `touchesVisibleObstacle` 360","`updateCourse` 814-840 and `touchesVisibleObstacle` 360"),
("| 6,000, up to 24 on screen | about 800 |","| 6,000, 24 of them placed along the road | about 800 |"),
("**Room.** 2 to 12 players, bots fill up to 6 (host can switch them off). A match is 3 runs of 1:44, about 5:45 with intros and tallies. Options: 1 or 5 runs.",
 "**Room.** 2 to 12 players, bots fill up to 6 (host can switch them off). Alone you play the same match against five bots. A match is 3 runs of 1:44, about 5:45 with intros and\ntallies. Options: 1 or 5 runs."),
("**The bell.** It tolls three or four times per run. The body that is last in line crumbles. From 8 s before, that runner sees LAST IN LINE.",
 "**The bell.** It tolls first at 0:26, then every 15 to 25 s. The body that is last in line crumbles. From 8 s before, that runner sees LAST IN LINE."),
("Leader's reaction window: 1.14 s after 150 ms of network and the 0.35 s rise, the same at 18 and at 33 m/s **[computed]**.",
 "Leader's reaction window with 150 ms of network delay: 1.14 s from the first rumble on their screen to contact, 0.8 s once the trap stands. It is the same at 18 and at 33 m/s\n**[computed]**. Runners further back see it longer."),
("mask takes the body. No screen in this game says \"wait for the next round\".",
 "mask takes the body. No screen in this game says \"wait for the next round\". **Host away:** freeze with the overlay of `stage.js`. **Make host:** `net.js` hands over the checkpoint state."),
("Every player wore a body in every run. The longest loose stretch reached 45 to 48 s from 6 players up (finale included).",
 "Practically every player wore a body in every run. In one run out of ten somebody was loose for 45 to 48 s from 6 players up (finale included)."),
("Copy the wiring of `shared/example/src/main.js`.","Copy the wiring of\n`/home/games/online/shared/example/src/main.js`."),
("- Runner camera as in `updateCamera` 951. Mask camera: 11 m in front of the mask, 4.6 m high, lens 40 degrees in portrait, follows 85% of its sideways motion. A runner 38 m away is then\n  about 70 px tall on a phone, with the runner's lens only 39 **[computed]**. Mirror left and right for loose masks, so the finger always matches the screen.",
 "- Runner camera as in `updateCamera` 950. Mask camera: 11 m in front of the mask, 4.6 m high, lens 40 degrees in portrait, follows 85% of its sideways motion. The leader is then 35 m\n  (start) to 54 m (finale) away, 75 to 48 px tall on a phone 844 px high. The runner's lens would give 43 to 28. Narrow it to 32 degrees in the finale, which gives 61 **[computed]**.\n  Mirror left and right for loose masks, so the finger always matches the screen."),
]
for a,b in R:
    n=t.count(a)
    if n!=1: print('NOT UNIQUE',n,a[:70]); continue
    t=t.replace(a,b)
open(p,'w',encoding='utf-8').write(t); print('ok',len(t),'chars',t.count('\n')+1,'lines')
