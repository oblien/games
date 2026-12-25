// Events of the battle -> words. One big message at a time, the rest goes into the feed. Pure, tested in Node.
import { BUILDINGS, HEROES, PRANKS, RULES, TOYS, VILLAGES } from '../sim/data.js';

/**
 * @typedef {{ text:string, sub?:string, tone:'good'|'bad'|'warn'|'gold', art?:[string, number|string], rank:number, ms?:number, until?:number }} Big rank: a higher one replaces a lower one. until: battle second a countdown in the text runs to
 * @typedef {{ text:string, icon:string, tone:'good'|'bad'|'plain', me?:boolean }} Line
 * @typedef {{ side:number, me:number, name:(slot:number)=>string, battle:object }} View me = my slot index or -1
 */
const you = (v, slot, many = 'You') => (slot === v.me ? many : v.name(slot));
/** What a prank does to its victim, one short order each */
const VICTIM = ['Tap the roof three times', 'No shooting near the party. Dance along!', 'Off the road!', 'Send a hero after him', 'Run! It is only a few seconds', 'Your buildings see less', 'Every second coin flies away', 'One of those sheep is a thief'];

/** @returns {{ big?: Big, line?: Line }} */
export function wordsFor(e, v) {
  const b = v.battle, my = v.side, mine = e.slot === v.me && v.me >= 0, ours = e.slot >= 0 && b.slots[e.slot]?.side === my;
  switch (e.kind) {
    case 'wave':
      if (e.value === 1) return { big: { text: 'Here they come!', sub: b.duel ? 'Both barn doors are open' : 'Hold the gate', tone: 'warn', rank: 2, ms: 1700 } };
      return b.duel && e.last ? { big: { text: 'Last Sale!', sub: 'The Barn sells everything for half', tone: 'gold', rank: 4, art: ['icon', 'barn'] } } : e.last ? { big: { text: 'Last wave', sub: 'After this one the valley is quiet', tone: 'warn', rank: 3 } } : {};
    case 'boss':
      if (!b.duel) return { big: { text: 'The boss!', sub: 'He is on the road', tone: 'bad', rank: 5, art: ['unit', 'chief'] } };
      return e.side === my ? { big: { text: 'A Giant!', sub: 'Real or just straw?', tone: 'bad', rank: 5, art: ['unit', 'sheet'] } } : { line: { text: 'A Giant marches on them', icon: 'hay', tone: 'good' } };
    case 'fall':
      if (e.what === 'decoy') return { big: e.side === my ? { text: 'It was straw!', sub: 'Four runners jump out', tone: 'warn', rank: 4, art: ['unit', 'decoy'] } : { text: 'They fell for it!', sub: 'Your Decoy burst', tone: 'good', rank: 3, art: ['unit', 'decoy'] } };
      if (e.what === 'chief' && e.side === my) return { big: { text: 'Giant down!', tone: 'good', rank: 4, art: ['unit', 'chief'] } };
      return {};
    case 'stolen':
      if (e.side === my) return { big: { text: 'Sheep thief!', sub: v.name(e.slot) + ' runs off with your sheep', tone: 'bad', rank: 5, art: ['hero', b.slots[e.slot].hero] } };
      return mine ? { big: { text: 'Run!', sub: 'Bring the sheep home', tone: 'good', rank: 4, art: ['icon', 'sheep'], ms: 1300 } } : { line: { text: v.name(e.slot) + ' steals a sheep', icon: 'sheep', tone: 'good' } };
    case 'delivered':
      if (e.side === my) return { big: { text: '+1 sheep', sub: you(v, e.slot) + (mine ? ' brought it home' : ' brought it home') + ': 2 points', tone: 'good', rank: mine ? 5 : 3, art: ['icon', 'sheep'], ms: 1600 } };
      return { line: { text: v.name(e.slot) + ' brings a sheep home', icon: 'sheep', tone: 'bad' } };
    case 'catch':
      return ours ? { line: { text: you(v, e.slot) + (mine ? ' catch it!' : ' catches it!'), icon: 'hand', tone: 'good', me: mine } } : {};
    case 'drop':
      return ours ? { line: { text: mine ? 'You dropped the sheep' : v.name(e.slot) + ' lost the sheep', icon: 'sheep', tone: 'bad', me: mine } } : { line: { text: v.name(e.slot) + ' dropped the sheep!', icon: 'sheep', tone: 'good' } };
    case 'gatebell':
      return e.side === my ? { big: { text: 'The gate bell!', sub: b.sides[my].hearts + ' hearts left. It pushed them back', tone: 'warn', rank: 5, art: ['icon', 'gate'] } } : { line: { text: 'Their gate bell rings', icon: 'gate', tone: 'good' } };
    case 'prank': {
      const card = PRANKS[e.value];
      if (!b.duel) return { big: { text: card.name + '!', sub: card.coop, tone: 'good', rank: mine ? 3 : 2, art: ['prank', e.value], ms: 1600 } };
      if (!ours) return e.value === 7 ? {} : { big: { text: card.name + '!', sub: v.name(e.slot) + ' did this. ' + VICTIM[e.value], tone: 'bad', rank: 6, art: ['prank', e.value], ms: 2600 } };
      return mine ? { big: { text: card.name + '!', sub: card.text, tone: 'good', rank: 3, art: ['prank', e.value], ms: 1500 } } : { line: { text: v.name(e.slot) + ': ' + card.name, icon: 'mask', tone: 'good' } };
    }
    case 'bees':
      return mine ? { big: { text: 'Bees!', sub: 'Run to somebody else', tone: 'bad', rank: 5, art: ['prank', 4], ms: 1500 } } : {};
    case 'down': {
      const by = e.by >= 0 ? 'by ' + v.name(e.by) : 'by the straw army', wait = b.lastLight ? 3 : e.value ? RULES.hero.down : RULES.hero.thrown;
      if (mine) return { big: { text: 'Knocked out', sub: by + (e.value ? '. A friend can wake you' : '. The neighbours throw you home'), tone: 'bad', rank: 6, art: ['hero', b.slots[e.slot].hero, 'sleep'], ms: 2400, until: e.time + wait } };
      return { line: { text: v.name(e.slot) + ' sleeps' + (e.by >= 0 ? ' (' + (e.by === v.me ? 'you' : v.name(e.by)) + ')' : ''), icon: 'moon', tone: ours ? 'bad' : 'good', me: e.by === v.me && v.me >= 0 } };
    }
    case 'oro':
      return ours ? { big: { text: 'Oro!', sub: you(v, e.slot) + ' and ' + you(v, e.with, 'you') + ' dance on the roof', tone: 'gold', rank: 4, art: ['icon', 'music'] } } : { line: { text: 'They dance an Oro', icon: 'music', tone: 'bad' } };
    case 'bond': {
      const [x, y] = [b.bases[e.a], b.bases[e.b]].map((q) => (q ? BUILDINGS[q.variant].name : ''));
      return ours ? { big: { text: 'Tied together', sub: x + ' and ' + y + ' share their gifts', tone: 'gold', rank: 3, art: ['icon', 'bond'], ms: 1700 } } : {};
    }
    case 'ram':
      return { big: { text: 'The Golden Ram!', sub: 'A tie! Whoever brings it home wins', tone: 'gold', rank: 8, art: ['icon', 'sheep'], ms: 3000 } };
    case 'lastbell':
      return { big: { text: 'The last bell', tone: 'gold', rank: 7, art: ['icon', 'gate'], ms: 1400 } };
    case 'toy':
      return { line: { text: (ours ? you(v, e.slot) : v.name(e.slot)) + ': ' + TOYS[e.toy].name, icon: 'star', tone: ours ? 'good' : 'bad', me: mine } };
    case 'taxout':
      return { line: { text: e.side === my ? 'The Tax Collector ran away' : 'Your Tax Collector was chased off', icon: 'coin', tone: e.side === my ? 'good' : 'bad' } };
    case 'give':
      return ours ? { line: { text: you(v, e.slot) + (mine ? ' give ' : ' gives ') + you(v, e.to, 'you') + ' ' + e.value + ' gold', icon: 'coin', tone: 'good', me: e.to === v.me || mine } } : {};
    case 'dance':
      return mine ? { line: { text: 'You danced: +' + e.value + ' gold', icon: 'music', tone: 'good', me: true } } : {};
    case 'purse':
      return mine ? { line: { text: 'A purse: +' + e.value + ' gold', icon: 'coin', tone: 'good', me: true } } : {};
    case 'auto':
      return { line: { text: v.name(e.slot) + (e.value ? ' takes over' : ' joins ' + VILLAGES[b.slots[e.slot].side].name), icon: 'users', tone: 'plain' } };
    case 'end':
      if (!b.duel) return { big: { text: e.value === 0 ? 'The gate held!' : 'The gate fell', tone: e.value === 0 ? 'good' : 'bad', rank: 9, ms: 4600 } };
      return { big: { text: e.value < 0 ? 'A draw!' : e.value === my ? 'Victory!' : 'They won', sub: e.reason === 'gate' ? 'The gate is open' : b.points(my) + ' : ' + b.points(1 - my), tone: e.value === my ? 'good' : e.value < 0 ? 'gold' : 'bad', rank: 9, ms: 4600, art: ['emblem', Math.max(0, e.value)] } };
  }
  return {};
}
/** Last Light has no event of its own */
export const LAST_LIGHT = { text: 'Last Light', sub: 'Thirty seconds. Everybody runs faster', tone: 'gold', rank: 6, art: ['icon', 'moon'], ms: 2200 };
export const HARVEST = { text: 'Harvest!', sub: 'Ten straw men in three seconds', tone: 'gold', rank: 2, art: ['icon', 'hay'], ms: 1300 };

/** Queue for the one big message. Times in ms of any steady clock */
export function createMoments({ hold = 650, stale = 2600, normal = 2000 } = {}) {
  /** @type {(Big & {at:number, born:number})|null} */
  let now = null, wait = [];
  const start = (m, t) => (now = { ...m, at: t });
  return {
    /** @param {Big} m @param {number} t */
    push(m, t) {
      m = { ...m, born: t };
      if (!now || (m.rank > now.rank && t - now.at >= hold)) return void start(m, t);
      wait = [...wait, m].sort((a, b) => b.rank - a.rank || a.born - b.born).slice(0, 2);
    },
    /** The message to show at time t or null */
    at(t) {
      wait = wait.filter((m) => t - m.born < stale);
      if (now && (t - now.at >= (now.ms ?? normal) || (wait[0] && wait[0].rank > now.rank && t - now.at >= hold))) now = null;
      if (!now && wait.length) start(wait.shift(), t);
      return now;
    },
    clear() {
      now = null;
      wait = [];
    },
  };
}
export { HEROES };
