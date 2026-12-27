// Everything that moves on the table: tiles, sparks, confetti, thrown things. Three layers: the table (drawn once), the
// tiles, and the effects above the names. Frames are only drawn while something moves.
import { bakeSet, bakeTable, canvas, tilePicture, LIP } from './bake.js';
import { layout, bounds } from './layout.js';
import { THINGS } from './chars.js';

const Q = Math.PI / 2, TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const EASE = {
  out: (k) => 1 - (1 - k) ** 3,
  inOut: (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2),
  land: (k) => { const s = 1.35, q = k - 1; return 1 + (s + 1) * q ** 3 + s * q * q; }, // a little too far and back
};

export function createScene({ table, tiles: tileLayer, fx: fxLayer, sound }) {
  const g = tileLayer.getContext('2d'), f = fxLayer.getContext('2d');
  let w = 0, h = 0, dpr = 1, place = null, look = { skin: null, table: null }, set = null, extra = null, setKey = '', tableKey = '';
  let all = [], view = null, line = { tiles: [], ends: {} }, still = false, calm = false;
  const cam = { x: 0, y: 0, u: 40, tx: 0, ty: 0, tu: 40, live: false };
  let bits = [], things = [], shake = 0, busy = false, last = 0, hover = null, drag = null, picked = null, tray = false, hint = 0, spin = null;
  let on = { play() {}, draw() {}, pick() {} };

  // ---------------------------------------------------------------- pictures
  function blurred(cw, ch, U, color, blur, grow = 0) { // a soft tile shape: shadow or glow
    const pad = Math.ceil(blur * 2.2 + grow), k = canvas(cw + pad * 2, ch + pad * 2), c = k.getContext('2d'), e = U * 0.028;
    c.shadowColor = color; c.shadowBlur = blur; c.shadowOffsetX = 4000; c.fillStyle = '#000';
    c.beginPath(); c.roundRect(pad + e - grow - 4000, pad + e - grow, cw - 2 * e + 2 * grow, ch - 2 * e + 2 * grow, U * 0.17 + grow); c.fill();
    return Object.assign(k, { pad });
  }
  function dark(blank) { const k = canvas(blank.width, blank.height), c = k.getContext('2d'); c.drawImage(blank, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#1d0a40'; c.fillRect(0, 0, k.width, k.height); return k; }
  function bake() {
    if (!place || !look.skin) return;
    const unit = Math.round(clamp(place.handU * dpr, 24, 190)), key = look.skin.id + unit;
    if (key !== setKey) {
      setKey = key;
      set = bakeSet(look.skin, unit);
      const U = set.unit;
      extra = [0, 1].map((lying) => {
        const [cw, ch] = lying ? [2 * U, U] : [U, 2 * U];
        return { shadow: blurred(cw, ch, U, 'rgba(0,0,0,.62)', U * 0.10), far: blurred(cw, ch, U, 'rgba(0,0,0,.42)', U * 0.26), glow: blurred(cw, ch, U, 'rgba(255,214,98,1)', U * 0.15, U * 0.03), dark: dark(set.blank[lying]) };
      });
    }
    const tk = [look.table.id, w, h, dpr, JSON.stringify(place.box)].join();
    if (tk !== tableKey) { tableKey = tk; const k = bakeTable(w, h, dpr, place.box, look.table); table.width = k.width; table.height = k.height; table.getContext('2d').drawImage(k, 0, 0); }
  }

  // ---------------------------------------------------------------- tiles
  let serial = 0;
  const make = (t, zone, more) => { const s = { id: ++serial, t, zone, x: 0, y: 0, a: 0, s: 30, face: t === null ? 0 : 1, tf: t === null ? 0 : 1, alpha: 1, lift: 0, up: 0, ox: 0, oy: 0, glow: 0, dim: 0, slot: 0, seat: -1, wild: Math.random(), move: null, ...more }; all.push(s); return s; };
  const inZone = (zone, seat) => all.filter((s) => s.zone === zone && (seat === undefined || s.seat === seat)).sort((a, b) => a.slot - b.slot);
  const seatSpot = (seat) => place.seats[(seat - (view.me < 0 ? 0 : view.me) + view.players) % view.players];

  function handSpots(n) {
    const r = place.hand, gap = 1.1;
    let rows = 1, u = Math.min(place.handU, r.w / (n * gap));
    if (n > 7 && u < place.handU * 0.72) { const two = Math.min(r.w / (Math.ceil(n / 2) * gap), r.h / 4.2); if (two > u) { rows = 2; u = two; } }
    const per = Math.ceil(n / rows);
    return { u, at: (i) => { const row = Math.floor(i / per), count = row === rows - 1 ? n - per * (rows - 1) : per, c = (i % per) - (count - 1) / 2; return { x: r.x + r.w / 2 + c * u * gap, y: rows === 1 ? r.y + r.h - u * 1.02 : r.y + r.h - u * 1.02 - (rows - 1 - row) * u * 2.12, a: 0 }; } };
  }
  function traySpots(n) {
    const r = place.tray, gap = 1.16;
    let best = null;
    for (let rows = 1; rows <= 6; rows++) { const per = Math.ceil(n / rows), u = Math.min(r.w / (per * gap), r.h / (rows * 2.16), place.handU * 0.9); if (!best || u > best.u + 0.5) best = { u, rows, per }; }
    const { u, rows, per } = best, wide = per * u * gap, high = rows * u * 2.16;
    return { u, box: { x: r.x + r.w / 2 - wide / 2, y: r.y + r.h / 2 - high / 2, w: wide, h: high }, at: (i) => { const row = Math.floor(i / per), count = Math.min(per, n - row * per); return { x: r.x + r.w / 2 + ((i % per) - (count - 1) / 2) * u * gap, y: r.y + r.h / 2 + (row - (rows - 1) / 2) * u * 2.16, a: 0 }; } };
  }
  const trayBox = () => { const n = all.filter((s) => s.zone === 'bones').length; return n ? traySpots(n) : null; };
  // Where a tile wants to be now. Board tiles hang on the camera, all others on the places of the screen
  let cache = {};
  function goal(s) {
    if (s.zone === 'board') return { x: cam.x + s.bx * cam.u, y: cam.y + s.by * cam.u, a: s.br * Q, s: cam.u };
    if (s.zone === 'hand') { const { u, at } = cache.hand ??= handSpots(all.filter((x) => x.zone === 'hand').length), p = at(s.slot); return { x: p.x, y: p.y - s.up * u * 0.3, a: 0, s: u }; }
    if (s.zone === 'bones') {
      if (tray) { const { u, at } = cache.tray ??= traySpots(all.filter((x) => x.zone === 'bones').length); return { ...at(s.slot), s: u * (1 + s.up * 0.1) }; }
      const p = place.pile, u = p.u, k = s.slot, col = k % 3, row = Math.floor(k / 3); // a loose heap
      return { x: p.x + (col - 1) * u * 0.62 + (s.wild - 0.5) * u * 0.5, y: p.y - row * u * 0.17 + (((s.wild * 7) % 1) - 0.5) * u * 0.55, a: ((s.wild * 13) % 1 - 0.5) * 0.7 + (col - 1) * 0.12, s: u };
    }
    if (s.zone === 'fan') { const p = seatSpot(s.seat), n = view.counts[s.seat], stepX = Math.min(p.fan.u * 0.78, p.fan.w / Math.max(1, n)), c = s.slot - (n - 1) / 2; return { x: p.fan.x + c * stepX, y: p.fan.y + c * c * p.fan.u * 0.018, a: c * 0.035, s: p.fan.u }; }
    if (s.zone === 'mess') { const p = place.play, k = spin ? (performance.now() - spin.t0) / 1000 : 0, a = s.wild * TAU + k * (2.2 + s.wild * 2.4) * (s.slot % 2 ? 1 : -1), r = (0.25 + 0.75 * ((s.wild * 9) % 1)); return { x: p.x + p.w / 2 + Math.cos(a) * r * Math.min(p.w * 0.36, place.handU * 6), y: p.y + p.h / 2 + Math.sin(a) * r * Math.min(p.h * 0.36, place.handU * 4), a: a * 1.3 + s.wild * 6, s: place.messU }; }
    return { x: s.x, y: s.y, a: s.a, s: s.s };
  }
  function send(s, { dur = 420, delay = 0, arc = 0.5, ease = 'out', done } = {}) { // starts a flight from here to the goal
    if (still || calm) dur = Math.min(dur, still ? 0 : 160);
    s.move = { t0: performance.now() + (still ? 0 : delay), dur: Math.max(1, dur), x: s.x, y: s.y, a: s.a, s: s.s, arc, ease, done, face: s.face };
    wake();
    return new Promise((ok) => (s.move.ok = ok));
  }
  const jump = (s) => { const t = goal(s); Object.assign(s, { x: t.x, y: t.y, a: t.a, s: t.s, face: s.tf, move: null, lift: 0 }); };
  function renumber(zone, seat) { inZone(zone, seat).forEach((s, i) => (s.slot = i)); cache = {}; }

  // ---------------------------------------------------------------- the line and the camera
  const tall = () => place.play.h > place.play.w * 0.95;
  const turnTall = (p) => (tall() ? { ...p, x: p.y, y: p.x, r: 3 - p.r, ...(p.x2 === undefined ? {} : { x2: p.y2, y2: p.x2, r2: 3 - p.r2 }) } : p);
  function plan(list) {
    const { w: pw, h: ph } = place.play, ratio = Math.max(pw, ph) / Math.min(pw, ph), L = layout(list, clamp(5.3 * Math.sqrt(ratio), 6, 10));
    return { tiles: L.tiles.map(turnTall), ends: Object.fromEntries(Object.entries(L.ends).map(([k, p]) => [k, turnTall(p)])) };
  }
  function aim(now) {
    const b = bounds(line, view?.phase === 'play'), p = place.play, m = 0.3, bw = b.x1 - b.x0 + 2 * m, bh = b.y1 - b.y0 + 2 * m;
    cam.tu = Math.min(p.w / bw, p.h / bh, place.boardU);
    const mid = (a, z, at, size) => { const free = size / 2 / cam.tu; return at + size / 2 + clamp(0, z + m - free, a - m + free) * -cam.tu; }; // stay in the middle as long as everything fits
    cam.tx = mid(b.x0, b.x1, p.x, p.w); cam.ty = mid(b.y0, b.y1, p.y, p.h);
    if (now || still || !cam.live) { cam.x = cam.tx; cam.y = cam.ty; cam.u = cam.tu; cam.live = true; }
  }
  function relay(list, { instant = false } = {}) { // sets the tiles of the line; those that have to move glide
    line = plan(list);
    const have = inZone('board');
    line.tiles.forEach((p, i) => {
      const s = have[i];
      if (!s) return;
      if (s.bx !== p.x || s.by !== p.y || s.br !== p.r) {
        const first = s.bx === undefined;
        Object.assign(s, { bx: p.x, by: p.y, br: p.r });
        if (!first && !instant && !s.move) send(s, { dur: 520, arc: 0.12, ease: 'inOut' });
      }
    });
    aim(instant);
  }

  // ---------------------------------------------------------------- what the game asks for
  function snap(v) { // shows a view at once, without any flight
    view = v; all = []; cache = {}; tray = false; picked = null; drag = null; spin = null;
    if (!v) { wake(); return; }
    v.line.forEach(([t], i) => make(t, 'board', { slot: i }));
    relay(v.line, { instant: true });
    v.hand.forEach((t, i) => make(t, 'hand', { slot: i }));
    v.counts.forEach((n, s) => { if (s !== v.me) for (let i = 0; i < n; i++) make(null, 'fan', { slot: i, seat: s }); });
    for (let i = 0; i < v.bones; i++) make(null, 'bones', { slot: i });
    all.forEach(jump);
    wake();
  }
  async function deal(v) { // wash the bones, then deal them around
    snap(null); view = v; line = plan(v.line); cam.live = false; aim(true);
    const total = v.counts.reduce((a, b) => a + b, 0) + v.bones;
    for (let i = 0; i < total; i++) make(null, 'mess', { slot: i });
    spin = { t0: performance.now() };
    all.forEach((s) => { jump(s); s.x += (s.wild - 0.5) * w * 0.3; s.y -= h * 0.9; send(s, { dur: 420, delay: s.slot * 7, arc: 1.2 }); });
    if (!still) { sound.play('shuffle'); await pause(calm ? 260 : 980); }
    if (view !== v) return;
    const pool = inZone('mess'), size = Math.max(...v.counts), waits = [];
    let k = 0;
    for (let i = 0; i < size; i++) for (let q = 0; q < v.players; q++) {
      const seat = (v.turn + q) % v.players, s = pool.pop();
      if (i >= v.counts[seat] || !s) { if (s) pool.push(s); continue; }
      s.slot = i;
      if (seat === v.me) { s.zone = 'hand'; s.t = v.hand[i]; s.tf = 1; } else { s.zone = 'fan'; s.seat = seat; }
      cache = {};
      waits.push(send(s, { dur: 380, delay: k * 34, arc: 1.1, done: () => k && sound.play('deal') })); k++;
    }
    pool.forEach((s, i) => { s.zone = 'bones'; s.slot = i; waits.push(send(s, { dur: 420, delay: k * 34 + i * 10, arc: 0.7 })); });
    spin = null;
    await Promise.all(waits);
  }
  // Somebody lays a tile. My own may already lie there, because I put it there myself
  async function lay(v, seat, t, arm) {
    const mine = seat === v.me, at = v.line.length - 1;
    let s = all.find((x) => x.zone === 'board' && x.slot === at && x.t === t);
    view = v;
    if (!s) {
      s = mine ? all.find((x) => x.zone === 'hand' && x.t === t) : inZone('fan', seat)[Math.floor(Math.random() * inZone('fan', seat).length)];
      s ??= make(t, 'fan', { x: seatSpot(seat).x, y: seatSpot(seat).y, s: 20, seat });
      put(s, t, at, seat, v.line);
    }
    if (s.move) await new Promise((ok) => { const { ok: before } = s.move; s.move.ok = () => { before?.(); ok(); }; });
  }
  function put(s, t, at, seat, list) {
    const from = s.zone;
    Object.assign(s, { t, zone: 'board', slot: at, tf: 1, seat: -1, up: 0, glow: 0, dim: 0, bx: undefined });
    renumber(from, from === 'fan' ? seat : undefined);
    relay(list);
    const heavy = t % 10 === Math.floor(t / 10);
    s.a = s.a % TAU;
    send(s, { dur: from === 'fan' ? 520 : 330, arc: from === 'fan' ? 1.5 : 0.7, ease: 'inOut', done: () => land(s, heavy) });
  }
  function land(s, heavy) {
    sound.play(heavy ? 'slam' : 'clack');
    if (heavy) shake = 1;
    dust(s, heavy ? 16 : 9);
    for (const o of all) if (o.zone === 'board' && o !== s) { const dx = o.x - s.x, dy = o.y - s.y, d = Math.hypot(dx, dy) / cam.u; if (d < 3.4) { o.ox += (dx / d / cam.u) * (3.4 - d) * 1.6; o.oy += (dy / d / cam.u) * (3.4 - d) * 1.6; } } // the neighbours feel it
  }
  async function take(v, seat, i) { // a tile from the boneyard
    view = v;
    const pool = inZone('bones'), mine = seat === v.me, s = pool.find((x) => x.taken) ?? pool[Math.min(i, pool.length - 1)];
    if (!s) return;
    s.taken = false; s.up = 0;
    if (mine) { s.zone = 'hand'; s.t = v.hand[v.hand.length - 1]; s.tf = 1; s.slot = v.hand.length - 1; } else { s.zone = 'fan'; s.seat = seat; s.slot = v.counts[seat] - 1; }
    renumber('bones'); cache = {};
    sound.play('slide');
    await send(s, { dur: mine ? 460 : 340, arc: 1.2, ease: 'inOut', done: () => sound.play('deal') });
  }
  function openTray(open) {
    if (tray === open) return;
    tray = open; cache = {};
    inZone('bones').forEach((s) => send(s, { dur: 420, delay: s.slot * (open ? 9 : 5), arc: 0.6, ease: open ? 'land' : 'out' }));
    if (open) sound.play('slide');
  }

  // ---------------------------------------------------------------- small effects
  const soft = (() => { const k = canvas(64, 64), c = k.getContext('2d'), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); return k; })();
  const spark = (() => { const k = canvas(48, 48), c = k.getContext('2d'); c.translate(24, 24); const r = c.createRadialGradient(0, 0, 0, 0, 0, 24); r.addColorStop(0, '#fffbe0'); r.addColorStop(0.3, '#ffd75a'); r.addColorStop(1, 'rgba(255,170,30,0)'); c.fillStyle = r; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8, q = i % 2 ? 5 : 24; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); return k; })();
  const bit = (b) => { if (bits.length < 420) bits.push({ age: 0, life: 0.8, vx: 0, vy: 0, size: 10, grow: 0, drag: 2, fall: 0, a: 0, va: 0, layer: f, ...b }); wake(); };
  function dust(s, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (0.8 + Math.random() * 1.6) * cam.u; bit({ kind: 'soft', x: s.tx ?? goal(s).x, y: goal(s).y, vx: Math.cos(a) * v * 1.6, vy: Math.sin(a) * v, size: cam.u * 0.35, grow: cam.u * 0.9, life: 0.55, peak: 0.16, layer: g, drag: 4 }); } }
  function sparks(x, y, n = 18, power = 260) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = power * (0.3 + Math.random()); bit({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.3, fall: 420, size: 9 + Math.random() * 15, life: 0.6 + Math.random() * 0.5, va: 4 * (Math.random() - 0.5) }); } }
  const COLORS = ['#ffcf4a', '#ff5a7a', '#4fd08a', '#4fb4ff', '#b07aff', '#ff9a3c', '#ffffff'];
  function confetti(n = 150) {
    if (calm) n = 30;
    for (let i = 0; i < n; i++) { const left = i % 2; bit({ kind: 'paper', color: COLORS[i % COLORS.length], x: left ? -10 : w + 10, y: h * (0.55 + Math.random() * 0.3), vx: (left ? 1 : -1) * w * (0.25 + Math.random() * 0.75), vy: -h * (0.7 + Math.random() * 0.9), fall: h * 1.15, drag: 1.1, size: 7 + Math.random() * 8, life: 2.6 + Math.random() * 1.4, a: Math.random() * 6, va: (Math.random() - 0.5) * 14, wob: Math.random() * 6 }); }
  }
  function score(text, from, to, big) { // golden points that rise and fly to the plate of the player
    const size = Math.round((big ? 62 : 46) * clamp(Math.min(w, h) / 620, 0.62, 1.15)), k = canvas(size * (text.length * 0.8 + 1.4) * dpr, size * 1.9 * dpr), c = k.getContext('2d');
    c.scale(dpr, dpr); c.font = `800 ${size}px "Baloo Bhaijaan 2", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const x = k.width / dpr / 2, y = k.height / dpr / 2, r = c.createLinearGradient(0, y - size * 0.4, 0, y + size * 0.4); r.addColorStop(0, '#fff7c2'); r.addColorStop(0.5, '#ffd24a'); r.addColorStop(1, '#f59a1c');
    c.lineWidth = size * 0.24; c.strokeStyle = '#4a1c06'; c.strokeText(text, x, y + size * 0.05); c.lineWidth = size * 0.13; c.strokeStyle = '#7d3208'; c.strokeText(text, x, y); c.fillStyle = r; c.fillText(text, x, y);
    sparks(from.x, from.y, big ? 30 : 18);
    return new Promise((ok) => { things.push({ kind: 'score', pic: k, sw: k.width / dpr, sh: k.height / dpr, x: from.x, y: from.y, from, to, t0: performance.now(), dur: calm ? 700 : 1250, done: ok }); wake(); });
  }
  const pics = {};
  function picture(name) { if (!pics[name]) { const i = new Image(); i.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(THINGS[name].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" ')); pics[name] = i; } return pics[name]; }
  Object.keys(THINGS).forEach(picture);
  function toss(name, from, to, size) {
    if (!THINGS[name] || things.length > 12) return Promise.resolve();
    sound.play('whoosh');
    return new Promise((ok) => { things.push({ kind: 'thing', name, pic: picture(name), from, to, size, t0: performance.now(), dur: 720, done: () => { hit(name, to, size); ok(); } }); wake(); });
  }
  function hit(name, at, size) {
    if (name === 'tomato') { sound.play('splat'); things.push({ kind: 'splat', at, size, t0: performance.now(), dur: 3200, drops: Array.from({ length: 9 }, () => [Math.random() * TAU, 0.35 + Math.random() * 0.35, 0.09 + Math.random() * 0.14]) }); for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, v = 90 + Math.random() * 220; bit({ kind: 'blob', color: i % 3 ? '#e32c26' : '#ffb84a', x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, fall: 720, size: 4 + Math.random() * 7, life: 0.7 }); } }
    if (name === 'slipper') { sound.play('slap'); sparks(at.x, at.y, 10, 200); things.push({ kind: 'dizzy', at, size, t0: performance.now(), dur: 2400 }); }
    if (name === 'rose' || name === 'tea') { sound.play(name === 'rose' ? 'love' : 'sip'); things.push({ kind: 'stay', pic: picture(name), at, size, t0: performance.now(), dur: 2400 }); if (name === 'rose') for (let i = 0; i < 9; i++) bit({ kind: 'heart', x: at.x + (Math.random() - 0.5) * size, y: at.y, vx: (Math.random() - 0.5) * 60, vy: -60 - Math.random() * 90, size: 9 + Math.random() * 12, life: 1.5, drag: 0.6 }); }
    wake();
  }

  // ---------------------------------------------------------------- drawing
  function drawTile(c, s, { shade = true } = {}) {
    const q = Math.round(s.a / Q), rest = s.a - q * Q, turn = ((q % 4) + 4) % 4, lying = turn % 2, flipped = s.face < 0.5, pic = tilePicture(set, flipped ? null : s.t, turn), k = s.s / set.unit, e = extra[lying];
    const squeeze = Math.max(0.04, Math.abs(Math.cos(Math.PI * clamp(s.face, 0, 1)))), high = 1 + s.lift * 0.10;
    c.globalAlpha = s.alpha;
    if (shade) { const sh = s.lift > 0.15 ? e.far : e.shadow, d = s.s * (0.05 + s.lift * 0.42); c.setTransform(dpr, 0, 0, dpr, (s.x + s.ox) * dpr, (s.y + s.oy) * dpr); c.rotate(rest); c.scale(k * squeeze * high, k * high); c.drawImage(sh, -sh.width / 2 + (d * 0.55) / k, -sh.height / 2 + (d + s.s * 0.03) / k); }
    c.setTransform(dpr, 0, 0, dpr, (s.x + s.ox) * dpr, (s.y + s.oy - s.lift * s.s * 0.16) * dpr); c.rotate(rest); c.scale(k * squeeze * high, k * high);
    if (s.glow > 0.01) { c.globalAlpha = s.alpha * s.glow; c.drawImage(e.glow, -e.glow.width / 2, -e.glow.height / 2); c.globalAlpha = s.alpha; }
    c.drawImage(pic, -pic.width / 2, -pic.height / 2);
    if (s.dim > 0.01) { c.globalAlpha = s.dim * 0.44; c.drawImage(e.dark, -pic.width / 2, -pic.height / 2); }
    c.globalAlpha = 1;
  }
  const targets = () => (picked ? picked.arms : drag?.live ? drag.arms : []);
  const spot = (arm, t) => { const e = line.ends[arm]; if (!e) return null; const dbl = t % 10 === Math.floor(t / 10); return { x: cam.x + (dbl ? e.x2 : e.x) * cam.u, y: cam.y + (dbl ? e.y2 : e.y) * cam.u, r: dbl ? e.r2 : e.r }; };
  function drawPlaces(now) {
    const s = picked?.sprite ?? drag?.sprite;
    if (!s) return;
    for (const arm of targets()) {
      const p = spot(arm, s.t), near = drag?.live && drag.arm === arm, k = 0.5 + 0.5 * Math.sin(now / 190), u = cam.u, [bw, bh] = p.r % 2 ? [2 * u, u] : [u, 2 * u], e = extra[p.r % 2], z = (u / set.unit) * (near ? 1.06 : 1 + 0.02 * k);
      g.setTransform(dpr, 0, 0, dpr, p.x * dpr, p.y * dpr);
      g.save(); g.scale(z, z); g.globalAlpha = near ? 1 : 0.55 + 0.35 * k; g.drawImage(e.glow, -e.glow.width / 2, -e.glow.height / 2); g.restore();
      g.globalAlpha = 1; g.beginPath(); g.roundRect(-bw / 2 + 2, -bh / 2 + 2, bw - 4, bh - 4, u * 0.17); g.fillStyle = near ? 'rgba(255,232,150,.55)' : 'rgba(20,60,40,.55)'; g.fill();
      g.lineWidth = Math.max(2, u * 0.05); g.strokeStyle = '#ffe28a'; g.setLineDash([u * 0.17, u * 0.12]); g.lineDashOffset = -now / 40; g.stroke(); g.setLineDash([]);
    }
  }
  const byDepth = (a, b) => a.y - b.y || a.x - b.x;
  function draw(now) {
    const jx = shake > 0.01 && !calm ? Math.sin(now / 18) * shake * 3.4 : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tileLayer.width, tileLayer.height);
    tileLayer.style.transform = jx ? `translate(${jx.toFixed(2)}px,${(Math.cos(now / 14) * shake * 2.2).toFixed(2)}px)` : '';
    if (!set || !place) return;
    const flying = [], lying = [], heap = [], hand = [];
    for (const s of all) (s === drag?.sprite && drag.live ? flying : s.move ? flying : s.zone === 'board' || s.zone === 'fan' || s.zone === 'mess' ? lying : s.zone === 'bones' ? heap : hand).push(s);
    g.imageSmoothingQuality = 'high';
    lying.sort((a, b) => (a.zone === 'mess' ? a.slot - b.slot : a.zone === b.zone && a.zone === 'fan' ? a.slot - b.slot : byDepth(a, b)));
    // First all shadows of the line, then its tiles, so that no tile throws a shadow on its neighbour
    for (const s of lying) if (s.zone === 'board') { const lie = ((Math.round(s.a / Q) % 2) + 2) % 2, e = extra[lie].shadow, k = s.s / set.unit; g.setTransform(dpr * k, 0, 0, dpr * k, (s.x + s.ox) * dpr, (s.y + s.oy) * dpr); g.drawImage(e, -e.width / 2 + set.unit * 0.035, -e.height / 2 + set.unit * 0.09); }
    drawBits(g);
    drawPlaces(now);
    for (const s of lying) drawTile(g, s, { shade: s.zone !== 'board' });
    if (tray) { const t = trayBox(); if (t) { const m = 14, b = t.box; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.beginPath(); g.roundRect(b.x - m, b.y - m, b.w + 2 * m, b.h + 2 * m, 22); g.fillStyle = 'rgba(14,8,26,.62)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,214,110,.75)'; g.stroke(); } }
    heap.sort((a, b) => a.slot - b.slot).forEach((s) => drawTile(g, s));
    hand.sort((a, b) => a.slot - b.slot).forEach((s) => drawTile(g, s));
    flying.sort((a, b) => a.lift - b.lift).forEach((s) => drawTile(g, s));
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  }
  function drawBits(c) {
    for (const b of bits) {
      if (b.layer !== c) continue;
      const k = b.age / b.life, fade = k < 0.12 ? k / 0.12 : 1 - Math.max(0, (k - 0.45) / 0.55), z = b.size + b.grow * k;
      c.globalAlpha = clamp(fade * (b.peak ?? 1), 0, 1);
      c.setTransform(dpr, 0, 0, dpr, b.x * dpr, b.y * dpr);
      if (b.a) c.rotate(b.a);
      if (b.kind === 'soft') c.drawImage(soft, -z / 2, -z / 2, z, z);
      else if (b.kind === 'spark') c.drawImage(spark, -z / 2, -z / 2, z, z);
      else if (b.kind === 'paper') { c.fillStyle = b.color; c.scale(1, Math.cos(b.age * 9 + b.wob)); c.fillRect(-z / 2, -z / 3.4, z, z / 1.7); } else if (b.kind === 'blob') { c.fillStyle = b.color; c.beginPath(); c.arc(0, 0, z / 2, 0, TAU); c.fill(); } else if (b.kind === 'heart') { c.fillStyle = '#ff5f86'; c.beginPath(); c.moveTo(0, z * 0.45); c.bezierCurveTo(-z * 0.9, -z * 0.15, -z * 0.35, -z * 0.7, 0, -z * 0.22); c.bezierCurveTo(z * 0.35, -z * 0.7, z * 0.9, -z * 0.15, 0, z * 0.45); c.fill(); }
    }
    c.globalAlpha = 1;
  }
  let fxDirty = false;
  function drawFx(now) {
    const any = things.length || bits.some((b) => b.layer === f);
    if (!any && !fxDirty) return;
    f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, fxLayer.width, fxLayer.height);
    fxDirty = !!any;
    drawBits(f);
    for (const t of things) {
      const k = clamp((now - t.t0) / t.dur, 0, 1);
      if (t.kind === 'score') {
        const rise = EASE.land(clamp(k / 0.28, 0, 1)), fly = EASE.inOut(clamp((k - 0.5) / 0.5, 0, 1)), x = mix(t.from.x, t.to.x, fly), y = mix(t.from.y - 34 * rise, t.to.y, fly) - Math.sin(fly * Math.PI) * 30, z = Math.max(0.01, rise) * mix(1, 0.42, fly);
        f.globalAlpha = k > 0.94 ? (1 - k) / 0.06 : 1; f.setTransform(dpr * z, 0, 0, dpr * z, x * dpr, y * dpr); f.drawImage(t.pic, -t.sw / 2, -t.sh / 2, t.sw, t.sh);
      } else if (t.kind === 'thing') {
        const x = mix(t.from.x, t.to.x, k), y = mix(t.from.y, t.to.y, k) - Math.sin(k * Math.PI) * Math.min(170, h * 0.24), z = t.size * (0.85 + Math.sin(k * Math.PI) * 0.35);
        f.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr); f.rotate(t.name === 'tea' ? Math.sin(k * 9) * 0.2 : t.name === 'rose' ? k * TAU : k * TAU * 2); f.drawImage(t.pic, -z / 2, -z / 2, z, z);
      } else if (t.kind === 'stay') {
        const z = t.size * (k < 0.12 ? EASE.land(k / 0.12) : 1); f.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1; f.setTransform(dpr, 0, 0, dpr, (t.at.x + t.size * 0.35) * dpr, (t.at.y + t.size * 0.25) * dpr); f.rotate(Math.sin(now / 240) * 0.08); f.drawImage(t.pic, -z / 2, -z / 2, z, z);
      } else if (t.kind === 'splat') {
        const z = t.size * EASE.land(clamp(k / 0.05, 0, 1)); f.globalAlpha = 0.95 * (k > 0.7 ? (1 - k) / 0.3 : 1); f.setTransform(dpr, 0, 0, dpr, t.at.x * dpr, (t.at.y + t.size * 0.16 * k) * dpr);
        f.fillStyle = '#c9181a'; f.beginPath(); f.arc(0, 0, z * 0.4, 0, TAU); for (const [a, d, r] of t.drops) { f.moveTo(0, 0); f.arc(Math.cos(a) * d * z, Math.sin(a) * d * z, r * z, 0, TAU); } f.fill();
        f.fillStyle = '#f04a38'; f.beginPath(); f.arc(-z * 0.06, -z * 0.08, z * 0.26, 0, TAU); f.fill(); f.fillStyle = '#ffd27a'; for (let i = 0; i < 6; i++) { f.beginPath(); f.ellipse(Math.cos(i * 1.7) * z * 0.2, Math.sin(i * 1.7) * z * 0.2, z * 0.034, z * 0.02, i, 0, TAU); f.fill(); } f.fillStyle = 'rgba(255,255,255,.55)'; f.beginPath(); f.ellipse(-z * 0.16, -z * 0.18, z * 0.08, z * 0.045, -0.6, 0, TAU); f.fill();
      } else if (t.kind === 'dizzy') { f.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1; for (let i = 0; i < 4; i++) { const a = now / 260 + (i * TAU) / 4; f.setTransform(dpr, 0, 0, dpr, (t.at.x + Math.cos(a) * t.size * 0.5) * dpr, (t.at.y - t.size * 0.42 + Math.sin(a) * t.size * 0.13) * dpr); f.rotate(a); const z = t.size * 0.3; f.drawImage(spark, -z / 2, -z / 2, z, z); } }
      f.globalAlpha = 1;
      if (k >= 1) { t.over = true; t.done?.(); }
    }
    things = things.filter((t) => !t.over);
  }

  // ---------------------------------------------------------------- time
  function step(dt, now) {
    let moving = false;
    cache = {};
    const near = 1 - Math.exp(-dt * 7.5);
    for (const [k, t] of [['x', 'tx'], ['y', 'ty'], ['u', 'tu']]) { const d = cam[t] - cam[k]; if (Math.abs(d) > 0.02) { cam[k] += d * near; moving = true; } else cam[k] = cam[t]; }
    const glide = 1 - Math.exp(-dt * 16);
    for (const s of all) {
      const t = goal(s);
      if (s === drag?.sprite && drag.live) { s.x += (drag.x - s.x) * (1 - Math.exp(-dt * 34)); s.y += (drag.y - s.y) * (1 - Math.exp(-dt * 34)); s.lift += (0.8 - s.lift) * glide; const e = drag.arm && spot(drag.arm, s.t), want = e ? e.r * Q : 0, ts = e ? cam.u : t.s; s.a += nearest(want, s.a) * glide; s.s += (ts - s.s) * glide; moving = true; } else if (s.move) {
        const m = s.move, k = clamp((now - m.t0) / m.dur, 0, 1), e = EASE[m.ease](k);
        s.x = mix(m.x, t.x, e); s.y = mix(m.y, t.y, e); s.s = mix(m.s, t.s, e); s.a = m.a + nearest(t.a, m.a) * e;
        s.lift = Math.sin(Math.PI * clamp(k, 0, 1)) * m.arc; s.face = mix(m.face, s.tf, clamp((k - 0.15) / 0.6, 0, 1));
        if (k >= 1) { s.move = null; s.lift = 0; s.a = t.a; m.done?.(); m.ok?.(); }
        moving = true;
      } else if (s.zone === 'board') { s.x = t.x; s.y = t.y; s.a = t.a; s.s = t.s; } else {
        const d = Math.abs(t.x - s.x) + Math.abs(t.y - s.y) + Math.abs(t.s - s.s) + Math.abs(nearest(t.a, s.a)) * 20;
        if (d > 0.08) { s.x += (t.x - s.x) * glide; s.y += (t.y - s.y) * glide; s.s += (t.s - s.s) * glide; s.a += nearest(t.a, s.a) * glide; moving = true; } else { s.x = t.x; s.y = t.y; s.s = t.s; s.a = t.a; }
        if (s.lift > 0.01) { s.lift += -s.lift * glide; moving = true; } else s.lift = 0;
        if (s.zone === 'mess') moving = true;
      }
      if (s.ox || s.oy) { const b = Math.exp(-dt * 13); s.ox *= b; s.oy *= b; if (Math.abs(s.ox) + Math.abs(s.oy) < 0.05) s.ox = s.oy = 0; moving = true; }
      // light on what can be played, shade on what cannot
      const hand = s.zone === 'hand' && !s.move, can = hand && hint && s.can, up = (hand && can ? 0.45 : 0) + (picked?.sprite === s ? 0.75 : hover === s && (can || (tray && s.zone === 'bones')) ? 0.4 : 0) + (s.taken ? 1 : 0), dim = hand && hint && !s.can ? 1 : 0, glow = can ? (picked?.sprite === s ? 1 : 0.42 + 0.3 * Math.sin(now / 260)) : s.fresh ? s.fresh : tray && s.zone === 'bones' && hover === s ? 0.9 : 0;
      if (s.fresh) s.fresh = Math.max(0, s.fresh - dt * 0.55);
      if (Math.abs(up - s.up) > 0.004) { s.up += (up - s.up) * glide; moving = true; } else s.up = up;
      if (Math.abs(dim - s.dim) > 0.01) { s.dim += (dim - s.dim) * glide; moving = true; } else s.dim = dim;
      if (Math.abs(glow - s.glow) > 0.01 || can) { s.glow += (glow - s.glow) * glide; moving = true; } else s.glow = glow;
    }
    if (shake > 0.01) { shake *= Math.exp(-dt * 11); moving = true; } else shake = 0;
    for (const b of bits) { b.age += dt; const d = Math.exp(-dt * b.drag); b.vx *= d; b.vy = b.vy * d + b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; }
    if (bits.length) { bits = bits.filter((b) => b.age < b.life); moving = true; }
    return moving || things.length > 0 || targets().length > 0;
  }
  const nearest = (to, from) => { let d = (to - from) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    const moving = step(dt, now);
    draw(now); drawFx(now);
    if (moving && w) requestAnimationFrame(frame); else busy = false;
  }
  function wake() { if (!busy) { busy = true; last = performance.now(); requestAnimationFrame((t) => { last = t - 16; frame(t); }); } }
  // A page in the background gets no frames: whatever waits for a flight must not wait forever
  const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
  setInterval(() => { if (document.hidden) { const now = performance.now(); for (const s of all) if (s.move && now > s.move.t0 + s.move.dur + 300) { const m = s.move; jump(s); m.ok?.(); } things = things.filter((t) => { if (now < t.t0 + t.dur) return true; t.done?.(); return false; }); } }, 500);

  // ---------------------------------------------------------------- fingers and mouse
  const inside = (s, x, y, grow = 0) => { const lying = Math.abs(Math.round(s.a / Q)) % 2, a = (lying ? 1 : 0.5) * s.s + grow, b = (lying ? 0.5 : 1) * s.s + grow; return Math.abs(x - s.x) < a && Math.abs(y - s.y) < b; };
  function under(x, y) {
    if (tray) return inZone('bones').findLast((s) => inside(s, x, y, 3)) ?? null;
    const hand = inZone('hand').filter((s) => inside(s, x, y, 6));
    return hand.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null;
  }
  function placeAt(x, y, t, arms, reach) { let best = null, least = reach; for (const arm of arms) { const p = spot(arm, t), d = Math.hypot(p.x - x, p.y - y); if (d < least) { least = d; best = arm; } } return best; }
  const point = (e) => { const r = tileLayer.getBoundingClientRect(); return [((e.clientX - r.left) * w) / r.width, ((e.clientY - r.top) * h) / r.height]; };
  function drop(s, arm) { picked = null; drag = null; hint = 0; on.play(s.t, arm); wake(); }
  tileLayer.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button) return;
    const [x, y] = point(e);
    if (picked) { const arm = placeAt(x, y, picked.sprite.t, picked.arms, cam.u * 2.4); if (arm) { drop(picked.sprite, arm); return; } }
    const s = under(x, y);
    if (!s) { if (picked) { picked = null; wake(); on.pick(null); } return; }
    if (s.zone === 'bones') { if (all.some((o) => o.taken)) return; s.taken = true; wake(); on.draw(s.slot); return; }
    if (!hint) { on.pick(null, 'wait'); return; }
    if (!s.can) { on.pick(null, 'no'); s.ox = 7; wake(); return; }
    drag = { id: e.pointerId, sprite: s, arms: s.can, sx: x, sy: y, dx: s.x - x, dy: s.y - y, x: s.x, y: s.y, live: false, arm: null };
    try { tileLayer.setPointerCapture(e.pointerId); } catch {}
  });
  tileLayer.addEventListener('pointermove', (e) => {
    const [x, y] = point(e);
    if (drag && drag.id === e.pointerId) {
      if (!drag.live && Math.hypot(x - drag.sx, y - drag.sy) > 9) { drag.live = true; picked = null; sound.play('lift'); }
      if (drag.live) { drag.x = x + drag.dx; drag.y = y + drag.dy - (e.pointerType === 'touch' ? drag.sprite.s * 0.7 : 0); drag.arm = y < place.hand.y + place.hand.h * 0.1 || drag.arms.length > 1 ? placeAt(drag.x, drag.y, drag.sprite.t, drag.arms, Math.max(cam.u * 3.4, 120)) : null; wake(); }
      return;
    }
    if (e.pointerType === 'mouse') { const s = under(x, y); if (s !== hover) { hover = s; wake(); } tileLayer.style.cursor = (s && (tray || (hint && s.can))) || (picked && placeAt(x, y, picked.sprite.t, picked.arms, cam.u * 1.6)) ? 'pointer' : ''; }
  });
  function release(e, cancel) {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag, s = d.sprite;
    drag = null;
    if (cancel) { wake(); return; }
    if (d.live) { // let go over the table: the nearest open place, or back into the hand
      const above = d.y < place.hand.y, arm = d.arm ?? (above && d.arms.length === 1 ? d.arms[0] : null);
      if (arm) drop(s, arm); else wake();
      return;
    }
    if (d.arms.length === 1) return drop(s, d.arms[0]);
    picked = picked?.sprite === s ? null : { sprite: s, arms: d.arms };
    sound.play('lift'); on.pick(picked && s.t); wake();
  }
  tileLayer.addEventListener('pointerup', (e) => release(e));
  tileLayer.addEventListener('pointercancel', (e) => release(e, true));
  tileLayer.addEventListener('lostpointercapture', (e) => release(e, true));
  tileLayer.addEventListener('pointerleave', () => { hover = null; wake(); });

  return {
    on(handlers) { on = { ...on, ...handlers }; },
    // The size of the screen and the places on it, from app.js
    resize(nw, nh, ratio, p) {
      const changed = nw !== w || nh !== h || ratio !== dpr;
      w = nw; h = nh; dpr = ratio; place = p;
      if (changed) for (const c of [tileLayer, fxLayer]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      bake(); cache = {};
      if (view) { relay(view.line, { instant: true }); aim(true); all.forEach((s) => { if (!s.move && s !== drag?.sprite) jump(s); }); }
      draw(performance.now()); wake();
    },
    look(skin, tableLook) { look = { skin, table: tableLook }; bake(); wake(); if (place) draw(performance.now()); },
    get set() { return set; },
    snap, deal, lay, take, openTray, sparks, confetti, score, toss,
    // My turn: moves are [[tile, arm], …]. null: not my turn
    turn(moves) {
      hint = moves ? 1 : 0;
      for (const s of all) s.can = null;
      if (moves) for (const s of inZone('hand')) { const arms = moves.filter((m) => m[0] === s.t).map((m) => m[1]); s.can = arms.length ? arms : null; }
      if (!moves) { picked = null; if (drag) drag = null; }
      wake();
    },
    // Puts my own tile down at once; the game confirms it a moment later
    commit(t, arm, list) { const s = all.find((x) => x.zone === 'hand' && x.t === t); if (s) put(s, t, list.length - 1, -1, list); },
    fresh() { const b = inZone('board').at(-1); if (b) { b.fresh = 1; wake(); } },
    choose(step) { // with the keyboard: through the tiles that can be played, then through their places
      const list = inZone('hand').filter((s) => s.can);
      if (!hint || !list.length) return null;
      const i = list.indexOf(picked?.sprite), s = list[(i + step + list.length) % list.length] ?? list[0];
      picked = { sprite: s, arms: s.can }; wake();
      return s.t;
    },
    confirm(i = 0) { if (picked) drop(picked.sprite, picked.arms[Math.min(i, picked.arms.length - 1)]); },
    get picked() { return picked && { t: picked.sprite.t, arms: picked.arms }; },
    where(kind, a) { // for effects and for the tests: a point on the screen
      if (kind === 'last') { const s = inZone('board').at(-1); return s ? { x: goal(s).x, y: goal(s).y } : { x: w / 2, y: h / 2 }; }
      if (kind === 'hand') { const s = all.find((x) => x.zone === 'hand' && x.t === a); return s && { x: s.x, y: s.y }; }
      if (kind === 'place') { const t = picked?.sprite.t; return t === undefined ? null : spot(a, t); }
      if (kind === 'bone') { const s = inZone('bones')[a]; return s && { x: s.x, y: s.y }; }
      return null;
    },
    calm(x) { calm = x; }, still(x) { still = x; },
    get idle() { return !busy; },
    get tiles() { return all.map(({ t, zone, slot, x, y, s, seat, face }) => ({ t, zone, slot, x, y, s, seat, face })); },
  };
}
export { LIP };
