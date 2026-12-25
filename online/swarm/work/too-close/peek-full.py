import json,os,sys
base='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/'
run,flt=sys.argv[1],sys.argv[2]
lo=int(sys.argv[3]); hi=int(sys.argv[4]); cap=int(sys.argv[5])
st={}
for l in open(base+run+'/journal.jsonl'):
    d=json.loads(l)
    if d['type']=='started': st[d['agentId']]=d.get('label') or '?'
for a,name in st.items():
    if flt not in name: continue
    f=base+run+'/agent-'+a+'.jsonl'
    if not os.path.exists(f): continue
    n=0
    for l in open(f):
        try: d=json.loads(l)
        except: continue
        m=d.get('message') or {}
        c=m.get('content')
        if not isinstance(c,list): continue
        for x in c:
            t=x.get('type')
            if t=='tool_use':
                n+=1
                if lo<=n<=hi: print('\n##',n,x['name'],json.dumps(x['input'])[:cap])
            elif t=='text' and m.get('role')=='assistant' and lo<=n<=hi: print('\nSAY',x['text'][:cap])
            elif t=='tool_result' and lo<=n<=hi:
                r=x.get('content')
                if isinstance(r,list): r='\n'.join(y.get('text','') for y in r if y.get('type')=='text')
                print('-->',(r or '')[:cap])
