# python3 peek.py <run id> [label filter] [rows]: what the running agents of a workflow did last
import json,os,sys,time
base='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/'
run,flt,n=sys.argv[1],(sys.argv[2] if len(sys.argv)>2 else ''),int(sys.argv[3]) if len(sys.argv)>3 else 6
st={}; done=set()
for l in open(base+run+'/journal.jsonl'):
    d=json.loads(l)
    if d['type']=='started': st[d['agentId']]=d.get('label') or '?'
    if d['type']=='result': done.add(d['agentId'])
for a,name in st.items():
    if flt not in name: continue
    f=base+run+'/agent-'+a+'.jsonl'
    if a in done or not os.path.exists(f): print('\n==',name,'DONE' if a in done else 'no transcript'); continue
    rows=[]; calls=0
    for l in open(f):
        try: d=json.loads(l)
        except: continue
        m=d.get('message') or {}
        if m.get('role')!='assistant' or not isinstance(m.get('content'),list): continue
        t=(d.get('timestamp') or '')[11:16]
        for c in m['content']:
            if c.get('type')=='text' and c['text'].strip(): rows.append(t+' SAY '+c['text'][:280].replace('\n',' '))
            if c.get('type')=='tool_use': calls+=1; rows.append(t+' '+c['name']+' '+str(c['input'].get('description') or c['input'].get('file_path') or '')[:110])
    print('\n==',name,calls,'calls, last write %ds ago (times are UTC)'%(time.time()-os.path.getmtime(f))); print('\n'.join(rows[-n:]))
