// voice.js: the soldiers' shouts, headquarters on the radio, and how enclosed the listener is.
//
// Recorded lines played through audio.js (assets/audio/vo_<speaker>.mp3; audio.js VOICES, SHARED, RADIO, LINES):
// the special operators speak with three English voices (Kenney's soldier, the trooper, DocKarl's), the insurgents
// with the four military voices the original game gave them and, about half the time when they spot someone or lose
// a man, with the shared Arabic shouts. A pain sound is a grunt (half the time the speaker's own, when it has one),
// a death one of the cries. Nothing here goes over the network: each page decides from what the room already sends
// it (the actors of every view, the events, docs/PROTOCOL.md) and picks the same line, the same speaker and the same
// take for the same moment, because every choice is a hash of the actor's slot and the room's clock or the event's
// id, not a random draw. Only the rate limits (one line per actor every COOLDOWN s, one near the listener every
// NEAR_GAP s) depend on what this page heard. Without the recordings every call here does nothing.
//
// Who says what
//   a reload starting (view flag 32 rising, the listener's own included): "Reloading!" (reload), or with an enemy
//     close "Cover me!" (cover_me), answered by a team-mate nearby (covering: "I'll cover you!", "Suppressing fire!")
//   a hit (the actor's health falling): a pain sound; badly hurt, sometimes "I'm hit!" (hit) or "Need backup!"
//     (backup), or a team-mate nearby "Get down!" (cover)
//   a death (kill event): a cry; a team-mate nearby sometimes "Man down!" (man_down); the killer sometimes "Enemy
//     down!" (kill), or a team-mate next to the killer "Good shot!" (nice)
//   a round starting: one or two of the listener's team-mates nearby "Go, go, go!" / "Move up!" (go)
//   the first shot after a quiet spell: sometimes "Contact!" (contact)
//   the listener deploying (its spawn event): headquarters on the radio ("Go, go, go!", "Hurry up!", "Ready.")
// A line the speaker has no recording of is not said. In a free-for-all only the pain and death sounds and the radio
// play. Both sides are heard; the other side's lines carry less far (ENEMY_MAX). A wall between dulls them. A
// team-mate's words also come over the listener's radio, more of them the farther off or the more hidden they are.
//
// Exported API
//   createVoices(audio) -> voices
//     voices.update(dt, client, world, listen, ffa)   once a frame. client: net/client.js's (actors, me, time) or
//                                     null; world: sim/world.js's or null; listen: [x, y, z] of the listener
//     voices.onEvent(e)               each room event, as it arrives
//     voices.reset()                  a new session or map: forget every actor
//   indoorAt(world, x, y, z) -> 0..1  how enclosed a place is: a roof over it and walls around (update() passes it
//                                     to audio.setIndoor four times a second)

import { VOICES, SHARED, RADIO } from './audio.js';
import { rayWorld, losClear } from '../sim/world.js';

const MAX_SLOTS = 32;
const COOLDOWN = 5;              // s between two lines of one actor
const NEAR = 30;                 // m: a line this close to the listener counts for the shared limit ...
const NEAR_GAP = 1.5;            // ... of one such line every this many seconds
const PAIN_GAP = 0.9;            // s between two pain sounds of one actor
const FRIEND_MAX = 45;           // m: how far a line of the listener's own side carries
const ENEMY_MAX = 25;            // m: and one of the other side
const OWN_VOL = 0.7;             // the listener's own voice, from just in front of the camera
const HEAD = 1.55, HEAD_LOW = 1.0;    // m over the feet: where a voice comes from, standing and crouched
const THREAT = 20;               // m: an enemy this close to a reloading soldier makes it "Cover me!"
const MATE = 18;                 // m: a team-mate this close answers
const QUIET = 10;                // s without a shot before an actor's next shot may be "Contact!"
const ROUND_WAIT = [1.0, 8];     // s after a round's start: the "go" line from then, given up after
const PROBE_GAP = 0.25;          // s between two looks at the listener's surroundings
const ROOF_MAX = 12, WALL_MAX = 14;   // m: a ceiling this close above, walls this close around, make a room
const OCCLUDED = 0.8;            // how much a wall between takes (audio.js's occ)
const SHARED_SHARE = 0.5;        // how often a soldier with a shared voice shouts with it (the original: 0.28)
const PITCHES = [1, 0.95, 1.05, 0.91];    // the original game's: a speaker handed out again sounds a little apart
const RADIO_FROM = 12, RADIO_FULL = 40, RADIO_MAX = 0.22, RADIO_HIDDEN = 0.15;  // a team-mate over the radio: a hint
const HQ_DELAY = 0.5, HQ_GAP = 20, HQ_CHANCE = 0.6;    // s after the spawn; s between two; how often after the first

// Salts: one per decision, so two decisions about one moment do not share a draw.
const K_RELOAD = 1, K_ANSWER = 3, K_CONTACT = 5, K_CRY = 6, K_MANDOWN = 7, K_DELAY = 8;
const K_KILL = 9, K_NICE = 10, K_HURT = 11, K_GO = 12, K_TAKE = 13, K_SHARED = 14, K_PAIN = 15, K_PITCH = 16;
const K_RADIO = 17, K_DUCK = 18;

// 0..1 from three integers: the same everywhere for the same inputs.
function hash(a, b, c) {
  let h = Math.imul(a | 0, 0x9e3779b1) ^ Math.imul((b | 0) + 0x632be5ab, 0x85ebca6b) ^ Math.imul((c | 0) + 0x3c6ef372, 0xc2b2ae35);
  h ^= h >>> 16; h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15; h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const DIRS = [[1, 0], [0.7071, 0.7071], [0, 1], [-0.7071, 0.7071], [-1, 0], [-0.7071, -0.7071], [0, -1], [0.7071, -0.7071]];

export function indoorAt(w, x, y, z) {
  if (!w) return 0;
  if (!rayWorld(w, x, y, z, 0, 1, 0, ROOF_MAX, null)) return 0;
  let walls = 0;
  for (let i = 0; i < DIRS.length; i++) if (rayWorld(w, x, y, z, DIRS[i][0], 0, DIRS[i][1], WALL_MAX, null)) walls++;
  // a lane between container stacks under a crane is not a room: it takes nearly every side closed
  return walls >= 8 ? 1 : walls === 7 ? 0.8 : walls === 6 ? 0.4 : 0;
}

export function createVoices(audio) {
  const wasAlive = new Uint8Array(MAX_SLOTS), wasReload = new Uint8Array(MAX_SLOTS);
  const lastHp = new Float32Array(MAX_SLOTS);
  const nextLine = new Float64Array(MAX_SLOTS), nextPain = new Float64Array(MAX_SLOTS), lastShot = new Float64Array(MAX_SLOTS);
  const pending = [];
  for (let i = 0; i < 8; i++) pending.push({ slot: -1, line: '', at: 0, seed: 0 });
  const pos = [0, 0, 0];
  const at = { pos, vol: 1, pitch: 1, occ: 0, max: FRIEND_MAX, take: 0, radio: 0 };
  const own = { pos: null, vol: OWN_VOL, pitch: 1, take: 0, radio: 0 };
  const hq = { pos: null, vol: 1, pitch: 1, take: 0 };
  const who = { v: '', pitch: 1 };
  let time = 0, nextNear = 0, probeIn = 0, roundAt = -1, roundUntil = -1, roundSeed = 0;
  let hqAt = -1, hqSeed = 0, hqNext = 0, hqHeard = false;
  let cl = null, wd = null, lis = null, ffa = false;

  function reset() {
    wasAlive.fill(0); wasReload.fill(0); lastHp.fill(0);
    nextLine.fill(0); nextPain.fill(0); lastShot.fill(-100);
    for (const p of pending) p.slot = -1;
    nextNear = 0; roundAt = -1; hqAt = -1; hqNext = 0; hqHeard = false;
  }
  reset();

  const bucket = () => Math.floor((cl ? cl.time : 0) / 2000);     // the room's clock in 2 s steps
  const actor = (slot) => (cl && slot >= 0 && slot < MAX_SLOTS ? cl.actors[slot] : null);
  const myTeam = () => { const a = cl && cl.me >= 0 ? cl.actors[cl.me] : null; return a ? a.team : -1; };
  const sideOf = (slot, a) => (ffa ? slot % 2 : a.team ? 1 : 0);

  function dist2(a, x, y, z) { const dx = a.x - x, dy = a.y - y, dz = a.z - z; return dx * dx + dy * dy + dz * dz; }

  // The speaker an actor was handed: its side's recorded voices in turn, by its place among its side's slots; a
  // speaker handed out again gets the next pitch. who.v is '' while none of them is loaded.
  function speakerOf(slot, a) {
    const side = sideOf(slot, a), list = VOICES[side];
    let n = 0;
    for (const v of list) if (audio.has('vo_' + v + '_contact')) n++;
    who.v = ''; who.pitch = 1;
    if (!n) return who;
    let rank = 0;
    const all = cl.actors;
    for (let i = 0; i < slot && i < all.length; i++) if (all[i] && sideOf(i, all[i]) === side) rank++;
    let k = rank % n;
    for (const v of list) if (audio.has('vo_' + v + '_contact') && k-- === 0) { who.v = v; break; }
    who.pitch = PITCHES[Math.floor(rank / n) % PITCHES.length];
    return who;
  }

  // Any alive actor of the other side within r of a; the nearest alive team-mate of a within r (or -1).
  function enemyNear(slot, a, r) {
    if (ffa) return false;
    const list = cl.actors;
    for (let i = 0; i < list.length; i++) if (list[i].alive && list[i].team !== a.team && dist2(list[i], a.x, a.y, a.z) < r * r) return true;
    return false;
  }
  function mateNear(slot, a, r) {
    if (ffa) return -1;
    const list = cl.actors;
    let best = -1, bd = r * r;
    for (let i = 0; i < list.length && i < MAX_SLOTS; i++) {
      const b = list[i];
      if (i === slot || !b.alive || b.team !== a.team) continue;
      const d = dist2(b, a.x, a.y, a.z);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  // One sound from an actor: the listener's own from the face, anyone else's from their head, dulled by a wall; a
  // team-mate's also over the radio. take: a 0..1 draw, made a take of the sound here.
  function emit(name, slot, a, vol, pitch, draw) {
    const n = audio.takes(name);
    if (!n) return false;
    const take = Math.min(n - 1, Math.floor(draw * n));
    if (cl && slot === cl.me) { own.vol = OWN_VOL * vol; own.pitch = pitch; own.take = take; return audio.say(name, own); }
    pos[0] = a.x; pos[1] = a.y + (a.crouch ? HEAD_LOW : HEAD); pos[2] = a.z;
    const mine = myTeam(), mate = !ffa && mine >= 0 && a.team === mine;
    at.max = mate ? FRIEND_MAX : ENEMY_MAX;
    if (!lis) return false;
    const d2 = dist2(a, lis[0], lis[1], lis[2]);
    if (d2 > at.max * at.max) return false;
    const hidden = wd && !losClear(wd, lis[0], lis[1], lis[2], pos[0], pos[1], pos[2]);
    at.occ = hidden ? OCCLUDED : 0;
    at.vol = vol; at.pitch = pitch; at.take = take;
    at.radio = 0;
    if (mate) {
      const far = Math.min(1, Math.max(0, (Math.sqrt(d2) - RADIO_FROM) / (RADIO_FULL - RADIO_FROM)));
      at.radio = Math.max(far * RADIO_MAX, hidden ? RADIO_HIDDEN : 0);
    }
    return audio.say(name, at);
  }

  // A line of an actor: its own speaker's, or now and then its side's shared voice (always, when its own has none
  // of that line). seed: what the moment is known by (an event's id, the room's clock).
  function sayLine(slot, line, seed) {
    const a = actor(slot);
    if (!a || !a.alive || time < nextLine[slot]) return false;
    const s = speakerOf(slot, a);
    if (!s.v) return false;
    const shared = SHARED[sideOf(slot, a)];
    let name = 'vo_' + s.v + '_' + line;
    if (shared && audio.has('vo_' + shared + '_' + line) && (!audio.has(name) || hash(seed, slot, K_SHARED) < SHARED_SHARE)) name = 'vo_' + shared + '_' + line;
    if (!audio.has(name)) return false;
    const near = slot === cl.me || (lis && dist2(a, lis[0], lis[1], lis[2]) < NEAR * NEAR);
    if (near && time < nextNear) return false;
    if (!emit(name, slot, a, 1, s.pitch, hash(seed, slot, K_TAKE))) return false;
    nextLine[slot] = time + COOLDOWN;
    if (near) nextNear = time + NEAR_GAP;
    return true;
  }

  function later(slot, line, delay, seed) {
    if (slot < 0) return;
    let p = pending[0];
    for (const q of pending) { if (q.slot < 0) { p = q; break; } if (q.at < p.at) p = q; }
    p.slot = slot; p.line = line; p.at = time + delay; p.seed = seed;
  }

  // A grunt: half the time the speaker's own (the trooper has some), else anyone's; a scream's pitch wanders a little.
  function pain(slot, a, seed) {
    const s = speakerOf(slot, a), mine = s.v ? 'vo_' + s.v + '_pain' : '';
    const name = mine && audio.has(mine) && hash(seed, slot, K_PAIN) < 0.5 ? mine : 'vo_pain';
    if (audio.has(name)) emit(name, slot, a, 1, s.pitch * (0.94 + 0.12 * hash(seed, slot, K_PITCH)), hash(seed, slot, K_TAKE));
  }

  function onReload(slot, a) {
    if (ffa) return;
    const b = bucket(), r = hash(slot, b, K_RELOAD);
    if (enemyNear(slot, a, THREAT) && r < 0.55) {
      // the answer waits out the shared gap, or a team-mate standing next to the listener could never give it
      if (sayLine(slot, 'cover_me', b) && hash(slot, b, K_ANSWER) < 0.6) later(mateNear(slot, a, MATE), 'covering', NEAR_GAP + 0.1 + 0.4 * hash(slot, b, K_DELAY), b);
    } else if (r < 0.45) {
      sayLine(slot, 'reload', b);
    }
  }

  function onHurt(slot, a) {
    if (a.hp <= 0 || time < nextPain[slot]) return;              // a killing hit: the kill event cries
    nextPain[slot] = time + PAIN_GAP;
    const b = bucket();
    pain(slot, a, b * 1009 + Math.round(a.hp * 10));          // the health left: the same on every page
    if (ffa || a.hp >= 50) return;
    const r = hash(slot, b, K_HURT);
    if (r < 0.35) later(slot, r < 0.15 && enemyNear(slot, a, THREAT) ? 'backup' : 'hit', 0.45, b);
    else if (r < 0.5 && enemyNear(slot, a, THREAT)) later(mateNear(slot, a, MATE), 'cover', 0.6 + 0.4 * hash(slot, b, K_DUCK), b);
  }

  function onEvent(e) {
    if (!cl || !e) return;
    const kind = e[1], id = e[0] | 0;
    if (kind === 1) {
      const slot = e[2];
      if (slot < 0 || slot >= MAX_SLOTS) return;
      const quiet = time - lastShot[slot];
      lastShot[slot] = time;
      if (!ffa && quiet > QUIET && hash(id, slot, K_CONTACT) < 0.3) later(slot, 'contact', 0.15, id);
    } else if (kind === 3) {
      const killer = e[2], victim = e[3], va = actor(victim);
      if (va) {
        if (audio.has('vo_death') && hash(id, victim, K_CRY) < 0.95) {
          const s = speakerOf(victim, va);
          emit('vo_death', victim, va, 1, (s.v ? s.pitch : 1) * (0.94 + 0.12 * hash(id, victim, K_PITCH)), hash(id, victim, K_TAKE));
        }
        nextPain[victim] = time + 2;
        if (!ffa && hash(id, victim, K_MANDOWN) < 0.5) later(mateNear(victim, va, MATE + 7), 'man_down', 0.8 + 0.5 * hash(id, victim, K_DELAY), id);
      }
      let ka = killer >= 0 && killer !== victim ? actor(killer) : null;
      if (ka && va && !ffa && ka.team === va.team) ka = null;      // nobody cheers for one of their own
      if (!ffa && ka) {
        const r = hash(id, killer, K_KILL);
        if (r < (killer === cl.me ? 0.3 : 0.45)) later(killer, 'kill', 0.5 + 0.4 * hash(id, killer, K_DELAY), id);
        else if (r < 0.7 && hash(id, killer, K_NICE) < 0.5) later(mateNear(killer, ka, MATE), 'nice', 1.0 + 0.5 * hash(id, killer, K_DELAY), id);
      }
    } else if (kind === 4 && e[2] === cl.me && time >= hqNext) {
      // the listener dropping in: headquarters on the radio, always the first time, then now and then
      if (!hqHeard || hash(id, e[2], K_RADIO) < HQ_CHANCE) { hqAt = time + HQ_DELAY; hqSeed = id; hqNext = time + HQ_GAP; }
    } else if (kind === 5 && e[2] === 0 && !ffa) {
      roundAt = time + ROUND_WAIT[0];
      roundUntil = time + ROUND_WAIT[1];
      roundSeed = id;
    }
  }

  // The round's first words: the listener's nearest team-mates (not the listener), once they are up.
  function roundGo() {
    const team = myTeam() >= 0 ? myTeam() : 0, list = cl.actors;
    let a = -1, b = -1, da = 35 * 35, db = 35 * 35;
    for (let i = 0; i < list.length && i < MAX_SLOTS; i++) {
      const x = list[i];
      if (i === cl.me || !x.alive || x.team !== team || !lis) continue;
      const d = dist2(x, lis[0], lis[1], lis[2]);
      if (d < da) { b = a; db = da; a = i; da = d; } else if (d < db) { b = i; db = d; }
    }
    if (a < 0) return false;
    later(a, 'go', 0, roundSeed);
    if (b >= 0 && hash(roundSeed, b, K_GO) < 0.6) later(b, 'go', NEAR_GAP + 0.2, roundSeed + 1);
    return true;
  }

  function radioNow() {
    const name = 'vo_' + RADIO + '_deploy', n = audio.takes(name);
    if (!n) return;
    hq.take = Math.min(n - 1, Math.floor(hash(hqSeed, 0, K_TAKE) * n));
    if (audio.say(name, hq)) hqHeard = true;
  }

  function update(dt, client, world, listen, isFfa) {
    time += dt > 0 ? dt : 0;
    if (client !== cl) { reset(); cl = client; }
    wd = world || null; lis = listen || null; ffa = !!isFfa;
    probeIn -= dt;
    if (probeIn <= 0) {
      probeIn = PROBE_GAP;
      audio.setIndoor(wd && lis ? indoorAt(wd, lis[0], lis[1], lis[2]) : 0);
    }
    if (!cl) return;
    const list = cl.actors;
    for (let i = 0; i < list.length && i < MAX_SLOTS; i++) {
      const a = list[i], alive = !!a.alive;
      if (alive && wasAlive[i]) {
        if (a.hp < lastHp[i] - 0.5) onHurt(i, a);
        if (a.reload && !wasReload[i]) onReload(i, a);
      }
      lastHp[i] = a.hp;
      wasAlive[i] = alive ? 1 : 0;
      wasReload[i] = a.reload ? 1 : 0;
    }
    for (const p of pending) if (p.slot >= 0 && time >= p.at) { const s = p.slot; p.slot = -1; sayLine(s, p.line, p.seed); }
    if (roundAt >= 0 && time >= roundAt) {
      if (roundGo() || time > roundUntil) roundAt = -1;
    }
    if (hqAt >= 0 && time >= hqAt) { hqAt = -1; radioNow(); }
  }

  return { update, onEvent, reset };
}
