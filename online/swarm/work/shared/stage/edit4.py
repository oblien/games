p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:110])
    s=s.replace(a,b)
rep(".st[data-form=tall] .st-slot[data-at=right]{grid-column:2;grid-row:1/-1}",".st[data-form=tall] .st-slot[data-at=right]{grid-column:2;grid-row:2;align-self:end}")
rep(".st[data-form=short] .st-slot[data-at=right]{padding-inline-end:calc(150*var(--u))}",""".st[data-form=short] .st-slot[data-at=right]{padding-inline-end:calc(150*var(--u))}
.st[data-form=short] .st-slot[data-at=top-right]{flex-flow:row-reverse wrap;align-items:flex-start;align-content:flex-start}
.st[data-form=short] .st-slot[data-at=top-right]>.st-feed{flex:0 0 100%}""")
a=".st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-seats{flex-direction:column}"
rep(a,a+"""
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-people{min-height:100%;grid-auto-rows:minmax(calc(196*var(--u)),calc(260*var(--u)))}
.st[data-form=short] .st-lobby:not([data-picks]):not([data-teams]) .st-people{grid-auto-rows:minmax(calc(100*var(--u)),1fr)!important}""")
rep(".st-teams{display:grid;gap:calc(10*var(--u))}",""".st-empty{display:none;place-items:center;border-radius:var(--st-r2);border:max(1.5px,calc(2*var(--u))) dashed var(--st-line);opacity:.55}
.st-empty::before{content:"";width:calc(74*var(--u));height:calc(74*var(--u));border-radius:var(--st-ra);background:var(--st-panel2)}
.st[data-form=short] .st-empty::before{width:calc(44*var(--u));height:calc(44*var(--u))}
.st:not([data-form=tall]) .st-empty{display:grid}
.st-teams{display:grid;gap:calc(10*var(--u))}""")
open(p,'w',encoding='utf8').write(s)
p='/home/games/online/shared/stage.js'
s=open(p,encoding='utf8').read()
rep("""      : h('ul', { class: 'st-people' }, people.map(row), seatsRow);
""","""      : h(
          'ul',
          { class: 'st-people' },
          people.map(row),
          seatsRow,
          // Big cards show the open seats too.
          !picks && Array.from({ length: Math.max(0, Math.min(max, 8) - people.length - 1) }, (_, i) => h('li', { class: 'st-empty', key: 'empty' + i, 'aria-hidden': 'true' })),
        );
""")
open(p,'w',encoding='utf8').write(s)
