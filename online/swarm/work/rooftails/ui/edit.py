# edit.py file <<< JSON list of [old, new] : exact replacements, each old text must occur exactly once
import json, sys
path = sys.argv[1]
text = open(path, encoding='utf-8').read()
for old, new in json.load(sys.stdin):
    n = text.count(old)
    if n != 1:
        print('NOT UNIQUE (%d): %s' % (n, old[:120])); sys.exit(1)
    text = text.replace(old, new)
open(path, 'w', encoding='utf-8').write(text)
print('ok', path.split('/')[-1])
