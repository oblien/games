// Everything that lives in the store and runs the day: shoppers, thieves, goats, Mr. Crumb, director, modes, score, loudspeaker, helper bots.
// core calls exactly the functions below. Memory: S.life (plain data, see kit.js freshLife). Files:
//   nav.js      finding the way            shoppers.js  shoppers, patience, prices     trouble.js  thieves, fights, animals, trucks, vans, leaks
//   boss.js     Mr. Crumb                  director.js  who and what comes when        rival.js    the street between two stores
//   flow.js     phases, days, votes        score.js     counters, awards, receipts     jobs.js     the job list
//   speaker.js  loudspeaker                crew.js      joining, sleeping, the sash    bots.js     helpers       save.js  checkpoint
import { PHASE } from '../protocol.js';
import { NPC, isBoss, isShopper } from '../data/people.js';
import { npcFree } from '../sim/api.js';
import { fact, listeners } from '../sim/emit.js';
import { clerkOf, has, npcOf } from '../sim/state.js';
import { addNpc, cashIn, counts, removeNpc } from './kit.js';
import { refreshNav } from './nav.js';
import { bossFact, stepBoss } from './boss.js';
import { claimJob, stepJobs } from './jobs.js';
import { crewFact, hello, joinCrew, leaveCrew, setApron, setLook, stepCrew } from './crew.js';
import { incident, lean } from './director.js';
import { think, botFact } from './bots.js';
import { stepFlow, voteNext } from './flow.js';
import { scoreFact, stepScore } from './score.js';
import { loadLife, saveLife as packLife } from './save.js';
import { stepEscort, stepStreetShopper } from './rival.js';
import { exit, giveShopper, hurt, laugh, stepShopper } from './shoppers.js';
import { speakerFact, stepGossip, stepSpeaker } from './speaker.js';
import { dropBox, startBig, stepTrouble, troubleFact, vanTakes } from './trouble.js';
import { breakThings, scoreBin } from './breakroom.js';

export { charge } from './shoppers.js';

/** After createSim, and after loadSim with the row that saveLife returned. Fills S.life. */
export function startLife(S, ctx, saved = null) {
  S.life = loadLife(S, saved, ctx.time ?? 0);
  if (!saved) return;
  // Everything in the public round moves with the pause as well.
  const shift = Math.max(0, (ctx.time ?? 0) - (saved.t ?? ctx.time ?? 0));
  if (shift > 0 && !S.core.shifted) for (const k of ['opensAt', 'closesAt', 'until']) if (S.round[k] > 0) S.round[k] = Math.round(S.round[k] + shift);
}

const LATER = {
  box: dropBox, lean, big: (S, d) => startBig(S, d.k, d.at ? { at: d.at } : {}),
  thief: (S) => incident(S, 'one-thief'), fight: (S) => incident(S, 'one-fight'), goat: (S) => incident(S, 'one-goat'), raccoon: (S) => incident(S, 'one-raccoon'), fridge: (S) => incident(S, 'fridge'),
};
function runLater(S) {
  const L = S.life;
  if (!L.later.length) return;
  const due = L.later.filter((e) => S.t >= e[0]);
  if (!due.length) return;
  L.later = L.later.filter((e) => S.t < e[0]);
  for (const [, name, d] of due) if (counts(S)) LATER[name]?.(S, d);
}

/** Facts of this step that change something: core reported them in the middle of its work, we answer when it is done. */
function react(S) {
  const L = S.life;
  for (let round = 0; L.q.length && round < 4; round++)
    for (const [name, d] of L.q.splice(0)) {
      troubleFact(S, name, d);
      bossFact(S, name, d);
      crewFact(S, name, d);
      const n = d.npc >= 0 ? npcOf(S, d.npc) : null;
      if (n && isShopper(n.kind) && (name === 'hit' || name === 'slip' || name === 'land')) hurt(S, n, name !== 'hit' || d.down);
      if (n && name === 'lift' && isShopper(n.kind) && n.b) n.b.heldIn = true;
      // Falling over is customer service.
      if (d.who >= 0 && clerkOf(S, d.who) && ((name === 'hit' && d.down) || name === 'slip' || (name === 'land' && !(d.hits > 9)))) laugh(S, d.x, d.z);
      if (name === 'timber' && has(S, 'insurance') && !L.insured && counts(S)) (L.insured = S.round.n), cashIn(S, 0, 60, -1, 'insurance');
    }
}
const HEAR = new Set(['hit', 'lift', 'slip', 'land', 'place', 'swish', 'bigDrop', 'timber', 'call', 'emote', 'shove', 'slap', 'take', 'throw']);
listeners.push(function onFact(S, name, data) {
  const L = S.life;
  if (!L?.v) return;
  scoreFact(S, name, data);
  speakerFact(S, name, data);
  botFact(S, name, data);
  if (HEAR.has(name)) L.q.push([name, data]);
});

/** Called at the end of every step in every phase. Runs lobby.step, the flow machine and, while the store is open, everybody in it. */
export function stepLife(S, dt, ctx) {
  if (!S.life?.v) startLife(S, ctx);
  const L = S.life;
  if (S.lobby) stepFlow(S, dt, ctx);
  refreshNav(S);
  react(S);
  if (S.round.phase === PHASE.CARD) return void stepSpeaker(S);
  runLater(S);
  stepTrouble(S, dt);
  stepBoss(S, dt);
  for (const n of S.npcs.slice()) {
    if (!isShopper(n.kind)) {
      if (!n.b && npcFree(n) && !isBoss(n.kind)) n.b = { mode: 'home', nav: {}, team: 0, got: [], t: 0 };
      if (isBoss(n.kind) && L.boss?.npc !== n.id && npcFree(n)) (n.b ??= { nav: {} }), (n.b.nav ??= {}), exit(S, n, dt); // a boss without a visit goes home
      continue;
    }
    if (n.b?.role === 'fighter') continue;
    if (n.b?.role === 'street') stepStreetShopper(S, n, dt);
    else {
      if (S.layout.teams === 2 && n.b) stepEscort(S, n);
      stepShopper(S, n, dt);
    }
  }
  react(S);
  stepCrew(S, dt, ctx);
  stepScore(S, dt);
  stepGossip(S);
  breakThings(S, dt);
  stepJobs(S);
  stepSpeaker(S);
}

/** A seat got its clerk (already in S.clerks). Place it, welcome it, set the team. */
export const joinLife = (S, clerk, seat, ctx) => joinCrew(S, clerk, seat, ctx);
/** The seat is gone for good. core removes the clerk afterwards. */
export const leaveLife = (S, clerk) => leaveCrew(S, clerk);
/** Actions that are not lobby.js's: apron look claim next hello. Return undefined for unknown names, throw Error(reason) to refuse. */
export function actLife(S, clerk, seat, name, data, ctx) {
  if (name === 'apron') return setApron(S, clerk, data?.id);
  if (name === 'look') return setLook(S, seat, data?.hat);
  if (name === 'claim') return claimJob(S, clerk, Number(data?.job) || 0);
  if (name === 'next') return voteNext(S, seat, data?.go, ctx);
  if (name === 'hello') return hello(S, clerk, seat, data, ctx);
  return undefined;
}
/** Input of a bot for this step, same shape as a person's. One-shot buttons go through press() of sim/world.js. */
export const thinkBot = (S, clerk, dt, ctx) => think(S, clerk, dt, ctx);

/** core: a loose thing comes to rest or is put down. Does something in the store want it? @returns {boolean} true: taken */
export function takeItem(S, item, by) {
  if (!S.life?.v) return false;
  if (S.round.phase === PHASE.BREAK || S.round.phase === PHASE.VOTE) return scoreBin(S, item, by);
  return counts(S) && vanTakes(S, item, by);
}
/** core: somebody hands (or throws) a product to an npc. @returns {boolean} true: taken, core removes the item */
export function giveNpc(S, npc, t, by) {
  if (!S.life?.v || !isShopper(npc.kind) || npc.b?.role || !npcFree(npc)) return false;
  return giveShopper(S, npc, t, by);
}
/** Our part of the checkpoint, at most 2.5 KB. */
export const saveLife = (S) => packLife(S);
/** Slow public state besides `lobby`: round, jobs, looks, values (clerk id -> dollars). */
export const shareLife = (S) => ({ round: S.round, jobs: S.jobs, looks: S.looks, values: S.life.values ?? {} });

/** For tests and the test page: make something happen now. */
export const trigger = (S, kind, extra) => incident(S, kind, extra);
void NPC, addNpc, removeNpc, fact;
