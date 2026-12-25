// CSS of everything that is ours. The skin of shared/stage.js brings buttons, panels and type (st-*), theme.js the colours (--rt-*).
// --u is one interface pixel, --it --ir --ib --il are ONVO's insets. Role colours: --role, --role-c (channels), --on-role.
const HUD = `
.rt,.rt-menus{--role:var(--rt-hider);--role-c:var(--rt-hider-c);--on-role:var(--rt-on-hider);--shade:0 1px 2px rgb(0 0 0/.75),0 0 10px rgb(0 0 0/.35)}
.rt{position:absolute;inset:0;pointer-events:none;font-family:var(--st-body);font-weight:600;color:var(--rt-text);line-height:1.2;-webkit-user-select:none;user-select:none}
:is(.rt,.rt-menus)[data-role=patrol]{--role:var(--rt-patrol);--role-c:var(--rt-patrol-c);--on-role:var(--rt-on-patrol)}
:is(.rt,.rt-menus):is([data-role=ghost],[data-role=watch]){--role:var(--rt-ghost);--role-c:var(--rt-ghost-c);--on-role:var(--rt-on-ghost)}
.rt [hidden],.rt[hidden]{display:none!important}
.rt svg{display:block;width:1em;height:1em}
.rt b,.rt strong{font-weight:700}
.rt em,.rt i{font-style:normal}
.rt-box{position:absolute;inset:calc(var(--it) + 8px) calc(var(--ir) + 12px) calc(var(--ib) + 8px) calc(var(--il) + 12px)}
.rt-num{font-family:var(--st-display);font-weight:var(--st-dw);font-variant-numeric:lining-nums tabular-nums;letter-spacing:0}
.rt-plate{background:var(--st-hud);border-radius:calc(12*var(--u))}
[data-skin=parchment] .rt-plate{box-shadow:inset 0 0 0 1.5px rgb(var(--rt-line-c)/.55)}

/* clock and tails */
.rt-clock{position:absolute;left:0;top:0;display:flex;align-items:center;gap:calc(10*var(--u));padding:calc(5*var(--u)) calc(13*var(--u)) calc(5*var(--u)) calc(12*var(--u))}
.rt-clock .rt-num{font-size:max(22px,calc(25*var(--u)));line-height:1.1;min-width:2.05em}
.rt-clock[data-hurry] .rt-num{color:var(--rt-hider);animation:rt-beat 1s infinite}
.rt-tails{display:flex;gap:calc(1*var(--u));font-size:max(17px,calc(19*var(--u)));color:var(--rt-hider)}
.rt-tails i{transition:opacity .4s,transform .4s,color .4s;transform-origin:30% 100%}
.rt-tails i[data-gone]{opacity:.32;color:var(--rt-text);transform:rotate(-24deg) scale(.86)}
.rt-tails i[data-me]{filter:drop-shadow(0 0 5px rgb(var(--rt-hider-c)/.9))}
.rt-tails i.rt-fall{animation:rt-fall .7s}
.rt-tails span{font-size:max(14px,calc(15*var(--u)));color:var(--rt-text);align-self:center;padding-left:.25em}
.rt-round{position:absolute;left:calc(13*var(--u));top:calc(44*var(--u));font-size:max(11.5px,calc(12*var(--u)));opacity:.85;text-shadow:var(--shade);white-space:nowrap}

/* feed */
.rt-feed{position:absolute;right:0;top:0;display:flex;flex-direction:column;align-items:flex-end;gap:calc(4*var(--u));max-width:min(62%,calc(400*var(--u)));font-size:max(12px,calc(13.5*var(--u)));transition:margin .2s}
.rt[data-menu] .rt-feed{margin-right:calc(46*var(--u) + 6px)}
.rt-feed>div{padding:calc(4*var(--u)) calc(10*var(--u));animation:rt-in .22s ease-out;transition:opacity .35s;text-align:right;overflow-wrap:anywhere}
.rt-feed>div[data-old]{opacity:0}
.rt-feed>div[data-tone=catch]{color:var(--rt-on-hider);background:var(--rt-hider)}
.rt-feed>div[data-tone=me]{box-shadow:inset 0 0 0 1.5px var(--role)}
.st[data-form=tall] .rt-feed{top:calc(46*var(--u) + 6px);max-width:76%}
.st[data-form=tall] .rt[data-menu] .rt-feed{margin-right:0}

/* dry and nerve */
.rt-bars{position:absolute;left:0;top:0;width:150px;display:grid;gap:7px}
.rt-bar{display:flex;align-items:center;gap:6px}
.rt-bar>svg{flex:none;font-size:17px;filter:drop-shadow(0 1px 2px rgb(0 0 0/.6))}
.rt-bar>i{position:relative;flex:1;height:13px;border-radius:7px;overflow:hidden;background:rgb(0 0 0/.5);box-shadow:0 0 0 2px rgb(0 0 0/.35)}
.rt-bar>i>i{position:absolute;inset:0;border-radius:7px;transform-origin:0 50%;transform:scaleX(var(--v,1))}
.rt-dry{color:var(--rt-water)}
.rt-dry>i{background:var(--rt-water)}
.rt-dry>i>i{background:linear-gradient(#ffe9c4,#f2bd78);border-radius:7px 0 0 7px;box-shadow:2px 0 0 #fff;transition:transform .18s ease-out}
.rt-dry[data-low]{animation:rt-beat .8s infinite}
.rt-dry.rt-hurt{animation:rt-shake .35s}
.rt-nerve{color:var(--rt-accent)}
.rt-nerve>i{height:9px}
.rt-nerve>i>i{background:var(--rt-accent);transition:transform .25s ease-out}
.rt-nerve.rt-full>i{animation:rt-glow .9s}
.rt-pips{display:flex;align-items:center;gap:5px;font-size:20px;color:var(--rt-ghost)}
.rt-pips i{position:relative;opacity:.28;transition:opacity .3s,transform .3s}
.rt-pips i[data-on]{opacity:1;filter:drop-shadow(0 0 5px rgb(var(--rt-ghost-c)/.8))}
.rt-pips span{font-size:12.5px;margin-left:3px;text-shadow:var(--shade)}
.rt[data-input=keyboard] .rt-bars,.rt[data-input=gamepad] .rt-bars{left:0!important;top:auto!important;bottom:0;transform:none!important;width:calc(230*var(--u))}
.rt:is([data-input=keyboard],[data-input=gamepad]) .rt-bar>i{height:calc(15*var(--u))}
.rt:is([data-input=keyboard],[data-input=gamepad]) .rt-nerve>i{height:calc(10*var(--u))}
.rt:is([data-input=keyboard],[data-input=gamepad]) .rt-bar>svg{font-size:calc(20*var(--u))}

/* buttons: round for thumbs, tiles for keys */
.rt-tools{position:absolute;inset:0}
.rt-b{position:absolute;left:0;top:0;width:calc(var(--r)*2);height:calc(var(--r)*2);padding:0;margin:0;border:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;pointer-events:auto;touch-action:none;color:var(--rt-text);background:var(--st-hud);border-radius:50%;box-shadow:inset 0 0 0 2px rgb(var(--rt-line-c)/.5),0 3px 10px rgb(0 0 0/.35);font:700 10.5px/1.05 var(--st-body);-webkit-tap-highlight-color:transparent}
.rt-b .rt-b-i{font-size:calc(var(--r)*.84);transition:transform .12s}
.rt-b .rt-b-l{max-width:calc(var(--r)*1.86);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-b .rt-b-n{display:none;max-width:calc(var(--r)*1.75);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;font-weight:600;opacity:.92}
.rt-b[data-slot=A]{background:var(--role);color:var(--on-role);box-shadow:inset 0 0 0 3px rgb(255 255 255/.35),0 4px 14px rgb(0 0 0/.4);font-size:12.5px}
.rt-b[data-slot=A] .rt-b-i{font-size:calc(var(--r)*.8)}
.rt-b[data-slot=A] .rt-b-n{display:block}
.rt-b[data-slot=A]:is([data-tone=hider],[data-tone=yard])::before,.rt-b[data-slot=A]:is([data-tone=hider],[data-tone=yard])::after{content:'';position:absolute;z-index:-1;top:-7px;width:26px;height:26px;background:var(--role);clip-path:path('M2 25C1 14 5 3 9 1c4-1 12 8 16 14L14 26z')}
.rt-b[data-slot=A]:is([data-tone=hider],[data-tone=yard])::before{left:3px}
.rt-b[data-slot=A]:is([data-tone=hider],[data-tone=yard])::after{right:3px;transform:scaleX(-1)}
.rt-b[data-tone=patrol]{border-radius:32%}
.rt-b[data-tone=ghost]{border-radius:50% 50% 36% 36%}
.rt-b[data-dim]:not([data-slot=A]) :is(.rt-b-i,.rt-b-l){opacity:.42}
.rt-b[data-dim][data-slot=A]{background:color-mix(in srgb,var(--role) 42%,rgb(20 14 24/.8));color:rgb(255 255 255/.8)}
.rt-b[data-dim][data-slot=A]::before,.rt-b[data-dim][data-slot=A]::after{background:color-mix(in srgb,var(--role) 42%,rgb(20 14 24))!important}
.rt-b[data-glow]:not([data-slot=A]){box-shadow:inset 0 0 0 2.5px var(--role),0 0 14px rgb(var(--role-c)/.55)}
.rt-b.down,.rt-b[data-down]{transform:var(--at) scale(.92)}
.rt-b.down .rt-b-i{transform:scale(.92)}
.rt-b-c{position:absolute;right:-3px;top:-3px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:var(--rt-text);color:var(--rt-panel);font:700 12px/20px var(--st-body);text-align:center;font-variant-numeric:lining-nums tabular-nums}
.rt-b[data-slot=A] .rt-b-c{right:-2px;top:-9px;z-index:2}
.rt-b-w{position:absolute;inset:0;border-radius:inherit;display:grid;place-items:center;background:conic-gradient(rgb(8 5 12/.68) calc(var(--v,0)*1turn),transparent 0);font:700 17px/1 var(--st-body);color:#fff}
.rt-b kbd{display:none}
.rt-slide{position:absolute;inset:0 -17px;display:flex;justify-content:space-between;align-items:center;font-size:15px;color:var(--rt-text);filter:drop-shadow(0 1px 2px #000);pointer-events:none}
.rt-b[data-sliding] .rt-slide{animation:rt-pulse .5s infinite alternate}
.rt:not([data-input=touch]) .rt-slide{display:none}
.rt:not([data-input=touch]) .rt-tools{display:flex;flex-direction:row-reverse;align-items:flex-end;gap:calc(7*var(--u))}
.rt:not([data-input=touch]) .rt-b{position:relative;transform:none!important;width:calc(62*var(--u));height:calc(62*var(--u));border-radius:calc(13*var(--u));font-size:max(11px,calc(12*var(--u)));cursor:default;pointer-events:none}
.rt:not([data-input=touch]) .rt-b .rt-b-i{font-size:calc(25*var(--u))}
.rt:not([data-input=touch]) .rt-b[data-slot=A]{width:calc(96*var(--u));height:calc(72*var(--u))}
.rt:not([data-input=touch]) .rt-b[data-slot=A]::before,.rt:not([data-input=touch]) .rt-b[data-slot=A]::after{display:none}
.rt:not([data-input=touch]) .rt-b .rt-b-l{max-width:94%}
.rt:not([data-input=touch]) .rt-b kbd{display:block;position:absolute;left:50%;bottom:calc(-7*var(--u));transform:translateX(-50%);padding:0 .45em;height:1.55em;border-radius:.4em;background:#fff;color:#1c1220;font:700 max(10.5px,calc(11*var(--u)))/1.55em var(--st-body);white-space:nowrap;box-shadow:0 1px 3px rgb(0 0 0/.5)}
.rt:not([data-input=touch]) .rt-b-n{display:block;max-width:92%}
.rt:not([data-input=touch]) .rt-b[data-slot=A]{order:0}.rt:not([data-input=touch]) .rt-b[data-slot=B]{order:1}.rt:not([data-input=touch]) .rt-b[data-slot=C]{order:2}.rt:not([data-input=touch]) .rt-b[data-slot=D]{order:3}.rt:not([data-input=touch]) .rt-b[data-slot=E]{order:4}.rt:not([data-input=touch]) .rt-b[data-slot=F]{order:5}.rt:not([data-input=touch]) .rt-b[data-slot=G]{order:6}.rt:not([data-input=touch]) .rt-b[data-slot=H]{order:7}.rt:not([data-input=touch]) .rt-b[data-slot=S]{order:8}

/* crosshair */
.rt-aim{position:absolute;left:50%;top:50%;width:0;height:0;display:grid;place-items:center;color:#fff}
.rt-aim>*{position:absolute}
.rt-dot{width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 0 1.5px rgb(0 0 0/.6);transition:transform .12s,background .12s}
.rt-aim[data-ok] .rt-dot{transform:scale(1.35);background:var(--role)}
.rt-aim[data-form=ghost] .rt-dot{border-radius:2px;rotate:45deg}
.rt-aim .rt-gauge{width:58px;height:58px;overflow:visible;filter:drop-shadow(0 0 1.5px rgb(0 0 0/.9))}
.rt-gauge path{fill:none;stroke-width:4;stroke-linecap:round;stroke:var(--rt-water)}
.rt-gauge path[data-off]{stroke:rgb(255 255 255/.25)}
.rt-gauge circle{fill:none;stroke:var(--rt-patrol);stroke-width:4;stroke-linecap:round}
.rt-aim-t{top:20px;white-space:nowrap;font-size:max(13px,calc(14*var(--u)));text-shadow:var(--shade);transform:translateX(0);text-align:center}
.rt-aim[data-form=patrol] .rt-aim-t{top:36px}
.rt-aim-t small{display:block;opacity:.85;font-size:.88em}
.rt-hit{width:34px;height:34px;opacity:0;color:#fff}
.rt-hit svg{width:34px;height:34px;filter:drop-shadow(0 0 2px rgb(0 0 0/.8))}
.rt-hit.rt-on{animation:rt-hit .32s ease-out}
.rt-hit[data-kind=catch]{color:var(--rt-hider)}

/* on the prop: paws, hop ring */
.rt-paws{position:absolute;left:0;top:0;width:0;display:grid;justify-items:center;gap:2px;text-shadow:var(--shade);font-size:max(13px,calc(13.5*var(--u)));white-space:nowrap}
.rt-paws>*{translate:0}
.rt-paws-r{display:flex;gap:3px;font-size:max(17px,calc(18*var(--u)));filter:drop-shadow(0 1px 2px rgb(0 0 0/.8))}
.rt-paws-r i{color:rgb(255 255 255/.34);transition:color .2s,transform .2s}
.rt-paws-r i[data-on]{color:var(--rt-accent);transform:scale(1.06)}
.rt-paws[data-n="3"] .rt-paws-r i{color:#8ff0a4}
.rt-paws small{font-weight:600;opacity:.92}
.rt-hop{position:absolute;left:0;top:0;width:0;height:0;display:grid;place-items:center}
.rt-hop>*{position:absolute}
.rt-hop i{width:84px;height:84px;border-radius:50%;box-shadow:inset 0 0 0 5px rgb(var(--role-c)/.95),0 0 0 1.5px rgb(0 0 0/.5)}
.rt-hop .rt-hop-r{box-shadow:inset 0 0 0 4px #fff,0 0 0 1.5px rgb(0 0 0/.45);transform:scale(var(--s,2))}
.rt-hop b{font:var(--st-dw) 21px/1 var(--st-display);text-shadow:var(--shade)}
.rt-hop[data-now] i{background:rgb(var(--role-c)/.5)}

/* being watched */
.rt-watch{position:absolute;inset:0;opacity:var(--v,0);background:radial-gradient(ellipse at 50% 50%,transparent 46%,rgb(120 0 10/.62));transition:opacity .25s}
.rt-eye{position:absolute;left:50%;top:calc(50% - min(26%,170*var(--u)));transform:translateX(-50%);display:grid;justify-items:center;gap:3px;font-size:max(13.5px,calc(15*var(--u)));text-shadow:var(--shade);white-space:nowrap;transition:opacity .2s}
.rt-eye svg{font-size:max(32px,calc(36*var(--u)));color:var(--rt-patrol);filter:drop-shadow(0 1px 3px rgb(0 0 0/.8));transform:scaleY(var(--open,1));transition:transform .15s}
.rt-splash{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 45%,rgb(var(--rt-water-c)/.1) 25%,rgb(var(--rt-water-c)/.62))}
.rt-splash.rt-on{animation:rt-splash .7s ease-out}
.rt-near{position:absolute;inset:0;opacity:0;box-shadow:inset 0 0 60px 12px #fff}
.rt-near.rt-on{animation:rt-splash .35s ease-out}
.rt[data-calm] :is(.rt-near,.rt-splash){display:none}
.rt-sag{position:absolute;inset:0;background:radial-gradient(ellipse,transparent 30%,rgb(var(--rt-water-c)/.5));animation:rt-in .3s}

/* where a sound came from */
.rt-arc{position:absolute;left:50%;top:50%;width:0;height:0;color:var(--rt-accent);animation:rt-arc 1.7s ease-out forwards}
.rt-arc svg{position:absolute;left:-46px;top:0;width:92px;height:30px;overflow:visible;filter:drop-shadow(0 1px 2px rgb(0 0 0/.7))}

/* names, speech, numbers */
.rt-tags{position:absolute;inset:0;overflow:hidden}
.rt-tag{position:absolute;left:0;top:0;width:0;display:flex;justify-content:center;white-space:nowrap;font-size:max(12px,calc(12.5*var(--u)));text-shadow:var(--shade)}
.rt-tag span{flex:none;display:flex;align-items:center;gap:4px;translate:0 -100%;padding:1px 7px;border-radius:9px;background:rgb(var(--rt-panel-c)/.5)}
.rt-tag span::before{content:'';width:7px;height:7px;border-radius:50%;background:var(--c,#fff)}
.rt-bubble{position:absolute;left:0;top:0;width:0;display:flex;justify-content:center;z-index:2}
.rt-bubble span{flex:none;translate:0 calc(-100% - 10px);background:#fffaf0;color:#2a1620;font-weight:700;font-size:max(13.5px,calc(15*var(--u)));padding:.35em .75em;border-radius:1em;white-space:nowrap;box-shadow:0 2px 8px rgb(0 0 0/.35);animation:rt-pop .22s cubic-bezier(.3,1.6,.6,1);position:relative}
.rt-bubble span::after{content:'';position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-top-color:#fffaf0;border-bottom:0}
.rt-bubble[data-side=patrol] span{background:var(--rt-patrol);color:var(--rt-on-patrol)}
.rt-bubble[data-side=patrol] span::after{border-top-color:var(--rt-patrol)}
.rt-bubble[data-mark] span{font:var(--st-dw) max(22px,calc(26*var(--u)))/1 var(--st-display);padding:.16em .5em .2em}
.rt-pop{position:absolute;left:0;top:0;width:0;display:flex;justify-content:center;font:var(--st-dw) max(17px,calc(20*var(--u)))/1 var(--st-display);white-space:nowrap;text-shadow:var(--shade);animation:rt-rise 1.1s ease-out forwards}
.rt-pop span{flex:none}
.rt-pop[data-tone=nerve]{color:var(--rt-accent)}
.rt-pop[data-tone=points]{color:#8ff0a4}
.rt-pop[data-tone=close]{color:#fff}
.rt-pop[data-tone=bad]{color:#ffd9c9;font-size:max(14px,calc(16*var(--u)))}
.rt-pop[data-tone=role]{color:var(--role);font-size:max(22px,calc(28*var(--u)))}

/* one prompt at a time */
.rt-tip{position:absolute;left:0;top:0;z-index:4;animation:rt-in .25s}
.rt-tip span{position:absolute;white-space:nowrap;padding:.5em .85em;border-radius:.85em;background:#fff;color:#241019;font-weight:700;font-size:max(14px,calc(15.5*var(--u)));box-shadow:0 3px 14px rgb(0 0 0/.4)}
.rt-tip span::after{content:'';position:absolute;width:12px;height:12px;background:#fff;border-radius:2px;rotate:45deg}
.rt-tip[data-to=down] span::after{bottom:-5px;left:calc(var(--ax,50%) - 6px)}
.rt-tip[data-to=up] span::after{top:-5px;left:calc(var(--ax,50%) - 6px)}
.rt-tip[data-to=none] span::after{display:none}
.rt-b.rt-taught{animation:rt-taught 1s infinite}

/* lines at the top centre */
.rt-line{position:absolute;left:50%;top:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;max-width:100%;padding:calc(6*var(--u)) calc(16*var(--u));animation:rt-in .3s}
.st[data-form=tall] .rt-line{top:calc(92*var(--u))}
.rt-line b{font:var(--st-dw) max(17px,calc(19*var(--u)))/1.1 var(--st-display)}
.rt-line small{font-size:max(12.5px,calc(13.5*var(--u)));opacity:.92}
.rt-line[data-tone=tail]{background:linear-gradient(90deg,rgb(var(--rt-hider-c)/.94),color-mix(in srgb,var(--rt-hider) 70%,#b5124a));color:#fff}
.rt-line[data-tone=role]{box-shadow:inset 0 0 0 2px var(--role)}
.rt-line i{display:block;height:5px;width:100%;min-width:calc(180*var(--u));border-radius:3px;background:rgb(0 0 0/.35);overflow:hidden}
.rt-line i::after{content:'';display:block;height:100%;width:100%;background:#fff;transform-origin:0 50%;transform:scaleX(var(--v,0))}
.rt-shout{position:absolute;left:50%;top:27%;transform:translate(-50%,-50%);text-align:center;font:var(--st-dw) max(36px,calc(50*var(--u)))/1.02 var(--st-display);color:#fff;text-shadow:0 .05em 0 rgb(0 0 0/.55),0 .1em .5em rgb(0 0 0/.55);width:min(calc(var(--w) - 28px),calc(900*var(--u)));text-wrap:balance;animation:rt-shout 2s both}
.rt-shout small{display:block;font:600 max(14px,calc(17*var(--u)))/1.3 var(--st-body);margin-top:.5em;white-space:normal;text-shadow:var(--shade)}
.rt-shout[data-tone=role]{color:var(--role)}
.rt-shout[data-tone=hiders]{color:var(--rt-hider)}
.rt-shout[data-tone=patrol]{color:var(--rt-patrol)}
.rt-tick{position:absolute;left:50%;top:24%;transform:translate(-50%,-50%);font:var(--st-dw) max(46px,calc(64*var(--u)))/1 var(--st-display);text-shadow:0 .05em 0 rgb(0 0 0/.5),0 0 .5em rgb(0 0 0/.5);animation:rt-tick .9s both;color:#fff}

/* wheels */
.rt-wheel{position:absolute;left:0;top:0;width:0;height:0;z-index:5}
.rt-wheel::before{content:'';position:absolute;left:-134px;top:-134px;width:268px;height:268px;border-radius:50%;background:radial-gradient(circle,rgb(var(--rt-panel-c)/.86) 0 26px,rgb(var(--rt-panel-c)/.74) 27px 100%);box-shadow:0 0 0 2px rgb(var(--rt-line-c)/.4),0 8px 30px rgb(0 0 0/.4);animation:rt-pop .16s ease-out}
.rt-wheel button{position:absolute;left:0;top:0;width:78px;min-height:44px;margin:-22px 0 0 -39px;padding:3px 4px;border:0;border-radius:12px;background:none;color:var(--rt-text);font:700 12.5px/1.12 var(--st-body);pointer-events:auto;display:grid;place-items:center;gap:2px}
.rt-wheel button[data-on]{background:var(--role);color:var(--on-role)}
.rt-wheel button[data-shut]{opacity:.5}
.rt-wheel button small{font-size:10.5px;font-weight:600;opacity:.85}
.rt-wheel button svg{font-size:14px}
.rt-wheel button[data-mine]::before{content:'';position:absolute;inset:0;border-radius:12px;box-shadow:inset 0 0 0 1.5px rgb(var(--rt-line-c)/.8)}

/* small round menu button */
.rt-gear{position:absolute;right:0;top:0;width:max(44px,calc(44*var(--u)));height:max(44px,calc(44*var(--u)));border:0;border-radius:50%;display:grid;place-items:center;background:var(--st-hud);color:var(--rt-text);font-size:max(20px,calc(21*var(--u)));pointer-events:auto;opacity:.86}
.rt-click{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);padding:.5em 1em;font-size:max(14px,calc(16*var(--u)));white-space:nowrap}

@keyframes rt-in{from{opacity:0}}
@keyframes rt-pop{from{opacity:0;scale:.6}}
@keyframes rt-beat{0%,100%{scale:1}20%{scale:1.1}}
@keyframes rt-fall{0%{transform:none;opacity:1}40%{transform:rotate(30deg) translateY(-6px)}100%{transform:rotate(-24deg) scale(.86);opacity:.32}}
@keyframes rt-shake{20%{translate:-5px 0}50%{translate:4px 0}80%{translate:-2px 0}}
@keyframes rt-glow{30%{box-shadow:0 0 0 4px rgb(var(--rt-accent-c)/.55),0 0 18px var(--rt-accent)}}
@keyframes rt-hit{0%{opacity:1;transform:scale(1.5)}60%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.9)}}
@keyframes rt-splash{0%{opacity:1}100%{opacity:0}}
@keyframes rt-arc{0%{opacity:0}8%{opacity:1}65%{opacity:.85}100%{opacity:0}}
@keyframes rt-rise{0%{opacity:0;translate:0 8px;scale:.7}14%{opacity:1;translate:0 0;scale:1.12}24%{scale:1}70%{opacity:1}100%{opacity:0;translate:0 -46px}}
@keyframes rt-pulse{to{opacity:.4}}
@keyframes rt-taught{0%,100%{box-shadow:inset 0 0 0 3px #fff,0 0 0 0 rgb(255 255 255/.7)}60%{box-shadow:inset 0 0 0 3px #fff,0 0 0 14px rgb(255 255 255/0)}}
@keyframes rt-shout{0%{opacity:0;scale:1.7}12%{opacity:1;scale:1}80%{opacity:1}100%{opacity:0;scale:.98}}
@keyframes rt-tick{0%{opacity:0;scale:1.8}15%{opacity:1;scale:1}100%{opacity:.0;scale:.92}}
`;

const MENUS = `
.rt-menus{position:absolute;inset:0;font-family:var(--st-body);color:var(--st-ink);line-height:1.25}
.rt-menus>*{pointer-events:none}
.rt-menus svg{display:block;width:1em;height:1em}
.rt-menus [hidden]{display:none!important}
.rt-menus :is(button,.rt-panel){pointer-events:auto}
.rt-panel{background:var(--st-panel);color:var(--st-ink);border-radius:calc(18*var(--u));box-shadow:0 calc(14*var(--u)) calc(44*var(--u)) rgb(0 0 0/.42),inset 0 0 0 1.5px rgb(var(--rt-line-c)/.35)}
.rt-h{font-family:var(--st-display);font-weight:var(--st-dw);line-height:1.05}
.rt-dim{color:var(--st-dim)}
.rt-go{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.5em;border:0;cursor:pointer;min-height:max(50px,calc(54*var(--u)));padding:0 calc(24*var(--u));border-radius:calc(27*var(--u));font:var(--st-dw) max(19px,calc(22*var(--u)))/1 var(--st-display);color:#2b0a12;background:linear-gradient(#ffd97a,#ff9a3d 55%,#ff6b4a);box-shadow:0 calc(4*var(--u)) 0 #a53223,0 calc(10*var(--u)) calc(24*var(--u)) rgb(255 100 60/.35),inset 0 2px 0 rgb(255 255 255/.55);transition:transform .1s,box-shadow .1s,filter .2s}
[data-skin=parchment] .rt-go{color:#fff3d6;background:linear-gradient(#e0603f,#b42f1c 60%,#8f2013);box-shadow:0 calc(4*var(--u)) 0 #5d140b,0 calc(10*var(--u)) calc(24*var(--u)) rgb(90 20 10/.4),inset 0 0 0 calc(2*var(--u)) #efc469}
.rt-go:active{transform:translateY(calc(3*var(--u)));box-shadow:0 calc(1*var(--u)) 0 #7a2a1c}
.rt-go:disabled{filter:grayscale(.75) brightness(.8)}
.rt-go[data-hot]{animation:rt-hot 1.5s infinite}
.rt-bt{display:inline-flex;align-items:center;justify-content:center;gap:.45em;border:0;cursor:pointer;min-height:44px;padding:0 calc(16*var(--u));border-radius:calc(22*var(--u));font:700 max(14px,calc(15*var(--u)))/1.05 var(--st-body);color:var(--st-ink);background:var(--st-panel2);box-shadow:inset 0 0 0 1.5px rgb(var(--rt-line-c)/.5);white-space:nowrap}
.rt-bt svg{font-size:1.2em;flex:none}
.rt-bt[aria-pressed=true]{background:var(--st-accent);color:var(--st-on)}
.rt-ic{width:44px;height:44px;padding:0;flex:none}
@media (hover:hover){.rt-go:enabled:hover,.rt-bt:enabled:hover,.rt-pick:enabled:hover{filter:brightness(1.1)}}
.st :is(.rt-go,.rt-bt,.rt-pick):focus-visible{outline:3px solid #fff;outline-offset:2px}

/* title */
.rt-title{position:absolute;inset:0;display:flex;flex-direction:column;padding:calc(var(--it) + 14*var(--u)) calc(var(--ir) + 18*var(--u)) calc(var(--ib) + 18*var(--u)) calc(var(--il) + 18*var(--u));background:linear-gradient(rgb(var(--rt-panel-c)/.55),transparent 32%,transparent 52%,rgb(var(--rt-panel-c)/.86))}
.rt-brand{--ws:min(calc(78*var(--u)),calc((var(--w) - var(--il) - var(--ir) - 34px)/6.55));display:grid;justify-items:center;text-align:center;color:#fff}
.rt-word{display:inline-flex;align-items:baseline;font:var(--st-dw) var(--ws)/1 var(--st-display);letter-spacing:-.005em;color:#fff6e3;filter:drop-shadow(0 .045em 0 var(--deep,#a5243a)) drop-shadow(0 .09em .16em rgb(0 0 0/.55))}
[data-skin=neon] .rt-word{--deep:#d6295f}
[data-skin=parchment] .rt-word{--deep:#8a2415}
.rt-word b{font-weight:inherit;display:inline-block;animation:rt-drop .5s cubic-bezier(.3,1.5,.6,1) both;animation-delay:calc(var(--n,0)*45ms)}
.st[data-form=tall] .rt-title .rt-word{margin-left:-.28em}
.rt-o{position:relative;display:inline-block;width:.69em;height:.9em;margin:0 .012em;align-self:flex-end;transform:translateY(-.02em)}
[data-skin=parchment] .rt-o{transform:translateY(-.1em);width:.65em}
.rt-o svg{position:absolute;left:0;bottom:.005em;width:100%!important;height:auto!important;overflow:visible}
.rt-ear{fill:currentColor}
.rt-ball{fill:var(--rt-accent);stroke:currentColor;stroke-width:7}
[data-skin=neon] .rt-ball{fill:#ffb12f}
[data-skin=parchment] .rt-ball{fill:#ffc94f}
.rt-pupil{fill:#2a0f1d}
.rt-iris{animation:rt-look 7s infinite}
.rt-lid{fill:currentColor;transform-origin:30px 19px;transform:scaleY(0);animation:rt-blink 4.6s infinite}
.rt-s{position:relative}
.rt-wag{position:absolute;left:58%;bottom:-.17em;width:.92em!important;height:.62em!important;overflow:visible;transform-origin:4% 86%;animation:rt-wag 2.4s ease-in-out infinite alternate}
.rt-tagline{margin-top:.5em;font:600 max(16px,calc(19*var(--u)))/1.2 var(--st-body);letter-spacing:.04em;text-shadow:0 1px 6px rgb(0 0 0/.8)}
.rt-start{margin-top:auto;display:grid;grid-template-columns:minmax(0,1fr);gap:calc(11*var(--u));width:min(100%,calc(400*var(--u)));align-self:center}
.rt-start .rt-bt{background:rgb(var(--rt-panel-c)/.82);color:var(--rt-text);min-height:max(46px,calc(48*var(--u)))}
.rt-start>.rt-friends{font-size:max(16px,calc(17.5*var(--u)));background:var(--rt-text);color:var(--rt-panel);box-shadow:0 4px 14px rgb(0 0 0/.3)}
.rt-row{display:flex;gap:calc(8*var(--u))}
.rt-row>*{flex:1 1 auto;min-width:0;padding:0 calc(9*var(--u))}
.rt-row>.rt-ic{flex:0 0 auto}
.rt-places{display:flex;gap:calc(8*var(--u))}
.rt-places button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;border:0;border-radius:calc(14*var(--u));background:rgb(var(--rt-panel-c)/.62);color:var(--rt-text);font:700 max(13px,calc(14*var(--u)))/1.1 var(--st-body);box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.16)}
.rt-places button[aria-checked=true]{box-shadow:inset 0 0 0 2.5px var(--rt-accent);background:rgb(var(--rt-panel-c)/.9)}
.st:is([data-form=wide],[data-form=short]) .rt-title{background:linear-gradient(90deg,rgb(var(--rt-panel-c)/.86),rgb(var(--rt-panel-c)/.35) 42%,transparent 62%)}
.st:is([data-form=wide],[data-form=short]) .rt-brand{justify-items:start;text-align:left}
.st:is([data-form=wide],[data-form=short]) .rt-start{align-self:flex-start;width:min(46%,calc(400*var(--u)))}
.st[data-form=wide] .rt-title{padding-left:calc(var(--il) + 54*var(--u));padding-bottom:calc(var(--ib) + 46*var(--u));padding-top:calc(var(--it) + 34*var(--u))}
.st[data-form=short] .rt-title{padding-top:calc(var(--it) + 4*var(--u));padding-bottom:calc(var(--ib) + 12*var(--u))}
.st[data-form=short] .rt-start{gap:7px}
.st[data-form=short] .rt-go{min-height:46px}

/* lobby: one panel at the edge, the yard stays free */
.rt-dock{position:absolute;display:flex;flex-direction:column;gap:calc(9*var(--u));padding:calc(12*var(--u));transition:transform .28s cubic-bezier(.3,1,.5,1)}
.st[data-form=tall] .rt-dock{left:calc(var(--il) + 6px);right:calc(var(--ir) + 6px);bottom:calc(var(--ib) + 6px);max-height:calc(var(--h) - var(--it) - var(--ib) - 12px)}
.st:is([data-form=wide],[data-form=short]) .rt-dock{top:calc(var(--it) + 8px);right:calc(var(--ir) + 8px);bottom:calc(var(--ib) + 8px);width:calc(330*var(--u))}
.st[data-form=short] .rt-dock{width:min(46%,calc(380*var(--u)));gap:7px;padding:9px}
.rt-dock-h{display:flex;align-items:center;gap:calc(8*var(--u));font-size:max(14px,calc(15*var(--u)))}
.rt-dock-h b{font-size:max(17px,calc(19*var(--u)))}
.rt-dock-h span{margin-right:auto}
.rt-dock-h .rt-bt{min-height:44px;padding:0 calc(13*var(--u))}
.rt-seats{display:grid;gap:calc(5*var(--u));min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.st[data-form=tall] .rt-seats{display:flex;overflow-x:auto;gap:calc(7*var(--u));padding:3px 2px;margin:0 -2px;flex:none}
.rt-seat{display:flex;align-items:center;gap:calc(9*var(--u));padding:calc(3*var(--u)) calc(9*var(--u)) calc(3*var(--u)) calc(5*var(--u));border-radius:calc(12*var(--u));background:var(--st-panel2);min-height:calc(42*var(--u));font-size:max(14px,calc(15*var(--u)))}
.rt-seat .rt-face{font-size:calc(35*var(--u));flex:none}
.rt-seat b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.rt-seat small{margin-left:auto;flex:none;display:flex;align-items:center;gap:4px;font-size:max(12px,calc(12.5*var(--u)));color:var(--st-dim)}
.rt-seat[data-ready] small{color:var(--st-good,#4fbf6b)}
.rt-seat[data-me]{box-shadow:inset 0 0 0 2px var(--st-accent)}
.rt-seat[data-off]{opacity:.55}
.rt-seat[data-bot] b{font-weight:600;color:var(--st-dim)}
.st[data-form=tall] .rt-seat{flex:0 0 auto;flex-direction:column;gap:1px;padding:5px 6px 5px;width:calc(66*var(--u));min-height:0;text-align:center;position:relative}
.st[data-form=tall] .rt-seat b{max-width:100%;font-size:max(12px,calc(12.5*var(--u)))}
.st[data-form=tall] .rt-seat small{margin:0;font-size:11px}
.st[data-form=tall] .rt-seat small svg{font-size:13px}
.rt-opts{display:grid;gap:calc(8*var(--u));min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.st:is([data-form=wide],[data-form=short]) .rt-opts{margin-top:auto;flex:none}
.st:is([data-form=wide],[data-form=short]) .rt-dock[data-more] .rt-opts{flex:0 1 auto;max-height:72%}
.st:is([data-form=wide],[data-form=short]) .rt-seats{flex:0 1 auto;min-height:calc(88*var(--u))}
.st[data-form=tall] .rt-dock[data-more] .rt-opts{max-height:calc(var(--h)*.42)}
.rt-worlds{display:grid;grid-template-columns:repeat(auto-fit,minmax(calc(86*var(--u)),1fr));gap:calc(6*var(--u))}
.rt-pick{position:relative;border:0;cursor:pointer;min-height:44px;padding:calc(6*var(--u)) calc(7*var(--u));border-radius:calc(12*var(--u));background:var(--st-panel2);color:var(--st-ink);font:700 max(13px,calc(13.5*var(--u)))/1.1 var(--st-body);text-align:center;overflow:hidden}
.rt-pick[aria-checked=true]{background:var(--st-accent);color:var(--st-on)}
.rt-worlds .rt-pick{min-height:calc(56*var(--u));display:flex;align-items:flex-end;justify-content:center;color:#fff;text-shadow:0 1px 3px #000,0 0 6px rgb(0 0 0/.6);background:var(--pic);box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.2)}
.rt-worlds .rt-pick[aria-checked=true]{box-shadow:inset 0 0 0 3px var(--st-accent),inset 0 0 0 4.5px #fff}
.rt-worlds .rt-pick[aria-checked=true]::after{content:'';position:absolute;right:6px;top:6px;width:15px;height:15px;border-radius:50%;background:#fff center/11px no-repeat;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2 6.500l2.700 2.700L10 3.600' fill='none' stroke='%23b0301f' stroke-width='2.200' stroke-linecap='round'/%3E%3C/svg%3E")}
.rt-opt{display:grid;gap:3px}
.rt-opt>span{font-size:max(12px,calc(12.5*var(--u)));color:var(--st-dim)}
.rt-seg{display:flex;gap:3px;padding:3px;border-radius:calc(14*var(--u));background:var(--st-panel2)}
.rt-seg .rt-pick{flex:1 1 auto;background:none;border-radius:calc(11*var(--u));padding:0 calc(6*var(--u));white-space:nowrap}
.rt-seg .rt-pick[aria-checked=true]{background:var(--st-accent)}
.rt-foot{display:flex;gap:calc(8*var(--u));align-items:center;flex:none}
.rt-foot .rt-go{flex:1;padding:0 calc(12*var(--u))}
.rt-note{font-size:max(12.5px,calc(13*var(--u)));color:var(--st-dim);text-align:center;min-height:1.25em;flex:none}
.rt-summary{display:flex;flex-wrap:wrap;gap:5px}
.rt-summary span{padding:4px 10px;border-radius:12px;background:var(--st-panel2);font-size:max(12.5px,calc(13*var(--u)))}
.rt-dock[data-count]{transform:var(--gone)}
.st[data-form=tall] .rt-dock[data-count]{--gone:translateY(calc(100% + 20px))}
.st:is([data-form=wide],[data-form=short]) .rt-dock[data-count]{--gone:translateX(calc(100% + 20px))}
.rt-count{position:absolute;left:50%;bottom:calc(var(--ib) + 12px);transform:translateX(-50%);display:flex;align-items:center;gap:calc(14*var(--u));padding:calc(8*var(--u)) calc(10*var(--u)) calc(8*var(--u)) calc(20*var(--u))}
.rt-count b{font-size:max(18px,calc(21*var(--u)));white-space:nowrap}
.st[data-form=tall] .rt-count{bottom:auto;top:calc(var(--it) + 60*var(--u))}
.rt-small-brand{position:absolute;left:calc(var(--il) + 22*var(--u));top:calc(var(--it) + 12*var(--u));color:#fff;--ws:calc(38*var(--u))}
.rt-small-brand .rt-tagline{font-size:max(13px,calc(14*var(--u)));margin:.35em 0 0}
.st:is([data-form=tall],[data-form=short]) .rt-small-brand{display:none}
`;

const CARDS = `
/* role card */
.rt-card{position:absolute;left:50%;top:calc(var(--it) + 8%);transform:translateX(-50%);display:grid;justify-items:center;gap:calc(5*var(--u));padding:calc(14*var(--u)) calc(26*var(--u)) calc(16*var(--u));text-align:center;width:min(calc(100% - 28px),calc(420*var(--u)));animation:rt-card .5s cubic-bezier(.25,1.4,.5,1);box-shadow:0 calc(14*var(--u)) calc(44*var(--u)) rgb(0 0 0/.45),inset 0 0 0 calc(3*var(--u)) var(--role)}
.rt-card .rt-face{font-size:calc(92*var(--u));margin-top:calc(-44*var(--u));filter:drop-shadow(0 4px 8px rgb(0 0 0/.4))}
.rt-card .rt-h{font-size:max(34px,calc(46*var(--u)));color:var(--rolet,var(--role))}
[data-skin=parchment] .rt-card{--rolet:color-mix(in srgb,var(--role) 58%,#3a1a08)}
.rt-card p{margin:0;font-size:max(17px,calc(20*var(--u)));font-weight:700}
.rt-card small{font-size:max(13px,calc(14.5*var(--u)));color:var(--st-dim)}
.rt-card .rt-dim{font-size:max(12.5px,calc(13*var(--u)))}
.rt-picks{display:grid;gap:calc(6*var(--u));width:100%;margin-top:calc(4*var(--u))}
.rt-picks>div{display:flex;gap:calc(6*var(--u))}
.rt-picks .rt-pick{flex:1;display:grid;gap:2px;justify-items:center;align-content:center;min-height:calc(56*var(--u))}
.rt-picks .rt-pick svg{font-size:calc(22*var(--u))}
.rt-picks .rt-pick small{color:inherit;opacity:.8;font-size:max(11px,calc(11.5*var(--u)));font-weight:600}
.st[data-form=short] .rt-card{top:calc(var(--it) + 30*var(--u));padding:8px 20px 10px}
.st[data-form=short] .rt-card .rt-face{font-size:calc(66*var(--u));margin-top:calc(-34*var(--u))}

/* reveal */
.rt-film{position:absolute;inset:0;overflow:hidden}
.rt-film::before,.rt-film::after{content:'';position:absolute;left:0;right:0;height:9%;background:#0b060d;animation:rt-in .4s}
.rt-film::before{top:0}
.rt-film::after{bottom:0}
.rt-caption{position:absolute;left:50%;bottom:calc(max(9%,var(--ib) + 12px) + 14*var(--u));transform:translateX(-50%);text-align:center;color:#fff;width:min(92%,calc(720*var(--u)));text-shadow:0 2px 10px rgb(0 0 0/.85),0 0 3px rgb(0 0 0/.8)}
.rt-caption>*{animation:rt-cap .4s cubic-bezier(.25,1.3,.5,1) both}
.rt-caption b{display:block;font:var(--st-dw) max(25px,calc(36*var(--u)))/1.1 var(--st-display)}
.rt-caption b em{color:var(--rt-hider)}
.rt-caption small{display:block;margin-top:.35em;font-size:max(15px,calc(18*var(--u)));font-weight:600;animation-delay:.55s}
.st[data-form=tall] .rt-caption{bottom:calc(max(9%,var(--ib) + 12px) + 62*var(--u))}
.rt-skip{position:absolute;right:calc(var(--ir) + 14px);bottom:calc(max(9%,var(--ib) + 10px) + 8px);background:rgb(0 0 0/.55)!important;color:#fff!important}

/* results */
.rt-over{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:calc(var(--it) + 8px) calc(var(--ir) + 10px) calc(var(--ib) + 8px) calc(var(--il) + 10px);background:rgb(var(--rt-panel-c)/.34);animation:rt-in .35s}
.rt-score{display:flex;flex-direction:column;gap:calc(9*var(--u));padding:calc(16*var(--u));width:min(100%,calc(480*var(--u)));max-height:100%;animation:rt-card .45s cubic-bezier(.25,1.3,.5,1)}
.rt-score-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.rt-score-h .rt-h{font-size:max(28px,calc(36*var(--u)));color:var(--rolet,var(--role))}
.rt-score-h small{color:var(--st-dim);font-size:max(13px,calc(14*var(--u)));white-space:nowrap}
.rt-over[data-winner=hiders]{--role:var(--rt-hider)}
.rt-over[data-winner=patrol]{--role:var(--rt-patrol)}
[data-skin=parchment] .rt-over{--rolet:color-mix(in srgb,var(--role) 55%,#3a1a08)}
.rt-ranks{display:grid;gap:calc(4*var(--u));min-height:0;overflow:auto;scrollbar-width:thin;align-content:start}
.rt-rank{display:flex;align-items:center;gap:calc(9*var(--u));padding:calc(2*var(--u)) calc(11*var(--u)) calc(2*var(--u)) calc(9*var(--u));border-radius:calc(11*var(--u));background:var(--st-panel2);font-size:max(15px,calc(16*var(--u)));animation:rt-slide .4s both;animation-delay:calc(var(--n)*55ms)}
.rt-rank .rt-num{min-width:1.3em;color:var(--st-dim)}
.rt-rank .rt-face{font-size:calc(34*var(--u));flex:none}
.rt-rank b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-rank em{margin-left:auto;font-weight:700;font-variant-numeric:lining-nums tabular-nums;color:var(--st-dim);font-size:.92em}
.rt-rank em[data-up]{color:var(--gain,#2e9e55)}
[data-skin=neon] .rt-rank em[data-up]{--gain:#7cf0a0}
.rt-rank strong{min-width:2.3em;text-align:right;font-family:var(--st-display);font-weight:var(--st-dw);font-variant-numeric:lining-nums tabular-nums}
.rt-rank[data-me]{box-shadow:inset 0 0 0 2px var(--st-accent)}
.st[data-many] .rt-rank{font-size:max(13px,calc(14*var(--u)));padding-block:0}
.st[data-many] .rt-rank .rt-face{font-size:calc(26*var(--u))}
.rt-jokes{display:grid;gap:2px;text-align:center;font-size:max(13.5px,calc(14.5*var(--u)))}
.rt-next{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(8*var(--u)) calc(14*var(--u));border-radius:calc(12*var(--u));background:var(--c,var(--rt-hider));color:var(--ci,#fff);font-weight:700;font-size:max(15px,calc(16.5*var(--u)))}
.rt-next small{font-weight:600;opacity:.9;white-space:nowrap}
.rt-st[data-form=short] .rt-score{padding:10px 14px}

/* podium: the picture is the view's, this is the frame around it */
.rt-pod{position:absolute;inset:0;padding:calc(var(--it) + 8px) calc(var(--ir) + 12px) calc(var(--ib) + 10px) calc(var(--il) + 12px);display:flex;flex-direction:column;align-items:center;gap:calc(8*var(--u));background:linear-gradient(rgb(var(--rt-panel-c)/.6),transparent 26%,transparent 50%,rgb(var(--rt-panel-c)/.88) 78%)}
.rt-pod-h{text-align:center;color:#fff;text-shadow:0 2px 10px rgb(0 0 0/.8)}
.rt-pod-h .rt-h{font-size:max(32px,calc(46*var(--u)));animation:rt-card .5s cubic-bezier(.25,1.4,.5,1)}
.rt-awards{display:flex;gap:calc(8*var(--u));max-width:100%;overflow-x:auto;padding:4px;scrollbar-width:thin;margin-top:auto}
.rt-award{flex:0 1 calc(150*var(--u));min-width:calc(118*var(--u));display:grid;justify-items:center;align-content:start;gap:2px;padding:calc(8*var(--u));text-align:center;font-size:max(12.5px,calc(13*var(--u)));animation:rt-slide .4s both;animation-delay:calc(var(--n)*110ms + .3s)}
.rt-award .rt-face{font-size:calc(42*var(--u))}
.rt-award b{font-size:max(13.5px,calc(14.5*var(--u)));line-height:1.1}
.rt-award i{display:flex;align-items:center;gap:4px;font-weight:700;color:var(--st-dim)}
.rt-award small{color:var(--st-dim);line-height:1.15}
.rt-award[data-me]{box-shadow:inset 0 0 0 2.5px var(--st-accent)}
.rt-xp{width:min(100%,calc(420*var(--u)));display:flex;align-items:center;gap:10px;color:#fff;font-size:max(13px,calc(14*var(--u)));text-shadow:var(--shade,0 1px 2px #000)}
.rt-xp i{flex:1;height:9px;border-radius:5px;background:rgb(0 0 0/.5);overflow:hidden}
.rt-xp i::after{content:'';display:block;height:100%;border-radius:5px;background:var(--rt-accent);transform-origin:0 50%;transform:scaleX(var(--v,0));transition:transform 1.2s .4s ease-out}
.rt-pod-f{display:flex;flex-wrap:wrap;justify-content:center;gap:calc(8*var(--u));width:100%}
.rt-pod-f .rt-bt{white-space:normal;text-align:center;background:var(--st-panel);min-height:max(46px,calc(50*var(--u)))}
.rt-pod-note{color:#fff;font-size:max(13px,calc(14*var(--u)));text-shadow:0 1px 3px #000;min-height:1.2em}
.st[data-form=tall] .rt-award{flex-shrink:0}
.st[data-form=tall] .rt-pod-f .rt-go{flex:1 0 100%}
.st[data-form=tall] .rt-pod-f .rt-bt{flex:1 1 40%}
.st[data-form=short] .rt-award{flex:0 0 calc(150*var(--u));grid-template-columns:auto 1fr;justify-items:start;text-align:left;column-gap:6px}
.st[data-form=short] .rt-award .rt-face{grid-row:span 2}
.st[data-form=short] .rt-award small{display:none}

/* looks */
.rt-modal .rt-panel{background:var(--rt-solid,var(--st-panel))}
[data-skin=neon] .rt-modal{--rt-solid:#24132d}
.rt-modal{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:calc(var(--it) + 8px) calc(var(--ir) + 8px) calc(var(--ib) + 8px) calc(var(--il) + 8px);background:rgb(10 5 12/.72);animation:rt-in .2s;pointer-events:auto!important}
.rt-sheet{display:flex;flex-direction:column;gap:calc(10*var(--u));width:min(100%,calc(620*var(--u)));max-height:100%;padding:calc(14*var(--u));animation:rt-card .3s ease-out}
.st[data-form=tall] .rt-modal{align-items:flex-end}
.rt-sheet-h{display:flex;align-items:center;gap:10px}
.rt-sheet-h .rt-h{font-size:max(22px,calc(27*var(--u)));margin-right:auto}
.rt-look{display:grid;gap:calc(10*var(--u));min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.rt-me{display:flex;align-items:center;gap:calc(14*var(--u))}
.rt-me .rt-face{font-size:calc(82*var(--u));flex:none}
.rt-me>div{flex:1;display:grid;gap:4px;min-width:0}
.rt-me i{height:9px;border-radius:5px;background:rgb(0 0 0/.25);overflow:hidden;box-shadow:inset 0 0 0 1px rgb(var(--rt-line-c)/.4)}
.rt-me i::after{content:'';display:block;height:100%;background:var(--st-accent);transform-origin:0 50%;transform:scaleX(var(--v,0))}
.rt-tabs{display:flex;gap:5px;overflow-x:auto;flex:none;scrollbar-width:none;padding-bottom:2px}
.rt-tabs .rt-pick{flex:1 0 auto;padding:0 calc(11*var(--u))}
.rt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(calc(92*var(--u)),1fr));gap:calc(7*var(--u))}
.rt-grid .rt-pick{display:grid;justify-items:center;align-content:center;gap:3px;min-height:calc(88*var(--u));font-size:max(12.5px,calc(13*var(--u)))}
.rt-grid .rt-pick .rt-face{font-size:calc(46*var(--u))}
.rt-grid .rt-pick small{font-weight:600;opacity:.8;font-size:11.5px;display:flex;gap:3px;align-items:center}
.rt-grid .rt-pick:disabled>:not(small){opacity:.35;filter:grayscale(.6)}
.rt-grid .rt-pick[aria-checked=true]{box-shadow:inset 0 0 0 2.5px var(--st-ink)}

/* pause, net, loading */
.rt-pause{display:grid;gap:calc(9*var(--u));padding:calc(18*var(--u));width:min(100%,calc(320*var(--u)))}
.rt-pause .rt-h{font-size:max(22px,calc(27*var(--u)));text-align:center}
.rt-pause small{text-align:center;color:var(--st-dim)}
.rt-veil{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:calc(14*var(--u));padding:calc(12*var(--u)) calc(22*var(--u)) calc(12*var(--u)) calc(14*var(--u));max-width:calc(100% - 24px);animation:rt-in .3s;z-index:3}
.rt-veil .rt-face{font-size:calc(58*var(--u));flex:none;animation:rt-breathe 1.8s infinite}
.rt-veil b{display:block;font-size:max(17px,calc(20*var(--u)))}
.rt-veil small{color:var(--st-dim);font-size:max(13px,calc(14*var(--u)))}
.rt-load{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(26*var(--u));padding:calc(var(--it) + 12px) calc(var(--ir) + 14px) calc(var(--ib) + 16px) calc(var(--il) + 14px);background:radial-gradient(circle at 50% 38%,var(--l1,#5a1c44),var(--l2,#1a0c22) 75%);color:#fff;transition:opacity .45s;pointer-events:auto!important}
[data-skin=parchment] .rt-load{--l1:#6d8d62;--l2:#1c3330}
.rt-load[data-done]{opacity:0;pointer-events:none!important}
.rt-stage{display:flex;align-items:flex-end;justify-content:center;gap:calc(4*var(--u));width:100%}
.rt-stage button{border:0;background:none;padding:0;width:min(19%,calc(120*var(--u)));cursor:pointer;transition:transform .3s cubic-bezier(.3,1.5,.6,1)}
.rt-stage svg{width:100%!important;height:auto!important;overflow:visible;filter:drop-shadow(0 6px 6px rgb(0 0 0/.35))}
.rt-stage button.rt-yelp{animation:rt-yelp .45s}
.rt-stage button.rt-nope{animation:rt-shake .3s}
.rt-eyes{transform-box:fill-box;transform-origin:50% 50%;animation:rt-peek 2.6s infinite}
.rt-load-t{text-align:center;display:grid;gap:4px;justify-items:center}
.rt-load-t b{font-size:max(17px,calc(20*var(--u)))}
.rt-load-t span{font-size:max(14px,calc(15*var(--u)));opacity:.85;min-height:1.3em}
.rt-grow{width:min(78%,calc(380*var(--u)));height:calc(54*var(--u))}
.rt-grow svg{width:100%!important;height:100%!important;overflow:visible}
.rt-grow path{fill:none;stroke:rgb(0 0 0/.35);stroke-width:17;stroke-linecap:round}
.rt-grow path+path{stroke:var(--rt-hider);stroke-dasharray:100;stroke-dashoffset:calc(100 - var(--v,0)*100);transition:stroke-dashoffset .3s}
.rt-load .rt-brand{--ws:min(calc(58*var(--u)),calc((var(--w) - 60px)/6.4))}

@keyframes rt-card{from{opacity:0;translate:0 24px;scale:.92}}
@keyframes rt-cap{from{opacity:0;translate:0 16px}}
@keyframes rt-slide{from{opacity:0;translate:0 14px}}
@keyframes rt-drop{from{opacity:0;translate:0 -.5em}}
@keyframes rt-hot{0%,100%{scale:1}50%{scale:1.035}}
@keyframes rt-breathe{50%{scale:1.05}}
@keyframes rt-blink{0%,93%,100%{transform:scaleY(0)}95%,97%{transform:scaleY(1.900)}}
@keyframes rt-look{0%,30%,100%{transform:none}36%,52%{transform:translateX(-7px)}58%,74%{transform:translateX(7px)}80%{transform:none}}
@keyframes rt-wag{from{transform:rotate(-9deg)}to{transform:rotate(13deg)}}
@keyframes rt-peek{0%,55%,100%{transform:scaleY(0)}60%,82%{transform:scaleY(1)}70%{transform:scaleY(.1)}74%{transform:scaleY(1)}}
@keyframes rt-yelp{30%{transform:translateY(-34%) scale(.94,1.12)}60%{transform:none}75%{transform:scale(1.1,.88)}}
@media (prefers-reduced-motion:reduce){.rt-iris,.rt-lid,.rt-wag{animation:none}}
`;
export const CSS = (HUD + MENUS + CARDS).replace(/([0-9])\.([0-9])00\b/g, '$1.$2');
