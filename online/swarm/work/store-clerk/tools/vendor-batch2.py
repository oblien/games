import re
v=open('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/store-clerk/vendor/mindblown/three-0.185.1-es2020/three.min.js',encoding='utf8').read()
m=re.search(r'\bR_=(\d+)',v); print('R_ =',m.group(1) if m else re.findall(r'R_=[^,;]{1,20}',v)[:3])
i=v.find('refile(){for(let e of this.all)'); a=v.rfind('class',0,i)
print('class starts @',a); print(v[a:a+4200].replace('\n',' '))
