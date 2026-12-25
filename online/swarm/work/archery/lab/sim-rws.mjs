/* ==========================================================================
   SIMULATION — pure game logic, no DOM, no network.
   Same shape as Mindblown multiplayer rules.js: init / step / view / done,
   20 ticks per second, one input object per player per tick.
   World: x,y on the ground (metres), z is height.
   ========================================================================== */
// SIM-START
// ARENA-LAYOUT-START  (owner: town role; pure data, metres, sim coords x,y ground / z up)
const ARENA = { W: 64, H: 44 };
// ht = wall height in metres: tall walls are full cover, low ones you shoot over
const WALLS = [
  // tall: full cover
  { x: 30, y: 19.5, w: 4, h: 5, ht: 4 },
  { x: 14, y: 9, w: 2.5, h: 2.5, ht: 3.4 }, { x: 47.5, y: 9, w: 2.5, h: 2.5, ht: 3.4 },
  { x: 14, y: 32.5, w: 2.5, h: 2.5, ht: 3.4 }, { x: 47.5, y: 32.5, w: 2.5, h: 2.5, ht: 3.4 },
  { x: 22, y: 5, w: 0.9, h: 7, ht: 3 }, { x: 41.1, y: 32, w: 0.9, h: 7, ht: 3 },
  { x: 6, y: 19, w: 2, h: 6, ht: 3.4 }, { x: 56, y: 19, w: 2, h: 6, ht: 3.4 },
  // medium: hides you when you crouch-walk past, arrows can still lob over
  { x: 24, y: 18, w: 0.8, h: 8, ht: 2.1 }, { x: 39.2, y: 18, w: 0.8, h: 8, ht: 2.1 },
  { x: 30, y: 7, w: 4, h: 0.8, ht: 2.1 }, { x: 30, y: 36.2, w: 4, h: 0.8, ht: 2.1 },
  // low: shoot over them
  { x: 20, y: 13, w: 5, h: 0.8, ht: 1.1 }, { x: 39, y: 30.2, w: 5, h: 0.8, ht: 1.1 },
  { x: 39, y: 13, w: 5, h: 0.8, ht: 1.1 }, { x: 20, y: 30.2, w: 5, h: 0.8, ht: 1.1 },
  { x: 11, y: 21, w: 0.8, h: 2.2, ht: 1.1 }, { x: 52.2, y: 21, w: 0.8, h: 2.2, ht: 1.1 },
  { x: 27, y: 2.5, w: 10, h: 0.8, ht: 1.1 }, { x: 27, y: 40.7, w: 10, h: 0.8, ht: 1.1 },
  { x: 5, y: 5, w: 4, h: 0.8, ht: 1.1 }, { x: 55, y: 38.2, w: 4, h: 0.8, ht: 1.1 },
];
const SPAWNS = [[3, 3], [61, 3], [3, 41], [61, 41], [32, 1.4], [32, 42.6], [2, 13], [62, 31], [18, 22], [46, 22]];
// ARENA-LAYOUT-END
const CFG = {
  W: ARENA.W, H: ARENA.H, TICK: 1 / 20, SUB: 12, MOVE_SUB: 3,
  G: 0, BODY_H: 1.8, HEAD_Z: 1.45, BODY_R: 0.42, EYE: 1.6,
  SPEED: 6.6, DRAW_SPEED: 4.2, HP: 100, ULT_MAX: 2, ULT_SPEED: 300,
  // Combat pace (play-test 2026-12-20: "you die fast, can't tell how, spray and pray wins"). A full draw takes 0.18 s and
  // a bare tap does TAP_DMG of the bow's damage, rising in a line to all of it at full draw. Default bow at full draw:
  // body 34, head 70 of 100, so a kill is 3 body hits or head + body. Only an ultimate can defeat a full-health player in one shot.
  SHOT_RECOVERY: 0.45, DRAW_MIN: 0, DRAW_FULL: 0.18, V_MIN: 68, V_MAX: 120, TAP_DMG: 0.45, DMG: 34, HEAD_DMG: 70,
  DODGE_T: 0.18, DODGE_V: 15, DODGE_CD: 1.2,
  RESPAWN: 3, SPAWN_SAFE: 2, MATCH_T: 300, KILLS_TO_WIN: 10,
  INTRO_T: 90, INTRO_KILLS: 4,
  ARROW_Z0: 1.5, STRAIGHT_DISTANCE: 5, ARROW_LIFE: 6, STUCK_MAX: 120, PIN_MAX: 6,
  WIND_ENABLED: false, WIND_EVERY: 40, WIND_MIN: 0.5, WIND_MAX: 3.5,
  // Respawn lands you near the fight, not in the farthest corner: nearest enemy ideally SPAWN_IDEAL m away,
  // never closer than SPAWN_MIN (fun pass 2026-12-09: farthest-spawn meant ~6 s walking before any action).
  SPAWN_IDEAL: 18, SPAWN_MIN: 10,
  // Bot targeting bias in metres: toward their last killer (revenge), and optionally toward a runaway leader.
  // LEADER_PULL is off: 7-12 m measured no comeback gain in bot batches and would mostly gang up on a strong human.
  LEADER_GAP: 2, LEADER_PULL: 0, REVENGE_PULL: 4,
  // Team mode (co-op, 2026-12-09): first team to TEAM_KILLS_TO_WIN or most team kills at MATCH_T. TEAM_NEAR = respawn
  // pull toward the nearest living teammate (score points per metre).
  TEAM_KILLS_TO_WIN: 20, TEAM_NEAR: 0.25,
  // Co-op balance (play-test pass 2026-12-09). First-to-20 turns a small skill gap into a near-certain result
  // (bot proxies: humans a bit below 'normal' lost 96 % against a 'normal' bot team), so in team mode:
  // FOE_*: bots on a team with no humans, facing a team with humans, aim/react/dodge this much worse (x multipliers).
  // ALLY_COOL: bots sharing a team with humans shoot a bit less often, so the humans get the kills, not the bot.
  // TEAM_BAND: per kill of lead (clamped to TEAM_BAND_MAX kills) a team's bots get this much more aim error
  // (trailing team: less), so matches stay close without touching human aim. FFA is unchanged.
  FOE_ERR: 1.45, FOE_REACT: 1.25, FOE_DODGE: 0.7, ALLY_COOL: 1.4, TEAM_BAND: 0.08, TEAM_BAND_MAX: 6,
};
const BOT_SKILL = {
  adaptive: { err: 0.22, wind: 0, lead: 0, dodge: 0.05, react: 2.2, range: 15, side: 0.38, hold: 0.42 },
  easy:   { err: 0.14, wind: 0.2, lead: 0.2, dodge: 0.15, react: 1.2,  range: 15 },
  normal: { err: 0.065, wind: 0.6, lead: 0.6, dodge: 0.35, react: 0.7,  range: 13 },
  hard:   { err: 0.025, wind: 0.9, lead: 0.9, dodge: 0.6, react: 0.3,  range: 12 },
};
// The next step requires both time and performance. A run of deaths brings
// pressure back down. Each player in a shared arena has their own clock.
const PRESSURE = [
  BOT_SKILL.adaptive,
  { err: 0.18, wind: 0.1, lead: 0.1, dodge: 0.08, react: 1.7, range: 15, side: 0.52, hold: 0.32 },
  BOT_SKILL.easy,
  { err: 0.10, wind: 0.4, lead: 0.4, dodge: 0.25, react: 0.95, range: 14 },
  BOT_SKILL.normal,
  BOT_SKILL.hard,
];
function pressure(s, p) {
  const age = (s.tick - (p.joinedTick || 0)) * CFG.TICK;
  const lead = p.kills - p.deaths;
  if (age < 30 || p.kills < 2 || lead < 0) return 0;
  if (age < 50 || p.kills < 3 || lead < 1) return 1;
  if (age < 70 || p.kills < 5 || lead < 3) return 2;
  if (age < 90 || p.kills < 7 || lead < 4) return 3;
  return p.kills >= 8 && lead >= 6 ? 5 : 4;
}
// Bot personalities: multipliers on top of the difficulty.
// range: preferred distance offset (m); cool: time between shots; dodge: dodge chance; err: aim error; strafe: side-step.
const BOT_STYLE = {
  hunter:  { range: 0,  cool: 1,    dodge: 1,   err: 1,    strafe: 1,   taunt: 'hunter' },
  brawler: { range: -4, cool: 0.75, dodge: 0.8, err: 1.25, strafe: 1.2, taunt: 'brawler' },
  sniper:  { range: 6,  cool: 1.35, dodge: 0.7, err: 0.75, strafe: 0.6, taunt: 'sniper' },
  dancer:  { range: 1,  cool: 1.1,  dodge: 1.6, err: 1.1,  strafe: 1.5, taunt: 'dancer' },
};
const BOT_STYLES = Object.keys(BOT_STYLE);
// Keep the fixed presets' personality shuffle unchanged.
BOT_STYLE.flanker = { range: -1, cool: 1.05, dodge: 1.1, err: 1.1, strafe: 1.18, taunt: 'hunter' };
BOT_STYLE.warden = { range: 2, cool: 1.15, dodge: 0.7, err: 1, strafe: 0.7, taunt: 'hunter' };
const RIVALS = { Rook: 'brawler', Wren: 'sniper', Hawk: 'dancer', Fox: 'flanker', Moss: 'warden' };
function botBow(name, seed) {
  if (name === 'Rook') return 'heavy';
  if (name === 'Wren') return (seed >>> 0) % 5 === 0 ? 'storm' : 'long';
  if (name === 'Hawk') return 'recurve';
  return name === 'Moss' ? 'wild' : 'hunting';
}
const NO_INPUT = { mx: 0, my: 0, ax: 0, ay: 0, ap: 0, draw: false, dodge: false };

function rand(s) { // mulberry32, seed lives in state -> deterministic
  s.seed = (s.seed + 0x6D2B79F5) | 0; let t = s.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
// Per-player bow. Defaults come from CFG at init time (so the menu Tuning sliders still apply).
// Bows are trade-offs: init players[i].bow may override any numeric field below.
const BOW_KEYS = ["drawMin", "drawFull", "vMin", "vMax", "damage", "headDamage", "moveSpeedDrawing"];
function defaultBow() {
  return { id: "default", drawMin: CFG.DRAW_MIN, drawFull: CFG.DRAW_FULL, vMin: CFG.V_MIN, vMax: CFG.V_MAX,
    damage: CFG.DMG, headDamage: CFG.HEAD_DMG, moveSpeedDrawing: CFG.DRAW_SPEED };
}
function resolveBow(o) {
  const b = defaultBow(); if (!o) return b;
  if (typeof o.id === "string") b.id = o.id;
  for (const k of BOW_KEYS) if (typeof o[k] === "number" && isFinite(o[k])) b[k] = o[k];
  b.drawMin = Math.max(0, b.drawMin); if (b.drawFull <= b.drawMin) b.drawFull = b.drawMin + 0.01;
  return b;
}
function drawFrac(t, bow) { const lo = bow ? bow.drawMin : CFG.DRAW_MIN, hi = bow ? bow.drawFull : CFG.DRAW_FULL; return clamp((t - lo) / (hi - lo), 0, 1); }
// Every release uses the ultimate's straight flight. The old speed curves
// now control knockback only, so faster arrows don't launch players.
function arrowSpeed() { return CFG.ULT_SPEED; }
function impactSpeed(f, bow) {
  const lo = bow ? bow.vMin : CFG.V_MIN, hi = bow ? bow.vMax : CFG.V_MAX;
  const t = clamp(f, 0, 1);
  return lo + (hi - lo) * t * (1.55 - 0.55 * t);
}
function arrowGravity() { return CFG.G; }
// Arcade flight: keep the launch tangent for five horizontal game metres.
// Drop then starts with zero extra vertical speed, so there is no kink.
function dropStart(horizontal) { return CFG.STRAIGHT_DISTANCE / Math.max(0.001, horizontal); }
function dropAt(gravity, start, t) {
  const fall = Math.max(0, t - start);
  return 0.5 * gravity * fall * fall;
}
// Time under gravity during a step ending at age, even if it crosses 5 m.
function fallingTime(a, age, step) { return clamp(age - a.dropStart, 0, step); }
// Reconstruct a point on the tail from the current position and velocity.
function backHeight(a, height, vertical, back) {
  const fall = fallingTime(a, a.age, back);
  return height - vertical * back - a.gravity * fall * (back - 0.5 * fall);
}
function solvePitch(v, d, dz, ultimate = false) {
  if (!CFG.G || ultimate || d <= CFG.STRAIGHT_DISTANCE) return Math.atan2(dz, d);
  // Only the remaining flight time contributes to the quadratic drop.
  const g = arrowGravity(v) * ((d - CFG.STRAIGHT_DISTANCE) / d) ** 2;
  const v2 = v * v, disc = v2 * v2 - g * (g * d * d + 2 * dz * v2);
  if (disc < 0) return Math.PI / 4;
  return Math.atan2(g * d * d + 2 * dz * v2, d * (v2 + Math.sqrt(disc)));
}
// First point inside the same upright hit volume used by the aim guide.
// Clip vertically as well, so a steep shot can enter through the top.
function bodyEntry(ox, oy, oz, dx, dy, dz, p) {
  const rx = p.x - ox, ry = p.y - oy, len2 = dx*dx + dy*dy;
  const r = CFG.BODY_R + 0.08;
  let lo = 0, hi = 1;
  if (len2 > 1e-12) {
    const cross = rx*dy - ry*dx, disc = r*r*len2 - cross*cross;
    if (disc < 0) return Infinity;
    const dot = rx*dx + ry*dy, root = Math.sqrt(disc);
    lo = Math.max(lo, (dot - root) / len2);
    hi = Math.min(hi, (dot + root) / len2);
  } else if (rx*rx + ry*ry > r*r) return Infinity;
  if (Math.abs(dz) > 1e-9) {
    const feet = -oz / dz, head = (CFG.BODY_H - oz) / dz;
    lo = Math.max(lo, Math.min(feet, head));
    hi = Math.min(hi, Math.max(feet, head));
  } else if (oz < 0 || oz > CFG.BODY_H) return Infinity;
  return lo <= hi ? lo : Infinity;
}
function segHitsRect(ax, ay, bx, by, w) { // slab test
  let t0 = 0, t1 = 1; const dx = bx - ax, dy = by - ay;
  for (const [p, q] of [[-dx, ax - w.x], [dx, w.x + w.w - ax], [-dy, ay - w.y], [dy, w.y + w.h - ay]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return true;
}
function blockedTall(ax, ay, bx, by) { for (const w of WALLS) if (w.ht >= 1.9 && segHitsRect(ax, ay, bx, by, w)) return true; return false; }

// Team mode: enemies are the other team; FFA: everyone but you.
function isEnemy(s, a, b) { return a !== b && (s.mode !== 'team' || a.team !== b.team); }
function init(cfg) {
  const team = cfg.mode === 'team';
  const s = { t: 0, tick: 0, seed: (cfg.seed | 0) || 12345, wind: { x: 0, y: 0 }, windT: 0, mode: team ? 'team' : 'ffa',
    players: [], arrows: [], stuck: [], events: [], feed: [], firstBlood: false, over: false, winner: null, nextId: 1 };
  if (team) { s.teams = 2; s.teamKills = [0, 0]; s.winnerTeam = null; }
  if (!team && (cfg.adaptive || cfg.players.some(pc => pc.bot === 'adaptive'))) {
    s.adaptive = true;
    if (cfg.intro) { s.timeLimit = CFG.INTRO_T; s.killLimit = CFG.INTRO_KILLS; }
  }
  for (let i = 0; i < cfg.players.length; i++) {
    const pc = cfg.players[i];
    s.players.push({ id: pc.id, name: pc.name, color: pc.color, bot: pc.bot || null, bow: resolveBow(pc.bow), look: pc.look || null,
      team: team ? (pc.team === 0 || pc.team === 1 ? pc.team : i % 2) : null,
      x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, aimX: 1, aimY: 0, aimP: 0, hp: CFG.HP, alive: false,
      ult: 0, armed: false, respawnT: 0, invulnT: 0, drawing: false, drawT: 0, dodgeT: 0, dodgeCd: 0, dx: 0, dy: 0,
      kills: 0, deaths: 0, pins: [], streak: 0, best: 0, lastKiller: null,
      brain: { cool: 0.8 + rand(s), strafe: 1, strafeT: 0, targetId: null, retarget: 0, goal: 0, err: 0, errP: 0, seen: {} } });
  }
  // Each bot gets a personality (shuffled so a match has a mix); pc.style may force one.
  const order = BOT_STYLES.slice(); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  let bi = 0;
  for (let i = 0; i < s.players.length; i++) {
    const p = s.players[i], pc = cfg.players[i]; if (!p.bot) continue;
    const rival = p.bot === 'adaptive' && RIVALS[p.name];
    p.style = BOT_STYLE[pc.style] ? pc.style : rival || order[bi++ % order.length];
  }
  for (const p of s.players) respawn(s, p);
  if (s.adaptive) for (const p of s.players) if (!p.bot) faceOpponent(s, p);
  if (CFG.WIND_ENABLED) newWind(s);
  return s;
}

// Start looking down a clear lane. Never turn the player's camera mid-life.
function faceOpponent(s, p) {
  let nearest = Infinity;
  for (const q of s.players) {
    if (!q.alive || !isEnemy(s, p, q)) continue;
    const x = q.x - p.x, y = q.y - p.y, d = Math.hypot(x, y);
    if (!d || d >= nearest || blockedTall(p.x, p.y, q.x, q.y)) continue;
    nearest = d;
    p.aimX = x / d; p.aimY = y / d;
    if (!s.tick && q.opensDuel) break;
  }
}

function respawn(s, p) {
  let best = SPAWNS[0], bd = -Infinity;
  for (const sp of SPAWNS) {
    let md = 1e9;
    let mt = 1e9; // nearest living teammate (team mode only)
    for (const o of s.players) {
      if (o === p || !o.alive) continue;
      const d = Math.hypot(o.x - sp[0], o.y - sp[1]);
      if (isEnemy(s, p, o)) md = Math.min(md, d); else mt = Math.min(mt, d);
    }
    // Score: closest to SPAWN_IDEAL wins; too close is heavily penalised; nobody alive -> any spawn.
    // Team mode: also pulled toward living teammates.
    let sc = md > 1e8 ? rand(s) : -Math.abs(md - CFG.SPAWN_IDEAL) - (md < CFG.SPAWN_MIN ? 100 : 0) + rand(s) * 3;
    // (an occupied spawn is avoided: two teammates on one spot fill each other's screen)
    if (s.mode === 'team' && mt < 1e8) sc -= Math.max(0, mt - 6) * CFG.TEAM_NEAR + (mt < 3 ? 50 : 0);
    if (sc > bd) { bd = sc; best = sp; }
  }
  // Only in the solo introduction, open with a visible duel. The centre
  // spawns have a wall across the horizontal lane, so use their north lane.
  if (s.killLimit && !s.tick && p === s.players[1] && p.bot && p.name === 'Rook' && !s.players[0].bot) {
    const q = s.players[0], x = q.x + (q.x < CFG.W / 2 ? 12 : -12);
    best = blockedTall(q.x, q.y, x, q.y) ? [q.x, q.y - 12] : [x, q.y];
    p.opensDuel = true;
  }
  p.x = p.px = best[0]; p.y = p.py = best[1]; p.vx = p.vy = 0; p.hp = CFG.HP; p.alive = true;
  p.nextShotTick = 0;
  delete p.pull;
  p.invulnT = CFG.SPAWN_SAFE; p.drawing = false; p.drawT = 0; p.dodgeT = 0; p.dodgeCd = 0; p.pins = []; p.aimP = 0;
  const ax = CFG.W / 2 - p.x, ay = CFG.H / 2 - p.y, l = Math.hypot(ax, ay) || 1; p.aimX = ax / l; p.aimY = ay / l;
  if (s.adaptive && !p.bot && s.tick) faceOpponent(s, p);
  s.events.push({ type: 'spawn', id: p.id, x: p.x, y: p.y });
}

function newWind(s) {
  const a = rand(s) * Math.PI * 2, m = CFG.WIND_MIN + rand(s) * (CFG.WIND_MAX - CFG.WIND_MIN);
  s.wind.x = Math.cos(a) * m; s.wind.y = Math.sin(a) * m; s.windT = CFG.WIND_EVERY;
  s.events.push({ type: 'wind' });
}

function step(s, inputs) {
  const dt = CFG.TICK; s.events.length = 0;
  if (s.over) return s;
  s.t += dt; s.tick++;
  if (CFG.WIND_ENABLED) { s.windT -= dt; if (s.windT <= 0) newWind(s); }
  for (const a of s.arrows) { a.px = a.x; a.py = a.y; a.pz = a.z; }
  // Team mode: the update order rotates every tick. A fixed order gave later players fresher target positions
  // (bot batches: the later team won 74 % of matches). FFA keeps the fixed order (its numbers must not move).
  const n = s.players.length, off = s.mode === 'team' ? s.tick % n : 0;
  if (s.adaptive) {
    // Bot-vs-bot pacing stays within reach of the least experienced player.
    s.pace = 2;
    for (const p of s.players) if (!p.bot) {
      p.pressure = pressure(s, p);
      // In a race to ten, a slight lead should not make bots race through
      // one another while the player is still learning to line up shots.
      const pace = s.killLimit ? p.pressure : Math.max(0, p.pressure - 1);
      s.pace = Math.min(s.pace, pace);
    }
  }
  if (s.mode === 'team') { // humans per team (seats can swap human <-> bot mid-match)
    const h = s.humans || (s.humans = [0, 0]); h[0] = h[1] = 0;
    for (const p of s.players) if (!p.bot) h[p.team]++;
  }
  for (let i = 0; i < n; i++) {
    const p = s.players[(i + off) % n];
    p.px = p.x; p.py = p.y;
    if (!p.alive) { p.respawnT -= dt; if (p.respawnT <= 0) respawn(s, p); continue; }
    const inp = p.bot ? botInput(s, p) : (inputs && inputs[p.id]) || NO_INPUT;
    movePlayer(s, p, inp, dt);
  }
  for (const p of s.players) { (p.hist ||= []).push([p.x, p.y]); if (p.hist.length > 12) p.hist.shift(); }
  stepArrows(s, dt);
  for (const f of s.feed) f.age += dt;
  s.feed = s.feed.filter(f => f.age < 5);
  if (s.tick % 200 === 0) for (const p of s.players) p.brain.seen = {};
  if (!s.over && (s.timeLimit ? s.tick * dt >= s.timeLimit : s.t >= CFG.MATCH_T)) endMatch(s);
  return s;
}

function movePlayer(s, p, inp, dt) {
  p.invulnT = Math.max(0, p.invulnT - dt); p.dodgeCd = Math.max(0, p.dodgeCd - dt);
  const al = Math.hypot(inp.ax || 0, inp.ay || 0);
  if (al > 1e-3) { p.aimX = inp.ax / al; p.aimY = inp.ay / al; }
  if (typeof inp.ap === 'number' && isFinite(inp.ap)) p.aimP = clamp(inp.ap, -1.3, 1.3);
  let mx = inp.mx || 0, my = inp.my || 0; const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  if (inp.dodge && p.dodgeCd <= 0 && p.dodgeT <= 0) {
    let dx = mx, dy = my, l = Math.hypot(dx, dy);
    if (l < 0.2) { dx = -p.aimX; dy = -p.aimY; l = 1; }
    p.dx = dx / l; p.dy = dy / l; p.dodgeT = CFG.DODGE_T; p.dodgeCd = CFG.DODGE_CD; p.drawing = false; p.drawT = 0;
    s.events.push({ type: 'dodge', id: p.id, x: p.x, y: p.y });
  }
  // A press and release can both occur between two simulation samples.
  // A repeated packet must never replay the same tap.
  const tap = inp.tap && inp.tap !== p.lastTap;
  if (inp.tap) p.lastTap = inp.tap;
  let vx, vy;
  if (p.dodgeT > 0) { p.dodgeT -= dt; vx = p.dx * CFG.DODGE_V; vy = p.dy * CFG.DODGE_V; }
  else {
    if (inp.ultimate && p.ult === CFG.ULT_MAX && !p.armed) {
      p.armed = true;
      s.events.push({ type: 'arm', id: p.id });
    }
    // Consume taps during recovery without queueing them. A held button
    // can begin a new draw when the bow is ready. Movement stays live.
    const ready = !(s.tick < p.nextShotTick);
    if (ready && inp.draw) { if (p.drawing) p.drawT = Math.round((p.drawT + dt) * 1000) / 1000; else { p.drawing = true; p.drawT = 0; } }
    else if (ready && (p.drawing || tap)) {
      p.drawT = p.drawing ? p.drawT + dt : 0;
      p.drawing = false;
      if (p.drawT >= p.bow.drawMin) fire(s, p);
      p.drawT = 0;
    }
    const sp = p.drawing ? p.bow.moveSpeedDrawing : CFG.SPEED; vx = mx * sp; vy = my * sp;
  }
  // The pull adds a short impulse, never takes control. A dodge or cover breaks it.
  if (p.pull) {
    const well = p.pull, dx = well.x - p.x, dy = well.y - p.y, d = Math.hypot(dx, dy);
    if (p.dodgeT > 0 || p.invulnT > 0 || d < 0.1 || !visibleFrom(well, p)) {
      p.pull = null;
    } else {
      const speed = Math.min(d / dt, well.speed);
      vx += dx / d * speed; vy += dy / d * speed;
      if (--well.ticks <= 0) p.pull = null;
    }
  }
  p.vx = vx; p.vy = vy;
  const n = CFG.MOVE_SUB;
  for (let i = 0; i < n; i++) { p.x += vx * dt / n; p.y += vy * dt / n; collideBody(p); }
}

function fire(s, p) {
  p.nextShotTick = s.tick + Math.ceil(CFG.SHOT_RECOVERY / CFG.TICK);
  const ultimate = p.armed && p.ult === CFG.ULT_MAX;
  const f = drawFrac(p.drawT, p.bow), v = arrowSpeed(f, p.bow, ultimate), cp = Math.cos(p.aimP), pow = CFG.TAP_DMG + (1 - CFG.TAP_DMG) * f;
  const a = { id: s.nextId++, owner: p.id, x: p.x + p.aimX * 0.4, y: p.y + p.aimY * 0.4, z: CFG.ARROW_Z0,
    vx: p.aimX * cp * v, vy: p.aimY * cp * v, vz: Math.sin(p.aimP) * v, gravity: arrowGravity(v, ultimate), dropStart: dropStart(v * cp), age: 0, dmg: Math.round(p.bow.damage * pow), hdmg: Math.round(p.bow.headDamage * pow) };
  // Consume only on an actual release. Keep normal ballistics and double rounded damage.
  a.pushScale = impactSpeed(f, p.bow) / v;
  if (ultimate) {
    a.ultimate = true; a.dmg *= 2; a.hdmg *= 2;
    // Snapshot at release, even if the owner changes loadout before impact.
    if (p.bow.id === 'storm') a.arc = Math.round(22 * pow);
    if (p.bow.id === 'void') a.pull = 1.6 * pow;
    p.armed = false; p.ult = 0;
  }
  if (s.mode === 'team') a.team = p.team;
  a.px = a.x; a.py = a.y; a.pz = a.z;
  a.lag = p.lag || 0; s.arrows.push(a); p.invulnT = 0; // shooting ends spawn protection
  s.events.push({ type: 'shot', ultimate: a.ultimate, pinId: a.id, id: p.id, x: p.x, y: p.y, f });
}

function collideBody(p) {
  const r = CFG.BODY_R;
  for (const w of WALLS) {
    const cx = clamp(p.x, w.x, w.x + w.w), cy = clamp(p.y, w.y, w.y + w.h);
    const dx = p.x - cx, dy = p.y - cy, d2 = dx * dx + dy * dy;
    if (d2 >= r * r) continue;
    if (d2 > 1e-9) { const d = Math.sqrt(d2); p.x = cx + dx / d * r; p.y = cy + dy / d * r; }
    else {
      const l = p.x - w.x, rr = w.x + w.w - p.x, t = p.y - w.y, b = w.y + w.h - p.y, m = Math.min(l, rr, t, b);
      if (m === l) p.x = w.x - r; else if (m === rr) p.x = w.x + w.w + r; else if (m === t) p.y = w.y - r; else p.y = w.y + w.h + r;
    }
  }
  p.x = clamp(p.x, r, CFG.W - r); p.y = clamp(p.y, r, CFG.H - r);
}

// Sweep a flight segment against the ground and the actual cover boxes.
// x,y are map coordinates and z is height. The preview uses the same test.
// Return a fraction in [0,1], or 2 if the entire segment is clear.
function arrowSurface(x, y, z, nx, ny, nz, contact) {
  const dx = nx - x, dy = ny - y, dz = nz - z;
  let fraction = nz <= 0 && dz < 0 ? -z / dz : 2;
  contact.wall = -1;
  for (let i = 0; i < WALLS.length; i++) {
    const w = WALLS[i], right = w.x + w.w, far = w.y + w.h;
    if (Math.min(x, nx) > right || Math.max(x, nx) < w.x ||
        Math.min(y, ny) > far || Math.max(y, ny) < w.y || Math.min(z, nz) > w.ht) continue;
    let enter = 0, exit = 1;
    if (dx) {
      const a = (w.x - x) / dx, b = (right - x) / dx;
      enter = Math.max(enter, Math.min(a, b)); exit = Math.min(exit, Math.max(a, b));
    }
    if (dy) {
      const a = (w.y - y) / dy, b = (far - y) / dy;
      enter = Math.max(enter, Math.min(a, b)); exit = Math.min(exit, Math.max(a, b));
    }
    if (dz < 0) enter = Math.max(enter, (w.ht - z) / dz);
    if (dz > 0) exit = Math.min(exit, (w.ht - z) / dz);
    if (enter <= exit && enter < fraction) { fraction = enter; contact.wall = i; }
  }
  return fraction;
}

function seenAt(p, lag) { const h = p.hist; if (!lag || !h || !h.length) return p; const k = Math.min(h.length - 1, lag), i = Math.floor(k), f = k - i, a = h[h.length - 1 - i], b = h[Math.max(0, h.length - 2 - i)]; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f }; }
function stepArrows(s, dt) {
  const n = CFG.SUB, h = dt / n, keep = [], contact = {};
  outer: for (const a of s.arrows) {
    const gravity = a.gravity ??= arrowGravity(Math.hypot(a.vx, a.vy, a.vz));
    a.dropStart ??= dropStart(Math.hypot(a.vx, a.vy));
    for (let i = 0; i < n; i++) {
      const ox = a.x, oy = a.y, oz = a.z;
      const fall = fallingTime(a, a.age + h, h);
      const x = ox + (a.vx + 0.5 * s.wind.x * h) * h;
      const y = oy + (a.vy + 0.5 * s.wind.y * h) * h;
      const z = oz + a.vz * h - 0.5 * gravity * fall * fall;
      const hitAt = arrowSurface(ox, oy, oz, x, y, z, contact);
      let first = hitAt, victim = null;
      if (Math.max(oz, z) > 0 && Math.min(oz, z) < CFG.BODY_H) {
        for (const p of s.players) {
          if (!p.alive || p.dodgeT > 0 || p.invulnT > 0 || (s.mode === 'team' && p.team === a.team)) continue;
          if (p.id === a.owner && a.age + h < 0.25) continue;
          const t = bodyEntry(ox, oy, oz, x-ox, y-oy, z-oz, seenAt(p, a.lag + 1 - (i + .5) / n));
          if (t < first) { first = t; victim = p; }
        }
      }
      const k = Math.min(1, first), elapsed = k * h;
      a.x = ox + (x - ox) * k; a.y = oy + (y - oy) * k; a.z = oz + (z - oz) * k;
      a.vx += s.wind.x * elapsed; a.vy += s.wind.y * elapsed; a.vz -= gravity * fallingTime(a, a.age + elapsed, elapsed); a.age += elapsed;
      if (victim || hitAt <= 1) {
        if (victim) hit(s, a, victim, a.z > CFG.HEAD_Z);
        else stick(s, a, contact.wall);
        if (!s.over && (a.pull || (victim && a.arc))) ultimateImpact(s, a, victim);
        continue outer;
      }
      if (a.x < -20 || a.y < -20 || a.x > CFG.W + 20 || a.y > CFG.H + 20 || a.age > CFG.ARROW_LIFE) continue outer;
    }
    keep.push(a);
  }
  s.arrows = keep;
}

function stick(s, a, wall) {
  s.stuck.push({ x: a.x, y: a.y, z: Math.max(0, a.z), vx: a.vx, vy: a.vy, vz: a.vz, owner: a.owner, wall });
  if (s.stuck.length > CFG.STUCK_MAX) s.stuck.shift();
  s.events.push({ type: 'stick', ultimate: a.ultimate, pinId: a.id, x: a.x, y: a.y, z: Math.max(0, a.z), wall, vx: a.vx, vy: a.vy, vz: a.vz, owner: a.owner }); // vx..owner: net clients rebuild stuck arrows from events
}

function visibleFrom(point, p) {
  return arrowSurface(point.x, point.y, point.z, p.x, p.y, 1, {}) > 1;
}

function ultimateImpact(s, a, victim) {
  // Back off the surface a few centimetres so a wall hit can only attract
  // opponents on the exposed side. The sweep tests low and high cover alike.
  const back = victim ? 0 : 0.03 / Math.hypot(a.vx, a.vy, a.vz);
  const point = { x: a.x - a.vx * back, y: a.y - a.vy * back, z: Math.max(0.03, a.z - a.vz * back) };
  let nearest = null, range = a.arc ? 6 : 5;
  for (const p of s.players) {
    if (!p.alive || p.id === a.owner || p.invulnT > 0 || p.dodgeT > 0 ||
        (s.mode === 'team' && p.team === a.team) || (a.arc && p === victim)) continue;
    const d = Math.hypot(p.x - point.x, p.y - point.y, 1 - point.z);
    if (d > range || !visibleFrom(point, p)) continue;
    if (a.arc) {
      nearest = p; range = d;
    } else {
      // Seven 50 ms steps. New impulses replace old ones instead of stacking.
      const ticks = 7;
      p.pull = { ...point, ticks, speed: a.pull / (ticks * CFG.TICK) };
    }
  }
  if (nearest) {
    // Only the primary arrow pins, knocks back and charges the next ultimate.
    const p = nearest;
    damage(s, p, s.players.find(q => q.id === a.owner), {
      type: 'hit', arc: true, id: p.id, by: a.owner, head: false, dmg: a.arc,
      ox: a.x, oy: a.y, oz: a.z, x: p.x, y: p.y, z: 1, vx: p.x - a.x, vy: p.y - a.y,
    });
  }
}

function hit(s, a, p, head) {
  const shooter = s.players.find(q => q.id === a.owner);
  if (shooter && shooter !== p && !shooter.bot) shooter.ult = Math.min(CFG.ULT_MAX, shooter.ult + (head ? 2 : 1));
  const dmg = head ? a.hdmg : a.dmg;
  // Capture the incoming line relative to the body before knockback moves it.
  p.pins.push({ id: a.id, dx: a.x - p.x, dy: a.y - p.y, z: a.z,
    ang: Math.atan2(a.vy, a.vx), pitch: Math.atan2(a.vz, Math.hypot(a.vx, a.vy)) });
  if (p.pins.length > CFG.PIN_MAX) p.pins.shift();
  // Sweep in small steps so even a full-strength frost shot stops at thin cover.
  const shove = .008 * (a.pushScale ?? 1);
  const steps = clamp(Math.ceil(Math.hypot(a.vx, a.vy) * shove / CFG.BODY_R), 1, 8);
  for (let i = 0; i < steps; i++) {
    p.x += a.vx * shove / steps; p.y += a.vy * shove / steps;
    collideBody(p);
  }
  damage(s, p, shooter, { type: 'hit', ultimate: a.ultimate, id: p.id, pinId: a.id, by: a.owner, head, dmg, x: p.x, y: p.y, z: a.z, vx: a.vx, vy: a.vy });
}

function damage(s, p, k, event) {
  p.hp -= event.dmg;
  s.events.push(event);
  if (p.hp > 0) return;
  p.alive = false; p.armed = false; p.respawnT = CFG.RESPAWN; p.deaths++; p.drawing = false; p.drawT = 0;
  const { by, head } = event;
  const ended = p.streak, first = !s.firstBlood && !!k && k !== p;
  if (first) s.firstBlood = true;
  const revenge = !!(k && k !== p && k.lastKiller === p.id);
  p.streak = 0;
  if (k && k !== p) { k.kills++; k.streak++; k.best = Math.max(k.best, k.streak); if (revenge) k.lastKiller = null; p.lastKiller = k.id; }
  else if (k) k.kills = Math.max(0, k.kills - 1);
  if (s.mode === 'team' && k && k !== p) s.teamKills[k.team]++;
  s.feed.push({ killer: by, victim: p.id, head, age: 0 });
  // streak = killer's kills since their last death; ended = the victim's streak that this kill stopped
  const ev = { type: 'kill', id: p.id, by, head, x: p.x, y: p.y, streak: k && k !== p ? k.streak : 0, ended, revenge, first };
  if (s.mode === 'team') { ev.team = k ? k.team : null; s.events.push(ev); if (k && s.teamKills[k.team] >= CFG.TEAM_KILLS_TO_WIN) endMatch(s); return; }
  s.events.push(ev);
  if (k && k.kills >= (s.killLimit ?? CFG.KILLS_TO_WIN)) endMatch(s);
}

function endMatch(s) {
  s.over = true;
  const r = s.players.slice().sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
  s.winner = r[0].id;
  if (s.mode === 'team') {
    const k = s.teamKills; s.winnerTeam = k[0] > k[1] ? 0 : k[1] > k[0] ? 1 : -1;
    const best = r.find(p => p.team === s.winnerTeam); if (best) s.winner = best.id; // top scorer of the winning team
    s.events.push({ type: 'over', winner: s.winner, team: s.winnerTeam }); return;
  }
  s.events.push({ type: 'over', winner: s.winner });
}
// Seat <-> bot swap mid-match (co-op: a human drops -> a bot plays on; returns -> human again). Score is kept.
function setBot(s, id, level) {
  const p = s.players.find(q => q.id === id); if (!p) return false;
  const lv = level ? (BOT_SKILL[level] ? level : 'normal') : null;
  if (p.bot === lv) return false;
  p.bot = lv; p.drawing = false; p.drawT = 0;
  if (lv) p.armed = false;
  p.brain = { cool: 0.8 + rand(s), strafe: 1, strafeT: 0, targetId: null, retarget: 0, goal: 0, err: 0, errP: 0, seen: {} };
  if (lv && !p.style) p.style = BOT_STYLES[Math.floor(rand(s) * BOT_STYLES.length)];
  return true;
}

// Effective bot skill: the difficulty level, adjusted in team mode (see CFG.FOE_*, ALLY_COOL, TEAM_BAND).
function botSkill(s, p, raw) {
  const L = BOT_SKILL[p.bot] || BOT_SKILL.normal;
  if (raw || s.mode !== 'team' || !s.humans) return L;
  const mine = s.humans[p.team], theirs = s.humans[1 - p.team];
  let err = 1, react = 1, dodge = 1;
  if (!mine && theirs) { err *= CFG.FOE_ERR; react *= CFG.FOE_REACT; dodge *= CFG.FOE_DODGE; }
  else if (mine && !theirs) react *= CFG.ALLY_COOL;
  const gap = clamp(s.teamKills[p.team] - s.teamKills[1 - p.team], -CFG.TEAM_BAND_MAX, CFG.TEAM_BAND_MAX);
  err *= 1 + gap * CFG.TEAM_BAND; react *= 1 + gap * CFG.TEAM_BAND * 0.5;
  return { err: L.err * err, wind: L.wind, lead: L.lead, dodge: L.dodge * dodge, react: L.react * react, range: L.range };
}
// Moss looks for nearby cover after each release. Retreat only if the path
// is clear and the destination really breaks the opponent's sight line.
function seekCover(p, t, ux, uy) {
  for (const dist of [1.5, 3.5]) for (const sign of [1, -1]) {
    const x = p.x - uy * dist * sign, y = p.y + ux * dist * sign;
    if (x < 1 || y < 1 || x > CFG.W - 1 || y > CFG.H - 1) continue;
    if (!blockedTall(p.x, p.y, x, y) && blockedTall(t.x, t.y, x, y)) {
      return { x, y, backX: p.x, backY: p.y };
    }
  }
  return null;
}
function botInput(s, p, raw) {
  const b = p.brain, dt = CFG.TICK, P = BOT_STYLE[p.style] || BOT_STYLE.hunter;
  const adaptive = s.adaptive && p.bot === 'adaptive';
  const inp = { mx: 0, my: 0, ax: p.aimX, ay: p.aimY, ap: p.aimP, draw: false, dodge: false };
  // Rook walks into range as the player learns the controls. A player
  // who advances can still make Rook backpedal. Neither has extra health.
  if (p.opensDuel && s.t < 8.5 && !p.deaths && !s.players[0].deaths) {
    const q = s.players[0], x = q.x - p.x, y = q.y - p.y, d = Math.hypot(x, y) || 1;
    const pace = clamp((d - 6.5) / CFG.SPEED, -0.20, 0.16) / d;
    return { ...inp, mx: x * pace, my: y * pace, ax: x, ay: y };
  }
  b.retarget -= dt;
  let t = s.players.find(q => q.id === b.targetId);
  if (!t || !t.alive || (adaptive && !t.bot && (s.tick - (t.joinedTick || 0)) * dt < 4) ||
      (b.retarget <= 0 && !(adaptive && p.drawing))) {
    let bd = 1e9; t = null;
    let lead = 0; for (const q of s.players) if (q.kills > lead) lead = q.kills;
    for (const q of s.players) {
      if (!q.alive || !isEnemy(s, p, q)) continue;
      let d = Math.hypot(q.x - p.x, q.y - p.y) + (q.invulnT > 0 ? 6 : 0) + (blockedTall(p.x, p.y, q.x, q.y) ? 8 : 0);
      if (CFG.LEADER_PULL && q.kills === lead && lead - p.kills >= CFG.LEADER_GAP) d -= CFG.LEADER_PULL; // gang up on the runaway leader
      if (adaptive && !q.bot && q.pressure < 2) {
        // Let new arrivals orient themselves. Then prefer an open rival
        // over joining another bot already aiming at the learner.
        if ((s.tick - (q.joinedTick || 0)) * dt < 4) continue;
        if (s.players.some(o => o !== p && o.alive && o.bot && o.brain.targetId === q.id)) d += 8;
      } else if (q.id === p.lastKiller) d -= CFG.REVENGE_PULL;
      if (d < bd) { bd = d; t = q; }
    }
    if (adaptive && t?.id !== b.targetId) {
      b.cover = null;
      // A bot whose target died should never flick a drawn shot at a newcomer.
      if (p.drawing) { p.drawing = false; p.drawT = 0; b.cool = 0.55; }
    }
    b.targetId = t ? t.id : null; b.retarget = 1 + rand(s);
  }
  const B = adaptive ? PRESSURE[t && !t.bot ? t.pressure : s.pace] || BOT_SKILL.adaptive : botSkill(s, p, raw);
  for (const a of s.arrows) { // dodge incoming arrows, decided once per arrow
    if (a.owner === p.id || b.seen[a.id] || (s.mode === 'team' && a.team === p.team)) continue;
    const vv = a.vx * a.vx + a.vy * a.vy; if (vv < 1) continue;
    const rx = p.x - a.x, ry = p.y - a.y, tc = (rx * a.vx + ry * a.vy) / vv;
    if (tc <= 0 || tc > 0.45) continue;
    const cx = a.x + a.vx * tc - p.x, cy = a.y + a.vy * tc - p.y;
    if (cx * cx + cy * cy < 0.81) {
      b.seen[a.id] = 1;
      if (rand(s) < B.dodge * P.dodge && p.dodgeCd <= 0) {
        const sd = rand(s) < 0.5 ? 1 : -1, l = Math.sqrt(vv);
        inp.mx = -a.vy / l * sd; inp.my = a.vx / l * sd; inp.dodge = true; return inp;
      }
    }
  }
  let mx = 0, my = 0;
  if (t) {
    const dx = t.x - p.x, dy = t.y - p.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const los = !blockedTall(p.x, p.y, t.x, t.y);
    b.strafeT -= dt;
    if (b.strafeT <= 0) { b.strafe = rand(s) < 0.5 ? 1 : -1; b.strafeT = (0.8 + rand(s) * 1.8) / P.strafe; }
    // Fox circles toward the opponent's blind side, following the same
    // arc until reaching their back or encountering an obstacle.
    if (p.style === 'flanker' && los) {
      const lateral = t.aimX * uy - t.aimY * ux;
      if (Math.abs(lateral) > 0.2) b.strafe = Math.sign(lateral);
    }
    const range = B.range + P.range;
    const fwd = !los ? 1 : d > range + 3 ? 1 : d < range - 4 ? -1 : 0;
    const sidestep = s.killLimit && s.t < 22 ? 0.27 : B.side ?? 0.8;
    const side = (los ? sidestep : 1.1) * Math.min(1.25, P.strafe);
    mx = ux * fwd - uy * b.strafe * side; my = uy * fwd + ux * b.strafe * side;
    if (b.cover && b.cool > 0) {
      const c = b.cover, hide = b.cool > 0.65;
      mx = (hide ? c.x : c.backX) - p.x; my = (hide ? c.y : c.backY) - p.y;
    }
    if (los && p.drawing && B.hold) { mx *= 0.25; my *= 0.25; }
    if (!p.drawing) {
      b.cool -= dt;
      if (b.cool <= 0 && los && d < 48) {
        b.goal = p.bow.drawMin + (p.bow.drawFull - p.bow.drawMin) * clamp(0.3 + d / 35, 0.3, 1) + rand(s) * 0.05;
        if (B.hold) b.goal = Math.max(b.goal, B.hold);
        b.err = (rand(s) * 2 - 1) * B.err * P.err; b.errP = (rand(s) * 2 - 1) * B.err * P.err * 0.6; inp.draw = true;
      }
    } else if (p.drawT >= b.goal && (los || p.drawT > b.goal + 2)) {
      inp.draw = false;
      b.cool = (B.react + rand(s) * 0.5) * P.cool;
      if (p.style === 'warden') b.cover = los && b.cool > 1.2 ? seekCover(p, t, ux, uy) : null;
    }
    else inp.draw = true;
    // Aim: ballistic pitch, lead the target, correct for wind (skill-dependent), plus error
    const v = arrowSpeed(drawFrac(b.goal, p.bow), p.bow), dz = 1.15 - CFG.ARROW_Z0;
    let pitch = solvePitch(v, d, dz);
    const tt = d / (v * Math.cos(pitch));
    const tx = t.x + t.vx * tt * B.lead - 0.5 * s.wind.x * tt * tt * B.wind - p.x;
    const ty = t.y + t.vy * tt * B.lead - 0.5 * s.wind.y * tt * tt * B.wind - p.y;
    pitch = solvePitch(v, Math.hypot(tx, ty), dz) + b.errP;
    const c = Math.cos(b.err), sn = Math.sin(b.err);
    inp.ax = tx * c - ty * sn; inp.ay = tx * sn + ty * c; inp.ap = pitch;
  } else { mx = CFG.W / 2 - p.x; my = CFG.H / 2 - p.y; }
  if (p.x < 2) mx += 1; if (p.x > CFG.W - 2) mx -= 1;
  if (p.y < 2) my += 1; if (p.y > CFG.H - 2) my -= 1;
  inp.mx = mx; inp.my = my;
  return inp;
}

// What one seat is sent each tick. Locally the client reads the full state;
// on Mindblown this trims to what that seat needs (~5 KB).
function view(s, seat) {
  return { t: s.t, wind: s.wind, players: s.players, arrows: s.arrows, stuck: s.stuck,
    feed: s.feed, events: s.events, over: s.over, winner: s.winner, you: seat };
}
function done(s) { return s.over; }
const Sim = { CFG, ARENA, WALLS, SPAWNS, BOT_SKILL, BOT_STYLE, init, step, view, done, setBot, botInput, drawFrac, arrowSpeed, arrowGravity, dropStart, dropAt, fallingTime, backHeight, solvePitch, arrowSurface, defaultBow, resolveBow, movePlayer, collideBody };
Sim.botBow = botBow;
// SIM-END
// Nothing above SIM-END may import or export: tools/sim-test.js evals that block with new Function.
export { blockedTall, Sim, CFG, ARENA, WALLS, SPAWNS, drawFrac, arrowSpeed };
export default Sim;
