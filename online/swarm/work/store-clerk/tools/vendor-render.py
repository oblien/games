import re
v=open('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/store-clerk/vendor/mindblown/three-0.185.1-es2020/three.min.js',encoding='utf8').read()
for m in re.finditer(r'intersectsObject\(',v):
    s=v[max(0,m.start()-500):m.start()+650].replace('\n',' ')
    if 'frustumCulled' in s or 'castShadow' in s: print('@',m.start(),s,'\n')
i=v.find('this.render=function('); print('RENDER @',i, v[i:i+2600].replace('\n',' '))
