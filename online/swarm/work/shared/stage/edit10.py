p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:110]); s=s.replace(a,b)
# short results: title over the podium, the side column uses the full height
rep(""".st[data-form=short] .st-results-b{grid-template:"p s" minmax(0,1fr)/minmax(0,1fr) minmax(0,1.1fr);gap:0 calc(16*var(--u))}""",
""".st[data-form=short] .st-results-in{grid-template:"h s" auto "p s" minmax(0,1fr) "f f" auto/minmax(0,1fr) minmax(0,1.1fr);gap:calc(5*var(--u)) calc(16*var(--u))}
.st[data-form=short] .st-results:not([data-table]):not([data-awards]) .st-results-in{grid-template:"h" auto "p" minmax(0,1fr) "f" auto/minmax(0,1fr)}
.st[data-form=short] .st-results-b{display:contents}
.st[data-form=short] .st-results-h{grid-area:h;width:100%}
.st[data-form=short] .st-podium{width:100%}
.st[data-form=short] .st-results-f{grid-area:f}""")
rep(".st[data-form=short] .st-results-in{gap:calc(5*var(--u));padding-top",".st[data-form=short] .st-results-in{padding-top")
# tall podium
rep(".st[data-form=tall] .st-step[data-place=\"1\"] .st-step-b{height:calc(116*var(--u))}",".st[data-form=tall] .st-step[data-place=\"1\"] .st-step-b{height:calc(122*var(--u))}")
rep(".st[data-form=tall] .st-step[data-place=\"2\"] .st-step-b{height:calc(82*var(--u))}",".st[data-form=tall] .st-step[data-place=\"2\"] .st-step-b{height:calc(95*var(--u))}")
rep(".st[data-form=tall] .st-step[data-place=\"3\"] .st-step-b{height:calc(62*var(--u))}",".st[data-form=tall] .st-step[data-place=\"3\"] .st-step-b{height:calc(76*var(--u))}")
# short title: facts under the logo, buttons beside both
rep(".st[data-form=short] .st-facts{grid-column:1/-1}",".st[data-form=short] .st-title-in{grid-template-areas:\"a b\" \"f b\"}\n.st[data-form=short] .st-title-head{grid-area:a;align-self:end}\n.st[data-form=short] .st-title-go{grid-area:b}\n.st[data-form=short] .st-facts{grid-area:f;align-self:start}\n.st[data-form=short] .st-title:not(:has(.st-facts)) .st-title-go{grid-row:1}")
# abilities: their labels count as part of the box
rep(".st-slot[data-at=bottom-right]{grid-area:br;align-self:end;justify-self:end;flex-flow:row wrap-reverse;justify-content:flex-end;align-items:flex-end;gap:calc(10*var(--u))}",".st-slot[data-at=bottom-right]{grid-area:br;align-self:end;justify-self:end;flex-flow:row wrap-reverse;justify-content:flex-end;align-items:flex-end;gap:calc(22*var(--u)) calc(10*var(--u));padding-top:calc(18*var(--u))}")
# comic burst follows the art size
rep("[data-skin=comic] .st-hero-art>i{width:calc(300*var(--u));height:calc(300*var(--u));","[data-skin=comic] .st-hero-art>i{width:calc(var(--a)*1.3);height:calc(var(--a)*1.3);")
# parchment paper and bullets
rep(".st[data-form=tall][data-skin=parchment] .st-title-head{padding:calc(40*var(--u)) calc(22*var(--u)) calc(34*var(--u))}",".st[data-form=tall][data-skin=parchment] .st-title-head{padding:calc(40*var(--u)) calc(30*var(--u)) calc(50*var(--u))}\n[data-skin=parchment] .st-facts li::before{background:#e2b65e}")
rep(".st[data-form=short][data-skin=parchment] .st-title-head{padding:calc(26*var(--u)) calc(30*var(--u))}",".st[data-form=short][data-skin=parchment] .st-title-head{padding:calc(24*var(--u)) calc(34*var(--u)) calc(34*var(--u))}")
# neon facts fit one line on phones
rep("[data-skin=neon] .st-facts li::before,","[data-form=tall][data-skin=neon] .st-facts{letter-spacing:.01em;column-gap:calc(12*var(--u));font-size:max(11px,calc(12*var(--u)))}\n[data-skin=neon] .st-facts li::before,")
# arcade moon belongs to the title only
rep("[data-skin=arcade][data-form=tall]{--moon:64}","[data-skin=arcade]:not([data-screen=title]) .st-bg-skin i:nth-child(4){display:none}\n[data-skin=arcade][data-form=short] .st-bg-skin i:nth-child(4){right:44%;top:calc(var(--it)*.4);--moon:58}\n[data-skin=arcade][data-form=tall]{--moon:64}")
open(p,'w',encoding='utf8').write(s)
