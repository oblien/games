// OWNER: net (war client: match start, local loop, co-op net wiring). Contract (see docs/ARCHITECTURE.md):
//   createWar(ctx) -> { scene, camera, enter(opts), exit(), startDemo(), stopDemo(), update(dt), afterRender(dt),
//                       resize(w,h), isRunning(), getState() }
//   enter(opts): opts.online -> co-op match from ctx.net ticks (no local Sim); opts.mode 'team' -> solo team match
//   (you + 2 bots vs 3 bots); default = solo free-for-all.
// Emits: 'war:start' {difficulty, mode, online, bow, showcase?}, 'war:over' {won, rows, rewards, coins} (+ team mode: mode, online,
//   winnerTeam, teams:[{team, name, color, kills, won}], rows[].team / .bot)
import THREE from '../shared/three.js';
import Sim, {
  CFG
} from '../sim.js';
import {
  fantasyLook,
  ME,
  ROSTER,
  CHARS,
  TEAMS,
  clamp
} from '../shared/constants.js';
import {
  decodeView
} from '../net/codec.js';
import * as input from '../shared/input.js';
import {
  buildArena
} from './arena.js';
import {
  createWorld
} from './world.js';
import {
  createWarCamera
} from './camera.js';
import {
  initHud,
  drawHud,
  clearHud,
  fireBtn,
  dodgeBtn,
  ultimateBtn
} from './hud.js';
import {
  W
} from './ctx.js';
import {
  applyTuning
} from './tuning.js';
import {
  bowStats,
  BOW_STATS
} from './bows.js';
const BOT_BOWS = Object.keys(BOW_STATS);
import {
  matchRewards,
  rankPlayers
} from './rewards.js';
import {
  resetFeel,
  tickTension,
  timeScale,
  tickClock
} from './feel.js';
import {
  bindComfort
} from '../fx/comfort.js';
import {
  createRunTracker
} from './runs.js';
import {
  showcase,
  beginShowcase,
  stepShowcase
} from '../progress/showcase.js';

// Match end: the final kill plays in slow motion and the VICTORY / DEFEAT banner holds before the results screen.
const END_MOMENT_MS = 1900;

export function createWar(ctx) {
  const {
    bus,
    profile,
    view
  } = ctx;
  const runs = createRunTracker(ctx, ME);
  const look = input.look;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(74, 1, 0.05, 500);
  camera.rotation.order = 'YXZ';
  scene.add(camera);
  W.camera = camera;
  const arena = buildArena(scene);
  const world = createWorld(scene, camera, arena);
  const cam = createWarCamera(scene, camera);
  initHud(view, ctx.hud.g, ctx.ui);
  if (ctx.testMode) applyTuning(profile.get().tuning);
  bindComfort(profile, bus);
  let matchToken = 0,
    unTick = null,
    sigs = {};

  /* ---------- online smoothing: snapshot buffer + own-archer prediction (audit #1) ----------
     decodeView reuses the player objects, so each view's positions are copied into a pooled snapshot, stamped with the
     SERVER tick. Server ticks map to local time through a smoothed offset (tOff), so arrival jitter never reaches the
     render clock. Each frame renders NET_DELAY behind: px/py come from the snapshot before the render time, x/y from the
     one after it, written onto the live objects so world.js / camera.js lerp them as they do offline. */
  const NET_BUF = 6,
    NET_DELAY = 100,
    TICK_MS = CFG.TICK * 1000;
  const snaps = [];
  for (let i = 0; i < NET_BUF; i++) snaps.push({
    tick: 0,
    n: 0,
    x: [],
    y: [],
    yaw: [],
    alive: [],
    tele: [],
    na: 0,
    ar: []
  });
  const rArr = [],
    rPool = []; // arrows as drawn this frame (render-time list; pooled)
  let snapN = 0,
    tOff = NaN,
    renderTick = NaN; // snaps[0..snapN-1] oldest -> newest; tOff = local ms of server tick 0
  // prediction: scratch state + scratch copy of your archer for Sim.movePlayer (never the real W.state)
  let canPredict = typeof Sim.movePlayer === 'function',
    predOk = false,
    pinOk = false,
    srvDodge = 0,
    predRollAt = -1e9;
  const pin = {
    mx: 0,
    my: 0,
    ax: 1,
    ay: 0,
    ap: 0,
    draw: false,
    dodge: false
  };
  const scr = {
    t: 0,
    tick: 0,
    seed: 1,
    nextId: 1,
    mode: 'ffa',
    players: [],
    arrows: [],
    stuck: [],
    feed: [],
    events: [],
    wind: {
      x: 0,
      y: 0
    },
    over: false
  };
  const pp = {
    id: ME,
    x: 0,
    y: 0,
    px: 0,
    py: 0,
    vx: 0,
    vy: 0,
    aimX: 1,
    aimY: 0,
    aimP: 0,
    alive: true,
    hp: 1,
    invulnT: 0,
    dodgeT: 0,
    dodgeCd: 0,
    dx: 0,
    dy: 0,
    drawing: false,
    drawT: 0,
    bow: null,
    team: undefined,
    pins: [],
    brain: null
  };
  scr.players.push(pp);

  function netReset() {
    snapN = 0;
    tOff = renderTick = NaN;
    predOk = false;
    pinOk = false;
    rArr.length = 0;
  }

  function netCapture(st, now) {
    let prev = snapN ? snaps[snapN - 1] : null;
    if (prev && st.tick === prev.tick && st.players.length === prev.n) return; // same view again: nothing new
    if (prev && (st.tick < prev.tick || st.players.length !== prev.n)) {
      netReset();
      prev = null;
    } // new match / reconnect
    const d = now - st.tick * TICK_MS;
    tOff = Math.abs(d - tOff) < 250 ? tOff + (d - tOff) * 0.1 : d; // smoothed; a stall or the first view (NaN) snaps
    if (snapN === NET_BUF) snaps.push(snaps.shift());
    else snapN++;
    const sn = snaps[snapN - 1],
      ps = st.players,
      as = st.arrows;
    sn.tick = st.tick;
    sn.n = ps.length;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      sn.x[i] = p.x;
      sn.y[i] = p.y;
      sn.yaw[i] = Math.atan2(p.aimY, p.aimX);
      sn.alive[i] = !!p.alive;
      sn.tele[i] = !prev || (p.alive && !prev.alive[i]); // first sight / respawn: never lerped across the map
    }
    sn.na = as.length;
    for (let j = 0; j < as.length; j++) {
      const s = as[j],
        o = sn.ar[j] || (sn.ar[j] = {
          id: 0,
          owner: null,
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0
        });
      o.id = s.id;
      o.owner = s.owner;
      o.ultimate = s.ultimate;
      o.x = s.x;
      o.y = s.y;
      o.z = s.z;
      o.vx = s.vx;
      o.vy = s.vy;
      o.vz = s.vz;
      o.age = s.age;
      o.gravity = s.gravity;
    }
    // your archer: server-owned fields into the scratch copy; position snaps on first view / death / respawn
    const mi = ps.findIndex(p => p.id === ME),
      me = ps[mi];
    if (!me || !me.alive) predOk = false;
    else {
      pp.bow = me.bow;
      pp.team = me.team;
      pp.invulnT = me.invulnT;
      if (!(pp.dodgeT > 0)) pp.dodgeCd = me.dodgeCd;
      srvDodge = me.dodgeT;
      if (!predOk || sn.tele[mi]) {
        pp.x = me.x;
        pp.y = me.y;
        pp.vx = me.vx;
        pp.vy = me.vy;
        pp.dodgeT = 0;
        pp.drawing = me.drawing;
        pp.drawT = me.drawT;
        pp.aimX = me.aimX;
        pp.aimY = me.aimY;
        predOk = true;
      }
    }
  }
  /** Per frame: writes the interpolated pair (px/py <- snapshot a, x/y <- snapshot b) onto the live objects. Returns alpha. */
  function netFrame(st, dt) {
    // Advance with the render clock. A late packet can tune its rate,
    // but cannot make the characters take a backwards step.
    const last = snaps[snapN - 1],
      desired = (performance.now() - tOff - NET_DELAY) / TICK_MS;
    const advance = dt / CFG.TICK;
    if (!Number.isFinite(renderTick) || Math.abs(desired - renderTick) > 5) renderTick = desired;
    else {
      const error = desired - renderTick - advance;
      renderTick += advance * (1 + clamp(error * 0.15, -0.08, 0.12));
    }
    const rt = renderTick = Math.min(last.tick, renderTick);
    let a = snaps[0],
      b = a,
      alpha = 0;
    if (rt >= last.tick) {
      a = b = last;
      alpha = 1;
    } // underrun: hold at the newest view
    else if (rt > a.tick)
      for (let i = 1; i < snapN; i++)
        if (snaps[i].tick >= rt) {
          a = snaps[i - 1];
          b = snaps[i];
          alpha = (rt - a.tick) / (b.tick - a.tick);
          break;
        }
    const ps = st.players;
    for (let i = 0; i < ps.length && i < b.n; i++) {
      const p = ps[i];
      if (p.id === ME && canPredict && predOk && p.alive) {
        predictMe(p, last.x[i], last.y[i], dt, clamp((performance.now() - tOff - last.tick * TICK_MS) / 1000, 0, CFG.TICK));
        continue;
      }
      let bx = b.x[i],
        by = b.y[i],
        ax = a.x[i],
        ay = a.y[i],
        ya = a.yaw[i],
        yb = b.yaw[i];
      if (p.alive && !b.alive[i]) {
        ax = bx = last.x[i];
        ay = by = last.y[i];
        ya = yb = last.yaw[i];
      } // respawned in a newer view: already there
      else if (a === b || b.tele[i] || !a.alive[i] || (bx - ax) * (bx - ax) + (by - ay) * (by - ay) > 16) {
        ax = bx;
        ay = by;
        ya = yb;
      }
      p.px = ax;
      p.py = ay;
      p.x = bx;
      p.y = by;
      if (p.id !== ME) { // others turn smoothly too (your own aim stays the newest the room sent)
        let dy = yb - ya;
        if (dy > Math.PI) dy -= 2 * Math.PI;
        else if (dy < -Math.PI) dy += 2 * Math.PI;
        const yw = ya + dy * alpha;
        p.aimX = Math.cos(yw);
        p.aimY = Math.sin(yw);
      }
    }
    // arrows: the ones flying at render time (snapshot b), so none vanishes 2 ticks short of its target
    for (let j = 0; j < b.na; j++) {
      const s = b.ar[j],
        o = rPool[j] || (rPool[j] = {
          id: 0,
          owner: null,
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          px: 0,
          py: 0,
          pz: 0
        });
      let q = null;
      if (a !== b) {
        q = j < a.na && a.ar[j].id === s.id ? a.ar[j] : null;
        for (let k = 0; !q && k < a.na; k++)
          if (a.ar[k].id === s.id) q = a.ar[k];
      }
      o.id = s.id;
      o.owner = s.owner;
      o.ultimate = s.ultimate;
      o.x = s.x;
      o.y = s.y;
      o.z = s.z;
      o.vx = s.vx;
      o.vy = s.vy;
      o.vz = s.vz;
      o.interval = (b.tick - a.tick) * CFG.TICK;
      o.age = s.age ?? o.interval;
      o.gravity = s.gravity ?? Sim.arrowGravity(Math.hypot(s.vx, s.vy, s.vz), s.ultimate);
      o.dropStart = Sim.dropStart(Math.hypot(s.vx, s.vy));
      if (q) {
        o.px = q.x;
        o.py = q.y;
        o.pz = q.z;
      } else if (a !== b) { // new arrow: integrate back to the start of the shot
        const dt = o.interval;
        o.px = s.x - s.vx * dt;
        o.py = s.y - s.vy * dt;
        o.pz = Sim.backHeight(o, s.z, s.vz, dt);
      } else {
        o.px = s.x;
        o.py = s.y;
        o.pz = s.z;
      }
      rArr[j] = o;
    }
    rArr.length = b.na;
    st.arrows = rArr;
    return alpha;
  }
  // Your own archer moves now, from the input of the last send tick, through the sim's own move step; it is pulled
  // softly toward the newest server position and snaps when it is more than 1.5 m off. Position only.
  function predictMe(me, sx, sy, dt, age) {
    // Reconcile to the current frame, not the same stale server position
    // for three successive frames in a row.
    if (pinOk && !pin.dodge && pp.dodgeT <= 0 && srvDodge <= 0) {
      sx += pp.vx * age;
      sy += pp.vy * age;
    }
    if (pinOk) {
      try {
        Sim.movePlayer(scr, pp, pin, Math.min(dt, 0.1));
      } catch (e) {
        canPredict = false;
        console.warn('[war] prediction off', e);
      }
      // a predicted roll starts its clip, dust and sound now (with the movement), not a round trip later; the server's own
      // dodge event for it is dropped in onNetTick
      for (let i = 0; i < scr.events.length; i++)
        if (scr.events[i].type === 'dodge') {
          predRollAt = performance.now();
          world.handleEvents(scr, true);
          break;
        }
      pin.dodge = false;
      scr.events.length = 0;
      scr.arrows.length = 0;
    } else {
      pp.vx = 0;
      pp.vy = 0;
    }
    const ex = sx - pp.x,
      ey = sy - pp.y,
      rolling = pp.dodgeT > 0 || srvDodge > 0;
    // mid-roll the server is a fast-moving step behind: leave the roll alone (no pull-back), snap only if far off
    if (ex * ex + ey * ey > (rolling ? 25 : 2.25)) {
      pp.x = sx;
      pp.y = sy;
      pp.dodgeT = 0;
    } else if (!rolling) {
      const k = 1 - Math.exp(-10 * dt);
      pp.x += ex * k;
      pp.y += ey * k;
      if (Sim.collideBody) Sim.collideBody(pp);
    }
    me.px = me.x = pp.x;
    me.py = me.y = pp.y;
    me.vx = pp.vx;
    me.vy = pp.vy;
    if (pp.dodgeT > 0) me.dodgeT = pp.dodgeT;
  }

  W.onArcher = (A, p) => {
    const lk = W.lookOf[p.id],
      cos = ctx.cosmetics;
    if (!lk || !A.model || !cos) return;
    const mine = p.id === ME && !p.bot;
    const local = mine ? profile.get() : null;
    const style = mine ? local.equipped : lk;
    cos.applyLook(A.model, {
      outfit: lk.outfit,
      bow: lk.bow,
      race: lk.race,
      skin: lk.skin,
      helmet: style.helmet,
      hair: style.hair,
      level: lk.level || 1,
      mastery: mine ? cos.masteryTier(lk.bow) : lk.mastery || 0,
      cape: mine ? local.stats.level >= 7 && local.prefs.cape === true : !!lk.cape,
      crests: mine ? cos.crestCount(local) : lk.crests || 0
    });
  };
  // The same named opponents wear the same kit in solo and in the shared arena.
  const rivals = new Map([
    ['Rook', {
      char: 'Warrior',
      race: 'orc',
      skin: 0,
      outfit: 'emberfang'
    }],
    ['Wren', {
      char: 'Ranger',
      race: 'elf',
      skin: 3,
      hair: 1,
      outfit: 'frostguard'
    }],
    ['Hawk', {
      char: 'Monk',
      race: 'dragonborn',
      skin: 2,
      outfit: 'suncrest'
    }],
    ['Fox', {
      char: 'Rogue',
      race: 'elf',
      skin: 4,
      hair: 4,
      outfit: 'voidweave'
    }],
    ['Moss', {
      char: 'Cleric',
      race: 'ape',
      skin: 0,
      outfit: 'thornveil'
    }],
  ]);
  const botRace = (i, off) => fantasyLook(i + off);

  function assignChars(withMe, seed, playerBow) {
    const prof = profile.get();
    const mine = CHARS.includes(prof.equipped.character) ? prof.equipped.character : 'Ranger';
    const rest = CHARS.filter(c => !withMe || c !== mine);
    W.lookOf = {};
    ROSTER.forEach((r, i) => {
      W.charOf[r.id] = withMe && r.id === ME ? mine : rest.shift() || CHARS[i % CHARS.length];
    });
    // The demo and private rooms retain mixed equipment.
    const cat = ctx.cosmetics && ctx.cosmetics.catalog,
      outfits = cat ? cat.outfits.filter(o => !o.level).map(o => o.id) : ['duskwing'];
    const off = (Math.random() * 1000) | 0;
    ROSTER.forEach((r, i) => {
      if (withMe && r.id === ME) return;
      if (withMe && W.difficulty === 'adaptive' && rivals.has(r.name)) {
        const rival = rivals.get(r.name);
        W.charOf[r.id] = rival.char;
        W.lookOf[r.id] = {
          ...rival,
          bow: Sim.botBow(r.name, seed)
        };
        return;
      }
      W.lookOf[r.id] = {
        bow: BOT_BOWS[(i + off) % BOT_BOWS.length],
        outfit: outfits[(i + off) % outfits.length],
        ...botRace(i, off)
      };
    });
    if (withMe) W.lookOf[ME] = {
      outfit: prof.equipped.outfit,
      bow: playerBow,
      race: prof.equipped.race,
      skin: prof.equipped.skin,
      level: prof.stats.level || 1
    };
    trailColours();
  }
  // legendary bows colour their arrow trails with the enchantment glow (catalog look.detail.legend.glow)
  function trailColours() {
    W.trailOf = {};
    const cos = ctx.cosmetics;
    if (!cos || !cos.bowLook) return;
    for (const id in W.lookOf) {
      try {
        const lk = cos.bowLook(W.lookOf[id].bow),
          g = lk && lk.detail && lk.detail.legend && lk.detail.legend.glow;
        if (g != null) W.trailOf[id] = g;
      } catch (e) {}
    }
  }
  const bowFor = id => bowStats(W.lookOf[id]?.bow);

  function startDemo() {
    world.clearWorld();
    assignChars(false);
    W.online = false;
    W.mode = 'ffa';
    W.demo = Sim.init({
      seed: 99,
      players: ROSTER.map(r => ({
        ...r,
        bot: 'normal',
        bow: bowFor(r.id)
      }))
    });
  }

  function stopDemo() {
    W.demo = null;
    world.clearWorld();
  }
  let lastLocal = {};
  let previewTicks = 0,
    waitForMouseUp = false;

  function startMatch(opts) {
    previewTicks = 0;
    waitForMouseUp = false;
    opts = opts || lastLocal;
    lastLocal = opts; // "Fight again" (no opts) repeats the last mode
    if (opts.quick) opts = ctx.progress.quickOptions();
    const prof = profile.get();
    W.dragonTest = ctx.dragonTest === true;
    W.difficulty = opts.difficulty || (prof.prefs && prof.prefs.difficulty) || 'normal';
    if (ctx.testMode) applyTuning(prof.tuning);
    const seed = ctx.progress?.roundSeed?.() ?? (Date.now() & 0x7fffffff);
    const team = opts.mode === 'team';
    W.mode = team ? 'team' : 'ffa';
    W.online = false;
    const trial = !team && !opts.intro && !W.dragonTest && W.difficulty === 'adaptive' ?
      showcase(opts.showcase?.day) : null;
    const playerBow = trial?.bow ?? prof.equipped.bow;
    world.clearWorld();
    W.demo = null;
    assignChars(true, seed, playerBow);
    // Solo team match: you + the first 2 bots are Blue, the other 3 Red; colours = team shades.
    const shade = (t, i) => (t === 0 ? ['#4a8fe0', '#78b4f2', '#2f6cc0'] : ['#d8503c', '#ee7a62', '#b23826'])[i % 3];
    W.state = Sim.init({
      seed,
      mode: W.mode,
      intro: !!opts.intro,
      teams: 2,
      players: ROSTER.map((r, i) => ({
        ...r,
        name: r.id === ME ? (prof.name || r.name) : r.name,
        bow: bowFor(r.id),
        team: team ? (i < 3 ? 0 : 1) : undefined,
        color: team ? shade(i < 3 ? 0 : 1, i) : r.color,
        bot: r.id === ME ? null : W.difficulty
      }))
    });
    cam.setFpBowLook(ctx.cosmetics ? ctx.cosmetics.bowLook(playerBow) : undefined);
    const me = W.state.players.find(p => p.id === ME);
    look.yaw = Math.atan2(me.aimY, me.aimX);
    look.pitch = 0;
    if (W.dragonTest) me.ult = CFG.ULT_MAX;
    W.floaters = [];
    W.resultsShown = false;
    W.running = true;
    W.acc = 0;
    W.fovBase = 74;
    W.lastKiller = null;
    W.deathAt = null;
    camera.fov = 74;
    resetFeel();
    if (trial) {
      beginShowcase(W.state, me, trial);
      W.floaters.push({
        text: trial.name,
        sub: trial.description,
        color: '#ffe09a',
        t: 3.5,
        duration: 3.5
      });
    }
    matchToken++;
    bus.emit('war:start', {
      difficulty: W.difficulty,
      mode: W.mode,
      online: false,
      intro: !!W.state.killLimit,
      bow: me.bow.id,
      ...(trial && {
        showcase: trial
      })
    });
  }
  /* ---------- co-op (online): views from ctx.net, input sent once per room tick ---------- */
  function startOnline(opts = {}) {
    W.dragonTest = false;
    const prof = profile.get();
    world.clearWorld();
    W.demo = null;
    W.state = null;
    W.online = true;
    W.mode = opts.mode || 'team';
    W.room = {
      code: opts.code,
      seat: opts.seat,
      team: opts.team
    };
    W.charOf = {};
    W.lookOf = {};
    sigs = {};
    humanOf = null;
    netReset();
    cam.setFpBowLook(ctx.cosmetics ? ctx.cosmetics.bowLook(prof.equipped.bow) : undefined);
    W.floaters = [];
    W.resultsShown = false;
    W.running = false;
    W.acc = 0;
    W.fovBase = 74;
    W.lastKiller = null;
    W.deathAt = null;
    camera.fov = 74;
    resetFeel();
    matchToken++;
    if (unTick) unTick();
    unTick = ctx.net ? ctx.net.onTick(onNetTick) : null;
    W.difficulty = opts.arena ? 'adaptive' : 'normal';
    bus.emit('war:start', {
      difficulty: W.difficulty,
      mode: W.mode,
      online: true,
      bow: prof.equipped.bow
    });
  }
  // Characters/outfits/bows of everyone in the room: from each player's look (sent by their client), else by slot.
  function lookOnline(st) {
    const prof = profile.get(),
      cat = ctx.cosmetics && ctx.cosmetics.catalog;
    const outfits = cat ? cat.outfits.filter(o => !o.level).map(o => o.id) : ['duskwing'];
    st.players.forEach((p, i) => {
      const lk = p.look || {},
        mine = p.id === ME;
      const rival = p.bot && W.difficulty === 'adaptive' ? rivals.get(p.name) : null;
      const char = mine ? prof.equipped.character : rival?.char || lk.c;
      const sig = Number(!!p.bot) + '|' + p.name + '|' + (char || '') + '|' + (lk.o || '') + '|' + (lk.b || p.bow.id) + '|' + (lk.r || '') + '|' + (lk.s || 0) + '|' + (lk.h || 0) + '|' + !!lk.helmet + '|' + (lk.level || 1) + '|' + (lk.mastery || 0) + '|' + (lk.crests || 0) + '|' + !!lk.cape;
      if (sigs[p.id] === sig) return;
      const had = sigs[p.id] !== undefined;
      sigs[p.id] = sig;
      W.charOf[p.id] = CHARS.includes(char) ? char : CHARS[(i + 1) % CHARS.length];
      W.lookOf[p.id] = mine ? {
          outfit: prof.equipped.outfit,
          bow: prof.equipped.bow,
          race: prof.equipped.race,
          skin: prof.equipped.skin,
          level: prof.stats.level || 1
        } :
        rival ? {
          ...rival,
          bow: p.bow.id
        } :
        {
          level: lk.level || 1,
          mastery: lk.mastery || 0,
          crests: lk.crests || 0,
          cape: !!lk.cape,
          bow: lk.b || (BOW_STATS[p.bow.id] ? p.bow.id : BOT_BOWS[i % BOT_BOWS.length]),
          outfit: lk.o || (p.bot ? outfits[i % outfits.length] : 'duskwing'),
          ...(p.bot ? botRace(i, 0) : lk.r ? {
            race: lk.r,
            skin: lk.s || 0,
            hair: lk.h,
            helmet: lk.helmet
          } : {})
        };
      // name/look changed after the archer was built (looks arrive with the first inputs): rebuild it
      const A = had && world.archers[p.id];
      if (A) {
        scene.remove(A.root);
        delete world.archers[p.id];
      }
      trailColours();
    });
  }
  // Co-op: a friend dropping out or joining mid-match is told on the HUD chat lines (a bot plays an empty seat).
  let humanOf = null;

  function roomNotices(st) {
    const first = !humanOf;
    if (first) humanOf = {};
    for (const p of st.players) {
      const human = !p.bot,
        was = humanOf[p.id];
      humanOf[p.id] = human;
      if (first || was === undefined || was === human || p.id === ME) continue;
      const mate = W.state.players.find(q => q.id === ME),
        ally = mate && mate.team === p.team;
      W.chatLines.push({
        name: p.name,
        color: p.color || '#f3efe2',
        t: 6,
        text: human ? (st.mode === 'team' ? `joined ${ally ? 'your team' : 'the rival team'}` : 'joined the match') : 'left the match · a bot plays for them'
      });
      if (W.chatLines.length > 3) W.chatLines.shift();
    }
  }

  function onNetTick(tk) {
    if (!W.online || !tk.view || W.resultsShown) return;
    if (W.state && tk.view.k <= W.state.tick) return;
    const first = !W.state,
      was = W.state;
    W.state = decodeView(W.state, tk.view, ME);
    if (!W.state) return;
    if (W.state !== was) netReset();
    netCapture(W.state, performance.now()); // before anything else touches the decoded positions
    lookOnline(W.state);
    roomNotices(W.state);
    if (first) {
      const me = W.state.players.find(p => p.id === ME);
      if (me) {
        look.yaw = Math.atan2(me.aimY, me.aimX);
        look.pitch = 0;
      }
      W.running = true;
    }
    if (canPredict && performance.now() - predRollAt < 700) {
      const ev = W.state.events;
      for (let i = ev.length - 1; i >= 0; i--)
        if (ev[i].type === 'dodge' && ev[i].id === ME) ev.splice(i, 1);
    }
    observeMatch();
    world.handleEvents(W.state, true);
    W.acc = 0;
    // input is read ONCE per send tick (readInput consumes the dodge press); prediction reuses this copy until the next one
    if (!W.state.over) {
      const inp = readInput();
      ctx.net.send(inp);
      pin.mx = inp.mx;
      pin.my = inp.my;
      pin.ax = inp.ax;
      pin.ay = inp.ay;
      pin.ap = inp.ap;
      pin.draw = inp.draw;
      pin.dodge = inp.dodge;
      pinOk = true;
    } else pinOk = false;
    tickTension(W.state);
  }

  function readInput() {
    const {
      f,
      r
    } = input.readMoveAxes(), c = Math.cos(look.yaw), s = Math.sin(look.yaw);
    // Keep strafing relative to the view. The last displayed shot supplies
    // both the solo simulation and the multiplayer release packet.
    const tap = input.consumeRelease();
    const me = tap && W.state?.players.find(p => p.id === ME);
    const aim = me && W.guide ?
      W.guide.solve(camera, me.x, me.y, 0, me.bow, Sim.arrowSurface, W.state, me) :
      W.guide?.aim;
    return {
      mx: c * f - s * r,
      my: s * f + c * r,
      ax: aim?.ax ?? c,
      ay: aim?.ay ?? s,
      ap: aim?.pitch ?? look.pitch,
      tap,
      draw: !tap && input.isDrawHeld(),
      dodge: input.consumeDodge(),
      ultimate: !W.dragonTest && input.consumeUltimate()
    };
  }
  // Local preview only. Release via the regular shot path without a mouse click.
  function previewInput(me, cmd) {
    if (!me.alive) {
      previewTicks = 0;
      waitForMouseUp = false;
      input.consumeUltimate();
      return;
    }
    if (W.state.tick + 1 < me.nextShotTick) {
      input.consumeUltimate();
      previewTicks = 0;
      if (!cmd.draw) waitForMouseUp = false;
      return;
    }
    if (waitForMouseUp) cmd.tap = 0;
    if (!cmd.draw) waitForMouseUp = false;
    if (waitForMouseUp) cmd.draw = false;
    const previewCycle = Math.ceil((me.bow.drawFull + .05) / CFG.TICK) + 1;
    if (me.dodgeT > 0 || (cmd.dodge && me.dodgeCd <= 0)) {
      if (previewTicks) previewTicks = previewCycle;
      return;
    }
    // Q runs a complete auto-shot. A manual draw in this preview must
    // also stay powered, including clicks after a Q release.
    const quick = previewTicks > 0 || input.consumeUltimate(true);
    cmd.ultimate = quick || cmd.draw || me.drawing || !!cmd.tap;
    if (!quick) return;
    if (!previewTicks) previewTicks = previewCycle;
    if (cmd.draw) waitForMouseUp = true;
    if (previewTicks === 1 && me.drawing) {
      const aim = W.guide.solve(camera, me.x, me.y, 1, me.bow, Sim.arrowSurface, W.state, me);
      cmd.ax = aim.ax;
      cmd.ay = aim.ay;
      cmd.ap = aim.pitch;
      cmd.draw = false;
      previewTicks = 0;
    } else {
      cmd.draw = true;
      if (previewTicks > 1) previewTicks--;
    }
  }

  function observeMatch() {
    // Save the reward alongside the summary. Leaving during the victory
    // animation may cancel the results screen but must not lose the coins.
    if (W.state.over && !W.resultsShown) {
      W.resultsShown = true;
      const tok = matchToken,
        rewards = matchRewards(W.state, ME);
      if (rewards.total > 0) profile.addCoins(rewards.total, W.online ? 'coop' : 'war');
      setTimeout(() => {
        if (tok !== matchToken || !W.state) return;
        W.running = false;
        finishMatch(rewards);
      }, END_MOMENT_MS);
    }
    runs.observe(W.state);
  }

  function finishMatch(rewards) {
    const st = W.state;
    if (!st) return;
    if (unTick) {
      unTick();
      unTick = null;
    }
    const rows = rankPlayers(st).map((p, i) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      kills: p.kills,
      deaths: p.deaths,
      place: i + 1,
      me: p.id === ME,
      team: p.team,
      bot: !!p.bot
    }));
    if (st.mode === 'team') {
      const me = st.players.find(p => p.id === ME),
        wt = st.winnerTeam === undefined ? null : st.winnerTeam;
      const teams = TEAMS.map(t => ({
        team: t.id,
        name: t.name,
        color: t.color,
        kills: st.teamKills[t.id],
        won: wt === t.id
      }));
      bus.emit('war:over', {
        mode: 'team',
        online: !!W.online,
        won: !!me && wt === me.team,
        winnerTeam: wt,
        teams,
        rows,
        rewards,
        coins: profile.get().coins
      });
    } else bus.emit('war:over', {
      won: rows[0].id === ME,
      rows,
      rewards,
      coins: profile.get().coins,
      online: !!W.online
    });
  }

  function update(dt) {
    if (W.online) { // co-op: the room owns the clock; render NET_DELAY behind it from the snapshot buffer
      if (!W.state) return;
      // hit-stop is visual only online (fx slow down through feel.timeScale()): it never touches the interpolation clock
      // or your predicted movement (the room never pauses, and a held clock would have to jump to catch up)
      if (W.hitStop > 0) W.hitStop = Math.max(0, W.hitStop - dt);
      tickClock(dt);
      if (W.endT >= 0) W.endT += dt; // slow-mo online = visuals only (world.js particles/fx), never the room clock
      const alpha = snapN ? netFrame(W.state, dt) : 1;
      world.syncWorld(W.state, alpha, dt, W.running);
      cam.updateCamera(alpha, dt);
      return;
    }
    const s = W.running ? W.state : W.demo;
    if (!s) return;
    if (W.running) {
      // Hit-stop: on impactful hits the local match runs at 8% speed for a few dozen ms (feel.js tiers).
      // Local-only: online this becomes a visual-only freeze (the server clock can't stop).
      // Kill slow-mo (feel.slowmo) works the same way: the local clock runs slower; the sim code itself is untouched.
      const sdt = dt * timeScale();
      if (W.hitStop > 0) W.hitStop = Math.max(0, W.hitStop - dt);
      tickClock(dt);
      if (W.endT >= 0) W.endT += dt;
      W.acc += sdt;
      while (W.acc >= CFG.TICK) {
        const cmd = readInput();
        const preview = W.dragonTest && W.state.players.find(p => p.id === ME);
        if (preview) previewInput(preview, cmd);
        Sim.step(W.state, {
          [ME]: cmd
        });
        if (W.state.showcase) stepShowcase(W.state);
        if (preview) {
          preview.ult = CFG.ULT_MAX;
          if (preview.drawing) preview.drawT = preview.bow.drawFull;
        }
        observeMatch();
        world.handleEvents(W.state, true);
        W.acc -= CFG.TICK;
        if (W.state.over) break;
      }
      tickTension(W.state);
    } else {
      W.acc += dt;
      while (W.acc >= CFG.TICK) {
        Sim.step(W.demo, {});
        world.handleEvents(W.demo, false);
        W.acc -= CFG.TICK;
        if (W.demo.over) {
          startDemo();
          break;
        }
      }
    }
    const alpha = clamp(W.acc / CFG.TICK, 0, 1);
    world.syncWorld(W.running ? W.state : W.demo, alpha, dt, W.running);
    cam.updateCamera(alpha, dt);
  }

  function enter(opts = {}) {
    input.setTouchButtons({
      fire: fireBtn,
      dodge: dodgeBtn,
      ultimate: ultimateBtn
    });
    if (opts.online) startOnline(opts);
    else startMatch(opts);
  }

  function exit() {
    runs.end('left');
    // leaving the war mode mid co-op match (pause -> town/menu) frees the seat; a bot plays on for you
    // (deferred: net:end arrives after main has switched modes, so main doesn't switch again from inside setMode)
    // Only while THIS match is still running: from the results screen a new room's net:start re-enters war (war -> war),
    // and isOnline() is then already true for the NEW match, which must not be left (play-test 2026-12-09).
    if (W.online && !(W.state && W.state.over) && ctx.net && ctx.net.isOnline()) setTimeout(() => ctx.net.leave(), 0);
    if (unTick) {
      unTick();
      unTick = null;
    }
    matchToken++;
    W.running = false;
    W.state = null;
    W.demo = null;
    W.online = false;
    W.room = null;
    netReset();
    world.clearWorld();
    cam.hideFp();
    clearHud();
    input.setTouchButtons({});
  }

  function resize(w, h) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  return {
    scene,
    camera,
    enter,
    exit,
    startDemo,
    stopDemo,
    startMatch,
    update,
    afterRender: drawHud,
    resize,
    isRunning: () => W.running,
    getState: () => W.state
  };
}