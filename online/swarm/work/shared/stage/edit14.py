p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:110]); s=s.replace(a,b)
# remove bot: a real 44 px box with a small cross, rows leave room for it
rep(""".st-kick{width:calc(34*var(--u));height:calc(34*var(--u));background:none;opacity:.6;font-size:calc(13*var(--u))}
.st-kick::after{content:"";position:absolute;inset:-6px}""",""".st-kick{width:max(44px,calc(40*var(--u)));height:max(44px,calc(40*var(--u)));margin:-8px -6px!important;background:none!important;box-shadow:none!important;border:0!important;clip-path:none!important;opacity:.6;font-size:max(12px,calc(13*var(--u)))}""")
rep(".st[data-form=short] .st-person{min-height:calc(42*var(--u));",".st[data-form=short] .st-person{min-height:max(38px,calc(42*var(--u)));")
# join
rep(".st-join::after{content:\"\";position:absolute;inset:-5px 0}",".st-join::after{content:\"\";position:absolute;inset:-7px 0}\n:is([data-skin=arcade],[data-skin=neon]) .st-join{min-height:44px;margin-block:-3px}")
# segments: the button itself is 44 px high
rep(".st-seg .st-choice{flex:1 1 0;justify-content:center;min-height:max(40px,calc(40*var(--u)));",".st-seg .st-choice{flex:1 1 0;justify-content:center;min-height:max(44px,calc(42*var(--u)));")
rep(".st-seg .st-choice::after{content:\"\";position:absolute;inset:-4px 0}\n","")
# swatches: 44 px each, measured without a gap that another swatch would take
rep(".st-swatches{display:flex;flex-wrap:wrap;gap:calc(8*var(--u))}",".st-swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(max(46px,calc(46*var(--u))),1fr));justify-items:center}")
rep(".st-swatch{width:max(36px,calc(36*var(--u)));height:max(36px,calc(36*var(--u)));border-radius:50%;",".st-swatch{width:max(36px,calc(36*var(--u)));height:max(36px,calc(36*var(--u)));margin:5px 0;border-radius:50%;")
rep(".st-swatch::after{content:\"\";position:absolute;inset:-4px}",".st-swatch::after{content:\"\";position:absolute;inset:-5px}")
rep("[data-skin=comic] .st-swatch{border:var(--ln2) solid var(--st-line)}","[data-skin=comic] .st-swatch{border:var(--ln2) solid var(--st-line)}[data-skin=comic] .st-swatch::after{inset:calc(-5px - var(--ln2))}")
# waiting for players: a compact card, stacked on phones
rep(".st-link-t{display:grid;gap:calc(3*var(--u))}",".st-link-t{display:grid;gap:calc(3*var(--u));min-width:0}\n.st-link-in>.st-btn{flex:none}\n.st[data-form=tall] .st-link[data-kind=waiting] .st-link-in{flex-wrap:wrap;gap:calc(12*var(--u));padding:calc(14*var(--u));width:min(100%,calc(340*var(--u)))}\n.st[data-form=tall] .st-link[data-kind=waiting] .st-link-t{flex:1}\n.st[data-form=tall] .st-link[data-kind=waiting] .st-btn{flex:1 0 100%}")
open(p,'w',encoding='utf8').write(s)
