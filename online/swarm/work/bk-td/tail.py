import json,sys
base='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/wf_75589f5a-704/'
aid=None
for l in open(base+'journal.jsonl'):
    d=json.loads(l)
    if d['type']=='started' and d.get('label')=='plan:bicycle-kicks': aid=d['agentId']
f=base+'agent-'+aid+'.jsonl'
rows=[json.loads(l) for l in open(f) if l.strip()]
n=int(sys.argv[1]); cut=int(sys.argv[2])
for d in rows[-n:]:
    m=d.get('message') or {}
    c=m.get('content')
    if isinstance(c,str): print('##',d.get('type'),d.get('timestamp'),'TEXT',c[:cut]); continue
    for x in c or []:
        if x.get('type')=='text': print('##',m.get('role'),d.get('timestamp'),'SAY',x['text'][:cut])
        elif x.get('type')=='tool_use': print('##',d.get('timestamp'),'CALL',x['name'],json.dumps(x['input'])[:cut])
        elif x.get('type')=='tool_result':
            r=x.get('content')
            if isinstance(r,list): r='\n'.join(y.get('text','<img>') for y in r)
            print('##',d.get('timestamp'),'RESULT',str(r)[:cut])
