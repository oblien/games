// The cards: their pictures, and all 52 of them on the table. The whole deck is one mesh
// (one instance for each card), so it costs one draw call.
//
// The stage does not know the cards of the others. A card in another hand is only a back,
// and its front is a joke card. The real number appears when somebody checks.
import { BufferAttribute, BufferGeometry, CanvasTexture, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, LinearMipmapLinearFilter, Matrix4, Quaternion, SRGBColorSpace, Vector3, Euler } from './three.js';
import { clay } from './clay.js';

export const COLUMNS = 9,
  ROWS = 6,
  BACK = 52,
  JOKE = 53;
const CW = 200,
  CH = 280;
export const RANK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RED = '#d6202c',
  INK = '#1c1720',
  WHITE = '#fffefa',
  GOLD = '#f3c65b';

/* ---- Pictures: a classic deck ---- */

// Jacks, queens and kings: twelve classic pictures (Dmitry Fomin, public domain) in one small
// file. A court card looks the same upside down, so the file holds only the upper halves.
let courts = null;
export function loadCards(url = new URL('./courts.webp', import.meta.url).href) {
  const m = new Image();
  m.src = url;
  return m.decode().then(() => (courts = m));
}

function suit(c, kind, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.beginPath();
  if (kind === 1) {
    c.moveTo(0, 1);
    c.bezierCurveTo(-0.28, 0.5, -1, 0.1, -1, -0.42);
    c.bezierCurveTo(-1, -1.12, -0.16, -1.12, 0, -0.48);
    c.bezierCurveTo(0.16, -1.12, 1, -1.12, 1, -0.42);
    c.bezierCurveTo(1, 0.1, 0.28, 0.5, 0, 1);
  } else if (kind === 2) (c.moveTo(0, -1.08), c.quadraticCurveTo(0.32, -0.48, 0.8, 0), c.quadraticCurveTo(0.32, 0.48, 0, 1.08), c.quadraticCurveTo(-0.32, 0.48, -0.8, 0), c.quadraticCurveTo(-0.32, -0.48, 0, -1.08));
  else {
    if (kind === 0) {
      c.moveTo(0, -1.05);
      c.bezierCurveTo(0.28, -0.52, 0.98, -0.18, 0.98, 0.32);
      c.bezierCurveTo(0.98, 0.84, 0.3, 0.86, 0.08, 0.44);
      c.lineTo(-0.08, 0.44);
      c.bezierCurveTo(-0.3, 0.86, -0.98, 0.84, -0.98, 0.32);
      c.bezierCurveTo(-0.98, -0.18, -0.28, -0.52, 0, -1.05);
    } else for (const [a, b] of [[0, -0.54], [-0.5, 0.2], [0.5, 0.2], [0, 0]]) (c.moveTo(a + 0.45, b), c.arc(a, b, a || b ? 0.45 : 0.25, 0, 7));
    (c.moveTo(0, 0.1), c.quadraticCurveTo(0.03, 0.82, 0.4, 1), c.lineTo(-0.4, 1), c.quadraticCurveTo(-0.03, 0.82, 0, 0.1));
  }
  c.closePath();
  c.fill();
  c.restore();
}

// The letters and numbers in the corners, as lines in a box of 10 × 16. They are drawn here so
// that they look the same on every phone.
const SIGN = {
  A: 'M0 16 5 0 10 16M1.9 10.6H8.1', 2: 'M.4 4.2C.4-1.4 9.6-1.4 9.6 4.2 9.6 8.2.2 11.4.2 16H10', 3: 'M.6 0H9.4L4.6 6.2C11.6 6 11.6 16 4.9 16 2.2 16 .6 14.7 0 12.6', 4: 'M7.6 16V0L0 11.2H10.4',
  5: 'M9.2 0H1.6L.9 7.2C3 5.3 9.9 5.2 9.9 10.7 9.9 17.4 1 17.5 0 13', 6: 'M8.6 1.4C4.4-1.6.2 3.4.2 10.6.2 17.8 9.8 17.8 9.8 10.8 9.8 4.6 1.2 4.6.3 10.4', 7: 'M0 0H10C6.2 5 4.2 10 3.7 16',
  8: 'M5 7.2C-.6 7.2-.6 0 5 0S10.6 7.2 5 7.2C-1.8 7.2-1.8 16 5 16S11.8 7.2 5 7.2', 9: 'M1.4 14.6C5.6 17.6 9.8 12.6 9.8 5.4 9.8-1.8.2-1.8.2 5.2.2 11.4 8.8 11.4 9.7 5.6',
  10: 'M-1.6 2.4 1 0V16M8.2 0C3.6 0 3.6 16 8.2 16S12.8 0 8.2 0', J: 'M4 0H10.4M7.6 0V11.4C7.6 17.6.2 17.6.2 11.6', Q: 'M5 0C-1.4 0-1.4 16 5 16S11.4 0 5 0M5.8 11.2 10.4 17', K: 'M.8 0V16M9.8 0 .8 9.8M4.2 6.2 10.2 16',
};
function sign(c, text, x, y, w, h, thick) {
  c.save();
  c.translate(x, y);
  c.scale(w / 10, h / 16);
  const p = new Path2D(SIGN[text]);
  c.restore();
  c.save();
  c.translate(x, y);
  // The line keeps its thickness although the box is not square.
  const q = new Path2D();
  q.addPath(p, new DOMMatrix([w / 10, 0, 0, h / 16, 0, 0]));
  c.lineWidth = thick;
  c.lineJoin = 'round';
  c.lineCap = 'butt';
  c.stroke(q);
  c.restore();
}

const SPOTS = {
  2: [[0, -1], [0, 1]], 3: [[0, -1], [0, 0], [0, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]], 7: [[-1, -1], [1, -1], [0, -0.5], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  8: [[-1, -1], [1, -1], [0, -0.5], [-1, 0], [1, 0], [0, 0.5], [-1, 1], [1, 1]],
  9: [[-1, -1], [1, -1], [-1, -0.33], [1, -0.33], [0, 0], [-1, 0.33], [1, 0.33], [-1, 1], [1, 1]],
  10: [[-1, -1], [1, -1], [0, -0.67], [-1, -0.33], [1, -0.33], [-1, 0.33], [1, 0.33], [0, 0.67], [-1, 1], [1, 1]],
};
const both = (c, f) => { f(); (c.save(), c.translate(CW, CH), c.rotate(Math.PI), f(), c.restore()); };

function face(c, card) {
  const r = card % 13,
    s = Math.floor(card / 13),
    ink = s === 1 || s === 2 ? RED : INK;
  c.fillStyle = WHITE;
  c.fillRect(0, 0, CW, CH);
  if (r > 9) {
    const i = s * 3 + r - 10;
    both(c, () => {
      if (courts) c.drawImage(courts, (i % 6) * 200, Math.floor(i / 6) * 140, 200, 140, 0, 0, CW, CH / 2 + 0.5);
      // Room for the big letter.
      c.fillStyle = '#fff';
      (c.fillRect(0, 0, 74, 77), c.beginPath(), c.roundRect(-10, -10, 60, 118, 10), c.fill());
    });
  } else if (r === 0) {
    ((c.fillStyle = ink), suit(c, s, CW / 2, CH / 2, s ? 46 : 66));
    if (!s) ((c.strokeStyle = WHITE), (c.lineWidth = 2.5), c.beginPath(), c.arc(CW / 2, CH / 2 + 8, 24, 0, 7), c.stroke(), (c.fillStyle = WHITE), suit(c, 0, CW / 2, CH / 2 + 8, 15));
  } else
    for (const [x, y] of SPOTS[r + 1]) {
      c.save();
      c.translate(CW / 2 + x * 33, CH / 2 + y * 94);
      if (y > 0) c.rotate(Math.PI);
      ((c.fillStyle = ink), suit(c, s, 0, 0, r > 7 ? 14.5 : 16.5));
      c.restore();
    }
  both(c, () => {
    c.strokeStyle = c.fillStyle = ink;
    sign(c, RANK[r], r === 9 ? 14 : 12, 15, r === 9 ? 23 : 29, 47, r === 9 ? 6.6 : 7.6);
    suit(c, s, 27.5, 86, 14);
  });
  ((c.strokeStyle = '#d9d2c6'), (c.lineWidth = 2), c.beginPath(), c.roundRect(1, 1, CW - 2, CH - 2, 20), c.stroke());
}

// Red and white, as every old deck, with the stars of the wooden windows of Cairo.
function back(c) {
  c.fillStyle = WHITE;
  c.fillRect(0, 0, CW, CH);
  const box = (d, r) => (c.beginPath(), c.roundRect(d, d, CW - 2 * d, CH - 2 * d, r));
  ((c.fillStyle = '#b3141f'), box(11, 11), c.fill());
  c.save();
  (box(18, 7), c.clip());
  ((c.fillStyle = '#c41d28'), c.fillRect(0, 0, CW, CH));
  const star = (x, y, r1, r2, n = 8, turn = 0) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = turn + (i * Math.PI) / n, r = i % 2 ? r2 : r1; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); };
  for (let y = -4; y <= 4; y++)
    for (let x = -3; x <= 3; x++) {
      const a = CW / 2 + x * 32, b = CH / 2 + y * 32;
      ((c.strokeStyle = '#ffe9d6'), (c.lineWidth = 2.2), star(a, b, 21.5, 13.2), c.stroke());
      ((c.fillStyle = '#ffe9d6'), star(a, b, 7.4, 4.2), c.fill(), star(a + 16, b + 16, 5, 2.4, 4), c.fill());
    }
  c.restore();
  ((c.strokeStyle = '#ffe9d6'), (c.lineWidth = 2.4), box(18, 7), c.stroke());
  // The round sign in the middle.
  const x = CW / 2, y = CH / 2;
  (c.beginPath(), c.arc(x, y, 47, 0, 7), (c.fillStyle = WHITE), c.fill());
  (c.beginPath(), c.arc(x, y, 42, 0, 7), (c.fillStyle = '#b3141f'), c.fill());
  ((c.fillStyle = GOLD), star(x, y, 38, 25), c.fill());
  ((c.fillStyle = '#b3141f'), star(x, y, 28, 18.5), c.fill());
  ((c.fillStyle = WHITE), star(x, y, 18, 9), c.fill());
}

// The front of a card that nobody has seen yet. It looks like the joker of a classic deck.
function joke(c) {
  c.fillStyle = WHITE;
  c.fillRect(0, 0, CW, CH);
  const x = CW / 2, y = CH / 2 + 8;
  for (const [a, k] of [[-1, RED], [0, GOLD], [1, '#2b3f8f']]) {
    ((c.fillStyle = k), c.beginPath(), c.moveTo(x + a * 22 - 20, y - 22), c.quadraticCurveTo(x + a * 26, y - 92 + Math.abs(a) * 22, x + a * 58, y - 74 + Math.abs(a) * 26), c.quadraticCurveTo(x + a * 34 + 12, y - 44, x + a * 20 + 20, y - 22), c.fill());
    (c.beginPath(), c.arc(x + a * 60, y - 72 + Math.abs(a) * 26, 8, 0, 7), (c.fillStyle = INK), c.fill());
  }
  (c.beginPath(), c.ellipse(x, y + 10, 35, 40, 0, 0, 7), (c.fillStyle = '#f2c9a0'), c.fill(), (c.strokeStyle = INK), (c.lineWidth = 3.5), c.stroke());
  c.fillStyle = INK;
  for (const a of [-1, 1]) (c.beginPath(), c.ellipse(x + a * 13, y + 2, 4.5, a < 0 ? 7 : 2.4, 0, 0, 7), c.fill());
  (c.beginPath(), c.arc(x, y + 14, 19, 0.25, 2.9), c.stroke());
  both(c, () => { ((c.fillStyle = RED), suit(c, 2, 27, 34, 15)); });
}

export function atlas() {
  const canvas = document.createElement('canvas');
  ((canvas.width = CW * COLUMNS), (canvas.height = CH * ROWS));
  const c = canvas.getContext('2d');
  for (let i = 0; i < 54; i++) {
    c.save();
    c.translate((i % COLUMNS) * CW, Math.floor(i / COLUMNS) * CH);
    c.beginPath();
    c.rect(0, 0, CW, CH);
    c.clip();
    i < 52 ? face(c, i) : i === BACK ? back(c) : joke(c);
    c.restore();
  }
  return canvas;
}

/* ---- The deck on the stage ---- */

export const TOP = 0.79; // the height of the table
const WIDE = 0.15,
  HIGH = 0.21,
  EXTRA = 44,
  COUNT = 52 + EXTRA;

function sheet() {
  // A flat card with round corners: the front looks to +z, the back to -z.
  const p = [], uv = [], side = [], index = [], n = [],
    edge = [];
  for (const [x, y, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]])
    for (let i = 0; i < 4; i++) {
      const t = ((a + i / 3) * Math.PI) / 2, r = 0.016;
      edge.push([x * (WIDE / 2 - r) + Math.cos(t) * r, y * (HIGH / 2 - r) + Math.sin(t) * r]);
    }
  for (const s of [1, -1]) {
    const first = p.length / 3;
    for (const [x, y] of [[0, 0], ...edge]) (p.push(x, y, s * 0.0008), n.push(0, 0, s), uv.push(0.5 + (s * x) / WIDE, 0.5 + y / HIGH), side.push(s > 0 ? 0 : 1));
    for (let i = 0; i < edge.length; i++) {
      const a = first + 1 + i, b = first + 1 + ((i + 1) % edge.length);
      s > 0 ? index.push(first, a, b) : index.push(first, b, a);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute('side', new BufferAttribute(new Float32Array(side), 1));
  g.setIndex(index);
  return g;
}

const V = new Vector3(), Q = new Quaternion(), M = new Matrix4(), E = new Euler(), ONE = new Vector3(), A = new Vector3(), QB = new Quaternion(),
  FLAT = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0)),
  TURN = new Quaternion().setFromEuler(new Euler(0, Math.PI, 0)),
  Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
const soft = (t) => t * t * (3 - 2 * t);
const noise = (i) => ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1;

export class Deck {
  constructor(canvas, people) {
    this.people = people; // a function that gives the list of people
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.minFilter = LinearMipmapLinearFilter;
    t.anisotropy = 8;
    const g = sheet(),
      m = clay({ map: t, vertexColors: false, rim: 0.12 }),
      old = m.onBeforeCompile;
    this.cell = new InstancedBufferAttribute(new Float32Array(COUNT).fill(JOKE), 1).setUsage(DynamicDrawUsage);
    g.setAttribute('cell', this.cell);
    m.onBeforeCompile = (s) => {
      old(s);
      s.vertexShader = s.vertexShader.replace('void main() {', 'attribute float cell;\nattribute float side;\nvoid main() {').replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
        float which = side > 0.5 ? ${BACK}.0 : cell;
        vMapUv = ( vec2( mod( which, ${COLUMNS}.0 ), ${ROWS - 1}.0 - floor( which / ${COLUMNS}.0 + 0.001 ) ) + mix( vec2( 0.004 ), vec2( 0.996 ), uv ) ) / vec2( ${COLUMNS}.0, ${ROWS}.0 );`,
      );
    };
    m.customProgramCacheKey = () => 'cards';
    this.mesh = new InstancedMesh(g, m, COUNT);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    // Where each card belongs: ['hand', person, place, of], ['pile', place], ['show', place, of],
    // ['free'] or ['gone'].
    this.cards = Array.from({ length: 52 }, (_, i) => ({ i, home: ['gone'], pos: new Vector3(), quat: new Quaternion(), size: 0, face: JOKE, fly: null, from: new Vector3(), fromQ: new Quaternion(), fromS: 0, flip: 0 }));
    this.loose = Array.from({ length: EXTRA }, () => ({ life: 0, pos: new Vector3(), speed: new Vector3(), quat: new Quaternion(), axis: new Vector3(1, 0, 0), spin: 0, face: 0, stick: null, floor: 0.02 }));
    this.next = 0;
    this.away = []; // people who are not in the picture just now
    this.own = null; // [person, cards]: the one hand this device knows
  }

  in(kind, p) {
    return this.cards.filter((c) => c.home[0] === kind && (p === undefined || c.home[1] === p));
  }
  #order(p) {
    const list = this.in('hand', p).sort((a, b) => a.home[2] - b.home[2]);
    list.forEach((c, i) => ((c.home[2] = i), (c.home[3] = list.length)));
  }
  // Puts everything where it belongs, at once. Also repairs whatever a scene left behind.
  set(counts, pile) {
    const free = [...this.cards];
    counts.forEach((n, p) => free.splice(0, n).forEach((c, i) => (c.home = ['hand', p, i, n])));
    free.splice(0, pile).forEach((c, i) => (c.home = ['pile', i]));
    free.forEach((c) => (c.home = ['gone']));
    for (const c of this.cards) ((c.fly = null), (c.face = JOKE), (c.flip = 0));
    for (const l of this.loose) ((l.life = 0), (l.stick = null));
  }
  // Is everything as the referee says? Cards that still fly count where they fly to.
  same(counts, pile) {
    return counts.every((n, p) => this.in('hand', p).length === n) && this.in('pile').length === pile;
  }
  #send(c, home, { time = 0.45, delay = 0, arc = 0.3, spin = 0, axis = Z } = {}) {
    c.from.copy(c.pos);
    c.fromQ.copy(c.quat);
    c.fromS = c.size;
    c.home = home;
    c.fly = { t: -delay, time, arc, spin, axis };
  }
  deal(counts, first) {
    this.set(counts.map(() => 0), 52);
    for (const c of this.cards) (this.#goal(c), c.pos.copy(V), c.quat.copy(Q), (c.size = 1));
    const got = counts.map(() => 0),
      deck = this.in('pile').reverse();
    let p = first;
    for (let i = 0; i < 52; i++) {
      while (got[p] >= counts[p]) p = (p + 1) % counts.length;
      this.#send(deck[i], ['hand', p, got[p]++, counts[p]], { delay: 0.35 + i * 0.034, time: 0.36, arc: 0.22, spin: 1 });
      p = (p + 1) % counts.length;
    }
  }
  // Cards go from a hand to the pile, always face down.
  lay(p, count, { style = 0 } = {}) {
    const hand = this.in('hand', p).sort((a, b) => a.home[2] - b.home[2]),
      start = Math.max(0, Math.floor((hand.length - count) * noise(hand.length + count * 7))),
      from = this.in('pile').length,
      how = [{ time: 0.42, arc: 0.28, spin: 1 }, { time: 0.24, arc: 0.7, spin: 0 }, { time: 0.75, arc: 0.03, spin: 0 }, { time: 0.62, arc: 0.85, spin: 2.5 }][style % 4];
    hand.slice(start, start + count).forEach((c, i) => ((c.face = JOKE), this.#send(c, ['pile', from + i], { ...how, delay: i * 0.09 })));
    this.#order(p);
  }
  // The newest cards rise and stand in a row in front of the camera, still face down.
  show(count) {
    const pile = this.in('pile').sort((a, b) => b.home[1] - a.home[1]).slice(0, count).reverse();
    pile.forEach((c, i) => ((c.flip = 0), this.#send(c, ['show', i, count], { time: 0.4, delay: i * 0.05, arc: 0.15 })));
    return pile.length;
  }
  turn(i, card) {
    const c = this.in('show').find((x) => x.home[1] === i);
    if (c) ((c.face = card), (c.flipping = 1));
  }
  // The whole table goes to one person. from: a point in the world where the cards start.
  take(p, { time = 0.55, gap = 0.02, from = null } = {}) {
    const all = [...this.in('show'), ...this.in('pile'), ...this.in('free')],
      have = this.in('hand', p).length,
      step = Math.min(gap, 0.5 / Math.max(1, all.length));
    all.forEach((c, i) => {
      if (from) (c.pos.copy(from).add(A.set(noise(i) - 0.5, noise(i + 9) * 0.5, noise(i + 5) - 0.5).multiplyScalar(0.5)), (c.size = 1));
      this.#send(c, ['hand', p, have + i, 0], { time, delay: i * step, arc: 0.35 + noise(i) * 0.25, spin: 1 });
    });
    this.#order(p);
  }
  // Hides the pile while a joke throws loose cards around.
  hide(yes) {
    for (const c of this.cards) if (c.home[0] === 'pile' || c.home[0] === 'show' || c.home[0] === 'free') c.hidden = yes;
  }
  sweep(x, z) {
    for (const c of this.in('pile')) {
      const l = this.throwOne(c.pos, A.set(x * (1.4 + noise(c.i) * 1.2), 0.8 + noise(c.i + 3), z * (1.4 + noise(c.i + 7) * 1.2)), { face: JOKE, life: 1.9 });
      l && l.quat.copy(c.quat);
      c.home = ['gone'];
      c.size = 0;
    }
  }

  /* Loose cards: only for the show. */
  throwOne(pos, speed, { face = Math.floor(Math.random() * 52), life = 2.2, spin = 6 + Math.random() * 12, grow = 1, stick = null, drag = 0.6 } = {}) {
    const l = this.loose[this.next++ % EXTRA];
    l.pos.copy(pos);
    l.speed.copy(speed);
    Object.assign(l, { face, life, spin, grow, stick, drag, age: 0 });
    l.axis.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    l.quat.setFromAxisAngle(l.axis, Math.random() * 6);
    return l;
  }

  #goal(c) {
    const [kind, a, b, n] = c.home;
    let size = 1;
    if (kind === 'hand') {
      const person = this.people()[a];
      if (!person) return 0;
      const rows = n > 34 ? 3 : n > 15 ? 2 : 1,
        per = Math.ceil(n / rows),
        row = Math.floor(b / per),
        inRow = Math.min(per, n - row * per),
        i = b - row * per,
        step = Math.min(0.17, 1.75 / Math.max(1, per)),
        t = (i - (inRow - 1) / 2) * step,
        r = 0.2 + (rows - 1 - row) * 0.075;
      V.set(-Math.sin(t) * r, Math.cos(t) * r - 0.115, 0.012 - i * 0.0014 + (rows - 1 - row) * 0.01);
      Q.setFromAxisAngle(Z, t).multiply(TURN);
      person.fan.updateWorldMatrix(false, false);
      V.applyMatrix4(person.fan.matrixWorld);
      person.fan.getWorldQuaternion(QB);
      Q.premultiply(QB);
      size = 1.12;
    } else if (kind === 'pile') {
      const far = 0.025 + Math.min(1, a / 20) * 0.075;
      V.set((noise(a) - 0.5) * 2.6 * far, TOP + 0.004 + a * 0.0026, (noise(a + 50) - 0.5) * 2.6 * far);
      Q.setFromAxisAngle(Y, noise(a + 20) * 6.28).multiply(FLAT);
      size = 1.35;
    } else if (kind === 'show') {
      const { right, up, back, quat } = this.view;
      V.copy(this.stand).addScaledVector(right, (a - (b - 1) / 2) * 0.27).addScaledVector(up, 0.02 * Math.sin(this.time * 3 + a)).addScaledVector(back, a * 0.004);
      Q.copy(quat).multiply(QB.setFromAxisAngle(Y, Math.PI * (1 - c.flip)));
      size = 1.65 + Math.sin(c.flip * Math.PI) * 0.4;
    } else if (kind === 'free') {
      V.copy(c.pos);
      Q.copy(c.quat);
    } else {
      V.copy(c.pos);
      Q.copy(c.quat);
      size = 0;
    }
    return size;
  }

  view = { right: new Vector3(1, 0, 0), up: Y, back: Z, quat: new Quaternion() };
  stand = new Vector3(0, 1.25, 0);
  time = 0;

  update(dt, camera) {
    this.time += dt;
    this.view.quat.copy(camera.quaternion);
    this.view.right = (this.vr ??= new Vector3()).set(1, 0, 0).applyQuaternion(camera.quaternion);
    this.view.up = (this.vu ??= new Vector3()).set(0, 1, 0).applyQuaternion(camera.quaternion);
    this.view.back = (this.vb ??= new Vector3()).set(0, 0, 1).applyQuaternion(camera.quaternion);
    const known = this.own;
    for (const c of this.cards) {
      if (c.flipping) {
        c.flip = Math.min(1, c.flip + dt / 0.26);
        if (c.flip === 1) c.flipping = 0;
      }
      const size = this.#goal(c),
        f = c.fly;
      if (f) {
        f.t += dt;
        const k = Math.min(1, Math.max(0, f.t / f.time)),
          e = soft(k);
        V.lerpVectors(c.from, V, e);
        V.y += Math.sin(k * Math.PI) * f.arc;
        Q.copy(QB.copy(c.fromQ).slerp(Q, e));
        if (f.spin) Q.multiply(QB.setFromAxisAngle(f.axis, e * f.spin * Math.PI * 2));
        c.size = c.fromS + (size - c.fromS) * e;
        if (k === 1) c.fly = null;
      } else c.size += (size - c.size) * Math.min(1, dt * 14);
      c.pos.copy(V);
      c.quat.copy(Q);
      const shown = c.home[0] === 'hand' && known && known[0] === c.home[1] ? known[1][c.home[2]] ?? JOKE : c.home[0] === 'show' ? c.face : JOKE;
      this.cell.array[c.i] = shown;
      this.mesh.setMatrixAt(c.i, M.compose(c.pos, c.quat, ONE.setScalar(c.hidden || (c.home[0] === 'hand' && this.away[c.home[1]] && !f) ? 0 : Math.max(0, c.size))));
    }
    this.loose.forEach((l, i) => {
      let size = 0;
      if (l.life > 0) {
        l.life -= dt;
        l.age += dt;
        if (l.stick) {
          // Glued to somebody's face.
          l.pos.copy(l.stick.point).applyMatrix4(l.stick.to.matrixWorld);
          l.stick.to.getWorldQuaternion(l.quat).multiply(QB.setFromEuler(E.set(0, 0, l.stick.turn)));
        } else {
          l.speed.y -= 5.2 * dt;
          l.speed.multiplyScalar(1 - Math.min(0.9, l.drag * dt));
          l.pos.addScaledVector(l.speed, dt);
          const onTable = Math.hypot(l.pos.x, l.pos.z) < 0.88,
            floor = onTable && l.pos.y > TOP - 0.12 ? TOP + 0.01 : 0.02;
          if (l.pos.y < floor && l.speed.y < 0) {
            l.pos.y = floor + (i % 9) * 0.001;
            l.speed.set(0, 0, 0);
            l.spin = 0;
            l.quat.slerp(QB.setFromAxisAngle(Y, i).multiply(FLAT), Math.min(1, dt * 18));
          }
          if (l.spin) l.quat.premultiply(QB.setFromAxisAngle(l.axis, l.spin * dt));
        }
        size = Math.min(1, l.life * 5) * l.grow * 1.3;
      }
      this.cell.array[52 + i] = l.face;
      this.mesh.setMatrixAt(52 + i, M.compose(l.pos, l.quat, ONE.setScalar(size)));
    });
    this.cell.needsUpdate = true;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
