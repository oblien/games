import re,sys
v=open('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/store-clerk/vendor/mindblown/three-0.185.1-es2020/three.min.js',encoding='utf8').read()
import glob
n=''.join(open(f,encoding='utf8').read() for f in glob.glob('/home/games/node_modules/three/build/three.*.js'))
print('vendor',len(v))
words=lambda s:set(re.findall(r'[A-Za-z_$][A-Za-z0-9_$]{5,}',s))
extra=sorted(w for w in words(v)-words(n) if re.search(r'batch|instanc|merge|cull|static|frozen|cache|mindblown|mb[A-Z_]|multiDraw|occlu|coalesce|dedup',w,re.I))
print('identifiers only in vendor:',extra[:80])
for k in ['multiDrawElementsWEBGL','multiDrawElementsInstancedWEBGL','multiDrawArraysWEBGL','mindblown','__mb','isBatchedMesh','WEBGL_multi_draw']:
    idx=[m.start() for m in re.finditer(re.escape(k),v)]; print(k,len(idx))
for k in ['mindblown','__mb','MB3D']:
    for m in list(re.finditer(re.escape(k),v))[:12]:
        print('---',k,m.start(),':',v[max(0,m.start()-260):m.start()+420].replace('\n',' '))
