# all tool inputs of any agent transcript that mention world-lab: which command created, moved or removed files
import json,glob,os,sys
word=sys.argv[1]; lim=int(sys.argv[2])
base='/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/'
for f in sorted(glob.glob(base+'wf_*/agent-*.jsonl'),key=os.path.getmtime):
    for l in open(f):
        if word not in l: continue
        try: d=json.loads(l)
        except: continue
        m=d.get('message') or {}
        c=m.get('content')
        if not isinstance(c,list): continue
        for x in c:
            if x.get('type')=='tool_use':
                s=json.dumps(x['input'])
                if word in s: 
                    k=s.find(word)
                    print(f.split('/')[-2],f.split('/')[-1][:14],(d.get('timestamp') or '')[11:19],x['name'],s[max(0,k-lim):k+lim].replace('\\n',' | '))
