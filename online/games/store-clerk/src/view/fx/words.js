// Comic words: stickers that jump at people. At most three at once and gone after 0.7 s, so they never cover the game.
import { WORDS } from '../../data/strings.js';
import { INK, stickerText } from './stickers.js';

export const LIFE = 0.7, MOST = 3;
const LIME = '#b8ff2e', BERRY = '#ff4f9a', SKY = '#4fc3ff', SUN = '#ffc83d', ORANGE = '#ff8a3d', MINT = '#35e0b0', RED = '#ff4a4a';
/** key of WORDS: [colour, what is behind it, height in metres, weight: a heavier word may push a lighter one off] */
export const STYLE = {
  place: ['#8fe04a', '', 0.52, 1], wrong: ['#ff9cc6', '', 0.62, 3], swish: [SKY, '', 0.86, 4], dunk: [SUN, 'burst', 1.05, 6], catch: [MINT, '', 0.74, 4], shove: [ORANGE, '', 0.66, 3], slap: [BERRY, 'burst', 0.86, 3], down: [SUN, 'burst', 1, 5],
  yeet: [LIME, 'burst', 1.05, 6], spin: [LIME, 'burst', 1.1, 7], slip: [SKY, '', 0.92, 5], laugh: ['#ffd84a', '', 0.56, 2], break: [RED, 'burst', 0.86, 4], timber: [RED, 'burst', 1.2, 8], domino: [RED, 'burst', 1.25, 9], caught: [LIME, 'burst', 1.1, 8],
  heave: [ORANGE, '', 0.7, 3], out: [LIME, 'burst', 1, 6], tug: [ORANGE, '', 0.74, 4], mine: [LIME, 'burst', 0.9, 5], free: [MINT, '', 0.7, 4], yoink: [BERRY, '', 0.74, 4], clean: [SKY, '', 0.58, 2], beep: ['#ffffff', '', 0.46, 1], perfect: ['#8fe04a', '', 0.62, 3],
  boss: ['#c08cff', '', 0.86, 7], five: [SUN, 'burst', 0.98, 5], bump: [ORANGE, '', 0.6, 3], burst: ['#e8b47c', '', 0.76, 4], excuse: ['#ffffff', '', 0.64, 4], fight: [RED, 'burst', 1, 7], onit: [MINT, '', 0.48, 1], oops: ['#ffd84a', '', 0.66, 3], honk: ['#ffffff', '', 0.66, 4],
};
/** Every single word that can appear, with the name of its picture */
export function wordList() {
  const out = [];
  for (const key of Object.keys(STYLE)) {
    if (key === 'domino') for (let n = 2; n <= 6; n++) out.push({ id: 'w-domino-' + (n - 2), key, text: (WORDS.domino?.[0] ?? 'DOMINO x{n}').replace('{n}', String(n)) });
    else (WORDS[key] ?? []).forEach((text, i) => out.push({ id: 'w-' + key + '-' + i, key, text }));
  }
  return out;
}

/** The jagged star of comic books */
export function burstShape(g, w, h, fill, seed = 1) {
  const n = 15;
  const path = (grow) => {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = (i / n) * Math.PI, r = i % 2 ? 0.74 : 0.95 + 0.09 * Math.sin(i * 7.3 + seed * 3.1);
      g.lineTo(w / 2 + Math.cos(a) * ((w / 2 - 9) * r + grow), h / 2 + Math.sin(a) * ((h / 2 - 7) * r + grow));
    }
    g.closePath();
  };
  g.lineJoin = 'round';
  path(0), (g.strokeStyle = INK), (g.lineWidth = 9), g.stroke(), (g.fillStyle = fill), g.fill();
}
/** Pictures for createStickers */
export const wordCells = () => wordList().map(({ id, key, text }, i) => {
  const [color, back, size] = STYLE[key], burst = back === 'burst', h = burst ? (size > 1 ? 128 : 116) : size < 0.6 ? 60 : 76, letters = burst ? h * 0.47 : h * 0.66;
  return {
    id, h, w: Math.min(420, Math.ceil(text.length * letters * 0.62 + (burst ? h * 0.72 : h * 0.42))),
    draw(g, w, height) {
      if (burst) burstShape(g, w, height, '#fff6dc', i);
      stickerText(g, text, burst ? w * 0.9 : w, height, { color, size: letters, turn: burst ? -0.05 : 0 });
    },
  };
});

/** Size of a sticker over its life: jumps in too large, settles, shrinks away. @param {number} age seconds @returns {number} */
export function pop(age, life = LIFE) {
  if (age < 0.08) return 0.35 + (age / 0.08) * 0.97;
  if (age < 0.2) return 1.32 - 0.32 * ((age - 0.08) / 0.12);
  const left = life - age;
  return left < 0.13 ? Math.max(0, left / 0.13) : 1 + Math.sin(age * 30) * 0.02;
}

/** @param {{random?:() => number}} [o] */
export function createWords({ random = Math.random } = {}) {
  const live = [], spare = Array.from({ length: MOST }, () => ({}));
  return {
    live,
    /**
     * @param {string} key of WORDS @param {number} x @param {number} y @param {number} z
     * @param {{n?:number, size?:number, row?:{x:number,y:number,z:number}, up?:number, weight?:number}} [o] n: DOMINO x n. row: a clerk or npc it stays with. up: height above the feet of that person
     * @returns {boolean} whether there was room for it
     */
    say(key, x, y, z, { n = 2, size = 1, row = null, up = 1.75, weight } = {}) {
      const s = STYLE[key], texts = WORDS[key];
      if (!s || !texts) return false;
      const rank = weight ?? s[3];
      for (const w of live) if (w.key === key && w.age < 0.3 && Math.hypot(w.x - x, w.z - z) < 1.6) return false;
      if (live.length >= MOST) {
        let worst = 0;
        for (let i = 1; i < live.length; i++) if (live[i].weight - live[i].age * 4 < live[worst].weight - live[worst].age * 4) worst = i;
        if (live[worst].weight - live[worst].age * 4 > rank) return false;
        spare.push(live.splice(worst, 1)[0]);
      }
      const w = spare.pop() ?? {}, pick = key === 'domino' ? Math.max(0, Math.min(4, n - 2)) : Math.floor(random() * texts.length) % texts.length;
      let lift = 0;
      for (const o of live) if (Math.abs(o.x - x) + Math.abs(o.z - z) < 1.9 && Math.abs(o.y + o.lift - y - lift) < 0.7) lift = o.y + o.lift - y + 0.72;
      Object.assign(w, { key, id: 'w-' + key + '-' + pick, x, y, z, lift, row, up, age: 0, size: s[2] * size, weight: rank, turn: (random() - 0.5) * 0.26 });
      live.push(w);
      return true;
    },
    /** @param {number} dt @param {{put:Function}} stickers */
    update(dt, stickers) {
      for (let i = live.length - 1; i >= 0; i--) {
        const w = live[i];
        w.age += dt;
        if (w.age >= LIFE) {
          spare.push(live.splice(i, 1)[0]);
          continue;
        }
        if (w.row) {
          // stays with somebody who runs on, a little behind like a balloon
          const k = Math.min(1, dt * 7);
          w.x += (w.row.x - w.x) * k, w.z += (w.row.z - w.z) * k, w.y += ((w.row.y || 0) + w.up - w.y) * k;
        }
      }
      for (const w of live) {
        const s = pop(w.age), rise = 0.42 * (1 - Math.exp(-w.age * 7));
        stickers.put(w.id, w.x, w.y + w.lift + rise, w.z, w.size * s, 1, w.turn + Math.sin(w.age * 42) * 0.1 * Math.exp(-w.age * 8), 1 + 0.12 * Math.exp(-w.age * 20), 1);
      }
    },
  };
}
