// The last seconds of the match as every client saw them on the wire. Nothing is recorded by the host. Owner: core.
import { decodeSnapshot } from '../protocol.js';
import { createFeed, newFrame } from './frames.js';

const KEEP = 9000;
export function createReplay() {
  let tape = [], events = [], clips = [], run = null;
  return {
    pinned: false, shown: 0,
    /** Host pages see 60 states per second, 30 are enough for a tape. */
    snapshot(time, text) { if (tape.length && time < tape.at(-1).time + 30) return; tape.push({ time, text }); while (tape.length && tape[0].time < time - KEEP) tape.shift(); },
    event(name, data, time) { events.push({ name, data, time }); while (events.length && events[0].time < time - KEEP) events.shift(); },
    /** Keep a goal for the results screen. best: the best one so far, it is never thrown away for a newer one. */
    keep(at, best = false) {
      clips.push({ at, best, from: at - 4200, to: at + 900, tape, events: events.filter((x) => x.time > at - 4500) });
      const c = clips.at(-1);
      c.tape = tape.filter((x) => x.time > at - 4500);
      if (best) for (const x of clips) if (x !== c) x.best = false;
      while (clips.length > 5) clips.splice(clips.findIndex((x) => !x.best), 1);
    },
    /** The seconds after the goal belong to the clip as well: call it when they are on the tape. */
    finish(at) { const c = clips.find((x) => Math.abs(x.at - at) < 400); if (!c || c.done) return; c.done = true; const last = c.tape.at(-1)?.time ?? 0; c.tape.push(...tape.filter((x) => x.time > last && x.time < c.to + 300)); c.events.push(...events.filter((x) => x.time > (c.events.at(-1)?.time ?? 0) && x.time < c.to)); },
    has: (at) => clips.some((c) => Math.abs(c.at - at) < 400),
    get active() { return !!run; },
    /**
     * Start showing the goal at host time `at`: full speed first, slow motion around the shot.
     * @param {{at:number, roster:any[], info:any, onEvent:(name:string,data:any,info:any)=>void}} o
     */
    start({ at, roster, info, me = -1, onEvent }) {
      const c = clips.find((x) => Math.abs(x.at - at) < 400);
      if (!c) return false;
      this.finish(c.at);
      if (c.tape.length < 8) return false;
      const feed = createFeed(), f = newFrame();
      Object.assign(f, { replay: true, roster, info, me: -1 });
      run = { c, feed, f, i: 0, e: 0, time: Math.max(c.tape[0].time + 70, c.from), onEvent, me };
      return true;
    },
    /** @returns {import('../protocol.js').ViewFrame|null} null when it is over */
    frame(dt) {
      if (!run) return null;
      const r = run, before = (r.c.at - r.time) / 1000, slow = before < 0.55 && before > -0.35 ? 0.3 : 1;
      r.time += dt * 1000 * slow;
      if (r.time > r.c.to) { run = null; return null; }
      while (r.i < r.c.tape.length && r.c.tape[r.i].time < r.time + 250) { const x = r.c.tape[r.i++]; r.feed.push(x.time, decodeSnapshot(x.text)); }
      while (r.e < r.c.events.length && r.c.events[r.e].time <= r.time) { const x = r.c.events[r.e++]; if (x.time < r.time - 200) continue; if (x.name === 'kick') r.feed.kick(x.time, x.data); r.onEvent(x.name, x.data, { time: x.time, own: false, replay: true }); }
      r.feed.fill(r.f, { past: r.time, dt: dt * slow });
      r.f.slow = slow;
      return r.f;
    },
    stop() { run = null; },
    reset() { tape = []; events = []; run = null; },
  };
}
