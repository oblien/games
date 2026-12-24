// OWNER: feel (war client feel). Juice for war events: tiers (shake trauma + hit-stop + sound layers),
// kill call-outs (first blood, multi-kill, streaks, revenge, shutdown, match point, last seconds) and bot taunts.
// Everything here is client-only: it reads sim events and never changes the sim state.
import { CFG } from '../sim.js';
import { ME, TEAMS } from '../shared/constants.js';
import { sfx as asfx, tone } from '../shared/audio.js';
import { comfort, motionK } from '../fx/comfort.js';
import { W } from './ctx.js';

/* ---------- tiers (game-feel: scale juice to importance) ---------- */
// trauma 0..1 (shake = trauma^2, camera.js), stop = hit-stop seconds (sim runs at ~8% speed), fov = zoom punch (deg)
// Hits and kills while alive never freeze the game: they happen several times a minute and the freeze stalls your own
// movement. They read through the white body flash (fx.burst flash) / the HUD hurt flash instead.
const TIER = {
  hit:      { trauma: 0.18, stop: 0,    fov: 1.2 },
  head:     { trauma: 0.32, stop: 0,    fov: 2.2 },
  kill:     { trauma: 0.45, stop: 0,    fov: 4 },
  headKill: { trauma: 0.6,  stop: 0,    fov: 5.5 },
  hurt:     { trauma: 0.42, stop: 0,    fov: -2 },
  death:    { trauma: 0.8,  stop: 0.16, fov: -4 },
};
const FOV_OUT_MAX = 8;                                // deg: stacked zoom-outs (release + hurt + death) never go past this
/** FOV punch in degrees (already scaled by motionK): zoom-in (> 0) keeps the strongest, zoom-out (< 0) adds up, clamped. */
export function fovKick(v) {
  if (!(v < 0)) W.fovPunch = Math.max(W.fovPunch, v || 0);
  else W.fovPunch = Math.max(-FOV_OUT_MAX, W.fovPunch + v);
}
export function punch(name, k = 1) {
  const t = TIER[name]; if (!t) return;
  W.trauma = Math.min(1, W.trauma + t.trauma * k);   // camera.js scales the output by Settings > Comfort > Screen shake
  if (!comfort.reduced) W.hitStop = Math.max(W.hitStop, t.stop); // newest/longest wins; never stacks. Reduced motion: no freeze
  fovKick(t.fov * motionK());                       // a hit right after a kill no longer cancels the kill zoom
}
/** Slow-motion beat: `dur` real seconds at `scale` speed (local match: the local sim clock; co-op: visuals only).
 *  Longest/slowest wins; reduced motion skips it. */
export function slowmo(dur, scale) {
  if (comfort.reduced) return;
  if (W.slowT > 0) { W.slowK = Math.min(W.slowK, scale); W.slowT = Math.max(W.slowT, dur); W.slowDur = Math.max(W.slowDur, W.slowT); }
  else { W.slowK = scale; W.slowT = dur; W.slowDur = dur; }
}
/** Current client time scale (hit-stop beats slow-mo). */
export function timeScale() {
  if (W.hitStop > 0) return 0.08;
  if (W.slowT > 0) { // back to full speed over the last quarter, on a smoothstep (no "gear change" at either end)
    const k = Math.max(0, 1 - (W.slowT / (W.slowDur || 1)) * 4), e = k * k * (3 - 2 * k);
    return W.slowK + (1 - W.slowK) * e;
  }
  return 1;
}
/** Advance real-time juice timers (call once per frame with the real dt). */
export function tickClock(dt) { if (W.slowT > 0) W.slowT = Math.max(0, W.slowT - dt); }

/* ---------- heartbeat (tension at full draw, danger at 1 HP): two soft low thumps ---------- */
let beatAt = 0;
export function heartbeat(dt, rate, vol) {
  if (!(rate > 0)) { beatAt = 0; return; }
  beatAt -= dt;
  if (beatAt > 0) return;
  beatAt = 60 / rate;
  tone('sine', 62, 40, 0.11, vol); setTimeout(() => tone('sine', 55, 36, 0.12, vol * 0.7), 150);
  W.beat = 1;                                         // the HUD vignette pulses on the beat
}

/* ---------- sound layers (src/shared/audio.js kit; synthesized, randomised per play) ---------- */
export const sfx = {
  myHit(head, power = 1) {                          // your arrow landed: flesh punch + spirit "shing" (+ headshot bell) + soft tick
    asfx.impact({ kind: head ? 'head' : 'body', power, dist: 0 }); asfx.hitmark(head);
  },
  myKill(streak, head, power = 1) { asfx.impact({ kind: 'kill', power, dist: 0, streak, head }); asfx.hitmark(head); },
  hurt() { asfx.hurt(); },
  death() { asfx.death(); },
  callout() { asfx.ui('callout'); },
  warn() { asfx.ui('warn'); },
};

/* ---------- call-outs ---------- */
// big = centre banner with a pop (only for things YOU did); small = announcer line (W.floaters).
export function bigCallout(text, color = '#ffd23f', sub = '', tier = 1) { W.callouts.push({ text, sub, color, t: 0, life: 1.6 + 0.3 * tier, tier }); if (W.callouts.length > 2) W.callouts.shift(); sfx.callout(); }
export function announce(text, color = '#f3efe2') { W.floaters.push({ text, color, t: 2.2 }); if (W.floaters.length > 4) W.floaters.shift(); }
const STREAK_NAME = { 3: 'ON A ROLL', 4: 'RAMPAGE', 5: 'UNSTOPPABLE', 7: 'GODLIKE', 9: 'LEGENDARY' };
const MULTI_NAME = { 2: 'DOUBLE KILL', 3: 'TRIPLE KILL', 4: 'QUAD KILL', 5: 'PENTA KILL' };

/** Kill event -> call-outs + taunts. s = sim state after the step. */
export function onKill(s, e) {
  const k = s.players.find(p => p.id === e.by), v = s.players.find(p => p.id === e.id);
  if (!k || !v || k === v) return false;
  let banner = false;
  if (e.by === ME) {
    const now = s.t, multi = now - W.lastKillAt < 4 ? W.multi + 1 : 1; W.multi = multi; W.lastKillAt = now;
    let big = null, sub = '', color = '#ffd23f';
    if (multi >= 2) { big = MULTI_NAME[Math.min(5, multi)]; color = multi >= 3 ? '#ff8a3a' : '#ffd23f'; }
    else if (e.first) { big = 'FIRST BLOOD'; color = '#ff4a4a'; }
    else if (e.revenge) { big = 'REVENGE'; color = '#ff6a3a'; }
    else if (e.ended >= 3) { big = 'SHUTDOWN'; color = '#9fd8ff'; }
    else if (STREAK_NAME[e.streak]) { big = STREAK_NAME[e.streak]; color = e.streak >= 5 ? '#ff8a3a' : '#ffd23f'; }
    if (e.ended >= 3) sub = `ended ${v.name}'s ${e.ended} kill streak`;
    else if (STREAK_NAME[e.streak] && big !== STREAK_NAME[e.streak]) sub = `${e.streak} kill streak`;
    if (big) { bigCallout(big, color, sub, multi >= 3 || e.streak >= 5 ? 2 : 1); banner = true; }
    if (e.ended >= 3 || e.revenge) taunt(v, e.revenge ? 'avenged' : 'shutdown');
  } else {
    if (e.first) announce(`${k.name} drew first blood`, k.color);
    if (STREAK_NAME[e.streak] && e.streak >= 3) announce(`${k.name} is on a ${e.streak} kill streak`, k.color);
    if (e.ended >= 3) announce(e.id === ME ? `${k.name} ended your ${e.ended} kill streak` : `${k.name} ended ${v.name}'s streak`, k.color);
    if (e.id === ME) taunt(k, e.revenge ? 'revenge' : 'killedYou');
  }
  // match point: someone (FFA) or a team (team mode) needs one more kill
  if (s && s.mode === 'team') {
    const me = s.players.find(p => p.id === ME), t = e.team != null ? e.team : k.team, tk = s.teamKills ? s.teamKills[t] : 0;
    if (t != null && CFG.TEAM_KILLS_TO_WIN - tk === 1 && !W.matchPoint['team' + t]) {
      W.matchPoint['team' + t] = 1;
      const tn = TEAMS[t] ? TEAMS[t].name : 'A team', mine = me && me.team === t;
      if (mine) { bigCallout('MATCH POINT', '#ffd23f', `${tn} needs 1 more kill`); banner = true; }
      else { announce(`${tn} needs 1 more kill!`, '#ff9f8a'); sfx.warn(); }
    }
    return banner;
  }
  const need = (s.killLimit ?? CFG.KILLS_TO_WIN) - k.kills;
  if (need === 1 && !W.matchPoint[k.id]) {
    W.matchPoint[k.id] = 1;
    if (k.id === ME) { bigCallout('MATCH POINT', '#ffd23f', 'one more kill wins it'); banner = true; }
    else { announce(`${k.name} needs 1 more kill!`, '#ff9f8a'); sfx.warn(); }
  }
  return banner;
}
/** Once per frame: last-seconds warnings. */
export function tickTension(s) {
  const rem = (s.timeLimit ?? CFG.MATCH_T) - s.t;
  for (const mark of [60, 30, 10]) if (rem <= mark && !W.timeMarks[mark]) {
    W.timeMarks[mark] = 1; if (s.t > 2) { announce(mark === 60 ? '1 minute left' : `${mark} seconds left`, '#ffe7a0'); sfx.warn(); }
  }
}

/* ---------- bot taunts (short, in-character; shown as chat lines on the war HUD) ---------- */
const LINES = {
  hunter:  { killedYou: ['Clean shot.', 'Try a full draw next time.', 'Got you.'], revenge: ['That one was owed.', 'We’re even.'], shutdown: ['Fair hit.', 'Hm. Good shot.'], avenged: ['Fine, you got me back.', 'Even again.'] },
  brawler: { killedYou: ['Too close for comfort?', 'Up close and personal!', 'Ha! Again!'], revenge: ['Payback!', 'Told you I’d come back.'], shutdown: ['Argh! Lucky!', 'I was just warming up.'], avenged: ['Rematch. Now.', 'Ugh, fine.'] },
  sniper:  { killedYou: ['From over here.', 'Should’ve kept moving.', 'Patience pays.'], revenge: ['I had you marked.', 'Remembered you.'], shutdown: ['Annoying.', 'You found my spot.'], avenged: ['Noted.', 'Won’t happen twice.'] },
  dancer:  { killedYou: ['Too slow!', 'Missed me, didn’t miss you.', 'Catch me if you can!'], revenge: ['Dance with me again?', 'Gotcha back!'], shutdown: ['Oof, nice footwork.', 'Okay, okay.'], avenged: ['You’re learning!', 'Hey, not bad.'] },
};
let lastTauntAt = -99;
export function taunt(p, kind) {
  if (!p || !p.bot || !W.state) return;
  if (W.difficulty === 'adaptive') {
    const me = W.state.players.find(q => q.id === ME);
    if (W.state.killLimit || !me || me.kills < 3 || me.kills <= me.deaths) return;
  }
  const t = W.state.t; if (t - lastTauntAt < 5) return; lastTauntAt = t;
  const set = (LINES[p.style] || LINES.hunter)[kind]; if (!set) return;
  const text = set[Math.floor(Math.random() * set.length)];
  W.chatLines.push({ name: p.name, color: p.color, text, t: 5 }); if (W.chatLines.length > 3) W.chatLines.shift();
}
export function resetFeel() {
  W.trauma = 0; W.hitStop = 0; W.fovPunch = 0; W.callouts = []; W.dmgPops = []; W.targets = new Map(); W.hpHold = 0; W.lastHp = 1; W.hurtDirs = []; W.chatLines = [];
  W.lastKillAt = -99; W.multi = 0; W.matchPoint = {}; W.timeMarks = {}; W.hitPop = 0; lastTauntAt = -99;
  W.slowT = 0; W.slowK = 1; W.slowDur = 0; W.recoil = 0; W.recoilV = 0; W.joltY = 0; W.joltYV = 0; W.joltZ = 0; W.joltZV = 0;
  W.fullHold = 0; W.vibT = 0; W.killMark = 0; W.coinFly = []; W.matchCoins = 0; W.coinBump = 0; W.hurtArrows = []; W.endT = -1; W.endWon = null;
  W.beat = 0; W.headPop = 0; beatAt = 0; W.fovV = 0; W.fovShown = 0; W.fovRoll = 0; W.drawF = 0;
  W.hpShown = W.hpLag = 1; W.hitsTaken = []; W.deathDist = 0;
}
