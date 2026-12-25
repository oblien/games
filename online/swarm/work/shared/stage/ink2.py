# CSS part of the readable-text change, applied to next/stage-css.js
p='/tmp/claude-0/s/473610495019/scratchpad/work/shared/stage/next/stage-css.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:140])
    s=s.replace(a,b)
def cut(a,b): # inside one skin or part only: a is unique together with its line start
    rep(a,b)

# ---- helpers
rep("/* ------------------------------------------------------------ structure */","""/* A tone used as ink on a plate. Skins with light plates deepen it (--st-mix, --st-deep), dark ones leave it alone. */
const deep = (color) => 'color-mix(in srgb,' + color + ' var(--st-mix,100%),var(--st-deep,#000))';
/* A fine edge in the opposite shade of the text, so that small figures stay crisp on any player colour. */
const EDGE = '0 1px 1px rgb(from var(--k,#fff) calc(255 - r) calc(255 - g) calc(255 - b)/.35)';

/* ------------------------------------------------------------ structure */""")

# ---- base
rep(".st-person[data-ready] .st-mark-ready{background:var(--st-good);color:#fff;",".st-person[data-ready] .st-mark-ready{background:var(--st-good);color:var(--st-on-good,#fff);")
rep(".st-mark-ready{border-radius:50%;opacity:.5}",".st-mark-ready{border-radius:50%;opacity:.75}")
rep(".st-mark-host{color:var(--st-gold,#ffc531);",".st-mark-host{color:${deep('var(--st-gold,#ffc531)')};")
rep("border-radius:99px;background:var(--c);color:#fff;font-size:.82em}","border-radius:99px;background:var(--c);color:var(--k,#fff);font-size:.82em}")
rep(".st-hero-art>.st-pic-ico{width:calc(var(--a)*.66);color:var(--c)}",".st-hero-art>.st-pic-ico{width:calc(var(--a)*.66);color:${deep('var(--c)')}}")
rep(".st-thumb>.st-pic-ico{width:calc(32*var(--u));color:var(--c)}",".st-thumb>.st-pic-ico{width:calc(32*var(--u));color:${deep('var(--c)')}}")
rep(".st-choice-on{color:var(--st-accent);",".st-choice-on{color:${deep('var(--st-accent)')};")
rep("border-radius:50%;background:var(--c);display:grid;place-items:center;color:#fff;position:relative;transition:transform .2s","border-radius:50%;background:var(--c);display:grid;place-items:center;color:var(--k,#fff);position:relative;transition:transform .2s")
rep(".st-toast>.st-pic{color:var(--c,var(--st-accent))}",".st-toast>.st-pic{color:${deep('var(--c,var(--st-accent))')}}")
rep(".st-how-art>.st-pic{position:relative;font-size:calc(74*var(--u));color:var(--st-accent)}",".st-how-art>.st-pic{position:relative;font-size:calc(74*var(--u));color:${deep('var(--st-accent)')}}")
rep("animation:st-crown .7s 1.15s var(--st-spring) both;z-index:1;filter:drop-shadow(0 2px 3px rgb(0 0 0/.4))}","animation:st-crown .7s 1.15s var(--st-spring) both;z-index:1;filter:drop-shadow(0 0 1px rgb(0 0 0/.85)) drop-shadow(0 2px 3px rgb(0 0 0/.4))}")
rep("background:color-mix(in srgb,var(--c) 78%,#000);color:#fff;transform-origin:50% 100%","background:var(--c);color:var(--k,#fff);transform-origin:50% 100%")
rep(".st-step-b small{font-size:max(13px,calc(17*var(--u)));font-weight:800;opacity:.92;",".st-step-b small{font-size:max(13px,calc(17*var(--u)));font-weight:800;text-shadow:${EDGE};")
rep("line-height:1;opacity:.92}\n.st-step-b small","line-height:1}\n.st-step-b small")
rep("border-radius:50%;background:var(--c);color:#fff;font-size:calc(21*var(--u))}","border-radius:50%;background:var(--c);color:var(--k,#fff);font-size:calc(21*var(--u))}")
rep(".st-results-h p{font-size:max(14px,calc(18*var(--u)));font-weight:650;color:var(--st-dim)}",".st-results-h p{font-size:max(14px,calc(18*var(--u)));font-weight:650;color:var(--st-dim);text-shadow:0 1px 3px var(--st-halo,rgb(4 6 24/.7))}")
# announcements get a soft pool of shade behind them, so that they read on any scene
rep(".st-announce-s{font-size:max(14px,calc(19*var(--u)));font-weight:700}",".st-announce-s{font-size:max(14px,calc(19*var(--u)));font-weight:700}\n.st-announce::before{content:\"\";position:absolute;z-index:-1;inset:-46% 50% -46% 50%;margin-inline:max(calc(-420*var(--u)),calc(var(--w)*-.5));background:radial-gradient(closest-side,var(--st-halo,rgb(4 6 24/.7)),transparent);opacity:.8;animation:st-fade .2s both}")

# ---- HUD
rep(".st-side{background:var(--c);color:var(--k,#fff)}",".st-side{background:var(--c);color:var(--k,#fff)}\n.st-side-n,.st-side-v{text-shadow:${EDGE}}")
rep(".st-gauge-i{color:var(--c);",".st-gauge-i{color:${deep('var(--c)')};")
rep("color:#fff;text-shadow:0 1px 2px rgb(0 0 0/.65)}","color:#fff;text-shadow:0 0 2px var(--st-edge,rgb(0 0 0/.8)),0 1px 2px var(--st-edge,rgb(0 0 0/.8))}")
rep("font-size:calc(22*var(--u));filter:drop-shadow(0 2px 2px rgb(0 0 0/.45))}","font-size:calc(22*var(--u));filter:drop-shadow(0 0 1px rgb(0 0 0/.9)) drop-shadow(0 2px 2px rgb(0 0 0/.45))}")
rep(".st-counter-i{color:var(--c,var(--st-accent));",".st-counter-i{color:${deep('var(--c,var(--st-accent))')};")
rep(".st-ab-i{display:grid;font-size:calc(25*var(--u));color:var(--c,var(--st-hud-ink));",".st-ab-i{display:grid;font-size:calc(25*var(--u));color:${deep('var(--c,var(--st-hud-ink))')};")
rep(".st-prog-i{color:var(--c);",".st-prog-i{color:${deep('var(--c)')};")
rep(".st-feed-l>.st-pic{overflow:visible;color:var(--c,var(--st-hud-ink));",".st-feed-l>.st-pic{overflow:visible;color:${deep('var(--c,var(--st-hud-ink))')};")
rep(".st-banner>.st-pic{color:var(--c);",".st-banner>.st-pic{color:${deep('var(--c)')};")
rep(".st-tag-n{font-size:max(12px,calc(13*var(--u)));font-weight:800;color:var(--c);",".st-tag-n{font-size:max(12px,calc(13*var(--u)));font-weight:800;color:color-mix(in srgb,var(--c) 72%,#fff);")
rep("background:var(--c,#fff);color:#17142a;font-weight:700;text-align:center","background:var(--c,#fff);color:var(--k,#17142a);font-weight:700;text-align:center")

# ---- glass
rep("[data-skin=glass] .st-primary{background:linear-gradient(180deg,#fff,color-mix(in srgb,var(--st-accent) 72%,#fff));","[data-skin=glass] .st-primary{color:color-mix(in srgb,var(--st-accent) 18%,#04101c);background:linear-gradient(180deg,#fff,color-mix(in srgb,var(--st-accent) 72%,#fff));")
rep("[data-skin=glass] .st-gauge-b,[data-skin=glass] .st-prog-b{border-radius:99px}","[data-skin=glass] :is(.st-board-b,.st-emote-b){background:var(--st-hud)}\n[data-skin=glass] .st-gauge-b,[data-skin=glass] .st-prog-b{border-radius:99px}")
rep("[data-skin=glass] .st-step-b{background:linear-gradient(color-mix(in srgb,var(--c) 70%,transparent),color-mix(in srgb,var(--c) 16%,transparent));","[data-skin=glass] .st-step-b{color:#fff;text-shadow:0 1px 4px rgb(4 6 30/.6);background:linear-gradient(color-mix(in srgb,color-mix(in srgb,var(--c) 78%,#0a1036) 82%,transparent),color-mix(in srgb,var(--c) 18%,rgb(10 16 54/.3)));")
rep("[data-skin=glass] .st-step-b{color:#fff;","[data-skin=glass] .st-step-b small{text-shadow:inherit}\n[data-skin=glass] .st-step-b{color:#fff;")
rep("[data-skin=glass] .st-announce .st-word{color:#fff;text-shadow:0 0 calc(40*var(--u)) var(--c),0 2px 14px rgb(4 6 30/.6)}","[data-skin=glass] .st-announce .st-word{color:#fff;text-shadow:0 1px 3px rgb(4 6 30/.6),0 0 calc(40*var(--u)) var(--c),0 2px 14px rgb(4 6 30/.6)}")

# ---- comic: icons get an ink outline instead of a deeper tone
RIM="--st-rim:drop-shadow(1.2px 0 0 var(--st-line)) drop-shadow(-1.2px 0 0 var(--st-line)) drop-shadow(0 1.2px 0 var(--st-line)) drop-shadow(0 -1.2px 0 var(--st-line));--st-halo:transparent;"
rep("--st-track:#d9d4e4;--st-focus:#ff3d5a;--st-gold:#f5a800;","--st-track:#d9d4e4;--st-focus:#ff3d5a;--st-gold:#ffc21a;"+RIM)
rep("[data-skin=comic] .st-btn.st-invite{background:var(--st-accent2);color:#fff}","[data-skin=comic] .st-btn.st-invite{background:var(--st-accent2);color:var(--st-on2,#fff)}")
rep("padding:.12em .4em .1em;background:var(--st-accent2);color:#fff;transform:rotate(-2deg)","padding:.12em .4em .1em;background:var(--st-accent2);color:var(--st-on2,#fff);transform:rotate(-2deg)")
rep("var(--c) 30%);color:#fff}\n[data-skin=comic] .st-step-b b{-webkit-text-stroke","var(--c) 30%)}\n[data-skin=comic] .st-step-b b{color:#fff;-webkit-text-stroke")
rep("[data-skin=comic] .st-side{color:#fff;-webkit-text-stroke:0}","[data-skin=comic] :is(.st-gauge-i,.st-counter-i,.st-prog-i,.st-mark-host,.st-pips,.st-how-art>.st-pic-ico,.st-tip>.st-pic,:is(.st-banner,.st-toast)>.st-pic-ico){filter:var(--st-rim)}\n[data-skin=comic] .st-gauge-l{-webkit-text-stroke:.24em var(--st-line);paint-order:stroke fill;text-shadow:none}")
rep("[data-skin=comic] .st-side-v{-webkit-text-stroke:.16em var(--st-line);paint-order:stroke fill;color:#fff}","[data-skin=comic] .st-side-v{-webkit-text-stroke:.16em var(--st-line);paint-order:stroke fill;color:#fff;text-shadow:none}")

# ---- parchment
rep("--st-track:rgb(90 55 20/.24);--st-focus:#c99632;--st-gold:#c98f1d;","--st-track:rgb(90 55 20/.24);--st-focus:#c99632;--st-gold:#e0a429;--st-mix:58%;--st-deep:#200;--st-edge:rgb(40 18 0/.85);")
rep("color:var(--st-on);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--st-accent) 45%,#000)","color:var(--st-on);text-shadow:none;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--st-accent) 45%,#000)")
rep("[data-skin=parchment] .st-choices .st-choice[aria-checked=true]{background:rgb(165 48 31/.11);","[data-skin=parchment] .st-choices .st-choice[aria-checked=true]{background:color-mix(in srgb,var(--st-accent) 13%,transparent);")
rep("[data-skin=parchment] .st-step-b{background:linear-gradient(90deg,rgb(0 0 0/.25),transparent 12% 88%,rgb(0 0 0/.25)),linear-gradient(color-mix(in srgb,var(--c) 62%,#6b4320),color-mix(in srgb,var(--c) 38%,#2f1a08));color:#fbe7b8;","[data-skin=parchment] .st-step-b small{text-shadow:0 1px 2px rgb(30 12 0/.7)}\n[data-skin=parchment] .st-step-b{background:linear-gradient(90deg,rgb(0 0 0/.25),transparent 12% 88%,rgb(0 0 0/.25)),linear-gradient(color-mix(in srgb,var(--c) 48%,#5a3515),color-mix(in srgb,var(--c) 30%,#2f1a08));color:#fdf0cf;")
rep("0 calc(3*var(--u)) calc(8*var(--u)) rgb(20 9 0/.45);color:#fff6dc}","0 calc(3*var(--u)) calc(8*var(--u)) rgb(20 9 0/.45)}")
rep("[data-skin=parchment] .st-ab{--c:#fbe7b8;","[data-skin=parchment] .st-ab{--c:#fbe7b8;--st-mix:100%;")
rep("[data-skin=parchment] .st-bubble-in{background:var(--c,#f8ebcb);color:#3b2412;","[data-skin=parchment] .st-bubble-in{background:var(--c,#f8ebcb);color:var(--k,#3b2412);")
rep("[data-skin=parchment] :is(.st-loading-l,.st-tip){color:#f7e4b6}","[data-skin=parchment] :is(.st-loading-l,.st-tip){color:#f7e4b6}\n[data-skin=parchment] .st-tip .st-pic{color:#e2b65e}")

# ---- arcade
rep("[data-skin=arcade] .st-btn.st-invite{background:var(--st-accent2);","[data-skin=arcade] .st-btn.st-invite{background:var(--st-accent2);color:var(--st-on2,#fff);")
rep("[data-skin=arcade] .st-step-b b{font-size:calc(34*var(--u));color:#fff}","[data-skin=arcade] .st-step-b b{font-size:calc(34*var(--u))}\n[data-skin=arcade] .st-results-h p{color:#fff;text-shadow:var(--p2) var(--p2) 0 #0b0a24}")
rep("repeating-linear-gradient(rgb(0 0 0/.16) 0 var(--p2),transparent 0 calc(5*var(--px))),color-mix(in srgb,var(--c) 82%,#000);","repeating-linear-gradient(rgb(0 0 0/.16) 0 var(--p2),transparent 0 calc(5*var(--px))),var(--c);")

# ---- soft
rep("--st-accent:#ff5f9e;--st-accent2:#7a6bff;--st-on:#fff;","--st-accent:#fb4f92;--st-accent2:#7a6bff;--st-on:#fff;")
rep("--st-ink:#45346e;--st-dim:#8577a9;","--st-ink:#45346e;--st-dim:#71629a;")
rep("--st-focus:#7a6bff;--st-gold:#ffb21e;","--st-focus:#7a6bff;--st-gold:#ffb21e;--st-mix:64%;--st-deep:#2a1850;--st-edge:rgb(50 24 100/.85);--st-halo:rgb(255 255 255/.75);")
rep("[data-skin=soft] .st-btn.st-primary{background:linear-gradient(color-mix(in srgb,var(--st-accent) 76%,#fff),var(--st-accent));","[data-skin=soft] .st-btn.st-primary{background:linear-gradient(color-mix(in srgb,var(--st-accent) 88%,#fff),var(--st-accent));")
rep("[data-skin=soft] .st-btn.st-isready{background:linear-gradient(#6fe6b2,#35c98a);color:#fff;","[data-skin=soft] .st-btn.st-isready{background:linear-gradient(#7eecbb,#3fd394);color:var(--st-on-good,#34245c);")
rep("[data-skin=soft] .st-btn.st-invite{background:linear-gradient(#9d92ff,var(--st-accent2));color:#fff;","[data-skin=soft] .st-btn.st-invite{background:linear-gradient(color-mix(in srgb,var(--st-accent2) 86%,#fff),var(--st-accent2));color:var(--st-on2,#fff);")
rep("[data-skin=soft] .st-seg .st-choice[aria-checked=true]{background:linear-gradient(color-mix(in srgb,var(--st-accent) 78%,#fff),var(--st-accent));","[data-skin=soft] .st-seg .st-choice[aria-checked=true]{background:linear-gradient(color-mix(in srgb,var(--st-accent) 88%,#fff),var(--st-accent));")
rep("box-shadow:inset 0 calc(6*var(--u)) 0 rgb(255 255 255/.5);color:#fff}\n[data-skin=soft] .st-step-b :is(b,small){text-shadow:0 2px 0 rgb(80 50 140/.28);opacity:1}","box-shadow:inset 0 calc(6*var(--u)) 0 rgb(255 255 255/.5);color:color-mix(in srgb,var(--c) 26%,#2a1850)}\n[data-skin=soft] .st-step-b :is(b,small){text-shadow:0 1px 0 rgb(255 255 255/.45)}")
rep("[data-skin=soft] .st-gauge-l{text-shadow:0 1px 2px rgb(60 30 110/.7)}\n","")
rep("border-radius:calc(22*var(--u));color:#45346e}","border-radius:calc(22*var(--u));color:var(--k,#45346e)}")
rep("[data-skin=soft] .st-meter{","[data-skin=soft] .st-tip .st-pic{color:${deep('var(--st-accent)')}}\n[data-skin=soft] .st-meter{")

# ---- neon
rep("background:linear-gradient(90deg,color-mix(in srgb,var(--c) 55%,#0a0520),var(--c));color:#fff}","background:linear-gradient(90deg,color-mix(in srgb,var(--c) 76%,#0a0520),var(--c))}")
rep("background:linear-gradient(90deg,var(--c),color-mix(in srgb,var(--c) 55%,#0a0520))}","background:linear-gradient(90deg,var(--c),color-mix(in srgb,var(--c) 76%,#0a0520))}")
rep("[data-skin=neon] .st-ab-n{border-radius:0;background:var(--st-accent2);color:#fff}","[data-skin=neon] .st-ab-n{border-radius:0;background:var(--st-accent2);color:var(--st-on2,#fff)}")
rep("[data-skin=neon] .st-step-b{border-radius:0;","[data-skin=neon] .st-results-h p{color:var(--st-ink)}\n[data-skin=neon] .st-step-b small{text-shadow:0 1px 3px rgb(4 2 20/.8)}\n[data-skin=neon] .st-step-b{color:#fff;border-radius:0;")

# ---- facts
rep("glass: { align: 'left',","glass: { dark: '#0b1626', align: 'left',")
rep("comic: { align: 'center',","comic: { dark: '#17131f', align: 'center',")
rep("parchment: { align: 'center',","parchment: { light: '#fff6dc', dark: '#2a1608', align: 'center',")
rep("arcade: { align: 'center',","arcade: { dark: '#14102b', align: 'center',")
rep("soft: { align: 'center',","soft: { dark: '#34245c', align: 'center',")
rep("neon: { align: 'bottom',","neon: { dark: '#04121c', align: 'bottom',")
rep("/** Per-skin facts that are not CSS. `type` is the generated typeface, `align` the title layout, `confetti` the piece shape. */","/** Per-skin facts that are not CSS. `type` is the generated typeface, `align` the title layout, `confetti` the piece shape, `dark` and `light` the two inks for text on player colours. */")
open(p,'w',encoding='utf8').write(s)
print('ok',len(s))
