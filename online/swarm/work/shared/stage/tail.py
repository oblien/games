import json,sys,os
base='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/'
run,flt,frm,to,cut=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
st={}
for l in open(base+run+'/journal.jsonl'):
    d=json.loads(l)
    if d['type']=='started': st[d['agentId']]=d.get('label') or '?'
for a,name in st.items():
    if flt not in name: continue
    f=base+run+'/agent-'+a+'.jsonl'
    print('FILE',f)
    rows=[]
    for l in open(f):
        try: d=json.loads(l)
        except: continue
        m=d.get('message') or {}
        t=(d.get('timestamp') or '')[11:19]
        c=m.get('content')
        if isinstance(c,str): rows.append((t,m.get('role'),'TEXT',c)); continue
        if not isinstance(c,list): continue
        for x in c:
            if x.get('type')=='text': rows.append((t,m.get('role'),'TEXT',x['text']))
            elif x.get('type')=='tool_use': rows.append((t,'assistant','CALL',json.dumps(x['input'])))
            elif x.get('type')=='tool_result':
                y=x.get('content')
                if isinstance(y,list): y='\n'.join(z.get('text','[img]') if isinstance(z,dict) else str(z) for z in y)
                rows.append((t,'tool','RESULT',str(y)))
    print(len(rows),'rows')
    for r in rows[frm if frm>=0 else len(rows)+frm: to if to>0 else len(rows)+to if to<0 else None]:
        print('\n-----',r[0],r[1],r[2]); print(r[3][:cut].replace('\\n','\n'))
