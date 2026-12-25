// Neighbour Feud: two teams, picket fence, best of three with a card draft between rounds. OWNER: modes.
import { FEUD, RUMBLE } from '../../tune.js';
import { LAWN, CARDS } from '../../content.js';
import { onRug, setProp } from '../arenas.js';
import { items, molehill } from '../items.js';
import { goose, wakeGoose } from '../goose.js';
import { gold, plantGold, due } from '../gold.js';
import { chargesMax, emit, live, packSize, rivals, tower } from '../world.js';

/** Yellow against blue: the pair that stays apart in every kind of colour vision. lawn: index in LAWN */
export const TEAMS = [
  { name: 'Sunny Side', color: LAWN[2].tip, lawn: 2 },
  { name: 'Ocean Side', color: LAWN[5].tip, lawn: 5 },
];
const card = Object.fromEntries(CARDS.map((c) => [c.id, c]));
const value = (team) => TEAMS[team].lawn + 1;
const members = (w, team) => live(w).filter((m) => m.team === team);
/** Both players get this long for their card, then a short look at the result: FEUD.draft seconds in total. */
const LOOK = 0.8, CHOICE = (FEUD.draft - LOOK) / 2, BOT_CHOICE = 1.5;
/** What the awards need from the rounds before this one. */
const STATS = ['cut', 'stolen', 'lost', 'rams', 'hit', 'bites', 'passed', 'frenzy', 'gold', 'loops', 'air', 'fence'], BEST = ['worst', 'best'];

export const feud = {
  id: 'feud',
  systems: [gold, items, goose],
  setup(w) {
    const c = w.carry ?? { round: 1, wins: [0, 0] };
    // hands: cards per team, they last for the whole match. sweep: team that holds the clean sweep right now, sweepAt: host ms when it wins
    w.m.feud = { round: c.round, wins: [...c.wins], stage: 'play', cards: [], turn: -1, chooser: '', until: 0, score: [0, 0], hands: (c.hands ?? [[], []]).map((h) => [...h]), slot: -1, sweep: -1, sweepAt: 0 };
    w.m.draft = null;
    w.m.held = 0;
    for (const m of live(w)) {
      const old = c.stats?.[m.slot];
      if (old && old[0] === (m.seat ?? m.bot)) [...STATS, ...BEST].forEach((k, i) => (m.stat[k] = old[i + 1]));
    }
    deal(w);
    w.m.feud.hands.forEach((hand, team) => hand.includes('green') && green(w, team));
  },
  step(w, dt) {
    const f = w.m.feud, { arena, lawn } = w;
    deal(w);
    if (w.t >= FEUD.fenceAt) {
      const index = arena.props.findIndex((p) => p.kind === 'picket' && p.solid);
      if (index >= 0 && setProp(arena, index, false)) emit(w, 'fence'), emit(w, 'prop', { index, solid: 0, by: -1 });
    }
    if (due(w, dt, FEUD.goldAt - RUMBLE.goldWarn)) plantGold(w, w.rng.pick(arena.golds));
    if (due(w, dt, FEUD.gooseAt)) wakeForFeud(w);
    if (!w.rush && w.t >= w.len - FEUD.rushFor) (w.rush = true), emit(w, 'rush');
    f.hands.forEach((hand, team) => {
      const { every } = card.moles, n = Math.floor(w.t / every);
      if (!hand.includes('moles') || w.t < 6 || !due(w, dt, n * every + 6)) return;
      const all = members(w, team).filter((m) => m.stun <= 0);
      if (all.length) molehill(w, all[n % all.length]);
    });
    // Clean sweep: two thirds of the lawn for five seconds.
    const boss = lawn.share(value(0)) >= FEUD.sweep ? 0 : lawn.share(value(1)) >= FEUD.sweep ? 1 : -1;
    if (boss !== f.sweep) {
      w.m.held = 0;
      f.sweep = boss;
      f.sweepAt = boss < 0 ? 0 : Math.round(w.t0 + (w.t + FEUD.sweepFor) * 1000);
    }
    if (boss >= 0) w.m.held += dt;
  },
  /** Nobody gets rammed while selling at the own porch. */
  touch(w, by, to, how) {
    if (how < 0 || !rivals(by, to) || by.rammed?.includes(to.slot) || !w.arena.stalls.some((s) => s.team === to.team && onRug(s, to.x, to.z))) return false;
    (by.rammed ??= []).push(to.slot);
    emit(w, 'blocked', { by: by.slot, to: to.slot, x: to.x, z: to.z });
    return true;
  },
  /** Sticky Fingers: some of the hay that just flew out of `to` lands on the own tower. */
  ram(w, by, to) {
    if (!by.cards.includes('fingers')) return;
    let count = 0, bale = null;
    for (let k = w.loose.length - 1; k >= 0 && count < card.fingers.keep && by.pack.length < packSize(w, by); k--) {
      if (w.loose[k].from !== to.slot + 1 || w.loose[k].at !== w.t) continue;
      [bale] = w.loose.splice(k, 1);
      by.pack.push(bale.value);
      count++;
    }
    if (!count) return;
    tower(by);
    emit(w, 'take', { slot: by.slot, x: bale.x, z: bale.z, count, gold: 0 });
  },
  over(w) {
    const f = w.m.feud, count = [0, 1].map((t) => w.lawn.count[value(t)]);
    if (f.stage === 'draft') return { next: true }; // a new host in the middle of the draft
    const swept = f.sweep >= 0 && w.m.held >= FEUD.sweepFor;
    if (w.t < w.len && !swept) return null;
    const coins = [0, 1].map((t) => members(w, t).reduce((sum, m) => sum + m.coins, 0));
    const team = count[0] !== count[1] ? (count[0] > count[1] ? 0 : 1) : coins[0] >= coins[1] ? 0 : 1;
    f.wins[team]++;
    f.score = count.map((n) => Math.round((n / w.arena.mowable) * 1000) / 10);
    f.sweep = -1;
    if (swept) emit(w, 'sweep', { team });
    emit(w, 'round', { number: f.round, winner: team });
    if (f.wins[team] >= FEUD.rounds) {
      f.stage = 'done';
      return { winners: members(w, team).map((m) => m.slot), team, title: TEAMS[team].name + ' wins!', subtitle: f.wins.join(' : ') };
    }
    const taken = f.hands.flat();
    f.stage = 'draft';
    f.cards = w.rng.shuffle(CARDS.map((c) => c.id).filter((id) => !taken.includes(id))).slice(0, 3);
    turn(w, 1 - team);
    return { next: true };
  },
  /** Between rounds. The loser takes one of three cards, then the winner one of the other two. Then a fresh lawn. */
  next(w, dt) {
    const f = w.m.feud, d = w.m.draft;
    d.left -= dt;
    if (f.turn < 0) return d.left > 0 ? null : carry(w);
    let m = w.mowers[f.slot];
    if (!m) return turn(w, f.turn), null; // left the room
    f.chooser = m.seat ?? '';
    if (d.left <= (m.auto ? CHOICE - BOT_CHOICE : 0)) take(w, w.rng.pick(f.cards));
    return null;
  },
  action(w, m, name, data) {
    if (name !== 'draft') return undefined;
    const f = w.m.feud;
    if (f.stage !== 'draft' || f.turn < 0) throw Error('No cards on the table');
    if (m.slot !== f.slot) throw Error(m.team === f.turn ? 'Your team mate chooses' : 'Wait for your turn');
    if (!f.cards.includes(data?.card)) throw Error('That card is gone');
    take(w, data.card);
    return { card: data.card };
  },
  shared: (w) => w.m.feud,
  save: (w) => ({ feud: w.m.feud, left: w.m.draft?.left ?? 0 }),
  load(w, data) {
    w.m.feud = data.feud;
    w.m.draft = data.feud.stage === 'draft' ? { left: Math.max(1, data.left) } : null;
    if (w.m.draft && data.feud.turn >= 0) turn(w, data.feud.turn);
    deal(w);
  },
};

/** Cards belong to the team, so a friend who joins late has them as well. */
function deal(w) {
  const { hands } = w.m.feud, size = [0, 1].map((t) => members(w, t).length);
  for (const m of live(w)) {
    if (m.cards.join() !== hands[m.team].join()) (m.cards = hands[m.team]), (m.charges = chargesMax(m));
    m.extraSaw = size[m.team] ? (Math.max(0, size[1 - m.team] - size[m.team]) * 0.6) / size[m.team] : 0;
  }
}
/** Green Fingers: the round starts with a painted patch around the own porches. */
function green(w, team) {
  const { arena, lawn } = w, homes = w.homes.filter((h) => h.value === value(team)), cells = [];
  for (let i = 0; i < lawn.N; i++) {
    if (!arena.grass[i] || lawn.own[i] === value(team) || lawn.home[i] || lawn.x(i) > 0 !== team > 0) continue;
    cells.push([Math.min(...homes.map((h) => Math.hypot(lawn.x(i) - h.x, lawn.z(i) - h.z))), i]);
  }
  cells.sort((a, b) => a[0] - b[0]);
  for (const [, i] of cells.slice(0, Math.max(0, Math.round(arena.mowable * card.green.start) - lawn.count[value(team)]))) lawn.set(i, value(team), w.t);
}
/** The goose goes for the biggest tower. The Goose Whisperer sends it to the neighbours, always. */
function wakeForFeud(w) {
  const friend = w.m.feud.hands.findIndex((hand) => hand.includes('whisper'));
  if (friend < 0) return wakeGoose(w);
  const prey = members(w, 1 - friend).sort((a, b) => b.pack.length - a.pack.length)[0];
  wakeGoose(w, prey ? { target: prey.slot, from: friend ? -1 : 1 } : {});
}

// ---- draft

function turn(w, team) {
  const f = w.m.feud, all = members(w, team), people = all.filter((m) => m.seat && !m.away), m = (people.length ? people : all).sort((a, b) => a.stat.cut - b.stat.cut)[0];
  w.m.draft = { left: w.m.draft && f.turn === team ? w.m.draft.left : CHOICE };
  Object.assign(f, { turn: team, slot: m?.slot ?? -1, chooser: m?.seat ?? '', until: Math.round(w.t0 + (w.t + w.m.draft.left) * 1000) });
  if (!m) take(w, w.rng.pick(f.cards)); // an empty side
}
function take(w, id) {
  const f = w.m.feud, team = f.turn, first = f.cards.length === 3;
  f.hands[team].push(id);
  f.cards = f.cards.filter((c) => c !== id);
  emit(w, 'draft', { team, card: CARDS.findIndex((c) => c.id === id), next: first ? 1 - team : -1 });
  if (first) return turn(w, 1 - team);
  Object.assign(f, { turn: -1, slot: -1, chooser: '', until: Math.round(w.t0 + (w.t + LOOK) * 1000) });
  w.m.draft = { left: LOOK };
}
function carry(w) {
  const { round, wins, hands } = w.m.feud, stats = {};
  for (const m of live(w)) stats[m.slot] = [m.seat ?? m.bot, ...[...STATS, ...BEST].map((k) => Math.round(m.stat[k] * 1000) / 1000)];
  return { round: round + 1, wins, hands, stats };
}
