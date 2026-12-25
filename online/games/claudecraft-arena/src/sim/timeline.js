// The course of a match: rounds of the Arena, fire, fading healing, the pick of a boon. King of the Ring lives in ring.js.
import { BOON, BOONS } from '../data/boons.js';
import { CLASSES, TEAM_HEALTH } from '../data/classes.js';
import { HYPE, RING, ROUND } from '../data/rules.js';
import { dampening, fireRadius, spawnPoint } from './arena.js';
import { alive, boon, enemies, twist } from './kit.js';

export function timeline(k) {
  const { emit } = k;

  /** Seconds since FIGHT, negative before. Stands still when the round is decided. */
  function clock(S) {
    const m = S.m;
    if (m.phase === 'fight') return (S.now - m.startsAt) / 1000;
    if (m.phase === 'intro' || m.phase === 'ready') return (S.now - m.endsAt) / 1000;
    return S.lasted;
  }
  function phase(S, name, seconds = 0) {
    S.m.phase = name;
    S.m.startsAt = Math.round(S.now);
    S.m.endsAt = seconds ? Math.round(S.now + seconds * 1000) : 0;
    S.turn++;
  }
  const count = (S, team) => S.slots.filter((u) => u.team === team).length;

  /** Health, cooldowns and place for a new round or a new life. */
  function refresh(S, u, spot) {
    const m = S.m, size = m.ffa ? 2 : Math.min(4, Math.max(1, m.size));
    const [tough, might] = m.ffa ? [1, 1] : k.underdog(count(S, u.team), count(S, 1 - u.team));
    u.hpMax = Math.round(CLASSES[u.cls].health * TEAM_HEALTH[size] * tough * (boon(u, 'dinner')?.health ?? 1));
    Object.assign(u, {
      form: 'fighter', hp: u.hpMax, shield: 0, might, cast: null, ult: null, mark: null, until: {}, dots: [], meals: [], controls: { head: [], feet: [] }, hurtBy: {}, used: {}, cluck: null, flung: null, rush: null,
      queue: null, flexAt: 0, busy: 0, hurtAt: S.now, dealtAt: S.now, bonkAt: 0, faded: false, eggAt: 0, hatchAt: 0, backAt: 0, spare: boon(u, 'doubledash') ? 1 : 0, bolts: null, fireTime: 0, hushedAt: 0, act: 'none', actAt: S.now, actEnd: 0, heldAt: 0,
      ready: { mark: 0, smash: 0, big: 0, dash: 0, hush: 0, break: 0, strike: 0, flex: 0, pose: 0, peck: 0, egg: 0, flutter: 0, bawk: 0 }, strike: { step: 0, at: 0 },
    });
    Object.assign(u.body, { x: spot.x, z: spot.z, y: 0, yaw: spot.yaw, vx: 0, vz: 0, drive: null, radius: CLASSES[u.cls].radius });
    u.jumped = S.now;
  }

  // ---------------------------------------------------------------- Arena

  function line(S, room) {
    for (const team of [0, 1]) S.slots.filter((u) => u.team === team).forEach((u, i, all) => refresh(S, u, spawnPoint(team, i, all.length, room)));
  }
  function startRound(S, first = false) {
    const m = S.m;
    m.round++;
    m.winner = null;
    S.things = [];
    S.shots = [];
    S.zones = [];
    S.draft = null;
    Object.assign(S, { dampen: 0, fire: 99, lasted: 0, next: null, told: {}, decideAt: 0, fightAt: 0, eventAt: ROUND.eventFirst - ROUND.eventWarn, quiet: 0 });
    line(S, first);
    for (const u of S.slots) {
      const behind = Math.max(0, m.score[1 - u.team] - m.score[u.team]);
      u.hype = Math.min(100, Math.min(HYPE.carryMax, u.hype * (m.round > 1 ? HYPE.carry : 0)) + (boon(u, 'headstart')?.hype ?? 0) + (behind >= 2 ? ROUND.behindHype : 0));
      if (m.sudden) (u.hp = Math.round(u.hpMax * ROUND.suddenHealth)), (u.hype = 100);
    }
    phase(S, first ? 'intro' : 'ready', first ? ROUND.intro : ROUND.ready);
    emit('round', { kind: first ? 'intro' : 'ready', n: m.round, winner: null });
  }
  function go(S) {
    phase(S, 'fight');
    // A restored King of the Ring goes on where it stopped.
    if (S.resume) (S.m.startsAt -= Math.round(S.resume * 1000)), (S.eventAt = Math.ceil(S.resume) + 10), (S.foodAt = S.resume + 25), (S.resume = 0);
    S.fightAt = S.now;
    // The rogue may be gone after a second and a half.
    for (const u of S.slots) u.hurtAt = u.dealtAt = S.now - 2500;
    emit('round', { kind: 'go', n: S.m.round, winner: null });
    k.cheer(S, 0.35);
  }

  /** Things that both timed modes share: crowd food, stage events, the bored crowd. */
  function common(S, t) {
    if (S.eventAt && t >= S.eventAt && !S.next) {
      if (S.fire > 16) k.stage(S);
      S.eventAt += ROUND.eventEvery;
    }
    k.staged(S);
    const rain = twist(S).every;
    if (rain && S.now >= (S.rainAt ?? 0)) {
      S.rainAt = S.now + rain * 1000;
      k.eggFalls(S);
    }
    for (const u of S.slots) {
      if (!alive(u)) continue;
      u.stats.aliveTime += S.dt;
      if (!(u.until.ult > S.now)) k.hype(S, u, HYPE.perSecond * S.dt);
      // Nobody may hide: the crowd shows where you are and takes your Hype.
      const bored = S.now - Math.max(u.hurtAt, u.dealtAt, S.fightAt) > ROUND.staleAfter * 1000 && enemies(S, u).length;
      if (!bored) continue;
      u.hype = Math.max(0, u.hype - ROUND.staleDrain * S.dt);
      if (S.now - (u.booAt ?? 0) > 6000) {
        u.booAt = S.now;
        emit('stage', { kind: 'boo', x: u.body.x, z: u.body.z, yaw: 0, ms: 2000 });
      }
    }
  }
  function burn(S) {
    if (S.fire >= 60) return;
    for (const u of S.slots) {
      if (!alive(u) || Math.hypot(u.body.x, u.body.z) <= S.fire) {
        u.fireTime = 0;
        continue;
      }
      const before = u.fireTime;
      u.fireTime += S.dt;
      k.later(u, 'burn', S.now + 300);
      // Twice a second, and it hurts more the longer you stay.
      if (Math.floor(before * 2) !== Math.floor(u.fireTime * 2) || before === 0) k.hurt(S, null, u.i, ((ROUND.burnDamage + ROUND.burnGrow * Math.floor(u.fireTime)) * u.hpMax) / 2 / (twist(S).power ?? 1), 'fire', 'tick');
    }
  }
  function arena(S) {
    const m = S.m, t = clock(S);
    if (m.phase === 'intro' || m.phase === 'ready') {
      if (S.now >= m.endsAt) go(S);
      return null;
    }
    if (m.phase === 'fight') {
      S.dampen = dampening(t);
      S.fire = fireRadius(t, twist(S).fire ?? 0);
      if (t >= ROUND.burnAt && !S.told.burn) {
        S.told.burn = true;
        emit('stage', { kind: 'burn', x: 0, z: 0, yaw: 0, ms: (ROUND.burnEnd - ROUND.burnAt) * 1000 });
        k.cheer(S, 0.3);
      }
      if (t >= ROUND.drumstickAt && !S.told.food) (S.told.food = true), k.feed(S);
      common(S, t);
      burn(S);
      const left = [0, 1].map((team) => S.slots.some((u) => u.team === team && alive(u)));
      if (left[0] && left[1] && t < ROUND.limit - 1) return null;
      // A moment of grace: blows that are already in the air may still make it a draw.
      if (!S.decideAt) S.decideAt = S.now + (left[0] && left[1] ? 0 : 220);
      if (S.now < S.decideAt) return null;
      const health = [0, 1].map((team) => S.slots.filter((u) => u.team === team && alive(u)).reduce((n, u) => n + u.hp / u.hpMax, 0));
      finish(S, health[0] === health[1] ? null : health[0] > health[1] ? 0 : 1);
      return null;
    }
    if (m.phase === 'end' && S.now >= m.endsAt) {
      if (Math.max(...m.score) >= m.goal) return over(S);
      deal(S);
      return null;
    }
    if (m.phase === 'draft') {
      choose(S);
      if (S.now < S.draft.endsAt) return null;
      S.draft.picked.forEach((id, i) => {
        const card = id ?? S.draft.cards[i]?.[0];
        if (card && S.slots[i] && !S.slots[i].boons.includes(card)) S.slots[i].boons.push(card);
      });
      startRound(S);
    }
    return null;
  }
  /** @param {number|null} winner team, null = both fell */
  function finish(S, winner) {
    const m = S.m;
    S.lasted = clock(S);
    m.winner = winner;
    if (winner != null) m.score[winner]++;
    // Both fell: both score, unless that would crown two champions. Then it is Sudden Cluck.
    else if (m.score.some((n) => n + 1 < m.goal)) m.score = m.score.map((n) => n + 1);
    m.sudden = winner == null && m.score[0] === m.score[1] && m.score[0] >= m.goal - 1;
    if (winner == null && m.score[0] >= m.goal && m.score[1] >= m.goal) m.score = [m.goal - 1, m.goal - 1];
    phase(S, 'end', ROUND.endPause);
    for (const u of S.slots) {
      if (u.cast) k.stopCast(S, u, 'cancel');
      k.endUlt(S, u);
      k.stopFlex(u);
      u.dots = [];
      u.meals = [];
      if (alive(u) && u.team === winner) k.act(u, 'win', 60000, S.now);
    }
    S.shots = [];
    S.zones = [];
    S.next = null;
    S.fire = 99;
    emit('round', { kind: 'end', n: m.round, winner });
    k.cheer(S, 0.7);
  }
  function over(S) {
    phase(S, 'over');
    emit('round', { kind: 'over', n: S.m.round, winner: S.m.winner });
    return 'over';
  }

  // ---------------------------------------------------------------- the boon draft

  function hand(S, u) {
    const d = k.dice(S), m = S.m, free = BOONS.filter((b) => !u.boons.includes(b.id) && (!b.cls || b.cls === u.cls));
    const own = d.shuffle(free.filter((b) => b.cls)), rest = d.shuffle(free.filter((b) => !b.cls));
    const many = m.score[u.team] < m.score[1 - u.team] ? ROUND.draftBehind : ROUND.draftCards;
    // The first draft always has a card of the class, later ones often.
    const cards = own.length && (m.round === 1 || d.chance(0.6)) ? [own.shift()] : [];
    while (cards.length < many && rest.length) cards.push(rest.shift());
    return d.shuffle(cards).map((b) => b.id);
  }
  function deal(S) {
    const d = k.dice(S);
    phase(S, 'draft', ROUND.draft);
    S.draft = { endsAt: S.m.endsAt, cards: S.slots.map((u) => hand(S, u)), picked: S.slots.map(() => null), auto: S.slots.map((u) => (u.isBot ? S.now + d.range(700, 2600) : 0)) };
    emit('round', { kind: 'draft', n: S.m.round, winner: S.m.winner });
  }
  function choose(S) {
    const D = S.draft;
    S.slots.forEach((u, i) => {
      if (!D.cards[i]) (D.cards[i] = hand(S, u)), (D.picked[i] = null), (D.auto[i] = u.isBot ? S.now + 900 : 0);
      if (!D.picked[i] && D.auto[i] && S.now >= D.auto[i]) pick(S, i, k.dice(S).pick(D.cards[i]));
    });
  }
  /** @returns {boolean} false: no such card */
  function pick(S, slot, id) {
    const D = S.draft;
    if (S.m.phase !== 'draft' || !D || !D.cards[slot]?.includes(id) || !BOON[id]) return false;
    D.picked[slot] = id;
    S.turn++;
    // Everybody has chosen: a short look around, then on.
    if (S.slots.every((_, i) => D.picked[i])) D.endsAt = S.m.endsAt = Math.min(D.endsAt, Math.round(S.now + 900));
    return true;
  }

  return { clock, phase, refresh, startRound, go, common, burn, arena, finish, over, pick, count, hand, RING };
}
