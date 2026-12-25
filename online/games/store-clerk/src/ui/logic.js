// Interface decisions without DOM: what is written, sorted, hinted and remembered. Pure functions, tested in Node.
import { AWARDS } from '../data/awards.js';
import { GOODS, THING, WET, isGood, thing } from '../data/goods.js';
import { LINES } from '../data/lines.js';
import { MAPS } from '../data/maps.js';
import { APRONS, CLERK_COLORS, HATS, NPC } from '../data/people.js';
import { DAYS, DAY_OF_MAP, WEEK_RANKS } from '../data/shift.js';
import { JOB_NAMES, MESSES, TEXT, fill } from '../data/strings.js';
import { CS, FX, HOLD, PHASE } from '../protocol.js';

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** 1240 -> "1,240" */
export const money = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** 84 -> "1:24" */
export const clock = (s) => {
  const n = Math.max(0, Math.ceil(s - 0.02));
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
};
export const goodName = (p) => GOODS[p]?.name ?? thing(p)?.name ?? '';

// ---------------------------------------------------------------------------------------------- screens

/** Which screen is on: 'title' 'break' 'card' 'play' 'closing' 'results' 'vote' 'watch'. started: the player has left the title in solo. */
export function screenOf({ net, model, started }) {
  const L = model.lobby, phase = model.round?.phase ?? PHASE.BREAK;
  if (L?.phase === 'results' && (L.results || model.round?.result)) return 'results';
  if (phase === PHASE.BREAK) return net.phase === 'solo' && !started && (!L || L.phase === 'lobby') ? 'title' : 'break';
  if (phase === PHASE.OPEN) return model.meId >= 0 && model.me ? 'play' : 'watch';
  return phase;
}

/** The store a round would start in. */
export function storeFor(opts, best = {}) {
  const fits = (id) => MAPS[id]?.modes.includes(opts.mode);
  if (opts.store !== 'auto' && fits(opts.store)) return opts.store;
  if (opts.mode === 'rival') return 'main-street';
  void best;
  return DAYS[0].map;
}
/** Stores of a mode in the order of the picker, 'auto' first. */
export const storesOf = (mode) => ['auto', ...Object.keys(MAPS).filter((id) => MAPS[id].modes.includes(mode))];
/** One step left or right in a list, in a circle. */
export const stepIn = (list, value, dir) => list[(Math.max(0, list.indexOf(value)) + dir + list.length) % list.length];

// ---------------------------------------------------------------------------------------------- jobs

const PRI = { thief: 0, rage: 1, help: 2, till: 3, fight: 4, cake: 5, van: 6, big: 6, leak: 7, fuse: 1, animal: 4, spill: 8, shelf: 7, truck: 9, restock: 8, wrong: 10 };
/** Jobs for the receipt: mine first, then what burns. */
export function sortJobs(jobs, me, team, now) {
  const late = (j) => (j.until ? clamp((j.until - now) / 1000, 0, 60) : 60);
  return jobs.filter((j) => j.team === undefined || j.team < 0 || j.team === team).map((j) => ({ j, s: (j.by?.includes(me) ? -100 : 0) + (j.by?.length ? 4 : 0) + (PRI[j.k] ?? 9) + late(j) / 20 }))
    .sort((a, b) => a.s - b.s || a.j.id - b.j.id).map((r) => r.j);
}
export function jobText(job) {
  const item = job.k === 'big' ? ['fridge', 'piano', 'cake', 'statue'][job.p] ?? 'fridge' : goodName(job.p);
  const text = fill(JOB_NAMES[job.k] ?? job.k, { n: job.n, item });
  return text[0].toUpperCase() + text.slice(1);
}

// ---------------------------------------------------------------------------------------------- loudspeaker

/** The spoken line with all words filled in. a: names are clerk ids, products are numbers. */
export function lineText(data, name) {
  const line = LINES[data?.id];
  if (!line) return '';
  const a = data.a ?? {}, text = line.text[clamp(data.v | 0, 0, line.text.length - 1)];
  // {b} is a second product in most lines and a second clerk in the line about the high five.
  const b = data.id === 'high' ? name(a.b) : goodName(a.b);
  const out = fill(text, { ...a, name: a.name === undefined || a.name < 0 ? 'somebody' : name(a.name), item: goodName(a.item), a: goodName(a.a), b, team: typeof a.team === 'number' ? ["Henrietta's", "Foxley's"][a.team] : a.team });
  return out[0].toUpperCase() + out.slice(1);
}
/** Syllables of the babble: [seconds, pitch factor, vowel index, length]. Nine per second, the voice falls towards the end of a sentence. */
export function babble(text) {
  const out = [];
  let t = 0, seed = 7;
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const words = sentence.split(/\s+/).filter(Boolean), total = words.reduce((n, w) => n + syllables(w), 0);
    let k = 0;
    for (const w of words) {
      for (let i = 0; i < syllables(w); i++, k++) {
        seed = (seed * 31 + w.charCodeAt(i % w.length)) % 997;
        const fall = 1.12 - 0.3 * (k / Math.max(1, total)), ask = /\?$/.test(sentence) && k > total - 3 ? 0.22 : 0;
        out.push([t, fall + ask + ((seed % 9) - 4) * 0.012, seed % 5, i === 0 ? 1 : 0.8]);
        t += 0.105 + (seed % 3) * 0.012;
      }
      t += 0.045;
    }
    t += 0.26;
  }
  return out.slice(0, 46);
}
export const syllables = (word) => Math.max(1, (word.toLowerCase().replace(/e\b/, '').match(/[aeiouy]+/g) ?? []).length);

// ---------------------------------------------------------------------------------------------- hints

/**
 * The next hint, or null. s: { screen, moved, near, hold, scanning, boss, asks, friend, done(jobs), idle }. seen: what the player has already done.
 * One at a time, the first that fits wins.
 */
export function nextHint(s, seen = {}) {
  const need = (id, when) => (!seen[id] && when ? id : null);
  if (s.screen === 'break') return need('move', true) ?? need('grab', !s.holds && s.near) ?? need('throw', s.holds) ?? need('shove', s.friend) ?? need('ready', s.room && !s.ready && seen.grab);
  if (s.screen !== 'play') return null;
  return need('move', true) ?? need('boss', s.boss) ?? need('beep', s.scanning) ?? need('throw', s.holds && seen.restock) ?? need('restock', s.box) ?? need('mop', s.mop) ?? need('grab', !s.holds && s.near) ??
    need('help', s.asks) ?? need('till', !s.holds && s.queue && seen.restock) ?? need('scan', s.scanning && !seen.beep) ?? need('shove', s.friend && seen.restock) ?? need('call', s.queue && s.others && (seen.jobs ?? 0) > 4);
}
/** Facts of my own that finish a hint. */
export function hintDone(name, d, me) {
  if (d?.by !== me) return null;
  return { take: 'grab', throw: 'throw', shove: 'shove', slap: 'slap', call: 'call', mopped: 'mop', give: 'help', swish: 'restock' }[name] ?? (name === 'place' && d.ok && d.rack >= 0 ? 'restock' : name === 'scan' ? (d.q > 0 ? 'beep' : 'till') : null);
}

/**
 * Where a beginner should go now, as a point in the world: { x, z, y, why } or null.
 * W: the model. job: the job the player has claimed or the first one on the receipt.
 */
export function guideTarget(W, me, job) {
  if (!me) return null;
  const racks = W.layout.racks, tills = W.layout.tills, team = W.people.get?.(me.id)?.team ?? 0;
  const near = (list, at = (o) => o) => {
    let best = null, d0 = Infinity;
    for (const o of list) {
      const p = at(o), d = p ? Math.hypot(p.x - me.x, p.z - me.z) : Infinity;
      if (d < d0) (d0 = d), (best = p);
    }
    return best;
  };
  const mineSide = (o) => o.team === undefined || W.layout.teams === 1 || o.team === team;
  const shelfFor = (p) => near(racks.filter((r) => r.good === p && mineSide(r) && Math.abs(W.racks[r.i]?.tilt ?? 0) < 20 && (W.racks[r.i]?.slots.some((s) => !s) ?? true)));
  const h = me.hold;
  if (h?.k === THING.BOX) {
    const r = shelfFor(h.a % 32);
    return r && { x: r.x, y: 1.7, z: r.z, why: 'shelf' };
  }
  if (h?.k === THING.MOP) {
    const s = near(W.spills.filter((q) => q.k !== WET));
    return s && { x: s.x, y: 0.5, z: s.z, why: 'spill' };
  }
  if (h && isGood(h.k)) {
    const asks = near([...W.npcs.values()].filter((n) => n.want === h.k + 1 && n.ask));
    const r = asks ?? shelfFor(h.k);
    return r && { x: r.x, y: asks ? 2.2 : 1.7, z: r.z, why: asks ? 'shopper' : 'shelf' };
  }
  if (h || !job) return null;
  if (job.k === 'till') {
    const t = tills[job.ref] ?? near(tills.filter(mineSide), (q) => q.clerk);
    const p = t?.clerk ?? t;
    return p && { x: p.x, y: 0.4, z: p.z, why: 'till' };
  }
  if ((job.k === 'restock' || job.k === 'help') && job.p >= 0) {
    const boxes = [...W.items.values()].filter((i) => i.t === THING.BOX && i.a === job.p && !i.fly);
    const stacks = W.layout.pallets.filter((q) => mineSide(q) && W.pallets[q.i]?.stack.at(-1) === job.p);
    const any = stacks.length || boxes.length ? [...stacks, ...boxes] : W.layout.pallets.filter((q) => mineSide(q) && W.pallets[q.i]?.stack.length);
    const p = near(any);
    return p && { x: p.x, y: 1.5, z: p.z, why: 'box' };
  }
  if (job.k === 'spill') {
    const m = near([...W.items.values()].filter((i) => i.t === THING.MOP));
    return m && { x: m.x, y: 0.8, z: m.z, why: 'mop' };
  }
  return { x: job.x, y: 1.6, z: job.z, why: job.k };
}

// ---------------------------------------------------------------------------------------------- my small status

/** What the small note about myself says: key of TEXT.status or ''. */
export function statusOf(me, { mash = false } = {}) {
  if (!me) return '';
  if (me.st === CS.NAP) return 'nap';
  if (me.st === CS.TUG) return 'tug';
  if (me.st === CS.CARRIED) return 'held';
  if (me.st === CS.DOWN && mash) return 'down';
  if (me.fx & FX.HEN) return 'hen';
  if (me.fx & FX.STICKY) return 'sticky';
  if (me.fx & FX.FAVOURITE) return 'favourite';
  if (me.fx & FX.GOLD) return 'gold';
  return '';
}
/** What my hands hold as an icon: [type, product] or null */
export const holding = (hold) => (!hold || hold.k >= HOLD.CLERK ? null : [hold.k, hold.k === THING.BOX ? hold.a % 32 : 0]);

// ---------------------------------------------------------------------------------------------- off-screen arrows

/** Clamp a screen point into a box. Returns null when it is inside, else { x, y, a } with the angle of the arrow (0 points right). */
export function edgePoint(p, box) {
  if (p.x >= box.l && p.x <= box.r && p.y >= box.t && p.y <= box.b) return null;
  const cx = (box.l + box.r) / 2, cy = (box.t + box.b) / 2, dx = p.x - cx, dy = p.y - cy;
  const k = Math.min(Math.abs(((dx > 0 ? box.r : box.l) - cx) / (dx || 1e-6)), Math.abs(((dy > 0 ? box.b : box.t) - cy) / (dy || 1e-6)));
  return { x: cx + dx * k, y: cy + dy * k, a: Math.atan2(dy, dx) };
}
/** Everything worth an arrow. */
export function arrowsOf(W, calls, now) {
  const out = [];
  for (const n of W.npcs.values()) {
    if (n.kind === NPC.THIEF) out.push({ id: 'n' + n.id, icon: 'thief', x: n.x, z: n.z, tone: 'bad' });
    else if (n.kind === NPC.BOSS || n.kind === NPC.INSPECTOR) out.push({ id: 'n' + n.id, icon: 'boss', x: n.x, z: n.z, tone: 'boss' });
    else if (n.kind === NPC.GOAT || n.kind === NPC.RACCOON) out.push({ id: 'n' + n.id, icon: n.kind === NPC.GOAT ? 'goat' : 'raccoon', x: n.x, z: n.z, tone: 'warn' });
  }
  for (const j of W.jobs) if ((j.k === 'van' || j.k === 'cake') && (j.team === undefined || j.team < 0 || j.team === (W.people.get(W.meId)?.team ?? 0))) out.push({ id: 'j' + j.id, icon: j.k, x: j.x, z: j.z, tone: 'good' });
  for (const [id, c] of calls) if (c.until > now && id !== W.meId) out.push({ id: 'c' + id, icon: c.icon, x: c.x, z: c.z, tone: 'call', color: W.color(id) });
  return out.slice(0, 7);
}

// ---------------------------------------------------------------------------------------------- vote

/** Clerk ids on each mat. The closest mat within reach counts. */
export function standing(mats, clerks, reach = 1.4) {
  const on = mats.map(() => []);
  for (const c of clerks) {
    let best = -1, d0 = reach;
    mats.forEach((m, i) => {
      const d = Math.hypot(m.x - c.x, m.z - c.z);
      if (d < d0) (d0 = d), (best = i);
    });
    if (best >= 0) on[best].push(c.id);
  }
  return on;
}
/** Index of the leading mat, -1 on a tie or when nobody stands anywhere */
export function leading(on) {
  const most = Math.max(0, ...on.map((a) => a.length)), first = on.findIndex((a) => a.length === most);
  return most && on.filter((a) => a.length === most).length === 1 ? first : -1;
}

// ---------------------------------------------------------------------------------------------- results

/** Text under the stars. */
export function shortText(r) {
  if (!r || r.final) return '';
  if (r.stars >= 3) return TEXT.perfect;
  if (!(r.missing > 0)) return '';
  return r.stars === 2 ? fill(TEXT.toThird, { n: money(r.missing) }) : fill(TEXT.toStar, { n: money(r.missing), k: r.stars === 0 ? TEXT.oneStar : r.stars + 1 + ' stars' });
}
/** Rows of THE TRUTH, unjust ones first. */
export function truthRows(truth, name, max = 4) {
  return [...(truth ?? [])].sort((a, b) => Number(a.by === a.blamed) - Number(b.by === b.blamed)).slice(0, max).map((t) => ({
    ...t, fair: t.by === t.blamed, what: t.n > 0 && t.what !== 'slip' ? fill(TEXT.aisle, { what: MESSES[t.what] ?? t.what, n: t.n }) : MESSES[t.what] ?? t.what,
    blamedName: t.blamed < 0 ? TEXT.nobody : name(t.blamed), byName: t.by < 0 ? TEXT.nobody : name(t.by),
  }));
}
export const awardOf = (id) => AWARDS.find((a) => a.id === id) ?? AWARDS.at(-1);
export const rankOf = (stars) => [...WEEK_RANKS].reverse().find(([n]) => stars >= n)?.[1] ?? WEEK_RANKS[0][1];
/** Did the store close early? */
export const isShut = (r) => !!r && !r.final && r.stars === 0 && (r.shut === true || r.title === TEXT.shut || r.title === 'CLOSED' || /clos/i.test(r.title ?? ''));

// ---------------------------------------------------------------------------------------------- what we remember

export const freshProfile = () => ({ v: 1, apron: null, color: null, hat: null, seen: {}, settings: { shake: true, swap: false, hints: true, sfx: 1, voice: 1, music: 0.8 }, best: {} });
/** Anything from storage to a valid profile. Never throws. */
export function cleanProfile(raw) {
  const p = freshProfile();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return p;
  if (APRONS.some((a) => a.id === raw.apron)) p.apron = raw.apron;
  if (CLERK_COLORS.includes(raw.color)) p.color = raw.color;
  if (Number.isInteger(raw.hat) && raw.hat >= 0 && raw.hat < HATS.length) p.hat = raw.hat;
  if (raw.seen && typeof raw.seen === 'object') for (const [k, v] of Object.entries(raw.seen).slice(0, 40)) if (v === true || (Number.isFinite(v) && v >= 0)) p.seen[k] = v;
  const s = raw.settings;
  if (s && typeof s === 'object') {
    for (const k of ['shake', 'swap', 'hints']) if (typeof s[k] === 'boolean') p.settings[k] = s[k];
    for (const k of ['sfx', 'voice', 'music']) if (Number.isFinite(s[k])) p.settings[k] = clamp(s[k], 0, 1);
  }
  if (raw.best && typeof raw.best === 'object') for (const id of Object.keys(MAPS)) {
    const b = raw.best[id];
    if (b && Number.isFinite(b.stars) && Number.isFinite(b.cash)) p.best[id] = { stars: clamp(Math.round(b.stars), 0, 3), cash: Math.max(0, Math.round(b.cash)) };
  }
  return p;
}
/** Keep the better result of a store. @returns {'new'|'same'} */
export function noteBest(profile, r) {
  if (!r || r.final || !MAPS[r.map]) return 'same';
  const old = profile.best[r.map];
  if (old && (old.stars > r.stars || (old.stars === r.stars && old.cash >= r.cash))) return 'same';
  profile.best[r.map] = { stars: r.stars, cash: Math.round(r.cash) };
  return 'new';
}
export const dayName = (map) => DAYS[DAY_OF_MAP[map]]?.name ?? '';
