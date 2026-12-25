// What is heard when something happens. Pure: event in, list of sounds out. test/unit/ui-cues.test.mjs checks it against EVENTS.
// Two rules: never play what this player should not hear, never leave out what everybody hears.
import { CATS, CLASSES, KINDS, TAUNT, TAUNTS } from '../core/tables.js';
import { MOVER } from '../core/space.js';
import { HITS } from '../core/wire.js';

/** Pitch of a cat inside furniture, in cents: a teapot squeals, a sofa moans */
export const CLASS_PITCH = { tiny: 700, small: 350, medium: 0, large: -400, huge: -800 };
const classOf = (kind) => KINDS[kind]?.cls ?? 'medium', soundOf = (kind) => KINDS[kind]?.sound ?? 'wood';
const near = 2;
/** Everything that happens in public is heard this far, in metres */
export const FAR = { shot: 30, splash: 24, voice: 26, stomp: 34, poof: 9, settle: 4, bolt: 9, burst: 16, haunt: 16, swat: 12, gadget: 14, late: 16, hairball: 14 };

/**
 * @param {any} e event of EVENTS (core/wire.js)
 * @param {{me:any, kindOf:(id:number) => number, seatForm?:(seat:number) => string}} ctx kindOf = kind of an innocent id or of MOVER + mover id, -1 when unknown
 * @returns {{name:string, at?:number[], far?:number, volume?:number, detune?:number, delay?:number}[]} without `at` it is heard in the middle: it happened to you
 */
export function cuesFor(e, ctx) {
  const { me } = ctx, mine = (seat) => seat === me.seat && seat >= 0, own = (m) => m >= 0 && m === me.mover;
  switch (e.type) {
    case 'shot': {
      const self = mine(e.s), out = [], blaster = ['drizzler', 'splosher', 'longdrop'][e.b] ?? 'drizzler';
      if (!self || e.sure === 0 || e.sure === undefined) out.push(self ? { name: 'thwip_' + blaster } : { name: 'thwip_' + blaster, at: e.from, far: FAR.shot, volume: 0.85 });
      const knocked = new Set();
      e.to.forEach((to, i) => {
        const hit = HITS[e.hits[i]] ?? 'none';
        if (hit === 'none' || knocked.has(hit) || knocked.size > 2) return;
        knocked.add(hit);
        const delay = Math.min(0.5, Math.hypot(to[0] - e.from[0], to[1] - e.from[1], to[2] - e.from[2]) / 34);
        out.push({ name: 'blob', at: to, far: FAR.splash, delay });
        // Your own guess never says whether it was a cat: that answer comes with the verdict
        if (hit === 'prop' || hit === 'decoy' || hit === 'wanderer' || (self && hit === 'hider')) out.push({ name: 'knock_' + soundOf(ctx.kindOf(e.target)), at: to, far: FAR.splash, delay });
        else if (hit === 'hider') out.push({ name: 'meow' + (1 + ((e.target * 5 + e.q) % 6)), at: to, far: FAR.voice, delay, detune: CLASS_PITCH[classOf(ctx.kindOf(e.target))] });
        else if (hit === 'cat') out.push({ name: 'meow' + (1 + (e.q % 6)), at: to, far: FAR.voice, delay });
        else if (hit === 'patrol') out.push({ name: 'sniffle', at: to, far: FAR.voice, delay });
      });
      if (e.back && !self) out.push({ name: 'burp', at: e.from, far: FAR.splash, delay: 0.12 });
      return out;
    }
    case 'verdict': {
      const out = [], i = e.hits.findIndex((h) => HITS[h] === 'hider' || HITS[h] === 'cat');
      if (i >= 0) out.push({ name: 'meow' + (1 + ((e.target * 5 + e.q) % 6)), at: e.to[i], far: 60, volume: 1.1, detune: HITS[e.hits[i]] === 'hider' ? CLASS_PITCH[classOf(ctx.kindOf(e.target))] : 0 }, { name: 'hitMark' });
      if (e.back) out.push({ name: 'burp' }, { name: 'faceful', volume: 0.6, delay: 0.16 });
      return out;
    }
    case 'poof': return [{ name: 'poof', at: e.at, far: own(e.m) ? 99 : FAR.poof, detune: CLASS_PITCH[classOf(e.to)] / 2 }, { name: 'knock_' + soundOf(e.to), at: e.at, far: own(e.m) ? 99 : FAR.poof, volume: 0.5, delay: 0.16 }];
    case 'settle': return [{ name: 'latch', at: e.at, far: own(e.m) ? 99 : FAR.settle, volume: own(e.m) ? 0.9 : 0.6 }];
    case 'burst': return [{ name: 'burstOut', at: e.at, far: FAR.burst }];
    case 'bolt': return [{ name: 'zip', at: e.at, far: FAR.bolt }, { name: 'scuff_' + soundOf(ctx.kindOf(MOVER + e.m)), at: e.at, far: FAR.bolt }];
    case 'caught': return [
      { name: 'yowl' + (1 + (Math.abs(e.s) % 4)), at: e.at, far: 60, detune: e.kind >= 0 ? CLASS_PITCH[classOf(e.kind)] / 2 : 0 }, { name: 'faceful', at: e.at, far: 40, volume: 0.8 },
      ...(e.kind >= 0 ? [{ name: 'burstOut', at: e.at, far: 30, volume: 0.7 }] : []),
      ...(mine(e.by) ? [{ name: 'catchSting', delay: 0.25 }] : mine(e.s) ? [{ name: 'caughtSting', delay: 0.3 }] : []),
    ];
    case 'soaked': return mine(e.s) ? [{ name: 'deflate' }] : [{ name: 'deflate', at: e.at, far: 26 }];
    case 'stomp': return [{ name: 'stompBoom', at: e.at, far: FAR.stomp }]; // the clatter follows the wave, see index.js
    case 'late': return [{ name: 'lateSqueak', at: null, far: FAR.late, mover: e.m }];
    case 'haunt': return [
      { name: 'breath', at: e.to, far: FAR.haunt }, ...(e.how === 'whistle' ? [{ name: 'taunt' + e.n, at: e.to, far: TAUNTS[e.n]?.hear ?? 14 }] : [{ name: 'scuff_' + soundOf(ctx.kindOf(e.p ?? MOVER + (e.m ?? -1))), at: e.to, far: FAR.haunt, volume: 1.2 }]),
      ...(e.how === 'hop' ? [{ name: 'knock_' + soundOf(ctx.kindOf(e.p ?? MOVER + (e.m ?? -1))), at: e.to, far: FAR.haunt, delay: 0.4 }] : []),
    ];
    case 'taunt': return [{ name: 'taunt' + e.n, at: e.at, far: e.auto ? TAUNT.autoHear : (TAUNTS[e.n]?.hear ?? 14) }];
    case 'swat': return [{ name: 'swipe', at: e.from, far: FAR.swat }, ...(e.target >= 0 ? [{ name: 'knock_' + soundOf(ctx.kindOf(e.target)), at: e.to, far: FAR.swat, delay: 0.3 }] : [])];
    case 'hairball': return [{ name: 'hack', at: e.at, far: FAR.hairball }, ...(e.who?.some(mine) ? [{ name: 'faceful', volume: 0.7, delay: 0.5 }] : [])];
    case 'gadget': return [{ name: 'deploy', at: e.at, far: FAR.gadget }];
    case 'trip': return [{ name: 'boing', at: e.at, far: 24 }, { name: 'yowl2', at: e.at, far: 24, delay: 0.12, volume: 0.7 }];
    case 'decoyhit': return [{ name: 'poof', at: e.at, far: 24 }, { name: 'laugh', at: e.at, far: 14, delay: 0.25 }];
    case 'say': return e.mark ? [{ name: e.mark === '!' ? 'aha' : 'hm', seat: e.s, at: null, far: 14, detune: ((e.s * 5) % 9) * 60 - 240 }] : [{ name: 'mumble', seat: e.s, at: null, far: e.side === 'patrol' ? 22 : 18, detune: ((e.s * 5) % 9) * 60 - 240 }];
    case 'phase': return { role: [{ name: 'curtain' }], hide: [{ name: 'roundStart' }], hunt: [{ name: 'bigBell' }], tail: [{ name: 'bigBell', detune: -500 }], reveal: [{ name: 'drumroll' }], score: [{ name: 'tada' }], podium: [{ name: 'fanfare' }], lobby: [{ name: 'open' }] }[e.name] ?? [{ name: 'tick' }];
    case 'world': return [{ name: e.id === 'dark' ? 'fuse' : e.id === 'noise' ? 'hum' : 'drumroll', volume: 0.8 }];
    case 'tail': return [{ name: 'warn' }, { name: 'heartbeat', delay: 0.5 }];
    case 'ring': return [{ name: 'ringing', detune: Math.round((e.p ?? 0) * 700), volume: 0.6 + 0.4 * (e.p ?? 0) }];
    case 'escape': return [{ name: 'bigBell' }, { name: 'fanfare', delay: 0.3 }, { name: 'laugh', at: e.at, far: 40, delay: 0.6 }];
    case 'over': return [{ name: e.winner === 'patrol' ? (me.role === 'patrol' ? 'win' : 'lose') : me.role === 'patrol' ? 'lose' : 'win' }];
    case 'you.hit': return [{ name: 'faceful', volume: 0.9 }, { name: 'meow' + (1 + (Math.round(e.dry * 97) % 6)), volume: 0.7, delay: 0.04, detune: CLASS_PITCH[classOf(me.kind)] }];
    case 'you.near': return [{ name: 'whizz' }];
    case 'you.nerve': return [{ name: 'nervePip' }];
    case 'you.decoy': return [{ name: 'deploy', volume: 0.8 }];
    case 'you.hat': return [{ name: 'hatTrick' }];
    case 'you.no': return [{ name: e.action === 'fire' ? 'empty' : 'error', volume: 0.6 }];
    default: return [];
  }
}

/** Paw taps per second at a speed. kind -1 = bare cat. 0 when nothing is heard. */
export function stepRate(form, kind, speed) {
  if (speed < 0.35 || form === 'ghost') return 0;
  const c = kind >= 0 ? CLASSES[classOf(kind)] : null, run = c ? c.run : CATS[form === 'patrol' ? 'patrol' : 'hider'].run, full = c ? c.paw : form === 'patrol' ? 4.6 : 5.2;
  return full * Math.min(1.15, 0.45 + 0.55 * (speed / run));
}
/** Metres at which these steps are heard: running as in the tables, walking half as far, standing nothing */
export function stepHear(form, kind, speed) {
  if (speed < 0.35 || form === 'ghost') return 0;
  const c = kind >= 0 ? CLASSES[classOf(kind)] : CATS[form === 'patrol' ? 'patrol' : 'hider'];
  return speed > (c.walk + c.run) / 2 ? c.hear : c.hear / 2;
}
/** Intensity of the song, 0..1 */
export function musicLevel(match, me, ghostly = false) {
  if (match.phase === 'lobby') return 0.15;
  if (match.phase === 'role' || match.phase === 'hide') return 0.3;
  if (match.phase === 'hunt') return Math.min(0.7, 0.45 + 0.25 * Math.max(0, 1 - match.left / Math.max(1, match.total * 0.55))) - (ghostly ? 0.05 : 0);
  if (match.phase === 'tail') return 0.95;
  return 0.3;
}
