# the last tool calls and results of the previous world agent, shortened
import json,sys
base='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/wf_feacef95-c34'
import os
st={}
for l in open(base+'/journal.jsonl'):
    d=json.loads(l)
    if d['type']=='started': st[d['agentId']]=d.get('label') or '?'
a=[k for k,v in st.items() if v=='rainbow-mower:world'][-1]
n=int(sys.argv[1]); lim=int(sys.argv[2])
rows=[]
for l in open(base+'/agent-'+a+'.jsonl'):
    try: d=json.loads(l)
    except: continue
    m=d.get('message') or {}
    c=m.get('content')
    t=(d.get('timestamp') or '')[11:19]
    if isinstance(c,str): rows.append(t+' '+m.get('role','')+': '+c[:lim]); continue
    for x in c or []:
        if x.get('type')=='text': rows.append(t+' '+m.get('role','')+' TEXT '+x['text'][:lim])
        if x.get('type')=='tool_use': rows.append(t+' CALL '+x['name']+' '+json.dumps(x['input'])[:lim])
        if x.get('type')=='tool_result':
            r=x.get('content')
            if isinstance(r,list): r=' '.join(y.get('text','[image]') for y in r)
            rows.append(t+' RESULT '+str(r)[:lim])
print('\n\n'.join(rows[-n:]))
