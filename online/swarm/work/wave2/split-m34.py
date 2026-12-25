import re,sys,os
src=sys.argv[1]; out=sys.argv[2]
s=open(src,encoding='utf-8').read()
# split html by script/style tags at line level
pos=0; n=0
for m in re.finditer(r'<(script|style)([^>]*)>(.*?)</\1>', s, re.S):
    kind=m.group(1); attrs=m.group(2); body=m.group(3)
    line=s.count('\n',0,m.start(3))+1
    n+=1
    fn=f'{n:02d}-{kind}-L{line}.' + ('css' if kind=='style' else 'js')
    open(os.path.join(out,fn),'w',encoding='utf-8').write(body)
    print(fn, 'attrs=',attrs[:120], 'bytes=',len(body.encode()), 'lines=',body.count('\n')+1)
