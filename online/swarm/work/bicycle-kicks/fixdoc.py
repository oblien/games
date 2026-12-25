p='/home/games/online/games/bicycle-kicks/docs/CODEMAP.md'
s=open(p).read()
R=[
("The Rive runtime around it cannot run in ONVO. The module can: I host it with about 80 lines of WebGL2 code and it draws the original picture.",
 "The Rive runtime around it cannot run in ONVO **[code]**. The module does not need it: a small WebGL2 host (about 25 KB of prototype code) makes it draw the original picture **[run]**."),
("Its own online mode is 1v1 through Rive's cloud.","Its own online mode is 1v1 through Rive's cloud [code]."),
("| Kids attack right or up, town never turns | Swap x/z in the bridge. Running, sliding, kicking follow velocity. The bicycle kick does not, turn it in the rig hook (`turnBody`) | [run] |",
 "| Kids attack right or up, town never turns | Swap x/z in the bridge. Running follows the velocity, sliding follows +88 / +96. The bicycle kick follows the slot's team, turn it in the rig hook (`turnBody`). Shots: check them, their direction was not isolated | [run] except shots |"),
("| Dog, boats, pigeons | Not in the file, needs own meshes and a own small draw pass | - |",
 "| Dog, boats, pigeons | Not in the file. They need new meshes and a draw pass of their own | - |"),
("Nothing is spawned or removed: always 8 slots. Hide one by parking it far away (x = 80), the culling drops it.",
 "Nothing is spawned or removed: always 8 slots. To hide one, park it at x = 80 [run]. Low cameras still draw parked kids [run], so also zero its matrices in the rig hook there [guess]."),
("slide = +84 from 36 down; cheer = MATCH+24 and +28.",
 "slide = +84 from 36 down; cheer = `cast = arr(I(CAMERA+24))[0]`, +16 who, +24 amount 0..1 over 25 frames. In a match the goal celebration runs from MATCH+24, +28, +220."),
("the back flag is set (TEAM+52, stick away from the goal while the ball is a chip or above 0.34 m)",
 "the back flag is set (TEAM+52: stick away from the goal, or no stick while facing away, and the ball is a chip or above 0.34 m)"),
("GL traps: naga flips y, so cull with `frontFace(CW)` and swapped faces, and flip on present.",
 "GL traps: naga flips y, so winding is mirrored (the naive setting turned the kids black): copy the `cullFace` / `frontFace` line from `glhost.js`, and flip on present."),
("frame (time, w, h, **dusk**)","frame (time [guess], w, h, **dusk**)"),
("drawn as shadow (always all 8), outline and paint. About 800k of 1 M triangles.",
 "drawn as shadow (every kid near the view, 8 in the frame above), outline and paint (6 visible). About 800k of 1 M triangles."),
("Inside `$350`. CPU waits 66 / 45 / 30 ticks after a human receives, by difficulty",
 "Inside `$350`. CPU holds back 66 / 45 / 30 ticks (difficulty 0 / 1 / 2) after the human side wins the ball in solo"),
("run 5.5 m/s with ball and 6.8 without, dash 15 m/s for 9 ticks",
 "run 5.5 m/s with ball and 6.8 without (CPU kids; the one steered by a person 6.2 and about 7.5), dash 15 m/s for 9 ticks"),
]
for a,b in R:
    n=s.count(a)
    if n!=1: print('NOT UNIQUE/FOUND',n,a[:70])
    s=s.replace(a,b)
open(p,'w').write(s)
