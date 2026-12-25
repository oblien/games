p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:110]); s=s.replace(a,b)
rep(".st-slot[data-at=right]{grid-area:r;grid-row:1/-1;align-self:center;align-items:flex-end}",".st-slot[data-at=right]{grid-area:r;grid-row:2;align-self:end;align-items:flex-end}")
rep(".st[data-form=tall] .st-slot[data-at=right]{grid-column:2;grid-row:2;align-self:end}",".st[data-form=tall] .st-slot[data-at=right]{grid-column:2}")
rep("color:color-mix(in srgb,var(--st-bad) calc(var(--heat)*100%),var(--st-accent));font-family:var(--st-display);filter","color:color-mix(in oklch,var(--st-bad) calc(var(--heat)*100%),var(--st-accent));font-family:var(--st-display);filter")
rep("[data-skin=comic] .st-rank-r[data-me],[data-skin=comic] .st-feed-l[data-me]{background:var(--st-accent)}","[data-skin=comic] .st-rank-r[data-me]{background:var(--st-accent)}\n[data-skin=comic] .st-feed-l[data-me]{box-shadow:inset 0 0 0 calc(3*var(--u)) var(--st-accent),calc(2.5*var(--u)) calc(3*var(--u)) 0 rgb(23 19 31/.85)}")
a=s.index("[data-skin=neon] .st-ab{border-radius:0;clip-path"); b=s.index("[data-skin=neon] :is(.st-board-b,.st-emote-b)")
s=s[:a]+"""[data-skin=neon] .st-ab{border-radius:0;background:none;--c:var(--st-accent);--oct:polygon(28% 0,72% 0,100% 28%,100% 72%,72% 100%,28% 100%,0 72%,0 28%)}
[data-skin=neon] .st-ab::before,[data-skin=neon] .st-ab::after{content:"";position:absolute;inset:0;clip-path:var(--oct);background:linear-gradient(160deg,var(--st-accent),var(--st-accent2));z-index:-2}
[data-skin=neon] .st-ab{isolation:isolate}
[data-skin=neon] .st-ab::after{inset:max(2px,calc(2*var(--u)));background:radial-gradient(circle,#24105e,#0c0528);z-index:-1}
[data-skin=neon] .st-ab-c{clip-path:var(--oct)}
[data-skin=neon] .st-ab-l{text-transform:uppercase;letter-spacing:.05em}
[data-skin=neon] .st-ab-k{border-radius:0;background:#0c0528;color:var(--st-accent);box-shadow:inset 0 0 0 1px var(--st-accent)}
[data-skin=neon] .st-ab-n{border-radius:0;background:var(--st-accent2);color:#fff}
[data-skin=neon] .st-ab[data-active]{box-shadow:none}
[data-skin=neon] .st-ab[data-active]::after{background:radial-gradient(circle,color-mix(in srgb,var(--st-accent) 70%,#0c0528),#24105e)}
"""+s[b:]
rep("[data-skin=neon] :is(.st-board-b,.st-emote-b){border-radius:0}","[data-skin=neon] :is(.st-board-b,.st-emote-b){border-radius:0;clip-path:none;box-shadow:inset 0 0 0 1px var(--st-accent)}\n[data-skin=arcade] :is(.st-board-b,.st-emote-b){clip-path:none}")
rep("[data-skin=neon] .st-ab .st-kbd{box-shadow:none}\n","")
open(p,'w',encoding='utf8').write(s)
