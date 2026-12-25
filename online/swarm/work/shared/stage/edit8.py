p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:110]); s=s.replace(a,b)
rep(".st-brand{min-width:0;font-size:calc(28*var(--u));display:flex;align-items:center}",".st-lobby-h>:is(.st-btn,.st-chip,.st-icon){flex:none}\n.st-brand{min-width:0;flex:0 1 auto;font-size:calc(28*var(--u)*var(--fit,1));display:flex;align-items:center}")
rep(".st[data-form=tall] .st-brand{font-size:calc(23*var(--u))}",".st[data-form=tall] .st-brand{font-size:calc(25*var(--u)*var(--fit,1))}")
rep(".st[data-form=tall] .st-hero{grid-template-columns:minmax(0,.8fr) minmax(0,1fr);padding:calc(8*var(--u)) calc(50*var(--u));gap:calc(8*var(--u))}",".st[data-form=tall] .st-hero{grid-template-columns:minmax(0,.8fr) minmax(0,1fr);padding:calc(10*var(--u)) calc(16*var(--u)) calc(4*var(--u));gap:calc(16*var(--u))}\n.st[data-form=tall] :is(.st-prev,.st-next){display:none}\n.st[data-form=tall] .st-results-f .st-ghost{padding-inline:calc(16*var(--u))}\n.st[data-form=tall] .st-results-f .st-ghost .st-btn-t{display:none}\n.st[data-form=tall] .st-results-f .st-ghost .st-pic{font-size:calc(22*var(--u))}")
rep("[data-skin=arcade] .st-bg-skin i:nth-child(4){right:9%;top:13%;width:calc(112*var(--u));height:calc(112*var(--u));","[data-skin=arcade] .st-bg-skin i:nth-child(4){right:9%;top:max(13%,calc(var(--it) + 12*var(--u)));width:calc(var(--moon,112)*var(--u));height:calc(var(--moon,112)*var(--u));")
rep("[data-skin=arcade] .st-bg-skin i:nth-child(3){","[data-skin=arcade][data-form=tall]{--moon:64}[data-skin=arcade][data-form=tall] .st-bg-skin i:nth-child(4){top:calc(var(--it) + 12*var(--u))}\n[data-skin=arcade] .st-bg-skin i:nth-child(3){")
open(p,'w',encoding='utf8').write(s)
p='/home/games/online/shared/stage.js'
s=open(p,encoding='utf8').read()
rep("""      const room = n.clientWidth;
      const word = n.firstElementChild;
      if (!word || !room) continue;
      const need = Math.max(...[...word.querySelectorAll('.st-w')].map((w) => w.offsetWidth), 1) * 1.05;
""","""      const word = n.firstElementChild;
      const pad = getComputedStyle(n);
      const room = n.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
      if (!word || room <= 0) continue;
      // Titles may break between words, a 'line' may not.
      const need = n.dataset.fit === 'line' ? word.scrollWidth : Math.max(...[...word.querySelectorAll('.st-w')].map((w) => w.offsetWidth), 1) * 1.05;
""")
rep("""h('div', { class: 'st-brand' }, art.logo ? pic(art.logo) : h('span', { class: 'st-brand-t' }, options.title)),""","""h('div', { class: 'st-brand', 'data-fit': art.logo ? null : 'line' }, art.logo ? pic(art.logo) : h('span', { class: 'st-brand-t' }, options.title)),""")
rep("o.onLobby && btn('st-ghost', 'home', S.lobby, () => (play('tap'), o.onLobby())),","o.onLobby && btn('st-ghost', 'home', S.lobby, () => (play('tap'), o.onLobby()), { 'aria-label': S.lobby, title: S.lobby }),")
open(p,'w',encoding='utf8').write(s)
