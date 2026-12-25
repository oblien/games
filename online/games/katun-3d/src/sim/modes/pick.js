// CONTENT. Six seconds, three cards, one tap. Everybody of a house votes, cousins think for two seconds, a draw is drawn.
import { blueprint, cardsFor } from '../../data/blueprints.js';

/** How much a cousin likes a card: cheap ones first, the rest is taste */
const taste = (g, id) => {
  const d = blueprint(id);
  return 1 + g.rng() * 1.6 - (d.wood + d.stone) * 0.14;
};
const teamOf = (m, h) => m.bodies.filter((b) => b.house === h && !b.temp);
const person = (b) => !!b.seat && !b.nap;
const allOf = (m) => Array.from({ length: m.houses }, (_, h) => h);

/** The house has decided */
function decide(g, h) {
  const { vote } = g.m, tally = {};
  if (vote.done[h]) return;
  for (const b of teamOf(g.m, h)) if (vote.votes[b.id]) tally[vote.votes[b.id]] = (tally[vote.votes[b.id]] ?? 0) + 1;
  const top = Math.max(0, ...Object.values(tally)), best = Object.keys(tally).filter((id) => tally[id] === top);
  vote.done[h] = best.length ? g.rng.pick(best) : [...vote.cards].sort((a, b) => taste(g, b) - taste(g, a))[0];
}
/** Put the scaffold of a card into the yard of this house. More than one home (One Village): the first without a scaffold. */
function scaffold(g, h, id, open) {
  const { m } = g;
  if (open) return void open(g, h, id);
  const home = m.homes.find((x) => x.house === h && !x.dark && !x.site) ?? m.homes.find((x) => x.house === h && !x.dark);
  if (home) home.site = { id, wood: 0, stone: 0, blows: 0 };
}
/** @param {(g:any, house:number, id:string)=>void} [openSite] from the building rules */
export const pickSegment = (openSite) => ({
  enter(g) {
    const { m } = g;
    m.vote = { until: m.t1, cards: cardsFor(m.season), votes: {}, done: {}, ...(g.bonus ? { bonus: true } : {}) };
    g.bonus = false;
  },
  step(g) {
    const { m } = g, { vote } = m;
    if (!vote || g.now >= vote.until - 100) return;
    const since = g.now - m.t0, left = vote.until - g.now;
    for (const h of allOf(m)) {
      if (vote.done[h]) continue;
      const team = teamOf(m, h), people = team.filter(person), chosen = people.map((b) => vote.votes[b.id]).filter(Boolean);
      for (const b of team) {
        if (person(b) || vote.votes[b.id] || since < 2000 + (b.id % 6) * 170) continue;
        // Cousins are polite: with a person in the house they wait for him and agree.
        if (chosen.length) vote.votes[b.id] = g.rng.pick(chosen);
        else if (!people.length || left < 1300) vote.votes[b.id] = [...vote.cards].sort((x, y) => taste(g, y) - taste(g, x))[0];
      }
      if (left < 750 || (team.length && team.every((b) => vote.votes[b.id]))) decide(g, h);
    }
  },
  exit(g) {
    const { m } = g, { vote } = m;
    if (!vote) return;
    for (const h of allOf(m)) {
      decide(g, h);
      scaffold(g, h, vote.done[h], openSite);
      // One Village won the contest: the second best card is built as well
      if (vote.bonus) scaffold(g, h, g.rng.pick(vote.cards.filter((id) => id !== vote.done[h])), openSite);
    }
    m.vote = null;
  },
});
/** Reliable request of a person. A changed mind is fine until the house has decided. */
export function castVote(g, b, data) {
  const { m } = g, card = data?.card;
  if (m.kind !== 'pick' || !m.vote) throw Error('No cards on the table');
  if (!m.vote.cards.includes(card)) throw Error('Unknown card');
  if (m.vote.done[b.house]) throw Error('Your house has decided');
  m.vote.votes[b.id] = card;
  return { card };
}
