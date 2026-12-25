import re
p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:110]); s=s.replace(a,b)
rep("glass: { align: 'left', confetti: 'ribbon' }","glass: { align: 'left', confetti: 'ribbon', type: { make: 'sans', weight: 1.1 } }")
rep("make?: 'round'|'comic'|'nib'|'tech'|'pixel'","make?: 'sans'|'sport'|'round'|'comic'|'nib'|'tech'|'pixel'")
# title: buttons side by side
rep(".st[data-form=wide] .st-title[data-align=left] .st-title-go>.st-btn{width:auto}",".st[data-form=wide] .st-title:is([data-align=left],[data-align=bottom]) .st-title-go>.st-btn{width:auto}")
# arcade
rep("""/* 8-bit cabinet.""","""/* Stepped hills and a round moon, drawn once from a few numbers. */
const ridge = (w, h, step, height) => {
  let d = 'M0 ' + h;
  for (let x = 0; x < w; x += step) d += 'V' + Math.round((h * (1 - height(x / w))) / step) * step + 'H' + (x + step);
  return d + 'V' + h + 'z';
};
const wave = (x, ...parts) => parts.reduce((sum, [size, times, shift]) => sum + size * Math.sin((x * times + shift) * Math.PI * 2), 0);
const MOON = (() => {
  let d = '';
  for (let y = 0; y < 16; y++) {
    const half = Math.round(Math.sqrt(Math.max(0, 64 - (y - 7.5) ** 2)));
    d += 'M' + (8 - half) + ' ' + y + 'h' + half * 2 + 'v1h-' + half * 2 + 'z';
  }
  return svg(16, 16, '<g shape-rendering="crispEdges"><path fill="#ffe9a8" d="' + d + '"/><path fill="#e8c26a" d="M4 4h3v2H4zM9 8h4v3H9zM5 10h2v2H5zM10 3h2v2h-2z"/></g>');
})();

/* 8-bit cabinet.""")
a=s.index("[data-skin=arcade] .st-screen::after{"); b=s.index("[data-skin=arcade] .st-range::-webkit-slider-runnable-track")
s=s[:a]+"""[data-skin=arcade] .st-screen::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(transparent 0 2px,rgb(0 0 20/.11) 2px 4px)}
"""+s[b:]
a=s.index("[data-skin=arcade] .st-bg-skin{background"); b=s.index("[data-skin=arcade] .st-bg-skin i:nth-child(1)")
s=s[:a]+"""[data-skin=arcade] .st-bg-skin{background:linear-gradient(var(--st-bg) 0 30%,color-mix(in srgb,var(--st-bg) 62%,var(--st-bg2)) 0 48%,var(--st-bg2) 0 63%,color-mix(in srgb,var(--st-bg2) 72%,var(--st-accent2)) 0 75%,color-mix(in srgb,var(--st-bg2) 48%,var(--st-accent2)) 0)}
"""+s[b:]
a=s.index("[data-skin=arcade] .st-bg-skin i:nth-child(2){"); b=s.index("[data-skin=arcade] .st-bg-skin i:nth-child(3){")
s=s[:a]+"""[data-skin=arcade] .st-bg-skin i:nth-child(2){left:0;right:0;bottom:calc(20*var(--u));height:calc(240*var(--u));background:${svg(640, 160, '<g shape-rendering="crispEdges"><path fill="#1a0c44" d="' + ridge(640, 160, 8, (x) => 0.42 + wave(x, [0.16, 2, 0.1], [0.1, 5, 0.4], [0.05, 9, 0.2])) + '"/></g>')} 50% 100%/calc(960*var(--u)) 100% repeat-x,${svg(640, 160, '<g shape-rendering="crispEdges"><path fill="#33176e" d="' + ridge(640, 160, 8, (x) => 0.64 + wave(x, [0.2, 3, 0.55], [0.08, 7, 0.1], [0.04, 13, 0.3])) + '"/></g>')} 30% 100%/calc(1280*var(--u)) 100% repeat-x}
[data-skin=arcade] .st-bg-skin i:nth-child(4){right:9%;top:13%;width:calc(112*var(--u));height:calc(112*var(--u));background:${'${MOON}'} 0 0/100% 100%}
""".replace("${'${MOON}'}","${MOON}")+s[b:]
rep("--st-bg:#0b0a24;--st-bg2:#1b0f45;","--st-bg:#0a0926;--st-bg2:#1f1152;")
# neon
rep("[data-skin=neon] .st-tagline{text-transform:uppercase;letter-spacing:.2em;font-size:max(12px,calc(16*var(--u)))}","[data-skin=neon] .st-tagline{text-transform:uppercase;letter-spacing:.2em;font-size:max(12px,calc(17*var(--u)));font-weight:700;color:#fff;text-shadow:0 0 .5em #12022e,0 0 .9em #12022e,0 1px 2px #12022e}")
s=s.replace("calc(min(var(--w),var(--h))*.62)","calc(min(var(--w),var(--h))*.54)").replace("calc(min(var(--w),var(--h))*-.44) calc(min(var(--w),var(--h))*-.31) 0","calc(min(var(--w),var(--h))*-.36) calc(min(var(--w),var(--h))*-.27) 0")
# soft and parchment lettering
rep("[data-skin=soft] .st-btn{background:#fff;","[data-skin=soft] .st-btn{font-family:var(--st-display);background:#fff;")
rep("[data-skin=soft] :is(.st-tagline,.st-facts,.st-status){","[data-skin=soft] :is(.st-opt h3,.st-team-h,.st-award-t small){font-family:var(--st-display);font-weight:600;letter-spacing:.01em}\n[data-skin=soft] :is(.st-tagline,.st-facts,.st-status){")
rep("[data-skin=comic] .st-seat{border-color","[data-skin=comic] .st-opt h3{font-family:var(--st-display);text-transform:uppercase;font-size:max(14px,calc(16*var(--u)));color:var(--st-ink)}\n[data-skin=comic] .st-seat{border-color")
rep(".st-hero-t .st-h{font-size:calc(36*var(--u)*var(--st-dk))}",".st-hero-t .st-h{font-size:calc(34*var(--u)*var(--st-dk));text-wrap:balance}")
open(p,'w',encoding='utf8').write(s)
