p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:110]); s=s.replace(a,b)
rep("[data-skin=parchment] .st-ab{background:radial-gradient(circle at 40% 28%,#8d6234,#4a2f15 75%);color:#fbe7b8;","[data-skin=parchment] .st-ab{--c:#fbe7b8;background:radial-gradient(circle at 40% 28%,#8d6234,#4a2f15 75%);color:#fbe7b8;")
open(p,'w',encoding='utf8').write(s)
