p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:110]); s=s.replace(a,b)
rep(".st-kick{width:max(44px,calc(40*var(--u)));",".st-roster .st-people{row-gap:max(6px,calc(8*var(--u)))}\n.st-person:has(.st-kick){min-height:max(39px,calc(46*var(--u)))!important}\n.st-kick{width:max(44px,calc(40*var(--u)));")
open(p,'w',encoding='utf8').write(s)
