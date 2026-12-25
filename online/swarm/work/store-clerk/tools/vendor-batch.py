import re
v=open('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/store-clerk/vendor/mindblown/three-0.185.1-es2020/three.min.js',encoding='utf8').read()
print('autoBatch occurrences',[m.start() for m in re.finditer('autoBatch',v)])
seen=[]
for k,a,b in [('autoBatch=',300,700),('isDrawn(',200,500),('mbTopLevel',250,350),('noBatch',200,400),('__mbNo',200,300),('autoBatch.update',400,700),('autoBatch.begin',300,500),('eligible(',100,900),('mbShadow',200,300),('staticFrames',200,400),('stillFrames',200,400)]:
    for m in list(re.finditer(re.escape(k),v))[:3]:
        if any(abs(m.start()-s)<500 for s in seen): continue
        seen.append(m.start()); print('\n##',k,'@',m.start(),':',v[max(0,m.start()-a):m.start()+b].replace('\n',' '))
