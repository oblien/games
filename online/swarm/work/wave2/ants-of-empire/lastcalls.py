# prints the last tool calls and results of the previous plan2:ants-of-empire agent (same source as peek.py)
import json,os,sys
base='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/wf_6f9e9ce2-560/'
n=int(sys.argv[1]); lim=int(sys.argv[2])
aid=None
for l in open(base+'journal.jsonl'):
    d=json.loads(l)
    if d['type']=='started' and 'plan2:ants-of-empire' in (d.get('label') or ''): aid=d['agentId']
rows=[]
for l in open(base+'agent-'+aid+'.jsonl'):
    try: d=json.loads(l)
    except: continue
    m=d.get('message') or {}
    c=m.get('content')
    t=(d.get('timestamp') or '')[11:19]
    if isinstance(c,str): rows.append((t,m.get('role'),'TEXT',c)); continue
    for x in c or []:
        if x.get('type')=='text': rows.append((t,m.get('role'),'TEXT',x['text']))
        elif x.get('type')=='tool_use': rows.append((t,'assistant','CALL',json.dumps(x['input'])))
        elif x.get('type')=='tool_result':
            cc=x.get('content'); 
            if isinstance(cc,list): cc='\n'.join(y.get('text','') for y in cc if y.get('type')=='text')
            rows.append((t,'user','RESULT',cc or ''))
print(len(rows),'rows')
for r in rows[-n:]: print('-----',r[0],r[1],r[2]); print(r[3][:lim])
