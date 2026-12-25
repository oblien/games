import re,sys
p='/home/games/online/games/rooftails/src/worlds/village/layout.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    if s.count(a)<1: print('MISSING',a[:80]); return
    s=s.replace(a,b,n)
rep("tree('pine', 9.4, 13, Y[FOLD], 1.2, 0.2);","tree('pine', 9.3, 9.3, Y[FOLD], 1.2, 0.2);")
rep("tree('willow', -10.8, -7.45, Y[MILL], 1.05, 0.2);","tree('willow', -10.15, -7.2, Y[MILL], 1.05, 0.2);")
rep("tree('birch', 10, -8.3, Y[DAIRY], 1.05, 0.13);","tree('birch', 11.6, -7.6, Y[DAIRY], 1.05, 0.13);")
# rooms
rep("window('n', -1.2, 1.1), window('e', 1.2, 1.2)]","window('e', 1.3, 1.2), window('e', -1.3, 1.2)]")
rep("window('s', -0.9), window('w', -0.4, 1)]","window('s', -1.9, 1), window('w', -0.4, 1)]")
rep("door('s', -1.1), door('w', -0.7), window('s', 1.5, 1)","door('s', -1.1), door('w', 0.1), window('s', 1.5, 1)")
rep("door('w', 1.1), door('s', 0.9), window('s', -1.4, 1), window('e', -0.7, 0.9)]","door('w', 1.1), door('s', 0.9), window('w', -1.1, 0.9), window('e', -0.7, 0.9)]")
i=s.index("  places: ["); j=s.index("  singles: [")
s=s[:i]+"""  places: [
    // Well Square: tavern inside, then outside
    { v: 'counter', x: 5.22, z: 12.3, yaw: 0 }, { v: 'dining', x: 4.5, z: 10.05, yaw: 0 }, { v: 'dining', x: 2.45, z: 12.02, yaw: 90 }, { v: 'porch', x: 4.05, z: 8.48, yaw: 0 }, { v: 'cellarwall', x: 0.48, z: 12.15, yaw: 90 },
    { v: 'stall', x: -4.4, z: -3.2, yaw: 0 }, { v: 'stall', x: 3.5, z: -2.3, yaw: 0 }, { v: 'storage', x: 7.35, z: 2.9, yaw: 90 }, { v: 'dining', x: 3.6, z: 4.6, yaw: 20 }, { v: 'utility', x: -5.2, z: 12.1, yaw: 180 },
    // Orchard Terrace
    { v: 'lowtable', x: -17.2, z: 10.9, yaw: 0 }, { v: 'shelfwall', x: -17.1, z: 13.1, yaw: 0 }, { v: 'porch', x: -18.45, z: 7.88, yaw: 0 }, { v: 'garden', x: -12.5, z: 11.6, yaw: 0 }, { v: 'garden', x: -16.6, z: 1.2, yaw: 0 }, { v: 'dining', x: -12.2, z: 0.6, yaw: 15 }, { v: 'picking', x: -18.4, z: -1.6, yaw: 200 }, { v: 'picking', x: -11.4, z: 4.2, yaw: 70 },
    // Sheepfold
    { v: 'workyard', x: 17.9, z: 9, yaw: 0 }, { v: 'storage', x: 17.3, z: 12.8, yaw: 0 }, { v: 'loft', x: 15.6, z: 11, yaw: -90 }, { v: 'weaver', x: 16.4, z: 6.2, yaw: 0 }, { v: 'utility', x: 14.4, z: 11.1, yaw: 90 }, { v: 'workyard', x: 10.2, z: -3.6, yaw: 0 }, { v: 'nook', x: 11.4, z: 6.7, yaw: 30 }, { v: 'feeding', x: 17.7, z: 2.4, yaw: 180 }, { v: 'feeding', x: 17.3, z: -1.8, yaw: 0 }, { v: 'storage', x: 10.3, z: 13.7, yaw: 0 },
    // Bell Hill
    { v: 'shelfwall', x: -3.7, z: -20.1, yaw: 180 }, { v: 'nook', x: -4.1, z: -17.7, yaw: 180 }, { v: 'porch', x: -4.3, z: -15.48, yaw: 180 }, { v: 'garden', x: 4.2, z: -14.7, yaw: 180 }, { v: 'stall', x: -3.8, z: -11.6, yaw: 180 }, { v: 'nook', x: 4.6, z: -9.8, yaw: 40 }, { v: 'cellarwall', x: 6.3, z: -20.85, yaw: 180 }, { v: 'dining', x: 3, z: -11.7, yaw: 65 },
    // Mill Stream
    { v: 'bigroom', x: -12.6, z: -14.9, yaw: 180 }, { v: 'storage', x: -18, z: -20.8, yaw: 180 }, { v: 'workyard', x: -17.6, z: -11.4, yaw: 90 }, { v: 'washroom', x: -13.2, z: -20.8, yaw: 180 }, { v: 'utility', x: -12.7, z: -15.12, yaw: 0 }, { v: 'cellarwall', x: -12.1, z: -6.65, yaw: 0 }, { v: 'storage', x: -20.85, z: -11.4, yaw: -90 },
    // Dairy Hut
    { v: 'coldroom', x: 17.7, z: -19.8, yaw: 180 }, { v: 'coldroom', x: 11.6, z: -14.8, yaw: 0 }, { v: 'lowtable', x: 16.6, z: -17.2, yaw: 0 }, { v: 'washroom', x: 8.85, z: -9, yaw: -90 }, { v: 'porch', x: 16.3, z: -15.18, yaw: 180 }, { v: 'cheese', x: 20.85, z: -11.5, yaw: 90 }, { v: 'stall', x: 16.6, z: -8.6, yaw: 180 },
  ],
"""+s[j:]
rep("{ kind: 'machine', x: -10.6, z: 8, yaw: 90 },","{ kind: 'machine', x: -10.6, z: 8, yaw: 90 }, { kind: 'machine', x: -6.6, z: 13.2, yaw: 0 }, { kind: 'machine', x: 19.7, z: 6.6, yaw: 90 }, { kind: 'tv', x: 6.6, z: 9.4, yaw: 50 }, { kind: 'tv', x: -1.7, z: -16.4, yaw: 60 }, { kind: 'sign', x: 1.9, z: -0.6, yaw: 200 },\n    { kind: 'lantern', x: 2.75, z: 8.34, y: 1.5, yaw: 0, hook: true }, { kind: 'lantern', x: -15.25, z: 7.74, y: 2.6, yaw: 0, hook: true }, { kind: 'lantern', x: 14.06, z: 9.4, y: 2, yaw: 0, hook: true }, { kind: 'lantern', x: -1.3, z: -15.34, y: 3.1, yaw: 0, hook: true }, { kind: 'lantern', x: -12.85, z: -9.74, y: 1.8, yaw: 0, hook: true }, { kind: 'lantern', x: 14.34, z: -15.6, y: 3.3, yaw: 0, hook: true },")
rep("[[13.6, -9.4], [18.4, -9.6], [18, -12.6], [15.8, -12.8]]","[[14.2, -10.6], [18.8, -10.8], [18.4, -13.4], [15.6, -13.2]]")
rep("{ kind: 'wanderer', x: 13.6, z: -9.4, yaw: 0 }","{ kind: 'wanderer', x: 14.2, z: -10.6, yaw: 0 }")
open(p,'w').write(s)
