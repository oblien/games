import json,sys,re
p='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/wf_553ca7b7-a9f/agent-ae3714166b2111c6e.jsonl'
pats=[r'p95',r'slots',r'filled',r'ram|RAM',r'slap']
out=[]
for i,l in enumerate(open(p,encoding='utf8')):
    try: d=json.loads(l)
    except Exception: continue
    m=d.get('message') or {}
    c=m.get('content')
    if not isinstance(c,list): continue
    for b in c:
        if b.get('type')!='tool_result': continue
        t=b.get('content')
        if isinstance(t,list): t='\n'.join(x.get('text','') for x in t if isinstance(x,dict))
        if not isinstance(t,str) or 'function ' in t[:400]: continue
        for line in t.split('\n'):
            if len(line)<320 and any(re.search(q,line) for q in pats) and re.search(r'\d',line) and not re.match(r'^\s*\d+[\t|:]',line):
                out.append((i,line))
for i,l in out[:110]: print(i,l[:300])
