/**
 * stage-css.js - everything about how the stage looks: the CSS string, the skins and the typefaces.
 * No side effects on import. stage.js inserts the CSS once per document and removes it with the last stage.
 */

const uri = (svg) => 'url("data:image/svg+xml,' + encodeURIComponent(svg).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%22/g, "'") + '")';
const svg = (w, h, body, extra = '') => uri('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"' + extra + '>' + body + '</svg>');

const SPRING = 'linear(0,.009,.035 2.1%,.141,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.077,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1.004 83.8%,1)';
const SOFT_SPRING = 'linear(0,.006,.025 2.8%,.101 6.1%,.539 18.9%,.721 25.3%,.849 31.5%,.937 38.1%,.968 41.8%,.991 45.7%,1.006 50.1%,1.015 55%,1.017 63.9%,1.001)';

/* A tone used as ink on a plate. Skins with light plates deepen it (--st-mix, --st-deep), dark ones leave it alone. */
const deep = (color) => 'color-mix(in srgb,' + color + ' var(--st-mix,100%),var(--st-deep,#000))';
/* A fine edge in the opposite shade of the text, so that small figures stay crisp on any player colour. */
const EDGE = '0 1px 1px rgb(from var(--k,#fff) calc(255 - r) calc(255 - g) calc(255 - b)/.35)';

/* ------------------------------------------------------------ structure */

const base = `
.st{
--it:env(safe-area-inset-top,0px);--ir:env(safe-area-inset-right,0px);--ib:env(safe-area-inset-bottom,0px);--il:env(safe-area-inset-left,0px);
--u:1px;--w:100vw;--h:100vh;
--st-accent:#7cf5d2;--st-accent2:#6ea8ff;--st-on:#08131f;
--st-bg:#0b1230;--st-bg2:#26124a;
--st-panel:rgb(255 255 255/.1);--st-panel2:rgb(255 255 255/.08);--st-hud:rgb(9 14 34/.66);--st-hud-ink:#fff;
--st-ink:#fff;--st-dim:rgb(255 255 255/.72);--st-line:rgb(255 255 255/.18);
--st-good:#3ddc84;--st-bad:#ff4d5e;--st-warn:#ffb02e;--st-info:#4db5ff;
--st-r:calc(22*var(--u));--st-r2:calc(14*var(--u));--st-rb:calc(16*var(--u));--st-ra:50%;
--st-body:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Helvetica Neue",Arial,sans-serif;
--st-display:var(--st-body);--st-dw:800;--st-ds:-.02em;--st-dt:none;--st-dl:1.02;--st-dk:1;
--st-ease:cubic-bezier(.2,.8,.2,1);--st-spring:${SOFT_SPRING};--st-t:.42s;--st-in:st-rise;
position:absolute;inset:0;overflow:hidden;contain:strict;isolation:isolate;pointer-events:none;
font:600 max(13px,calc(15*var(--u)))/1.35 var(--st-body);color:var(--st-ink);text-align:start;letter-spacing:0;word-spacing:0;text-transform:none;text-indent:0;white-space:normal;
-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%;-webkit-font-smoothing:antialiased;
}
.st[data-root=page]{position:fixed}
.st *,.st *::before,.st *::after{box-sizing:border-box}
.st :where(h1,h2,h3,p,ul,ol,li,dl,dt,dd,button,input,section,header,footer,small,b,i,em,kbd,bdi,span){margin:0;padding:0;border:0;font:inherit;color:inherit;background:none;letter-spacing:inherit;text-transform:inherit;text-align:inherit;list-style:none;min-width:0;border-radius:0;box-shadow:none;outline:0;appearance:none;-webkit-appearance:none}
.st :where(b){font-weight:800}
.st [hidden]{display:none!important}
.st button{cursor:pointer;touch-action:manipulation;pointer-events:auto}
.st button:disabled{cursor:default}
.st :focus-visible{outline:max(3px,calc(3*var(--u))) solid var(--st-focus,var(--st-accent));outline-offset:3px}
.st img{-webkit-user-drag:none;pointer-events:none;display:block}
.st-layer,.st-host{position:absolute;inset:0;pointer-events:none}
.st-layer{isolation:isolate}
.st-host[data-out]{animation:st-out .24s var(--st-ease) both;pointer-events:none}
.st-host[data-out] *{pointer-events:none!important}
.st-none{display:none}

/* icons and pictures */
.st-pic{display:inline-grid;place-items:center;flex:none;width:1.35em;height:1.35em;line-height:1}
.st-pic svg,.st-pic img,.st-pic>canvas{width:100%;height:100%;object-fit:contain;display:block;overflow:visible}
.st-pic-txt{font-size:1.12em;width:auto;min-width:1.2em;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",var(--st-body)}
.st-ava{position:relative;display:inline-grid;place-items:center;flex:none;width:calc(38*var(--u));height:calc(38*var(--u));border-radius:var(--st-ra);background:var(--c);overflow:hidden}
.st-ava::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 32% 18%,rgb(255 255 255/.5),transparent 46%),linear-gradient(transparent 55%,rgb(0 0 0/.2))}
.st-ava{container-type:size}
.st-ava .st-pic{position:relative;width:100%;height:100%}
.st-ava .st-pic-txt{font-size:62cqmin}
.st-ava .st-pic-img img{object-fit:cover}
.st-ava[data-dead]{filter:grayscale(1) brightness(.7)}

/* lettering */
.st-h,.st-logo-text,.st-word,.st-brand-t{font-family:var(--st-display);font-weight:var(--st-dw);letter-spacing:var(--st-ds);text-transform:var(--st-dt);line-height:var(--st-dl)}
.st-word{display:inline-block;max-width:100%;text-align:inherit}
.st-w{display:inline-block;white-space:nowrap}
.st-l{display:inline-block;position:relative}
.st-logo{display:block;width:100%;text-align:center}
.st-logo>.st-pic{width:min(100%,calc(560*var(--u)));height:min(calc(230*var(--u)),calc(var(--h)*.36))}
.st-logo-text .st-word{font-size:calc(min(calc(104*var(--u)*var(--st-dk)),calc((var(--w) - var(--il) - var(--ir)) / var(--n) * 1.45*var(--st-dk)))*var(--fit,1))}
.st-kbd{display:inline-grid;place-items:center;min-width:1.7em;height:1.7em;padding:0 .4em;margin:0 .12em;border-radius:.4em;background:rgb(255 255 255/.16);box-shadow:inset 0 -.14em 0 rgb(0 0 0/.35),inset 0 0 0 1px rgb(255 255 255/.25);font:700 .84em/1 var(--st-body);text-transform:none;letter-spacing:0;vertical-align:middle;white-space:nowrap}
.st-chip{display:inline-flex;align-items:center;gap:.4em;height:calc(34*var(--u));padding:0 calc(12*var(--u));border-radius:99px;background:var(--st-panel2);font-size:max(12px,calc(13.5*var(--u)));font-weight:700;white-space:nowrap}
.st-chip small{opacity:.65}
.st-chip-n{gap:.35em}.st-chip-n small{margin-inline-start:-.3em}
.st-gap{flex:1}
.st-long+.st-short{display:none}
.st[data-form=tall] .st-long{display:none}.st[data-form=tall] .st-long+.st-short{display:inline}
.st[data-form=tall] .st-chip-r{display:none}
.st-dots{display:inline-flex;gap:.4em;align-items:center}
.st-dots i{width:.62em;height:.62em;border-radius:50%;background:currentColor;opacity:.28;transition:opacity .2s,scale .25s var(--st-spring)}
.st-dots i[data-on]{opacity:1;scale:1.35;background:var(--st-accent)}

/* buttons */
.st-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.5em;min-height:max(44px,calc(46*var(--u)));padding:0 calc(20*var(--u));border-radius:var(--st-rb);font-weight:800;font-size:max(14px,calc(16*var(--u)));line-height:1.1;white-space:nowrap;transition:transform .14s var(--st-ease),filter .15s,opacity .2s;background:var(--st-panel2);color:var(--st-ink)}
.st-btn-t{position:relative;overflow:hidden;text-overflow:ellipsis;padding-block:.12em}
.st-btn .st-pic{position:relative}
.st-xl{min-height:max(50px,calc(58*var(--u)));padding:0 calc(28*var(--u));font-size:max(16px,calc(20*var(--u)))}
.st-small{min-height:max(44px,calc(42*var(--u)));padding:0 calc(14*var(--u));font-size:max(13px,calc(14*var(--u)))}
.st-icon{position:relative;display:inline-grid;place-items:center;flex:none;width:max(44px,calc(44*var(--u)));height:max(44px,calc(44*var(--u)));border-radius:var(--st-rb);background:var(--st-panel2);font-size:max(16px,calc(17*var(--u)));transition:transform .14s var(--st-ease),filter .15s,opacity .2s}
.st-btn:active,.st-icon:active{transform:scale(.95)}
.st-btn:disabled,.st-icon:disabled{opacity:.45;filter:saturate(.35)}
@media (hover:hover){.st-btn:enabled:hover,.st-icon:enabled:hover,.st-thumb:enabled:hover,.st-choices .st-choice:enabled:hover,.st-seat:hover{filter:brightness(1.1)}}
.st-primary{background:var(--st-accent);color:var(--st-on)}
.st-go[data-hot],.st-results-f .st-btn[data-hot]{animation:st-pulse 1.7s ease-in-out infinite}

/* full screens */
.st-screen{position:absolute;inset:0;overflow:hidden;pointer-events:auto;animation:st-fade .3s ease-out both}
.st-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.st-bg i{position:absolute;display:block}
.st-bg-skin{background:linear-gradient(160deg,var(--st-bg),var(--st-bg2))}
.st-bg-art>*{width:100%;height:100%;object-fit:cover;animation:st-drift 26s ease-in-out infinite alternate}
.st-bg-art::after,.st-bg-scene::after{content:"";position:absolute;inset:0;background:var(--st-scrim,linear-gradient(rgb(6 8 22/.5),rgb(6 8 22/.25) 35%,rgb(6 8 22/.72)))}

/* title */
.st-title-in{position:absolute;inset:0;padding:calc(var(--it) + 14*var(--u)) calc(var(--ir) + 22*var(--u)) calc(var(--ib) + 22*var(--u)) calc(var(--il) + 22*var(--u));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(26*var(--u));overflow:auto;scrollbar-width:none}
.st-title-head{width:min(100%,calc(1040*var(--u)));display:grid;gap:calc(12*var(--u));justify-items:center;text-align:center}
.st-tagline{font-size:max(15px,calc(20*var(--u)));font-weight:600;color:var(--st-dim);max-width:34em;text-wrap:balance}
.st-title-go{display:grid;gap:calc(12*var(--u));width:min(100%,calc(340*var(--u)));animation:var(--st-in) var(--st-t) .18s var(--st-ease) both}
.st-title-go>.st-btn{width:100%}
.st-title-more{display:flex;flex-wrap:wrap;gap:calc(10*var(--u));justify-content:center}
.st-title-more .st-btn{flex:1 1 auto}
.st-ghost{background:none;opacity:.9}
.st-facts{display:flex;flex-wrap:wrap;justify-content:center;gap:calc(6*var(--u)) calc(18*var(--u));font-size:max(12px,calc(13.5*var(--u)));color:var(--st-dim)}
.st-facts li{display:flex;align-items:center;gap:.55em}
.st-facts li::before{content:"";width:.42em;height:.42em;border-radius:50%;background:var(--st-accent)}
.st[data-form=wide] .st-title[data-align=left] .st-title-in{align-items:flex-start;justify-content:flex-end;padding-inline:calc(var(--il) + 64*var(--u)) calc(var(--ir) + 40*var(--u));padding-bottom:calc(var(--ib) + 54*var(--u))}
.st[data-form=wide] .st-title[data-align=left] :is(.st-title-head,.st-logo){justify-items:start;text-align:start}
.st[data-form=wide] .st-title[data-align=left] .st-title-go{display:flex;flex-wrap:wrap;width:auto}
.st[data-form=wide] .st-title:is([data-align=left],[data-align=bottom]) .st-title-go>.st-btn{width:auto}
.st[data-form=wide] .st-title[data-align=bottom] .st-title-in{justify-content:space-between;padding-block:calc(var(--it) + 46*var(--u)) calc(var(--ib) + 34*var(--u))}
.st[data-form=wide] .st-title[data-align=bottom] .st-title-go{display:flex;width:auto;align-items:center}
.st[data-form=tall] .st-title-in{justify-content:space-evenly;gap:calc(16*var(--u))}
.st[data-form=short] .st-title-in{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);align-content:center;align-items:center;gap:calc(10*var(--u)) calc(28*var(--u))}
.st[data-form=short] .st-title-go{gap:calc(9*var(--u));justify-self:center}
.st[data-form=short] .st-title-in{grid-template-areas:"a b" "f b"}
.st[data-form=short] .st-title-head{grid-area:a;align-self:end}
.st[data-form=short] .st-title-go{grid-area:b}
.st[data-form=short] .st-facts{grid-area:f;align-self:start}
.st[data-form=short] .st-title:not(:has(.st-facts)) .st-title-go{grid-row:1}
.st[data-form=short] .st-logo-text .st-word{font-size:calc(min(calc(82*var(--u)*var(--st-dk)),calc(var(--w)*.5/var(--n)*1.45*var(--st-dk)))*var(--fit,1))}
.st[data-form=short] .st-tagline{font-size:max(13px,calc(16*var(--u)))}

/* scrolling areas */
.st-scroll{overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;pointer-events:auto;scrollbar-width:thin;scrollbar-color:var(--st-line) transparent;min-height:0}

@property --fa{syntax:"<length>";inherits:false;initial-value:0px}
@property --fb{syntax:"<length>";inherits:false;initial-value:0px}
@keyframes st-more{0%{--fa:0px;--fb:44px}12%{--fa:26px}88%{--fb:44px}100%{--fa:26px;--fb:0px}}
@supports (animation-timeline:scroll()){.st-scroll,.st[data-form=tall] .st-lobby-b,.st[data-form=tall] .st-results-b{-webkit-mask:linear-gradient(transparent,#000 var(--fa),#000 calc(100% - var(--fb)),transparent);mask:linear-gradient(transparent,#000 var(--fa),#000 calc(100% - var(--fb)),transparent);animation:st-more 1s linear both!important;animation-timeline:scroll(self)!important}
.st[data-form=tall] .st-lobby-b .st-scroll{-webkit-mask:none;mask:none;animation:none!important}}

/* lobby */
.st-lobby{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:calc(12*var(--u));padding:calc(var(--it) + 10*var(--u)) calc(var(--ir) + 18*var(--u)) calc(var(--ib) + 14*var(--u)) calc(var(--il) + 18*var(--u))}
.st-lobby>*:not(.st-bg){position:relative;width:min(100%,calc(1260*var(--u)));justify-self:center}
.st-lobby-h{display:flex;align-items:center;gap:calc(10*var(--u))}
.st-lobby-h>:is(.st-btn,.st-chip,.st-icon){flex:none}
.st-chip-n{direction:ltr}
.st-brand{min-width:0;flex:0 1 auto;font-size:calc(28*var(--u)*var(--fit,1));display:flex;align-items:center}
.st-brand>.st-pic{width:auto;height:calc(44*var(--u))}.st-brand>.st-pic img{width:auto}
.st-brand-t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-block:.1em}
.st-lobby-b{display:grid;grid-template-columns:minmax(0,calc(320*var(--u))) minmax(0,1fr) minmax(0,calc(310*var(--u)));gap:calc(14*var(--u));min-height:0}
.st-lobby:not([data-rules]) .st-lobby-b{grid-template-columns:minmax(0,calc(360*var(--u))) minmax(0,1fr)}
.st-lobby:not([data-picks]) .st-lobby-b{grid-template-columns:minmax(0,1fr) minmax(0,calc(380*var(--u)))}
.st-lobby:not([data-picks]):not([data-rules]) .st-lobby-b{grid-template-columns:minmax(0,calc(760*var(--u)));justify-content:center}
.st-col{display:grid;grid-template-rows:minmax(0,1fr);min-height:0}
.st-col,.st-choose,.st-panel{background:var(--st-panel);border-radius:var(--st-r);position:relative}
.st-col{padding:calc(12*var(--u));animation:var(--st-in) var(--st-t) var(--st-ease) both}
.st-choose{animation:var(--st-in) var(--st-t) .06s var(--st-ease) both}
.st-rules{animation-delay:.12s}
.st[data-form=wide] .st-rules{align-self:start;max-height:100%}
.st-people{display:grid;gap:calc(8*var(--u));align-content:start}
.st-people:empty{display:none}
.st-lobby:not([data-picks]):not([data-teams]) .st-people{grid-template-columns:repeat(auto-fill,minmax(calc(210*var(--u)),1fr))}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-people{grid-template-columns:repeat(auto-fill,minmax(calc(176*var(--u)),1fr));gap:calc(12*var(--u))}
.st-person{display:flex;align-items:center;gap:calc(10*var(--u));min-height:calc(52*var(--u));padding:calc(7*var(--u)) calc(9*var(--u));border-radius:var(--st-r2);background:var(--st-panel2);position:relative;animation:var(--st-in) var(--st-t) var(--st-ease) both}
.st-person-t{flex:1;display:grid;line-height:1.2}
.st-person-t small{font-size:max(11px,calc(12.5*var(--u)));color:var(--st-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:1.2em}
.st-name{font-weight:750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.st-person[data-away]{opacity:.55}
.st-person[data-away] .st-ava{filter:grayscale(1)}
.st-mark{display:grid;place-items:center;width:calc(26*var(--u));height:calc(26*var(--u));flex:none;font-size:calc(14*var(--u));color:var(--st-dim)}
.st-mark-host{color:${deep('var(--st-gold,#ffc531)')};font-size:calc(17*var(--u))}
.st-mark-ready{border-radius:50%;opacity:.75}
.st-person[data-ready] .st-mark-ready{background:var(--st-good);color:var(--st-on-good,#fff);opacity:1;animation:st-stamp .34s var(--st-spring) both}
.st-person:has(.st-kick){min-height:max(39px,calc(46*var(--u)))!important}
[data-skin=arcade] .st-person:has(.st-kick){min-height:max(45px,calc(46*var(--u)))!important}
.st-kick{width:max(44px,calc(40*var(--u)));height:max(44px,calc(40*var(--u)));margin:-8px -6px!important;background:none!important;box-shadow:none!important;border:0!important;clip-path:none!important;opacity:.6;font-size:max(12px,calc(13*var(--u)))}
.st-seats{display:flex;gap:calc(8*var(--u))}
.st-seat{flex:1;display:flex;align-items:center;justify-content:center;gap:.45em;min-height:max(44px,calc(46*var(--u)));padding:0 .5em;border-radius:var(--st-r2);border:max(1.5px,calc(2*var(--u))) dashed var(--st-line);font-size:max(12px,calc(13.5*var(--u)));font-weight:700;color:var(--st-dim);white-space:nowrap}
.st-empty{display:none;place-items:center;border-radius:var(--st-r2);border:max(1.5px,calc(2*var(--u))) dashed var(--st-line);opacity:.55}
.st-empty::before{content:"";width:calc(74*var(--u));height:calc(74*var(--u));border-radius:var(--st-ra);background:var(--st-panel2)}
.st[data-form=short] .st-empty::before{width:calc(44*var(--u));height:calc(44*var(--u))}
.st:not([data-form=tall]) .st-empty{display:grid}
.st:not([data-form=wide]) .st-lobby[data-picks] .st-empty{display:none}
.st[data-form=wide] .st-lobby[data-picks] .st-empty{display:flex;align-items:center;gap:calc(10*var(--u));min-height:calc(52*var(--u));padding-inline:calc(9*var(--u));opacity:.42}
.st-lobby[data-picks] .st-empty::before{width:calc(36*var(--u));height:calc(36*var(--u));flex:none}
.st-lobby[data-picks] .st-empty::after{content:"";width:38%;height:.62em;border-radius:99px;background:var(--st-panel2)}
.st-teams{display:grid;gap:calc(10*var(--u))}
.st-team{display:grid;gap:calc(7*var(--u));padding:calc(8*var(--u));border-radius:var(--st-r2);background:color-mix(in srgb,var(--c) 22%,transparent);align-content:start}
.st-team .st-people{gap:calc(6*var(--u))}
.st-team .st-person{min-height:calc(46*var(--u));padding-block:calc(4*var(--u))}
.st-team .st-ava{width:calc(34*var(--u));height:calc(34*var(--u))}
.st-team-h{display:flex;align-items:center;gap:.5em;font-weight:800;font-size:calc(16*var(--u));padding-inline-start:calc(5*var(--u))}
.st-team-h bdi{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st-team-n{display:grid;place-items:center;min-width:1.7em;height:1.7em;border-radius:99px;background:var(--c);color:var(--k,#fff);font-size:.82em}
.st-join{min-height:max(36px,calc(36*var(--u)))}
.st-join::after{content:"";position:absolute;inset:-7px 0}
:is([data-skin=arcade],[data-skin=neon]) .st-join{min-height:max(44px,calc(38*var(--u)));margin-block:-3px}
.st-join:disabled{opacity:.7;background:none;filter:none}
.st-lobby:not([data-picks])[data-teams] .st-teams{grid-template-columns:repeat(auto-fit,minmax(calc(220*var(--u)),1fr))}
.st-lobby:not([data-picks])[data-teams] .st-teams>.st-people{grid-column:1/-1}

.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-person{flex-direction:column;justify-content:center;gap:calc(9*var(--u));min-height:calc(196*var(--u));padding:calc(14*var(--u)) calc(10*var(--u));text-align:center}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-person-t{flex:none;width:100%;font-size:calc(17*var(--u))}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-person .st-ava{width:calc(98*var(--u));height:calc(98*var(--u))}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-person>:is(.st-mark-ready,.st-kick){position:absolute;top:calc(9*var(--u));inset-inline-end:calc(9*var(--u))}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-person>.st-mark-host{position:absolute;top:calc(9*var(--u));inset-inline-start:calc(9*var(--u));font-size:calc(21*var(--u))}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-seats{flex-direction:column}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-people{min-height:100%;grid-auto-rows:minmax(calc(196*var(--u)),calc(260*var(--u)))}
.st[data-form=short] .st-lobby:not([data-picks]):not([data-teams]) .st-people{grid-auto-rows:minmax(calc(100*var(--u)),1fr)!important}
.st:not([data-form=tall]) .st-lobby:not([data-picks]):not([data-teams]) .st-seat{flex:1;font-size:calc(15*var(--u))}
.st[data-form=short] .st-lobby:not([data-picks]):not([data-teams]) .st-people{grid-template-columns:repeat(auto-fill,minmax(calc(128*var(--u)),1fr))!important;gap:calc(8*var(--u))!important}
.st[data-form=short] .st-lobby:not([data-picks]):not([data-teams]) .st-person{min-height:calc(116*var(--u))!important;gap:calc(4*var(--u))!important;padding:calc(6*var(--u))!important}
.st[data-form=short] .st-lobby:not([data-picks]):not([data-teams]) .st-person .st-ava{width:calc(56*var(--u))!important;height:calc(56*var(--u))!important}

/* character select */
.st-choose{display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:0;overflow:hidden}
.st-hero{position:relative;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:center;gap:calc(10*var(--u));padding:calc(12*var(--u)) calc(58*var(--u));touch-action:pan-y;min-height:0}
.st-hero-art{position:relative;height:100%;min-height:calc(120*var(--u));display:grid;place-items:center;animation:st-hero .5s var(--st-spring) both}
.st-hero-art>*{--a:calc(150*var(--u))}
.st[data-form=wide] .st-hero-art,.st[data-form=short] .st-hero-art{container-type:size}
.st[data-form=wide] .st-hero-art>*{--a:min(96cqw,86cqh,calc(330*var(--u)))}
.st[data-form=short] .st-hero-art>*{--a:min(92cqw,90cqh)}
.st-hero-art>i{position:absolute;width:calc(var(--a)*1.16);height:calc(var(--a)*1.16);border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--c) 70%,transparent),transparent 68%)}
.st-hero-art>.st-pic{position:relative;font-size:calc(var(--a)*.6);width:var(--a);height:var(--a);filter:drop-shadow(0 calc(10*var(--u)) calc(12*var(--u)) rgb(0 0 0/.35))}
.st-hero-art>.st-pic-ico{width:calc(var(--a)*.66);color:${deep('var(--c)')}}
.st-hero-t{display:grid;gap:calc(9*var(--u));animation:var(--st-in) .36s var(--st-ease) both}
.st-hero-t .st-h{font-size:calc(34*var(--u)*var(--st-dk));text-wrap:balance}
.st-hero-t p{color:var(--st-dim);font-weight:600}
.st-stats{display:grid;gap:calc(7*var(--u));margin-top:calc(4*var(--u))}
.st-stats div{display:grid;grid-template-columns:minmax(4.6em,auto) 1fr;gap:.7em;align-items:center;font-size:max(12px,calc(13.5*var(--u)))}
.st-stats dt{font-weight:700}
.st-stats dd{height:calc(9*var(--u));border-radius:99px;background:var(--st-track,rgb(255 255 255/.16));overflow:hidden}
.st-stats dd i{display:block;height:100%;border-radius:inherit;background:var(--c);transform-origin:0 50%;transform:scaleX(var(--v));transition:transform .45s var(--st-spring);animation:st-fill .6s var(--st-ease) both}
.st [dir=rtl] .st-stats dd i,[dir=rtl] .st-stats dd i{transform-origin:100% 50%}
.st-prev,.st-next{position:absolute;top:50%;margin-top:calc(-22*var(--u));z-index:1}
.st-prev{inset-inline-start:calc(8*var(--u))}.st-next{inset-inline-end:calc(8*var(--u))}
[dir=rtl] :is(.st-prev,.st-next) .st-pic{transform:scaleX(-1)}
.st-strip{display:flex;gap:calc(8*var(--u));padding:calc(9*var(--u)) calc(12*var(--u)) calc(12*var(--u));overflow:auto hidden;scrollbar-width:none;touch-action:pan-x;overscroll-behavior:contain;justify-content:safe center}
.st-strip::-webkit-scrollbar{display:none}
.st-thumb{position:relative;flex:none;display:grid;justify-items:center;gap:calc(4*var(--u));width:calc(76*var(--u));padding:calc(8*var(--u)) calc(4*var(--u)) calc(6*var(--u));border-radius:var(--st-r2);background:var(--st-panel2);font-size:max(11px,calc(12*var(--u)));transition:transform .2s var(--st-spring)}
.st-thumb>.st-pic{width:calc(42*var(--u));height:calc(42*var(--u));font-size:calc(34*var(--u))}
.st-thumb>.st-pic-ico{width:calc(32*var(--u));color:${deep('var(--c)')}}
.st-thumb-n{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
.st-thumb:disabled{opacity:.4}
.st-who{position:absolute;top:calc(4*var(--u));inset-inline-end:calc(4*var(--u));display:flex}
.st-who i{width:calc(11*var(--u));height:calc(11*var(--u));border-radius:50%;box-shadow:0 0 0 1.5px #fff;margin-inline-start:calc(-3*var(--u))}

/* options */
.st-rules .st-scroll,.st-sheet .st-scroll{display:grid;gap:calc(14*var(--u));align-content:start;padding:3px}
.st-opt{display:grid;gap:calc(7*var(--u))}
.st-opt h3{display:flex;justify-content:space-between;font-size:max(12px,calc(13*var(--u)));font-weight:800;color:var(--st-dim)}
.st-choices{display:grid;gap:calc(7*var(--u))}
.st-choices[data-pics]{grid-template-columns:1fr 1fr}
.st-choice{position:relative;display:flex;align-items:center;gap:calc(10*var(--u));min-height:max(44px,calc(50*var(--u)));padding:calc(7*var(--u)) calc(11*var(--u));border-radius:var(--st-r2);background:var(--st-panel2);text-align:start;width:100%;transition:transform .16s var(--st-ease),filter .15s,opacity .2s}
.st-choice>.st-pic{font-size:calc(22*var(--u))}
.st-choice-t{flex:1;display:grid;line-height:1.22}
.st-choice-t b{font-weight:750}
.st-choice-t small{font-size:max(11.5px,calc(12.5*var(--u)));color:var(--st-dim);font-weight:550;text-wrap:pretty}
.st-choice-on{color:${deep('var(--st-accent)')};font-size:calc(15*var(--u))}
.st-choice:disabled{opacity:.4}
.st-choice-pic{width:calc(64*var(--u));height:calc(44*var(--u));border-radius:calc(var(--st-r2)*.6);overflow:hidden;flex:none;margin:calc(-2*var(--u)) 0 calc(-2*var(--u)) calc(-5*var(--u))}
.st-choice-pic :is(.st-pic,img){width:100%;height:100%;object-fit:cover}
.st-choices[data-pics] .st-choice{flex-direction:column;align-items:stretch;padding:calc(5*var(--u)) calc(5*var(--u)) calc(8*var(--u));gap:calc(6*var(--u))}
.st-choices[data-pics] .st-choice-pic{width:100%;height:auto;aspect-ratio:16/9;margin:0}
.st-choices[data-pics] .st-choice-t{padding-inline:calc(5*var(--u))}
.st-choices[data-pics] .st-choice-on{position:absolute;top:calc(10*var(--u));inset-inline-end:calc(10*var(--u));background:var(--st-accent);color:var(--st-on);border-radius:50%;padding:.25em}
.st-seg{display:flex;gap:calc(4*var(--u));padding:calc(4*var(--u));border-radius:calc(var(--st-r2) + 3*var(--u));background:var(--st-panel2)}
.st-seg .st-choice{flex:1 1 0;justify-content:center;min-height:max(44px,calc(42*var(--u)));padding:calc(4*var(--u)) calc(8*var(--u));background:none;text-align:center;border-radius:var(--st-r2)}
.st-seg .st-choice b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st-seg .st-choice[aria-checked=true]{background:var(--st-accent);color:var(--st-on)}
.st-choices .st-choice[aria-checked=true]{box-shadow:inset 0 0 0 max(2px,calc(2.5*var(--u))) var(--st-accent)}
.st-toggle{display:flex;align-items:center;gap:calc(10*var(--u));width:100%;min-height:max(44px,calc(48*var(--u)));padding:calc(6*var(--u)) calc(11*var(--u));border-radius:var(--st-r2);background:var(--st-panel2);text-align:start}
.st-toggle>.st-pic{font-size:calc(20*var(--u))}
.st-switch{position:relative;flex:none;width:calc(46*var(--u));height:calc(27*var(--u));border-radius:99px;background:var(--st-track,rgb(255 255 255/.18));transition:background .2s}
.st-switch::after{content:"";position:absolute;top:calc(3.5*var(--u));inset-inline-start:calc(3.5*var(--u));width:calc(20*var(--u));height:calc(20*var(--u));border-radius:50%;background:#fff;transition:transform .28s var(--st-spring);box-shadow:0 2px 4px rgb(0 0 0/.3)}
.st-toggle[aria-checked=true] .st-switch{background:var(--st-accent)}
.st-toggle[aria-checked=true] .st-switch::after{transform:translateX(calc(19*var(--u)))}
[dir=rtl] .st-toggle[aria-checked=true] .st-switch::after{transform:translateX(calc(-19*var(--u)))}
.st-swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(max(46px,calc(46*var(--u))),1fr));justify-items:center}
.st-swatch{width:max(36px,calc(36*var(--u)));height:max(36px,calc(36*var(--u)));margin:5px 0;border-radius:50%;background:var(--c);display:grid;place-items:center;color:var(--k,#fff);position:relative;transition:transform .2s var(--st-spring)}
.st-swatch::after{content:"";position:absolute;inset:-5px}
.st-swatch[aria-checked=true]{box-shadow:0 0 0 3px var(--st-focus,var(--st-accent));transform:scale(1.08)}
.st-swatch:disabled{opacity:.22}
.st-range{display:block;width:100%;height:max(44px,calc(44*var(--u)));cursor:pointer;pointer-events:auto;touch-action:pan-y;--th:calc(26*var(--u))}
.st-range::-webkit-slider-runnable-track{height:calc(10*var(--u));border-radius:99px;background:linear-gradient(90deg,var(--st-accent) calc(var(--v)*100%),var(--st-track,rgb(255 255 255/.18)) 0)}
.st-range::-moz-range-track{height:calc(10*var(--u));border-radius:99px;background:linear-gradient(90deg,var(--st-accent) calc(var(--v)*100%),var(--st-track,rgb(255 255 255/.18)) 0)}
.st-range::-webkit-slider-thumb{-webkit-appearance:none;width:var(--th);height:var(--th);margin-top:calc(-8*var(--u));border-radius:50%;background:#fff;box-shadow:0 2px 6px rgb(0 0 0/.4)}
.st-range::-moz-range-thumb{width:var(--th);height:var(--th);border:0;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgb(0 0 0/.4)}

/* lobby bottom bar */
.st-lobby-f{display:flex;align-items:center;justify-content:flex-end;gap:calc(18*var(--u))}
.st-status{flex:1;min-width:0;text-align:end;font-weight:700;color:var(--st-dim);text-wrap:balance}
.st-status>span{display:inline-flex;flex-wrap:wrap;gap:.6em;align-items:center;justify-content:flex-end;animation:st-rise .3s var(--st-ease) both}
.st-go{min-width:calc(250*var(--u))}

/* lobby: phone portrait */
.st[data-form=tall] .st-lobby{gap:calc(10*var(--u));padding:calc(var(--it) + 8*var(--u)) calc(var(--ir) + 12*var(--u)) calc(var(--ib) + 10*var(--u)) calc(var(--il) + 12*var(--u))}
.st[data-form=tall] .st-lobby-b{display:flex;flex-direction:column;gap:calc(10*var(--u));overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:none;margin:0 calc(-12*var(--u));padding:0 calc(12*var(--u));width:auto;justify-self:stretch}
.st[data-form=tall] .st-lobby-b>*{flex:none}
.st[data-form=tall] .st-lobby-b .st-scroll{overflow:visible}
.st[data-form=tall] .st-brand{font-size:calc(25*var(--u)*var(--fit,1))}
.st[data-form=tall] .st-col{padding:calc(9*var(--u))}
.st[data-form=tall] .st-people{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:calc(6*var(--u))}
.st[data-form=tall] .st-person{min-height:calc(48*var(--u));padding:calc(5*var(--u)) calc(6*var(--u));gap:calc(7*var(--u));font-size:max(13px,calc(14*var(--u)))}
.st[data-form=tall] .st-person:has(.st-mark-host) .st-mark-ready{display:none}
.st[data-form=tall] .st-person .st-ava{width:calc(33*var(--u));height:calc(33*var(--u))}
.st[data-form=tall] .st-mark{width:calc(20*var(--u));height:calc(20*var(--u));font-size:calc(12*var(--u))}
.st[data-form=tall] .st-mark-host{font-size:calc(15*var(--u))}
.st[data-form=tall] .st-seats{grid-column:1/-1}
.st[data-form=tall] .st-teams{grid-template-columns:repeat(2,minmax(0,1fr));gap:calc(8*var(--u))}
.st[data-form=tall] .st-teams>.st-people{grid-column:1/-1}
.st[data-form=tall] .st-team .st-people{grid-template-columns:minmax(0,1fr)!important}
.st[data-form=tall] .st-team-h{font-size:max(13px,calc(14.5*var(--u)));flex-wrap:wrap;gap:.35em}
.st[data-form=tall] .st-join{flex:1 0 100%;order:9}
.st[data-form=tall] .st-hero{grid-template-columns:minmax(0,.8fr) minmax(0,1fr);padding:calc(10*var(--u)) calc(16*var(--u)) calc(4*var(--u));gap:calc(16*var(--u))}
.st[data-form=tall] :is(.st-prev,.st-next){display:none}
.st[data-form=tall] .st-results-f .st-ghost{padding-inline:calc(16*var(--u))}
.st[data-form=tall] .st-results-f .st-ghost .st-btn-t{display:none}
.st[data-form=tall] .st-results-f .st-ghost .st-pic{font-size:calc(22*var(--u))}
.st[data-form=tall] .st-hero-art{min-height:calc(150*var(--u))}
.st[data-form=tall] .st-hero-t{gap:calc(5*var(--u))}
.st[data-form=tall] .st-hero-t .st-h{font-size:calc(24*var(--u)*var(--st-dk))}
.st[data-form=tall] .st-hero-t p{font-size:max(12px,calc(13*var(--u)));line-height:1.3}
.st[data-form=tall] .st-stats{gap:calc(4*var(--u))}
.st[data-form=tall] .st-stats div{font-size:max(11px,calc(12*var(--u)));grid-template-columns:minmax(4em,auto) 1fr}
.st[data-form=tall] .st-stats dd{height:calc(7*var(--u))}
.st[data-form=tall] .st-strip{justify-content:safe start;padding:calc(6*var(--u)) calc(10*var(--u)) calc(10*var(--u))}
.st[data-form=tall] .st-thumb{width:calc(66*var(--u))}
.st[data-form=tall] .st-choices:not([data-pics]){grid-template-columns:repeat(2,minmax(0,1fr))}
.st[data-form=tall] .st-choices:not([data-pics]) .st-choice{padding-inline:calc(8*var(--u));gap:calc(7*var(--u))}
.st[data-form=tall] .st-choices .st-choice-t{font-size:max(13px,calc(13.5*var(--u)))}
.st[data-form=tall] .st-choices .st-choice-t small{font-size:max(11px,calc(11*var(--u)))}
.st[data-form=tall] .st-choices:not([data-pics]) .st-choice-on{display:none}
.st[data-form=tall] .st-lobby-f{flex-direction:column;align-items:stretch;gap:calc(6*var(--u))}
.st[data-form=tall] .st-status{text-align:center;font-size:max(13px,calc(13.5*var(--u)))}
.st[data-form=tall] .st-status>span{justify-content:center}
.st[data-form=tall] .st-status:empty{display:none}

/* lobby: phone landscape */
.st[data-form=short] .st-lobby{grid-template:"b b" minmax(0,1fr) "h f" auto/auto minmax(0,1fr);gap:calc(8*var(--u)) calc(12*var(--u));padding:calc(var(--it) + 6*var(--u)) calc(var(--ir) + 12*var(--u)) calc(var(--ib) + 8*var(--u)) calc(var(--il) + 12*var(--u))}
.st[data-form=short] .st-lobby-h{grid-area:h;width:auto}
.st[data-form=short] .st-lobby-b{grid-area:b;grid-template-columns:minmax(0,calc(248*var(--u))) minmax(0,1fr) minmax(0,calc(256*var(--u)));gap:calc(9*var(--u))}
.st[data-form=short] .st-lobby:not([data-picks]) .st-lobby-b{grid-template-columns:minmax(0,1fr) minmax(0,calc(330*var(--u)))}
.st[data-form=short] .st-lobby-f{grid-area:f}
.st[data-form=short] .st-lobby-h :is(.st-brand,.st-gap){display:none}
.st[data-form=short] .st-col{padding:calc(7*var(--u))}
.st[data-form=short] .st-person{min-height:max(38px,calc(42*var(--u)));padding-block:calc(4*var(--u))}
.st[data-form=short] .st-person .st-ava{width:calc(32*var(--u));height:calc(32*var(--u))}
.st[data-form=short] .st-people{gap:calc(5*var(--u))}
.st[data-form=short] .st-go{min-height:46px;min-width:calc(210*var(--u));font-size:max(15px,calc(17*var(--u)))}
.st[data-form=short] .st-status{font-size:max(12px,calc(13.5*var(--u)));line-height:1.2}
.st[data-form=short] .st-hero{padding:calc(4*var(--u)) calc(50*var(--u));grid-template-columns:minmax(0,.75fr) minmax(0,1fr)}
.st[data-form=short] .st-hero-art{min-height:0}
.st[data-form=short] .st-hero-t{gap:calc(3*var(--u))}
.st[data-form=short] .st-hero-t .st-h{font-size:calc(23*var(--u)*var(--st-dk))}
.st[data-form=short] .st-hero-t p{font-size:max(11.5px,calc(12.5*var(--u)));line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.st[data-form=short] .st-stats{gap:calc(3*var(--u));margin:0}
.st[data-form=short] .st-stats div{font-size:max(11px,calc(12*var(--u)))}
.st[data-form=short] .st-stats dd{height:calc(6*var(--u))}
.st[data-form=short] .st-strip{padding:calc(5*var(--u)) calc(8*var(--u)) calc(7*var(--u));gap:calc(6*var(--u))}
.st[data-form=short] .st-thumb{width:max(46px,calc(56*var(--u)));padding:calc(5*var(--u));min-height:44px;place-content:center}
.st[data-form=short] .st-thumb>.st-pic{width:calc(34*var(--u));height:calc(34*var(--u));font-size:calc(26*var(--u))}
.st[data-form=short] .st-thumb-n{display:none}
.st[data-form=short] .st-choice{min-height:44px;padding-block:calc(4*var(--u))}

/* countdown, announcements, toasts */
.st-big{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}
.st-big .st-word{font-size:calc(210*var(--u)*var(--st-dk));line-height:1;animation:st-count 1.05s var(--st-spring) both}
.st-big>i{position:absolute;top:50%;left:50%;width:calc(320*var(--u));height:calc(320*var(--u));margin:calc(-160*var(--u));border-radius:50%;border:calc(10*var(--u)) solid var(--st-accent);animation:st-ring .9s ease-out both}
.st[data-form=tall] .st-big .st-word{font-size:calc(150*var(--u)*var(--st-dk))}
.st[data-form=short] .st-big .st-word{font-size:calc(150*var(--u)*var(--st-dk))}
.st-announce{position:absolute;top:calc(var(--it) + (var(--h) - var(--it) - var(--ib))*.2);left:calc(var(--il) + 12*var(--u));right:calc(var(--ir) + 12*var(--u));text-align:center;display:grid;justify-items:center;gap:calc(6*var(--u));pointer-events:none}
.st-announce .st-word{font-size:calc(66*var(--u)*var(--st-dk)*var(--fit,1));color:var(--c)}
.st[data-form=tall] .st-announce .st-word{font-size:calc(46*var(--u)*var(--st-dk)*var(--fit,1))}
.st[data-form=short] .st-announce{top:calc(var(--it) + 44*var(--u))}
.st[data-form=short] .st-announce .st-word{font-size:calc(46*var(--u)*var(--st-dk)*var(--fit,1))}
.st-announce>.st-pic{order:-1;font-size:calc(40*var(--u));color:var(--c)}
.st-announce-s{font-size:max(14px,calc(19*var(--u)));font-weight:700}
.st-announce::before{content:"";position:absolute;z-index:-1;inset:-46% 50% -46% 50%;margin-inline:max(calc(-420*var(--u)),calc(var(--w)*-.5));background:radial-gradient(closest-side,var(--st-halo,rgb(4 6 24/.7)),transparent);opacity:.8;animation:st-fade .2s both}
.st-announce[data-out]{animation:st-up .24s ease-in both}
.st-toasts{position:absolute;top:calc(max(var(--it),var(--under,0px)) + 10*var(--u));left:0;right:0;display:grid;justify-items:center;gap:calc(7*var(--u));pointer-events:none}
.st[data-screen] .st-toasts{top:calc(var(--it) + 12*var(--u))}
.st-toast{position:relative;display:flex;align-items:center;gap:.5em;max-width:min(calc(100% - 32px),calc(460*var(--u)));padding:calc(9*var(--u)) calc(16*var(--u));border-radius:99px;background:var(--st-hud);color:var(--st-hud-ink);font-weight:700;font-size:max(13px,calc(14.5*var(--u)));animation:st-drop .34s var(--st-spring) both}
.st-toast>.st-pic{color:${deep('var(--c,var(--st-accent))')}}
.st-toast[data-n]::after{content:attr(data-n);font-size:.9em;opacity:.75}
.st-toast[data-out],.st-feed-l[data-out],.st-hint[data-out],.st-banner[data-out]{animation:st-up .22s ease-in both}
.st-confetti{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}

/* overlays */
.st-link{position:absolute;inset:0;display:grid;place-items:center;padding:calc(var(--it) + 12px) 16px calc(var(--ib) + 12px);pointer-events:auto;background:rgb(5 6 18/.62);animation:st-fade .25s ease-out both}
.st-link[data-kind=waiting]{background:none;pointer-events:none;align-items:end}
.st-link-in{display:flex;align-items:center;gap:calc(16*var(--u));padding:calc(16*var(--u)) calc(22*var(--u)) calc(16*var(--u)) calc(16*var(--u));max-width:100%;pointer-events:auto;animation:var(--st-in) var(--st-t) var(--st-ease) both}
.st-link-t{display:grid;gap:calc(3*var(--u));min-width:0}
.st-link-in>.st-btn{flex:none}
.st[data-form=tall] .st-link[data-kind=waiting] .st-link-in{flex-wrap:wrap;gap:calc(12*var(--u));padding:calc(14*var(--u));width:min(100%,calc(340*var(--u)))}
.st[data-form=tall] .st-link[data-kind=waiting] .st-link-t{flex:1}
.st[data-form=tall] .st-link[data-kind=waiting] .st-btn{flex:1 0 100%}
.st-link-t b{font-size:calc(22*var(--u)*var(--st-dk))}
.st-link-t small{color:var(--st-dim);font-size:max(13px,calc(14*var(--u)))}
.st-spin{position:relative;display:grid;place-items:center;width:calc(58*var(--u));height:calc(58*var(--u));flex:none;font-size:calc(22*var(--u))}
.st-spin::before{content:"";position:absolute;inset:0;border-radius:50%;padding:calc(5*var(--u));background:conic-gradient(from 0deg,transparent 20%,var(--st-accent));-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:st-turn 1.05s linear infinite}
.st-link[data-kind=host] .st-spin::before{background:conic-gradient(var(--st-accent) calc(var(--v)*360deg),var(--st-track,rgb(255 255 255/.18)) 0);animation:none}
.st-modal{position:absolute;inset:0;display:grid;place-items:center;padding:calc(var(--it) + 10px) calc(var(--ir) + 14px) calc(var(--ib) + 10px) calc(var(--il) + 14px);pointer-events:auto;background:rgb(5 6 18/.6);animation:st-fade .2s ease-out both}
.st-modal-in{display:grid;width:min(100%,calc(440*var(--u)));max-height:100%;min-height:0;padding:calc(22*var(--u));animation:var(--st-in) var(--st-t) var(--st-ease) both}
.st-modal-x{position:absolute;top:calc(8*var(--u));inset-inline-end:calc(8*var(--u));z-index:2;background:none}
.st-how{display:grid;gap:calc(14*var(--u));text-align:center;touch-action:pan-y;grid-template-rows:minmax(0,1fr) auto;min-height:0}
.st-how-c{display:grid;gap:calc(8*var(--u));justify-items:center;align-content:center;min-height:calc(290*var(--u));animation:st-card .36s var(--st-ease) both;overflow:auto}
.st-how-art{position:relative;display:grid;place-items:center;height:calc(150*var(--u));width:100%}
.st-how-art>i{position:absolute;width:calc(170*var(--u));height:calc(170*var(--u));border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--st-accent) 55%,transparent),transparent 68%)}
.st-how-art>.st-pic{position:relative;font-size:calc(74*var(--u));color:${deep('var(--st-accent)')}}
.st-how-art>.st-pic-img{width:100%;height:100%}
.st-how-c .st-h{font-size:calc(26*var(--u)*var(--st-dk))}
.st-how-c p{color:var(--st-dim);text-wrap:balance}
.st-how-k{color:inherit!important;font-weight:750}
.st-how-f{display:flex;align-items:center;justify-content:space-between}
.st[data-form=short] .st-modal-in{width:min(100%,calc(620*var(--u)));padding:calc(12*var(--u)) calc(18*var(--u))}
.st[data-form=short] .st-how{gap:calc(6*var(--u))}
.st[data-form=short] .st-how-c{grid-template-columns:auto minmax(0,1fr);text-align:start;justify-items:start;min-height:calc(170*var(--u));column-gap:calc(18*var(--u))}
.st[data-form=short] .st-how-art{width:calc(150*var(--u));grid-row:1/9}
.st-sheet{display:grid;grid-template-rows:auto minmax(0,1fr);gap:calc(14*var(--u));min-height:0}
.st-sheet>.st-h{font-size:calc(26*var(--u)*var(--st-dk))}
.st-board{position:absolute;inset:0;display:grid;place-items:center;padding:calc(var(--it) + 8px) calc(var(--ir) + 12px) calc(var(--ib) + 8px) calc(var(--il) + 12px);pointer-events:none;background:rgb(5 6 18/.35);animation:st-fade .14s ease-out both}
.st-board>.st-panel{width:min(100%,calc(680*var(--u)));max-height:100%;overflow:hidden;padding:calc(16*var(--u));display:grid;gap:calc(10*var(--u))}
.st-board .st-h{font-size:calc(24*var(--u)*var(--st-dk));text-align:center}
.st-board p{text-align:center;color:var(--st-dim)}
.st-host:has(>.st-board)[data-out]{animation-duration:.12s}

/* tables */
.st-table{--row:calc(42*var(--u));display:grid;gap:calc(4*var(--u));font-variant-numeric:tabular-nums}
.st-board .st-table{--row:clamp(calc(23*var(--u)),calc((var(--h) - var(--it) - var(--ib) - 128*var(--u))/var(--rows) - 4*var(--u)),calc(42*var(--u)))}
.st[data-form=short] .st-board .st-table{--row:clamp(calc(20*var(--u)),calc((var(--h) - var(--it) - var(--ib) - 62*var(--u))/var(--rows) - 4*var(--u)),calc(38*var(--u)))}
.st[data-form=short] .st-board :is(.st-h,p){display:none}
.st-tr{display:flex;align-items:center;gap:calc(8*var(--u));min-height:var(--row);padding:0 calc(12*var(--u)) 0 calc(6*var(--u));border-radius:var(--st-r2);background:var(--st-panel2)}
.st-tr[data-dead]{opacity:.55}
.st-tr[data-me]{box-shadow:inset 0 0 0 max(2px,calc(2*var(--u))) var(--st-accent)}
.st-th{background:none;min-height:0;font-size:max(11px,calc(12*var(--u)));color:var(--st-dim);font-weight:700}
.st-td-r{width:1.7em;text-align:center;font-weight:800;opacity:.75;flex:none}
.st-td-n{flex:1;display:flex;align-items:center;gap:calc(9*var(--u))}
.st-td-n small{color:var(--st-dim);font-size:.8em}
.st-tr .st-ava{width:calc(var(--row)*.78);height:calc(var(--row)*.78)}
.st-td{width:calc(62*var(--u));text-align:end;flex:none;font-weight:650;white-space:nowrap}
.st-td-m{font-weight:850;font-size:1.1em}
.st-th .st-td-m{font-size:1em}

[data-type=wait] .st-word .st-l{animation-play-state:paused!important;opacity:0!important}

/* results */
.st-results-in{position:absolute;inset:0;padding:calc(var(--it) + 10*var(--u)) calc(var(--ir) + 20*var(--u)) calc(var(--ib) + 14*var(--u)) calc(var(--il) + 20*var(--u));display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:calc(12*var(--u));justify-items:center}
.st-results-in>*{width:min(100%,calc(1180*var(--u)))}
.st-results-h{text-align:center;display:grid;gap:calc(4*var(--u));justify-items:center}
.st-results-t{font-size:calc(62*var(--u)*var(--st-dk)*var(--fit,1));width:100%}
.st-results-h p{font-size:max(14px,calc(18*var(--u)));font-weight:650;color:var(--st-dim);text-shadow:0 1px 3px var(--st-halo,rgb(4 6 24/.7))}
.st-results-b{display:grid;grid-template:"p s" minmax(0,1fr)/minmax(0,1.08fr) minmax(0,1fr);gap:calc(12*var(--u)) calc(26*var(--u));min-height:0}
.st-results-side{grid-area:s;display:grid;grid-template-rows:auto minmax(0,1fr);align-content:start;gap:calc(12*var(--u));min-height:0}
.st-results-side>:only-child{grid-row:1/-1}
.st-results-f .st-status{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.1em 1.4em}
.st-podium{grid-area:p;align-self:end;display:flex;justify-content:center;align-items:flex-end;gap:calc(8*var(--u));height:100%;max-height:calc(440*var(--u));padding-top:calc(30*var(--u))}
.st-step{flex:1 1 0;max-width:calc(170*var(--u));height:100%;display:flex;flex-direction:column;justify-content:flex-end;min-width:0}
.st-step-who{display:flex;justify-content:center;flex-wrap:wrap;gap:calc(4*var(--u)) calc(10*var(--u));padding-bottom:calc(8*var(--u));animation:st-land .6s calc(.35s + var(--d,0s)) var(--st-spring) both}
.st-step-p{display:grid;justify-items:center;gap:calc(5*var(--u));max-width:100%;position:relative}
.st-step-p .st-ava{width:calc(84*var(--u));height:calc(84*var(--u))}
.st-step[data-place="1"] .st-step-p .st-ava{width:calc(112*var(--u));height:calc(112*var(--u))}
.st-step-p .st-name{font-size:calc(17*var(--u));font-weight:800;text-align:center;max-width:100%}
.st-step[data-place="1"] .st-name{font-size:calc(21*var(--u))}
.st-step-crown{position:absolute;top:calc(-32*var(--u));font-size:calc(38*var(--u));color:var(--st-gold,#ffc531);animation:st-crown .7s 1.15s var(--st-spring) both;z-index:1;filter:drop-shadow(0 0 1px rgb(0 0 0/.85)) drop-shadow(0 2px 3px rgb(0 0 0/.4))}
.st-step-crown .st-pic{width:1.35em;height:1.35em}
.st-step-b{display:grid;align-content:start;justify-items:center;padding-top:calc(10*var(--u));border-radius:var(--st-r2) var(--st-r2) 0 0;background:var(--c);color:var(--k,#fff);transform-origin:50% 100%;animation:st-grow .55s var(--d,0s) var(--st-ease) both;overflow:hidden;font-family:var(--st-display)}
.st-step-b b{font-size:calc(46*var(--u));line-height:1}
.st-step-b small{font-size:max(13px,calc(17*var(--u)));font-weight:800;text-shadow:${EDGE};font-family:var(--st-body)}
.st-step[data-place="1"]{--d:.3s;max-width:calc(200*var(--u))}
.st-step[data-place="2"]{--d:.15s}
.st-step[data-place="1"] .st-step-b{height:calc(170*var(--u))}
.st-step[data-place="2"] .st-step-b{height:calc(118*var(--u))}
.st-step[data-place="3"] .st-step-b{height:calc(84*var(--u))}
.st-podium[data-team] .st-step{max-width:calc(480*var(--u))}
.st-podium[data-team] .st-step-b{height:calc(96*var(--u))}
.st-podium[data-team] .st-step[data-place="1"] .st-step-p .st-ava{width:calc(78*var(--u));height:calc(78*var(--u))}
.st-podium[data-team] .st-step-p{width:calc(92*var(--u))}
.st-podium[data-team] .st-name{font-size:calc(15*var(--u))!important}
.st[data-form=tall] .st-podium[data-team] .st-step-p{width:calc(82*var(--u))}
.st[data-form=tall] .st-podium[data-team] .st-step-who{gap:calc(8*var(--u)) calc(4*var(--u))}
.st[data-form=tall] .st-podium[data-team] .st-step[data-place="1"] .st-ava{width:calc(68*var(--u))!important;height:calc(68*var(--u))!important}
.st-awards{display:grid;align-content:start;grid-template-columns:repeat(2,minmax(0,1fr));gap:calc(8*var(--u))}
.st-award{display:flex;align-items:center;gap:calc(10*var(--u));padding:calc(8*var(--u)) calc(11*var(--u));min-height:calc(62*var(--u));border-radius:var(--st-r2);background:var(--st-panel);position:relative;animation:st-award .5s calc(1.1s + var(--i)*.14s) var(--st-spring) both}
.st-award-i{display:grid;place-items:center;flex:none;width:calc(42*var(--u));height:calc(42*var(--u));border-radius:50%;background:var(--c);color:var(--k,#fff);font-size:calc(21*var(--u))}
.st-award-t{display:grid;line-height:1.2}
.st-award-t small{font-size:max(11px,calc(12*var(--u)));font-weight:750;color:var(--st-dim)}
.st-award-t bdi{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st-award-t>span{font-size:max(11px,calc(12*var(--u)));color:var(--st-dim)}
.st-award-mvp{grid-column:1/-1}
.st-awards:not(:has(.st-award-mvp))>.st-award:last-child:nth-child(odd),.st-award-mvp~.st-award:last-child:nth-child(even){grid-column:1/-1}
.st-results-table{background:var(--st-panel);border-radius:var(--st-r);padding:calc(8*var(--u));align-self:start;max-height:100%;animation:var(--st-in) var(--st-t) .7s var(--st-ease) both}
.st-results:not([data-table]) .st-awards{grid-template-columns:minmax(0,1fr);align-self:center}
.st-results:not([data-table]):not([data-awards]) .st-results-b{grid-template:"p" minmax(0,1fr)/minmax(0,1fr)}
.st-results-f{display:flex;align-items:center;justify-content:flex-end;gap:calc(12*var(--u))}
.st[data-form=tall] .st-results-in{padding-inline:calc(var(--il) + 12*var(--u)) calc(var(--ir) + 12*var(--u));gap:calc(8*var(--u))}
.st[data-form=tall] .st-results-t{font-size:calc(42*var(--u)*var(--st-dk)*var(--fit,1))}
.st[data-form=tall] .st-results-b{display:flex;flex-direction:column;gap:calc(12*var(--u));overflow:hidden auto;scrollbar-width:none;width:100%}
.st[data-form=tall] .st-results-b>*{flex:none;width:100%;max-height:none}
.st[data-form=tall] .st-podium{height:auto;align-self:center;padding-top:calc(34*var(--u))}
.st[data-form=tall] .st-step-p .st-ava{width:calc(66*var(--u));height:calc(66*var(--u))}
.st[data-form=tall] .st-step[data-place="1"] .st-step-p .st-ava{width:calc(90*var(--u));height:calc(90*var(--u))}
.st[data-form=tall] .st-step[data-place="1"] .st-step-b{height:calc(122*var(--u))}
.st[data-form=tall] .st-step[data-place="2"] .st-step-b{height:calc(95*var(--u))}
.st[data-form=tall] .st-step[data-place="3"] .st-step-b{height:calc(76*var(--u))}
.st[data-form=tall] .st-step-b b{font-size:calc(34*var(--u))}
.st[data-form=tall] .st-award{padding:calc(6*var(--u)) calc(8*var(--u));min-height:calc(54*var(--u));gap:calc(8*var(--u))}
.st[data-form=tall] .st-award-i{width:calc(34*var(--u));height:calc(34*var(--u));font-size:calc(17*var(--u))}
.st[data-form=tall] .st-results-f{flex-wrap:wrap;gap:calc(8*var(--u))}
.st[data-form=tall] .st-results-f .st-status{flex:1 0 100%;text-align:center;font-size:max(13px,calc(13.5*var(--u)))}
.st[data-form=tall] .st-results-f .st-status>span{justify-content:center;margin-inline:.5em}
.st[data-form=tall] .st-results-f .st-xl{flex:1}
.st[data-form=tall] .st-td{width:calc(50*var(--u))}
.st[data-form=short] .st-results-in{padding-top:calc(var(--it) + 2*var(--u));padding-bottom:calc(var(--ib) + 8*var(--u))}
.st[data-form=short] .st-results-t{font-size:calc(34*var(--u)*var(--st-dk)*var(--fit,1))}
.st[data-form=short] .st-results-h p{display:none}
.st[data-form=short] .st-results-in{grid-template:"h s" auto "p s" minmax(0,1fr) "f f" auto/minmax(0,1fr) minmax(0,1.1fr);gap:calc(5*var(--u)) calc(16*var(--u))}
.st[data-form=short] .st-results:not([data-table]):not([data-awards]) .st-results-in{grid-template:"h" auto "p" minmax(0,1fr) "f" auto/minmax(0,1fr)}
.st[data-form=short] .st-results-b{display:contents}
.st[data-form=short] .st-results-h{grid-area:h;width:100%}
.st[data-form=short] :is(.st-podium,.st-results-side){width:100%}
.st[data-form=short] .st-results-f{grid-area:f}
.st[data-form=short] .st-results-side{display:block;overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:none;pointer-events:auto;touch-action:pan-y}
.st[data-form=short] .st-results-side>*+*{margin-top:calc(8*var(--u))}
.st[data-form=short] .st-podium{padding-top:calc(18*var(--u))}
.st[data-form=short] .st-step-p .st-ava{width:calc(46*var(--u));height:calc(46*var(--u))}
.st[data-form=short] .st-step[data-place="1"] .st-step-p .st-ava{width:calc(66*var(--u));height:calc(66*var(--u))}
.st[data-form=short] .st-step-crown{top:calc(-22*var(--u));font-size:calc(26*var(--u))}
.st[data-form=short] .st-step-p{gap:calc(1*var(--u))}
.st[data-form=short] .st-step-p .st-name{font-size:max(12px,calc(14*var(--u)))}
.st[data-form=short] .st-step-who{padding-bottom:calc(3*var(--u))}
.st[data-form=short] .st-step[data-place="1"] .st-step-b{height:calc(76*var(--u))}
.st[data-form=short] .st-step[data-place="2"] .st-step-b{height:calc(52*var(--u))}
.st[data-form=short] .st-step[data-place="3"] .st-step-b{height:calc(38*var(--u))}
.st[data-form=short] .st-step-b{padding-top:calc(4*var(--u));grid-auto-flow:column;justify-content:center;align-items:center;gap:.5em}
.st[data-form=short] .st-step-b b{font-size:calc(26*var(--u))}
.st[data-form=short] .st-award{min-height:calc(48*var(--u));padding-block:calc(4*var(--u))}
.st[data-form=short] .st-award-i{width:calc(32*var(--u));height:calc(32*var(--u));font-size:calc(16*var(--u))}
.st[data-form=short] .st-results-f .st-xl{min-height:46px;font-size:max(15px,calc(17*var(--u)))}

/* loading */
.st-loading-in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(18*var(--u));padding:calc(var(--it) + 12px) 24px calc(var(--ib) + 12px)}
.st-meter{width:min(100%,calc(380*var(--u)));height:calc(16*var(--u));border-radius:99px;background:var(--st-track,rgb(255 255 255/.16));overflow:hidden}
.st-meter i{display:block;height:100%;border-radius:inherit;background:var(--st-accent);transform-origin:0 50%;transition:transform .3s ease-out}
.st-loading-l{display:flex;justify-content:space-between;width:min(100%,calc(380*var(--u)));font-weight:700}
.st-tip{display:flex;align-items:center;gap:.5em;color:var(--st-dim);animation:st-rise .4s var(--st-ease) both;text-align:center}
.st-tip .st-pic{color:var(--st-accent)}
`;

/* ------------------------------------------------------------------ HUD */

const hud = `
.st-hud{transition:opacity .2s}
.st[data-screen] .st-hud,.st[data-screen] .st-world,.st[data-nohud] .st-hud{opacity:0;visibility:hidden}
.st-hud{inset:var(--it) var(--ir) var(--ib) var(--il);display:grid;gap:calc(8*var(--u)) calc(12*var(--u));padding:calc(10*var(--u)) calc(14*var(--u)) calc(14*var(--u));grid-template:"tl t tr" auto "l c r" minmax(0,1fr) "bl b br" auto/minmax(0,1fr) auto minmax(0,1fr)}
.st-slot{display:flex;flex-direction:column;gap:calc(8*var(--u));color:var(--st-hud-ink);min-width:0;max-width:100%}
.st-slot[data-at=top-left]{grid-area:tl;grid-row:1/3;align-items:flex-start}
.st-slot[data-at=top]{grid-area:t;align-items:center}
.st-slot[data-at=top-right]{grid-area:tr;grid-row:1/3;align-items:flex-end}
.st-slot[data-at=left]{grid-area:l;grid-row:1/-1;align-self:center;align-items:flex-start}
.st-slot[data-at=center]{grid-area:c;grid-row:1/-1;align-self:center;align-items:center}
.st-slot[data-at=right]{grid-area:r;grid-row:2;align-self:end;align-items:flex-end}
.st-slot[data-at=bottom-left]{grid-area:bl;align-self:end;align-items:flex-start}
.st-slot[data-at=bottom]{grid-area:b;align-self:end;align-items:center;flex-direction:column-reverse}
.st-slot[data-at=bottom-right]{grid-area:br;align-self:end;justify-self:end;flex-flow:row wrap-reverse;justify-content:flex-end;align-items:flex-end;gap:calc(22*var(--u)) calc(10*var(--u));padding-top:calc(18*var(--u))}
.st[data-form=tall] .st-hud{padding-inline:calc(10*var(--u));grid-template:"t t" auto "tl tr" minmax(0,1fr) "b b" auto "bl br" auto/minmax(0,1fr) minmax(0,1fr)}
.st[data-form=tall] :is(.st-slot[data-at=top-left],.st-slot[data-at=top-right]){grid-row:2}
.st[data-form=tall] .st-slot[data-at=left]{grid-column:1;grid-row:1/-1}
.st[data-form=tall] .st-slot[data-at=center]{grid-column:1/-1;grid-row:1/-1}
.st[data-form=tall] .st-slot[data-at=right]{grid-column:2}
.st[data-form=tall] .st-slot[data-at=bottom-right]{grid-column:1/-1}
.st[data-form=tall][data-touch="1"] .st-hud{grid-template-rows:auto minmax(0,1fr) auto minmax(calc(186*var(--u)),auto)}
/* Small phones: the right column is full with map and feed, so the combo moves to the left. */
@media (max-height:680px){.st[data-form=tall] .st-slot[data-at=right]{grid-column:1;align-items:flex-start}.st[data-form=tall] .st-feed-l:nth-last-child(n+3){display:none}}
.st[data-form=short] .st-slot[data-at=right]{padding-inline-end:calc(150*var(--u))}
.st[data-form=short] .st-slot[data-at=top-right]{flex-flow:row-reverse wrap;align-items:flex-start;align-content:flex-start}
.st[data-form=short] .st-slot[data-at=top-right]>.st-feed{flex:0 0 100%}
.st-slot>.st-map{order:-3}.st-slot>.st-tools{order:-2}.st-slot>.st-counter{order:-1}
.st-tools{display:flex;gap:calc(8*var(--u))}
.st-tools:empty{display:none}
.st-surface,.st-timer,.st-side,.st-gauge,.st-counter,.st-rank-r,.st-feed-l,.st-hint,.st-banner,.st-prog,.st-crowd{background:var(--st-hud);color:var(--st-hud-ink)}
.st-bug{display:flex;align-items:stretch;justify-content:center;gap:calc(4*var(--u));font-family:var(--st-display);font-weight:var(--st-dw)}
.st-timer{display:grid;place-content:center;justify-items:center;min-width:calc(96*var(--u));padding:calc(5*var(--u)) calc(14*var(--u));border-radius:var(--st-r2);line-height:1.05;order:0}
.st-timer-v{font-size:calc(27*var(--u));font-weight:inherit;font-variant-numeric:tabular-nums;font-feature-settings:"tnum";display:block;white-space:nowrap}
.st-timer-l{font:700 max(10px,calc(11*var(--u)))/1.1 var(--st-body);opacity:.75}
.st-timer-l:empty{display:none}
.st-timer[data-hot] .st-timer-v{color:var(--st-bad)}
.st-side{display:flex;align-items:center;gap:calc(8*var(--u));padding:calc(4*var(--u)) calc(12*var(--u));border-radius:var(--st-r2);min-width:calc(58*var(--u));justify-content:flex-end}
.st-side[data-end]{flex-direction:row-reverse}
.st-side-i:empty{display:none}
.st-side-i{display:grid;font-size:calc(18*var(--u))}
.st-side-n{font:750 max(12px,calc(14*var(--u)))/1.1 var(--st-body);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:calc(120*var(--u))}
.st-side-n:empty{display:none}
.st-side-v{font-size:calc(27*var(--u));font-weight:inherit;min-width:.7em;text-align:center;font-variant-numeric:tabular-nums}
.st-side{background:var(--c);color:var(--k,#fff)}
.st-side-n,.st-side-v{text-shadow:${EDGE}}
.st[data-form=tall] :is(.st-timer-v,.st-side-v){font-size:calc(22*var(--u))}
.st[data-form=tall] .st-timer{min-width:calc(76*var(--u));padding-inline:calc(9*var(--u))}
.st[data-form=tall] .st-side{min-width:calc(46*var(--u));padding-inline:calc(9*var(--u))}
.st[data-form=tall] .st-side-n{display:none}
.st-rank{position:relative;width:calc(188*var(--u));height:calc(var(--rows,1)*31*var(--u))}
.st-rank-r{position:absolute;left:0;right:0;height:calc(28*var(--u));display:flex;align-items:center;gap:calc(7*var(--u));padding-inline:calc(4*var(--u)) calc(9*var(--u));border-radius:calc(var(--st-r2)*.6);transform:translateY(calc(var(--y)*31*var(--u)));transition:transform .4s var(--st-spring),opacity .2s;font-size:max(12px,calc(13.5*var(--u)))}
.st-rank-p{display:grid;place-items:center;width:calc(20*var(--u));height:calc(20*var(--u));border-radius:calc(var(--st-r2)*.45);background:var(--c);color:var(--k,#fff);font-weight:850;font-size:.86em;flex:none}
.st-rank-n{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}
.st-rank-v{font-variant-numeric:tabular-nums;font-weight:850}
.st-rank-r[data-me]{box-shadow:inset 0 0 0 max(1.5px,calc(2*var(--u))) var(--st-accent)}
.st-rank-r[data-dead]{opacity:.5}
.st[data-form=tall] .st-rank{width:calc(122*var(--u));height:calc(var(--rows,1)*26*var(--u))}
.st[data-form=tall] .st-rank-r{height:calc(23*var(--u));transform:translateY(calc(var(--y)*26*var(--u)));gap:calc(5*var(--u));padding-inline-end:calc(6*var(--u));font-size:max(11px,calc(12*var(--u)))}
.st[data-form=tall] .st-rank-p{width:calc(16*var(--u));height:calc(16*var(--u))}
.st-gauge{display:flex;align-items:center;gap:calc(7*var(--u));width:calc(238*var(--u));padding:calc(5*var(--u)) calc(9*var(--u)) calc(5*var(--u)) calc(6*var(--u));border-radius:var(--st-r2)}
.st-gauge-i{color:${deep('var(--c)')};font-size:calc(17*var(--u));display:grid}.st-gauge-i:empty{display:none}
.st-gauge-b{position:relative;flex:1;height:calc(17*var(--u));border-radius:calc(var(--st-r2)*.5);overflow:hidden;background:rgb(0 0 0/.42)}
.st-gauge-b>i{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(var(--v));background:var(--c);transition:transform .12s linear}
.st-gauge-b>.st-gauge-g{background:#fff;opacity:.75;transition:transform .55s .22s ease-out}
.st-gauge-f::after{content:"";position:absolute;inset:0 0 52%;background:rgb(255 255 255/.3)}
.st-gauge-l{position:absolute;inset:0;display:flex;align-items:center;padding-inline:.6em;font-size:max(10px,calc(11*var(--u)));font-weight:800;font-style:normal;color:#fff;text-shadow:0 0 2px var(--st-edge,rgb(0 0 0/.8)),0 1px 2px var(--st-edge,rgb(0 0 0/.8))}
.st-gauge-v{min-width:1.9em;text-align:end;font-variant-numeric:tabular-nums;font-weight:850}
.st-gauge-v:empty{display:none}
.st-gauge[data-low]{animation:st-low .7s ease-in-out infinite alternate}
.st-gauge[data-low] .st-gauge-f{background:var(--st-bad)}
.st[data-form=tall] .st-gauge{width:calc(158*var(--u))}
.st[data-form=short] .st-gauge{width:calc(190*var(--u))}
.st-pips{display:flex;gap:calc(4*var(--u));font-size:calc(22*var(--u));filter:drop-shadow(0 0 1px rgb(0 0 0/.9)) drop-shadow(0 2px 2px rgb(0 0 0/.45))}
.st-pip{color:rgb(0 0 0/.45)}.st-pip[data-on]{color:var(--c)}
.st-counter{display:flex;align-items:center;gap:calc(7*var(--u));padding:calc(4*var(--u)) calc(12*var(--u)) calc(4*var(--u)) calc(8*var(--u));border-radius:99px;min-height:calc(34*var(--u));font-weight:800}
.st-counter-i{color:${deep('var(--c,var(--st-accent))')};font-size:calc(19*var(--u));display:grid}.st-counter-i:empty{display:none}
.st-counter-v{font-size:calc(19*var(--u));font-variant-numeric:tabular-nums;line-height:1}
.st-counter-l{opacity:.75;font-size:max(11px,calc(12*var(--u)));font-weight:700}.st-counter-l:empty{display:none}
.st-ab{position:relative;width:max(52px,calc(60*var(--u)));height:max(52px,calc(60*var(--u)));border-radius:var(--st-rab,50%);background:var(--st-hud);color:var(--st-hud-ink);display:grid;place-items:center;touch-action:none!important;transition:transform .1s;flex:none}
.st-ab[data-big]{width:max(74px,calc(84*var(--u)));height:max(74px,calc(84*var(--u)))}
.st-ab[data-down]{transform:scale(.9)}
.st-ab-i{display:grid;font-size:calc(25*var(--u));color:${deep('var(--c,var(--st-hud-ink))')};position:relative}
.st-ab[data-big] .st-ab-i{font-size:calc(35*var(--u))}
.st-ab-c{position:absolute;inset:0;border-radius:inherit;background:conic-gradient(rgb(0 0 0/.62) calc(var(--v,0)*360deg),transparent 0);opacity:0;pointer-events:none;z-index:1}
.st-ab[data-cool] .st-ab-c{opacity:1}
.st-ab[data-cool] .st-ab-i{opacity:.45}
.st-ab-s{position:absolute;font-size:calc(22*var(--u));font-weight:850;font-variant-numeric:tabular-nums;z-index:2;text-shadow:0 1px 3px #000}
.st-ab-l{position:absolute;bottom:calc(100% + 3*var(--u));left:50%;transform:translateX(-50%);font-size:max(10.5px,calc(11.5*var(--u)));font-weight:750;white-space:nowrap;text-shadow:0 1px 2px #000,0 0 5px rgb(0 0 0/.7);color:#fff}
.st-ab-k{position:absolute;bottom:calc(-5*var(--u));left:50%;transform:translateX(-50%);display:grid;place-items:center;min-width:calc(21*var(--u));height:calc(19*var(--u));padding:0 calc(5*var(--u));border-radius:calc(6*var(--u));background:#fff;color:#15131f;font:800 max(10px,calc(11*var(--u)))/1 var(--st-body);z-index:2;white-space:nowrap}
.st-ab-k:empty,.st-ab-n:empty,.st-ab-s:empty,.st-ab-l:empty{display:none}
.st[data-touch="1"] .st-ab-k{display:none}
.st-ab-n{position:absolute;top:calc(-4*var(--u));inset-inline-end:calc(-4*var(--u));display:grid;place-items:center;min-width:calc(22*var(--u));height:calc(22*var(--u));padding:0 calc(4*var(--u));border-radius:99px;background:var(--st-accent);color:var(--st-on);font-size:max(11px,calc(13*var(--u)));font-weight:850;z-index:2}
.st-ab[data-off]{opacity:.5;filter:saturate(.3)}
.st-ab[data-active]{box-shadow:0 0 0 max(3px,calc(3.5*var(--u))) var(--st-accent)}
.st-map{padding:calc(4*var(--u));background:var(--st-hud);border-radius:calc(var(--st-r2) + 4*var(--u));line-height:0}
.st-map canvas{display:block;border-radius:var(--st-r2)}
.st-map[data-shape=round],.st-map[data-shape=round] canvas{border-radius:50%}
.st-crowd{display:flex;align-items:center;gap:calc(5*var(--u));padding:calc(4*var(--u)) calc(6*var(--u));border-radius:99px}
.st-crowd-p{display:flex;align-items:center;gap:calc(3*var(--u));position:relative;font-size:max(12px,calc(13*var(--u)))}
.st-crowd .st-ava{width:calc(26*var(--u));height:calc(26*var(--u));transition:filter .3s}
.st-crowd-p[data-dead]{opacity:.62}.st-crowd-p[data-dead] .st-ava{filter:grayscale(.9) brightness(.75)}
.st-crowd-p[data-away]{opacity:.4}
.st-crowd-p[data-me] .st-ava{box-shadow:0 0 0 2px var(--st-accent)}
.st-combo{display:grid;justify-items:center;line-height:1;color:color-mix(in oklch,var(--st-bad) calc(var(--heat)*100%),var(--st-accent));font-family:var(--st-display);filter:drop-shadow(0 3px 3px rgb(0 0 0/.5));margin-inline-end:calc(8*var(--u))}
.st-combo-v{font-size:calc(58*var(--u));font-weight:var(--st-dw)}
.st-combo-l{font-size:calc(17*var(--u));color:#fff}
.st-combo-t{width:calc(96*var(--u));height:calc(6*var(--u));border-radius:99px;background:currentColor;margin-top:calc(7*var(--u));transform-origin:50% 50%}
.st[data-form=tall] .st-combo-v,.st[data-form=short] .st-combo-v{font-size:calc(44*var(--u))}
.st-prog{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:calc(5*var(--u)) calc(8*var(--u));min-width:calc(230*var(--u));padding:calc(8*var(--u)) calc(13*var(--u)) calc(10*var(--u));border-radius:var(--st-r2);font-weight:750}
.st-prog-i{color:${deep('var(--c)')};display:grid}.st-prog-i:empty{display:none}
.st-prog-l:empty{display:none}
.st-prog-b{grid-column:1/-1;height:calc(11*var(--u));border-radius:99px;background:rgb(0 0 0/.45);overflow:hidden}
.st-prog-b i{display:block;height:100%;border-radius:inherit;background:var(--c);transform-origin:0 50%;transform:scaleX(var(--v,0));transition:transform .1s linear}
.st-flash,.st-edge{position:absolute;inset:0;opacity:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 38%,color-mix(in srgb,var(--c,var(--st-bad)) 78%,transparent) 108%)}
.st-edge{transition:opacity .3s;--c:var(--st-bad)}
.st-flash-a{position:absolute;inset:0;margin:auto;width:calc(330*var(--u));height:calc(330*var(--u));opacity:0;background:conic-gradient(from -28deg,var(--c) 56deg,transparent 0);border-radius:50%;-webkit-mask:radial-gradient(circle,transparent 60%,#000 62%,#000 67%,transparent 70%);mask:radial-gradient(circle,transparent 60%,#000 62%,#000 67%,transparent 70%)}
.st-feed{display:grid;gap:calc(5*var(--u));justify-items:end}
.st-feed-l{display:flex;align-items:center;gap:calc(7*var(--u));padding:calc(4*var(--u)) calc(10*var(--u));border-radius:calc(var(--st-r2)*.7);font-size:max(12px,calc(13.5*var(--u)));font-weight:700;max-width:calc(290*var(--u));white-space:nowrap;animation:st-slide .3s var(--st-spring) both}
.st-feed-l>*{overflow:hidden;text-overflow:ellipsis}
.st-feed-l>.st-pic{overflow:visible;color:${deep('var(--c,var(--st-hud-ink))')};font-size:1.1em}
.st-feed-n{color:color-mix(in srgb,var(--c) 72%,#fff);font-weight:800}
.st-feed-l[data-me]{box-shadow:inset 0 0 0 max(1.5px,calc(2*var(--u))) var(--st-accent)}
.st[data-form=short] .st-feed-l{max-width:calc(210*var(--u))}
.st[data-form=tall] .st-feed-l{max-width:100%;padding-inline:calc(7*var(--u));gap:calc(5*var(--u))}
.st-hint{max-width:min(100%,calc(560*var(--u)));padding:calc(8*var(--u)) calc(16*var(--u));border-radius:99px;font-weight:700;text-align:center;animation:st-rise .3s var(--st-ease) both}
.st-hint span{animation:st-fade .25s ease-out both}
.st-banner{position:relative;display:flex;align-items:center;gap:calc(9*var(--u));padding:calc(6*var(--u)) calc(15*var(--u));border-radius:var(--st-r2);overflow:hidden;animation:st-drop .34s var(--st-spring) both;max-width:calc(420*var(--u))}
.st-banner>.st-pic{color:${deep('var(--c)')};font-size:calc(18*var(--u))}
.st-banner-t{display:grid;line-height:1.2;animation:st-fade .3s both}
.st-banner-t b{font-weight:800}
.st-banner-t small{font-size:max(11px,calc(12.5*var(--u)));opacity:.8}
.st-banner-p{position:absolute;left:0;right:0;bottom:0;height:calc(4*var(--u));background:rgb(0 0 0/.35)}
.st-banner-p i{display:block;height:100%;background:var(--c);transform-origin:0 50%;transition:transform .25s ease-out}
.st-board-b,.st-emote-b{background:var(--st-hud);color:var(--st-hud-ink);border-radius:50%}
.st[data-touch="0"] .st-board-b{display:none}
.st-emote-b .st-kbd{position:absolute;bottom:calc(-7*var(--u));left:50%;transform:translateX(-50%);margin:0;background:#fff;color:#15131f;font-size:max(10px,calc(11*var(--u)));box-shadow:none}
.st[data-touch="1"] .st-emote-b .st-kbd{display:none}

/* emote wheel */
.st-wheel{position:absolute;inset:0;display:grid;place-items:center;pointer-events:auto;background:radial-gradient(circle,rgb(5 6 18/.5),transparent calc(300*var(--u)));animation:st-fade .12s both}
.st-wheel[data-out]{animation:st-out .15s both;pointer-events:none}
.st-wheel-r{position:relative;width:calc(270*var(--u));height:calc(270*var(--u))}
.st-wheel-i{position:absolute;left:50%;top:50%;width:calc(70*var(--u));height:calc(70*var(--u));margin:calc(-35*var(--u));border-radius:50%;background:var(--st-hud);color:var(--st-hud-ink);display:grid;place-items:center;transform:rotate(var(--a)) translateY(calc(-104*var(--u))) rotate(calc(var(--a)*-1));transition:scale .14s var(--st-spring);animation:st-petal .3s calc(var(--i)*.018s) var(--st-spring) backwards}
.st-wheel-i>.st-pic{font-size:calc(34*var(--u))}
.st-wheel-i small{position:absolute;top:calc(100% - 9*var(--u));padding:0 .5em;border-radius:99px;background:#15131f;color:#fff;font-size:max(10px,calc(11*var(--u)));font-weight:750;white-space:nowrap}
.st-wheel-i .st-kbd{position:absolute;top:calc(-4*var(--u));inset-inline-start:calc(-2*var(--u));background:#fff;color:#15131f;font-size:max(10px,calc(11*var(--u)));margin:0;box-shadow:none}
.st[data-touch="1"] .st-wheel-i .st-kbd{display:none}
.st-wheel-f{background:var(--st-accent)}
.st-wheel-f>.st-pic{width:92%;height:92%}
.st-wheel-i[data-on],.st-wheel-i:hover{scale:1.22;z-index:1}

/* world */
.st-world>*{position:absolute;left:0;top:0;pointer-events:none}
.st-ptr{width:0;height:0;display:grid;place-items:center;color:var(--c)}
.st-ptr-a{position:absolute;width:calc(50*var(--u));height:calc(50*var(--u));margin:calc(-25*var(--u));left:0;top:0;display:none}
.st-ptr[data-out] .st-ptr-a{display:block}
.st-ptr-a::before{content:"";position:absolute;right:calc(-7*var(--u));top:50%;margin-top:calc(-9*var(--u));border:calc(9*var(--u)) solid transparent;border-inline-start-color:var(--c);border-left:calc(12*var(--u)) solid var(--c);border-right:0;filter:drop-shadow(0 1px 2px rgb(0 0 0/.6))}
.st-ptr-i{position:absolute;display:grid;place-items:center;width:calc(36*var(--u));height:calc(36*var(--u));left:calc(-18*var(--u));top:calc(-18*var(--u));border-radius:50%;background:var(--c);color:var(--k,#fff);font-size:calc(17*var(--u));box-shadow:0 2px 6px rgb(0 0 0/.45)}
.st-ptr-i:empty{width:calc(12*var(--u));height:calc(12*var(--u));left:calc(-6*var(--u));top:calc(-6*var(--u))}
.st-ptr-l{position:absolute;top:calc(20*var(--u));left:0;transform:translateX(-50%);white-space:nowrap;font-size:max(11px,calc(12*var(--u)));font-weight:800;color:#fff;text-shadow:0 1px 2px #000,0 0 4px #000}
.st-tag{display:grid;justify-items:center;gap:3px;will-change:transform;transform-origin:50% 100%}
.st-tag-n{font-size:max(12px,calc(13*var(--u)));font-weight:800;color:color-mix(in srgb,var(--c) 72%,#fff);white-space:nowrap;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 1px #000}
.st-tag[data-me] .st-tag-n{color:#fff}
.st-tag-h{position:relative;width:calc(46*var(--u));height:calc(6*var(--u));border-radius:99px;background:rgb(0 0 0/.6);overflow:hidden;box-shadow:0 0 0 1.5px rgb(0 0 0/.55)}
.st-tag-h::after{content:"";position:absolute;inset:0;background:var(--c);transform-origin:0 50%;transform:scaleX(var(--v,1));transition:transform .15s}
.st-aim{--c:#fff;left:50%!important;top:50%!important;width:0;height:0;filter:drop-shadow(0 0 1.5px rgb(0 0 0/.9))}
.st-aim>i{position:absolute;background:var(--c);left:-1px;top:-5px;width:2px;height:10px;transition:transform .06s linear}
.st-aim>i:nth-child(1){transform:translateY(calc(-5px - var(--s)))}
.st-aim>i:nth-child(2){transform:translateY(calc(5px + var(--s)))}
.st-aim>i:nth-child(3){transform:rotate(90deg) translateY(calc(-5px - var(--s)))}
.st-aim>i:nth-child(4){transform:rotate(90deg) translateY(calc(5px + var(--s)))}
.st-aim:is([data-kind=dot],[data-kind=circle])>i{display:none}
.st-aim[data-kind=dot]::before,.st-aim[data-kind=circle]::before{content:"";position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:50%;background:var(--c)}
.st-aim[data-kind=circle]::after{content:"";position:absolute;inset:calc(-13px - var(--s));border:2px solid var(--c);border-radius:50%;opacity:.85}
.st-aim-h{position:absolute;opacity:0;left:-13px;top:-13px;width:26px;height:26px;background:linear-gradient(45deg,transparent calc(50% - 1.5px),#fff 0 calc(50% + 1.5px),transparent 0),linear-gradient(-45deg,transparent calc(50% - 1.5px),#fff 0 calc(50% + 1.5px),transparent 0);-webkit-mask:radial-gradient(circle,transparent 6px,#000 6.5px);mask:radial-gradient(circle,transparent 6px,#000 6.5px)}
.st-aim-h[data-kind=crit]{filter:sepia(1) saturate(9) hue-rotate(350deg)}
.st-aim-h[data-kind=kill]{filter:brightness(.6) sepia(1) saturate(12) hue-rotate(-30deg)}
.st-bubble{width:0;height:0;z-index:2}
.st-bubble-in{position:absolute;left:0;bottom:calc(12*var(--u));transform:translateX(-50%);transform-origin:0 100%;width:max-content;max-width:calc(200*var(--u));padding:calc(7*var(--u)) calc(13*var(--u));border-radius:calc(16*var(--u));background:var(--c,#fff);color:var(--k,#17142a);font-weight:700;text-align:center;line-height:1.25;box-shadow:0 3px 10px rgb(0 0 0/.3)}
.st-bubble-in::after{content:"";position:absolute;left:50%;top:calc(100% - 1px);margin-left:calc(-8*var(--u));border:calc(8*var(--u)) solid transparent;border-top-color:var(--c,#fff);border-bottom:0}
.st-bubble[data-icon] .st-bubble-in{font-size:calc(34*var(--u));padding:calc(6*var(--u)) calc(9*var(--u));line-height:1.1}
.st-bubble[data-out]{opacity:0;transition:opacity .16s}
.st-pop{font-family:var(--st-display);font-weight:var(--st-dw);font-size:calc(25*var(--u)*var(--st-dk));color:var(--c);white-space:nowrap;text-shadow:0 2px 0 rgb(0 0 0/.55),0 0 5px rgb(0 0 0/.55);will-change:transform,opacity}
.st-pop[data-big]{font-size:calc(38*var(--u)*var(--st-dk))}
`;

const motion = `
@keyframes st-fade{from{opacity:0}}
@keyframes st-out{to{opacity:0}}
@keyframes st-rise{from{opacity:0;transform:translateY(16px)}}
@keyframes st-up{to{opacity:0;transform:translateY(-14px)}}
@keyframes st-drop{from{opacity:0;transform:translateY(-18px) scale(.94)}}
@keyframes st-slide{from{opacity:0;transform:translateX(26px)}}
@keyframes st-pop{from{opacity:0;transform:scale(.6)}}
@keyframes st-boing{0%{opacity:0;transform:scale(.55) rotate(-5deg)}100%{transform:none}}
@keyframes st-jelly{0%{opacity:0;transform:scale(.6,.4)}35%{opacity:1;transform:scale(1.1,.88)}58%{transform:scale(.95,1.07)}78%{transform:scale(1.02,.98)}100%{transform:none}}
@keyframes st-unfurl{0%{opacity:0;transform:scaleY(.2)}45%{opacity:1}100%{transform:none}}
@keyframes st-blocks{0%{opacity:0;transform:translateY(24px)}1%{opacity:1}100%{transform:none}}
@keyframes st-glitch{0%{opacity:0;transform:translateX(-26px) skewX(-14deg)}40%{opacity:1;transform:translateX(5px) skewX(5deg)}60%{opacity:.5}70%{opacity:1;transform:translateX(-2px)}100%{transform:none}}
@keyframes st-pulse{50%{transform:scale(1.035)}}
@keyframes st-turn{to{transform:rotate(360deg)}}
@keyframes st-drift{from{transform:scale(1.03)}to{transform:scale(1.12) translate(1.5%,-1.5%)}}
@keyframes st-stamp{from{transform:scale(1.9);opacity:0}}
@keyframes st-hero{from{opacity:0;transform:translateX(40px) scale(.86)}}
@keyframes st-card{from{opacity:0;transform:translateX(30px)}}
@keyframes st-fill{from{transform:scaleX(0)}}
@keyframes st-low{to{filter:brightness(1.45)}}
@keyframes st-count{0%{opacity:0;transform:scale(2.3)}16%{opacity:1;transform:scale(.94)}26%,72%{opacity:1;transform:none}100%{opacity:0;transform:scale(.7)}}
@keyframes st-ring{from{opacity:.9;transform:scale(.3)}to{opacity:0;transform:scale(1.35)}}
@keyframes st-letter{from{opacity:0;transform:translateY(.5em) scale(.6)}}
@keyframes st-grow{from{transform:scaleY(0)}}
@keyframes st-land{from{opacity:0;transform:translateY(-60px) scale(.7)}}
@keyframes st-crown{from{opacity:0;transform:translateY(-40px) rotate(-30deg)}}
@keyframes st-award{from{opacity:0;transform:scale(.6)}}
@keyframes st-petal{from{opacity:0;scale:.2}}
@keyframes st-bob{50%{transform:translateY(-6px)}}
.st-word .st-l{animation:st-letter .5s calc(var(--i)*.035s) var(--st-spring) both}
.st-big .st-l{animation:none}
@media (prefers-reduced-motion:reduce){.st *,.st *::before,.st *::after{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
@media (forced-colors:active){.st-btn,.st-choice,.st-icon{border:1px solid ButtonText}}
`;

/* ---------------------------------------------------------------- skins */

const grain = (color, o) => svg(180, 180, '<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ' + color.join(' 0 0 0 0 ') + ' 0 0 0 ' + o + ' 0"/></filter><rect width="180" height="180" filter="url(#n)"/>');

/* Aurora light, frosted panels, tight modern type, calm floating motion. */
const glass = `
.st[data-skin=glass]{--st-t:.62s;--st-panel:linear-gradient(155deg,rgb(255 255 255/.18),rgb(255 255 255/.06));--st-panel2:rgb(255 255 255/.1);--st-hud:rgb(12 17 42/.66);--st-r:calc(26*var(--u));--st-r2:calc(16*var(--u));--st-rb:99px;--st-ds:-.045em;--st-dw:850;--st-on:#071b2b;
--st-display:"SF Pro Display","Segoe UI Variable Display","Segoe UI",Inter,Roboto,system-ui,sans-serif}
[data-skin=glass] :is(.st-col,.st-choose,.st-panel,.st-award,.st-results-table){-webkit-backdrop-filter:blur(26px) saturate(1.5);backdrop-filter:blur(26px) saturate(1.5);box-shadow:inset 0 1px 0 rgb(255 255 255/.34),inset 0 0 0 1px rgb(255 255 255/.13),0 calc(18*var(--u)) calc(50*var(--u)) rgb(3 5 28/.38)}
[data-skin=glass] :is(.st-modal-in,.st-link-in,.st-board>.st-panel){background:linear-gradient(155deg,rgb(66 74 128/.82),rgb(26 28 68/.88))}
[data-skin=glass] .st-primary{color:color-mix(in srgb,var(--st-accent) 18%,#04101c);background:linear-gradient(180deg,#fff,color-mix(in srgb,var(--st-accent) 72%,#fff));box-shadow:0 calc(10*var(--u)) calc(30*var(--u)) color-mix(in srgb,var(--st-accent) 38%,transparent),inset 0 1px 0 #fff;overflow:hidden}
[data-skin=glass] .st-primary::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 38%,rgb(255 255 255/.85) 50%,transparent 62%);transform:translateX(-100%);animation:st-sheen 4.2s ease-in-out infinite}
@keyframes st-sheen{0%,62%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
[data-skin=glass] :is(.st-second,.st-icon,.st-invite,.st-join){background:rgb(255 255 255/.15);box-shadow:inset 0 1px 0 rgb(255 255 255/.3),inset 0 0 0 1px rgb(255 255 255/.12)}
[data-skin=glass] .st-person[data-me],[data-skin=glass] .st-thumb[aria-checked=true]{box-shadow:inset 0 0 0 max(1.5px,calc(2*var(--u))) var(--st-accent),0 0 calc(24*var(--u)) color-mix(in srgb,var(--st-accent) 30%,transparent)}
[data-skin=glass] .st-thumb[aria-checked=true]{transform:translateY(calc(-3*var(--u)))}
[data-skin=glass] :is(.st-logo-text,.st-results-t) .st-l{background:linear-gradient(176deg,#fff 34%,color-mix(in srgb,var(--st-accent) 66%,#fff) 84%);-webkit-background-clip:text;background-clip:text;color:transparent;padding:0 .045em .1em;margin:0 -.045em -.1em}
[data-skin=glass] .st-logo-text .st-word{filter:drop-shadow(0 calc(12*var(--u)) calc(30*var(--u)) rgb(6 8 40/.55))}
[data-skin=glass] :is(.st-timer,.st-gauge,.st-counter,.st-rank-r,.st-feed-l,.st-hint,.st-banner,.st-prog,.st-crowd,.st-ab,.st-toast,.st-map,.st-board-b,.st-emote-b){box-shadow:inset 0 0 0 1px rgb(255 255 255/.16),inset 0 1px 0 rgb(255 255 255/.16)}
[data-skin=glass] .st-rank-r[data-me],[data-skin=glass] .st-feed-l[data-me]{box-shadow:inset 0 0 0 max(1.5px,calc(2*var(--u))) var(--st-accent)}
[data-skin=glass] :is(.st-board-b,.st-emote-b){background:var(--st-hud)}
[data-skin=glass] .st-gauge-b,[data-skin=glass] .st-prog-b{border-radius:99px}
[data-skin=glass] .st-gauge{border-radius:99px;padding-inline:calc(11*var(--u))}
[data-skin=glass] .st-ab[data-active]{box-shadow:0 0 0 max(3px,calc(3.5*var(--u))) var(--st-accent),0 0 calc(26*var(--u)) var(--st-accent)}
[data-skin=glass] .st-step-b small{text-shadow:inherit}
[data-skin=glass] .st-step-b{color:#fff;text-shadow:0 1px 4px rgb(4 6 30/.6);background:linear-gradient(color-mix(in srgb,color-mix(in srgb,var(--c) 78%,#0a1036) 82%,transparent),color-mix(in srgb,var(--c) 18%,rgb(10 16 54/.3)));box-shadow:inset 0 1px 0 rgb(255 255 255/.6),inset 0 0 0 1px rgb(255 255 255/.12)}
[data-skin=glass] .st-big .st-word{background:linear-gradient(#fff 30%,var(--st-accent));-webkit-background-clip:text;background-clip:text;color:transparent;padding:.05em .1em}
[data-skin=glass] .st-announce .st-word{color:#fff;text-shadow:0 1px 3px rgb(4 6 30/.6),0 0 calc(40*var(--u)) var(--c),0 2px 14px rgb(4 6 30/.6)}
[data-skin=glass] .st-announce-s{padding:.3em 1em;border-radius:99px;background:var(--st-hud)}
[data-skin=glass] .st-bg-skin i:nth-child(-n+3){width:calc(var(--w)*.5 + var(--h)*.6);height:calc(var(--w)*.5 + var(--h)*.6);border-radius:50%;opacity:.8;animation:st-float 19s ease-in-out infinite alternate}
[data-skin=glass] .st-bg-skin i:nth-child(1){left:-18%;top:-46%;background:radial-gradient(circle,color-mix(in srgb,var(--st-accent) 78%,transparent),transparent 66%);opacity:.55}
[data-skin=glass] .st-bg-skin i:nth-child(2){right:-20%;top:-14%;background:radial-gradient(circle,color-mix(in srgb,var(--st-accent2) 88%,transparent),transparent 66%);animation-duration:25s;animation-direction:alternate-reverse}
[data-skin=glass] .st-bg-skin i:nth-child(3){left:14%;bottom:-62%;background:radial-gradient(circle,rgb(214 82 255/.62),transparent 66%);animation-duration:29s}
[data-skin=glass] .st-bg-skin i:nth-child(4){inset:0;background:${grain([1, 1, 1], 0.16)};opacity:.5;mix-blend-mode:overlay}
@keyframes st-float{to{transform:translate(9%,8%) scale(1.16)}}
`;

/* Thick ink, flat colour, halftone dots, hard shadows, everything pops. */
const comic = `
.st[data-skin=comic]{--st-accent:#ffd91a;--st-accent2:#ff3d5a;--st-on:#17131f;--st-bg:#19b9ff;--st-bg2:#0b7be6;--st-ink:#17131f;--st-dim:#5d576c;--st-line:#17131f;--st-panel:#fff;--st-panel2:#fff;--st-hud:#fff;--st-hud-ink:#17131f;--st-track:#d9d4e4;--st-focus:#ff3d5a;--st-gold:#ffc21a;--st-rim:drop-shadow(1.2px 0 0 var(--st-line)) drop-shadow(-1.2px 0 0 var(--st-line)) drop-shadow(0 1.2px 0 var(--st-line)) drop-shadow(0 -1.2px 0 var(--st-line));--st-halo:transparent;
--st-good:#16b957;--st-bad:#ff2f4b;--st-warn:#ff8a00;--st-info:#0b8df5;
--st-r:calc(14*var(--u));--st-r2:calc(10*var(--u));--st-rb:calc(11*var(--u));--ln:max(2.5px,calc(3.5*var(--u)));--ln2:max(2px,calc(2.5*var(--u)));
--st-display:Bangers,"Arial Black","Segoe UI Black","Avenir Next Heavy",Impact,Roboto,sans-serif;--st-dw:900;--st-ds:.005em;--st-dt:uppercase;--st-dl:.98;--st-ease:${SPRING};--st-spring:${SPRING};--st-t:.55s;--st-in:st-boing;
--st-body:"Avenir Next","Segoe UI","Trebuchet MS",Roboto,system-ui,sans-serif;--st-scrim:linear-gradient(rgb(10 60 140/.45),rgb(10 60 140/.18) 40%,rgb(10 40 110/.6))}
[data-skin=comic] :is(.st-col,.st-choose,.st-panel,.st-results-table){border:var(--ln) solid var(--st-line);box-shadow:calc(6*var(--u)) calc(6*var(--u)) 0 var(--st-line)}
[data-skin=comic] .st-col::before,[data-skin=comic] .st-choose::before,[data-skin=comic] .st-panel::before{content:"";position:absolute;inset:0;border-radius:calc(var(--st-r) - var(--ln));background:radial-gradient(circle,color-mix(in srgb,var(--st-bg) 60%,transparent) 26%,transparent 30%) 0 0/calc(9*var(--u)) calc(9*var(--u));-webkit-mask:linear-gradient(200deg,#000,transparent 34%);mask:linear-gradient(200deg,#000,transparent 34%);pointer-events:none}
[data-skin=comic] :is(.st-col,.st-choose,.st-panel)>*{position:relative}
[data-skin=comic] .st-modal-x{position:absolute}
[data-skin=comic] .st-btn,[data-skin=comic] .st-icon{border:var(--ln) solid var(--st-line);box-shadow:0 calc(5*var(--u)) 0 var(--st-line);font-family:var(--st-display);text-transform:uppercase;letter-spacing:.03em;background:#fff;margin-bottom:calc(5*var(--u));transition:transform .08s,box-shadow .08s,filter .15s}
[data-skin=comic] .st-icon{border-width:var(--ln2);box-shadow:0 calc(3*var(--u)) 0 var(--st-line);margin-bottom:calc(3*var(--u))}
[data-skin=comic] .st-btn:active:enabled,[data-skin=comic] .st-icon:active:enabled{transform:translateY(calc(4*var(--u)));box-shadow:0 calc(1*var(--u)) 0 var(--st-line)}
[data-skin=comic] .st-btn.st-primary{background:linear-gradient(color-mix(in srgb,var(--st-accent) 62%,#fff) 0 42%,var(--st-accent) 42%)}
[data-skin=comic] .st-btn.st-second{background:linear-gradient(#fff 0 46%,#e9f4ff 46%)}
[data-skin=comic] .st-btn.st-isready{background:linear-gradient(#7df0a4 0 42%,#35d873 42%)}
[data-skin=comic] .st-btn.st-invite{background:var(--st-accent2);color:var(--st-on2,#fff)}
[data-skin=comic] .st-btn.st-small{border-width:var(--ln2);box-shadow:0 calc(3*var(--u)) 0 var(--st-line);margin-bottom:calc(3*var(--u))}
[data-skin=comic] .st-btn.st-ghost{background:#fff;opacity:1}
[data-skin=comic] :is(.st-kick,.st-modal-x){border:0;box-shadow:none;margin:0;background:none}
[data-skin=comic] :is(.st-person,.st-choices .st-choice,.st-choice-guest,.st-toggle,.st-thumb,.st-seg,.st-award,.st-tr:not(.st-th)){border:var(--ln2) solid var(--st-line)}
[data-skin=comic] .st-person[data-me]{background:color-mix(in srgb,var(--st-accent) 55%,#fff)}
[data-skin=comic] .st-ava{border:var(--ln2) solid var(--st-line);border-radius:36%;rotate:-4deg}
[data-skin=comic] .st-person:nth-child(even) .st-ava{rotate:5deg}
[data-skin=comic] .st-ava::before{background:linear-gradient(135deg,rgb(255 255 255/.4) 34%,transparent 35%)}
[data-skin=comic] .st-mark-ready{border:var(--ln2) solid transparent}
[data-skin=comic] .st-person[data-ready] .st-mark-ready{border-color:var(--st-line);rotate:-8deg}
[data-skin=comic] .st-team{border:var(--ln) solid var(--st-line);background:color-mix(in srgb,var(--c) 58%,#fff)}
[data-skin=comic] .st-team-h{font-family:var(--st-display);text-transform:uppercase;font-size:calc(19*var(--u))}
[data-skin=comic] .st-team-n{border:var(--ln2) solid var(--st-line)}
[data-skin=comic] .st-opt h3{font-family:var(--st-display);text-transform:uppercase;font-size:max(14px,calc(16*var(--u)));color:var(--st-ink)}
[data-skin=comic] .st-seat{border-color:var(--st-line);color:var(--st-ink);opacity:.72}
[data-skin=comic] .st-choices .st-choice[aria-checked=true]{background:var(--st-accent);box-shadow:none}
[data-skin=comic] .st-choice-on{color:var(--st-line)}
[data-skin=comic] .st-seg{padding:0;gap:0;overflow:hidden}
[data-skin=comic] .st-seg .st-choice{border-radius:0}
[data-skin=comic] .st-seg .st-choice+.st-choice{border-inline-start:var(--ln2) solid var(--st-line)}
[data-skin=comic] .st-seg .st-choice[aria-checked=true]{box-shadow:none}
[data-skin=comic] .st-thumb{overflow:visible}
[data-skin=comic] .st-thumb[aria-checked=true]{background:color-mix(in srgb,var(--c) 45%,#fff);transform:translateY(calc(-4*var(--u))) rotate(-2.5deg);box-shadow:calc(3*var(--u)) calc(3*var(--u)) 0 var(--st-line)}
[data-skin=comic] .st-switch{border:var(--ln2) solid var(--st-line);height:calc(30*var(--u));width:calc(50*var(--u))}
[data-skin=comic] .st-switch::after{border:var(--ln2) solid var(--st-line);box-shadow:none;top:calc(2*var(--u));inset-inline-start:calc(2*var(--u))}
[data-skin=comic] .st-toggle[aria-checked=true] .st-switch{background:var(--st-good)}
[data-skin=comic] .st-swatch{border:var(--ln2) solid var(--st-line)}[data-skin=comic] .st-swatch::after{inset:calc(-5px - var(--ln2))}
[data-skin=comic] .st-hero-art>i{width:calc(var(--a)*1.3);height:calc(var(--a)*1.3);background:repeating-conic-gradient(color-mix(in srgb,var(--c) 85%,#fff) 0 11.25deg,color-mix(in srgb,var(--c) 45%,#fff) 0 22.5deg);-webkit-mask:radial-gradient(circle,#000 58%,transparent 70%);mask:radial-gradient(circle,#000 58%,transparent 70%);animation:st-turn 40s linear infinite}
[data-skin=comic] .st-hero-art>.st-pic{filter:drop-shadow(calc(5*var(--u)) calc(5*var(--u)) 0 rgb(23 19 31/.9))}
[data-skin=comic] .st-hero-art>.st-pic-ico{color:#fff;-webkit-filter:drop-shadow(2px 0 0 #17131f) drop-shadow(-2px 0 0 #17131f) drop-shadow(0 2px 0 #17131f) drop-shadow(0 -2px 0 #17131f) drop-shadow(4px 4px 0 #17131f)}
[data-skin=comic] .st-stats dd{height:calc(13*var(--u));border:var(--ln2) solid var(--st-line);background:#fff}
[data-skin=comic] .st-stats dd i{border-radius:0}
[data-skin=comic] :is(.st-hero-t .st-h,.st-how-c .st-h,.st-sheet>.st-h,.st-board .st-h){justify-self:start;padding:.12em .4em .1em;background:var(--st-accent2);color:var(--st-on2,#fff);transform:rotate(-2deg) skewX(-6deg);box-shadow:calc(3*var(--u)) calc(3*var(--u)) 0 var(--st-line)}
[data-skin=comic] :is(.st-how-c .st-h,.st-board .st-h){justify-self:center}
[data-skin=comic] .st-chip{background:#fff;border:var(--ln2) solid var(--st-line)}
[data-skin=comic] :is(.st-logo-text,.st-results-t,.st-big,.st-announce,.st-brand-t) :is(.st-l,.st-w),[data-skin=comic] .st-brand-t{-webkit-text-stroke:.15em var(--st-line);paint-order:stroke fill}
[data-skin=comic] .st-logo-text .st-word{padding:.1em 0 .16em;rotate:-3deg}
[data-skin=comic] .st-logo-text .st-l{color:var(--st-accent);text-shadow:.045em .05em 0 var(--st-line),.075em .085em 0 var(--st-line),.1em .12em 0 var(--st-line);margin-inline:.012em}
[data-skin=comic] .st-logo-text .st-l:nth-child(odd){rotate:-4deg}
[data-skin=comic] .st-logo-text .st-l:nth-child(even){rotate:3deg;translate:0 .035em}
[data-skin=comic] .st-logo-text .st-w:nth-child(even) .st-l{color:#fff}
[data-skin=comic] .st-tagline{color:#17131f;background:#fff;border:var(--ln2) solid var(--st-line);padding:.35em .9em;border-radius:calc(8*var(--u));font-weight:750;box-shadow:calc(4*var(--u)) calc(4*var(--u)) 0 var(--st-line);transform:rotate(-1deg)}
[data-skin=comic] :is(.st-facts,.st-title .st-dim){color:#fff;font-weight:800;text-shadow:0 2px 0 var(--st-line),1px 0 0 var(--st-line),-1px 0 0 var(--st-line),0 -1px 0 var(--st-line)}
[data-skin=comic] .st-brand-t{color:var(--st-accent);-webkit-text-stroke-width:.18em;padding:.1em .15em;margin:-.1em}
[data-skin=comic] .st-status{color:#fff;font-weight:800;text-shadow:0 2px 0 var(--st-line),1.5px 0 0 var(--st-line),-1.5px 0 0 var(--st-line),0 -1.5px 0 var(--st-line)}
[data-skin=comic] .st-results-t{color:var(--st-accent);rotate:-1.5deg}
[data-skin=comic] .st-results-t .st-l{text-shadow:.05em .06em 0 var(--st-line),.08em .1em 0 var(--st-line)}
[data-skin=comic] .st-results-h p{color:#17131f;background:#fff;border:var(--ln2) solid var(--st-line);padding:.2em .8em;border-radius:calc(8*var(--u));font-weight:750}
[data-skin=comic] .st-step-b{border:var(--ln) solid var(--st-line);border-bottom:0;background:linear-gradient(115deg,color-mix(in srgb,var(--c) 70%,#fff) 0 30%,var(--c) 30%)}
[data-skin=comic] .st-step-b b{color:#fff;-webkit-text-stroke:.14em var(--st-line);paint-order:stroke fill}
[data-skin=comic] .st-step-p .st-name{background:#fff;border:var(--ln2) solid var(--st-line);border-radius:calc(7*var(--u));padding:0 .45em;color:var(--st-ink)}
[data-skin=comic] .st-award{background:#fff}
[data-skin=comic] .st-award:nth-child(odd){rotate:-.7deg}[data-skin=comic] .st-award:nth-child(even){rotate:.7deg}
[data-skin=comic] .st-award-i{border:var(--ln2) solid var(--st-line)}
[data-skin=comic] .st-award-mvp{background:var(--st-accent)}[data-skin=comic] .st-award-mvp small{color:var(--st-ink)}
[data-skin=comic] .st-tr[data-me]{background:color-mix(in srgb,var(--st-accent) 55%,#fff);box-shadow:none}
[data-skin=comic] :is(.st-timer,.st-side,.st-gauge,.st-counter,.st-rank-r,.st-feed-l,.st-hint,.st-banner,.st-prog,.st-crowd,.st-toast,.st-ab,.st-map,.st-wheel-i,.st-bubble-in){border:var(--ln2) solid var(--st-line);box-shadow:calc(2.5*var(--u)) calc(3*var(--u)) 0 rgb(23 19 31/.85)}
[data-skin=comic] .st-rank-r[data-me]{background:var(--st-accent)}
[data-skin=comic] .st-feed-l[data-me]{box-shadow:inset 0 0 0 calc(3*var(--u)) var(--st-accent),calc(2.5*var(--u)) calc(3*var(--u)) 0 rgb(23 19 31/.85)}
[data-skin=comic] .st-feed-n{color:color-mix(in srgb,var(--c) 74%,#000)}
[data-skin=comic] .st-gauge-b,[data-skin=comic] .st-prog-b{background:#d9d4e4;box-shadow:0 0 0 var(--ln2) var(--st-line)}
[data-skin=comic] .st-gauge-g{background:#ff9aa8!important}
[data-skin=comic] :is(.st-gauge-i,.st-counter-i,.st-prog-i,.st-mark-host,.st-pips,.st-how-art>.st-pic-ico,.st-tip>.st-pic,:is(.st-banner,.st-toast)>.st-pic-ico){filter:var(--st-rim)}
[data-skin=comic] .st-gauge-l{-webkit-text-stroke:.24em var(--st-line);paint-order:stroke fill;text-shadow:none}
[data-skin=comic] .st-side-v{-webkit-text-stroke:.16em var(--st-line);paint-order:stroke fill;color:#fff;text-shadow:none}
[data-skin=comic] .st-timer{rotate:-1.5deg}
[data-skin=comic] .st-counter{border-radius:calc(9*var(--u))}
[data-skin=comic] .st-hint,[data-skin=comic] .st-toast{border-radius:calc(10*var(--u))}
[data-skin=comic] .st-ab{background:#fff}
[data-skin=comic] .st-ab[data-active]{background:var(--st-accent)}
[data-skin=comic] .st-ab-s{color:#fff}
[data-skin=comic] .st-ab-k,[data-skin=comic] .st-ab-n{border:var(--ln2) solid var(--st-line);height:calc(24*var(--u))}
[data-skin=comic] .st-kbd{background:#fff;color:#17131f;box-shadow:0 0 0 var(--ln2) var(--st-line),0 calc(3*var(--u)) 0 var(--st-line);margin-inline:.35em}
[data-skin=comic] .st-big .st-l{color:var(--st-accent);text-shadow:.05em .06em 0 var(--st-line),.09em .11em 0 var(--st-line)}
[data-skin=comic] .st-big>i{border:0;width:calc(420*var(--u));height:calc(420*var(--u));margin:calc(-210*var(--u));border-radius:0;background:var(--st-accent2);clip-path:polygon(50% 0,59% 25%,80% 8%,75% 33%,100% 30%,82% 48%,100% 64%,76% 65%,84% 92%,60% 76%,50% 100%,40% 76%,17% 93%,24% 66%,0 66%,18% 49%,0 32%,26% 33%,19% 8%,41% 25%);animation:st-burst .95s ${SPRING} both}
@keyframes st-burst{0%{transform:scale(.2) rotate(-30deg)}30%,75%{transform:none;opacity:1}100%{transform:scale(1.2);opacity:0}}
[data-skin=comic] .st-announce .st-word{rotate:-3deg;color:#fff}
[data-skin=comic] .st-announce .st-l{text-shadow:.05em .06em 0 var(--c),.09em .11em 0 var(--st-line);color:#fff}
[data-skin=comic] .st-announce-s{background:var(--st-accent);border:var(--ln2) solid var(--st-line);padding:.2em .8em;border-radius:calc(8*var(--u));transform:rotate(1deg)}
[data-skin=comic] .st-combo-v{-webkit-text-stroke:.14em var(--st-line);paint-order:stroke fill}
[data-skin=comic] .st-combo-l{-webkit-text-stroke:.2em var(--st-line);paint-order:stroke fill}
[data-skin=comic] .st-pop{-webkit-text-stroke:.18em var(--st-line);paint-order:stroke fill;text-shadow:.06em .08em 0 var(--st-line)}
[data-skin=comic] .st-tag-n{-webkit-text-stroke:.24em var(--st-line);paint-order:stroke fill;text-shadow:none;color:#fff}
[data-skin=comic] .st-bubble-in{border-radius:calc(20*var(--u))}
[data-skin=comic] .st-bubble-in::after{border-top-color:var(--st-line);top:100%}
[data-skin=comic] .st-meter{border:var(--ln) solid var(--st-line);height:calc(26*var(--u));background:#fff}
[data-skin=comic] .st-meter i{border-radius:0;background:repeating-linear-gradient(115deg,var(--st-accent) 0 calc(14*var(--u)),color-mix(in srgb,var(--st-accent) 60%,#fff) 0 calc(28*var(--u)))}
[data-skin=comic] :is(.st-loading-l,.st-tip){color:#fff;font-weight:800;text-shadow:0 2px 0 var(--st-line),1px 0 0 var(--st-line),-1px 0 0 var(--st-line),0 -1px 0 var(--st-line)}
[data-skin=comic] .st-bg-skin i:nth-child(1){left:50%;top:46%;width:calc((var(--w) + var(--h))*1.2);height:calc((var(--w) + var(--h))*1.2);margin:calc((var(--w) + var(--h))*-.6);background:repeating-conic-gradient(rgb(255 255 255/.2) 0 9deg,transparent 0 18deg);animation:st-turn 90s linear infinite}
[data-skin=comic] .st-bg-skin i:nth-child(2){inset:0;background:radial-gradient(circle,rgb(255 255 255/.75) 27%,transparent 31%) 0 0/calc(16*var(--u)) calc(16*var(--u));-webkit-mask:linear-gradient(0deg,#000,transparent 46%);mask:linear-gradient(0deg,#000,transparent 46%);opacity:.6}
[data-skin=comic] .st-bg-skin i:nth-child(3){inset:0;background:radial-gradient(circle,rgb(4 30 120/.55) 30%,transparent 34%) 0 0/calc(16*var(--u)) calc(16*var(--u));-webkit-mask:radial-gradient(ellipse at 50% 45%,transparent 48%,#000 125%);mask:radial-gradient(ellipse at 50% 45%,transparent 48%,#000 125%)}
`;

/* Old map and ink. Ornamental frames, wax, serif small caps, slow unrolling motion. */
const FRAME = svg(120, 120, '<g fill="none" stroke="#8a5f2c"><path stroke-width="2.2" d="M19 3H101A16 16 0 0 0 117 19V101A16 16 0 0 0 101 117H19A16 16 0 0 0 3 101V19A16 16 0 0 0 19 3Z"/><path stroke-width="1" opacity=".75" d="M23 8H97A15.5 15.5 0 0 0 112 23V97A15.5 15.5 0 0 0 97 112H23A15.5 15.5 0 0 0 8 97V23A15.5 15.5 0 0 0 23 8Z"/></g><g fill="#8a5f2c"><path d="M8 3.5 12.5 8 8 12.5 3.5 8ZM112 3.5l4.5 4.5-4.5 4.5L107.5 8ZM8 107.5l4.5 4.5L8 116.5 3.5 112ZM112 107.5l4.5 4.5-4.5 4.5-4.5-4.5Z"/></g>');
const CONTOURS = svg(640, 480, '<g fill="none" stroke="#2c1a0a" stroke-width="1.6" opacity=".55"><path d="M-20 120C80 60 140 170 250 120S430 20 520 90 700 60 700 60M-20 150C90 95 150 205 260 150S430 55 520 122 700 95 700 95M-20 182C95 135 160 240 270 184S440 92 525 156 700 132 700 132"/><path d="M420 330c-70-40-150 0-140 60s110 70 170 30 40-60-30-90zM410 350c-45-25-100 0-95 40s75 45 115 20 25-42-20-60zM398 368c-25-12-55 0-50 22s42 25 62 12 12-25-12-34z"/><path d="M60 300c-40 10-60 60-20 90s90 0 90-45-30-55-70-45zM66 318c-22 6-34 36-10 54s52 0 52-27-18-33-42-27z"/></g><path d="M20 440C120 380 200 460 300 400S480 300 620 260" fill="none" stroke="#6d1d10" stroke-width="3" stroke-dasharray="9 9" opacity=".7"/><g fill="none" stroke="#2c1a0a" stroke-width="2" opacity=".5" stroke-linecap="round"><path d="M180 260l10-16 10 16M200 262l12-20 12 20M224 260l9-14 9 14M540 190l10-16 10 16M560 192l12-20 12 20"/></g>');
const ROSE = svg(200, 200, '<g fill="none" stroke="#3b2412" stroke-width="2"><circle cx="100" cy="100" r="66"/><circle cx="100" cy="100" r="60" stroke-width="1"/><circle cx="100" cy="100" r="30" stroke-width="1"/></g><g stroke="#3b2412" stroke-width="1.2"><path fill="#3b2412" d="M100 6 112 88 100 100 88 88ZM194 100 112 112 100 100 112 88ZM100 194 88 112 100 100 112 112ZM6 100 88 88 100 100 88 112Z"/><path fill="#e8cf9c" d="M100 6v94L88 88ZM194 100h-94l12-12ZM100 194v-94l12 12ZM6 100h94l-12 12Z"/><path fill="#8a5f2c" d="M147 53l-28 38-10 0 0-10ZM147 147l-38-28 0-10 10 0ZM53 147l28-38 10 0 0 10ZM53 53l38 28 0 10-10 0Z"/></g>');
const PAPER = svg(400, 300, '<defs><radialGradient id="g" cx=".5" cy=".42" r=".78"><stop offset="0" stop-color="#fbf0d3"/><stop offset=".7" stop-color="#ecd6a6"/><stop offset="1" stop-color="#cfa668"/></radialGradient></defs><path fill="#3b2412" opacity=".35" d="M6 13l24-4 30 5 42-6 38 4 52-5 44 6 50-4 42 5 38-5 28 6 2 40-4 44 5 42-5 48 4 44-4 40-36 4-44-5-40 5-52-5-48 5-46-5-42 5-44-5-34 3-3-44 4-46-5-42 4-48-4-40z"/><path fill="url(#g)" d="M4 8l26-4 30 5 42-6 38 4 52-5 44 6 50-4 42 5 38-5 30 6 0 40-4 44 5 42-5 48 4 44-4 42-36 4-44-5-40 5-52-5-48 5-46-5-42 5-44-5-36 3-1-44 4-46-5-42 4-48-4-40z"/>', ' preserveAspectRatio="none"');
const parchment = `
.st[data-skin=parchment]{--st-accent:#a5301f;--st-accent2:#c99632;--st-on:#fdeec6;--st-bg:#7b5a33;--st-bg2:#3a2412;--st-ink:#3b2412;--st-dim:#76573a;--st-line:#a98452;--st-track:rgb(90 55 20/.24);--st-focus:#c99632;--st-gold:#e0a429;--st-mix:58%;--st-deep:#200;--st-edge:rgb(40 18 0/.85);
--st-good:#4c8a35;--st-bad:#b3271c;--st-warn:#c97a16;--st-info:#2e6d8f;
--st-panel:radial-gradient(ellipse at 50% 30%,#f9edcf,#ecd7a9 72%,#dbbb80);--st-panel2:rgb(130 86 36/.12);--st-hud:linear-gradient(#f6e7c3,#e4ca95);--st-hud-ink:#3b2412;
--st-r:calc(5*var(--u));--st-r2:calc(5*var(--u));--st-rb:calc(5*var(--u));--st-rab:50%;
--st-display:"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,"Noto Serif",serif;--st-body:"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,"Noto Serif",serif;--st-dw:700;--st-ds:.01em;
--st-ease:cubic-bezier(.2,.7,.2,1);--st-t:.7s;--st-in:st-unfurl;--st-scrim:linear-gradient(rgb(40 22 8/.6),rgb(40 22 8/.3) 40%,rgb(30 16 6/.75))}
[data-skin=parchment] :is(.st-col,.st-choose,.st-panel,.st-results-table){border:calc(17*var(--u)) solid transparent;border-image:${FRAME} 24/calc(22*var(--u)) stretch;background-origin:border-box;background-clip:border-box;border-radius:calc(4*var(--u));padding:calc(2*var(--u));box-shadow:0 calc(2*var(--u)) 0 #a57f48,0 calc(12*var(--u)) calc(30*var(--u)) rgb(20 9 0/.5),inset 0 0 calc(44*var(--u)) rgb(135 80 20/.3)}
[data-skin=parchment] :is(.st-modal-in,.st-board>.st-panel){padding:calc(8*var(--u))}
[data-skin=parchment] .st-col .st-scroll{padding:calc(2*var(--u))}
[data-skin=parchment] .st-btn{border-radius:calc(5*var(--u));font-family:var(--st-display);font-weight:700;letter-spacing:.015em;background:linear-gradient(#7a5530,#54361a);color:#fbe7b8;box-shadow:inset 0 0 0 1.5px #3a2310,inset 0 0 0 max(3px,calc(3.5*var(--u))) #7a5530,inset 0 0 0 max(4px,calc(4.7*var(--u))) #d9ac58,0 calc(4*var(--u)) calc(9*var(--u)) rgb(20 9 0/.45)}
[data-skin=parchment] .st-btn.st-primary{background:radial-gradient(ellipse at 50% 0,color-mix(in srgb,var(--st-accent) 74%,#ff9a5c),var(--st-accent) 55%,color-mix(in srgb,var(--st-accent) 72%,#000));color:var(--st-on);text-shadow:none;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--st-accent) 45%,#000),inset 0 0 0 max(3px,calc(3.5*var(--u))) var(--st-accent),inset 0 0 0 max(4px,calc(4.7*var(--u))) #efc469,0 calc(4*var(--u)) calc(9*var(--u)) rgb(20 9 0/.45)}
[data-skin=parchment] .st-btn.st-isready{background:linear-gradient(#5f8a3c,#3d6424);box-shadow:inset 0 0 0 1.5px #22380f,inset 0 0 0 max(3px,calc(3.5*var(--u))) #5f8a3c,inset 0 0 0 max(4px,calc(4.7*var(--u))) #e2d58c,0 calc(4*var(--u)) calc(9*var(--u)) rgb(20 9 0/.45)}
[data-skin=parchment] .st-btn.st-ghost{background:none;box-shadow:none;color:inherit;opacity:1;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.3em}
[data-skin=parchment] .st-results-f .st-btn.st-ghost{color:#fbe7b8}
[data-skin=parchment] .st-btn.st-small{box-shadow:inset 0 0 0 1.5px #3a2310,inset 0 0 0 max(2.5px,calc(2.7*var(--u))) #d9ac58}
[data-skin=parchment] .st-join:disabled{background:none;box-shadow:none;color:inherit}
[data-skin=parchment] .st-icon{background:rgb(110 70 26/.16);box-shadow:inset 0 0 0 1.5px var(--st-line);border-radius:50%}
[data-skin=parchment] :is(.st-kick,.st-modal-x){box-shadow:none;background:none}
[data-skin=parchment] .st-lobby-h{color:#f7e4b6}
[data-skin=parchment] .st-chip{background:rgb(30 15 3/.5);box-shadow:inset 0 0 0 1px rgb(222 178 96/.5);border-radius:calc(4*var(--u));color:#f7e4b6}
[data-skin=parchment] .st-status{color:#f7e4b6;font-style:italic;font-weight:600;text-shadow:0 1px 3px #000}
[data-skin=parchment] .st-person,[data-skin=parchment] .st-tr:not(.st-th){background:none;border-bottom:1px solid rgb(120 78 30/.38);border-radius:0}
[data-skin=parchment] .st-person[data-me],[data-skin=parchment] .st-tr[data-me]{background:linear-gradient(90deg,transparent,rgb(201 150 50/.36) 15% 85%,transparent);box-shadow:none}
[data-skin=parchment] .st-ava{border-radius:50%;box-shadow:0 0 0 max(1.5px,calc(2*var(--u))) #5b3c1c,0 0 0 max(3px,calc(3.5*var(--u))) #d9ac58}
[data-skin=parchment] .st-ava::before{background:radial-gradient(circle at 32% 20%,rgb(255 244 210/.5),transparent 50%),radial-gradient(circle,transparent 50%,rgb(60 25 0/.42))}
[data-skin=parchment] .st-team{background:none;border:0;border-top:calc(4*var(--u)) solid var(--c);border-radius:0;padding-inline:0}
[data-skin=parchment] .st-team-h{font-family:var(--st-display);font-size:calc(18*var(--u))}
[data-skin=parchment] .st-seat{border-width:1.5px}
[data-skin=parchment] :is(.st-choices .st-choice,.st-choice-guest,.st-toggle,.st-thumb){background:rgb(140 92 36/.1);box-shadow:inset 0 0 0 1px rgb(120 78 30/.42)}
[data-skin=parchment] .st-choices .st-choice[aria-checked=true]{background:color-mix(in srgb,var(--st-accent) 13%,transparent);box-shadow:inset 0 0 0 max(1.5px,calc(2*var(--u))) var(--st-accent)}
[data-skin=parchment] .st-seg{background:rgb(120 78 30/.14);box-shadow:inset 0 0 0 1px rgb(120 78 30/.42)}
[data-skin=parchment] .st-opt h3{font-family:var(--st-display);font-variant-caps:small-caps;font-size:calc(17*var(--u));color:var(--st-ink);border-bottom:1px solid rgb(120 78 30/.4);padding-bottom:.1em}
[data-skin=parchment] .st-thumb[aria-checked=true]{background:rgb(201 150 50/.35);box-shadow:inset 0 0 0 max(1.5px,calc(2*var(--u))) var(--st-accent)}
[data-skin=parchment] .st-hero-art>i{background:${ROSE} center/contain no-repeat;opacity:.3;border-radius:0;animation:st-turn 160s linear infinite}
[data-skin=parchment] .st-hero-art>.st-pic-ico{color:#4a2c12}
[data-skin=parchment] .st-stats dd i{background:linear-gradient(90deg,#7c2417,var(--c))}
[data-skin=parchment] .st-title-in::before{content:"";position:absolute}
[data-skin=parchment] .st-title-head{width:min(100%,calc(860*var(--u)));padding:calc(42*var(--u)) calc(56*var(--u)) calc(38*var(--u));background:${PAPER} center/100% 100% no-repeat;animation:st-unfurl .9s cubic-bezier(.2,.7,.2,1) both}
.st[data-form=tall][data-skin=parchment] .st-title-head{padding:calc(40*var(--u)) calc(30*var(--u)) calc(50*var(--u))}
[data-skin=parchment] .st-facts li::before{background:#e2b65e}
.st[data-form=short][data-skin=parchment] .st-title-head{padding:calc(24*var(--u)) calc(34*var(--u)) calc(34*var(--u))}
[data-skin=parchment] .st-logo-text .st-word{font-size:calc(min(calc(88*var(--u)*var(--st-dk)),calc((var(--w) - var(--il) - var(--ir))/var(--n)*1.25*var(--st-dk)))*var(--fit,1))}
[data-skin=parchment] .st-logo-text .st-l{color:#4a2411;text-shadow:0 1px 0 rgb(255 246 214/.9),0 -1px 0 rgb(50 20 0/.35)}
[data-skin=parchment] .st-loading .st-logo-text .st-l{color:#f3dcaa;text-shadow:0 2px 0 rgb(30 12 0/.7),0 0 .5em rgb(255 200 110/.25)}
[data-skin=parchment] .st-logo::after{content:"";display:block;margin:calc(8*var(--u)) auto 0;width:min(calc(320*var(--u)),80%);height:calc(18*var(--u));background:${svg(320, 18, '<g fill="none" stroke="#8a5f2c" stroke-width="1.6" stroke-linecap="round"><path d="M4 9h118M198 9h118"/><path d="M122 9c10-9 20-8 26 0-6 8-16 9-26 0zM198 9c-10-9-20-8-26 0 6 8 16 9 26 0z"/></g><path fill="#a5301f" d="M160 2l7 7-7 7-7-7z"/>')} center/contain no-repeat}
[data-skin=parchment] .st-tagline{color:#6b4a2a;font-style:italic}
[data-skin=parchment] :is(.st-title .st-ghost,.st-facts){color:#f7e4b6}
[data-skin=parchment] .st-results-h{padding:calc(12*var(--u)) calc(70*var(--u)) calc(14*var(--u));width:auto;min-width:min(100%,calc(560*var(--u)));background:${PAPER} center/100% 100% no-repeat;animation:st-unfurl .8s both}
.st[data-form=tall][data-skin=parchment] .st-results-h{padding-inline:calc(24*var(--u));width:100%}
[data-skin=parchment] .st-results-t{color:#7c2417}
[data-skin=parchment] .st-results-t .st-word{white-space:nowrap}
[data-skin=parchment] .st-step-b small{text-shadow:0 1px 2px rgb(30 12 0/.7)}
[data-skin=parchment] .st-step-b{background:linear-gradient(90deg,rgb(0 0 0/.25),transparent 12% 88%,rgb(0 0 0/.25)),linear-gradient(color-mix(in srgb,var(--c) 48%,#5a3515),color-mix(in srgb,var(--c) 30%,#2f1a08));color:#fdf0cf;box-shadow:inset 0 calc(5*var(--u)) 0 #d9ac58,inset 0 calc(7*var(--u)) 0 rgb(0 0 0/.3)}
[data-skin=parchment] .st-step-b b{padding-top:calc(6*var(--u))}
[data-skin=parchment] .st-step-p .st-name{color:#fdeec6;text-shadow:0 1px 3px #000,0 0 6px #000}
[data-skin=parchment] .st-award{background:var(--st-panel);box-shadow:inset 0 0 0 1px #a98452,inset 0 0 0 calc(4*var(--u)) #f1dfb4,inset 0 0 0 calc(5*var(--u)) rgb(138 95 44/.6),0 calc(5*var(--u)) calc(14*var(--u)) rgb(20 9 0/.45)}
[data-skin=parchment] .st-award-i{background:radial-gradient(circle at 35% 28%,color-mix(in srgb,var(--c) 70%,#fff),var(--c) 45%,color-mix(in srgb,var(--c) 60%,#000));box-shadow:0 0 0 max(1.5px,calc(2*var(--u))) #d9ac58}
[data-skin=parchment] :is(.st-timer,.st-gauge,.st-counter,.st-rank-r,.st-feed-l,.st-hint,.st-banner,.st-prog,.st-crowd,.st-toast,.st-map,.st-board-b,.st-emote-b){box-shadow:0 0 0 1.5px #6d4a22,inset 0 0 0 calc(2*var(--u)) #f8ebcb,0 calc(3*var(--u)) calc(8*var(--u)) rgb(20 9 0/.45)}
[data-skin=parchment] .st-side{background:linear-gradient(color-mix(in srgb,var(--c) 88%,#fff2cf),color-mix(in srgb,var(--c) 80%,#2f1a08));box-shadow:0 0 0 1.5px #3a2310,inset 0 0 0 1.5px #d9ac58,0 calc(3*var(--u)) calc(8*var(--u)) rgb(20 9 0/.45)}
[data-skin=parchment] :is(.st-counter,.st-hint,.st-toast,.st-crowd){border-radius:calc(5*var(--u))}
[data-skin=parchment] .st-gauge-b,[data-skin=parchment] .st-prog-b{background:rgb(70 38 8/.6);border-radius:calc(3*var(--u));box-shadow:0 0 0 1px #6d4a22}
[data-skin=parchment] .st-rank-r[data-me],[data-skin=parchment] .st-feed-l[data-me]{background:linear-gradient(#fbe3a0,#eec46a)}
[data-skin=parchment] .st-feed-n{color:color-mix(in srgb,var(--c) 66%,#200)}
[data-skin=parchment] .st-ab{--c:#fbe7b8;--st-mix:100%;background:radial-gradient(circle at 40% 28%,#8d6234,#4a2f15 75%);color:#fbe7b8;box-shadow:0 0 0 max(2px,calc(2*var(--u))) #2f1a08,0 0 0 max(4px,calc(4.5*var(--u))) #d9ac58,0 calc(5*var(--u)) calc(12*var(--u)) rgb(0 0 0/.5)}
[data-skin=parchment] .st-ab[data-active]{box-shadow:0 0 0 max(2px,calc(2*var(--u))) #2f1a08,0 0 0 max(5px,calc(6*var(--u))) var(--st-accent)}
[data-skin=parchment] .st-ab-k,[data-skin=parchment] .st-kbd{background:#f8ebcb;color:#3b2412;box-shadow:0 0 0 1.5px #6d4a22,0 calc(2*var(--u)) 0 #6d4a22;border-radius:calc(4*var(--u))}
[data-skin=parchment] .st-big .st-word{color:#fbe7b8;text-shadow:0 .02em 0 #a5301f,0 .04em 0 #7c2417,0 .06em .08em #000}
[data-skin=parchment] .st-big>i{border-color:#d9ac58;border-width:calc(4*var(--u))}
[data-skin=parchment] .st-announce .st-word{color:#fdeec6;text-shadow:0 .03em 0 var(--c),0 .06em .02em #1c0c02,0 0 .3em rgb(20 9 0/.85)}
[data-skin=parchment] .st-announce-s{background:var(--st-hud);color:var(--st-hud-ink);padding:.15em 1.2em;font-style:italic;clip-path:polygon(0 0,100% 0,calc(100% - .7em) 50%,100% 100%,0 100%,.7em 50%)}
[data-skin=parchment] .st-wheel-i{box-shadow:0 0 0 1.5px #6d4a22,inset 0 0 0 calc(2*var(--u)) #f8ebcb}
[data-skin=parchment] .st-wheel-f{background:radial-gradient(circle at 35% 25%,#ffe28f,#d79a2b)}
[data-skin=parchment] .st-bubble-in{background:var(--c,#f8ebcb);color:var(--k,#3b2412);border-radius:calc(9*var(--u))}
[data-skin=parchment] .st-bubble-in::after{border-top-color:var(--c,#f8ebcb)}
[data-skin=parchment] .st-meter{border-radius:calc(4*var(--u));box-shadow:0 0 0 1.5px #2f1a08,0 0 0 calc(4*var(--u)) #d9ac58;background:rgb(20 9 0/.6)}
[data-skin=parchment] .st-meter i{border-radius:0;background:linear-gradient(#d2553c,#8f2417)}
[data-skin=parchment] :is(.st-loading-l,.st-tip){color:#f7e4b6}
[data-skin=parchment] .st-tip .st-pic{color:#e2b65e}
[data-skin=parchment] .st-bg-skin{background:radial-gradient(ellipse at 50% 38%,color-mix(in srgb,var(--st-bg) 82%,#ffdf9e),var(--st-bg) 45%,var(--st-bg2) 110%)}
[data-skin=parchment] .st-bg-skin i:nth-child(1){inset:-4%;background:${CONTOURS} 0 0/calc(900*var(--u)) auto;opacity:.55}
[data-skin=parchment] .st-bg-skin i:nth-child(2){right:calc(-60*var(--u));bottom:calc(-70*var(--u));width:calc(400*var(--u));height:calc(400*var(--u));background:${ROSE} center/contain no-repeat;opacity:.5;animation:st-sway 14s ease-in-out infinite alternate}
[data-skin=parchment] .st-bg-skin i:nth-child(3){inset:0;background:${grain([0.24, 0.12, 0.03], 0.62)};opacity:.5}
[data-skin=parchment] .st-bg-skin i:nth-child(4){inset:0;background:radial-gradient(ellipse at center,transparent 45%,rgb(24 10 0/.72) 115%)}
@keyframes st-sway{from{transform:rotate(-9deg)}to{transform:rotate(12deg)}}
`;

/* Stepped hills and a round moon, drawn once from a few numbers. */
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

/* 8-bit cabinet. Square pixels, stepped motion, inverted selections, scanlines. */
const notch = (p) => `polygon(0 ${p},${p} ${p},${p} 0,calc(100% - ${p}) 0,calc(100% - ${p}) ${p},100% ${p},100% calc(100% - ${p}),calc(100% - ${p}) calc(100% - ${p}),calc(100% - ${p}) 100%,${p} 100%,${p} calc(100% - ${p}),0 calc(100% - ${p}))`;
const arcade = `
.st[data-skin=arcade]{--px:max(3px,calc(4*var(--u)));--p2:max(2px,calc(2*var(--u)));--st-accent:#ffe600;--st-accent2:#ff2e88;--st-on:#14102b;--st-bg:#0a0926;--st-bg2:#1f1152;--st-ink:#f4f6ff;--st-dim:#9aa0d8;--st-line:#5a62c9;--st-panel:#15153a;--st-panel2:#23235a;--st-hud:#0d0d28;--st-hud-ink:#fff;--st-track:#33357a;--st-focus:#fff;
--st-good:#3dff7a;--st-bad:#ff3355;--st-warn:#ff9d1e;--st-info:#22d8ff;
--st-r:0px;--st-r2:0px;--st-rb:0px;--st-ra:0px;--st-rab:0px;
--st-display:"Press Start 2P",ui-monospace,"Cascadia Mono",Menlo,Consolas,"Roboto Mono","Droid Sans Mono",monospace;--st-dw:700;--st-ds:0;--st-dt:uppercase;--st-dl:1.2;--st-dk:.72;
--st-body:ui-monospace,"Cascadia Mono",Menlo,Consolas,"Roboto Mono","Droid Sans Mono",monospace;
--st-ease:steps(5,end);--st-spring:steps(5,end);--st-t:.3s;--st-in:st-blocks;--st-scrim:linear-gradient(rgb(5 5 25/.6),rgb(5 5 25/.35) 40%,rgb(5 5 25/.8))}
[data-skin=arcade] :focus-visible{outline-offset:calc(-1*var(--px));outline-style:dashed}
[data-skin=arcade] :is(.st-col,.st-choose,.st-panel,.st-results-table){clip-path:${notch('var(--px)')};box-shadow:inset 0 0 0 var(--px) var(--st-line),inset 0 0 0 calc(var(--px) + var(--p2)) #0b0a24;padding:calc(var(--px)*3)}
[data-skin=arcade] .st-choose{padding:calc(var(--px)*1.5)}
[data-skin=arcade] .st-btn{font-family:var(--st-display);text-transform:uppercase;font-size:max(11px,calc(12.5*var(--u)));font-weight:700;clip-path:${notch('var(--px)')};background:#4a50bd;box-shadow:inset calc(-1*var(--px)) calc(-1*var(--px)) 0 #2b2f86,inset var(--px) var(--px) 0 #7f86f2;transition:none;letter-spacing:0;line-height:1.3}
[data-skin=arcade] .st-btn.st-xl{font-size:max(12px,calc(15*var(--u)))}
[data-skin=arcade] .st-btn.st-primary{background:var(--st-accent);box-shadow:inset calc(-1*var(--px)) calc(-1*var(--px)) 0 color-mix(in srgb,var(--st-accent) 62%,#7a3a00),inset var(--px) var(--px) 0 color-mix(in srgb,var(--st-accent) 40%,#fff)}
[data-skin=arcade] .st-btn.st-isready{background:var(--st-good);color:#06230f;box-shadow:inset calc(-1*var(--px)) calc(-1*var(--px)) 0 #14933c,inset var(--px) var(--px) 0 #c4ffd6}
[data-skin=arcade] .st-btn.st-invite{background:var(--st-accent2);color:var(--st-on2,#fff);box-shadow:inset calc(-1*var(--px)) calc(-1*var(--px)) 0 #a30d50,inset var(--px) var(--px) 0 #ff8dbd}
[data-skin=arcade] .st-btn:active:enabled{transform:translate(var(--p2),var(--p2));filter:brightness(.85)}
[data-skin=arcade] .st-btn.st-ghost{background:none;box-shadow:none;opacity:1}
[data-skin=arcade] .st-btn.st-ghost:enabled:hover{color:var(--st-accent)}
[data-skin=arcade] .st-go[data-hot],[data-skin=arcade] .st-results-f .st-btn[data-hot]{animation:none}
[data-skin=arcade] :is(.st-go,.st-results-f .st-btn)[data-hot] .st-btn-t{animation:st-blink 1.1s steps(1) infinite}
@keyframes st-blink{60%{opacity:.6}}
[data-skin=arcade] .st-icon{background:var(--st-panel2);clip-path:${notch('var(--p2)')}}
[data-skin=arcade] .st-kick{background:none}
[data-skin=arcade] :is(.st-person,.st-tr:not(.st-th),.st-choices .st-choice,.st-choice-guest,.st-toggle,.st-thumb,.st-award){clip-path:${notch('var(--p2)')}}
[data-skin=arcade] .st-person[data-me],[data-skin=arcade] .st-tr[data-me]{background:#3b3f9e;box-shadow:inset 0 0 0 var(--p2) var(--st-accent)}
[data-skin=arcade] :is(.st-choices .st-choice,.st-seg .st-choice)[aria-checked=true]{background:var(--st-accent);color:var(--st-on);box-shadow:none}
[data-skin=arcade] .st-choice[aria-checked=true] :is(small,.st-choice-on){color:var(--st-on)}
[data-skin=arcade] .st-seg{padding:var(--p2);box-shadow:inset 0 0 0 var(--p2) var(--st-line)}
[data-skin=arcade] .st-thumb[aria-checked=true]{box-shadow:inset 0 0 0 var(--px) var(--st-accent);animation:st-blinkbox .8s steps(1) infinite}
@keyframes st-blinkbox{50%{box-shadow:inset 0 0 0 var(--px) #fff}}
[data-skin=arcade] .st-thumb-n{font-size:max(11px,calc(11*var(--u)))}
[data-skin=arcade] .st-who i{border-radius:0}
[data-skin=arcade] .st-ava{clip-path:${notch('var(--p2)')}}
[data-skin=arcade] .st-ava::before{background:linear-gradient(135deg,rgb(255 255 255/.45) 22%,transparent 23% 78%,rgb(0 0 0/.3) 79%)}
[data-skin=arcade] .st-ava .st-face svg{shape-rendering:crispEdges}
[data-skin=arcade] :is(.st-dots i,.st-mark-ready,.st-award-i,.st-team-n,.st-swatch,.st-facts li::before){border-radius:0}
[data-skin=arcade] .st-person[data-ready] .st-mark-ready{color:#06230f}
[data-skin=arcade] .st-team{background:none;box-shadow:inset 0 0 0 var(--p2) var(--c);padding:calc(9*var(--u))}
[data-skin=arcade] .st-team-h{font-family:var(--st-display);font-size:max(11px,calc(12*var(--u)));text-transform:uppercase}
[data-skin=arcade] .st-seat{border-radius:0;border-width:var(--p2);text-transform:uppercase;font-size:max(11px,calc(11.5*var(--u)))}
[data-skin=arcade] :is(.st-opt h3,.st-chip,.st-status){text-transform:uppercase}
[data-skin=arcade] .st-chip{border-radius:0;clip-path:${notch('var(--p2)')}}
[data-skin=arcade] :is(.st-switch,.st-stats dd,.st-gauge-b,.st-prog-b,.st-meter,.st-seg){border-radius:0}
[data-skin=arcade] .st-switch::after{border-radius:0;box-shadow:none;transition:transform .16s steps(3)}
[data-skin=arcade] .st-toggle[aria-checked=true] .st-switch{background:var(--st-good)}
[data-skin=arcade] .st-stats dd i{border-radius:0;-webkit-mask:repeating-linear-gradient(90deg,#000 0 calc(8*var(--u)),transparent 0 calc(10*var(--u)));mask:repeating-linear-gradient(90deg,#000 0 calc(8*var(--u)),transparent 0 calc(10*var(--u)))}
[data-skin=arcade] .st-stats dd{height:calc(11*var(--u))}
[data-skin=arcade] .st-hero-art>i{border-radius:0;background:repeating-conic-gradient(color-mix(in srgb,var(--c) 42%,transparent) 0 25%,transparent 0 50%) 0 0/calc(32*var(--u)) calc(32*var(--u));-webkit-mask:radial-gradient(circle,#000 20%,transparent 70%);mask:radial-gradient(circle,#000 20%,transparent 70%)}
[data-skin=arcade] .st-hero-art>.st-pic{filter:drop-shadow(var(--px) var(--px) 0 rgb(0 0 0/.75))}
[data-skin=arcade] .st-hero-art>.st-pic{animation:st-hop 1s steps(2) infinite}
@keyframes st-hop{50%{transform:translateY(calc(-2*var(--px)))}}
[data-skin=arcade] .st-hero-t .st-h{color:var(--st-accent)}
[data-skin=arcade] :is(.st-logo-text,.st-results-t,.st-big) .st-l{background:linear-gradient(#fff 0 38%,color-mix(in srgb,var(--st-accent) 78%,#fff) 0 54%,var(--st-accent) 0 72%,color-mix(in srgb,var(--st-accent) 60%,#ff5a00) 0);-webkit-background-clip:text;background-clip:text;color:transparent}
[data-skin=arcade] .st-logo-text .st-word{filter:drop-shadow(var(--px) 0 0 var(--st-accent2)) drop-shadow(0 var(--px) 0 var(--st-accent2)) drop-shadow(var(--px) var(--px) 0 #3a1160)}
[data-skin=arcade] .st-results-t .st-word,[data-skin=arcade] .st-big .st-word{filter:drop-shadow(var(--px) var(--px) 0 var(--st-accent2))}
[data-skin=arcade] .st-logo-text .st-w:nth-child(even) .st-l{background:linear-gradient(#fff 0 38%,#a8f1ff 0 54%,#22d8ff 0 72%,#1b7dff 0);-webkit-background-clip:text;background-clip:text}
[data-skin=arcade] .st-logo-text .st-l{animation:st-letter .4s calc(var(--i)*.05s) steps(4) both,st-wave 2.4s calc(.6s + var(--i)*.09s) steps(3) infinite}
@keyframes st-wave{0%,40%,100%{translate:0 0}20%{translate:0 calc(-2*var(--px))}}
[data-skin=arcade] .st-tagline{text-transform:uppercase;letter-spacing:.06em;font-size:max(12px,calc(16*var(--u)));color:#fff}
[data-skin=arcade] .st-facts{text-transform:uppercase}
[data-skin=arcade] .st-step-b{border-radius:0;background:repeating-linear-gradient(90deg,rgb(0 0 0/.12) 0 var(--px),transparent 0 calc(8*var(--px))),repeating-linear-gradient(rgb(0 0 0/.16) 0 var(--p2),transparent 0 calc(5*var(--px))),var(--c);box-shadow:inset 0 var(--px) 0 color-mix(in srgb,var(--c) 50%,#fff)}
[data-skin=arcade] .st-step-b b{font-size:calc(34*var(--u))}
[data-skin=arcade] .st-results-h p{color:#fff;text-shadow:var(--p2) var(--p2) 0 #0b0a24}
[data-skin=arcade] .st-award{background:var(--st-panel);box-shadow:inset 0 0 0 var(--p2) var(--c)}
[data-skin=arcade] .st-award-t small{text-transform:uppercase}
[data-skin=arcade] :is(.st-timer,.st-gauge,.st-counter,.st-rank-r,.st-feed-l,.st-hint,.st-banner,.st-prog,.st-crowd,.st-toast,.st-map,.st-board-b,.st-emote-b,.st-ab,.st-wheel-i,.st-map canvas,.st-rank-p){border-radius:0}
[data-skin=arcade] :is(.st-timer,.st-gauge,.st-counter,.st-hint,.st-banner,.st-prog,.st-crowd,.st-toast,.st-map,.st-board-b,.st-emote-b){box-shadow:0 0 0 var(--p2) #fff,0 0 0 calc(2*var(--p2)) #0b0a24}
[data-skin=arcade] .st-side{border-radius:0;box-shadow:inset calc(-1*var(--p2)) calc(-1*var(--p2)) 0 rgb(0 0 0/.35),inset var(--p2) var(--p2) 0 rgb(255 255 255/.45),0 0 0 var(--p2) #0b0a24}
[data-skin=arcade] :is(.st-timer-v,.st-side-v){font-size:calc(20*var(--u))}
[data-skin=arcade] .st-rank-r{background:rgb(13 13 40/.88)}
[data-skin=arcade] .st-rank-r[data-me],[data-skin=arcade] .st-feed-l[data-me]{background:#3b3f9e;box-shadow:inset 0 0 0 var(--p2) var(--st-accent)}
[data-skin=arcade] .st-map[data-shape=round],[data-skin=arcade] .st-map[data-shape=round] canvas{border-radius:0}
[data-skin=arcade] .st-gauge-f{-webkit-mask:repeating-linear-gradient(90deg,#000 0 calc(9*var(--u)),transparent 0 calc(11*var(--u)));mask:repeating-linear-gradient(90deg,#000 0 calc(9*var(--u)),transparent 0 calc(11*var(--u)))}
[data-skin=arcade] .st-ab{background:#4a50bd;box-shadow:inset calc(-1*var(--px)) calc(-1*var(--px)) 0 #2b2f86,inset var(--px) var(--px) 0 #7f86f2,0 0 0 var(--p2) #0b0a24}
[data-skin=arcade] .st-ab[data-down]{transform:translateY(var(--px))}
[data-skin=arcade] .st-ab[data-active]{box-shadow:inset 0 0 0 var(--px) var(--st-accent),0 0 0 var(--p2) #0b0a24}
[data-skin=arcade] :is(.st-ab-k,.st-ab-n,.st-kbd){border-radius:0}
[data-skin=arcade] .st-kbd{background:#fff;color:#14102b;box-shadow:0 var(--p2) 0 #8d93c8}
[data-skin=arcade] .st-big>i{border:0;background:repeating-conic-gradient(var(--st-accent2) 0 25%,transparent 0 50%) 0 0/calc(40*var(--u)) calc(40*var(--u));border-radius:0;animation-timing-function:steps(6)}
[data-skin=arcade] .st-announce .st-word{color:#fff;text-shadow:var(--px) 0 0 var(--c),0 var(--px) 0 var(--c),var(--px) var(--px) 0 var(--c),calc(2*var(--px)) calc(2*var(--px)) 0 #0b0a24}
[data-skin=arcade] .st-announce-s{background:#0b0a24;padding:.25em .9em;text-transform:uppercase;box-shadow:0 0 0 var(--p2) var(--c)}
[data-skin=arcade] .st-combo-v{font-size:calc(38*var(--u));text-shadow:var(--px) var(--px) 0 #0b0a24}
[data-skin=arcade] .st-pop{text-shadow:var(--p2) 0 0 #0b0a24,0 var(--p2) 0 #0b0a24,calc(-1*var(--p2)) 0 0 #0b0a24,0 calc(-1*var(--p2)) 0 #0b0a24}
[data-skin=arcade] .st-bubble-in{border-radius:0;box-shadow:0 0 0 var(--p2) #0b0a24,0 calc(-1*var(--px)) 0 var(--c,#fff),0 var(--px) 0 var(--c,#fff)}
[data-skin=arcade] .st-meter{height:calc(24*var(--u));box-shadow:0 0 0 var(--px) #fff;background:#0b0a24;padding:var(--px)}
[data-skin=arcade] .st-meter i{border-radius:0;transition:none;background:repeating-linear-gradient(90deg,var(--st-accent) 0 calc(14*var(--u)),transparent 0 calc(18*var(--u)))}
[data-skin=arcade] .st-spin{animation:none}
[data-skin=arcade] .st-spin::before{border-radius:0;animation-timing-function:steps(8)}
[data-skin=arcade] .st-screen::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(transparent 0 2px,rgb(0 0 20/.11) 2px 4px)}
[data-skin=arcade] .st-range::-webkit-slider-runnable-track{border-radius:0}[data-skin=arcade] .st-range::-webkit-slider-thumb{border-radius:0}
[data-skin=arcade] .st-bg-skin{background:linear-gradient(var(--st-bg) 0 30%,color-mix(in srgb,var(--st-bg) 62%,var(--st-bg2)) 0 48%,var(--st-bg2) 0 63%,color-mix(in srgb,var(--st-bg2) 72%,var(--st-accent2)) 0 75%,color-mix(in srgb,var(--st-bg2) 48%,var(--st-accent2)) 0)}
[data-skin=arcade] .st-bg-skin i:nth-child(1){inset:-300px 0 0;background:radial-gradient(#fff 1.5px,transparent 1.6px) 12px 20px/170px 150px,radial-gradient(#8ea2ff 1.5px,transparent 1.6px) 90px 104px/210px 190px,radial-gradient(#ffe600 1.5px,transparent 1.6px) 150px 66px/330px 300px;animation:st-stars 9s steps(75) infinite}
@keyframes st-stars{to{transform:translateY(300px)}}
[data-skin=arcade] .st-bg-skin i:nth-child(2){left:0;right:0;bottom:calc(20*var(--u));height:calc(240*var(--u));background:${svg(640, 160, '<g shape-rendering="crispEdges"><path fill="#1a0c44" d="' + ridge(640, 160, 8, (x) => 0.42 + wave(x, [0.16, 2, 0.1], [0.1, 5, 0.4], [0.05, 9, 0.2])) + '"/></g>')} 50% 100%/calc(960*var(--u)) 100% repeat-x,${svg(640, 160, '<g shape-rendering="crispEdges"><path fill="#33176e" d="' + ridge(640, 160, 8, (x) => 0.64 + wave(x, [0.2, 3, 0.55], [0.08, 7, 0.1], [0.04, 13, 0.3])) + '"/></g>')} 30% 100%/calc(1280*var(--u)) 100% repeat-x}
[data-skin=arcade] .st-bg-skin i:nth-child(4){right:9%;top:max(13%,calc(var(--it) + 12*var(--u)));width:calc(var(--moon,112)*var(--u));height:calc(var(--moon,112)*var(--u));background:${MOON} 0 0/100% 100%}
[data-skin=arcade]:not([data-screen=title]) .st-bg-skin i:nth-child(4){display:none}
[data-skin=arcade][data-form=short] .st-bg-skin i:nth-child(4){right:44%;top:calc(var(--it)*.4);--moon:58}
[data-skin=arcade][data-form=tall]{--moon:64}[data-skin=arcade][data-form=tall] .st-bg-skin i:nth-child(4){top:calc(var(--it) + 12*var(--u))}
[data-skin=arcade] .st-bg-skin i:nth-child(3){left:0;right:0;bottom:0;height:calc(20*var(--u));background:repeating-conic-gradient(#ff2e88 0 25%,#1a0b40 0 50%) 0 0/calc(20*var(--u)) calc(20*var(--u))}
`;

/* Candy and clay. Pastel sky, white cards, fat rounded type, jelly motion. */
const soft = `
.st[data-skin=soft]{--st-accent:#fb4f92;--st-accent2:#7a6bff;--st-on:#fff;--st-bg:#ffd3e8;--st-bg2:#c4e4ff;--st-ink:#45346e;--st-dim:#71629a;--st-line:#d9cdf3;--st-panel:rgb(255 255 255/.94);--st-panel2:#f3eefe;--st-hud:rgb(255 255 255/.94);--st-hud-ink:#45346e;--st-track:#e4dbf7;--st-focus:#7a6bff;--st-gold:#ffb21e;--st-mix:64%;--st-deep:#2a1850;--st-edge:rgb(50 24 100/.85);--st-halo:rgb(255 255 255/.75);
--st-good:#35c98a;--st-bad:#ff4f6d;--st-warn:#ff9d2e;--st-info:#3da5ff;
--st-r:calc(34*var(--u));--st-r2:calc(22*var(--u));--st-rb:calc(24*var(--u));
--st-display:ui-rounded,"SF Pro Rounded","Hiragino Maru Gothic ProN","Arial Rounded MT Bold",Nunito,Quicksand,"Segoe UI",system-ui,sans-serif;--st-body:ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",Nunito,Quicksand,"Segoe UI",system-ui,sans-serif;
--st-dw:900;--st-ds:-.01em;--st-ease:${SOFT_SPRING};--st-spring:${SPRING};--st-t:.7s;--st-in:st-jelly;--st-scrim:linear-gradient(rgb(255 214 235/.72),rgb(214 232 255/.35) 45%,rgb(214 226 255/.8))}
[data-skin=soft] :is(.st-col,.st-choose,.st-panel,.st-results-table){box-shadow:0 calc(8*var(--u)) 0 rgb(196 178 236/.62),0 calc(22*var(--u)) calc(44*var(--u)) rgb(120 90 200/.2)}
[data-skin=soft] .st-lobby-b{padding-bottom:calc(9*var(--u))}
[data-skin=soft] .st-btn{font-family:var(--st-display);background:#fff;color:var(--st-ink);box-shadow:inset 0 calc(-5*var(--u)) 0 rgb(122 92 200/.18),0 calc(7*var(--u)) calc(18*var(--u)) rgb(120 90 200/.22);padding-bottom:calc(4*var(--u));transition:transform .35s ${SPRING},filter .15s,opacity .2s}
[data-skin=soft] .st-btn:active:enabled,[data-skin=soft] .st-icon:active:enabled{transform:scale(1.04,.9)}
[data-skin=soft] .st-btn.st-primary{background:linear-gradient(color-mix(in srgb,var(--st-accent) 88%,#fff),var(--st-accent));color:var(--st-on);box-shadow:inset 0 calc(-6*var(--u)) 0 rgb(120 0 60/.2),inset 0 calc(3*var(--u)) 0 rgb(255 255 255/.5),0 calc(9*var(--u)) calc(22*var(--u)) color-mix(in srgb,var(--st-accent) 42%,transparent)}
[data-skin=soft] .st-btn.st-isready{background:linear-gradient(#7eecbb,#3fd394);color:var(--st-on-good,#34245c);box-shadow:inset 0 calc(-6*var(--u)) 0 rgb(0 80 40/.18),inset 0 calc(3*var(--u)) 0 rgb(255 255 255/.5),0 calc(9*var(--u)) calc(22*var(--u)) rgb(53 201 138/.35)}
[data-skin=soft] .st-btn.st-invite{background:linear-gradient(color-mix(in srgb,var(--st-accent2) 86%,#fff),var(--st-accent2));color:var(--st-on2,#fff);box-shadow:inset 0 calc(-4*var(--u)) 0 rgb(30 10 120/.22)}
[data-skin=soft] .st-btn.st-ghost{background:rgb(255 255 255/.6);box-shadow:none;opacity:1}
[data-skin=soft] .st-join{box-shadow:inset 0 calc(-4*var(--u)) 0 rgb(122 92 200/.16)}
[data-skin=soft] .st-join:disabled{background:none;box-shadow:none}
[data-skin=soft] .st-icon{background:#fff;box-shadow:inset 0 calc(-3*var(--u)) 0 rgb(122 92 200/.16);border-radius:50%;transition:transform .35s ${SPRING}}
[data-skin=soft] :is(.st-kick,.st-modal-x){background:none;box-shadow:none}
[data-skin=soft] .st-ava{border-radius:42%;box-shadow:inset 0 calc(-4*var(--u)) 0 rgb(0 0 0/.12)}
[data-skin=soft] .st-ava::before{background:radial-gradient(ellipse at 34% 14%,rgb(255 255 255/.75),transparent 34%)}
[data-skin=soft] .st-person[data-me]{background:color-mix(in srgb,var(--st-accent) 16%,#fff);box-shadow:inset 0 0 0 max(2px,calc(2.5*var(--u))) color-mix(in srgb,var(--st-accent) 62%,#fff)}
[data-skin=soft] .st-tr[data-me]{background:color-mix(in srgb,var(--st-accent) 16%,#fff);box-shadow:none}
[data-skin=soft] .st-team{background:color-mix(in srgb,var(--c) 26%,#fff)}
[data-skin=soft] .st-team .st-person{background:rgb(255 255 255/.78)}
[data-skin=soft] .st-seat{border-color:#cbbcf0}
[data-skin=soft] .st-choices .st-choice[aria-checked=true]{background:color-mix(in srgb,var(--st-accent) 15%,#fff);box-shadow:inset 0 0 0 max(2.5px,calc(3*var(--u))) var(--st-accent)}
[data-skin=soft] .st-seg .st-choice[aria-checked=true]{background:linear-gradient(color-mix(in srgb,var(--st-accent) 88%,#fff),var(--st-accent));box-shadow:inset 0 calc(-3*var(--u)) 0 rgb(120 0 60/.16)}
[data-skin=soft] .st-switch{height:calc(30*var(--u));width:calc(52*var(--u))}
[data-skin=soft] .st-switch::after{width:calc(23*var(--u));height:calc(23*var(--u))}
[data-skin=soft] .st-toggle[aria-checked=true] .st-switch{background:var(--st-good)}
[data-skin=soft] .st-thumb[aria-checked=true]{background:color-mix(in srgb,var(--c) 34%,#fff);box-shadow:inset 0 0 0 max(2.5px,calc(3*var(--u))) var(--c);transform:translateY(calc(-3*var(--u))) scale(1.04)}
[data-skin=soft] .st-hero-art>i{border-radius:46% 54% 57% 43%/48% 44% 56% 52%;background:linear-gradient(150deg,color-mix(in srgb,var(--c) 34%,#fff),color-mix(in srgb,var(--c) 66%,#fff));animation:st-blob 9s ease-in-out infinite alternate}
@keyframes st-blob{to{transform:rotate(50deg) scale(1.06)}}
[data-skin=soft] .st-hero-art>.st-pic{animation:st-bob 3s ease-in-out infinite;filter:drop-shadow(0 calc(12*var(--u)) calc(8*var(--u)) rgb(90 60 160/.3))}
[data-skin=soft] .st-stats dd{height:calc(13*var(--u))}
[data-skin=soft] .st-stats dd i{box-shadow:inset 0 calc(-3*var(--u)) 0 rgb(0 0 0/.1)}
[data-skin=soft] .st-chip{background:rgb(255 255 255/.85)}
[data-skin=soft] .st-logo-text .st-l{-webkit-text-stroke:.17em #fff;paint-order:stroke fill;color:var(--st-accent);text-shadow:0 .06em 0 #fff,0 .13em .02em rgb(140 110 210/.42)}
[data-skin=soft] .st-logo-text .st-l:nth-child(4n+2){color:#ff9a3d}
[data-skin=soft] .st-logo-text .st-l:nth-child(4n+3){color:#35c4a8}
[data-skin=soft] .st-logo-text .st-l:nth-child(4n+4){color:var(--st-accent2)}
[data-skin=soft] .st-logo-text .st-l:nth-child(odd){translate:0 -.03em}[data-skin=soft] .st-logo-text .st-l:nth-child(even){translate:0 .03em}
[data-skin=soft] .st-logo-text .st-word{padding:.08em 0 .14em}
[data-skin=soft] .st-brand-t{color:var(--st-accent);-webkit-text-stroke:.22em #fff;paint-order:stroke fill;padding:.1em .16em;margin-inline-start:-.1em}
[data-skin=soft] .st-team-h{font-family:var(--st-display)}
[data-skin=soft] :is(.st-tagline,.st-facts,.st-status){color:#6a5a96;font-weight:700}
[data-skin=soft] :is(.st-results-t,.st-announce,.st-big) .st-l{-webkit-text-stroke:.17em #fff;paint-order:stroke fill;color:var(--st-accent);text-shadow:0 .08em .02em rgb(140 110 210/.42)}
[data-skin=soft] .st-announce .st-l{color:var(--c)}
[data-skin=soft] .st-results-h p{color:#6a5a96}
[data-skin=soft] .st-step-b{border-radius:var(--st-r2) var(--st-r2) 0 0;background:linear-gradient(color-mix(in srgb,var(--c) 58%,#fff),color-mix(in srgb,var(--c) 88%,#fff));box-shadow:inset 0 calc(6*var(--u)) 0 rgb(255 255 255/.5);color:color-mix(in srgb,var(--c) 26%,#2a1850)}
[data-skin=soft] .st-step-b :is(b,small){text-shadow:0 1px 0 rgb(255 255 255/.45)}
[data-skin=soft] .st-award{background:#fff;box-shadow:0 calc(5*var(--u)) 0 rgb(196 178 236/.62)}
[data-skin=soft] .st-award-i{border-radius:40%;box-shadow:inset 0 calc(-4*var(--u)) 0 rgb(0 0 0/.12)}
[data-skin=soft] :is(.st-timer,.st-side,.st-gauge,.st-counter,.st-rank-r,.st-feed-l,.st-hint,.st-banner,.st-prog,.st-crowd,.st-toast,.st-map,.st-board-b,.st-emote-b){box-shadow:0 calc(4*var(--u)) 0 rgb(150 125 210/.55)}
[data-skin=soft] :is(.st-timer,.st-side,.st-rank-r,.st-gauge){border-radius:calc(17*var(--u))}
[data-skin=soft] .st-side{box-shadow:inset 0 calc(3*var(--u)) 0 rgb(255 255 255/.45),0 calc(4*var(--u)) 0 color-mix(in srgb,var(--c) 70%,#3a2a6a)}
[data-skin=soft] .st-rank-p{border-radius:40%}
[data-skin=soft] .st-gauge-b,[data-skin=soft] .st-prog-b{background:#ddd2f5;border-radius:99px}
[data-skin=soft] .st-gauge-g{background:#ffc3d2!important}
[data-skin=soft] .st-rank-r[data-me],[data-skin=soft] .st-feed-l[data-me]{box-shadow:inset 0 0 0 max(2px,calc(2.5*var(--u))) var(--st-accent),0 calc(4*var(--u)) 0 rgb(150 125 210/.55)}
[data-skin=soft] .st-feed-n{color:color-mix(in srgb,var(--c) 76%,#2a1850)}
[data-skin=soft] .st-ab{background:linear-gradient(#fff,#eee6ff);box-shadow:inset 0 calc(-5*var(--u)) 0 rgb(122 92 200/.2),0 calc(5*var(--u)) calc(12*var(--u)) rgb(90 60 170/.35);--c:var(--st-accent)}
[data-skin=soft] .st-ab-c{background:conic-gradient(rgb(90 66 150/.55) calc(var(--v,0)*360deg),transparent 0)}
[data-skin=soft] .st-ab-s{color:#fff}
[data-skin=soft] .st-ab-k{background:#45346e;color:#fff}
[data-skin=soft] .st-kbd{background:#fff;color:#45346e;box-shadow:0 0 0 1.5px #cdbff0,0 calc(3*var(--u)) 0 #cdbff0}
[data-skin=soft] .st-announce-s{background:#fff;padding:.25em 1em;border-radius:99px;box-shadow:0 calc(4*var(--u)) 0 rgb(150 125 210/.55)}
[data-skin=soft] .st-big>i{border-color:#fff}
[data-skin=soft] :is(.st-link,.st-modal,.st-board){background:rgb(120 96 190/.5)}
[data-skin=soft] .st-link[data-kind=waiting]{background:none}
[data-skin=soft] .st-tip .st-pic{color:${deep('var(--st-accent)')}}
[data-skin=soft] .st-meter{height:calc(26*var(--u));background:#fff;padding:calc(5*var(--u));box-shadow:0 calc(5*var(--u)) 0 rgb(196 178 236/.62)}
[data-skin=soft] .st-meter i{background:linear-gradient(90deg,var(--st-accent),#ffb23d)}
[data-skin=soft] .st-bubble-in{border-radius:calc(22*var(--u));color:var(--k,#45346e)}
[data-skin=soft] .st-combo-l{color:#fff;-webkit-text-stroke:.2em #6d56b8;paint-order:stroke fill}
[data-skin=soft] .st-combo-v,[data-skin=soft] .st-pop{-webkit-text-stroke:.18em #fff;paint-order:stroke fill;text-shadow:0 .08em 0 rgb(120 90 190/.5)}
[data-skin=soft] .st-tag-n{-webkit-text-stroke:.26em #fff;paint-order:stroke fill;text-shadow:none;color:color-mix(in srgb,var(--c) 80%,#2a1850)}
[data-skin=soft] .st-tag-h{background:#fff;box-shadow:0 0 0 2px #fff}
[data-skin=soft] .st-swatch[aria-checked=true]{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--c)}
[data-skin=soft] .st-bg-skin{background:linear-gradient(180deg,var(--st-bg2) 0%,#e6e4ff 42%,var(--st-bg) 78%)}
[data-skin=soft] .st-bg-skin i:nth-child(1){right:7%;top:8%;width:calc(210*var(--u));height:calc(210*var(--u));border-radius:50%;background:radial-gradient(circle,#fff6d0 34%,rgb(255 238 160/.55) 36% 52%,rgb(255 238 160/.25) 54% 70%,transparent 71%);animation:st-breathe 6s ease-in-out infinite alternate}
@keyframes st-breathe{to{transform:scale(1.09)}}
[data-skin=soft] .st-bg-skin i:nth-child(2){left:-10%;top:12%;width:130%;height:46%;background:${svg(900, 300, '<g fill="#fff"><g opacity=".9"><circle cx="110" cy="120" r="42"/><circle cx="160" cy="98" r="54"/><circle cx="216" cy="122" r="42"/><rect x="72" y="118" width="184" height="46" rx="23"/></g><g opacity=".75"><circle cx="560" cy="66" r="30"/><circle cx="598" cy="50" r="38"/><circle cx="640" cy="68" r="28"/><rect x="534" y="64" width="132" height="34" rx="17"/></g><g opacity=".6"><circle cx="770" cy="206" r="36"/><circle cx="815" cy="186" r="46"/><circle cx="862" cy="208" r="34"/><rect x="738" y="204" width="156" height="38" rx="19"/></g></g>')} 0 0/calc(1100*var(--u)) auto repeat-x;animation:st-clouds 60s linear infinite alternate}
@keyframes st-clouds{to{transform:translateX(9%)}}
[data-skin=soft] .st-bg-skin i:nth-child(3){left:-14%;right:-14%;bottom:-26%;height:56%;background:radial-gradient(ellipse 46% 88% at 24% 100%,#ffb3d2 99%,transparent),radial-gradient(ellipse 52% 74% at 78% 100%,#d6b8ff 99%,transparent),radial-gradient(ellipse 70% 60% at 50% 100%,#ffd0b8 99%,transparent)}
[data-skin=soft] .st-bg-skin i:nth-child(4){inset:0;background:radial-gradient(circle,rgb(255 255 255/.9) 18%,transparent 20%) 0 0/calc(74*var(--u)) calc(74*var(--u)),radial-gradient(circle,rgb(255 255 255/.7) 10%,transparent 12%) calc(37*var(--u)) calc(37*var(--u))/calc(74*var(--u)) calc(74*var(--u));-webkit-mask:linear-gradient(transparent 40%,#000);mask:linear-gradient(transparent 40%,#000);opacity:.5}
`;

/* Night drive. Cut corners, glowing tubes, brackets, a moving grid, glitchy cuts. */
const cut = (c) => `polygon(${c} 0,100% 0,100% calc(100% - ${c}),calc(100% - ${c}) 100%,0 100%,0 ${c})`;
const brackets = (color, l, w) => ['0 0/' + l + ' ' + w, '0 0/' + w + ' ' + l, '100% 0/' + l + ' ' + w, '100% 0/' + w + ' ' + l, '0 100%/' + l + ' ' + w, '0 100%/' + w + ' ' + l, '100% 100%/' + l + ' ' + w, '100% 100%/' + w + ' ' + l].map((p) => 'linear-gradient(' + color + ',' + color + ') ' + p + ' no-repeat').join(',');
const neon = `
.st[data-skin=neon]{--st-accent:#19f0ff;--st-accent2:#ff2bd1;--st-on:#04121c;--st-bg:#0a0322;--st-bg2:#2a0b52;--st-ink:#ecfbff;--st-dim:#9fb2dc;--st-line:color-mix(in srgb,var(--st-accent) 42%,transparent);--st-panel:rgb(11 6 34/.84);--st-panel2:color-mix(in srgb,var(--st-accent) 9%,transparent);--st-hud:rgb(9 5 28/.8);--st-hud-ink:#ecfbff;--st-track:rgb(140 160 255/.2);--st-focus:#fff;
--st-good:#3dffa2;--st-bad:#ff3860;--st-warn:#ffb03a;--st-info:#4ea8ff;
--st-r:0px;--st-r2:0px;--st-rb:0px;--st-ra:0px;--cc:calc(12*var(--u));
--st-display:Bahnschrift,"DIN Condensed","DIN Alternate","Avenir Next Condensed","Roboto Condensed","sans-serif-condensed","Arial Narrow",system-ui,sans-serif;--st-body:Bahnschrift,"Avenir Next","Segoe UI",Roboto,system-ui,sans-serif;--st-dw:700;--st-ds:.06em;--st-dt:uppercase;--st-dk:.92;
--st-ease:cubic-bezier(.1,.9,.1,1);--st-spring:cubic-bezier(.1,1.3,.3,1);--st-t:.5s;--st-in:st-glitch;--st-scrim:linear-gradient(rgb(8 3 30/.72),rgb(8 3 30/.35) 40%,rgb(8 3 30/.85))}
[data-skin=neon] :is(.st-col,.st-choose,.st-panel,.st-results-table){background:${brackets('var(--st-accent)', 'calc(16*var(--u))', 'max(2px,calc(2.5*var(--u)))')},linear-gradient(180deg,color-mix(in srgb,var(--st-accent) 10%,transparent),transparent 30%),var(--st-panel);box-shadow:inset 0 0 0 1px var(--st-line),0 0 calc(34*var(--u)) color-mix(in srgb,var(--st-accent) 13%,transparent)}
[data-skin=neon] .st-choose{background:${brackets('var(--st-accent2)', 'calc(16*var(--u))', 'max(2px,calc(2.5*var(--u)))')},linear-gradient(180deg,color-mix(in srgb,var(--st-accent2) 12%,transparent),transparent 36%),var(--st-panel);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-accent2) 42%,transparent),0 0 calc(34*var(--u)) color-mix(in srgb,var(--st-accent2) 14%,transparent)}
[data-skin=neon] :is(.st-modal-in,.st-link-in,.st-board>.st-panel){--st-panel:rgb(11 6 34/.95)}
[data-skin=neon] .st-btn{font-family:var(--st-display);text-transform:uppercase;letter-spacing:.1em;font-weight:700;clip-path:${cut('var(--cc)')};background:linear-gradient(135deg,var(--st-accent),color-mix(in srgb,var(--st-accent) 40%,var(--st-accent2)));isolation:isolate}
[data-skin=neon] .st-btn::before{content:"";position:absolute;inset:max(1.5px,calc(1.7*var(--u)));clip-path:${cut('calc(var(--cc) - 1px)')};background:#110838;z-index:-1;transition:opacity .15s}
[data-skin=neon] .st-btn:enabled:hover::before{opacity:.72}
[data-skin=neon] .st-btn.st-primary{background:linear-gradient(100deg,var(--st-accent),color-mix(in srgb,var(--st-accent) 30%,var(--st-accent2)) 70%,var(--st-accent2))}
[data-skin=neon] .st-btn.st-primary::before{display:none}
[data-skin=neon] .st-btn.st-primary::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,rgb(255 255 255/.75) 50%,transparent 60%);transform:translateX(-100%);animation:st-sheen2 3.2s ease-in-out infinite}
@keyframes st-sheen2{0%,55%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
[data-skin=neon] .st-btn.st-isready{background:var(--st-good);color:var(--st-good)}
[data-skin=neon] .st-btn.st-ghost{background:none;opacity:1;color:var(--st-dim)}
[data-skin=neon] .st-btn.st-ghost::before{display:none}
[data-skin=neon] .st-btn.st-ghost:enabled:hover{color:var(--st-accent)}
[data-skin=neon] .st-btn.st-invite{background:var(--st-accent2)}
[data-skin=neon] .st-join:disabled{background:none}[data-skin=neon] .st-join:disabled::before{display:none}
[data-skin=neon] .st-icon{clip-path:${cut('calc(8*var(--u))')};color:var(--st-accent);background:color-mix(in srgb,var(--st-accent) 15%,#0b0622)}
[data-skin=neon] :is(.st-kick,.st-modal-x){background:none}
[data-skin=neon] .st-person,[data-skin=neon] .st-tr:not(.st-th){background:linear-gradient(90deg,color-mix(in srgb,var(--c) 34%,transparent),color-mix(in srgb,var(--c) 5%,transparent) 62%);box-shadow:inset max(3px,calc(3*var(--u))) 0 0 var(--c)}
[data-skin=neon] .st-person[data-me],[data-skin=neon] .st-tr[data-me]{box-shadow:inset max(3px,calc(3*var(--u))) 0 0 var(--c),inset 0 0 0 1px var(--st-accent),0 0 calc(14*var(--u)) color-mix(in srgb,var(--st-accent) 34%,transparent)}
[data-skin=neon] .st-ava{clip-path:${cut('24%')}}
[data-skin=neon] .st-ava::before{background:linear-gradient(135deg,rgb(255 255 255/.35),transparent 48%),repeating-linear-gradient(transparent 0 3px,rgb(0 0 0/.12) 3px 4px)}
[data-skin=neon] .st-mark-ready{border-radius:0;clip-path:${cut('26%')}}
[data-skin=neon] .st-person[data-ready] .st-mark-ready{color:#04121c}
[data-skin=neon] .st-team{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 26%,transparent),transparent 70%);box-shadow:inset 0 max(2px,calc(2*var(--u))) 0 var(--c)}
[data-skin=neon] .st-team-h{font-family:var(--st-display);text-transform:uppercase;letter-spacing:.08em}
[data-skin=neon] .st-team-n{border-radius:0;clip-path:${cut('28%')}}
[data-skin=neon] .st-seat{border-width:1px;text-transform:uppercase;letter-spacing:.05em;font-size:max(11px,calc(12.5*var(--u)))}
[data-skin=neon] .st-opt h3{text-transform:uppercase;letter-spacing:.14em;color:var(--st-accent);font-size:max(11px,calc(12.5*var(--u)))}
[data-skin=neon] .st-choices .st-choice,[data-skin=neon] :is(.st-choice-guest,.st-toggle){clip-path:${cut('calc(9*var(--u))')}}
[data-skin=neon] .st-choices .st-choice[aria-checked=true]{background:linear-gradient(90deg,color-mix(in srgb,var(--st-accent) 40%,transparent),color-mix(in srgb,var(--st-accent2) 30%,transparent));box-shadow:none}
[data-skin=neon] .st-choices .st-choice[aria-checked=true]::before{content:"";position:absolute;inset-block:0;inset-inline-start:0;width:max(3px,calc(4*var(--u)));background:var(--st-accent)}
[data-skin=neon] .st-seg{clip-path:${cut('calc(9*var(--u))')}}
[data-skin=neon] .st-seg .st-choice{text-transform:uppercase;letter-spacing:.06em}
[data-skin=neon] .st-thumb{clip-path:${cut('calc(10*var(--u))')}}
[data-skin=neon] .st-thumb[aria-checked=true]{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 62%,transparent),color-mix(in srgb,var(--c) 18%,transparent));box-shadow:inset 0 calc(-3*var(--u)) 0 var(--c)}
[data-skin=neon] .st-thumb-n{text-transform:uppercase;letter-spacing:.04em}
[data-skin=neon] .st-switch{border-radius:0;clip-path:${cut('calc(6*var(--u))')}}
[data-skin=neon] .st-switch::after{border-radius:0;clip-path:${cut('calc(5*var(--u))')}}
[data-skin=neon] .st-stats dd{border-radius:0;height:calc(7*var(--u));transform:skewX(-30deg)}
[data-skin=neon] .st-stats dd i{border-radius:0;box-shadow:0 0 calc(12*var(--u)) var(--c)}
[data-skin=neon] .st-hero-art>i{border-radius:0;width:calc(var(--a)*1.2);height:calc(var(--a)*1.04);clip-path:polygon(50% 0,100% 100%,0 100%);background:linear-gradient(color-mix(in srgb,var(--c) 90%,#fff),color-mix(in srgb,var(--c) 24%,transparent))}
[data-skin=neon] .st-hero-art>i{opacity:.62}
[data-skin=neon] .st-hero-art>.st-pic{filter:drop-shadow(0 0 calc(18*var(--u)) color-mix(in srgb,var(--c) 80%,transparent))}
[data-skin=neon] .st-hero-t .st-h{text-shadow:0 0 .35em var(--c)}
[data-skin=neon] .st-chip{border-radius:0;clip-path:${cut('calc(8*var(--u))')};text-transform:uppercase;letter-spacing:.05em}
[data-skin=neon] .st-logo-text .st-l{color:#fff;text-shadow:0 0 .03em #fff,0 0 .1em var(--st-accent),0 0 .28em var(--st-accent),0 0 .7em color-mix(in srgb,var(--st-accent) 70%,transparent)}
[data-skin=neon] .st-logo-text .st-w:nth-child(even) .st-l{text-shadow:0 0 .03em #fff,0 0 .1em var(--st-accent2),0 0 .28em var(--st-accent2),0 0 .7em color-mix(in srgb,var(--st-accent2) 70%,transparent)}
[data-skin=neon] .st-logo-text .st-l:nth-child(3){animation:st-letter .5s both,st-flicker 5s 1.5s steps(1) infinite}
@keyframes st-flicker{0%,100%{opacity:1}91%{opacity:.3}92%{opacity:1}94%{opacity:.25}96%{opacity:1}}
[data-skin=neon] .st-tagline{text-transform:uppercase;letter-spacing:.2em;font-size:max(12px,calc(17*var(--u)));font-weight:700;color:#fff;text-shadow:0 0 .5em #12022e,0 0 .9em #12022e,0 1px 2px #12022e}
[data-skin=neon] :is(.st-facts,.st-status){text-transform:uppercase;letter-spacing:.08em;font-size:max(12px,calc(13*var(--u)))}
[data-form=tall][data-skin=neon] .st-facts{letter-spacing:.01em;column-gap:calc(12*var(--u));font-size:max(11px,calc(12*var(--u)))}
[data-skin=neon] .st-facts li::before,[data-skin=neon] .st-dots i{border-radius:0;transform:rotate(45deg)}
[data-skin=neon] .st-brand-t{text-shadow:0 0 .4em var(--st-accent)}
[data-skin=neon] :is(.st-results-t,.st-announce,.st-big) .st-l{text-shadow:0 0 .05em #fff,0 0 .2em var(--c,var(--st-accent)),0 0 .55em var(--c,var(--st-accent));color:#fff}
[data-skin=neon] .st-results-h p{color:var(--st-ink)}
[data-skin=neon] .st-step-b small{text-shadow:0 1px 3px rgb(4 2 20/.8)}
[data-skin=neon] .st-step-b{color:#fff;border-radius:0;background:linear-gradient(color-mix(in srgb,var(--c) 66%,transparent),color-mix(in srgb,var(--c) 12%,transparent));box-shadow:inset 0 max(3px,calc(3*var(--u))) 0 var(--c),0 calc(-6*var(--u)) calc(24*var(--u)) color-mix(in srgb,var(--c) 42%,transparent)}
[data-skin=neon] .st-award{clip-path:${cut('calc(12*var(--u))')};background:linear-gradient(90deg,color-mix(in srgb,var(--c) 30%,transparent),transparent 70%),rgb(11 6 34/.9);box-shadow:inset max(3px,calc(3*var(--u))) 0 0 var(--c)}
[data-skin=neon] .st-award-i{border-radius:0;clip-path:${cut('26%')};color:#04121c}
[data-skin=neon] .st-award-t small{text-transform:uppercase;letter-spacing:.08em}
[data-skin=neon] :is(.st-timer,.st-hint,.st-banner,.st-prog,.st-toast,.st-counter,.st-crowd){border-radius:0;clip-path:${cut('calc(9*var(--u))')};background:linear-gradient(180deg,color-mix(in srgb,var(--st-accent) 24%,#0a0520),rgb(9 5 28/.9))}
[data-skin=neon] .st-timer-v{letter-spacing:.04em;text-shadow:0 0 .4em var(--st-accent)}
[data-skin=neon] .st-side{border-radius:0;clip-path:polygon(0 0,100% 0,calc(100% - calc(9*var(--u))) 100%,0 100%);background:linear-gradient(90deg,color-mix(in srgb,var(--c) 76%,#0a0520),var(--c))}
[data-skin=neon] .st-side[data-end]{clip-path:polygon(0 0,100% 0,100% 100%,calc(9*var(--u)) 100%);background:linear-gradient(90deg,var(--c),color-mix(in srgb,var(--c) 76%,#0a0520))}
[data-skin=neon] :is(.st-rank-r,.st-feed-l,.st-gauge){border-radius:0;background:linear-gradient(90deg,rgb(9 5 28/.86),rgb(9 5 28/.55))}
[data-skin=neon] .st-rank-r{box-shadow:inset max(2px,calc(2.5*var(--u))) 0 0 var(--c)}
[data-skin=neon] .st-rank-p{background:none;color:var(--c)}
[data-skin=neon] .st-rank-r[data-me],[data-skin=neon] .st-feed-l[data-me]{box-shadow:inset 0 0 0 1px var(--st-accent),0 0 calc(12*var(--u)) color-mix(in srgb,var(--st-accent) 40%,transparent)}
[data-skin=neon] .st-gauge{transform:skewX(-14deg);padding-inline:calc(9*var(--u));box-shadow:inset 0 0 0 1px var(--st-line)}
[data-skin=neon] .st-gauge>:is(.st-gauge-i,.st-gauge-v),[data-skin=neon] .st-gauge-l{transform:skewX(14deg)}
[data-skin=neon] .st-gauge-b,[data-skin=neon] .st-prog-b{border-radius:0;background:rgb(120 140 255/.16)}
[data-skin=neon] .st-gauge-f{box-shadow:0 0 calc(14*var(--u)) var(--c)}
[data-skin=neon] :is(.st-prog-b i,.st-meter,.st-meter i){border-radius:0}
[data-skin=neon] .st-ab{border-radius:0;background:none;--c:var(--st-accent);--oct:polygon(28% 0,72% 0,100% 28%,100% 72%,72% 100%,28% 100%,0 72%,0 28%)}
[data-skin=neon] .st-ab::before,[data-skin=neon] .st-ab::after{content:"";position:absolute;inset:0;clip-path:var(--oct);background:linear-gradient(160deg,var(--st-accent),var(--st-accent2));z-index:-2}
[data-skin=neon] .st-ab{isolation:isolate}
[data-skin=neon] .st-ab::after{inset:max(2px,calc(2*var(--u)));background:radial-gradient(circle,#24105e,#0c0528);z-index:-1}
[data-skin=neon] .st-ab-c{clip-path:var(--oct)}
[data-skin=neon] .st-ab-l{text-transform:uppercase;letter-spacing:.05em}
[data-skin=neon] .st-ab-k{border-radius:0;background:#0c0528;color:var(--st-accent);box-shadow:inset 0 0 0 1px var(--st-accent)}
[data-skin=neon] .st-ab-n{border-radius:0;background:var(--st-accent2);color:var(--st-on2,#fff)}
[data-skin=neon] .st-ab[data-active]{box-shadow:none}
[data-skin=neon] .st-ab[data-active]::after{background:radial-gradient(circle,color-mix(in srgb,var(--st-accent) 70%,#0c0528),#24105e)}
[data-skin=neon] :is(.st-board-b,.st-emote-b){border-radius:0;clip-path:none;box-shadow:inset 0 0 0 1px var(--st-accent)}
[data-skin=arcade] :is(.st-board-b,.st-emote-b){clip-path:none}
[data-skin=neon] .st-map{box-shadow:inset 0 0 0 1px var(--st-accent),0 0 calc(18*var(--u)) color-mix(in srgb,var(--st-accent) 30%,transparent)}
[data-skin=neon] .st-kbd{background:none;box-shadow:inset 0 0 0 1px var(--st-accent);color:var(--st-accent);border-radius:0}
[data-skin=neon] .st-announce-s{text-transform:uppercase;letter-spacing:.14em;padding:.25em 1.4em;background:linear-gradient(90deg,transparent,rgb(9 5 28/.85) 20% 80%,transparent)}
[data-skin=neon] .st-announce .st-word{animation:st-glitch .4s both}
[data-skin=neon] .st-big>i{border-radius:0;transform:rotate(45deg);border-width:calc(4*var(--u));box-shadow:0 0 calc(30*var(--u)) var(--st-accent),inset 0 0 calc(30*var(--u)) var(--st-accent);animation:st-diamond .9s ease-out both}
@keyframes st-diamond{from{opacity:1;transform:rotate(45deg) scale(.25)}to{opacity:0;transform:rotate(135deg) scale(1.2)}}
[data-skin=neon] .st-combo-v{text-shadow:0 0 .3em currentColor}
[data-skin=neon] .st-wheel-i{border-radius:0;clip-path:${cut('24%')}}
[data-skin=neon] .st-meter{height:calc(10*var(--u));transform:skewX(-30deg);overflow:visible}
[data-skin=neon] .st-meter i{background:linear-gradient(90deg,var(--st-accent),var(--st-accent2));box-shadow:0 0 calc(18*var(--u)) var(--st-accent)}
[data-skin=neon] .st-loading-l{text-transform:uppercase;letter-spacing:.14em}
[data-skin=neon] .st-bubble-in{border-radius:0;clip-path:none;background:var(--c,#ecfbff)}
[data-skin=neon] .st-bg-skin{background:linear-gradient(180deg,var(--st-bg) 0%,var(--st-bg2) 40%,#8a1a86 61%,#0b0424 61.5%)}
[data-skin=neon] .st-bg-skin i:nth-child(1){inset:0 0 40%;background:radial-gradient(#fff 1px,transparent 1.3px) 20px 30px/190px 160px,radial-gradient(#b7c4ff 1px,transparent 1.3px) 110px 90px/150px 130px;opacity:.8}
[data-skin=neon] .st-bg-skin i:nth-child(2){left:50%;top:61%;width:calc(min(var(--w),var(--h))*.54);height:calc(min(var(--w),var(--h))*.54);margin:calc(min(var(--w),var(--h))*-.36) calc(min(var(--w),var(--h))*-.27) 0;border-radius:50%;background:linear-gradient(#ffd24a,#ff4f8b 52%,#c21cff);-webkit-mask:linear-gradient(#000 0 40%,transparent 40% 42%,#000 42% 50%,transparent 50% 53%,#000 53% 60%,transparent 60% 64%,#000 64% 69%,transparent 69%);mask:linear-gradient(#000 0 40%,transparent 40% 42%,#000 42% 50%,transparent 50% 53%,#000 53% 60%,transparent 60% 64%,#000 64% 69%,transparent 69%);opacity:.9}
[data-skin=neon] .st-bg-skin i:nth-child(3){left:-100%;right:-100%;top:61%;height:60%;overflow:hidden;transform-origin:50% 0;transform:perspective(calc(260*var(--u))) rotateX(62deg);background:linear-gradient(rgb(11 4 36/0),rgb(11 4 36/0))}
[data-skin=neon] .st-bg-skin i:nth-child(3)::before{content:"";position:absolute;inset:-60px 0 0;background:linear-gradient(90deg,var(--st-accent2) 2px,transparent 2px) 50% 0/60px 60px,linear-gradient(var(--st-accent2) 2px,transparent 2px) 0 0/60px 60px;animation:st-road 1.3s linear infinite}
@keyframes st-road{to{transform:translateY(60px)}}
[data-skin=neon] .st-bg-skin i:nth-child(4){inset:0;background:linear-gradient(180deg,transparent 58%,color-mix(in srgb,var(--st-accent2) 55%,transparent) 61%,transparent 70%),repeating-linear-gradient(transparent 0 3px,rgb(0 0 0/.14) 3px 4px)}
`;

/* ---------------------------------------------------------------- type foundry
 * Lettering that looks the same on every device without shipping a font file. Letters are skeletons, a pen with a shape
 * walks along them, and the outlines become a small TrueType font in memory. About ten milliseconds per typeface.
 *
 * Skeleton: 'width stroke|stroke'. Points are x,y with 0 to 1 from the baseline to the letter height. 'o' rounds a corner,
 * '*' closes a stroke, a single point is a dot. */
const UPPER = {
  A: '1.06 0,0 .5,1 1,0|.19,.3 .81,.3',
  B: '.98 0,0 0,1 .92,1o .92,.54o 0,.54|.5,.54 1,.54o 1,0o 0,0',
  C: '.98 1,.74 1,1o 0,1o 0,0o 1,0o 1,.26',
  D: '1.02 *0,0 0,1 1,1o 1,0o',
  E: '.84 1,1 0,1 0,0 1,0|0,.52 .86,.52',
  F: '.82 1,1 0,1 0,0|0,.5 .86,.5',
  G: '1.02 1,.76 1,1o 0,1o 0,0o 1,0o 1,.46 .56,.46',
  H: '1.02 0,1 0,0|1,1 1,0|0,.52 1,.52',
  I: '0 0,1 0,0',
  J: '.8 1,1 1,0o 0,0o 0,.3',
  K: '1.02 0,1 0,0|1,1 .04,.4|.34,.6 1,0',
  L: '.8 0,1 0,0 1,0',
  M: '1.3 0,0 0,1 .5,.3 1,1 1,0',
  N: '1.06 0,0 0,1 1,0 1,1',
  O: '1.04 *0,0o 0,1o 1,1o 1,0o',
  P: '.98 0,0 0,1 1,1o 1,.42o 0,.42',
  Q: '1.04 *0,0o 0,1o 1,1o 1,0o|.6,.3 1.06,-.1',
  R: '1.02 0,0 0,1 1,1o 1,.44o 0,.44|.5,.44 1,0',
  S: '.96 1,.78 1,1o 0,1o 0,.53o 1,.53o 1,0o 0,0o 0,.22',
  T: '.98 0,1 1,1|.5,1 .5,0',
  U: '1.02 0,1 0,0o 1,0o 1,1',
  V: '1.06 0,1 .5,0 1,1',
  W: '1.46 0,1 .25,0 .5,.74 .75,0 1,1',
  X: '1.04 0,1 1,0|1,1 0,0',
  Y: '1.04 0,1 .5,.46 1,1|.5,.46 .5,0',
  Z: '.94 0,1 1,1 0,0 1,0',
};
const DIGITS = {
  0: '.94 *0,0o 0,1o 1,1o 1,0o',
  1: '.46 0,.74 .8,1 .8,0',
  2: '.9 0,.72 0,1o 1,1o 1,.56o 0,0 1,0',
  3: '.9 0,.8 0,1o .94,1o .94,.54o .4,.54|.4,.54 1,.54o 1,0o 0,0o 0,.2',
  4: '.98 .74,0 .74,1 0,.26 1,.26',
  5: '.9 .94,1 .08,1 .04,.58 1,.58o 1,0o 0,0o 0,.2',
  6: '.92 .92,.84 .92,1o 0,1o 0,0o 1,0o 1,.57o 0,.57o',
  7: '.86 0,1 1,1 .34,0',
  8: '.94 *.06,.54o .06,1o .94,1o .94,.54o|*0,0o 0,.54o 1,.54o 1,0o',
  9: '.92 .08,.16 .08,0o 1,0o 1,1o 0,1o 0,.43o 1,.43o',
};
const SIGNS = {
  '!': '0 0,1 0,.36|0,0',
  '?': '.8 0,.74 0,1o 1,1o 1,.54o .5,.54o .5,.32|.5,0',
  '.': '0 0,0',
  ',': '.1 1,.02 0,-.15',
  ':': '0 0,.04|0,.6',
  ';': '.1 1,.6|1,.02 0,-.15',
  '-': '.52 0,.42 1,.42',
  '+': '.8 0,.42 1,.42|.5,.76 .5,.08',
  '=': '.78 0,.6 1,.6|0,.26 1,.26',
  '/': '.72 0,-.06 1,1.06',
  "'": '0 0,1 0,.76',
  '"': '.34 0,1 0,.76|1,1 1,.76',
  '(': '.34 1,1.1 0,.9o 0,.1o 1,-.1',
  ')': '.34 0,1.1 1,.9o 1,.1o 0,-.1',
  '&': '1.1 1,0 .14,.66o .14,1o .7,1o .7,.66o 0,.42o 0,0o .78,0o 1,.42',
  '%': '1.2 .9,1 .1,0|*0,.6o 0,1o .32,1o .32,.6o|*.68,0o .68,.4o 1,.4o 1,0o',
  '#': '1.1 .24,0 .4,1|.6,0 .76,1|0,.32 .94,.32|.06,.68 1,.68',
  '*': '.6 .5,1 .5,.5|0,.88 1,.62|1,.88 0,.62',
  '×': '.86 0,.04 1,.78|0,.78 1,.04',
  '·': '0 0,.42',
  '…': '1.1 0,0|.5,0|1,0',
};
const SAME = { '–': '-', '—': '-', '’': "'", '‘': "'", '“': '"', '”': '"' };
// Real lower case. 1 is the x-height here.
const LOWER = {
  a: '1 *0,0o 0,1o 1,1o 1,0o|1,1 1,0',
  b: '1 *0,0o 0,1o 1,1o 1,0o|0,1.44 0,0',
  c: '.9 1,.74 1,1o 0,1o 0,0o 1,0o 1,.26',
  d: '1 *0,0o 0,1o 1,1o 1,0o|1,1.44 1,0',
  e: '.98 0,.5 1,.5 1,1o 0,1o 0,0o 1,0o 1,.16',
  f: '.62 1,1.44 .42,1.44o .42,0|0,.96 .96,.96',
  g: '1 *0,0o 0,1o 1,1o 1,0o|1,1 1,-.4o .06,-.4',
  h: '.98 0,1.44 0,0|0,.5 0,1o 1,1o 1,0',
  i: '0 0,1 0,0|0,1.48',
  ı: '0 0,1 0,0',
  j: '.36 1,1 1,-.4o 0,-.4|1,1.48',
  k: '.94 0,1.44 0,0|1,1 .06,.4|.36,.6 1,0',
  l: '.52 0,1.44 0,0o 1,0',
  m: '1.56 0,1 0,0|0,.5 0,1o .5,1o .5,0|.5,.5 .5,1o 1,1o 1,0',
  n: '.98 0,1 0,0|0,.5 0,1o 1,1o 1,0',
  o: '1.02 *0,0o 0,1o 1,1o 1,0o',
  p: '1 *0,0o 0,1o 1,1o 1,0o|0,1 0,-.42',
  q: '1 *0,0o 0,1o 1,1o 1,0o|1,1 1,-.42',
  r: '.62 0,1 0,0|0,.5 0,1o 1,1',
  s: '.88 1,.8 1,1o 0,1o 0,.52o 1,.52o 1,0o 0,0o 0,.2',
  t: '.66 .4,1.36 .4,0o 1,0|0,.98 .96,.98',
  u: '.98 0,1 0,0o 1,0o 1,.5|1,1 1,0',
  v: '.98 0,1 .5,0 1,1',
  w: '1.44 0,1 .25,0 .5,.8 .75,0 1,1',
  x: '.96 0,1 1,0|1,1 0,0',
  y: '.98 0,1 .5,.06|1,1 .32,-.42',
  z: '.88 0,1 1,1 0,0 1,0',
};
// Accents around x = 0, from their lower edge at 0 to 1. A minus sign puts them under the letter.
const MARKS = {
  '\u0301': '-.35,0 .4,1', '\u0300': '.35,0 -.4,1', '\u0302': '-.7,0 0,.9 .7,0', '\u030c': '-.7,1 0,.1 .7,1', '\u0308': '-.6,.5|.6,.5',
  '\u0303': '-.85,.15 -.45,.9o .45,.1o .85,.85', '\u030a': '*-.5,0o -.5,1.1o .5,1.1o .5,0o', '\u0304': '-.7,.5 .7,.5', '\u0306': '-.65,1 -.6,.05o .6,.05o .65,1',
  '\u0307': '0,.5', '\u030b': '-.7,0 -.3,1|.2,0 .7,1', '\u0327': '-0,0 .12,-.45 -.4,-.62', '\u0328': '-0,0 -.25,-.6 .3,-.62',
};
const ACCENTED = 'ÁÀÂÄÃÅĀĂĄÇĆČĎÉÈÊËĒĖĘĚĞĢÍÌÎÏĪĮİĶĹĻĽŃŅŇÑÓÒÔÖÕŌŐŔŘŚŞŠŢŤÚÙÛÜŪŮŰÝŸŹŻŽ';
const BARRED = { Đ: ['D', '-.16,.52 .46,.52'], Ø: ['O', '-.04,-.08 1.04,1.08'], Ł: ['L', '-.2,.36 .5,.66'] };

/* Seven rows of seven pixels, two characters of base 16 per row. */
const PIXELS = {
  0: '1c26636363321c', 1: '1838181818187e', 2: '3e63071e3c707f', 3: '3f060c1e03633e', 4: '0e1e36667f0606',
  5: '7e607e0303633e', 6: '1e30607e63633e', 7: '7f63060c181818', 8: '3c62723c4f433e', 9: '3e63633f03063c',
  A: '1c3663637f6363', B: '7e63637e63637e', C: '1e33606060331e', D: '7c66636363667c', E: '7f60607e60607f',
  F: '7f60607e606060', G: '1f30606763331f', H: '6363637f636363', I: '7e18181818187e', J: '0303030303633e',
  K: '63666c787c6e67', L: '6060606060607f', M: '63777f7f6b6363', N: '63737b7f6f6763', O: '3e63636363633e',
  P: '7e6363637e6060', Q: '3e6363636f663d', R: '7e6363677c6e67', S: '3c66603e03633e', T: '7e181818181818',
  U: '6363636363633e', V: '636363773e1c08', W: '63636b7f7f7763', X: '63773e1c3e7763', Y: '6666663c181818',
  Z: '7f070e1c38707f', '!': '38383830300030', '?': '3e63030e180018', '.': '00000000006060', ',': '00000000303060',
  ':': '00606000606000', ';': '00303000303060', '-': '0000007c000000', '+': '0018187e181800', '=': '00007e007e0000',
  '/': '03060c18306000', "'": '30306000000000', '"': '6c6c4800000000', '(': '18306060603018', ')': '60301818183060',
  '&': '386c383b6e663b', '%': '63660c18306646', '#': '247e24247e2400', '*': '0028107c102800', '×': '00663c183c6600',
  '·': '00000060600000', '…': '00000000006c6c',
};

/** The pens. w and h are letter width and height, pen the half axes and angle of the nib, r the reach of a round corner. */
const TYPES = {
  round: { w: 600, h: 700, pen: [92, 86], r: 330, bend: 0.6, round: true, lower: 530, gap: 44 },
  comic: { w: 520, h: 720, pen: [96, 78], r: 210, bend: 0.66, slant: 0.13, wobble: 1, gap: 30 },
  nib: { w: 660, h: 700, pen: [70, 25, 0.5], r: 420, bend: 0.56, serif: 1, small: 0.78, gap: 62 },
  sans: { w: 590, h: 700, pen: [64, 57], r: 340, bend: 0.57, lower: 510, gap: 58 },
  sport: { w: 640, h: 700, pen: [84, 66], r: 230, bend: 0.62, slant: 0.2, lower: 530, gap: 40 },
  tech: { w: 600, h: 700, pen: [39, 39], r: 150, bend: 0, round: true, gap: 74 },
  pixel: { h: 700, gap: 50 },
};

/** Put arcs or chamfers on the marked corners. */
function bendCorners(points, closed, reach, bend) {
  const out = [];
  const n = points.length;
  points.forEach((v, i) => {
    const a = points[(i + n - 1) % n];
    const b = points[(i + 1) % n];
    if (!v[2] || (!closed && (i === 0 || i === n - 1))) return out.push([v[0], v[1]]);
    const la = Math.hypot(a[0] - v[0], a[1] - v[1]);
    const lb = Math.hypot(b[0] - v[0], b[1] - v[1]);
    const ca = Math.min(reach, a[2] ? la / 2 : la);
    const cb = Math.min(reach, b[2] ? lb / 2 : lb);
    const at = (p, l, c) => [v[0] + ((p[0] - v[0]) / l) * c, v[1] + ((p[1] - v[1]) / l) * c];
    const from = at(a, la, ca), to = at(b, lb, cb);
    if (!bend) return out.push(from, to);
    const h1 = at(a, la, ca * (1 - bend)), h2 = at(b, lb, cb * (1 - bend));
    const steps = 10;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, u = 1 - t;
      out.push([0, 1].map((d) => u * u * u * from[d] + 3 * u * u * t * h1[d] + 3 * u * t * t * h2[d] + t * t * t * to[d]));
    }
  });
  return out.filter((p, i) => (!i && !closed) || Math.hypot(p[0] - out.at(i - 1)[0], p[1] - out.at(i - 1)[1]) > 0.8);
}

/** Outline of a stroke drawn with an elliptic pen. Overlaps are fine, fonts fill by winding number. */
function strokeOutline(points, closed, [a, b, tilt = 0], soft, flat) {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  // The point of the pen that is furthest in direction n.
  const reach = (nx, ny) => {
    const x = nx * c + ny * s, y = ny * c - nx * s;
    const l = Math.hypot(a * x, b * y) || 1;
    const px = (a * a * x) / l, py = (b * b * y) / l;
    return [px * c - py * s, px * s + py * c];
  };
  const fan = (out, v, from, turn) => {
    const steps = Math.max(1, Math.ceil(Math.abs(turn) / 0.26));
    for (let k = 0; k <= steps; k++) {
      const p = reach(Math.cos(from + (turn * k) / steps), Math.sin(from + (turn * k) / steps));
      out.push([v[0] + p[0], v[1] + p[1]]);
    }
  };
  if (points.length === 1) {
    const out = [];
    fan(out, points[0], 0, -Math.PI * 2);
    return [out.slice(1)];
  }
  // One side of the path, always the left one. The other side is the left side of the way back.
  const side = (path, out) => {
    const n = path.length;
    const segments = closed ? n : n - 1;
    const dir = (i) => {
      const p = path[i % n], q = path[(i + 1) % n];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [(q[0] - p[0]) / l, (q[1] - p[1]) / l, l];
    };
    for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) {
      const v = path[i];
      const d = dir((i + segments - 1) % segments), e = dir(i);
      const turn = Math.atan2(d[0] * e[1] - d[1] * e[0], d[0] * e[0] + d[1] * e[1]);
      const p = reach(-d[1], d[0]), q = reach(-e[1], e[0]);
      if (Math.abs(turn) < 0.02) {
        out.push([v[0] + q[0], v[1] + q[1]]);
        continue;
      }
      // Where both edges meet.
      const k = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0]);
      const meet = [v[0] + p[0] + d[0] * k, v[1] + p[1] + d[1] * k];
      if (turn > 0) {
        if (-k < d[2] / 2 && -k < e[2] / 2) out.push(meet);
        else out.push([v[0] + p[0], v[1] + p[1]], v, [v[0] + q[0], v[1] + q[1]]);
      } else if (soft || turn > -0.3) fan(out, v, Math.atan2(d[0], -d[1]), turn);
      else if (k < Math.max(a, b) * (flat && Math.abs(d[1]) > 0.42 && Math.abs(e[1]) > 0.42 ? 14 : 2.2)) out.push(meet);
      else out.push([v[0] + p[0], v[1] + p[1]], [v[0] + q[0], v[1] + q[1]]);
    }
    if (closed) return;
    const d = dir(n - 2), v = path[n - 1];
    if (soft) fan(out, v, Math.atan2(d[0], -d[1]), -Math.PI);
    else {
      const p = reach(-d[1], d[0]);
      out.push([v[0] + p[0], v[1] + p[1]], [v[0] - p[0], v[1] - p[1]]);
    }
  };
  const back = [...points].reverse();
  const one = [];
  side(points, one);
  if (!closed) {
    side(back, one);
    return [one];
  }
  const two = [];
  side(back, two);
  return [one, two];
}

/** Keep the part of a contour between two heights. */
function clipHeight(contour, low, high) {
  for (const [edge, sign] of [[low, 1], [high, -1]]) {
    const out = [];
    contour.forEach((p, i) => {
      const q = contour[(i + 1) % contour.length];
      const inP = (p[1] - edge) * sign >= 0, inQ = (q[1] - edge) * sign >= 0;
      if (inP) out.push(p);
      if (inP !== inQ) out.push([p[0] + ((q[0] - p[0]) * (edge - p[1])) / (q[1] - p[1]), edge]);
    });
    contour = out;
  }
  return contour;
}

/** All contours of one letter. */
function drawLetter(spec, T, { w, h, pen, y0 = 0, marks = false }) {
  const [a, b, tilt = 0] = pen;
  const ex = Math.hypot(a * Math.cos(tilt), b * Math.sin(tilt)), ey = Math.hypot(a * Math.sin(tilt), b * Math.cos(tilt));
  const [width, ...rest] = spec.split(' ');
  const box = Math.max(0, +width * w - 2 * ex);
  const out = [];
  for (const stroke of rest.join(' ').split('|')) {
    const closed = stroke[0] === '*';
    const raw = stroke.replace('*', '').split(' ').map((p) => {
      const o = p.endsWith('o');
      const [x, y] = p.replace('o', '').split(',').map(Number);
      return [x, y, o];
    });
    const points = raw.map(([x, y, o]) => (marks ? [x * w, y0 + ey + y * h * 0.8, o] : [ex + x * box, y0 + ey + y * (h - 2 * ey), o]));
    let low = -1e4, high = 1e4;
    if (!T.round && !closed && points.length > 1 && !marks) {
      // Flat ends: run past the line, then cut there.
      for (const [i, j] of [[0, 1], [points.length - 1, points.length - 2]]) {
        const p = points[i], q = points[j], r = raw[i];
        const l = Math.hypot(p[0] - q[0], p[1] - q[1]);
        const dx = (p[0] - q[0]) / l, dy = (p[1] - q[1]) / l;
        const onLine = Math.abs(dy) > 0.42 && (r[1] === 0 || r[1] === 1);
        if (onLine) {
          if (r[1] === 0) low = y0;
          else high = y0 + h;
          const reach = Math.max(a, b) * 2.4;
          if (T.serif) {
            // A wedge under the stem.
            const x = p[0] + (dx / Math.abs(dy)) * ey, line = r[1] === 0 ? y0 : y0 + h, up = r[1] === 0 ? 1 : -1;
            const half = ex * 1.02, wing = half + 46 * (pen[0] / 64);
            const wedge = [[x - wing, line], [x - wing, line + up * 17], [x - half * 0.8, line + up * 62], [x + half * 0.8, line + up * 62], [x + wing, line + up * 17], [x + wing, line]];
            out.push(up > 0 ? wedge : wedge.reverse());
          }
          points[i] = [p[0] + dx * reach, p[1] + dy * reach, false];
        } else if (Math.abs(dx) > 0.6 && (r[0] === 0 || r[0] === 1)) points[i] = [p[0] + Math.sign(dx) * ex, p[1], false];
      }
    }
    // Tips such as the top of an A are cut flat as well.
    if (!T.round && !marks)
      raw.forEach(([, y, o], i) => {
        const p = points[i], near = closed || (i > 0 && i < raw.length - 1) ? [points.at(i - 1), points[(i + 1) % raw.length]] : [];
        if (o || (y !== 0 && y !== 1) || !near.length || near.some((q) => Math.abs(q[1] - p[1]) < 0.42 * Math.hypot(q[0] - p[0], q[1] - p[1]))) return;
        if (y) high = y0 + h;
        else low = y0;
      });
    for (const c of strokeOutline(bendCorners(points, closed, T.r * (h / T.h), T.bend), closed, pen, T.round, low > -1e4 || high < 1e4)) out.push(low > -1e4 || high < 1e4 ? clipHeight(c, low, high) : c);
  }
  return out.filter((c) => c.length > 2);
}

/** Even rhythm without kerning tables: measure the white next to the ink at many heights. */
function bearings(contours, low, high, gap) {
  let left = 1e9, right = -1e9;
  for (const c of contours) for (const [x] of c) (left = Math.min(left, x)), (right = Math.max(right, x));
  let l = 0, r = 0;
  const lines = 11, most = 150;
  for (let k = 0; k < lines; k++) {
    const y = low + ((k + 0.5) / lines) * (high - low);
    let a = 1e9, b = -1e9;
    for (const c of contours)
      for (let i = 0; i < c.length; i++) {
        const p = c[i], q = c[(i + 1) % c.length];
        if (p[1] > y === q[1] > y) continue;
        const x = p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]);
        a = Math.min(a, x);
        b = Math.max(b, x);
      }
    l += Math.min(most, a - left);
    r += Math.min(most, right - b);
  }
  return { left, right, l: Math.max(gap * 0.12, gap - (l / lines) * 0.72), r: Math.max(gap * 0.12, gap - (r / lines) * 0.72) };
}

/** Pixel rows to rectangles. */
function pixelLetter(rows, u, y0 = 0) {
  const out = [];
  rows.forEach((row, j) => {
    for (let i = 0; i < 7; i++) {
      if (!(row & (64 >> i))) continue;
      let e = i;
      while (e < 6 && row & (64 >> (e + 1))) e++;
      const x0 = i * u, x1 = (e + 1) * u, top = y0 + (rows.length - j) * u;
      out.push([[x0, top - u], [x0, top], [x1, top], [x1, top - u]]);
      i = e;
    }
  });
  return out;
}

/** Draw a whole alphabet. @returns {Map<string, { contours: number[][][], advance: number }>} */
function* drawAlphabet(name, { weight = 1, width = 1, slant } = {}) {
  const T = { ...TYPES[name] };
  const all = new Map([[' ', { contours: [], advance: name === 'pixel' ? 500 : Math.round(T.w * 0.42) }]]);
  if (name === 'pixel') {
    const u = T.h / 7;
    for (const [ch, hex] of Object.entries(PIXELS)) {
      const rows = hex.match(/../g).map((x) => parseInt(x, 16));
      const used = 7 - Math.log2((rows.reduce((p, q) => p | q, 0) & -rows.reduce((p, q) => p | q, 0)) || 1);
      // Figures share one width, so that clocks stand still.
      const room = /\d/.test(ch) ? 7 : used, shift = Math.floor((room - used) / 2) * u;
      all.set(ch, { contours: pixelLetter(rows, u).map((c) => c.map(([x, y]) => [x + shift, y])), advance: Math.round((room + 1) * u), wide: used });
      if (/[A-Z]/.test(ch)) all.set(ch.toLowerCase(), all.get(ch));
    }
    for (const [mark, rows] of Object.entries({ '\u0301': [12, 24], '\u0300': [24, 12], '\u0302': [24, 36], '\u030c': [36, 24], '\u0308': [54, 0], '\u0303': [26, 44], '\u030a': [24, 24], '\u0304': [60, 0], '\u0306': [36, 24], '\u0307': [24, 0], '\u030b': [54, 108] }))
      for (const full of ACCENTED) {
        const [base, m] = full.normalize('NFD');
        if (m !== mark) continue;
        const g = all.get(base);
        const one = { contours: [...g.contours, ...pixelLetter(rows, u, 7.5 * u).map((c) => c.map(([x, y]) => [x + ((g.wide - 7) / 2) * u, y]))], advance: g.advance };
        all.set(full, one);
        if (full.toLowerCase().length === 1) all.set(full.toLowerCase(), one);
      }
    for (const [ch, [base]] of Object.entries(BARRED)) all.set(ch, all.get(base)).set(ch.toLowerCase(), all.get(base));
    for (const [ch, base] of Object.entries(SAME)) all.set(ch, all.get(base));
    return all;
  }
  const lean = slant ?? T.slant ?? 0;
  const pen = [T.pen[0] * weight, T.pen[1] * (T.serif ? 1 : weight), T.pen[2]];
  const W = T.w * width;
  let n = 0;
  const add = (ch, contours, low, high, fixed) => {
    n++;
    // A little irregularity keeps cartoon letters alive.
    const tip = T.wobble ? (((n * 37) % 7) - 3) * 0.006 : 0;
    const swell = T.wobble ? 1 + (((n * 53) % 5) - 2) * 0.008 : 1;
    // Spacing is judged on the upright letter, then everything leans around its middle.
    const m = bearings(contours, low, high, T.gap * (1.15 - weight * 0.15));
    let shift = m.l - m.left, advance = m.l + m.r + m.right - m.left;
    if (fixed) (shift += (fixed - advance) / 2), (advance = fixed);
    const place = (c) => c.map(([x, y]) => [(x + shift) * swell + (y - T.h * 0.4) * (lean + tip), y * swell]);
    all.set(ch, { contours: contours.map(place), advance: fixed ?? advance * swell, middle: (m.left + m.right) / 2, place });
    return advance;
  };
  const cap = { w: W, h: T.h, pen };
  const letters = function* (set, box, change = (c) => c) {
    for (const [ch, spec] of Object.entries(set)) yield add(change(ch), drawLetter(spec, T, box), 0, box.h);
  };
  yield* letters(UPPER, cap);
  // Busy signs need a finer pen or they fill in.
  for (const [ch, spec] of Object.entries(SIGNS)) yield add(ch, drawLetter(spec, T, /[×*#%&]/.test(ch) ? { ...cap, pen: pen.map((p, i) => (i < 2 ? Math.min(p, 40 + p * 0.3) : p)) } : cap), 0, T.h);
  // Every figure takes the same room, so clocks do not wobble.
  const figures = Object.entries(DIGITS).map(([ch, spec]) => [ch, drawLetter(spec, T, cap)]);
  yield;
  const room = Math.max(...figures.map(([ch, drawn]) => add(ch, drawn, 0, T.h)));
  for (const [ch, drawn] of figures) yield add(ch, drawn, 0, T.h, room);
  const low = T.lower ? { w: W * 0.86, h: T.lower, pen: pen.map((p, i) => (i < 2 ? p * 0.88 : p)) } : { w: W * (T.small || 1), h: T.h * (T.small || 1), pen: T.small ? [pen[0] * 0.86, pen[1] * 0.95, pen[2]] : pen };
  if (T.lower) yield* letters(LOWER, low);
  else if (T.small) yield* letters(UPPER, low, (c) => c.toLowerCase());
  else for (const ch of Object.keys(UPPER)) all.set(ch.toLowerCase(), all.get(ch));
  for (const [ch, base] of Object.entries(SAME)) all.set(ch, all.get(base));
  // Letters with accents.
  const plain = pen.map((p, i) => (i < 2 ? p * (T.serif ? 0.8 : 0.66) : p));
  for (const upper of ACCENTED)
    for (const full of [upper, upper.toLowerCase()]) {
      if (full.length > 1) continue; // the lower case of a dotted capital i
      const [base, mark, extra] = full.normalize('NFD');
      if (extra || !MARKS[mark] || !all.has(base)) continue;
      const small = full !== upper;
      if (small && !T.lower && !T.small) {
        all.set(full, all.get(upper));
        continue;
      }
      const letter = all.get(small && T.lower && base === 'i' ? 'ı' : base);
      const top = small ? (T.lower && /[dl]/.test(base) ? low.h * 1.44 : low.h) : T.h;
      const spec = MARKS[mark];
      const y0 = spec.startsWith('-0') ? 0 : top + T.h * 0.055;
      const nib = mark === '\u030a' ? plain.map((p, i) => (i < 2 ? Math.min(p, 40) : p)) : plain;
      const drawn = drawLetter('0 ' + spec, T, { w: T.h * 0.2, h: T.h * 0.2, pen: nib, y0, marks: true });
      yield all.set(full, { contours: [...letter.contours, ...drawn.map((c) => letter.place(c.map(([x, y]) => [x + letter.middle, y])))], advance: letter.advance });
    }
  const barred = (ch, base, spec, box) => {
    const letter = all.get(base);
    const thin = pen.map((p, i) => (i < 2 ? p * 0.72 : p));
    all.set(ch, { contours: [...letter.contours, ...drawLetter(spec, T, { ...box, pen: thin }).map(letter.place)], advance: letter.advance });
  };
  for (const [ch, [base, bar]] of Object.entries(BARRED)) {
    const width = UPPER[base].split(' ')[0] + ' ', small = ch.toLowerCase();
    yield barred(ch, base, width + bar, cap);
    if (T.lower) barred(small, base.toLowerCase(), { đ: '1 .5,1.2 1.2,1.2', ø: '1.02 -.04,-.1 1.04,1.1', ł: '.52 -.3,.6 .6,.95' }[small], low);
    else if (T.small) barred(small, base.toLowerCase(), width + bar, low);
    else all.set(small, all.get(ch));
  }
  return all;
}

/** A growing list of big-endian numbers. */
function writer(size = 4096) {
  let view = new DataView(new ArrayBuffer(size));
  const w = {
    n: 0,
    put(bytes, ...values) {
      for (const v of values) {
        if (w.n + 4 > view.byteLength) {
          const more = new Uint8Array(view.byteLength * 2);
          more.set(new Uint8Array(view.buffer));
          view = new DataView(more.buffer);
        }
        if (bytes === 1) view.setUint8(w.n, v);
        else if (bytes === 2) view.setUint16(w.n, v & 65535);
        else view.setUint32(w.n, v >>> 0);
        w.n += bytes;
      }
      return w;
    },
    pad: () => (w.n % 4 ? w.put(1, 0).pad() : w),
    add(other) {
      const from = other.done();
      for (let i = 0; i < from.length; i++) w.put(1, from[i]);
      return w;
    },
    done: () => new Uint8Array(view.buffer, 0, w.n),
  };
  return w;
}

/** Pack an alphabet into a TrueType file. */
function* typefaceSteps(name, options) {
  const alphabet = [...(yield* drawAlphabet(name, options))].sort((a, b) => a[0].codePointAt(0) - b[0].codePointAt(0));
  const glyphs = [{ contours: [[[60, 0], [60, 700], [440, 700], [440, 0]], [[120, 60], [380, 60], [380, 640], [120, 640]]], advance: 500 }, ...alphabet.map((x) => x[1])];
  const glyf = writer(1 << 17), loca = writer().put(4, 0), hmtx = writer();
  let most = 0, deep = 0, wide = 0;
  const all = [0, 0, 0, 0];
  for (const g of glyphs) {
    const box = [32767, 32767, -32768, -32768];
    const points = [], ends = [];
    for (const c of g.contours) {
      const first = points.length;
      for (const [fx, fy] of c) {
        const x = Math.round(fx), y = Math.round(fy), last = points.at(-1);
        if (points.length > first && last[0] === x && last[1] === y) continue;
        points.push([x, y]);
        if (x < box[0]) box[0] = x;
        if (y < box[1]) box[1] = y;
        if (x > box[2]) box[2] = x;
        if (y > box[3]) box[3] = y;
      }
      ends.push(points.length - 1);
    }
    const advance = Math.round(g.advance);
    hmtx.put(2, advance, points.length ? box[0] : 0);
    if (points.length) {
      glyf.put(2, ends.length, ...box, ...ends, 0);
      // Bit 6 of the first point tells the rasteriser that contours may overlap.
      for (let i = 0; i < points.length; i++) glyf.put(1, i ? 1 : 65);
      for (const axis of [0, 1]) for (let i = 0; i < points.length; i++) glyf.put(2, points[i][axis] - (i ? points[i - 1][axis] : 0));
      glyf.pad();
      for (const i of [0, 1]) (all[i] = Math.min(all[i], box[i])), (all[i + 2] = Math.max(all[i + 2], box[i + 2]));
    }
    loca.put(4, glyf.n);
    wide = Math.max(wide, advance);
    most = Math.max(most, points.length);
    deep = Math.max(deep, ends.length);
    yield;
  }
  // Neighbouring characters share a segment.
  const runs = [];
  alphabet.forEach(([ch], i) => {
    const code = ch.codePointAt(0), last = runs.at(-1);
    if (last && last.end === code - 1) last.end = code;
    else runs.push({ start: code, end: code, delta: i + 1 - code });
  });
  runs.push({ start: 65535, end: 65535, delta: 1 });
  const bits = Math.floor(Math.log2(runs.length));
  const none = (n) => new Array(n).fill(0);
  const label = 'Stage' + name;
  const names = [[1, label], [2, 'Regular'], [3, label], [4, label], [6, label]];
  const naming = writer().put(2, 0, names.length, 6 + names.length * 12);
  let at = 0;
  for (const [id, t] of names) naming.put(2, 3, 1, 0x409, id, t.length * 2, (at += t.length * 2) - t.length * 2);
  for (const [, t] of names) for (const c of t) naming.put(2, c.charCodeAt(0));
  const tables = {
    'OS/2': writer().put(2, 4, 600, 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0).put(1, ...none(10)).put(4, 3, 0, 0, 0).put(1, 83, 84, 71, 69).put(2, 64, 32, 382, 940, -240, 0, 940, 240).put(4, 1, 0).put(2, 520, 700, 0, 32, 1),
    cmap: writer().put(2, 0, 1, 3, 1).put(4, 12).put(2, 4, 16 + runs.length * 8, 0, runs.length * 2, 2 << bits, bits, (runs.length - (1 << bits)) * 2, ...runs.map((r) => r.end), 0, ...runs.map((r) => r.start), ...runs.map((r) => r.delta), ...none(runs.length)),
    glyf,
    head: writer().put(4, 65536, 65536, 0, 0x5f0f3cf5).put(2, 11, 1000).put(4, 0, 0xc0000000, 0, 0xc0000000).put(2, ...all, 0, 8, 2, 1, 0),
    hhea: writer().put(2, 1, 0, 940, -240, 0, wide, 0, 0, all[2], 1, ...none(7), glyphs.length),
    hmtx,
    loca,
    maxp: writer().put(4, 65536).put(2, glyphs.length, most, deep, 0, 0, 2, ...none(8)),
    name: naming,
    post: writer().put(4, 0x30000, 0).put(2, -75, 50).put(4, ...none(5)),
  };
  const list = Object.entries(tables);
  const sum = (b) => {
    let n = 0;
    for (let i = 0; i < b.length; i += 4) n = (n + ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3])) | 0;
    return n >>> 0;
  };
  const file = writer(glyf.n + 16384).put(4, 65536).put(2, list.length, 128, 3, list.length * 16 - 128);
  let offset = 12 + list.length * 16, head = 0;
  for (const [tag, table] of list) {
    if (tag === 'head') head = offset;
    const length = table.n;
    file.put(1, ...[...tag].map((c) => c.charCodeAt(0))).put(4, sum(table.pad().done()), offset, length);
    offset += table.n;
  }
  for (const [, table] of list) file.add(table);
  const bytes = file.done().slice();
  new DataView(bytes.buffer).setUint32(head + 8, 0xb1b0afba - sum(bytes));
  return bytes;
}
/** The bytes at once. */
function buildTypeface(name, options) {
  const steps = typefaceSteps(name, options);
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
  }
}
/** The same in slices of a few milliseconds, so that the page keeps drawing. */
async function buildSoftly(name, options) {
  const steps = typefaceSteps(name, options);
  let since = performance.now();
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
    if (performance.now() - since < 5) continue;
    await new Promise((resolve) => setTimeout(resolve));
    since = performance.now();
  }
}

/** Per-skin facts that are not CSS. `type` is the generated typeface, `align` the title layout, `confetti` the piece shape, `dark` and `light` the two inks for text on player colours. */
export const skins = Object.freeze({
  glass: { dark: '#0b1626', align: 'left', confetti: 'ribbon', type: { make: 'sans', weight: 1.1 } },
  comic: { dark: '#17131f', align: 'center', confetti: 'star', type: { make: 'comic' } },
  parchment: { light: '#fff6dc', dark: '#2a1608', align: 'center', confetti: 'leaf', type: { make: 'nib' } },
  arcade: { dark: '#14102b', align: 'center', confetti: 'pixel', type: { make: 'pixel' } },
  soft: { dark: '#34245c', align: 'center', confetti: 'dot', type: { make: 'round' } },
  neon: { dark: '#04121c', align: 'bottom', confetti: 'spark', type: { make: 'tech' } },
});

/** The whole stylesheet as one string. */
export const css = base + hud + motion + glass + comic + parchment + arcade + soft + neon;
const looks = { glass, comic, parchment, arcade, soft, neon };
/** The style sheet a stage really needs: everything shared and one skin. */
export const cssOf = (skin) => base + hud + motion + (looks[skin] ?? '');

const made = new Map();
let loaded = 0;
/**
 * Make a typeface available and return its family name. Bytes go straight to the browser and no URL is fetched by CSS,
 * so this works in both package formats.
 * @param {{family?: string, src?: string|ArrayBuffer|Uint8Array, make?: 'sans'|'sport'|'round'|'comic'|'nib'|'tech'|'pixel', weight?: number, width?: number, slant?: number}} spec
 *   src loads a font file. make draws a built-in face: weight 1 is normal (0.6 to 1.3), width 1 is normal (0.8 to 1.4), slant 0 is upright (0.15 leans)
 * @returns {Promise<string>} the family name, or '' when the browser cannot do it
 */
export function loadTypeface(spec) {
  if (!spec || typeof FontFace !== 'function' || !document.fonts) return Promise.resolve('');
  const register = async (bytes, family) => {
    const face = new FontFace(family, bytes, { weight: '100 900' });
    document.fonts.add(face);
    await face.load();
    return family;
  };
  if (TYPES[spec.make]) {
    const key = JSON.stringify([spec.make, spec.weight, spec.width, spec.slant]);
    if (!made.has(key)) made.set(key, buildSoftly(spec.make, spec).then((bytes) => register(bytes, 'Stage ' + spec.make + ' ' + ++loaded)));
    return made.get(key);
  }
  return (async () => {
    let bytes = spec.src;
    if (!bytes) return '';
    if (typeof bytes === 'string') bytes = bytes.startsWith('data:') ? Uint8Array.from(atob(bytes.slice(bytes.indexOf(',') + 1)), (c) => c.charCodeAt(0)) : await (await fetch(bytes)).arrayBuffer();
    return register(bytes, spec.family || 'Stage ' + ++loaded);
  })();
}

/** The bytes of a generated typeface, a complete TrueType file. For tests and for canvas text of your own. */
export const drawTypeface = buildTypeface;
