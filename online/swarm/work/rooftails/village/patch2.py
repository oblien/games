p='/home/games/online/games/rooftails/src/worlds/village/layout.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    if s.count(a)<1: print('MISSING',a[:80]); return
    s=s.replace(a,b,n)
rep("{ v: 'feeding', x: 17.7, z: 2.4, yaw: 180 }","{ v: 'feeding', x: 17.7, z: 2.1, yaw: 180 }")
rep("{ kind: 'machine', x: 19.7, z: 6.6, yaw: 90 }","{ kind: 'machine', x: 19.76, z: 10.75, yaw: 90 }")
rep("{ v: 'utility', x: -5.2, z: 12.1, yaw: 180 }","{ v: 'utility', x: -6.7, z: 4.5, yaw: -90 }")
rep("{ kind: 'machine', x: -6.6, z: 13.2, yaw: 0 }","{ kind: 'machine', x: -6.5, z: 13.2, yaw: 0 }")
rep("solid('linden', -4.7, 6.1,","solid('linden', -4.3, 7.2,")
rep("solid('ring', -4.7, 6.1,","solid('ring', -4.3, 7.2,")
rep("rock(-6.2, -6.7, 1, 0.9, 0, 0.8, 20);","rock(-6.2, -6.7, 1, 0.9, 0, 0.8, 20);\nwall(-6.95, 2.7, -6.7, 9.2, Y[SQUARE], 0.5);")
open(p,'w').write(s)
