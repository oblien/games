import json,os,sys
base='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/'
run,flt=sys.argv[1],sys.argv[2]
want=sys.argv[3] if len(sys.argv)>3 else ''
for l in open(base+run+'/journal.jsonl'):
    d=json.loads(l)
    if d['type']=='started' and flt in (d.get('label') or ''):
        f=base+run+'/agent-'+d['agentId']+'.jsonl'
        rows=[json.loads(x) for x in open(f)]
        uses={}
        for r in rows:
            m=r.get('message') or {}
            c=m.get('content')
            if isinstance(c,str): continue
            for p in c or []:
                if p.get('type')=='tool_use':
                    uses[p['id']]=p
                if p.get('type')=='tool_result':
                    u=uses.get(p['tool_use_id'])
                    desc=(u['input'].get('description') or u['input'].get('file_path') or '') if u else ''
                    if want and want not in desc: continue
                    t=p.get('content')
                    if isinstance(t,list): t='\n'.join(q.get('text','') for q in t if isinstance(q,dict))
                    print('#####',desc)
                    if u and 'command' in u['input']: print('$',u['input']['command'][:6000])
                    print((t or '')[:12000]); print()
