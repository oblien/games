import json,math
p='/home/games/online/games/claudecraft-arena/art/export/world/'
d=json.load(open(p+'tusk.json'))
import collections
for R in (60,80,100,130,160,200,9999):
    c=collections.Counter(t[0] for t in d['trees'] if math.hypot(t[1],t[3])<R)
    print(R,dict(c))
l=json.load(open('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/claudecraft-arena/assets/world/land.json'))
print(l.keys()); print('islands',l['islands']); print('falls',[ (round(f['x']),round(f['top']),round(f['bottom']),round(f['z']),round(f['w']),f['free'],len(f['stream'])) for f in l['falls']])
d=json.load(open(p+'lion.json'))
for R in (45,60,80,100,130,160,9999):
    print(R,len([t for t in d['trees'] if math.hypot(t[0],t[2])<R]))
print(json.dumps(d['banners'])[:1800]); print(d['lanterns'][12:]);
print(json.dumps(json.load(open(p+'tusk.json'))['banners'][6:]))
