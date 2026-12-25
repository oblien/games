// Extra stages for the actors, see dev/actors-sheet.mjs. set(show, o) prepares the match, step(show, t, o) runs before every frame.
import { ANIMAL_MODES, BEAST_MODES, BODY_MODES } from '../src/protocol.js';
import { newAnimal, newBeast } from '../src/sim/state.js';

/** Keep the first n villagers and set them in a row in front of the camera */
function row(show, n, gap, more = () => ({})) {
  const m = show.match;
  m.animals = [];
  m.beasts = [];
  m.items = [];
  m.bodies.splice(n);
  m.bodies.forEach((b, i) => Object.assign(b, { x: (i - (n - 1) / 2) * gap, z: 2, yaw: 0, v: i % 6, house: i % 3, load: 'none', n: 0, mode: 'go' }, more(i)));
}
export const STAGES = {
  /** The six, close: yaw=1.57 for the profile */
  cast: { scene: 'modes', at: [0, 2], distance: 9.5, pitch: 14, y: 0.95, set: (show, o) => row(show, 6, 1.35, () => ({ yaw: o.turn ?? 0 })) },
  /** The same seen by the play camera, bigger */
  above: { scene: 'modes', at: [0, 2], distance: 12, set: (show, o) => row(show, 6, 1.7, () => ({ yaw: o.turn ?? 0 })) },
  /** One mode for all six: mode=4 */
  mode: { scene: 'modes', at: [0, 2], distance: 10.5, pitch: 32, y: 0.9, set: (show, o) => row(show, 6, 1.75, () => ({ mode: BODY_MODES[o.mode ?? 0], prog: 0.6, yaw: o.turn ?? 0.35 })) },
  /** Six modes of one page, close: page=0..4, who=villager */
  poses: { scene: 'modes', at: [0, 2], distance: 11, pitch: 34, y: 0.9, set: (show, o) => row(show, 6, 1.9, (i) => ({ mode: BODY_MODES[(o.page ?? 0) * 6 + i], v: o.who ?? i, prog: 0.5, yaw: o.turn ?? 0.4 })) },
  /** Six loads: page=0..1 */
  carry: {
    scene: 'modes', at: [0, 2], distance: 12, pitch: 34, y: 1.1,
    set(show, o) {
      const kinds = [['hay', 5], ['log', 3], ['stone', 2], ['milk', 3], ['wheel', 1], ['ewe', 1], ['lamb', 2], ['torch', 1], ['snowball', 1], ['hay', 7], ['wheel', 2], ['zvonko', 1]].slice((o.page ?? 0) * 6);
      row(show, 6, 2.0, (i) => ({ load: kinds[i][0], n: kinds[i][1], yaw: o.turn ?? 0.6, v: o.who ?? (i + 1) % 6 }));
      show.match.bodies.forEach((b) => { if (['ewe', 'lamb', 'zvonko'].includes(b.load)) for (let i = 0; i < b.n; i++) show.match.animals.push(newAnimal({ id: show.match.animals.length, kind: b.load, mode: 'carried', by: b.id, x: b.x, z: b.z, up: 1.3, collar: b.house + 1, name: 'Pega' })); });
    },
  },
  /** Running in a circle: load=hay n=5 */
  run: {
    scene: 'modes', at: [0, 2], distance: 13, pitch: 34, y: 0.9, seconds: 2.2,
    set: (show, o) => row(show, 6, 2, (i) => ({ load: typeof o.load === 'string' ? o.load : 'none', n: o.n ?? 0 })),
    step: (show, t, o) => show.match.bodies.forEach((b, i) => { const a = i * 1.047 + (t * (o.speed ?? 5.4)) / 3.6; Object.assign(b, { x: Math.sin(a) * 3.6, z: 2 + Math.cos(a) * 3.6, yaw: a + Math.PI / 2 }); }),
  },
  /** Every animal mode close: page=0..2, kind=ewe|lamb|zvonko|bato by number */
  herd: {
    scene: 'modes', at: [0, 2], distance: 10, pitch: 34, y: 0.6,
    set(show, o) {
      row(show, 0, 1);
      show.match.animals = [...Array(8)].map((_, i) => newAnimal({ id: i, kind: ['ewe', 'lamb', 'zvonko', 'bato'][o.kind ?? 0], mode: ANIMAL_MODES[((o.page ?? 0) * 8 + i) % 15], collar: (i % 3) + 1, name: ['Biserka', 'Rumenka', 'Garava', 'Pega'][i % 4], x: ((i % 4) - 1.5) * 1.9, z: 1 + Math.floor(i / 4) * 2, yaw: o.turn ?? 0.7 }));
    },
  },
  /** The whole barnyard in a row */
  species: {
    scene: 'modes', at: [0, 2], distance: 9, pitch: 22, y: 0.6,
    set(show, o) {
      row(show, 0, 1);
      const kinds = [['ewe', {}], ['ewe', { full: true }], ['ewe', { shorn: true }], ['lamb', {}], ['zvonko', {}], ['bato', {}]];
      show.match.animals = kinds.map(([kind, more], i) => newAnimal({ id: i, kind, mode: 'stare', collar: (i % 3) + 1, name: 'Biserka', x: (i - 2.5) * 1.6, z: 2, yaw: o.turn ?? 0.6, ...more }));
    },
  },
  pack: {
    scene: 'modes', at: [0, 2], distance: 11, pitch: 26, y: 0.7,
    set(show, o) {
      row(show, 0, 1);
      show.match.beasts = [...Array(6)].map((_, i) => newBeast({ id: i, kind: ['wolf', 'grey', 'bear', 'dog'][o.kind ?? (i > 3 ? 0 : i)], mode: BEAST_MODES[((o.page ?? 0) * 6 + i) % 14], hp: 8, x: (i - 2.5) * 2.3, z: 2, yaw: o.turn ?? 0.7 }));
    },
  },
};
