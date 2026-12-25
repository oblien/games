# Reads the captured source as text only and compares it with the table in the notes.
import re, sys
src = open(sys.argv[1], encoding='utf8').read().split('\n')
notes = open(sys.argv[2], encoding='utf8').read()
def block(start):
    i = next(n for n, l in enumerate(src) if l.startswith(start)); out = []
    for l in src[i + 1:]:
        if l == '  ];': break
        out.append(l)
    return out
def rows(lines):
    r, cur = [], None
    for l in lines:
        if l == '    [': cur = []
        elif l == '    ],': r.append(cur); cur = None
        elif cur is not None and re.match(r'      \S', l): cur.append(l.strip().rstrip(','))
        elif cur is None and re.match(r'    \[.*\],?$', l): r.append([x.strip() for x in l.strip().rstrip(',')[1:-1].split(',')])
    return r
atlas = rows(block('  const atlas = ['))
print('atlas rows', len(atlas))
stars = [int(a[1]) for a in atlas if a[1].isdigit()]
want = [2,4,3,3,2,4,4,4,2,2,4,4,3,3,1,2,3,2,3,3,3,3,2,3]
print('plain stars match', stars[:24] == want, stars[:29])
line = notes.split('Plain names and stars: ')[1].split('\n')[0]
listed = [int(x) for x in re.findall(r'\d+ [A-Za-z ]+ (\d)', line)]
print('stars written in the notes match', listed == want, len(listed))
st = rows(block('  const studies = ['))
print('studies', len(st), 'fields', {len(x) for x in st})
rec = []
for x in st:
    s = next((int(f) for f in x[6:7] if f.isdigit()), None)
    body = x[-1]
    rec.append((s, body))
print([r[0] for r in rec]); print(rec[8][1][:60], '|', rec[1][1][:60])
aff = rows(block('  const affin = [')); print('affin', aff)
for name, line in {'toTitle': 5142, 'care': 5502, 'result': 2268, 'studyFor': 2259, 'habit': 3205, 'render': 3649, 'frame': 6152, 'thumb': 5359, 'studyModel': 2281, 'seedMesh': 3382, 'openCeremony': 4357}.items():
    print(name, line, ('function ' + name + '(') in src[line - 1], end=' ; ')
print()
for n in (5063, 5277, 5833, 6208): print(n, src[n - 1].strip()[:80])
