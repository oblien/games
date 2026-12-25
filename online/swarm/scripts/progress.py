import json,os,time,glob
P='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/'
for r in 'wf_62734c08-144 wf_86f93a3a-7d9 wf_3eb48db1-ab3 wf_87320752-732 wf_f4656637-613 wf_cd5e5694-dfc wf_860151d7-d36 wf_9f280315-c05 wf_54448503-426 wf_a673a2c0-06b wf_a7c2e03c-a2c wf_d466c7f3-2db wf_1d066f12-078 wf_6f08f1e8-989'.split():
    st={};done={}
    for l in open(P+r+'/journal.jsonl'):
        d=json.loads(l)
        if d['type']=='started': st[d['agentId']]=d['label']
        if d['type']=='result': done[d['agentId']]=d.get('result')
    print('\n##',r)
    for a,n in st.items():
        p=P+r+'/agent-'+a+'.jsonl'
        if a in done:
            x=done[a] or {}; print('  DONE',n,'gaps',len(x.get('gaps',[])) if isinstance(x,dict) else '', 'ready=%s'%x.get('ready') if isinstance(x,dict) and 'ready' in x else ''); continue
        if not os.path.exists(p): print('  WAIT',n); continue
        c=0; say=''; last=''
        for l in open(p):
            try: d=json.loads(l)
            except: continue
            m=d.get('message') or {}
            if m.get('role')!='assistant' or not isinstance(m.get('content'),list): continue
            for x in m['content']:
                if x.get('type')=='text' and x['text'].strip(): say=x['text'][:170].replace('\n',' ')
                if x.get('type')=='tool_use': c+=1; last=str(x['input'].get('description') or x['input'].get('file_path') or x['name'])[:80]
        print('  %-28s %3d calls %4ds ago | %s | %s'%(n,c,time.time()-os.path.getmtime(p),last,say))
