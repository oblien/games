// OWNER: net tonight (team scoreboard; was gameplay; ui may restyle via tokens). War HUD on the 2D canvas:
// crosshair + draw ring, hit marker, HEADSHOT, wind compass, timer, scoreboard, kill feed, hearts, dodge, touch buttons.
import { ribbon, strip } from '../ui/ribbon.js';
import { hitTagAlpha, paintDamage } from './damage.js';
import { drawCharge } from '../shared/shot-guide.js';
import { blockedTall, CFG, drawFrac } from '../sim.js';
import { ME, TEAMS, isTouch, clamp } from '../shared/constants.js';
import { look, touch, isLocked } from '../shared/input.js';
import { W } from './ctx.js';
import THREE from '../shared/three.js';
import { comfort } from '../fx/comfort.js';

const easeOutBack = k => { const c1 = 1.70158, c3 = c1 + 1, m = k - 1; return 1 + c3 * m * m * m + c1 * m * m; };
const easeOutCubic = k => { const m = 1 - k; return 1 - m * m * m; };
function playerById(id) { const ps = W.state.players; for (let i = 0; i < ps.length; i++) if (ps[i].id === id) return ps[i]; return null; }
const tmpV = (THREE && THREE.Vector3) ? new THREE.Vector3() : null;

let V = { w: 1, h: 1 }, ctx2d = null, ui;
const G = () => ctx2d;
export function initHud(view, g, gameUI) { V = view; ctx2d = g; ui = gameUI; }
export const fireBtn = () => ({ x: V.w - 84, y: V.h - 96, r: 50 });
export const ultimateBtn = () => ({ x: isTouch ? 32 : 144, y: V.h - (isTouch ? 80 : 26), r: 24 });

function drawUltimate(g, me) {
  const { x, y } = ultimateBtn(), fill = me.ult / CFG.ULT_MAX;
  const ready = fill === 1 && me.alive;
  const pulse = comfort.reduced ? 0 : Math.sin(W.state.t * 5);
  const r = isTouch ? 21 : 18;
  g.save(); g.translate(x, y);
  g.beginPath(); g.moveTo(0, -r); g.lineTo(r, 0); g.lineTo(0, r); g.lineTo(-r, 0); g.closePath();
  g.fillStyle = '#09131e'; g.fill();
  if (ready) { g.shadowColor = '#ffab19'; g.shadowBlur = 10 + pulse * 4; }
  g.strokeStyle = ready ? '#fff3b0' : '#d7a451'; g.lineWidth = 2; g.stroke();
  g.shadowBlur = 0;
  g.save(); g.clip();
  const gold = g.createLinearGradient(0, -r, 0, r);
  gold.addColorStop(0, me.armed ? '#d6ffff' : '#ffed8e'); gold.addColorStop(1, me.armed ? '#2c9eff' : '#ba894d');
  g.fillStyle = gold; g.fillRect(-r, r - 2 * r * fill, 2 * r, 2 * r);
  g.restore();
  g.font = 'bold 14px Source, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = fill === 1 ? '#321809' : '#fff3c3';
  if (ready) g.fillText(me.armed ? '2×' : isTouch ? '↑' : 'Q', 0, 1);
  else {
    g.strokeStyle = '#321809'; g.lineWidth = 2.5;
    g.strokeText(me.ult + '/' + CFG.ULT_MAX, 0, 1); g.fillText(me.ult + '/' + CFG.ULT_MAX, 0, 1);
  }
  if (ready) {
    g.translate(isTouch ? 28 : 0, isTouch ? 0 : -43);
    g.fillStyle = '#09131eeb'; g.fillRect(isTouch ? 0 : -56, -11, 112, 22);
    g.fillStyle = me.armed ? '#93faff' : '#ffda81'; g.font = 'bold 11px Source, sans-serif';
    g.fillText(me.armed ? '2×  ARMED' : isTouch ? 'TAP DIAMOND' : W.dragonTest ? 'Q   2× TEST' : 'Q   ULTIMATE', isTouch ? 56 : 0, 1);
  }
  g.restore();
}

export const dodgeBtn = () => ({ x: V.w - 176, y: V.h - 62, r: 36 });
export function clearHud() { if (ctx2d) ctx2d.clearRect(0, 0, V.w, V.h); setDesat(0, true); confetti.length = 0; }

/* ---------- screen overlays (juice pass 2): own 2D layer, no post.js hook ---------- */
// Vignettes are pre-rendered once per size (no gradient allocation per frame) and drawn with globalAlpha.
let vigKey = '', vigDark = null, vigRed = null;
function vignettes() {
  const key = V.w + 'x' + V.h; if (key === vigKey) return;
  vigKey = key;
  const mk = (rgb, inner) => {
    const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(V.w / 2)); c.height = Math.max(2, Math.round(V.h / 2));
    const g = c.getContext('2d'), w = c.width, h = c.height, gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * inner, w / 2, h / 2, Math.hypot(w, h) * 0.5);
    gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(0.4, `rgba(${rgb},0.45)`); gr.addColorStop(1, `rgba(${rgb},1)`);
    g.fillStyle = gr; g.fillRect(0, 0, w, h); return c;
  };
  vigDark = mk('6,4,2', 0.28); vigRed = mk('150,0,0', 0.3);
}
// Low HP: the 3D view loses colour. This module only keeps the level (target, eased over ~300 ms); main.js reads
// desatLevel() every frame and hands it to the post pass (shared/post.js setDesat: a uniform, or a CSS filter where
// the pass is off). setDesat(0, true) snaps: leaving a match must not leave a grey town behind.
let desatTo = 0, desatNow = 0;
function setDesat(k, snap) { desatTo = k; if (snap) desatNow = k; }
function easeDesat(dt) {
  if (desatNow === desatTo) return;
  desatNow += (desatTo - desatNow) * (1 - Math.exp(-10 * dt));   // ~95% in 300 ms
  if (Math.abs(desatTo - desatNow) < 0.004) desatNow = desatTo;
}
export const desatLevel = () => desatNow;
// Kill feed rows: seconds on screen (slide-in) and the eased row position, kept per feed entry (one small object per
// kill, nothing per frame).
const feedAnim = new WeakMap();
// Match-end confetti / embers: pooled flat structs, capped (fewer on coarse pointers), none with reduced motion.
const confetti = [];
function spawnConfetti(n, won) {
  const cols = won ? ['#ffd23f', '#fff1b8', '#f4a63a', '#8ec0ff', '#ff9a86'] : ['#ff7a2a', '#ffb070', '#c84a1a'];
  for (let i = 0; i < n && confetti.length < (comfort.coarse ? 70 : 160); i++) {
    confetti.push(won ? { x: Math.random() * V.w, y: -10 - Math.random() * V.h * 0.4, vx: (Math.random() - 0.5) * 60, vy: 80 + Math.random() * 120, r: Math.random() * 6, vr: (Math.random() - 0.5) * 10, w: 5 + Math.random() * 5, c: cols[i % cols.length], t: 0, life: 2.4, ember: false }
      : { x: Math.random() * V.w, y: V.h + 10, vx: (Math.random() - 0.5) * 30, vy: -60 - Math.random() * 90, r: 0, vr: 0, w: 2 + Math.random() * 3, c: cols[i % cols.length], t: 0, life: 2 + Math.random(), ember: true });
  }
}
export function drawHud(dt) {
  const g = G(); g.clearRect(0, 0, V.w, V.h);
  if (!W.running || !W.state) { setDesat(0, true); return; }
  const me = playerById(ME);
  drawMoodLayer(g, me, dt);
  // crosshair
  if (me.alive) {
    const cx = V.w / 2, cy = V.h / 2;
    // One reticle: the guide blends it between the idle ring and the charge ring (and fades the arc in and out)
    if (!W.guide?.paint(g, W.camera, V.w, V.h, dt, me.armed)) drawCharge(g, cx, cy, 0, false, 0);
    if (W.hitMark > 0) {
      // pop: starts 1.32x and thick, eases back to 1x (hitPop 1 -> 0)
      const pop = comfort.reduced ? 1 : 1 + 0.32 * W.hitPop * W.hitPop; W.hitPop = Math.max(0, W.hitPop - dt * 7);
      const kill = W.killMark > 0, kp = kill ? 1.25 : 1;            // kill: red, bigger X that rotates in
      g.strokeStyle = kill ? '#ff6546' : W.headMark > 0 ? '#ffd23f' : '#ffffff'; g.lineWidth = (1.7 + 1.1 * W.hitPop) * (kill ? 1.3 : 1); const a = 7 * pop * kp, b = 12 * pop * kp;
      if (kill && !comfort.reduced) { g.save(); g.translate(cx, cy); g.rotate((1 - Math.min(1, (0.6 - W.killMark) / 0.12)) * 0.6); g.translate(-cx, -cy); }
      g.globalAlpha = clamp(W.hitMark / 0.12, 0, 1);
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { g.beginPath(); g.moveTo(cx + sx * a, cy + sy * a); g.lineTo(cx + sx * b, cy + sy * b); g.stroke(); }
      if (kill && !comfort.reduced) g.restore();
      g.globalAlpha = 1; W.hitMark -= dt;
    }
    if (W.killMark > 0) W.killMark -= dt;
    W.headMark = Math.max(0,W.headMark-dt);
  }
  drawTargets(g, dt, me);
  drawDmgPops(g, dt);
  // Separate score plates leave the skyline open.
  const plateAt=(left,right,bottom)=>{
    g.fillStyle='#09131edf'; g.fillRect(left,0,right-left,bottom);
    g.fillStyle='#dcb97e88'; g.fillRect(left,bottom,right-left,1);
  };
  if (V.w < 540) plateAt(-10, V.w + 10, 49);
  else if (CFG.WIND_ENABLED) plateAt(-10, 114, 53);
  if (CFG.WIND_ENABLED) {
    // wind compass relative to view (up = where you look)
    const wx = 34, wy = 25, wm = Math.hypot(W.state.wind.x, W.state.wind.y);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(wx, wy, 18, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(wx, wy - 22); g.lineTo(wx - 4, wy - 16); g.lineTo(wx + 4, wy - 16); g.fill();
    g.save(); g.translate(wx, wy); g.rotate(Math.atan2(W.state.wind.y, W.state.wind.x) - look.yaw - Math.PI / 2);
    const wl = 4 + 11 * wm / CFG.WIND_MAX; g.strokeStyle = '#ffdea0'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-wl, 0); g.lineTo(wl, 0); g.lineTo(wl - 6, -5); g.moveTo(wl, 0); g.lineTo(wl - 6, 5); g.stroke(); g.restore();
    g.textAlign = 'left'; g.font = '600 12px Source, sans-serif'; g.fillStyle = '#dbc6a4'; g.fillText('WIND', 60, 21);
    g.font = '700 15px Source, sans-serif'; g.fillStyle = '#ffdea0'; g.fillText(wm.toFixed(1), 60, 39);
  }
  // timer
  const rem = Math.max(0, (W.state.timeLimit ?? CFG.MATCH_T) - W.state.t), mm = Math.floor(rem / 60), ss = Math.floor(rem % 60);
  g.textAlign = 'center'; g.font = '800 24px ImpactFigures,sans-serif'; g.fillStyle = '#f3efe2';
  // Narrow (portrait phone): timer sits left of centre so the score dots on the right don't overlap it.
  const narrow = V.w < 540, tx = narrow ? (CFG.WIND_ENABLED ? 145 : 64) : V.w / 2;
  g.fillStyle = '#09131eef';
  if(narrow){g.save();g.translate(tx,0);g.scale(.66,1);g.translate(-tx,0);}
  g.beginPath(); g.moveTo(tx-71,0); g.lineTo(tx+71,0); g.lineTo(tx+54,52); g.lineTo(tx,57); g.lineTo(tx-54,52); g.closePath();
  g.fill(); g.strokeStyle = '#dfbf8270'; g.lineWidth = 1.5; g.stroke();
  if(narrow)g.restore();
  g.fillStyle = '#ffe09a';
  if (rem <= 10 && rem > 0) { const k = rem % 1; g.fillStyle = `rgb(255,${Math.round(120 + 110 * k)},${Math.round(90 + 110 * k)})`; } // last 10 s pulse
  g.fillText(`${mm}:${String(ss).padStart(2, '0')}`, tx, 26);
  const teamMode = W.state.mode === 'team' && W.state.teamKills;
  g.font = '500 11px Source, sans-serif'; g.fillStyle = '#dbc6a4';
  g.fillText(teamMode ? `${W.online ? 'CO-OP · ' : ''}FIRST TEAM TO ${CFG.TEAM_KILLS_TO_WIN}` : `FIRST TO ${W.state.killLimit ?? CFG.KILLS_TO_WIN} KILLS`, tx, 42);
  if (teamMode) {  drawTeamBoard(g, me, tx, narrow); drawAllyMarks(g, me); }
  // scoreboard
  const sorted = teamMode ? [] : W.state.players.slice().sort((a, b) => b.kills - a.kills);
  let x = V.w - 12; g.textAlign = 'right';
  // Names only when the whole row fits right of the timer; otherwise just the kill counts.
  g.font = '800 14px Source, sans-serif';
  const scoreName = p => p.bot ? p.name + ' [AI]' : p.name;
  const named = sorted.reduce((a, p) => a + g.measureText(`${scoreName(p)} ${p.kills}`).width + 26, 0) < V.w - 12 - (tx + 70);
  if(!narrow && sorted.length){
    const width=sorted.reduce((w,p)=>w+g.measureText(named?scoreName(p)+' '+p.kills:String(p.kills)).width+26,0);
    plateAt(V.w-width-15,V.w+12,48);
  }
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i], label = named ? `${scoreName(p)} ${p.kills}` : `${p.kills}`;
    g.font = `${p.id === ME ? 800 : 600} 14px Source, sans-serif`;
    const w = g.measureText(label).width;
    g.fillStyle = p.id === ME ? '#ffe7a0' : '#f3efe2'; g.fillText(label, x, 30);
    g.fillStyle = p.color; g.beginPath(); g.arc(x - w - 9, 25, 5, 0, 7); g.fill();
    x -= w + (narrow ? 18 : 26);
  }
  // kill feed
  g.font = '600 13px Source, sans-serif';
  // Reserve the central strip for awards on compact screens.
  const hasBanner = W.floaters.length || W.callouts.length;
  const feedCount = V.w < 820 && hasBanner ? 1 : 4;
  // New rows slide in from the right (+24 px, 180 ms, ease-out-cubic); rows that change place glide there (~150 ms).
  const feed = W.state.feed, f0 = Math.max(0, feed.length - feedCount), kSlide = 1 - Math.exp(-20 * dt);
  for (let n = f0; n < feed.length; n++) {
    const f = feed[n], i = n - f0, k = playerById(f.killer), v = playerById(f.victim);
    let a = feedAnim.get(f);
    if (!a) { a = { t: f.age < 0.3 ? 0 : 1, y: i * 25 }; feedAnim.set(f, a); } // rows first seen when already old just appear
    a.t += dt;
    if (comfort.reduced) a.y = i * 25; else a.y += (i * 25 - a.y) * kSlide;
    if (Math.abs(i * 25 - a.y) < 0.3) a.y = i * 25;
    if (!k || !v) continue;
    g.globalAlpha = clamp(5 - f.age, 0, 1) * (comfort.reduced ? 1 : clamp(a.t / 0.09, 0, 1));
    const ox = comfort.reduced || a.t >= 0.18 ? 0 : 24 * (1 - easeOutCubic(a.t / 0.18)), oy = a.y;
    const txt = k === v ? `${v.name} shot themselves` : `${k.name}  ➶${f.head ? ' ◎' : ''}  ${v.name}`;
    const w = g.measureText(txt).width;
    g.save();
    if (w+32 > V.w-68) {
      const scale = Math.max(.1,(V.w-100)/w);
      g.translate(V.w*(1-scale),0); g.scale(scale,1);
    }
    g.translate(ox, 0);
    strip(g, V.w-w-32, 57+oy, w+28, 23, k.id===ME ? '#ffd281' : k.color);
    g.textAlign = 'right';
    if (teamMode && k !== v) { // names in team colours (yours brighter)
      const mid = `  ➶${f.head ? ' ◎' : ''}  `, wv = g.measureText(v.name).width, wm = g.measureText(mid).width, y = 73 + oy;
      g.fillStyle = teamInk(v); g.fillText(v.name, V.w - 14, y);
      g.fillStyle = '#f3efe2'; g.fillText(mid, V.w - 14 - wv, y);
      g.fillStyle = teamInk(k); g.fillText(k.name, V.w - 14 - wv - wm, y);
    } else { g.fillStyle = '#f3efe2'; g.fillText(txt, V.w - 14, 73 + oy); }
    g.restore();
  }
  g.globalAlpha = 1;
  // health + dodge
  const by = V.h - 26;
  const plate = isTouch ? 159 : 303;
  g.fillStyle = '#09131eef'; g.beginPath(); g.moveTo(0,by-21); g.lineTo(plate,by-21);
  g.lineTo(plate-14,by+20); g.lineTo(0,by+20); g.fill();
  g.fillStyle = '#bc9457'; g.fillRect(0,by-21,plate,2);
  healthBar(g, 14, by - 10, 100, 20, me, dt);
  drawUltimate(g, me);
  const cx = isTouch ? 134 : 180, frac = 1 - me.dodgeCd / CFG.DODGE_CD;
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 4; g.beginPath(); g.arc(cx, by, 11, 0, 7); g.stroke();
  g.strokeStyle = frac >= 1 ? '#f1c983' : '#d8d2bd'; g.beginPath(); g.arc(cx, by, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); g.stroke();
  if (!isTouch) { g.font = '600 11px Source, sans-serif'; g.textAlign = 'left'; g.fillStyle = '#dbc6a4'; g.fillText('SPACE   /   Dodge', cx + 18, by + 4); }
  drawCoins(g, dt, cx + (isTouch ? 30 : 130), by);
  if (!me.alive && !W.state.over) {
    const killer = W.state.players.find(p => p.id === W.lastKiller);
    const timer = {count: Math.max(1,Math.ceil(me.respawnT)), fraction: clamp(me.respawnT/CFG.RESPAWN,0,1)};
    ribbon(g,V.w/2,V.h*.53,V.w-16,'RESPAWNING',{
      sub:killer && killer.id !== ME ? 'Defeated by ' + killer.name + (W.deathDist > 1 ? ' from ' + Math.round(W.deathDist) + ' m' : '') : 'Returning to the arena',
      size:V.w<520?21:27, timer, accent:'#ff9063'
    });
    drawDeathRecap(g, V.w / 2, V.h * .53 + 46);
  }
  // hints
  if (W.state.t < 8 && !ui?.hasTutorial?.()) {
    g.globalAlpha = clamp(8 - W.state.t, 0, 1); g.textAlign = 'center'; g.font = '600 15px Source, sans-serif';
    const locked = isLocked();
    const hint = W.dragonTest ? (isTouch ? 'TEST   /   Tap the diamond to fire Ultimate' : 'TEST   /   Every shot is 2×   /   Q auto-fires')
      : isTouch ? 'Left thumb: move · Drag right side: look · Hold FIRE to draw, let go to shoot'
      : me.armed ? 'Ultimate ready  /  Draw and release for double damage'
      : locked ? 'Hold the mouse to draw, let go to shoot · Gold means full charge' : 'Click to aim with the mouse';
    // Too wide for the screen (portrait phone): split at the middle ' · ' into two lines.
    let lines = [hint];
    if (g.measureText(hint).width > V.w - 32) { const parts = hint.split(' · '), h = Math.ceil(parts.length / 2); lines = [parts.slice(0, h).join(' · '), parts.slice(h).join(' · ')]; }
    const w = Math.max(...lines.map(l => g.measureText(l).width)), boxH = 28 + (lines.length - 1) * 20;
    // Touch: keep clear of FIRE/DODGE (bottom-right): left of them if it fits, else above them.
    let hx = V.w / 2, top = V.h - 72 - (lines.length - 1) * 20;
    if (isTouch) {
      const freeW = dodgeBtn().x - dodgeBtn().r - 12;
      if (w + 24 <= freeW - 12) hx = freeW / 2; else top = fireBtn().y - fireBtn().r - 14 - boxH;
    }
    strip(g,hx-w/2-15,top,w+30,boxH,'#ffe09a');
    g.fillStyle = '#f3efe2'; lines.forEach((l, i) => g.fillText(l, hx, top + 19 + i * 20)); g.globalAlpha = 1;
  }
  for (const f of W.floaters) f.t -= dt;
  W.floaters = W.floaters.filter(f => f.t > 0);
  drawCallouts(g, dt); if (me.alive) { drawHurtDirs(g, dt); drawHurtArrows(g, dt); } else { W.hurtDirs.length = 0; W.hurtArrows.length = 0; } drawChatLines(g, dt);
  drawEnd(g, dt);
  if (W.hurtFlash > 0) {
    const gr = g.createRadialGradient(V.w / 2, V.h / 2, Math.min(V.w, V.h) * 0.3, V.w / 2, V.h / 2, Math.max(V.w, V.h) * 0.7);
    gr.addColorStop(0, 'rgba(255,0,0,0)'); gr.addColorStop(1, `rgba(200,20,20,${comfort.reduced ? Math.min(0.25, W.hurtFlash) : W.hurtFlash})`); // Reduced motion: softer flash
    g.fillStyle = gr; g.fillRect(0, 0, V.w, V.h); W.hurtFlash = Math.max(0, W.hurtFlash - dt);
  }
  if (isTouch) drawTouchUi(g);
}
// Team colour for text on dark backgrounds (lightened a little so it reads at 13 px).
const INK = ['#8ec0ff', '#ff9a86'];
const teamInk = p => (p && (p.team === 0 || p.team === 1) ? INK[p.team] : '#f3efe2');
// Team mode scoreboard, top right: team totals (unless the UI's #teambar shows them) + each player's kills, your team first.
function drawTeamBoard(g, me, tx, narrow) {
  const st = W.state, mine = me && me.team === 1 ? 1 : 0;
  const bar = typeof document !== 'undefined' ? document.getElementById('teambar') : null;
  const showTotals = !bar || bar.hidden;
  let x = V.w - 12; g.textAlign = 'right';
  for (const t of [1 - mine, mine]) {
    const ps = st.players.filter(p => p.team === t).sort((a, b) => b.kills - a.kills);
    if (!narrow) for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i], label = `${p.kills}`;
      g.font = `${p.id === ME ? 800 : 600} 14px Source, sans-serif`;
      const w = g.measureText(label).width;
      g.fillStyle = p.id === ME ? '#ffe7a0' : '#f3efe2'; g.fillText(label, x, 30);
      g.fillStyle = p.color; g.beginPath(); g.arc(x - w - 8, 25, 4.5, 0, 7); g.fill();
      if (!p.bot && p.id !== ME) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); } // ring = another human
      x -= w + 20;
    }
    if (showTotals) {
      const k = String(st.teamKills[t]); g.font = '900 22px Source, sans-serif';
      const w = Math.max(30, g.measureText(k).width + 14);
      g.fillStyle = TEAMS[t].color; g.globalAlpha = 0.85; g.fillRect(x - w, 9, w, 32); g.globalAlpha = 1;
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(k, x - w / 2, 33); g.textAlign = 'right';
      if (t === mine) { g.strokeStyle = '#ffe7a0'; g.lineWidth = 2; g.strokeRect(x - w + 1, 10, w - 2, 30); }
      x -= w + 14;
    }
    if (x < tx + 60) break;
  }
}
// Teammates: a small team-coloured diamond above their heads (also through walls), so you can find your side.
function drawAllyMarks(g, me) {
  const cam = W.camera; if (!cam || !tmpV || !me) return;
  for (const p of W.state.players) {
    if (p.id === ME || !p.alive || p.team !== me.team) continue;
    tmpV.set(p.x, 2.7, p.y).project(cam); if (tmpV.z > 1 || tmpV.z < -1) continue;
    const sx = (tmpV.x * 0.5 + 0.5) * V.w, sy = (-tmpV.y * 0.5 + 0.5) * V.h;
    if (sx < -20 || sx > V.w + 20 || sy < 50 || sy > V.h) continue;
    g.fillStyle = TEAMS[p.team].color; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(sx, sy - 7); g.lineTo(sx + 6, sy); g.lineTo(sx, sy + 7); g.lineTo(sx - 6, sy); g.closePath(); g.stroke(); g.fill();
    if (!p.bot) { g.font = '700 11px Source, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeText(p.name, sx, sy - 11); g.fillStyle = '#fff'; g.fillText(p.name, sx, sy - 11); }
  }
}
// Stay anchored to the original arrow contact, even after knockback.
function drawDmgPops(g, dt) {
  if (!W.camera || !tmpV || !W.dmgPops.length) return;
  let previous;
  for (const p of W.dmgPops) {
    tmpV.set(p.x, p.z, p.y).project(W.camera);
    if (Math.abs(tmpV.z) <= 1 && Math.abs(tmpV.x) <= 1 && Math.abs(tmpV.y) <= 1) {
      const x = (1 + tmpV.x) * V.w / 2, y = (1 - tmpV.y) * V.h / 2;
      paintDamage(g, p, x, y, V, previous);
      previous = p;
    }
    p.t += dt;
  }
  while (W.dmgPops.length && W.dmgPops[0].t >= W.dmgPops[0].life) W.dmgPops.shift();
}

// Temporary bars belong to the latest hit per opponent. Never track a
// respawn or show a target through a high wall.
function drawTargets(g, dt, me) {
  if (!W.targets?.size || !W.camera) return;
  for (const [id, bar] of W.targets) {
    const foe = playerById(id);
    const alpha = hitTagAlpha(bar.age);
    bar.age += dt;
    if (!me.alive || !foe?.alive || !alpha || foe.hp > bar.hp) {
      W.targets.delete(id); continue;
    }
    bar.hp = foe.hp;
    bar.shown += (foe.hp-bar.shown)*(comfort.reduced ? 1 : 1-Math.exp(-22*dt));
    if (bar.age > .28) bar.trail += (foe.hp-bar.trail)*(1-Math.exp(-6*dt));
    // Follow the interpolated model. At long range, reserve enough pixels
    // above the head for the bar to clear both the archer and the reticle.
    const pos = W.archers[id]?.root.position;
    const wx = pos?.x ?? foe.x, wz = pos?.z ?? foe.y;
    tmpV.set(wx, 2.25, wz).project(W.camera);
    if (Math.abs(tmpV.z)>1 || blockedTall(me.x,me.y,foe.x,foe.y)) continue;
    const x = Math.round((tmpV.x+1)*V.w/2), markY = (1-tmpV.y)*V.h/2;
    tmpV.set(wx, CFG.BODY_H, wz).project(W.camera);
    const y = Math.round(Math.min(markY, (1-tmpV.y)*V.h/2 - 15));
    const width = clamp(V.w * .055, 52, 90);
    const ink = '#101528', fill = width * bar.shown / CFG.HP;
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    g.font = '700 13px Source, sans-serif'; g.lineWidth = 3.5;
    g.strokeStyle = ink; g.fillStyle = TEAMS[foe.team]?.ink || '#fffaf0';
    g.strokeText(foe.name, 0, -5, width + 12); g.fillText(foe.name, 0, -5, width + 12);
    g.translate(-width / 2, 0); g.transform(1, 0, -.32, 1, 0, 0);
    g.fillStyle = ink; g.fillRect(-2, -2, width + 4, 9);
    g.fillStyle = '#ffdf96'; g.fillRect(0, 0, width * bar.trail / CFG.HP, 5);
    g.fillStyle = '#ee4053'; g.fillRect(0, 0, fill, 5);
    g.fillStyle = '#ff9580'; g.fillRect(0, 0, fill, 1.5);
    g.restore();
  }
}
// Centre banner for your own big moments: pops in (ease-out-back), holds, fades.
function drawCallouts(g, dt) {
  for (const c of W.callouts) c.t += dt;
  W.callouts = W.callouts.filter(c => c.t < c.life);
  if (W.endT >= 0) return;
  // Stack below the clock and give player awards priority over global news.
  let y = Math.max(V.w<820 && W.state.feed.length ? 86 : 65, V.h*.145);
  const compact = V.w < 660 || V.h < 490;
  const limit = Math.min(V.w-16, 540);
  const bottom = V.h*.5-32;
  if (!W.callouts.length && !W.floaters.length) return;
  const awards = W.callouts.slice().reverse();
  const notices = W.floaters.slice().reverse();
  for (const item of awards.concat(notices)) {
    const award = !!item.life;
    const size = compact ? (award?20:16) : award ? (item.tier>1?26:22) : 18;
    const height = size+16+(item.sub?19:0);
    if (y+height>bottom && !compact) break;
    const age = award ? item.t : (item.duration || 2.2)-item.t;
    const left = award ? item.life-item.t : item.t;
    const intro = comfort.reduced ? 1 : clamp(age/.22,0,1);
    g.save(); g.globalAlpha=clamp(left*3,0,1);
    ribbon(g,V.w/2,y+height/2,limit,item.text,{
      sub:item.sub,accent:item.color,size,scale:(.82+.18*easeOutBack(intro)) * (compact ? clamp((bottom-y)/height,.70,1) : 1)
    });
    g.restore(); y+=height+7;
    if (compact) break;
  }
}
// Red arcs around the crosshair pointing to where incoming hits came from (same frame as the wind compass: up = view).
function drawHurtDirs(g, dt) {
  if (!W.hurtDirs.length) return;
  const cx = V.w / 2, cy = V.h / 2, R = Math.min(V.w, V.h) * 0.22;
  for (const h of W.hurtDirs) {
    h.t -= dt; if (h.t <= 0) continue;
    const r = h.ang - look.yaw - Math.PI / 2;
    g.globalAlpha = clamp(h.t, 0, 1) * 0.85; g.strokeStyle = '#ff7664'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.arc(cx, cy, R, r - 0.32, r + 0.32); g.stroke();
    g.fillStyle = '#ff7664'; g.beginPath(); g.moveTo(cx + Math.cos(r) * (R + 16), cy + Math.sin(r) * (R + 16));
    g.lineTo(cx + Math.cos(r - 0.09) * (R + 4), cy + Math.sin(r - 0.09) * (R + 4)); g.lineTo(cx + Math.cos(r + 0.09) * (R + 4), cy + Math.sin(r + 0.09) * (R + 4)); g.fill();
  }
  g.lineCap = 'butt'; g.globalAlpha = 1; W.hurtDirs = W.hurtDirs.filter(h => h.t > 0);
}
// Bot taunts as chat lines, bottom-left above the hearts.
function drawChatLines(g, dt) {
  if (!W.chatLines.length) return;
  g.textAlign = 'left'; g.font = '600 13px Source, sans-serif';
  const base = V.h - 58;
  W.chatLines.forEach((l, i) => {
    l.t -= dt; const y = base - (W.chatLines.length - 1 - i) * 24;
    g.globalAlpha = clamp(l.t, 0, 1);
    const nm = l.name + ': ', w = g.measureText(nm + l.text).width;
    strip(g, 5, y-15, w+27, 21, l.color);
    g.fillStyle = l.color; g.fillText(nm, 18, y); g.fillStyle = '#f3efe2'; g.fillText(l.text, 18 + g.measureText(nm).width, y);
  });
  g.globalAlpha = 1; W.chatLines = W.chatLines.filter(l => l.t > 0);
}
// Health: the bar eases to the new value and the part just lost stays pale for a moment, so one hit reads as "that much".
function healthBar(g, x, y, w, h, me, dt) {
  const k = me.alive ? clamp(me.hp / CFG.HP, 0, 1) : 0;
  W.hpShown = k > W.hpShown || comfort.reduced ? k : W.hpShown + (k - W.hpShown) * (1 - Math.exp(-14 * dt));
  if (k < (W.lastHp ?? 1)) W.hpHold = .24;
  W.lastHp = k;
  W.hpHold = Math.max(0,W.hpHold-dt);
  W.hpLag = k >= W.hpLag || comfort.reduced ? k : Math.max(k, W.hpLag - (W.hpHold ? 0 : dt * .85));
  const low = k > 0 && k <= 0.34;
  g.fillStyle = '#2d2722'; g.fillRect(x, y, w, h);
  g.fillStyle = '#ffd9c9'; g.fillRect(x, y, w * W.hpLag, h);
  g.fillStyle = low ? '#ff7a2e' : '#b94143'; g.fillRect(x, y, w * W.hpShown, h);
  g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x, y, w * W.hpShown, h * 0.4);
  g.strokeStyle = '#f3dec980'; g.lineWidth = 1; g.strokeRect(x, y, w, h);
  g.font = '800 13px Source, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff6e6';
  g.fillText(me.alive ? Math.max(1, Math.ceil(me.hp)) : 0, x + w / 2, y + h / 2 + 4.5);
}
// How you died: every arrow that hit you this life, newest last (who, where, how much).
function drawDeathRecap(g, cx, top) {
  const hits = W.hitsTaken; if (!hits.length) return;
  g.save(); g.font = '600 13px Source, sans-serif'; g.textBaseline = 'alphabetic';
  hits.forEach((h, i) => {
    const p = playerById(h.by), name = p ? p.name : '?', what = h.head ? 'headshot' : 'body shot', dmg = '-' + h.dmg;
    const w = 250, x = cx - w / 2, y = top + i * 25;
    strip(g, x, y, w, 21, h.head ? '#ffd23f' : (p && p.color) || '#c59b5b');
    g.textAlign = 'left'; g.fillStyle = (p && p.color) || '#f3efe2'; g.fillText(name, x + 18, y + 15, 89);
    g.fillStyle = h.head ? '#ffd23f' : '#e7dcc6'; g.fillText(what, x + 112, y + 15);
    g.textAlign = 'right'; g.fillStyle = '#ff8f7d'; g.fillText(dmg, x + w - 14, y + 15);
  });
  g.restore();
}
function drawTouchUi(g) {
  const f = fireBtn(), d = dodgeBtn();
  g.lineWidth = 2;
  g.fillStyle = touch.fire ? '#8b6730de' : '#081522aa'; g.strokeStyle = 'rgba(255,255,255,.45)';
  g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#081522aa'; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#f3efe2'; g.font = '700 14px Source, sans-serif'; g.textAlign = 'center';
  g.fillText('FIRE', f.x, f.y + 5); g.font = '700 11px Source, sans-serif'; g.fillText('DODGE', d.x, d.y + 4);
  if (touch.move) {
    const m = touch.move; g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(m.sx, m.sy, 55, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(m.sx + clamp(m.x - m.sx, -55, 55), m.sy + clamp(m.y - m.sy, -55, 55), 22, 0, 7); g.fill();
  }
}

/* ---------- juice pass 2 layers ---------- */
// Draw tension (dark vignette tightening with the draw, a held-breath pulse) and danger at 1 HP (red pulse on the
// heartbeat + desaturated world, via desatLevel()). Drawn first, under the crosshair, and only at the edges: never over the aim point.
function drawMoodLayer(g, me, dt) {
  vignettes();
  W.beat = Math.max(0, (W.beat || 0) - dt * 2.2);
  const f = me.alive && me.drawing ? drawFrac(me.drawT, me.bow) : 0, fe = f * f * (3 - 2 * f);
  const hold = Math.min(1, (W.fullHold || 0) / 3);
  const dark = 0.5 * fe + 0.15 * hold + (f >= 1 ? 0.1 * W.beat : 0);
  if (dark > 0.01) { g.globalAlpha = Math.min(0.75, dark); g.drawImage(vigDark, 0, 0, V.w, V.h); }
  const low = me.alive && me.hp <= CFG.HP * 0.34 && !W.state.over;
  if (low) { g.globalAlpha = 0.16 + 0.32 * W.beat; g.drawImage(vigRed, 0, 0, V.w, V.h); }
  setDesat(low ? 1 : !me.alive && !W.state.over ? 0.5 : 0);  // dead (death cam): half colour
  easeDesat(dt);
  g.globalAlpha = 1;
}
// Coins: each of your kills throws 4 coins from the crosshair along an arc into the match purse chip (bottom left),
// which bumps when they land. Chip = kill coins so far (placement coins are added on the results screen).
function drawCoins(g, dt, x, y) {
  if (!W.matchCoins && !W.coinFly.length) return;
  W.coinBump = Math.max(0, (W.coinBump || 0) - dt * 4);
  const bs = 1 + 0.35 * W.coinBump * W.coinBump;
  g.save(); g.translate(x, y); g.scale(bs, bs);
  g.font = '800 15px Source, sans-serif'; g.textAlign = 'left';
  const label = '+' + W.matchCoins, w = g.measureText(label).width;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.roundRect ? g.roundRect(-14, -12, w + 36, 24, 12) : g.rect(-14, -12, w + 36, 24); g.fill();
  coin(g, 0, 0, 8); g.fillStyle = '#ffe7a0'; g.fillText(label, 14, 5);
  g.restore();
  const cx = V.w / 2, cy = V.h / 2;
  for (const c of W.coinFly) {
    c.t += dt; if (c.t < 0) continue;
    const k = Math.min(1, c.t / c.life), e = k * k * (3 - 2 * k);
    // quadratic bezier: crosshair -> popped-up control point -> chip
    const qx = cx + c.sx * 3, qy = cy + c.sy * 3 - 60;
    const px = (1 - e) * (1 - e) * (cx + c.sx * 0.3) + 2 * (1 - e) * e * qx + e * e * x;
    const py = (1 - e) * (1 - e) * (cy + 28) + 2 * (1 - e) * e * qy + e * e * y;
    const r = 9 * (k < 0.15 ? easeOutBack(k / 0.15) : 1 - 0.3 * k);
    g.save(); g.translate(px, py); g.scale(Math.abs(Math.cos(c.t * 14)) * 0.7 + 0.3, 1); coin(g, 0, 0, r); g.restore();
    if (k >= 1 && !c.done) { c.done = true; W.coinBump = 1; }
  }
  W.coinFly = W.coinFly.filter(c => !c.done);
}
function coin(g, x, y, r) {
  g.fillStyle = '#b07a12'; g.beginPath(); g.arc(x, y + 1.2, r, 0, 7); g.fill();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = '#fff3b0'; g.lineWidth = Math.max(1, r * 0.18); g.beginPath(); g.arc(x, y, r * 0.62, 0, 7); g.stroke();
}
// Getting hit: an arrow shaft jabs in from the screen edge on the side the hit came from, quivers, and fades.
function drawHurtArrows(g, dt) {
  if (!W.hurtArrows.length) return;
  const cx = V.w / 2, cy = V.h / 2;
  for (const h of W.hurtArrows) {
    h.t += dt; const k = h.t / h.life; if (k >= 1) continue;
    const r = h.rel - Math.PI / 2;                              // screen angle (same frame as the hurt arcs)
    const inK = Math.min(1, h.t / 0.06), len = Math.min(V.w, V.h) * 0.13;
    const quiv = comfort.reduced ? 0 : Math.sin(h.t * 70) * 0.05 * (1 - k);
    const ex = Math.abs(Math.cos(r)) > 1e-3 ? cx / Math.abs(Math.cos(r)) : 1e9, ey = Math.abs(Math.sin(r)) > 1e-3 ? cy / Math.abs(Math.sin(r)) : 1e9;
    const tipD = Math.min(ex, ey) - len * 0.7 * inK, ux = Math.cos(r + quiv), uy = Math.sin(r + quiv);   // tip 70% of a shaft inside the edge
    const tx = cx + Math.cos(r) * tipD, ty = cy + Math.sin(r) * tipD + (h.seed - 0.5) * 80;
    g.globalAlpha = .7 * (1-k); g.lineCap = 'round';
    g.strokeStyle = '#4a2e16'; g.lineWidth = 9; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + ux * len, ty + uy * len); g.stroke();
    g.strokeStyle = '#8b6236'; g.lineWidth = 5; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + ux * len, ty + uy * len); g.stroke();
    const fx0 = tx + ux * len * 0.8, fy0 = ty + uy * len * 0.8, nx = -uy, ny = ux;   // fletching
    g.fillStyle = '#d8503c'; g.beginPath(); g.moveTo(fx0, fy0); g.lineTo(fx0 + ux * 34 + nx * 12, fy0 + uy * 34 + ny * 12); g.lineTo(fx0 + ux * 40, fy0 + uy * 40); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(fx0, fy0); g.lineTo(fx0 + ux * 34 - nx * 12, fy0 + uy * 34 - ny * 12); g.lineTo(fx0 + ux * 40, fy0 + uy * 40); g.closePath(); g.fill();
    g.fillStyle = 'rgba(160,0,0,.55)'; g.beginPath(); g.arc(tx, ty, 10 * (1 - k * 0.5), 0, 7); g.fill();   // wound flash at the tip
  }
  g.globalAlpha = 1; g.lineCap = 'butt'; W.hurtArrows = W.hurtArrows.filter(h => h.t < h.life);
}
// Match end: VICTORY / DEFEAT / DRAW slams in over the slow-motion final kill, with confetti (win) or embers (loss).
function drawEnd(g, dt) {
  if (!(W.endT >= 0)) return;
  const t = W.endT, won = W.endWon, text = won === true ? 'VICTORY' : won === false ? 'DEFEAT' : 'MATCH OVER';
  const col = won === true ? '#ffd23f' : won === false ? '#ff6a4a' : '#f3efe2';
  if (!comfort.reduced && t < 1.2) spawnConfetti(won === true ? 6 : 2, won === true);
  for (const c of confetti) {
    c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt;
    if (!c.ember) { c.vx *= 0.99; c.x += Math.sin(c.t * 3 + c.w) * 20 * dt; }
    const a = Math.max(0, 1 - c.t / c.life); if (a <= 0) continue;
    g.globalAlpha = a; g.fillStyle = c.c;
    if (c.ember) { g.beginPath(); g.arc(c.x, c.y, c.w * (0.6 + 0.4 * Math.sin(c.t * 9)), 0, 7); g.fill(); }
    else { g.save(); g.translate(c.x, c.y); g.rotate(c.r); g.scale(1, Math.cos(c.t * 8)); g.fillRect(-c.w / 2, -c.w / 4, c.w, c.w / 2); g.restore(); }
  }
  for (let i = confetti.length - 1; i >= 0; i--) if (confetti[i].t >= confetti[i].life) confetti.splice(i, 1);
  g.globalAlpha = 1;
  g.save(); g.globalAlpha=Math.min(1,t/.14);
  ribbon(g,V.w/2,V.h*.44,V.w-20,text,{accent:col,size:V.w<520?32:49,
    scale:comfort.reduced ? 1 : .7+.3*easeOutBack(Math.min(1,t/.35))});
  g.restore(); g.globalAlpha = 1;
}
