// What happened, in words. Pure: events in, sentences out. The banner zone, the feed and the signs in the world only draw this.
import { ABILITIES } from '../data/abilities.js';
import { AWARDS } from '../data/awards.js';
import { BOON } from '../data/boons.js';
import { COMBOS, MARKS } from '../data/marks.js';
import { CLUCK, HEAL, HURT, HUSH, HYPE, TEAMS } from '../data/palette.js';
import { HAZARDS, ROUND } from '../data/rules.js';
import { fill, TEXT } from '../data/strings.js';

const BONE = '#F6E9CF', EMBER = '#FF9A3D', GOLD = '#FFD76A';
const call = TEXT.call;
const unit = (frame, slot) => (slot == null ? null : frame.units[slot] ?? null);
const who = (u) => (u ? { slot: u.slot, name: u.name, color: u.color, cls: u.cls } : null);

/** The side of a winner: a team, or one fighter in free-for-all. */
export function sideName(match, winner, units) {
  if (winner == null) return null;
  if (match.ffa) return { name: units?.[winner]?.name ?? '', color: units?.[winner]?.color ?? BONE, one: true };
  const team = TEAMS[winner] ?? TEAMS[0];
  return { name: team.name, color: team.bright, one: false };
}

/**
 * The big line in the middle. Heavier lines push lighter ones away.
 * @returns {{ text: string, sub?: string, tone: string, weight: number, ms: number, people?: object[], style?: string, cls?: string }|null}
 */
export function banner(e, frame) {
  const me = frame.me?.slot ?? -1, m = frame.match, by = unit(frame, e.by), to = unit(frame, e.to);
  const mine = e.by === me, onMe = e.to === me;
  if (e.name === 'round') {
    if (e.kind === 'intro') return { text: fill(call.round, { n: e.n || m.round || 1 }), sub: call.ready, tone: GOLD, weight: 6, ms: 1900 };
    if (e.kind === 'ready') return { text: m.mode === 'arena' ? fill(call.round, { n: e.n || m.round }) : call.ready, sub: m.mode === 'arena' ? call.ready : undefined, tone: GOLD, weight: 6, ms: 1500 };
    if (e.kind === 'go') return { text: call.fight, tone: EMBER, weight: 9, ms: 1100, style: 'slam' };
    if (e.kind === 'end') {
      const side = sideName(m, e.winner, frame.units);
      return side ? { text: fill(side.one ? call.roundName : call.roundWon, { team: side.name, name: side.name }), sub: m.mode === 'arena' && !m.ffa ? m.score.join(' : ') : undefined, tone: side.color, weight: 9, ms: 2800, style: 'win' } : { text: call.draw, tone: BONE, weight: 9, ms: 2600 };
    }
    if (e.kind === 'over') {
      const side = sideName(m, e.winner, frame.units);
      return side ? { text: fill(side.one ? call.matchName : call.match, { team: side.name, name: side.name }), tone: side.color, weight: 10, ms: 3600, style: 'win' } : null;
    }
    return null;
  }
  if (e.name === 'pop' && e.how !== 'own' && MARKS[e.mark]) {
    const owner = unit(frame, e.owner), close = mine || onMe || e.owner === me;
    if (e.how === 'stolen') return { text: call.stolen, sub: COMBOS[e.mark]?.[by?.cls], tone: MARKS[e.mark]?.color ?? EMBER, weight: close ? 7 : 3, ms: 1500, people: [who(by), who(owner)].filter(Boolean) };
    return { text: COMBOS[e.mark]?.[by?.cls] ?? MARKS[e.mark]?.name ?? '', tone: MARKS[e.mark]?.color ?? EMBER, weight: close ? 7 : by?.ally ? 5 : 4, ms: close ? 1700 : 1300, people: [who(owner), who(by)].filter(Boolean), style: 'combo', mark: e.mark };
  }
  if (e.name === 'hush' && e.ok) {
    if (onMe) return { text: fill(call.hushed, { name: by?.name ?? '' }), tone: HUSH, weight: 8, ms: 1500, style: 'hush' };
    if (mine) return { text: call.hushedYou, sub: to?.name, tone: HUSH, weight: 8, ms: 1400, style: 'hush' };
    return null;
  }
  if (e.name === 'hype' && e.why === 'steal') {
    const from = unit(frame, e.from), n = Math.abs(e.amount);
    if (e.from === me) return { text: fill(call.stoleHype, { name: to?.name ?? '', n }), tone: HYPE, weight: 5, ms: 1500 };
    if (onMe) return { text: fill(call.youStole, { name: from?.name ?? '', n }), tone: HYPE, weight: 5, ms: 1300 };
    return null;
  }
  if (e.name === 'flex' && e.how === 'fail') return { text: call.embarrassing, sub: mine ? undefined : by?.name, tone: CLUCK, weight: mine ? 7 : 4, ms: 1500 };
  if (e.name === 'bonk' && onMe) return { text: HAZARDS[e.kind]?.sign ?? 'BONK!', sub: by ? fill(call.fallenSub, { name: by.name }) : undefined, tone: EMBER, weight: 5, ms: 1100 };
  if (e.name === 'fall') {
    if (e.what === 'peck') return { text: call.pecked, tone: CLUCK, weight: 9, ms: 2200, people: [who(by), who(to)].filter(Boolean), style: 'combo' };
    if (onMe) return { text: call.fallen, sub: by && !onlyMe(e) ? fill(call.fallenSub, { name: by.name }) : undefined, tone: HURT, weight: 7, ms: 1500 };
    if (mine) return { text: call.takedown, sub: to?.name, tone: GOLD, weight: 6, ms: 1300 };
    return null;
  }
  if (e.name === 'crown' && to) {
    const text = onMe ? call.kingYou : fill(call.king, { name: to.name });
    return e.from != null ? { text: call.dethroned, sub: text, tone: GOLD, weight: 7, ms: 1900 } : { text, tone: GOLD, weight: 5, ms: 1600 };
  }
  if (e.name === 'ring') return { text: call.ringMoves, tone: GOLD, weight: 5, ms: 1800 };
  if (e.name === 'goal') return { text: fill(call.goal, { name: by?.name ?? TEAMS[e.team]?.name ?? '' }), tone: TEAMS[e.team]?.bright ?? GOLD, weight: 8, ms: 2200 };
  if (e.name === 'ult' && e.on && by) return { text: ABILITIES[by.cls + '.ult'].name, sub: by.name, tone: by.color, weight: mine ? 6 : by.ally ? 5 : 6, ms: 1500, style: 'ult', cls: by.cls };
  if (e.name === 'stage') {
    if (e.kind === 'burn') return { text: call.burn, sub: call.burnSub, tone: '#FF6A3D', weight: 8, ms: 2400, style: 'slam' };
    if (e.kind === 'barrels') return { text: call.barrels, tone: EMBER, weight: 6, ms: 1700 };
    if (e.kind === 'roar') return { text: call.roar, tone: '#BFD9FF', weight: 6, ms: 1700 };
    if (e.kind === 'drumstick') return { text: call.drumstick, tone: HEAL, weight: 4, ms: 1500 };
    if (e.kind === 'eggs') return { text: call.eggs, tone: BONE, weight: 4, ms: 1500 };
    if (e.kind === 'boo') return { text: call.boo, tone: CLUCK, weight: 4, ms: 1500 };
    if (e.kind === 'overtime') return { text: m.mode === 'arena' ? call.sudden : call.overtime, tone: EMBER, weight: 8, ms: 2000, style: 'slam' };
  }
  return null;
}
const onlyMe = (e) => e.by === e.to;

/** One line of the takedown feed. left did something to right. */
export function feed(e, frame) {
  const me = frame.me?.slot ?? -1, by = unit(frame, e.by), to = unit(frame, e.to), mine = [e.by, e.to, e.help].includes(me);
  if (e.name === 'fall' && to) return { left: e.by === e.to ? null : who(by), help: who(unit(frame, e.help)), icon: e.what === 'peck' ? 'chicken' : e.what?.includes('.') ? 'ability:' + e.what : 'skull', right: who(to), mine, tone: HURT };
  if (e.name === 'hush' && e.ok && by && to) return { left: who(by), icon: 'hush', right: who(to), mine, tone: HUSH };
  return null;
}

/** A short word that pops up at a body in the world. */
export function sign(e, frame) {
  const me = frame.me?.slot ?? -1;
  if (e.name === 'bonk' && e.to !== me) return { slot: e.to, text: HAZARDS[e.kind]?.sign ?? 'BONK!', tone: EMBER, big: true };
  if (e.name === 'hit' && e.what === 'barrel') return { slot: e.to, text: call.barreled, tone: EMBER, big: true };
  if (e.name === 'hit' && e.how === 'immune') return { slot: e.to, text: call.immune, tone: '#D8D2C4' };
  if (e.name === 'cc' && e.kind === 'immune') return { slot: e.to, text: call.immune, tone: '#D8D2C4' };
  if (e.name === 'slip') return { slot: e.to, text: call.slip, tone: '#FFF3C4', big: true };
  if (e.name === 'free') return { slot: e.by, text: call.free, tone: '#FFFFFF', big: true };
  if (e.name === 'hush' && e.ok && e.to !== me && e.by !== me) return { slot: e.to, text: call.hushedYou, tone: HUSH, big: true };
  if (e.name === 'boon') return { slot: e.by, text: BOON[e.boon]?.name ?? '', tone: HEAL };
  if (e.name === 'hype' && e.amount && (e.to === me || e.from === me) && !['steal', 'drain'].includes(e.why)) return { slot: me, text: (e.to === me && e.amount > 0 ? '+' : '-') + Math.abs(e.amount) + ' Hype', tone: HYPE };
  if (e.name === 'pop' && e.how === 'own' && MARKS[e.mark]) return { slot: e.to, text: MARKS[e.mark].name, tone: MARKS[e.mark].color };
  return null;
}

/** Things nobody sends because everybody can see them: healing fades, only one friend left. Call once per frame. */
export function createWatcher() {
  let round = '', dampened = false, last = false, most = 0;
  return (frame) => {
    const m = frame.match, key = m.n + '/' + m.round;
    if (key !== round || m.phase !== 'fight') {
      if (key !== round) (round = key), (dampened = last = false), (most = 0);
      if (m.phase !== 'fight') return null;
    }
    if (m.mode !== 'arena') return null;
    if (!dampened && frame.clock >= ROUND.dampenAt && frame.clock < ROUND.dampenAt + 4) {
      dampened = true;
      return { text: call.dampen, tone: '#C9B8A0', weight: 3, ms: 1500 };
    }
    if (m.ffa || last || !frame.me?.on) return null;
    let mates = 0, foes = 0;
    for (const u of frame.units) if (u.on && u.form === 'fighter' && u.hp > 0) u.ally ? mates++ : foes++;
    most = Math.max(most, mates);
    if (most > 1 && mates === 1 && foes > 0 && frame.me.form === 'fighter') {
      last = true;
      return { text: call.last, tone: GOLD, weight: 5, ms: 1700 };
    }
    return null;
  };
}

// ---------------------------------------------------------------- results

const number = (n) => Math.round(Number(n) || 0).toLocaleString('en-US');
/** @returns {{ id, title, line, icon, people: string[] }|null} one award as a sentence. nameOf: seat id -> name */
export function awardLine(award, nameOf = (id) => id) {
  const row = AWARDS.find((a) => a.id === award?.id);
  if (!row) return null;
  const people = [award.player, award.with].filter((id) => id != null).map(nameOf).filter(Boolean);
  return { id: row.id, title: row.title, line: fill(row.text, { n: number(award.n) }), icon: row.icon, people };
}
/** 'Tusk Clan leads the night 3-2'. score per team, or null in free-for-all evenings */
export function nightLine(night) {
  const score = night?.score;
  if (!Array.isArray(score) || score.length < 2 || !(score[0] + score[1])) return null;
  const text = Math.max(...score) + '-' + Math.min(...score);
  if (score[0] === score[1]) return { text: fill(TEXT.results.tied, { score: text }), color: BONE };
  const team = TEAMS[score[0] > score[1] ? 0 : 1];
  return { text: fill(TEXT.results.lead, { name: team.name, score: text }), color: team.bright };
}
export { number };
