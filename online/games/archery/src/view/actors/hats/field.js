// Every hat in the world, exactly once: on heads, in the air, on the floor, on the stands.
// The truth is view.archers[].hats, view.loose and view.stands. They reach us through different channels: loose hats and stands at once, heads with
// the delay of the picture, events in between. This file bridges the gaps: a hat that already left one place but has not arrived at the next one stays
// visible, and one that shows up in two lists is drawn once. Flights only connect places. Pure logic, no three.js.
import { CFG } from '../../../config.js';
import { peg } from '../../../data/stand.js';
import { crooked, newPose } from './tower.js';

const GRAB = 0.25, FALL = CFG.HAT.LAND_T, BANK = 0.42, GHOST = 0.4, NOBODY = 15;
const lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
const same = (a, b) => a.k === b.k && a.o === b.o;
const count = (list, h) => { let n = 0; for (const x of list) if (same(x, h)) n++; return n; };
const copy = (a, b) => { for (const k in b) a[k] = b[k]; return a; };

/**
 * @typedef {{k:number,o:number,pose:any,where:'head'|'air'|'floor'|'stand',slot:number,fresh?:number,blink?:number,id?:number}} DrawnHat slot: head it sits on, team of the stand, -1
 */
export class HatField {
  /** @param {{burst?:Function}} [hooks] */
  constructor(hooks = {}) {
    this.hooks = hooks;
    this.reset(-1);
  }
  reset(n) {
    this.n = n;
    this.time = 0;
    this.first = true;
    /** @type {any[]} */ this.flights = [];
    this.floor = new Map(); // loose id -> { k, o, pose, gone }
    this.heads = new Map(); // slot -> poses and hats of the last frame
    this.left = []; // hats that a head has to stop showing: { slot, k, o, count, until }
    this.ghosts = []; // hats a head has lost before anybody said where they went: { slot, k, o, pose, until }
    this.done = []; // flights that started before their event came: { name, key, until }
    this.racks = [[], []]; // per stand: { k, o, state 'here' | 'wait' | 'gone', at, pose }
    /** @type {DrawnHat[]} */ this.drawn = [];
    this.used = 0;
  }
  put(k, o, where, slot) {
    const d = (this.drawn[this.used++] ??= { k: 0, o: 0, pose: newPose(), where: 'head', slot: -1, blink: 0, id: -1 });
    (d.k = k), (d.o = o), (d.where = where), (d.slot = slot), (d.blink = 0), (d.id = -1);
    return d;
  }

  /**
   * @param {import('../../../types.js').ViewState} view
   * @param {number} dt
   * @param {(slot:number)=>{hats:{k:number,o:number}[],poses:any[],visible:boolean,chest?:{x:number,y:number,z:number},tower?:any}|null} head towers of this frame, already laid out
   */
  update(view, dt, head) {
    if (view.n !== this.n) this.reset(view.n);
    this.time += dt;
    this.used = 0;
    const now = this.time;
    this.readFloor(view, now, head);
    this.readRacks(view, now);
    this.readHeads(view, now, head);
    for (const e of view.events) if (!this.known(e)) this.event(e, view, now, head);
    this.fly(dt, now, view, head);
    this.drawHeads(view, now, head);
    this.drawFloor(now);
    this.drawRacks(view, now);
    this.first = false;
    return this.used;
  }

  // ---- floor
  readFloor(view, now, head) {
    for (const f of this.floor.values()) f.seen = false;
    const fresh = new Map();
    for (const h of view.loose) {
      let f = this.floor.get(h.id);
      if (f && !same(f, h)) this.floor.delete(h.id), (f = undefined); // the number was used again
      if (!f) {
        f = { id: h.id, k: h.k, o: h.o, pose: newPose(), born: now, gone: 0, s: h.s, air: false };
        this.floor.set(h.id, f);
        if (h.s === 0 && !this.first) fresh.has(h.f) ? fresh.get(h.f).push([f, h]) : fresh.set(h.f, [[f, h]]);
      }
      f.seen = true;
      f.gone = 0;
      f.s = h.s;
      f.pose.x = h.x;
      f.pose.y = h.y + 0.12 + 0.06 * Math.sin(now * 2.2 + h.id);
      f.pose.z = h.z;
      f.pose.yaw = now * 1.1 + h.id;
      f.pose.uy = 1;
      f.pose.ux = 0.12 * Math.sin(now * 1.4 + h.id * 2);
      f.pose.uz = 0.12 * Math.cos(now * 1.1 + h.id);
    }
    for (const [id, f] of this.floor) if (!f.seen) {
      if (!f.gone) f.gone = now;
      if (now - f.gone > GHOST) this.floor.delete(id);
    }
    // Hats that just burst off a head: start where the head carried them.
    for (const [slot, list] of fresh) {
      const last = this.heads.get(slot), tower = head(slot), claimed = new Set();
      list.forEach(([f, h], i) => {
        let from = this.ghost(slot, f);
        for (let j = (last?.hats.length ?? 0) - 1; j >= 0 && !from; j--) if (!claimed.has(j) && same(last.hats[j], f)) claimed.add(j), (from = last.poses[j]);
        if (!from && slot === NOBODY) return;
        const start = copy(newPose(), from ?? last?.poses[0] ?? { x: h.x, y: h.y + 1.9, z: h.z });
        f.air = true;
        this.flights.push({ kind: 'fall', k: f.k, o: f.o, floor: f, from: start, t: 0, time: FALL, high: list.length === 1 ? 1.7 : 0.7 + 0.16 * ((i * 5) % 7), spin: (i % 2 ? -1 : 1) * (5 + (i % 3) * 3), roll: (i % 2 ? -1 : 1) * Math.PI * 2, slot: -1 });
      });
      // The picture of a head is older than the picture of the floor: stop showing these hats up there.
      const kinds = new Map();
      for (const [f] of list) { const key = f.k * 16 + f.o, e = kinds.get(key); e ? e.off++ : kinds.set(key, { k: f.k, o: f.o, off: 1 }); }
      for (const e of kinds.values()) { const c = tower ? count(tower.hats, e) : 0; if (c) this.left.push({ slot, k: e.k, o: e.o, off: e.off, count: c, until: now + 0.6 }); }
    }
  }
  drawFloor(now) {
    for (const f of this.floor.values()) {
      if (f.air) continue;
      const d = this.put(f.k, f.o, 'floor', -1);
      copy(d.pose, f.pose);
      d.id = f.id;
      d.blink = f.s === 2 ? 1 : 0;
      const age = now - f.born, quit = f.gone ? (now - f.gone) / GHOST : 0;
      d.pose.s = (this.first || age > 0.3 ? 1 : 0.4 + 2 * age) * (f.s === 2 ? 1 - ease(Math.min(1, quit)) : 1);
      d.pose.sy = f.bounce > 0 ? 1 - 0.45 * Math.sin((f.bounce / 0.22) * Math.PI) : 1;
    }
  }

  // ---- stands
  readRacks(view, now) {
    view.stands.forEach((s, t) => {
      const rack = (this.racks[t] ??= []), list = s.hats;
      let n = rack.length;
      while (n && rack[n - 1].state === 'gone') n--;
      const old = n;
      for (let i = 0; i < Math.max(list.length, old); i++) {
        const h = list[i], r = i < old ? rack[i] : null;
        if (h && r && r.k === h[0] && r.o === h[1]) continue;
        if (!h) { if (r.state !== 'gone') (r.state = 'gone'), (r.at = now); continue; } // taken away: keep it on its peg until the thief is seen taking it
        if (r) { rack[i] = { k: h[0], o: h[1], state: 'here', at: now }; continue; }
        // New: an unclaimed hat may already be on its way
        const fly = this.flights.find((f) => f.kind === 'bank' && f.stand === t && !f.bound && f.k === h[0] && f.o === h[1]);
        const entry = { k: h[0], o: h[1], state: this.first || fly ? 'here' : 'wait', at: now };
        if (fly) (fly.bound = entry), (fly.peg = i);
        rack.splice(i, rack[i]?.state === 'gone' ? 1 : 0, entry);
      }
      for (let i = rack.length - 1; i >= 0; i--) {
        const r = rack[i];
        if (r.state === 'wait' && now - r.at > GHOST) (r.state = 'here'), (r.pop = now);
        if (r.state === 'gone' && now - r.at > GHOST) rack.splice(i, 1);
      }
    });
  }
  pegPose(stand, i, out) {
    const p = peg(i);
    out.x = stand.x + p.x;
    out.y = p.y;
    out.z = stand.z + p.z;
    out.yaw = p.yaw + 0.4 * Math.sin(i * 2.1);
    const l = Math.hypot(p.x, p.z) || 1; // hung over a peg: the hats lean outwards
    out.ux = (p.x / l) * 0.5;
    out.uy = 0.86;
    out.uz = (p.z / l) * 0.5;
    out.s = 1;
    out.sy = 1;
    return out;
  }
  drawRacks(view, now) {
    view.stands.forEach((s, t) => (this.racks[t] ?? []).forEach((r, i) => {
      if (r.state === 'wait' || this.flights.some((f) => f.bound === r)) return;
      const d = this.put(r.k, r.o, 'stand', t);
      this.pegPose(s, i, d.pose);
      const wob = r.pop ? Math.max(0, 1 - (now - r.pop) * 2.5) : 0;
      if (wob) (d.pose.sy = 1 - 0.4 * wob * Math.sin(now * 40)), (d.pose.s = 1 + 0.12 * wob);
    }));
  }

  // ---- heads that know more than the events
  /** Did this flight start already, because a head or a stand was faster than the event? */
  known(e) {
    const key = e.name === 'grab' ? 'g' + e.id : e.name === 'bank' ? `b${e.i}.${e.k}.${e.o}` : '';
    const at = key ? this.done.findIndex((d) => d.key === key) : -1;
    if (at < 0) return false;
    this.done.splice(at, 1);
    return true;
  }
  readHeads(view, now, head) {
    this.done = this.done.filter((d) => d.until > now);
    this.ghosts = this.ghosts.filter((g) => g.until > now);
    for (const a of view.archers) {
      const t = head(a.i), last = this.heads.get(a.i);
      if (!t?.visible || !last || last.lost || !last.known) continue;
      const seen = new Set();
      for (const h of [...t.hats, ...last.hats]) {
        const key = h.k * 16 + h.o;
        if (seen.has(key)) continue;
        seen.add(key);
        let more = count(t.hats, h) - count(last.hats, h);
        // A hat too many: it came from the floor, although the event is still on its way.
        for (; more > 0; more--) {
          const f = [...this.floor.values()].find((q) => q.gone && same(q, h) && Math.hypot(q.pose.x - a.x, q.pose.z - a.z) < 4);
          if (!f || view.events.some((e) => e.name === 'grab' && e.id === f.id)) break;
          this.event({ name: 'grab', i: a.i, k: h.k, o: h.o, id: f.id, n: t.hats.length }, view, now, head);
          this.done.push({ key: 'g' + f.id, until: now + 0.6 });
        }
        // One missing: it hangs on a stand already, or somebody will tell soon.
        for (; more < 0; more++) {
          if (this.left.some((l) => l.slot === a.i && same(l, h))) break;
          if (view.events.some((e) => (e.name === 'bank' && e.i === a.i && same(e, h)))) break;
          const rack = this.racks.find((r) => r.some((q) => q.state === 'wait' && same(q, h)));
          let from = null;
          for (let j = last.hats.length - 1; j >= 0 && !from; j--) if (same(last.hats[j], h)) from = last.poses[j];
          if (rack) {
            this.event({ name: 'bank', i: a.i, t: this.racks.indexOf(rack), k: h.k, o: h.o }, view, now, head);
            this.done.push({ key: `b${a.i}.${h.k}.${h.o}`, until: now + 0.6 });
          } else if (from) this.ghosts.push({ slot: a.i, k: h.k, o: h.o, pose: copy(newPose(), from), until: now + 0.2 });
        }
      }
    }
  }
  /** Take back a hat that a head has just lost. */
  ghost(slot, h) {
    const at = this.ghosts.findIndex((g) => g.slot === slot && same(g, h));
    return at < 0 ? null : this.ghosts.splice(at, 1)[0].pose;
  }

  // ---- events
  event(e, view, now, head) {
    if (e.name === 'grab') {
      const f = this.floor.get(e.id), from = copy(newPose(), f?.pose ?? head(e.i)?.poses.at(-1) ?? newPose());
      if (f) this.floor.delete(e.id);
      for (let i = this.flights.length - 1; i >= 0; i--) if (this.flights[i].floor === f && f) copy(from, this.flights[i].pose ?? from), this.flights.splice(i, 1);
      if (!f && !head(e.i)) return;
      this.flights.push({ kind: e.save ? 'save' : 'grab', k: e.k, o: e.o, from, t: 0, time: e.save ? 0.3 : GRAB, high: 0.5, spin: 7, roll: 0, slot: e.i, index: e.save ? -1 : e.o === e.i ? 0 : e.n - 1, stand: -1 });
    } else if (e.name === 'bank') {
      const last = this.heads.get(e.i), stand = view.stands[e.t];
      if (!stand) return;
      let from = null;
      from = this.ghost(e.i, e);
      for (let j = (last?.hats.length ?? 0) - 1; j >= 0 && !from; j--) if (same(last.hats[j], e)) from = last.poses[j];
      const tower = head(e.i), c = tower ? count(tower.hats, e) : 0;
      if (c && last && count(last.hats, e) === c) this.left.push({ slot: e.i, k: e.k, o: e.o, off: 1, count: c, until: now + 0.5 });
      const rack = this.racks[e.t], at = rack.findIndex((r) => r.state === 'wait' && same(r, e)), bound = at >= 0 ? rack[at] : null;
      if (bound) bound.state = 'here';
      const on = this.flights.filter((f) => f.kind === 'bank' && f.stand === e.t && !f.bound).length, start = from ?? tower?.chest;
      if (!start) { if (bound) bound.pop = now; return; }
      // Already on its peg because the event came very late: do not take it down again.
      if (!bound && rack.some((r) => r.state === 'here' && same(r, e) && now - r.at < 1.2 && r.pop)) return;
      this.flights.push({ kind: 'bank', k: e.k, o: e.o, from: copy(newPose(), start), t: 0, time: BANK, high: 1.1, spin: 6, roll: Math.PI * 2, slot: e.i, stand: e.t, bound, peg: bound ? at : rack.filter((r) => r.state !== 'gone').length + on });
    } else if (e.name === 'rob') {
      const rack = this.racks[e.t], stand = view.stands[e.t];
      if (!stand || !rack) return;
      let at = rack.findIndex((r) => r.state === 'gone' && same(r, e));
      if (at < 0) at = rack.length - 1; // the stand has not heard of it yet
      if (at < 0) return;
      const from = this.pegPose(stand, at, newPose());
      if (rack[at].state === 'gone') rack.splice(at, 1);
      const tower = head(e.i);
      this.flights.push({ kind: 'grab', k: e.k, o: e.o, from, t: 0, time: 0.38, high: 0.9, spin: 7, roll: 0, slot: e.i, index: tower ? this.topFor(tower, e) : 0, stand: -1 });
    } else if (e.name === 'spawn' || e.name === 'defeat') this.left = this.left.filter((l) => l.slot !== e.i);
  }
  /** Index of a hat that just landed on a tower, whether or not the tower already knows. */
  topFor(tower, h) { const n = tower.hats.length; return n && same(tower.hats[n - 1], h) ? n - 1 : n; }

  // ---- in the air
  fly(dt, now, view, head) {
    for (let i = this.flights.length - 1; i >= 0; i--) {
      const f = this.flights[i], to = target;
      f.t += dt;
      let k = Math.min(1, f.t / f.time), done = k >= 1;
      if (f.kind === 'fall') {
        copy(to, f.floor.pose);
        if (done) {
          f.floor.air = false;
          f.floor.bounce = 0.22;
          f.floor.born = now - 1;
          this.hooks.land?.(f.floor.pose);
        }
        if (!this.floor.has(f.floor.id)) done = true;
      } else if (f.kind === 'bank') {
        const stand = view.stands[f.stand];
        if (!stand) done = true;
        else this.pegPose(stand, f.peg, to);
        // Arrived before the stand has heard of it: wait on the peg.
        if (done && stand && !f.bound && f.t < f.time + 0.5) done = false;
        if (done && f.bound) (f.bound.pop = now), this.hooks.hang?.(to, f.stand);
      } else {
        const t = head(f.slot);
        if (!t || !t.visible) { this.flights.splice(i, 1); continue; }
        if (f.kind === 'save') copy(to, t.chest ?? t.poses[0] ?? to), (to.s = 1);
        else {
          const p = t.poses[Math.min(f.index, t.hats.length - 1)];
          if (p) copy(to, p);
          else if (t.head) copy(to, t.head);
          if (f.index >= t.hats.length) { // the tower does not have it yet: one step above the top, and wait for it
            if (p) (to.x += p.ux * CFG.HAT.SIZE), (to.y += p.uy * CFG.HAT.SIZE), (to.z += p.uz * CFG.HAT.SIZE);
            if (done && f.t < f.time + 0.35) done = false;
          }
          if (done) t.tower?.bump(0.35), this.hooks.wear?.(f.slot, t.hats.length);
        }
        if (done && f.kind === 'save') this.hooks.save?.(to, f.slot);
      }
      if (done) { this.flights.splice(i, 1); continue; }
      const p = (f.pose ??= newPose()), q = f.kind === 'fall' ? k : ease(k), arc = f.high * 4 * k * (1 - k), a = f.from;
      p.x = lerp(a.x, to.x, q);
      p.y = f.kind === 'fall' ? lerp(a.y, to.y, k * k) + arc : lerp(a.y, to.y, q) + arc;
      p.z = lerp(a.z, to.z, q);
      p.yaw = to.yaw + f.spin * (1 - k) * (f.kind === 'fall' ? 1.6 : 1);
      // Tumble around an axis across the flight, upright again at the end
      const tip = f.roll * (1 - ease(k)), dx = to.x - a.x, dz = to.z - a.z, l = Math.hypot(dx, dz) || 1, up = Math.cos(tip), out = Math.sin(tip);
      p.ux = lerp(a.ux ?? 0, to.ux, q) * Math.abs(up) + (dx / l) * out;
      p.uy = up;
      p.uz = lerp(a.uz ?? 0, to.uz, q) * Math.abs(up) + (dz / l) * out;
      p.sy = 1;
      p.s = f.kind === 'save' ? 1 - 0.75 * k * k : 1 + 0.18 * Math.sin(k * Math.PI);
      const d = this.put(f.k, f.o, 'air', f.slot);
      copy(d.pose, p);
    }
    for (const f of this.floor.values()) if (f.bounce > 0) f.bounce -= dt;
  }

  // ---- heads
  drawHeads(view, now, head) {
    this.left = this.left.filter((l) => l.until > now);
    for (const a of view.archers) {
      const t = head(a.i), last = this.heads.get(a.i) ?? { hats: [], poses: [] };
      this.heads.set(a.i, last);
      if (!t || !t.visible) {
        // Keep the last places for a moment: the hats burst off a body that is already gone.
        if (!last.lost) last.lost = now;
        if (now - last.lost > 1) last.hats.length = 0;
        continue;
      }
      last.lost = 0;
      const hide = new Set();
      for (const l of this.left) {
        if (l.slot !== a.i) continue;
        const c = count(t.hats, l);
        if (c < l.count) { l.until = 0; continue; } // the head knows it by now
        for (let i = t.hats.length - 1, off = l.off; i >= 0 && off > 0; i--) if (!hide.has(i) && same(t.hats[i], l)) hide.add(i), off--;
      }
      for (const f of this.flights) if (f.kind === 'grab' && f.slot === a.i && t.hats[f.index] && same(t.hats[f.index], f)) hide.add(f.index);
      for (let i = 0; i < t.hats.length; i++) {
        if (hide.has(i)) continue;
        const d = this.put(t.hats[i].k, t.hats[i].o, 'head', a.i);
        copy(d.pose, t.poses[i]);
        d.id = i;
      }
      last.known = true;
      last.hats.length = t.hats.length;
      for (let i = 0; i < t.hats.length; i++) {
        last.hats[i] = t.hats[i];
        copy((last.poses[i] ??= newPose()), t.poses[i]);
      }
    }
    for (const g of this.ghosts) copy(this.put(g.k, g.o, 'air', g.slot).pose, g.pose);
    for (const slot of this.heads.keys()) if (!view.archers.some((a) => a.i === slot)) this.heads.delete(slot);
  }
}
const target = newPose();
export { crooked };
