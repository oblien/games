# Edit a copy, check it, then replace the shared file in one step, so that nobody ever imports a broken module.
import subprocess, os, sys, json
def edit(pairs, p='/home/games/online/shared/input.js'):
    s=open(p).read()
    for a,b in pairs:
        if s.count(a)!=1: raise SystemExit('%d x %s' % (s.count(a), a[:110]))
        s=s.replace(a,b)
    tmp='/tmp/claude-0/s/473610495019/scratchpad/work/shared/input/next.mjs'
    open(tmp,'w').write(s)
    r=subprocess.run(['node','--check',tmp],capture_output=True,text=True)
    if r.returncode: raise SystemExit('NOT APPLIED\n'+r.stderr[:600])
    r=subprocess.run(['node','-e',"import('%s').then((m)=>{if(typeof m.createInput!=='function')process.exit(1)})" % tmp],capture_output=True,text=True)
    if r.returncode: raise SystemExit('NOT APPLIED, import failed\n'+r.stderr[:600])
    try: os.replace(tmp,p)              # one step when the scratchpad is on the same disk
    except OSError: open(p,'w').write(s)
    print('applied')
