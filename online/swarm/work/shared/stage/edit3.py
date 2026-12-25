p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:110])
    s=s.replace(a,b)

# layers never leak into each other
rep(".st-layer,.st-host{position:absolute;inset:0;pointer-events:none}",".st-layer,.st-host{position:absolute;inset:0;pointer-events:none}\n.st-layer{isolation:isolate}")

# HUD grid
a=s.index(".st-slot{position:absolute;display:flex")
b=s.index(".st-surface,.st-timer")
s=s[:a]+""".st-hud{inset:var(--it) var(--ir) var(--ib) var(--il);display:grid;gap:calc(8*var(--u)) calc(12*var(--u));padding:calc(10*var(--u)) calc(14*var(--u)) calc(14*var(--u));grid-template:"tl t tr" auto "l c r" minmax(0,1fr) "bl b br" auto/minmax(0,1fr) auto minmax(0,1fr)}
.st-slot{display:flex;flex-direction:column;gap:calc(8*var(--u));color:var(--st-hud-ink);min-width:0;max-width:100%}
.st-slot[data-at=top-left]{grid-area:tl;grid-row:1/3;align-items:flex-start}
.st-slot[data-at=top]{grid-area:t;align-items:center}
.st-slot[data-at=top-right]{grid-area:tr;grid-row:1/3;align-items:flex-end}
.st-slot[data-at=left]{grid-area:l;grid-row:1/-1;align-self:center;align-items:flex-start}
.st-slot[data-at=center]{grid-area:c;grid-row:1/-1;align-self:center;align-items:center}
.st-slot[data-at=right]{grid-area:r;grid-row:1/-1;align-self:center;align-items:flex-end}
.st-slot[data-at=bottom-left]{grid-area:bl;align-self:end;align-items:flex-start}
.st-slot[data-at=bottom]{grid-area:b;align-self:end;align-items:center;flex-direction:column-reverse}
.st-slot[data-at=bottom-right]{grid-area:br;align-self:end;justify-self:end;flex-flow:row wrap-reverse;justify-content:flex-end;align-items:flex-end;gap:calc(10*var(--u))}
.st[data-form=tall] .st-hud{padding-inline:calc(10*var(--u));grid-template:"t t" auto "tl tr" minmax(0,1fr) "b b" auto "bl br" auto/minmax(0,1fr) minmax(0,1fr)}
.st[data-form=tall] :is(.st-slot[data-at=top-left],.st-slot[data-at=top-right]){grid-row:2}
.st[data-form=tall] .st-slot[data-at=left]{grid-column:1;grid-row:1/-1}
.st[data-form=tall] .st-slot[data-at=center]{grid-column:1/-1;grid-row:1/-1}
.st[data-form=tall] .st-slot[data-at=right]{grid-column:2;grid-row:1/-1}
.st[data-form=tall] .st-slot[data-at=bottom-right]{grid-column:1/-1}
.st[data-form=tall][data-touch="1"] .st-hud{grid-template-rows:auto minmax(0,1fr) auto minmax(calc(186*var(--u)),auto)}
.st[data-form=short] .st-slot[data-at=right]{padding-inline-end:calc(150*var(--u))}
.st-slot>.st-map{order:-3}.st-slot>.st-tools{order:-2}.st-slot>.st-counter{order:-1}
.st-tools{display:flex;gap:calc(8*var(--u))}
.st-tools:empty{display:none}
"""+s[b:]
rep(".st-slot[data-at=top-left],.st-slot[data-at=left]{pointer-events:none}\n","")
a=s.index('.st[data-touch="1"] .st-slot[data-at=bottom]{bottom'); b=s.index(".st-banner{position:relative")
s=s[:a]+s[b:]
a=s.index(".st-board-b,.st-emote-b{position:absolute"); b=s.index(".st-emote-b .st-kbd{position:absolute")
s=s[:a]+""".st-board-b,.st-emote-b{background:var(--st-hud);color:var(--st-hud-ink);border-radius:50%}
.st[data-touch="0"] .st-board-b{display:none}
"""+s[b:]
rep(".st[data-form=tall] .st-feed-l{max-width:calc(190*var(--u))",".st[data-form=short] .st-feed-l{max-width:calc(210*var(--u))}\n.st[data-form=tall] .st-feed-l{max-width:100%")
rep(".st-toasts{position:absolute;top:calc(var(--it) + 58*var(--u));",".st-toasts{position:absolute;top:calc(max(var(--it),var(--under,0px)) + 10*var(--u));")
rep(".st[data-screen] .st-toasts{top:calc(var(--it) + 12*var(--u))}\n",".st[data-screen] .st-toasts{top:calc(var(--it) + 12*var(--u))}\n")

# lobby header labels
rep(".st-gap{flex:1}",".st-gap{flex:1}\n.st-long+.st-short{display:none}\n.st[data-form=tall] .st-long{display:none}.st[data-form=tall] .st-long+.st-short{display:inline}\n.st[data-form=tall] .st-chip-r{display:none}")

# roster cards without characters
rep(".st-person{display:flex;align-items:center;gap:calc(10*var(--u))",""".st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-people{grid-template-columns:repeat(auto-fill,minmax(calc(176*var(--u)),1fr));gap:calc(12*var(--u))}
.st-person{display:flex;align-items:center;gap:calc(10*var(--u))""")
rep("/* character select */",""".st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-person{flex-direction:column;justify-content:center;gap:calc(9*var(--u));min-height:calc(196*var(--u));padding:calc(14*var(--u)) calc(10*var(--u));text-align:center}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-person-t{flex:none;width:100%;font-size:calc(17*var(--u))}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-person .st-ava{width:calc(98*var(--u));height:calc(98*var(--u))}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-person>:is(.st-mark-ready,.st-kick){position:absolute;top:calc(9*var(--u));inset-inline-end:calc(9*var(--u))}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-person>.st-mark-host{position:absolute;top:calc(9*var(--u));inset-inline-start:calc(9*var(--u));font-size:calc(21*var(--u))}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-seats{flex-direction:column}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-seat{flex:1;font-size:calc(15*var(--u))}
.st[data-form=short] .st-lobby:not([data-picks]):not([data-teams]) .st-people{grid-template-columns:repeat(auto-fill,minmax(calc(128*var(--u)),1fr))!important;gap:calc(8*var(--u))!important}
.st[data-form=short] .st-lobby:not([data-picks]):not([data-teams]) .st-person{min-height:calc(116*var(--u))!important;gap:calc(4*var(--u))!important;padding:calc(6*var(--u))!important}
.st[data-form=short] .st-lobby:not([data-picks]):not([data-teams]) .st-person .st-ava{width:calc(56*var(--u))!important;height:calc(56*var(--u))!important}

/* character select */""")

# hero art follows its box
rep(".st-hero-art{position:relative;height:100%;min-height:calc(120*var(--u));display:grid;place-items:center;animation:st-hero .5s var(--st-spring) both}",
""".st-hero-art{position:relative;height:100%;min-height:calc(120*var(--u));display:grid;place-items:center;animation:st-hero .5s var(--st-spring) both}
.st-hero-art>*{--a:calc(150*var(--u))}
.st[data-form=wide] .st-hero-art,.st[data-form=short] .st-hero-art{container-type:size}
.st[data-form=wide] .st-hero-art>*{--a:min(96cqw,86cqh,calc(330*var(--u)))}
.st[data-form=short] .st-hero-art>*{--a:min(92cqw,90cqh)}""")
rep(".st-hero-art>i{position:absolute;width:calc(260*var(--u));height:calc(260*var(--u));max-width:100%;border-radius:50%",".st-hero-art>i{position:absolute;width:calc(var(--a)*1.16);height:calc(var(--a)*1.16);border-radius:50%")
rep("font-size:calc(120*var(--u));width:min(calc(210*var(--u)),100%);height:min(calc(230*var(--u)),92%);filter:drop-shadow","font-size:calc(var(--a)*.6);width:var(--a);height:var(--a);filter:drop-shadow")
rep(".st-hero-art>.st-pic-ico{width:min(calc(140*var(--u)),70%);color:var(--c)}",".st-hero-art>.st-pic-ico{width:calc(var(--a)*.66);color:var(--c)}")
rep(".st[data-form=tall] .st-hero-art>.st-pic{height:calc(140*var(--u));font-size:calc(76*var(--u))}\n","")
rep(".st[data-form=short] .st-hero-art>.st-pic{height:min(calc(140*var(--u)),92%);font-size:calc(72*var(--u))}\n","")
rep("[data-skin=arcade] .st-hero-art>i{border-radius:0;width:calc(250*var(--u));height:calc(250*var(--u));","[data-skin=arcade] .st-hero-art>i{border-radius:0;")
rep("[data-skin=soft] .st-hero-art>i{width:calc(250*var(--u));height:calc(250*var(--u));","[data-skin=soft] .st-hero-art>i{")
rep("[data-skin=neon] .st-hero-art>i{border-radius:0;width:calc(250*var(--u));height:calc(216*var(--u));","[data-skin=neon] .st-hero-art>i{border-radius:0;width:calc(var(--a)*1.2);height:calc(var(--a)*1.04);")

# more to scroll
rep("/* lobby */","""@property --fa{syntax:"<length>";inherits:false;initial-value:0px}
@property --fb{syntax:"<length>";inherits:false;initial-value:0px}
@keyframes st-more{0%{--fa:0px;--fb:44px}12%{--fa:26px}88%{--fb:44px}100%{--fa:26px;--fb:0px}}
@supports (animation-timeline:scroll()){.st-scroll,.st[data-form=tall] .st-lobby-b,.st[data-form=tall] .st-results-b{-webkit-mask:linear-gradient(transparent,#000 var(--fa),#000 calc(100% - var(--fb)),transparent);mask:linear-gradient(transparent,#000 var(--fa),#000 calc(100% - var(--fb)),transparent);animation:st-more 1s linear both!important;animation-timeline:scroll(self)!important}
.st[data-form=tall] .st-lobby-b .st-scroll{-webkit-mask:none;mask:none;animation:none!important}}

/* lobby */""")

# results
rep(".st-results-b{display:grid;grid-template:\"p a\" auto \"p t\" minmax(0,1fr)/minmax(0,1.08fr) minmax(0,1fr);gap:calc(12*var(--u)) calc(26*var(--u));min-height:0}",
""".st-results-b{display:grid;grid-template:"p s" minmax(0,1fr)/minmax(0,1.08fr) minmax(0,1fr);gap:calc(12*var(--u)) calc(26*var(--u));min-height:0}
.st-results-side{grid-area:s;display:grid;grid-template-rows:auto minmax(0,1fr);align-content:start;gap:calc(12*var(--u));min-height:0}
.st-results-side>:only-child{grid-row:1/-1}
.st-results-f .st-status{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.1em 1.4em}""")
rep(".st-awards{grid-area:a;display:grid;",".st-awards{display:grid;align-content:start;")
rep(".st-results-table{grid-area:t;",".st-results-table{")
a=s.index(".st-results:not([data-awards]) .st-results-b{grid-template"); b=s.index(".st-results-f{display:flex")
s=s[:a]+""".st-results:not([data-table]) .st-awards{grid-template-columns:minmax(0,1fr);align-self:center}
.st-results:not([data-table]):not([data-awards]) .st-results-b{grid-template:"p" minmax(0,1fr)/minmax(0,1fr)}
"""+s[b:]
rep(".st-award:last-child:nth-child(odd):not(.st-award-mvp),.st-award-mvp~.st-award:last-child:nth-child(even){grid-column:1/-1}",".st-awards:not(:has(.st-award-mvp))>.st-award:last-child:nth-child(odd),.st-award-mvp~.st-award:last-child:nth-child(even){grid-column:1/-1}")
rep(".st[data-form=short] .st-results-b{grid-template:\"p s\" minmax(0,1fr)/minmax(0,1fr) minmax(0,1.1fr);gap:0 calc(16*var(--u))}\n",".st[data-form=short] .st-results-b{grid-template:\"p s\" minmax(0,1fr)/minmax(0,1fr) minmax(0,1.1fr);gap:0 calc(16*var(--u))}\n.st[data-form=short] .st-results-side{display:block;overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:none;pointer-events:auto;touch-action:pan-y}\n.st[data-form=short] .st-results-side>*+*{margin-top:calc(8*var(--u))}\n")
rep(""".st[data-form=short] .st-results[data-table][data-awards] .st-awards{grid-area:s;overflow:hidden auto;align-self:start;max-height:100%;scrollbar-width:none;pointer-events:auto}
.st[data-form=short] .st-results[data-table][data-awards] .st-results-table{display:none}
.st[data-form=short] :is(.st-awards,.st-results-table){grid-area:s}
""","")
rep(".st[data-form=short] .st-step-b{padding-top:calc(4*var(--u))}",".st[data-form=short] .st-step-b{padding-top:calc(4*var(--u));grid-auto-flow:column;justify-content:center;align-items:center;gap:.5em}")
rep(".st-podium[data-team] .st-name{font-size:calc(15*var(--u))!important}",".st-podium[data-team] .st-name{font-size:calc(15*var(--u))!important}\n.st[data-form=tall] .st-podium[data-team] .st-step-p{width:calc(82*var(--u))}\n.st[data-form=tall] .st-podium[data-team] .st-step-who{gap:calc(8*var(--u)) calc(4*var(--u))}\n.st[data-form=tall] .st-podium[data-team] .st-step[data-place=\"1\"] .st-ava{width:calc(68*var(--u))!important;height:calc(68*var(--u))!important}")

# tables shrink to fit
rep(".st-table{display:grid;gap:calc(4*var(--u));font-variant-numeric:tabular-nums}",".st-table{--row:calc(42*var(--u));display:grid;gap:calc(4*var(--u));font-variant-numeric:tabular-nums}\n.st-board .st-table{--row:clamp(calc(23*var(--u)),calc((var(--h) - var(--it) - var(--ib) - 128*var(--u))/var(--rows) - 4*var(--u)),calc(42*var(--u)))}\n.st[data-form=short] .st-board .st-table{--row:clamp(calc(20*var(--u)),calc((var(--h) - var(--it) - var(--ib) - 62*var(--u))/var(--rows) - 4*var(--u)),calc(38*var(--u)))}\n.st[data-form=short] .st-board :is(.st-h,p){display:none}")
rep("min-height:calc(42*var(--u));padding:calc(3*var(--u)) calc(12*var(--u)) calc(3*var(--u)) calc(6*var(--u));border-radius:var(--st-r2);background:var(--st-panel2)}","min-height:var(--row);padding:0 calc(12*var(--u)) 0 calc(6*var(--u));border-radius:var(--st-r2);background:var(--st-panel2)}")
rep(".st-tr .st-ava{width:calc(32*var(--u));height:calc(32*var(--u))}",".st-tr .st-ava{width:calc(var(--row)*.78);height:calc(var(--row)*.78)}")
open(p,'w',encoding='utf8').write(s)

p='/home/games/online/shared/stage.js'
s=open(p,encoding='utf8').read()
rep("""  dot: '<circle cx="12" cy="12" r="6"/>',
""","""  warn: '<path fill-rule="evenodd" d="M10 3.4a2.3 2.3 0 0 1 4 0l8 14.1a2.3 2.3 0 0 1-2 3.4H4a2.3 2.3 0 0 1-2-3.4zM10.4 8.5l.5 5.4a1.1 1.1 0 0 0 2.2 0l.5-5.4a1.6 1.6 0 0 0-3.200 0zM12 16a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/>',
  info: '<path fill-rule="evenodd" d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6zm0 3.400a1.7 1.7 0 1 1 0 3.400 1.7 1.7 0 0 1 0-3.400zM10.500 11.800a1.500 1.500 0 0 1 3 0v5a1.500 1.500 0 0 1-3 0z"/>',
  key: '<path fill-rule="evenodd" d="M7.500 7a5.500 5.500 0 0 1 5.300 4H20a2 2 0 0 1 2 2v2.500a1.500 1.500 0 0 1-3 0V15h-1.500v1.500a1.500 1.500 0 0 1-3 0V15h-1.700A5.500 5.500 0 1 1 7.500 7zm0 3.300a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400z"/>',
  axe: fill('M9.500 5.500C12 2 17 1.500 20.500 3.500c-.5 1.200-.6 2.300 0 3.500.7 1.700 1 3.200.5 5-3.500.500-7-.5-9-3z') + stroke('M13 7.500 4 20.500', 3),
  tree: fill('M12 1.800c.5 0 .8.200 1.100.6l5 7c.5.7 0 1.600-.8 1.600h-.8l3.300 4.600c.5.7 0 1.700-.9 1.700H5.100c-.9 0-1.400-1-.9-1.700L7.500 11h-.8c-.8 0-1.300-.9-.8-1.600l5-7c.3-.4.6-.6 1.100-.6z') + fill('M10.300 18.500h3.400V21c0 .6-.4 1-1 1h-1.400c-.6 0-1-.4-1-1z', 0.7),
  tower: '<path fill-rule="evenodd" d="M4 3h3v2h3V3h4v2h3V3h3v6l-2 2v7.500l1.500 1.200c.8.6.4 1.800-.6 1.800H5.100c-1 0-1.400-1.200-.6-1.800L6 18.500V11L4 9zm8 9.500a2 2 0 0 0-2 2v4h4v-4a2 2 0 0 0-2-2z"/>',
  box: fill('M11.200 2.300a2 2 0 0 1 1.600 0l7.400 3.200L12 9.200 3.800 5.500z', 0.7) + fill('M2.800 7.200 11 11v10.500l-7-3.100a2 2 0 0 1-1.200-1.800zM21.200 7.200 13 11v10.500l7-3.100a2 2 0 0 0 1.200-1.800z'),
  potion: fill('M8.800 2h6.400c1.300 0 1.300 2.300 0 2.300v4.300l4.700 8.200C21.300 19.200 19.700 22 17 22H7c-2.700 0-4.300-2.800-2.900-5.200l4.700-8.200V4.300c-1.300 0-1.300-2.300 0-2.300z') + '<path d="M8.500 14h7l2 3.500c.4.800-.1 1.700-1 1.700h-9c-.9 0-1.400-.9-1-1.700z" fill="#fff" opacity=".45"/>',
  wave: stroke('M2 8.500c3.300-3.300 6.700 3.300 10 0s6.700 3.300 10 0M2 15.500c3.300-3.300 6.700 3.300 10 0s6.700 3.300 10 0', 2.8),
  skip: fill('M4 5.200c0-1.300 1.400-2 2.500-1.300l9.500 6.500V5.500a1.500 1.500 0 0 1 3 0v13a1.500 1.500 0 0 1-3 0v-4.900l-9.500 6.500c-1.100.7-2.500 0-2.500-1.300z'),
  pause: fill('M7.500 3.500a2 2 0 0 1 2 2v13a2 2 0 0 1-4 0v-13a2 2 0 0 1 2-2zM16.500 3.500a2 2 0 0 1 2 2v13a2 2 0 0 1-4 0v-13a2 2 0 0 1 2-2z'),
  egg: fill('M12 2.200c4 0 7.500 6.300 7.500 11.300a7.500 7.500 0 0 1-15 0c0-5 3.500-11.300 7.500-11.300z') + '<ellipse cx="9.300" cy="9.500" rx="1.700" ry="3" fill="#fff" opacity=".55" transform="rotate(20 9.300 9.500)"/>',
  fish: '<path fill-rule="evenodd" d="M2 12c2.500-4.500 6-6.500 9.500-6.500 3.300 0 5.800 1.800 7.500 4l2.300-2.300c.6-.6 1.500-.1 1.400.7L22 12l.7 4.100c.1.800-.8 1.300-1.400.7L19 14.500c-1.700 2.200-4.200 4-7.500 4C8 18.500 4.500 16.500 2 12zm5.700-2.700a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z"/>',
  bug: '<ellipse cx="12" cy="14" rx="5.300" ry="7"/><circle cx="12" cy="5.800" r="3"/>' + stroke('M7 11 3.500 9M17 11l3.500-2M6.700 14.500H2.800M17.300 14.500h3.900M7.500 18 4.500 20.500M16.500 18l3 2.500', 2),
  dot: '<circle cx="12" cy="12" r="6"/>',
""")
import re
s=re.sub(r'(\.[1-9])00(?=[^0-9])',r'\1',s); s=re.sub(r'(\.[0-9]*[1-9])0+(?=[^0-9])',r'\1',s)

rep("""  const s = String(value);
  if (Object.hasOwn(ICONS, s))""","""  let s = String(value);
  // A misspelled icon name must not end up as text on a button.
  if (/^[a-z][a-z-]{2,}$/.test(s) && !Object.hasOwn(ICONS, s)) {
    if (!missing.has(s)) console.warn('[stage] unknown icon "' + s + '", see ICONS');
    missing.add(s);
    s = 'dot';
  }
  if (Object.hasOwn(ICONS, s))""")
rep("const pictures = new WeakMap();\n","const pictures = new WeakMap();\nconst missing = new Set();\n")
rep("state.round > 0 && h('span', { class: 'st-chip' }, fmt(S.round, { n: state.round })),","state.round > 0 && h('span', { class: 'st-chip st-chip-r' }, fmt(S.round, { n: state.round })),")
rep("btn('st-invite st-small', 'plus', online ? S.invite : S.friends, openRoom),","btn('st-invite st-small', 'plus', online ? S.invite : [h('span', { class: 'st-long' }, S.friends), h('span', { class: 'st-short' }, S.invite)], openRoom),")

# results: side column
rep("""            (o.awards?.length || mvp) &&
              h(
                'ul',""","""            (o.awards?.length || mvp || rows.length > 0) &&
              h(
              'div',
              { class: 'st-results-side' },
              (o.awards?.length || mvp) && h(
                'ul',""")
rep("""            rows.length ? h('div', { class: 'st-scroll st-results-table' }, table(rows, o.columns)) : null,
          ),
""","""              rows.length ? h('div', { class: 'st-scroll st-results-table' }, table(rows, o.columns)) : null,
            ),
          ),
""")
rep("""'data-table': rows.length ? '' : null, 'data-awards': o.awards?.length ? '' : null }""","""'data-table': rows.length ? '' : null, 'data-awards': o.awards?.length || mvp ? '' : null }""")
rep("""      { class: 'st-table ' + cls, role: 'table' },""","""      { class: 'st-table ' + cls, role: 'table', style: { '--rows': Math.max(1, arr(rows).length) } },""")

# flash and vignette below the HUD, full screen
rep("const p = part('flash', layer, () => {","const p = part('flash', layers.world, () => {")
rep("const p = part('edge', layer, () => make('st-edge', null));","const p = part('edge', layers.world, () => make('st-edge', null));")

# buttons live beside the map
rep("""    /** Get or create a part.""","""    /** Small round buttons (scores, emotes) that share one row next to the minimap. */
    const tools = () => {
      const host = slot('top-right');
      return host.querySelector('.st-tools') || make('st-tools', host);
    };
    /** Get or create a part.""")
rep("""      slot,
    };
    return api;""","""      slot,
      tools,
    };
    return api;""")
rep("const b = make('st-icon st-board-b', layers.hud, 'button');","const b = make('st-icon st-board-b', null, 'button');")
rep("""        b.addEventListener('click', () => press(!held));
      }""","""        b.addEventListener('click', () => press(!held));
        keep.set('board', b);
        hud.tools().append(b);
      }""")
rep("        layers.hud.querySelector('.st-board-b')?.remove();\n","        keep.get('board')?.remove();\n        keep.delete('board');\n")
rep("      b = make('st-icon st-emote-b', layers.hud, 'button');","      b = make('st-icon st-emote-b', null, 'button');")
rep("      b.addEventListener('click', () => (wheel ? close() : show1()));\n","      b.addEventListener('click', () => (wheel ? close() : show1()));\n      keep.set('emote', b);\n      hud.tools().append(b);\n")
rep("      b?.remove();\n      window.removeEventListener('keydown', down, true);","      b?.remove();\n      keep.delete('emote');\n      window.removeEventListener('keydown', down, true);")
rep("  const hud = createHud();\n","  const keep = new Map(); // buttons that outlive hud.clear()\n  const hud = createHud();\n")
rep("        slots.clear();\n        api.__seen = null;","        slots.clear();\n        if (!dead) for (const b of keep.values()) tools().append(b);\n        api.__seen = null;")

# toasts below the top slot
rep("    const n = make('st-toast', toasts);\n","    if (!current) css1(box, '--under', hud.under() + 'px');\n    const n = make('st-toast', toasts);\n")
rep("      relayout() {\n","""      /** Lower edge of the clock and banner, so that toasts start below them. */
      under() {
        const top = slots.get('top');
        return top ? Math.round(top.getBoundingClientRect().bottom - box.getBoundingClientRect().top) : 0;
      },
      relayout() {
""")
open(p,'w',encoding='utf8').write(s)
