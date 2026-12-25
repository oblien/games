# dump the full tool calls and results of the former agent for this job
import json,os,sys
base='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/'
run,flt=sys.argv[1],sys.argv[2]
start=int(sys.argv[3]) if len(sys.argv)>3 else 0
limit=int(sys.argv[4]) if len(sys.argv)>4 else 100000
st={}
for l in open(base+run+'/journal.jsonl'):
    d=json.loads(l)
    if d['type']=='started': st[d['agentId']]=d.get('label') or '?'
for a,name in st.items():
    if flt not in name: continue
    f=base+run+'/agent-'+a+'.jsonl'
    i=0
    for l in open(f):
        try: d=json.loads(l)
        except: continue
        m=d.get('message') or {}
        c=m.get('content')
        if isinstance(c,str): continue
        for x in c or []:
            if x.get('type')=='text' and m.get('role')=='assistant':
                print('\n[%d] SAY %s'%(i,x['text'][:3000]))
            if x.get('type')=='tool_use':
                i+=1
                if i>=start: print('\n[%d] CALL %s\n%s'%(i,x['name'],json.dumps(x['input'],indent=0)[:limit].replace('\\n','\n').replace('\\"','"')))
            if x.get('type')=='tool_result' and i>=start:
                r=x.get('content')
                if isinstance(r,list): r='\n'.join(y.get('text','') for y in r if isinstance(y,dict))
                print('\n[%d] RESULT\n%s'%(i,(r or '')[:limit]))
