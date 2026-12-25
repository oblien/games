// Who the bots are and how good they are. Bots take heroes their side does not have yet, and step aside when a person wants the same one.
import { HERO, HERO_IDS } from '../data/heroes.js';

const NAMES = new Set(HERO_IDS.map((id) => HERO[id].name));
const rivals = (a, b) => a.team === null || a.team !== b.team;

/**
 * Give every bot a hero of its own. At the start of a match at once, later from its next life on.
 * A bot that plays on for a person keeps his hero and his name.
 */
export function castBots(w) {
  const wants = (a) => a.nextHero ?? a.hero;
  for (const a of w.archers) {
    if (a.person || a.free || !NAMES.has(a.name)) continue;
    const others = w.archers.filter((b) => b !== a && !b.free && (a.team === null || b.team === a.team) && (b.person || b.slot < a.slot || !NAMES.has(b.name)));
    if (others.some((b) => wants(b) === wants(a))) {
      const taken = new Set(w.archers.filter((b) => b !== a && !b.free && (a.team === null || b.team === a.team)).map(wants));
      const everywhere = new Set(w.archers.filter((b) => b !== a && !b.free).map(wants));
      const free = HERO_IDS.filter((id) => !taken.has(id)), fresh = free.filter((id) => !everywhere.has(id)), list = fresh.length ? fresh : free;
      if (!list.length) continue;
      const hero = w.rng.pick(list);
      if (a.alive) a.nextHero = hero;
      else dress(a, hero);
    } else if (!a.nextHero && a.name !== HERO[a.hero].name) dress(a, a.hero);
  }
}
/** Hero, name and hat of a bot. */
export function dress(a, hero) {
  a.hero = hero;
  a.name = HERO[hero].name;
  a.hat = HERO[hero].hat;
  a.nextHero = null;
}

/**
 * Automatic level, called now and then. score: per side. Rivals of people get better when the people lead by 5 and milder when they trail by 4.
 * Bots that play with people stay between 2 and 3.
 */
export function autoLevel(w, score, up = 5, down = 4) {
  const people = [0, 1].map((t) => w.archers.filter((a) => a.person && !a.away && a.team === t).length);
  if (!people[0] && !people[1]) return;
  for (const a of w.archers) {
    if (a.free || (a.person && !a.away)) continue;
    const with_ = people[a.team], against = people[1 - a.team], lead = score[1 - a.team] - score[a.team];
    if (!with_ && against) a.level = Math.max(1, Math.min(5, a.level + (lead >= up ? 1 : lead <= -down ? -1 : 0)));
    else a.level = lead > 0 ? 3 : 2;
  }
}
export { rivals };
