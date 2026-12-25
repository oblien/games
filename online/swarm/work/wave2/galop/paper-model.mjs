// Paper model for the design numbers in swarm/wave2/galop.md. My own simplified arithmetic, NOT the captured game's code.
// Lane width, horse length, speeds, stamina and the obstacle penalty are the constants read in game.js (F, Ke, It, de, move()).
// Run: nice -n 19 node paper-model.mjs
const LANE = 2.04, LEN = 2.76, DT = 1 / 30;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function rngOf(t) {
  return () => {
    t = (t + 1831565813) | 0;
    let d = Math.imul(t ^ (t >>> 15), t | 1);
    d ^= d + Math.imul(d ^ (d >>> 7), d | 61);
    return ((d ^ (d >>> 14)) >>> 0) / 4294967296;
  };
}

function ride(seed, N, o) {
  const rnd = rngOf(seed);
  const R = Array.from({ length: N }, (_, i) => ({
    i, d: 8 - (i % 5) * 1.9 - Math.floor(i / 5) * 4, lane: (i % 5) - 2, x: ((i % 5) - 2) * LANE, v: 0, e: 100, spent: false, rattle: 0, kick: 0,
    hold: false, immune: 0, noBack: -1, alive: true, skill: 0.55 + 0.45 * rnd(), think: rnd() * 0.4, will: true, gate: 0,
  }));
  const gates = [];
  for (let d = 90; d < 6000; d += 58 + rnd() * 26) gates.push(d);
  const S = { passes: [], first: [], none: 0, spread: [], victimWasLast: 0, howls: 0, scrambleLastChanges: 0, time: 0, solo: [], lateSwitch: 0, holdSpell: [], targets: [] };
  let t = 0, phase = 'free', until = o.free, spare = [];
  const alive = () => R.filter((r) => r.alive);
  const strings = (n) => (n >= 10 ? 3 : n >= 7 ? 2 : 1);
  let drops = [];
  while (alive().length > 1 && t < 600) {
    t += DT;
    const A = alive();
    const centre = A.reduce((s, r) => s + r.d, 0) / A.length;
    const sorted = [...A].sort((a, b) => a.d - b.d);
    if (t >= until) {
      if (phase !== 'tag') {
        // the strings land on the last riders
        const n = Math.min(strings(A.length), A.length - 1);
        drops = sorted.slice(0, n).map((r) => ({ holder: r, start: r, passes: 0, at: t, first: null, got: t }));
        for (const s of drops) s.holder.hold = true;
        phase = 'tag';
        until = t + o.tag(A.length);
      } else {
        S.spread.push(sorted.at(-1).d - sorted[0].d);
        for (const s of drops) {
          S.howls++;
          S.passes.push(s.passes);
          if (s.first === null) S.none++;
          else S.first.push(s.first);
          if (s.holder === s.start) S.victimWasLast++;
          if (t - s.got < 3 && s.passes) S.lateSwitch++;
          s.holder.alive = false;
          s.holder.hold = false;
        }
        drops = [];
        phase = 'scramble';
        until = t + o.scramble;
      }
    }
    const holders = drops.map((s) => s.holder);
    for (const r of A) {
      r.immune = Math.max(0, r.immune - DT);
      r.rattle = Math.max(0, r.rattle - DT);
      r.kick = Math.max(0, r.kick - DT);
      const rank = sorted.indexOf(r);
      let push;
      if (t >= r.think) {
        r.think = t + 0.22 + rnd() * 0.3;
        if (r.hold) {
          let best = null, cost = 1e9;
          for (const q of A) {
            if (q === r || q.hold || q.immune > 0.4 || r.noBack === q.i) continue;
            const gap = q.d - r.d;
            const c = gap >= -LEN ? Math.max(0, gap - LEN) / Math.max(1.2, r.v - q.v + 1.5) + Math.abs(q.x - r.x) * 0.15 : -gap / 5 + 0.8;
            if (c < cost) (cost = c), (best = q);
          }
          r.target = best;
          if (best) r.lane = best.lane;
        } else {
          // runner: score lanes
          let bestLane = r.lane, score = -1e9;
          for (let l = -2; l <= 2; l++) {
            let c = -0.7 * Math.abs(l - r.lane) + rnd() * 0.5;
            for (const q of A) {
              if (q === r) continue;
              const f = q.d - r.d;
              if (q.hold && r.immune < 0.3) {
                if (f < 1 && f > -22) c -= Math.abs(l - q.lane) === 0 ? 5 * r.skill : Math.abs(l - q.lane) === 1 && f > -LEN - 2 ? 3 * r.skill : 0;
                if (f >= 1 && f < 9 && l === q.lane) c -= 6;
              }
              if (f > 0 && f < 9 && Math.abs(q.x - l * LANE) < 1.45) c -= 2.5;
              if (Math.abs(f) < LEN && q.lane === l) c -= 6;
            }
            if (c > score) (score = c), (bestLane = l);
          }
          r.lane = bestLane;
        }
        if (!r.will && r.e > 55 + rnd() * 20) r.will = true;
        if (r.e < 12 + rnd() * 12) r.will = false;
      }
      if (r.hold) {
        const q = r.target;
        push = !(q && q.d - r.d < -LEN); // let go of the gallop to drop back
      } else {
        const chased = holders.some((h) => h.d <= r.d + 1 && r.d - h.d < 18);
        push = chased || (phase !== 'tag' && rank < 2 + (N > 6 ? 1 : 0)) || (r.will && rank < A.length * 0.7) || (r.will && r.e > 85);
      }
      if (r.spent && r.e > 30) r.spent = false;
      push = push && (r.hold || !r.spent) && r.rattle < 0.15;
      const ahead = A.reduce((g, q) => (q !== r && q.d > r.d && Math.abs(q.x - r.x) < 1.12 ? Math.min(g, q.d - r.d) : g), 1e9);
      const draft = ahead < 13;
      if (!r.hold) {
        if (push) {
          r.e = Math.max(0, r.e - DT * 12 * (draft ? 0.64 : 1));
          if (r.e <= 0) r.spent = true;
        } else r.e = Math.min(100, r.e + DT * 11 * (draft ? 1.36 : 1));
        r.e = Math.min(100, r.e + DT * 3); // horseshoes on the way
      }
      const band = 1 + clamp((centre - r.d) * o.band, -0.07, 0.1);
      const base = r.hold ? (push ? o.holdSpeed : 11.5) : push ? 18.4 : r.spent ? 11 : 12.7;
      let want = (base + (r.kick > 0 ? 2.35 : 0)) * band * (1 - 0.62 * clamp(r.rattle / 0.65, 0, 1));
      if (ahead < LEN + 1.3 && !r.hold) want = Math.min(want, r.v);
      r.v += clamp((want - r.v) * 2.4, -7.2, r.v < 9 ? 6.6 : push ? 4.95 : 3.6) * DT;
      r.x += clamp(r.lane * LANE - r.x, -4.7 * DT, 4.7 * DT);
      r.d += r.v * DT;
      if (r.d > gates[r.gate]) {
        r.gate++;
        if (rnd() > 0.72 + 0.26 * r.skill - (r.hold ? 0.08 : 0)) (r.v *= 0.5), (r.rattle = 0.72);
        else r.kick = Math.max(r.kick, 0.4);
      }
    }
    // touching passes the string on
    for (const s of drops) {
      const h = s.holder;
      if (h.immune > 0 && t - s.got < o.grab) continue;
      for (const q of A) {
        if (q === h || q.hold || q.immune > 0 || h.noBack === q.i) continue;
        if (Math.abs(q.d - h.d) < LEN + 0.2 && Math.abs(q.x - h.x) < 1.35 && t - s.got > o.grab) {
          h.hold = false;
          h.immune = o.immune;
          h.kick = 0.9;
          q.hold = true;
          q.noBack = h.i;
          q.noBackUntil = t + o.immune;
          q.rattle = Math.max(q.rattle, 0.3);
          s.passes++;
          if (s.first === null) s.first = t - s.at;
          S.holdSpell.push(t - s.got);
          s.got = t;
          s.holder = q;
          break;
        }
      }
      if (h.noBackUntil && t > h.noBackUntil) h.noBack = -1;
    }
  }
  S.time = t;
  return S;
}

const base = { free: 8, scramble: 4, tag: (n) => (n > 6 ? 15 : n > 3 ? 14 : 12), holdSpeed: 21, immune: 2, grab: 0.5, band: 0.004 };
const med = (a) => (a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : NaN);
const p90 = (a) => (a.length ? [...a].sort((x, y) => x - y)[Math.floor(a.length * 0.9)] : NaN);
function report(label, N, o, runs = 60) {
  const T = { passes: [], first: [], none: 0, spread: [], same: 0, howls: 0, late: 0, time: [], spell: [] };
  for (let k = 0; k < runs; k++) {
    const s = ride(1000 + k * 77 + N, N, { ...base, ...o });
    T.passes.push(...s.passes);
    T.first.push(...s.first);
    T.spread.push(...s.spread);
    T.none += s.none;
    T.same += s.victimWasLast;
    T.howls += s.howls;
    T.late += s.lateSwitch;
    T.time.push(s.time);
    T.spell.push(...s.holdSpell);
  }
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  console.log(label.padEnd(26), 'N=' + String(N).padEnd(3), 'ride ' + avg(T.time).toFixed(0) + ' s', ' passes/string ' + avg(T.passes).toFixed(1), ' first pass ' + med(T.first).toFixed(1) + ' s (p90 ' + p90(T.first).toFixed(1) + ')',
    ' never passed ' + ((100 * T.none) / T.howls).toFixed(0) + '%', ' first holder eaten ' + ((100 * T.same) / T.howls).toFixed(0) + '%', ' switched in last 3 s ' + ((100 * T.late) / T.howls).toFixed(0) + '%', ' pack length ' + med(T.spread).toFixed(0) + ' m (p90 ' + p90(T.spread).toFixed(0) + ')');
}
const began = performance.now();
const few = 8;
report('grab 0.9 s', 6, { grab: 0.9 }, few);
report('grab 0.9 s', 8, { grab: 0.9 }, few);
report('grab 0.9, immune 3', 8, { grab: 0.9, immune: 3 }, few);
report('grab 0.9, no rubber band', 8, { grab: 0.9, band: 0 }, few);
report('grab 0.9, holder 19.5', 8, { grab: 0.9, holdSpeed: 19.5 }, few);
report('grab 0.9 s', 12, { grab: 0.9 }, few);
console.log('model time ' + (performance.now() - began).toFixed(0) + ' ms');
