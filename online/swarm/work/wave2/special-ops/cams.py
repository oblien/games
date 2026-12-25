import re, sys
base = sys.argv[1]
for m in ('yard', 'duel'):
    s = open(f'{base}/{m}.js').read()
    t = re.search(m + r'_CAMS = (\[\[.*?\]\]);', s, re.S).group(1)
    print(m, 'cameras', t.count('[') - 1, 'search points', re.search(m + r'_SEARCH = (\[\[.*?\]\]);', s, re.S).group(1).count('[') - 1)
print('terminal cameras', 2 * (3 + 2), 'warehouse cameras', 2 * (3 + 2), 'qanat cameras', open(f'{base}/qanat.js').read().count('  mkCam(d,'))
