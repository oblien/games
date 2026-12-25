// How a wind-up behaves in a meeting: statement, claims, answers, vote, last words. Same words and the same limits as people. DESIGN.md 4.3. Pure. Owner: core.
// Knows only what mind.js knows. Nobody interrupts: a wind-up waits a moment after somebody else has spoken, answers to a direct question come first.
import { KITS } from '../data/kits.js';
import { MEET } from '../data/config.js';
import { HARD, WHY, DID, blame, suspicion, proof, known, judge, hear, string, learn } from './mind.js';

export function talk(m) {
  const { b, shared, mine, now } = m, meet = shared.meet;
  if (!meet) return;
  if (b.met !== meet.id) Object.assign(b, { met: meet.id, heard: -1, judged: false, stated: null, replies: [], agenda: [], said: 0, saidAt: -1e9, lastAt: now, heat: {}, voteAt: 0, runoff: false, worded: false, learned: false, betAt: 0, blamed: -1 }), (b.dead += meet.fell.length);
  if (mine.dead) return gallery(m);
  if (m.phase === 'alibi') return state(m);
  if (m.phase === 'floor') return floor(m);
  if (m.phase === 'reveal' || m.phase === 'exit') return aftermath(m);
}
const isPerson = (m, i) => !!m.shared.cast.find((c) => c.i === i)?.seat;
/** Wind-ups that spoke against somebody in this meeting. */
const windups = (m, t) => Object.keys(m.b.heat[t] ?? {}).filter((i) => Number(i) !== m.mine.i && !isPerson(m, Number(i))).length;
/** Fairness: at most two wind-ups against the same person, unless there is a hard fact. */
const mayAccuse = (m, t, points) => points >= HARD || !isPerson(m, t) || windups(m, t) < 2;

// ---- "Where were you?" -------------------------------------------------------------------------------------------

function state(m) {
  const { b, now, rng, folk } = m;
  b.stated ??= { at: b.since + Math.min(7200, rng.range(1500, 6000) * folk.talk), c: statement(m) };
  if (now >= b.stated.at && !b.stated.done) (b.stated.done = true), m.act('say', { c: b.stated.c });
}
export function statement(m) {
  const { b, mine, rng, level, deck } = m, truth = mine.truth ?? { r: 0, w: -1 }, near = deck.next[truth.r] ?? [];
  const own = (r, w = -1) => ({ k: 'alibi', r, w });
  // Only somebody with something to hide lies. A Lurker who was a good colleague this time says so.
  const guilty = mine.side === 'lurker' && (b.metAt - b.killed < 40000 || b.under > b.metAt - 25000 || truth.r === m.shared.meet.room);
  if (mine.side === 'drifter' && rng.chance(0.5)) return own(rng.pick(m.plan.dryRooms));
  if (guilty) {
    const seen = b.trail.filter((x) => x.r !== truth.r && x.r !== b.killRoom && b.metAt - x.t < 45000).at(-1), safe = mine.alibis.find((x) => x.kind === 'safe');
    if (level.lie === 'any') return own(rng.pick(m.plan.dryRooms));
    if (level.lie === 'seen' && seen) return own(seen.r);
    if (safe && safe.r !== b.killRoom) return own(safe.r);
    return own(seen?.r ?? near.find((r) => r !== b.killRoom) ?? truth.r);
  }
  if (rng.chance(b.bot === 'gadget' ? 0.15 : level.wrong) && near.length) return own(rng.pick(near));
  return own(truth.r, truth.w >= 0 && rng.chance(0.95) ? truth.w : -1);
}

// ---- the floor ---------------------------------------------------------------------------------------------------

function floor(m) {
  const { b, shared, now, rng, folk } = m, meet = shared.meet;
  if (!b.judged) {
    b.judged = true;
    judge(m);
    b.agenda = agenda(m);
    let at = b.since + rng.range(900, 6500) * folk.talk;
    for (const x of b.agenda) (x.at = x.points >= HARD ? b.since + rng.range(500, 1900) : at), (at += rng.range(3200, 7500) * folk.talk);
    b.voteAt = b.since + rng.range(4200, 14000);
  }
  for (const s of meet.strings) string(m, s);
  for (const row of meet.log)
    if (row.n > b.heard) {
      b.heard = row.n;
      if (row.i === m.mine.i) continue;
      b.lastAt = now;
      if (row.c.k === 'accuse' || (row.c.k === 'saw' && row.c.a !== DID.fix)) (b.heat[row.c.t] ??= {})[row.i] = 1;
      react(m, row);
      hear(m, row);
    }
  speak(m);
  vote(m);
}
/** What I want to say on my own, the strongest fact first. */
function agenda(m) {
  const { b, mine, rng, folk, shared, level } = m, meet = shared.meet, list = [], least = folk.fact || 22;
  const claim = (i, f) => {
    if (f.kind === 'kill') return rng.chance(0.5) ? { k: 'saw', t: i, a: DID.body, r: room(f) } : { k: 'accuse', t: i, y: WHY.near };
    if (f.kind === 'tunnel') return { k: 'saw', t: i, a: DID.tunnel, r: room(f) };
    if (f.kind === 'near' && rng.chance(0.65)) return { k: 'saw', t: i, a: DID.body, r: room(f) };
    if (f.kind === 'last' && rng.chance(0.6)) return { k: 'saw', t: i, a: DID.chase, r: room(f) };
    if (f.kind === 'fake') return { k: 'saw', t: i, a: DID.fake, r: room(f) };
    return { k: 'accuse', t: i, y: f.y };
  };
  const room = (f) => (f.r >= 0 ? f.r : Math.max(0, meet.room));
  for (const c of known(m)) {
    if (mine.mates.includes(c.i) || c.i === b.friend) continue;
    const f = proof(m, c.i);
    if (f && f.points >= least) list.push({ c: claim(c.i, f), points: f.points });
  }
  list.sort((x, y) => y.points - x.points);
  const out = list.slice(0, folk.chat);
  if (mine.side === 'lurker' && out.length < 2) {
    // Point at somebody who already looks bad. A bold one invents what it saw.
    const crowd = known(m).filter((c) => !mine.mates.includes(c.i)), tangled = crowd.filter((c) => meet.strings.some((s) => s.a === c.i || s.b === c.i));
    const t = (tangled.length ? rng.pick(tangled) : rng.pick(crowd))?.i;
    if (t !== undefined && meet.kind === 'body' && rng.chance(level.lie === 'seen' ? 0.32 : 0.18)) out.push({ c: { k: 'saw', t, a: DID.body, r: Math.max(0, meet.room) }, points: 26 });
    else if (t !== undefined && tangled.length && rng.chance(0.45)) out.push({ c: { k: 'accuse', t, y: WHY.story }, points: 20 });
  }
  if (b.bot === 'rascal' && !b.joked && rng.chance(0.7)) {
    const t = rng.pick(known(m).filter((c) => !mine.mates.includes(c.i)))?.i;
    if (t !== undefined) (b.joked = true), out.push({ c: { k: 'accuse', t, y: WHY.gut }, points: 1 });
  }
  if (b.bot === 'crumb' || (!out.length && !folk.fact && rng.chance(0.42))) {
    // Who was alone, or said nothing at all?
    const odd = known(m).filter((c) => !mine.mates.includes(c.i) && !out.some((x) => x.c.t === c.i) && (!meet.alibis?.[c.i] || meet.alibis[c.i].w < 0));
    for (const c of rng.shuffle(odd).slice(0, b.bot === 'crumb' ? 2 : 1)) out.push({ c: { k: 'ask', t: c.i }, points: 0 });
  }
  if (mine.side === 'crew' && mine.kits[0] === 'plumber' && b.under > b.metAt - 60000) out.unshift({ c: { k: 'role', y: 'plumber' }, points: 30 });
  return out;
}
const say = (b, c, at, about = -1) => b.replies.length < 4 && b.replies.push({ c, at, about });
/** Somebody has said something. Do I have an answer? */
function react(m, row) {
  const { b, mine, rng, folk, now, level, shared } = m, { i, c } = row, me = mine.i, meet = shared.meet, soon = now + rng.range(700, 2300) * Math.min(1.4, folk.talk);
  const answer = (y) => ({ k: 'answer', y }), alive = (t) => t >= 0 && known(m).some((o) => o.i === t);
  const attack = c.k === 'accuse' || (c.k === 'saw' && c.a !== DID.fix);
  if ((attack || c.k === 'ask') && c.t === me) {
    b.replies = b.replies.filter((x) => x.about !== me);
    const best = known(m).filter((o) => !mine.mates.includes(o.i)).map((o) => [o.i, proof(m, o.i)]).filter((x) => x[1]).sort((x, y) => y[1].points - x[1].points)[0];
    const options = [];
    if (mine.side === 'drifter') options.push([answer(4), 5], [answer(3), 2], [{ k: 'role', y: rng.pick(['mimic', 'stalker', 'puffer']) }, 1]);
    else {
      const w = mine.truth?.w ?? -1, honest = mine.side === 'crew';
      if (honest && alive(w)) options.push([{ k: 'defend', t: w, y: 0 }, 5]);
      if (c.k === 'ask') options.push([answer(3), 1], [answer(1), 0.5]);
      else options.push([answer(2), honest ? 2.5 : 4], [answer(1), 1.5], [answer(3), b.killRoom >= 0 || c.k === 'saw' ? 1.5 : 0.5]);
      if (best && best[1].points >= 20 && mayAccuse(m, best[0], best[1].points)) options.push([{ k: 'accuse', t: best[0], y: best[1].y }, 3]);
      else if (attack && alive(i) && !mine.mates.includes(i) && mayAccuse(m, i, 0)) options.push([{ k: 'accuse', t: i, y: honest ? WHY.gut : WHY.story }, honest ? 0.8 : 2]);
      if (!b.told) options.push([{ k: 'role', y: honest ? mine.kits[0] : level.lie === 'seen' ? rng.pick(['deckhand', 'spark', 'tracker']) : 'deckhand' }, honest && mine.kits[0] !== 'deckhand' ? 2.5 : 1.2]);
      if (b.bot === 'turnip') options.push([answer(4), 6]);
    }
    const first = rng.weighted(options);
    if (first.k === 'role') b.told = true;
    say(b, first, now + rng.range(600, 1900), me);
    return;
  }
  if (c.k === 'role' && mine.side === 'crew' && c.y !== 'deckhand' && mine.kits.includes(c.y)) return say(b, rng.chance(0.5) ? answer(2) : { k: 'accuse', t: i, y: WHY.story }, soon);
  if (!attack || i === me) {
    if (c.k === 'answer' && c.y === 4 && rng.chance(b.bot === 'rascal' ? 0.4 : 0.05)) say(b, answer(4), soon);
    return;
  }
  const t = c.t, own = proof(m, t), friend = t === b.friend && b.bot === 'biscuit';
  if (!alive(t)) return;
  if (mine.mates.includes(t)) return void (rng.chance(level.lie === 'seen' ? 0.3 : 0.18) && say(b, { k: 'defend', t, y: 3 }, soon));
  if (friend) return say(b, { k: 'defend', t, y: rng.pick([0, 3, 3]) }, soon);
  if (mine.side === 'crew') {
    const together = mine.truth?.w === t && meet.alibis?.[t]?.r === mine.truth.r;
    if (b.clear[t] === -1) return say(b, { k: 'defend', t, y: 1 }, soon);
    if (together && suspicion(m, t) < 48 && rng.chance(0.8)) return say(b, { k: 'defend', t, y: 0 }, soon);
    if (b.duos.some((d) => d.i === t && d.tide === b.tide) && !meet.facts.spoiled && suspicion(m, t) < 45 && rng.chance(0.5)) return say(b, { k: 'defend', t, y: 2 }, soon);
  } else if (mine.side === 'lurker' && !b.pushed && rng.chance(0.3) && mayAccuse(m, t, 0)) return (b.pushed = true), say(b, { k: 'accuse', t, y: own?.y ?? WHY.gut }, soon);
  if (own && own.points >= Math.max(20, folk.fact) && !b.agenda.some((x) => x.c.t === t) && rng.chance(0.55) && mayAccuse(m, t, own.points)) return say(b, { k: 'accuse', t, y: own.y }, soon);
  if (b.bot === 'dot' && c.k === 'accuse' && rng.chance(0.6) && mayAccuse(m, t, 0)) return say(b, { k: 'accuse', t, y: c.y }, soon);
  if ((b.bot === 'turnip' || b.bot === 'rascal') && rng.chance(0.2)) say(b, answer(4), soon);
}
function speak(m) {
  const { b, now, shared, mine } = m, meet = shared.meet, spot = meet.spot?.i === mine.i && meet.spot.until > now;
  b.replies = b.replies.filter((x) => now - x.at < 7000);
  // Two accusers: all eyes on me. Say something, now.
  if (spot && b.spotted !== meet.spot.until) (b.spotted = meet.spot.until), b.replies.some((x) => x.about === mine.i) || react(m, { i: -1, c: { k: 'ask', t: mine.i } });
  if (!spot && (b.said >= MEET.claims || now - b.saidAt < MEET.claimEveryMs + 60)) return;
  const reply = b.replies.findIndex((x) => now >= x.at), quiet = now - b.lastAt;
  let next = null;
  if (reply >= 0 && quiet > 450) next = b.replies.splice(reply, 1)[0];
  else if (quiet > 1150 && b.agenda.length && now >= b.agenda[0].at) next = b.agenda.shift();
  if (!next) return;
  const { c } = next, attack = c.k === 'accuse' || (c.k === 'saw' && c.a !== DID.fix);
  if (c.t >= 0 && !known(m).some((o) => o.i === c.t)) return;
  if (attack && !mayAccuse(m, c.t, next.points ?? proof(m, c.t)?.points ?? 0)) return;
  if (!m.act('say', { c })) return;
  b.said++;
  b.saidAt = b.lastAt = now;
  if (attack) ((b.heat[c.t] ??= {})[mine.i] = 1), (b.blamed = c.t);
}

// ---- the vote ----------------------------------------------------------------------------------------------------

function vote(m) {
  const { b, now, rng, shared, mine } = m, meet = shared.meet, me = mine.i, left = shared.round.until - now;
  if (meet.runoff && !b.runoff) (b.runoff = true), (b.voteAt = now + rng.range(700, 4000));
  if (meet.voted.includes(me)) return;
  const alive = shared.cast.filter((c) => !c.gone), people = alive.filter((c) => c.seat && c.i !== me), wait = people.filter((c) => !meet.voted.includes(c.i));
  // Every person has voted: no reason to wait any longer.
  if (people.length && !wait.length && !b.hurry) (b.hurry = meet.id), (b.voteAt = Math.min(b.voteAt, now + rng.range(100, 1100)));
  if (b.hurry && b.hurry !== meet.id) b.hurry = 0;
  if (now < b.voteAt && left > 3500) return;
  // Wind-ups never close a meeting while a person is still thinking.
  if (wait.length && meet.voted.length + 1 >= alive.length * MEET.quickShare && left > 6500) return;
  if (b.bot === 'turnip' && left > 5000 && meet.voted.length < alive.length - 1 - wait.length) return;
  m.act('vote', { t: decide(m) });
}
export function decide(m) {
  const { b, mine, rng, shared, level, folk } = m, meet = shared.meet, last = meet.kind === 'last';
  const list = known(m).map((c) => c.i).filter((i) => !meet.runoff || meet.runoff.includes(i)), mine2 = list.filter((i) => !mine.mates.includes(i));
  if (!mine2.length) return list.length ? list[0] : last ? (known(m)[0]?.i ?? -1) : -1;
  const heat = (i) => Object.keys(b.heat[i] ?? {}).length, hot = [...mine2].sort((x, y) => heat(y) - heat(x) || suspicion(m, y) - suspicion(m, x)), top = [...mine2].sort((x, y) => suspicion(m, y) - suspicion(m, x))[0];
  if (mine.side === 'lurker') {
    if (heat(hot[0]) >= 2 && rng.chance(0.85)) return hot[0];
    if (last) return heat(hot[0]) ? hot[0] : top;
    if (b.blamed >= 0 && mine2.includes(b.blamed) && rng.chance(0.5)) return b.blamed;
    return suspicion(m, top) >= level.vote + 4 ? top : -1;
  }
  if (mine.side === 'drifter') return last ? top : rng.chance(0.5) ? -1 : rng.pick(mine2);
  if (b.bot === 'dot' && heat(hot[0]) >= 2) return hot[0];
  const pick = b.bot === 'biscuit' && mine2.length > 1 ? mine2.filter((i) => i !== b.friend).sort((x, y) => suspicion(m, y) - suspicion(m, x))[0] : top;
  if (last) return pick;
  const own = proof(m, pick)?.points ?? 0;
  if (suspicion(m, pick) < level.vote + folk.vote || own < folk.fact) return -1;
  // The same fairness as in the talk: without a hard fact only the two who said it to a person's face vote for it.
  if (isPerson(m, pick) && own < HARD && b.blamed !== pick && windups(m, pick) >= 2) return -1;
  return pick;
}

// ---- after the vote, and the gallery of the dead -------------------------------------------------------------------

function aftermath(m) {
  const { b, now, rng, shared, mine } = m, out = shared.meet.result?.out;
  if (out === mine.i && !b.worded && now - b.since > 700 && m.phase === 'reveal') (b.worded = true), m.act('words', { n: mine.side === 'lurker' ? rng.pick([2, 2, 1]) : rng.pick([0, 1, 1]) });
  if (m.phase === 'exit' && !b.learned) (b.learned = true), learn(m);
}
function gallery(m) {
  const { b, now, rng, shared, mine } = m;
  if (m.phase !== 'floor') return;
  b.betAt ||= now + rng.range(2500, 9000);
  if (b.betAt > 0 && now >= b.betAt) {
    b.betAt = -1;
    const counts = {};
    for (const { c } of shared.meet.log) if (c.k === 'accuse') counts[c.t] = (counts[c.t] ?? 0) + 1;
    const top = Object.entries(counts).sort((x, y) => y[1] - x[1])[0];
    if (mine.ghost?.bet === -2) m.act('bet', { t: top && top[1] > 1 ? Number(top[0]) : -1 });
  }
}
void KITS;
void blame;
