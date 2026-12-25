// UI. Everything the interface decides without a DOM: what a button says, what the feed tells, which hint fits, the Family Book.
// Pure functions on a View (src/net/client.js) and on event data. Tested by dev/ui.test.mjs.
import { ANIMALS, FLOCK, HOUSES, LOADS, SHOUT as SHOUT_RULE, SHOVE as SHOVE_RULE, STARS } from '../data/rules.js';
import { HATS, VILLAGERS } from '../data/villagers.js';
import { CONTESTS } from '../data/contests.js';
import { SEASONS, SPAN } from '../data/seasons.js';
import { blueprint, EFFECTS } from '../data/blueprints.js';
import { BIG, FEED, GOODS, SHOVE, USE } from '../strings.js';

/** Drawing of a load, an item or an animal */
export const THING = Object.freeze({ none: 'hand', ewe: 'sheep', lamb: 'lamb', zvonko: 'zvonko', bato: 'ram', hay: 'hay', log: 'log', wood: 'log', stone: 'stone', milk: 'milk', wheel: 'cheese', torch: 'torch', snowball: 'snowball', body: 'lift', salt: 'salt', slipper: 'slipper', hat: 'hat' });
/** Drawing of a place where a load pays */
export const SPOT = Object.freeze({ fold: 'fold', stack: 'hay', pile: 'logs', fire: 'fire', site: 'site', vat: 'vat', larder: 'house', caravan: 'caravan' });
/** Drawing of a cousin's thought, by the names in JOBS */
export const JOB_ICON = Object.freeze({ sheep: 'sheep', gate: 'gate', hay: 'hay', wood: 'axe', stone: 'pick', milk: 'milk', wheel: 'cheese', fire: 'fire', wolf: 'wolf', bear: 'bear', caravan: 'caravan', build: 'hammer', steal: 'mask', home: 'house', clover: 'clover', fight: 'shove', mow: 'scythe', rescue: 'save', pet: 'pet' });
export const BIG_ICON = Object.freeze({ slipper: 'slipper', lift: 'lift', dash: 'dash', dog: 'dog', salt: 'salt', gusle: 'gusle' });
export const DEMAND_ICON = Object.freeze({ animals: 'sheep', wheels: 'cheese', bundles: 'hay', alive: 'heart' });
export const CONTEST_ICON = Object.freeze({ ring: 'ram', stone: 'stone', shear: 'shears', cheese: 'cheese' });

const AIM_ICON = { put: 'hand', milk: 'milk', rack: 'cheese', vat: 'vat', stealWheel: 'cheese', hammer: 'hammer', chop: 'axe', saw: 'saw', mine: 'pick', mow: 'scythe', fire: 'torch', snow: 'snowball', salt: 'salt', pet: 'pet', tug: 'rope', free: 'burst' };

/** What the USE button shows. live: it would do something now. @returns {{icon:string,word:string,live:boolean,warn?:boolean}} */
export function useButton(view) {
  const { aim, me, match, shared } = view, idle = { icon: 'hand', word: USE.none, live: false };
  if (!me) return idle;
  if (me.mode === 'tug') return { icon: 'rope', word: USE.tug, live: true, warn: true };
  if (me.mode === 'lifted') return { icon: 'burst', word: USE.free, live: true, warn: true };
  const contest = match?.kind === 'contest' ? shared.contest : null;
  if (contest?.id === 'stone') return { icon: 'stone', word: USE.stone, live: me.mode === 'swing' };
  if (contest?.id === 'shear') return { icon: 'shears', word: USE.shear, live: contest.phase === 'play' };
  if (!aim) return idle;
  const home = shared.homes?.[aim.p], mine = home && home.house === me.info.house;
  if (aim.what === 'grab') return { icon: aim.save ? 'save' : aim.over ? 'over' : THING[aim.k] ?? 'sheep', word: aim.save ? USE.save : aim.over ? USE.over : USE.grab, live: true, warn: !!aim.save };
  if (aim.what === 'gate') return { icon: home?.open ? 'gate' : 'gateOpen', word: home?.open ? USE.close : mine ? USE.open : USE.force, live: true };
  if (aim.what === 'take' || aim.what === 'steal' || aim.what === 'stealPart') return { icon: THING[aim.k] ?? 'mask', word: USE[aim.what], live: true };
  return { icon: AIM_ICON[aim.what] ?? 'hand', word: USE[aim.what] ?? USE.none, live: true, warn: aim.what === 'free' };
}
/** SHOVE turns into THROW as soon as something is on the back */
export function shoveButton(me) {
  if (!me?.n || me.load === 'none') return { icon: 'shove', word: SHOVE.none, throws: false };
  return me.load === 'wheel' ? { icon: 'roll', word: SHOVE.wheel, throws: true } : { icon: 'throw', word: SHOVE.load, throws: true };
}
export function bigButton(v) {
  const { big } = VILLAGERS[v] ?? VILLAGERS[0];
  return { icon: BIG_ICON[big.id], word: BIG[big.id], total: big.cooldownMs / 1000 };
}
export const COOL = Object.freeze({ shove: SHOVE_RULE.cooldownMs / 1000, shout: SHOUT_RULE.cooldownMs / 1000 });

// ---- places -----------------------------------------------------------------------------------------------------
/** Push a point to the rim of a rectangle {x0,y0,x1,y1}. out.out: it is not visible, angle points at it (radians, 0 = right) */
export function edge(x, y, behind, r, out = {}) {
  const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2, hw = Math.max(1, (r.x1 - r.x0) / 2), hh = Math.max(1, (r.y1 - r.y0) / 2);
  let dx = x - cx, dy = y - cy;
  if (behind) {
    dx = -dx;
    dy = Math.abs(dy) + hh * 2;
  }
  const k = Math.max(Math.abs(dx) / hw, Math.abs(dy) / hh);
  out.out = k > 1;
  out.x = cx + (k > 1 ? dx / k : dx);
  out.y = cy + (k > 1 ? dy / k : dy);
  out.angle = Math.atan2(dy, dx);
  return out;
}
const AWAY = new Set(['carried', 'air', 'lost', 'float', 'drag', 'tug']);
/** Animals inside the fold of home p: how many, and what they pay at the bell */
export function flockIn(view, p) {
  const { fold } = view.ground.map.homes[p], factor = view.match?.season === 3 ? STARS.winterFactor : 1;
  let n = 0, stars = 0;
  for (const a of view.animals.values()) {
    if (AWAY.has(a.mode) || Math.abs(a.x - fold.x) > fold.hx || Math.abs(a.z - fold.z) > fold.hz) continue;
    n++;
    stars += (ANIMALS[a.info.kind]?.pays ?? 0) * factor;
  }
  return { n, stars };
}
export const foldMax = (houses) => FLOCK.fold[houses === 2 ? 1 : 0];
/** Home index of the own house, -1 without one. The nearest when a house has several (One Village) */
export function homeOf(view) {
  const { me, shared, ground } = view;
  if (!me || !shared.homes) return -1;
  let best = -1, near = Infinity;
  shared.homes.forEach((h, p) => {
    if (h.house !== me.info.house || h.dark) return;
    const { fold } = ground.map.homes[p], d = Math.hypot(fold.x - me.x, fold.z - me.z) - (p === me.info.home ? 3 : 0);
    if (d < near) (near = d), (best = p);
  });
  return best;
}
/** What the vat of a home does: { milk, need, share 0..1 while it stirs, rack, max } */
export function vatOf(home, now) {
  const has = (id) => home.built.includes(id), ms = has('dairy') ? EFFECTS.dairy.vatMs : SPAN.vat;
  return { milk: home.vat, need: SPAN.milkPerWheel, share: home.vatAt > now ? 1 - Math.min(1, (home.vatAt - now) / ms) : 0, rack: home.rack, max: has('dairy') ? EFFECTS.dairy.rack : SPAN.rack };
}
/** Open parts of a building site */
export function siteOf(site) {
  const plan = site && blueprint(site.id);
  if (!plan) return null;
  return { name: plan.name, wood: Math.min(site.wood, plan.wood), needWood: plan.wood, stone: Math.min(site.stone, plan.stone), needStone: plan.stone, done: site.wood >= plan.wood && site.stone >= plan.stone, blows: site.blows };
}
/** Position of the year's hand, 0..1 over the four seasons */
export function yearAt(match, t) {
  if (!match) return 0;
  const length = match.t1 > match.t0 ? match.t1 - match.t0 : SEASONS[match.season].ms;
  return (match.season + (match.kind === 'season' ? Math.min(1, t / length) : match.kind === 'intro' || match.kind === 'pick' || match.kind === 'yard' ? 0 : 1)) / 4;
}
/** The bar of Stone Throw: up in swingMs, down in swingMs, from the moment USE went down */
export function swing(ms, swingMs = CONTESTS.find((c) => c.id === 'stone').swingMs) {
  const k = (Math.max(0, ms) / swingMs) % 2;
  return k < 1 ? k : 2 - k;
}
export const goldOf = () => CONTESTS.find((c) => c.id === 'stone').gold;
/** Houses, best first, with shared places */
export function standings(houses, n) {
  const rows = houses.slice(0, n).map((h, i) => ({ house: i, banked: h.banked, stake: h.stake, all: h.banked + h.stake })).sort((a, b) => b.banked - a.banked || b.stake - a.stake);
  rows.forEach((r, i) => (r.place = i && rows[i - 1].banked === r.banked ? rows[i - 1].place : i + 1));
  return rows;
}

// ---- feed -------------------------------------------------------------------------------------------------------
/** '{b} shoved {t}' to pieces: ['Nina', ' shoved ', 'Luka'], values stay objects */
export const pieces = (template, values) => template.split(/(\{\w+\})/).filter(Boolean).map((part) => (part[0] === '{' ? values[part.slice(1, -1)] ?? '' : part));
/**
 * One line for the feed, or null when nobody needs to read about it.
 * @param {string} name event @param {any} d data
 * @param {{body:(id:number)=>any, animal:(id:number)=>any, house:(h:number)=>any, home:(p:number)=>any}} who names. body and house carry { name, house, me }
 * @returns {{parts:any[], icon:string, mine:boolean, tone?:string}|null}
 */
export function feedLine(name, d, who) {
  const b = d.b === undefined || d.b === null ? null : who.body(d.b), t = d.t === undefined || d.t === null ? null : who.body(d.t), a = d.a === undefined ? null : who.animal(d.a);
  const line = (key, icon, values, tone) => {
    const text = FEED[key], all = { b, t, a, ...values };
    if (!text || [...text.matchAll(/\{(\w+)\}/g)].some(([, k]) => !all[k])) return null;
    return { parts: pieces(text, all), icon, mine: Object.values(all).some((v) => v?.me), tone };
  };
  if (name === 'hit') {
    if (!t) return null;
    if (d.why === 'shove' || d.why === 'dash' || d.why === 'thrown' || d.why === 'snowball' || d.why === 'slipper') return line(d.why, { shove: 'shove', dash: 'dash', thrown: 'throw', snowball: 'snowball', slipper: 'slipper' }[d.why]);
    return line(d.why, { ram: 'ram', wheel: 'cheese', bear: 'bear', bounce: 'burst', tree: 'axe' }[d.why] ?? 'burst');
  }
  if (name === 'collar') {
    if (!a || !(d.from >= 0) || d.from === d.h) return null;
    if (b && b.house !== d.h) return line('wrong', 'sheep', { h: who.house(d.h) }, 'warn');
    return b ? line('stolen', 'mask', {}, 'bad') : line('moved', 'sheep', { h: who.house(d.h) }, 'bad');
  }
  if (name === 'take') {
    const home = who.home(d.p);
    return b && home ? line('robbed', 'mask', { h: home, k: GOODS[d.k] ?? d.k }, 'bad') : null;
  }
  if (name === 'washed') return a && !b ? line('lost', 'wave', {}, 'bad') : b ? line('washed', 'wave', { t: b }) : null;
  if (name === 'wolf') return d.what === 'gone' ? line('eaten', 'wolf', {}, 'bad') : d.what === 'star' ? line('star', 'star', {}, 'good') : null;
  if (name === 'built') return line('built', 'hammer', { h: who.house(d.h), k: blueprint(d.id)?.name.toLowerCase() }, 'good');
  if (name === 'tug') return d.won === undefined || d.won === null ? null : line('tug', 'rope', { b: who.body(d.won) });
  if (name === 'bank') {
    if (d.why === 'wheel') return line('wheelIn', 'cheese', {}, 'good');
    if (d.why === 'wish') return line('wish', 'caravan', {}, 'good');
    if (d.why === 'neighbour') return line('neighbour', 'heart', { a: a ?? { name: 'a ewe' } }, 'good');
    if (d.why === 'grey' && d.n >= STARS.greyLast) return line('greyLast', 'wolf', {}, 'good');
  }
  return null;
}

// ---- first steps ------------------------------------------------------------------------------------------------
const near = (rows, x, z, d) => {
  let n = 0;
  for (const r of rows) if ((r.x - x) ** 2 + (r.z - z) ** 2 < d * d) n++;
  return n;
};
const rivals = (v, range, test = () => true) => [...v.bodies.values()].filter((b) => b.id !== v.myId && b.info.house !== v.me.info.house && Math.hypot(b.x - v.me.x, b.z - v.me.z) < range && test(b));
const loose = (v) => [...v.animals.values()].filter((a) => a.info.kind !== 'bato' && ['graze', 'walk', 'flee', 'follow'].includes(a.mode));
/** Most urgent first. c: { walked } metres the player has walked in this visit */
const RULES = [
  ['walk', (v, c) => c.walked < 5],
  ['use', (v) => v.aim?.what === 'grab' && !v.me.n],
  ['roll', (v) => v.me.load === 'wheel' && v.me.z < -15],
  ['throw', (v) => v.me.n > 0 && v.me.load !== 'milk' && rivals(v, 5).length > 0],
  ['home', (v) => LOADS[v.me.load]?.alive && !!v.pays],
  ['topple', (v) => v.me.load === 'hay' && v.me.n >= LOADS.hay.tilt],
  ['shove', (v) => !v.me.n && rivals(v, 4, (b) => b.n > 0).length > 0],
  ['milk', (v) => v.aim?.what === 'milk'],
  ['vat', (v) => v.me.load === 'milk'],
  ['mow', (v) => v.aim?.what === 'mow'],
  ['gate', (v) => v.aim?.what === 'gate' && !v.me.n && v.shared.homes[v.aim.p]?.house === v.me.info.house && v.shared.homes[v.aim.p].open && flockIn(v, v.aim.p).n >= 3],
  ['fire', (v) => v.match.season === 3 && homeOf(v) >= 0 && v.shared.homes[homeOf(v)].fire <= 3],
  ['shout', (v) => !v.me.n && near(loose(v), v.me.x, v.me.z, 7) >= 3],
  ['drive', (v) => !v.me.n && near(loose(v), v.me.x, v.me.z, 5) >= 1],
  ['build', (v) => homeOf(v) >= 0 && !!v.shared.homes[homeOf(v)].site],
  ['big', (v) => v.me.info.bigAt <= v.now && rivals(v, 7).length > 0],
];
export const HINT_IDS = RULES.map(([id]) => id);
/** Done twice: never shown again */
export const HINT_TIMES = 2;
/** The hint that fits this moment, or null. seen: { id: times done } */
export function hintFor(view, seen, c) {
  const { me, match } = view;
  if (!me || !match || !['season', 'yard'].includes(match.kind) || !['go', 'lunge', 'mow', 'milk'].includes(me.mode)) return null;
  for (const [id, fits] of RULES) if ((seen[id] ?? 0) < HINT_TIMES && fits(view, c)) return id;
  return null;
}
/** Hints this event proves as understood. @returns {string[]} */
export function learned(name, d, myId) {
  if (myId < 0 || d?.b !== myId) return [];
  if (name === 'grab') return ['use'];
  if (name === 'shout') return ['shout'];
  if (name === 'throw') return ['throw'];
  if (name === 'big') return ['big'];
  if (name === 'milk') return ['milk'];
  if (name === 'mown') return ['mow'];
  if (name === 'hammer') return ['build'];
  if (name === 'hit' && d.why === 'shove') return ['shove'];
  if (name === 'gate') return d.open ? [] : ['gate'];
  if (name === 'collar') return ['home', 'drive'];
  if (name === 'put') return { milk: ['vat'], log: ['fire', 'build'], hay: ['topple'], wheel: ['roll', 'home'] }[d.k] ?? [];
  if (name === 'bank' && d.why === 'wheel') return ['roll'];
  return [];
}

// ---- Family Book ------------------------------------------------------------------------------------------------
export const BOOK_KEY = 'family-book';
const count = (v, max = 1e7) => (Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);
/** Whatever the storage holds, this is a valid book. */
export function readBook(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}, set = r.set && typeof r.set === 'object' ? r.set : {}, level = (v, other) => (typeof v === 'number' && v >= 0 && v <= 1 ? v : other);
  const book = {
    v: 1, stars: count(r.stars), years: count(r.years), wins: count(r.wins), gen: count(r.gen, 999), hat: 0, last: typeof r.last === 'string' ? r.last.slice(0, 40) : '',
    seen: Object.fromEntries(HINT_IDS.filter((id) => count(r.seen?.[id])).map((id) => [id, Math.min(HINT_TIMES, count(r.seen[id]))])),
    awards: Object.fromEntries(Object.entries(r.awards && typeof r.awards === 'object' ? r.awards : {}).filter(([k, n]) => k.length < 40 && count(n)).slice(0, 24).map(([k, n]) => [k, count(n, 9999)])),
    set: { left: !!set.left, hints: set.hints !== false, walk: set.walk !== false, shake: set.shake !== false, music: level(set.music, 0.8), sfx: level(set.sfx, 1) },
  };
  book.hat = canWear(book, r.hat) ? r.hat : 0;
  return book;
}
export const canWear = (book, hat) => Number.isInteger(hat) && !!HATS[hat] && book.stars >= HATS[hat].at;
/** The next hat to look forward to, or null */
export const nextHat = (stars) => HATS.find((h) => h.at > stars) ?? null;
/** A finished year is worth at least 40 stars, so the first one always opens something */
export const YEAR_MIN = 40;
/**
 * Write a year into the book, once. id names the match. @returns {{stars:number, hats:any[]}|null} what was new, null when it is already written
 */
export function addYear(book, { id, stars = 0, won = false, gen = 0, award = '' }) {
  if (book.last === id) return null;
  const before = book.stars, gain = Math.max(YEAR_MIN, count(stars, 5000));
  book.last = id;
  book.stars += gain;
  book.years++;
  if (won) book.wins++;
  book.gen = Math.max(book.gen, count(gen, 999));
  if (award) book.awards[award.slice(0, 39)] = (book.awards[award.slice(0, 39)] ?? 0) + 1;
  return { stars: gain, hats: HATS.filter((h) => h.at > before && h.at <= book.stars) };
}
/** Every third finished year a new generation signs the book */
export const familyGeneration = (years) => 1 + Math.floor(years / 3);

// ---- results ----------------------------------------------------------------------------------------------------
/** What the album page shows, from the results of the host. Missing pieces never break it. */
export function albumOf(results, { seat, houses }) {
  const r = results ?? {}, rows = Array.isArray(r.rows) ? r.rows : [], order = Array.isArray(r.order) && r.order.length ? r.order : [];
  const mine = rows.find((x) => x.id === seat), awards = (Array.isArray(r.awards) ? r.awards : []).map((a) => ({ ...a, row: rows.find((x) => x.id === a.player || x.name === a.player) ?? null }));
  const ranked = order.map((o, i) => ({ ...o, place: i && order[i - 1].stars === o.stars ? -1 : i + 1, me: mine?.house === o.house, people: rows.filter((x) => x.house === o.house) }));
  ranked.forEach((o, i) => o.place < 0 && (o.place = ranked[i - 1].place));
  return { winner: Number.isInteger(r.winner) ? r.winner : -1, village: houses === 1 || r.winner === -1, order: ranked, mine: mine ?? null, award: awards.find((a) => a.row && a.row === mine) ?? null, awards: awards.filter((a) => a.row !== mine || !mine), rows, gen: r.gen ?? 0, reached: r.reached ?? 0, kept: r.kept, demandMissed: r.demandMissed ?? null };
}
export const houseName = (h) => HOUSES[h]?.name ?? '';
