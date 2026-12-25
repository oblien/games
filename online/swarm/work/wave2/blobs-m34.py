import re,sys
s=open(sys.argv[1],encoding='utf-8').read()
# find function boundaries for context
funcs=[(m.start(),m.group(2)) for m in re.finditer(r'\n    (async )?function ([A-Za-z0-9_$]+)|\n  (?:var|function) ([A-Za-z0-9_$]+)',s)]
import bisect
starts=[f[0] for f in funcs]
tot={}
for m in re.finditer(r'["\'`]((?:data:[a-z/0-9.+;=-]+,)?[A-Za-z0-9+/=]{221,})["\'`]',s):
    i=bisect.bisect_right(starts,m.start())-1
    name=funcs[i][1] if i>=0 else '?'
    ln=s.count('\n',0,m.start())+1
    head=m.group(1)[:36]
    key=(name)
    tot.setdefault(key,[0,0,[]])
    tot[key][0]+=len(m.group(1)); tot[key][1]+=1
    if len(m.group(1))>20000: tot[key][2].append((ln,len(m.group(1)),head))
for k,v in sorted(tot.items(),key=lambda kv:-kv[1][0]):
    print(k,v[0],v[1],v[2][:40])
