import re,sys
src,out=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
total=0
def rep(m):
    global total
    b=m.group(2)
    if len(b)>220:
        total+=len(b)
        return m.group(1)+b[:40]+f'...<{len(b)}b>...'+m.group(3)
    return m.group(0)
s2=re.sub(r'(["\'`])((?:data:[a-z/0-9.+;=-]+,)?[A-Za-z0-9+/=]{221,})(["\'`])',rep,s)
open(out,'w',encoding='utf-8').write(s2)
print('raw',len(s),'short',len(s2),'removed',total,'lines',s2.count('\n'))
