import json,re
p='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/wf_553ca7b7-a9f/agent-ae3714166b2111c6e.jsonl'
pats=[r'ms CPU',r'CPU time',r'wall',r'step ms',r'filled',r'per type|by type|slots per',r'stock as data|A:|B:|C:',r'walkable',r'combo',r'three slaps|slap x3|3 slaps',r'goods in mot']
for i,l in enumerate(open(p,encoding='utf8')):
    try: d=json.loads(l)
    except Exception: continue
    c=(d.get('message') or {}).get('content')
    if not isinstance(c,list): continue
    for b in c:
        if b.get('type')!='tool_result': continue
        t=b.get('content')
        if isinstance(t,list): t='\n'.join(x.get('text','') for x in t if isinstance(x,dict))
        if not isinstance(t,str): continue
        for line in t.split('\n'):
            if i>125 and len(line)<420 and any(re.search(q,line,re.I) for q in pats) and re.search(r'\d',line) and 'const ' not in line and 'console.log' not in line and '=>' not in line and not re.match(r'^\s*[-|*#]',line):
                print(i,line[:330])
