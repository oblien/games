import { mix, tri } from './tint.js';
import { shapes } from './shapes.js';
// Everything a diver can wear. All of it is drawn with code, in the same units as the diver:
// the ground is y 0 and the middle of the head is y -53. Hats, glasses and faces are drawn
// from the middle of the head, held things from the hand. `k` is the pen that actors.js makes.
const HEAD = 'M-25 0 C-25 -14 -15 -23 0 -23 C14 -23 25 -15 26 0 Q28 20 1 20 Q-26 20 -25 0 Z';
const DOME = 'M-25 -7 C-27 -22 -14 -28 0 -28 C14 -28 27 -22 26 -7 Q0 -19 -25 -7Z';
const red = '#e8263c',
  green = '#1f9d4d',
  gold = '#ffc93a',
  pink = '#ff5fb0',
  hot = '#ff2d95',
  brown = '#8a5431',
  black = '#2a3047',
  snow = '#f6faff';
const down = (k, col, y0 = -30, y1 = 0) => k.lin(0, y0, 0, y1, tri(col));

/* Hats and hair. `tall` is how far one rises above the head, so the name label can make room. */
const furband = (k, fill = snow) =>
  k.path('M-25 -11 Q0 -23 25 -11 Q29 -6 24 -3 Q0 -15 -24 -3 Q-29 -6 -25 -11Z', fill);
const hair = (col) => ({
  // The long part falls behind the head and shoulders.
  under: (k) => {
    k.path(
      'M-24 -10 C-36 4 -34 24 -27 36 Q-20 41 -14 35 Q0 40 14 35 Q21 41 28 36 C35 24 37 4 25 -10Z',
      down(k, col, -20, 40),
    );
    k.path('M-27 8 Q-28 22 -23 32 M28 8 Q29 22 24 32', null, mix(col, '#101a4a', 0.35));
  },
  draw: (k) => {
    if (!k.back)
      for (const s of [-1, 1]) {
        k.path(
          `M${s * 24} -8 C${s * 33} 4 ${s * 31} 20 ${s * 33} 33 Q${s * 26} 38 ${s * 20} 31 C${s * 23} 20 ${s * 23} 8 ${s * 21} -4Z`,
          down(k, col, -10, 36),
        );
        k.path(`M${s * 27} 4 Q${s * 28} 18 ${s * 27} 30`, null, mix(col, '#101a4a', 0.35));
      }
    if (k.back) {
      k.path(
        'M-26 4 C-28 -16 -15 -28 0 -28 C15 -28 29 -16 27 4 C31 18 28 30 24 36 Q0 42 -23 36 C-28 28 -31 18 -26 4Z',
        down(k, col, -28, 38),
      );
      k.path('M-12 -20 Q-16 6 -12 32 M0 -24 V34 M12 -20 Q16 6 12 32', null, mix(col, '#101a4a', 0.35));
      return;
    }
    k.path(
      'M-28 8 C-31 -16 -17 -29 1 -29 C18 -29 31 -17 29 8 Q24 2 23 -7 Q13 -8 7 -17 Q-4 -5 -21 -7 Q-23 2 -28 8Z',
      down(k, col, -28, 8),
    );
    k.path('M-19 -16 Q-10 -25 2 -25', null, mix(col, '#ffffff', 0.6));
  },
});
const spiderMask = (base, line) => ({
  mask: 'full',
  draw: (k) => {
    k.path(HEAD, k.rad(-8, -10, 38, [mix(base, '#ffffff', 0.35), base, mix(base, '#101a4a', 0.4)]));
    k.c.save();
    k.c.clip(new Path2D(HEAD));
    k.c.lineWidth = 1;
    const x = k.back ? 0 : 4;
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6 + 0.2;
      k.path('M' + x + ' 2 L' + (x + Math.cos(a) * 40) + ' ' + (2 + Math.sin(a) * 40), null, line);
    }
    for (const r of [7, 14, 21, 29]) {
      let d = '';
      for (let n = 0; n <= 12; n++) {
        const a = (n * Math.PI) / 6 + 0.2,
          b = a - Math.PI / 12;
        const p = (q, f) => (x + Math.cos(q) * r * f).toFixed(1) + ' ' + (2 + Math.sin(q) * r * f).toFixed(1);
        d += n ? 'Q' + p(b, 0.82) + ' ' + p(a, 1) : 'M' + p(a, 1);
      }
      k.path(d, null, line);
    }
    k.c.restore();
    if (k.back || k.fallen) return;
    for (const d of ['M-19 -6 Q-5 -5 0 9 Q-15 12 -19 -6Z', 'M27 -6 Q13 -5 8 9 Q23 12 27 -6Z'])
      k.path(d, '#ffffff', '#10142c');
  },
});
const ears = (outer, inner, d, e) => ({
  draw: (k) => {
    for (const side of [-1, 1]) {
      k.c.save();
      k.c.scale(side, 1);
      k.path(d, down(k, outer, -50, -12));
      if (!k.back) k.path(e, inner, null);
      k.c.restore();
    }
  },
});
export const hats = {
  santa: {
    name: 'Santa hat',
    tall: 17,
    draw: (k) => {
      k.path(
        'M-22 -10 C-20 -32 -6 -42 11 -39 C24 -37 32 -27 32 -14 C27 -23 22 -27 17 -26 L22 -10 Q0 -20 -22 -10Z',
        down(k, red, -42, -8),
      );
      k.path('M-8 -30 Q2 -36 12 -33', null, '#ff8a94');
      k.oval(32, -12, 5.2, 5.2, snow);
      furband(k);
    },
  },
  elf: {
    name: 'Elf hat',
    tall: 24,
    draw: (k) => {
      k.path(
        'M-22 -10 C-18 -30 -12 -40 2 -48 C10 -52 20 -48 22 -42 C14 -42 14 -36 17 -28 L22 -10 Q0 -20 -22 -10Z',
        down(k, green, -48, -8),
      );
      k.oval(23, -41, 3.8, 3.8, gold);
      k.path(
        'M-25 -9 L-19 -17 L-13 -9 L-6 -18 L0 -11 L7 -18 L13 -9 L20 -17 L26 -9 Q24 -2 20 -5 Q0 -14 -20 -5 Q-24 -2 -25 -9Z',
        red,
      );
    },
  },
  antlers: {
    name: 'Reindeer',
    tall: 23,
    draw: (k) => {
      for (const s of [-1, 1]) {
        const d = `M${s * 10} -20 Q${s * 14} -32 ${s * 13} -44 M${s * 12.5} -32 Q${s * 22} -34 ${s * 24} -43 M${s * 13} -38 Q${s * 6} -40 ${s * 5} -46`;
        k.c.lineWidth = 7;
        k.path(d, null);
        k.c.lineWidth = 3.4;
        k.path(d, null, '#b9793f');
        k.c.lineWidth = 2.25;
        k.path(`M${s * 17} -16 Q${s * 32} -28 ${s * 34} -14 Q${s * 27} -8 ${s * 20} -9Z`, brown);
      }
      k.oval(-3, -23, 4, 4, red);
      k.path('M-1 -23 Q8 -29 9 -22 Q6 -17 -1 -22Z M-4 -23 Q-12 -29 -14 -22 Q-11 -17 -4 -22Z', green);
    },
  },
  tree: {
    name: 'Tree hat',
    tall: 30,
    draw: (k) => {
      k.path(
        'M0 -48 L11 -35 L7 -35 L17 -23 L13 -23 L26 -9 Q0 -19 -26 -9 L-13 -23 L-17 -23 L-7 -35 L-11 -35Z',
        down(k, green, -48, -8),
      );
      k.path('M-9 -31 Q2 -26 11 -33 M-17 -17 Q2 -13 20 -20', null, gold);
      for (const [x, y, f] of [
        [-4, -37, red],
        [5, -29, '#4fb4ff'],
        [-9, -23, '#ff7ad1'],
        [12, -17, red],
        [-2, -19, gold],
      ])
        k.oval(x, y, 2.3, 2.3, f, null);
      k.star(0, -49, 6.5, '#ffe14d');
    },
  },
  crown: {
    name: 'Crown',
    tall: 16,
    draw: (k) => {
      k.path(
        'M-20 -11 L-23 -34 L-11 -24 L0 -40 L11 -24 L23 -34 L20 -11 Q0 -20 -20 -11Z',
        down(k, gold, -40, -8),
      );
      for (const [x, y, f] of [
        [-23, -35, red],
        [0, -40, '#3aa0ff'],
        [23, -35, red],
      ])
        k.oval(x, y, 3, 3, f);
      for (const [x, f] of [
        [-11, '#38d39f'],
        [0, red],
        [11, '#38d39f'],
      ])
        k.oval(x, -19.5, 2.3, 2.6, f, null);
    },
  },
  tiara: {
    name: 'Tiara',
    tall: 11,
    draw: (k) => {
      k.path(
        'M-20 -13 Q-14 -20 -11 -28 Q-6 -24 -4 -28 L0 -36 L4 -28 Q6 -24 11 -28 Q14 -20 20 -13 Q0 -22 -20 -13Z',
        down(k, '#ffe9f6', -36, -10),
      );
      k.heart(0, -26.5, 3.6, hot, null);
      for (const x of [-10, 10]) k.oval(x, -22, 1.9, 1.9, '#7ad8ff', null);
    },
  },
  bow: {
    name: 'Big bow',
    tall: 14,
    draw: (k) => {
      k.path(
        'M0 -25 Q-12 -41 -24 -34 Q-27 -21 -20 -15 Q-9 -16 0 -25Z M0 -25 Q12 -41 24 -34 Q27 -21 20 -15 Q9 -16 0 -25Z',
        down(k, pink, -40, -14),
      );
      k.path('M-6 -26 L-17 -29 M6 -26 L17 -29', null, '#b01b6c');
      k.oval(0, -25, 4.6, 5, hot);
    },
  },
  flowers: {
    name: 'Flower crown',
    tall: 7,
    draw: (k) => {
      k.path('M-24 -9 Q0 -23 24 -9', null, '#2f8f48');
      for (const [x, y, f] of [
        [-22, -10, '#ff77b7'],
        [-12, -17, '#fff3a8'],
        [0, -20, '#b088ff'],
        [12, -17, '#ff8f6b'],
        [23, -10, '#8fd8ff'],
      ]) {
        k.c.lineWidth = 1.2;
        for (let n = 0; n < 5; n++)
          k.oval(x + Math.cos(n * 1.257) * 3.6, y + Math.sin(n * 1.257) * 3.6, 2.9, 2.9, f);
        k.oval(x, y, 2, 2, gold, null);
      }
    },
  },
  blonde: { name: 'Blonde hair', tall: 6, ...hair('#ffd75e') },
  pinkhair: { name: 'Pink hair', tall: 6, ...hair('#ff79c6') },
  redhair: { name: 'Red hair', tall: 6, ...hair('#e0452b') },
  brunette: { name: 'Brown hair', tall: 6, ...hair('#7a4a2c') },
  pigtails: {
    name: 'Pigtails',
    tall: 6,
    under: (k) => {
      for (const s of [-1, 1])
        k.path(
          `M${s * 20} -12 C${s * 42} -22 ${s * 44} 12 ${s * 33} 26 C${s * 32} 12 ${s * 24} 4 ${s * 20} -12Z`,
          down(k, '#ffb13d', -20, 26),
        );
    },
    draw: (k) => {
      hair('#ffb13d').draw({ ...k, back: false });
      if (k.back)
        k.path('M-26 4 C-26 -10 -20 -20 0 -20 C20 -20 26 -10 27 4 Q14 14 0 13 Q-14 14 -26 4Z', '#f39a26');
      for (const s of [-1, 1])
        k.path(`M${s * 25} -13 l${s * 9} -7 l1 11z M${s * 25} -13 l${s * -8} -8 l-1 10z`, hot);
    },
  },
  bun: {
    name: 'Ballet bun',
    tall: 13,
    draw: (k) => {
      k.oval(0, -30, 10, 8.5, down(k, '#6b3f25', -40, -20));
      k.path(
        'M-26 0 C-28 -18 -15 -27 0 -27 C15 -27 29 -18 27 0 Q23 -5 22 -10 Q10 -17 1 -17 Q-10 -17 -21 -10 Q-23 -4 -26 0Z',
        down(k, '#6b3f25', -27, 0),
      );
      k.path('M-10 -25 Q0 -21 10 -25', null, pink);
    },
  },
  bunny: {
    name: 'Bunny ears',
    tall: 32,
    ...ears(
      '#fdf6ff',
      '#ff9fc6',
      'M4 -21 C0 -40 4 -55 10 -55 C18 -55 18 -36 15 -18Z',
      'M8 -23 C6 -38 8 -49 10.500 -49 C14 -49 13.500 -36 12 -22Z',
    ),
  },
  cat: {
    name: 'Cat ears',
    tall: 14,
    ...ears('#3b3350', '#ff9fc6', 'M5 -21 L20 -40 L25 -10 Q16 -19 5 -21Z', 'M11 -21 L18.500 -32 L21 -15Z'),
  },
  unicorn: {
    name: 'Unicorn',
    tall: 26,
    draw: (k) => {
      ears(snow, '#ffb3dc', 'M9 -20 L20 -33 L24 -11Z', 'M13 -20 L19 -28 L21 -14Z').draw(k);
      ['#ff7ab8', '#ffc84a', '#6fe08d', '#66b8ff', '#a98bff'].forEach((f, n) =>
        k.oval(-14 - n * 3.5, -20 + n * 5.4, 6, 5, f, null),
      );
      k.path('M-5 -21 L3 -50 L9 -21 Q2 -25 -5 -21Z', k.lin(-5, 0, 9, 0, ['#fff2b8', gold, '#e88cff']));
      k.path('M-3 -28 L7 -32 M-1 -35 L6 -39', null, '#c9881c');
    },
  },
  bat: {
    name: 'Bat mask',
    tall: 21,
    mask: 'eyes',
    draw: (k) => {
      const lower = k.back
        ? 'L22 16 Q0 24 -20 16 L-26 3Z'
        : 'L22 13 Q14 10 9.500 11 Q7 4 4 4 Q1 4 -1.500 11 Q-8 10 -19 14 L-26 3Z';
      k.path(
        'M-26 3 C-28 -8 -25 -15 -21 -19 L-20 -44 L-9 -26 Q1 -29 11 -26 L22 -44 L23 -18 C27 -13 28 -6 27 3 ' +
          lower,
        down(k, '#363c56', -40, 14),
      );
      k.path('M-17 -20 L-17 -32 M19 -20 L19 -32', null, '#6e77a0');
      if (k.back || k.fallen) return;
      for (const d of ['M-15 -2 Q-6 -1 -2 5 Q-11 7 -15 -2Z', 'M23 -2 Q14 -1 10 5 Q19 7 23 -2Z'])
        k.path(d, '#ffffff', null);
    },
  },
  spider: { name: 'Spider mask', tall: 0, ...spiderMask('#e0202f', '#5d0a1c') },
  spiderpink: { name: 'Pink spider mask', tall: 0, ...spiderMask('#ff6cb8', '#fff') },
  ninja: {
    name: 'Ninja mask',
    tall: 4,
    draw: (k) => {
      const band = '#1d2136';
      k.path(
        k.back ? HEAD : HEAD + 'M-17 -7 Q4 -11 25 -7 Q28 1 24 9 Q4 12 -16 9 Q-20 1 -17 -7Z',
        down(k, '#39405c', -24, 20),
        'transparent',
        'evenodd',
      );
      k.path(HEAD, null);
      if (!k.back) k.path('M-17 -7 Q4 -11 25 -7 Q28 1 24 9 Q4 12 -16 9 Q-20 1 -17 -7Z', null, band);
      k.path('M-25 -8 Q0 -20 26 -8 L26 -13 Q0 -26 -24 -14Z', red);
      k.path('M-23 -11 Q-38 -14 -42 -4 Q-34 -6 -30 -4 Q-38 0 -38 7 Q-28 -4 -23 -7Z', red);
    },
  },
  robot: {
    name: 'Robot helmet',
    tall: 5,
    mask: 'full',
    draw: (k) => {
      k.path(
        'M-27 2 C-28 -18 -16 -27 0 -27 C16 -27 29 -18 28 2 Q30 21 1 22 Q-28 21 -27 2Z',
        down(k, '#d8202c', -27, 24),
      );
      if (k.back) return k.path('M-12 -18 V14 M12 -18 V14', null, '#8c1020');
      k.path(
        'M-20 -6 L-15 -15 Q4 -20 22 -15 L27 -6 L24 9 L16 18 Q4 20 -9 18 L-18 9Z',
        down(k, gold, -18, 20),
      );
      if (!k.fallen)
        for (const d of ['M-14 -1 L0 2 L-1 6 L-12 5Z', 'M22 -1 L8 2 L9 6 L20 5Z'])
          k.path(d, '#c9fbff', '#0c6f9c');
      k.path('M-3 13 H11', null, '#a56a10');
    },
  },
  astronaut: {
    name: 'Space helmet',
    tall: 9,
    draw: (k) => {
      k.oval(0, -2, 31, 30, k.back ? down(k, '#e8eef7', -32, 28) : '#bfeaff30');
      if (k.back) return k.path('M-12 -10 H12 M-12 -3 H12', null, '#8fa3bf');
      k.c.lineWidth = 3;
      k.oval(0, -2, 31, 30, null, '#eef4fb');
      k.c.lineWidth = 2.25;
      k.path('M-22 -14 Q-16 -26 -4 -28', null, '#ffffffd0');
      k.oval(-31, 0, 4, 7, '#ff8a2b');
      k.oval(31, 0, 4, 7, '#ff8a2b');
    },
  },
  tophat: {
    name: 'Top hat',
    tall: 22,
    draw: (k) => {
      k.path('M-15 -15 L-17 -44 Q0 -49 17 -44 L15 -15Z', down(k, black, -46, -12));
      k.path('M-15.500 -23 Q0 -19 15.500 -23 L15 -16 Q0 -12 -15 -16Z', red);
      k.path('M-28 -11 Q0 -25 28 -11 Q30 -6 24 -7 Q0 -17 -24 -7 Q-30 -6 -28 -11Z', down(k, black, -20, -4));
      k.path('M-10 -40 V-27', null, '#717ba0');
    },
  },
  cowboy: {
    name: 'Cowboy hat',
    tall: 18,
    draw: (k) => {
      k.path('M-17 -14 Q-17 -38 -8 -40 Q0 -36 8 -40 Q17 -38 17 -14Z', down(k, '#b5733a', -40, -8));
      k.path('M-17 -20 Q0 -15 17 -20 L17 -14 Q0 -9 -17 -14Z', '#5a3018');
      k.path(
        'M-39 -22 Q-30 -9 -14 -13 Q0 -17 14 -13 Q30 -9 39 -22 Q37 -3 20 -4 Q0 -11 -20 -4 Q-37 -3 -39 -22Z',
        down(k, '#c98548', -20, 0),
      );
      k.star(0, -16, 3.6, gold, null);
    },
  },
  pinkcowboy: {
    name: 'Pink cowgirl',
    tall: 18,
    draw: (k) => {
      k.path('M-17 -14 Q-17 -38 -8 -40 Q0 -36 8 -40 Q17 -38 17 -14Z', down(k, '#ff8ccb', -40, -8));
      k.path('M-17 -20 Q0 -15 17 -20 L17 -14 Q0 -9 -17 -14Z', '#fff');
      k.path(
        'M-39 -22 Q-30 -9 -14 -13 Q0 -17 14 -13 Q30 -9 39 -22 Q37 -3 20 -4 Q0 -11 -20 -4 Q-37 -3 -39 -22Z',
        down(k, pink, -20, 0),
      );
      k.heart(0, -16.5, 3.2, hot, null);
    },
  },
  pirate: {
    name: 'Pirate hat',
    tall: 17,
    draw: (k) => {
      k.path(
        'M-34 -13 Q-26 -20 -21 -31 Q0 -48 21 -31 Q26 -20 34 -13 Q24 -5 18 -8 Q0 -17 -18 -8 Q-24 -5 -34 -13Z',
        down(k, black, -42, -4),
      );
      k.path('M-30 -13 Q-22 -20 -18 -29 Q0 -43 18 -29 Q22 -20 30 -13', null, gold);
      if (k.back) return;
      k.oval(0, -27, 5.4, 5, '#fff', null);
      k.path('M-3 -23 H3 V-20 H-3Z', '#fff', null);
      k.path('M-9 -19 L9 -16 M9 -19 L-9 -16', null, '#fff');
      for (const x of [-2, 2]) k.oval(x, -27, 1.4, 1.6, black, null);
    },
  },
  wizard: {
    name: 'Wizard hat',
    tall: 32,
    draw: (k) => {
      k.path(
        'M-19 -13 Q-9 -28 -5 -46 Q3 -58 18 -52 Q8 -46 11 -36 Q14 -24 20 -13 Q0 -21 -19 -13Z',
        down(k, '#3f4fd0', -54, -8),
      );
      k.path('M-32 -9 Q0 -26 32 -9 Q32 -3 24 -5 Q0 -16 -24 -5 Q-32 -3 -32 -9Z', down(k, '#3341ad', -20, -2));
      k.star(1, -31, 4.6, '#ffe14d', null);
      k.star(-7, -21, 2.8, '#ffe14d', null);
      k.star(10, -22, 2.6, '#ffe14d', null);
    },
  },
  witch: {
    name: 'Witch hat',
    tall: 32,
    draw: (k) => {
      k.path(
        'M-18 -13 Q-10 -28 -3 -50 Q-1 -55 14 -46 Q7 -42 11 -32 L19 -13 Q0 -21 -18 -13Z',
        down(k, '#46307e', -54, -8),
      );
      k.path('M-16 -20 Q0 -15 16.500 -21 L19 -13 Q0 -10 -18 -13Z', '#ff8a2b');
      k.path('M-4 -19 H5 V-12 H-4Z', null, '#ffe14d');
      k.path('M-34 -8 Q0 -25 34 -8 Q34 -2 25 -4 Q0 -14 -25 -4 Q-34 -2 -34 -8Z', down(k, '#36245f', -20, -2));
    },
  },
  chef: {
    name: 'Chef hat',
    tall: 21,
    draw: (k) => {
      k.path(
        'M-17 -14 L-19 -26 C-32 -30 -26 -46 -13 -43 C-8 -51 8 -51 13 -43 C26 -46 32 -30 19 -26 L17 -14 Q0 -20 -17 -14Z',
        k.lin(0, -48, 0, -12, ['#ffffff', '#f4f7fd', '#c6d1e4']),
      );
      k.path('M-8 -28 V-21 M0 -30 V-22 M8 -28 V-21', null, '#b4c0d6');
      k.path('M-19 -17 Q0 -25 19 -17 L19 -9 Q0 -17 -19 -9Z', '#fff');
    },
  },
  viking: {
    name: 'Viking helmet',
    tall: 18,
    draw: (k) => {
      for (const s of [-1, 1])
        k.path(
          `M${s * 20} -17 Q${s * 36} -18 ${s * 35} -41 Q${s * 27} -28 ${s * 15} -25Z`,
          k.lin(0, -40, 0, -16, ['#fffaf0', '#f0dcb0', '#c69a5a']),
        );
      k.path(DOME, down(k, '#9aa9bf', -28, -5));
      k.path('M-25 -7 Q0 -19 26 -7 L26 -12 Q0 -25 -25 -12Z', gold);
      k.path('M-3 -28 H4 V-15 H-3Z', gold);
    },
  },
  cap: {
    name: 'Cap',
    tall: 6,
    draw: (k) => {
      k.path(DOME, down(k, '#2f7df0', -28, -5));
      if (!k.back) k.path('M2 -14 Q20 -19 36 -9 Q38 -4 32 -4 Q18 -11 3 -9Z', down(k, '#1b56bd', -18, -4));
      k.oval(0, -28, 2.6, 1.8, '#fff');
      if (!k.back) k.star(-3, -20, 4, '#fff', null);
    },
  },
  beanie: {
    name: 'Beanie',
    tall: 13,
    draw: (k) => {
      k.path(DOME, down(k, '#ff7a3c', -28, -5));
      k.path('M-13 -25 V-17 M0 -27 V-19 M13 -25 V-17', null, '#b9471a');
      furband(k, '#ffd9a0');
      k.oval(0, -31, 6, 5.6, snow);
    },
  },
  snowbeanie: {
    name: 'Snowflake beanie',
    tall: 13,
    draw: (k) => {
      k.path(DOME, down(k, '#ff8fc4', -28, -5));
      for (const x of [-12, 1, 14])
        k.path(`M${x} -25 v7 M${x - 3} -23.500 l6 4 M${x + 3} -23.500 l-6 4`, null, '#fff');
      furband(k);
      k.oval(0, -31, 6, 5.6, snow);
    },
  },
  party: {
    name: 'Party hat',
    tall: 28,
    draw: (k) => {
      k.path(
        'M-13 -17 L1 -48 L15 -17 Q1 -23 -13 -17Z',
        k.lin(-13, 0, 15, 0, ['#ff5fa8', '#ffb13d', '#46c7ff']),
      );
      for (const [x, y] of [
        [-4, -23],
        [6, -25],
        [1, -33],
        [-1, -40],
      ])
        k.oval(x, y, 1.9, 1.9, '#fff', null);
      k.oval(1, -48, 4.4, 4.4, '#ffe14d');
    },
  },
  headphones: {
    name: 'Headphones',
    tall: 7,
    draw: (k) => {
      k.c.lineWidth = 7;
      k.path('M-27 0 C-28 -36 29 -36 28 0', null);
      k.c.lineWidth = 3.2;
      k.path('M-27 0 C-28 -36 29 -36 28 0', null, '#ff5fb0');
      k.c.lineWidth = 2.25;
      for (const x of [-27, 28]) {
        k.oval(x, 2, 6.5, 9.5, down(k, '#3a4468', -8, 12));
        k.oval(x, 2, 3, 5, '#6af2d8', null);
      }
    },
  },
  straw: {
    name: 'Beach hat',
    tall: 11,
    draw: (k) => {
      k.path('M-18 -13 Q-19 -34 0 -34 Q19 -34 18 -13Z', down(k, '#f3cf7a', -34, -8));
      k.path('M-18.500 -19 Q0 -14 18.500 -19 L18 -12 Q0 -8 -18 -12Z', '#ff6b6b');
      k.path('M-38 -9 Q0 -27 38 -9 Q38 -2 28 -4 Q0 -15 -28 -4 Q-38 -2 -38 -9Z', down(k, '#ffe09a', -20, 0));
    },
  },
  halo: {
    name: 'Angel halo',
    tall: 18,
    draw: (k) => {
      k.c.lineWidth = 6.5;
      k.oval(0, -36, 17, 5, null, '#c98a12');
      k.c.lineWidth = 3.4;
      k.oval(0, -36, 17, 5, null, '#fff08a');
      k.c.lineWidth = 2.25;
    },
  },
  horns: {
    name: 'Devil horns',
    tall: 13,
    ...ears(
      '#e8263c',
      '#ff8a94',
      'M7 -20 Q10 -28 20 -39 Q26 -26 20 -13Z',
      'M12 -21 Q15 -27 19 -32 Q17 -26 15 -20Z',
    ),
  },
  mohawk: {
    name: 'Mohawk',
    tall: 20,
    draw: (k) => {
      k.path(
        'M-16 -17 L-22 -32 L-11 -29 L-10 -43 L0 -33 L7 -45 L12 -31 L22 -36 L17 -16 Q0 -25 -16 -17Z',
        k.lin(-20, 0, 20, 0, ['#8dff6a', '#1fd1a5', '#1f8fff']),
      );
    },
  },
  grad: {
    name: 'Graduate',
    tall: 13,
    draw: (k) => {
      k.path('M-19 -10 L-19 -23 H20 L20 -10 Q0 -20 -19 -10Z', down(k, black, -26, -8));
      k.path('M-34 -26 L0 -37 L34 -26 L0 -15Z', down(k, '#3a4468', -36, -14));
      k.path('M0 -26 Q18 -24 26 -22 V-8', null, gold);
      k.oval(26, -6, 2.6, 4, gold);
    },
  },
  shark: {
    name: 'Shark hat',
    tall: 20,
    draw: (k) => {
      k.path('M-6 -25 Q-6 -40 8 -43 Q7 -34 14 -24Z', down(k, '#6d8fb3', -42, -20));
      k.path(
        'M-28 6 C-31 -18 -16 -29 0 -29 C17 -29 32 -18 30 6 Q24 0 22 -8 Q0 -17 -21 -8 Q-23 0 -28 6Z',
        down(k, '#7ea3c9', -30, 6),
      );
      if (k.back) return;
      k.path(
        'M-21 -8 L-17 -2 L-13 -10.500 L-8 -4 L-4 -12.500 L1 -5 L5 -12.500 L10 -4 L14 -10.500 L18 -2 L22 -8 Q0 -17 -21 -8Z',
        '#fff',
      );
      for (const x of [-15, 17]) k.oval(x, -18, 2.4, 2.8, '#10142c', null);
    },
  },
  octopus: {
    name: 'Octopus hat',
    tall: 18,
    draw: (k) => {
      for (const [x, y] of [
        [-26, 5],
        [-17, -2],
        [17, -2],
        [27, 5],
      ])
        k.path(
          `M${x} -14 Q${x * 1.5} -6 ${x * 1.1} ${y} Q${x * 0.95} ${y + 4} ${x * 0.9} ${y - 2} Q${x * 1.05} -6 ${x * 0.7} -13Z`,
          '#c05bea',
        );
      k.path(
        'M-22 -11 C-27 -32 -14 -42 0 -42 C14 -42 28 -32 23 -11 Q0 -20 -22 -11Z',
        down(k, '#d678ff', -42, -8),
      );
      if (k.back) return;
      for (const x of [-6, 9]) {
        k.oval(x, -26, 4, 4.8, '#fff', null);
        k.oval(x + 1, -25.5, 2, 2.8, '#10142c', null);
      }
      k.path('M-1 -19 Q1.500 -17 4 -19', null);
    },
  },
  pumpkin: {
    name: 'Pumpkin',
    tall: 12,
    draw: (k) => {
      k.path('M-1 -30 Q-2 -38 5 -40 L8 -37 Q4 -35 5 -29Z', green);
      k.path(
        'M-28 -7 C-33 -28 -14 -34 0 -31 C14 -34 33 -28 28 -7 Q14 -17 0 -17 Q-14 -17 -28 -7Z',
        down(k, '#ff8a2b', -33, -4),
      );
      k.path('M-11 -29 Q-15 -22 -12 -15 M0 -30 V-18 M11 -29 Q15 -22 12 -15', null, '#c4520f');
    },
  },
  butterfly: {
    name: 'Antennae',
    tall: 20,
    draw: (k) => {
      k.path('M-24 -9 Q0 -23 24 -9', null, '#46307e');
      for (const s of [-1, 1]) {
        k.path(`M${s * 7} -20 Q${s * 9} -36 ${s * 18} -40`, null, '#46307e');
        k.oval(s * 19, -40, 4.2, 4.2, pink);
      }
    },
  },
  ghutra: {
    name: 'Ghutra',
    tall: 6,
    under: (k) =>
      k.path(
        'M-25 -8 C-35 6 -34 24 -30 36 Q0 44 31 36 C35 24 37 6 26 -8Z',
        k.lin(0, -10, 0, 40, ['#ffffff', '#f2f5fb', '#c9d2e4']),
      ),
    draw: (k) => {
      k.path(
        k.back
          ? 'M-27 2 C-28 -18 -15 -28 0 -28 C15 -28 29 -18 28 2 C33 18 32 30 29 36 Q0 43 -28 36 C-31 28 -33 16 -27 2Z'
          : 'M-29 14 C-33 -16 -17 -28 1 -28 C18 -28 34 -16 31 14 Q24 6 23 -8 Q0 -18 -21 -8 Q-22 6 -29 14Z',
        k.lin(0, -28, 0, 36, ['#ffffff', '#f4f7fc', '#cfd8e8']),
      );
      k.c.lineWidth = 3;
      k.path('M-25 -13 Q0 -27 26 -13 M-24 -17.500 Q0 -31 25 -17.500', null, '#171b2c');
      k.c.lineWidth = 2.25;
    },
  },
  hijab: {
    name: 'Hijab',
    tall: 6,
    under: (k) =>
      k.path('M-24 0 C-31 12 -26 26 -20 31 Q0 38 22 31 C28 26 33 12 26 0Z', down(k, '#e58bb8', 0, 36)),
    draw: (k) => {
      const wrap = 'M-28 2 C-29 -18 -15 -28 0 -28 C15 -28 30 -18 29 2 Q31 24 1 25 Q-29 24 -28 2Z';
      k.path(
        k.back ? wrap : wrap + 'M-18 0 Q-18 16 4 16 Q26 16 25 0 Q24 -14 4 -15 Q-17 -14 -18 0Z',
        down(k, '#f2a3c9', -28, 26),
        'transparent',
        'evenodd',
      );
      k.path(wrap, null);
      if (k.back) return;
      k.path('M-18 0 Q-18 16 4 16 Q26 16 25 0 Q24 -14 4 -15 Q-17 -14 -18 0Z', null, '#a84f7d');
      k.path('M-22 14 Q-4 26 20 17', null, '#c56a99');
    },
  },
};

/* Glasses. The eyes are at x -7 and 15. */
const both = (draw) => [-7, 15].forEach(draw);
const frames = (k, col) => k.path('M0 0 Q4 -3 8 0 M-14 -1 L-24 -4 M22 -1 L26 -3', null, col);
const lens = (fill, line, d) => (k) => {
  frames(k, line);
  both((x) => {
    k.c.save();
    k.c.translate(x, 1);
    k.path(d, fill, line);
    k.path('M-4 -3 L-1 -5', null, '#ffffffb0');
    k.c.restore();
  });
};
const ROUND = 'M-8 0 A8 8 0 1 0 8 0 A8 8 0 1 0 -8 0Z';
export const glasses = {
  sun: { name: 'Sunglasses', draw: lens('#141a30', '#05070f', 'M-9 -6 H9 Q10 6 3 8 Q-7 9 -9 -6Z') },
  round: { name: 'Round glasses', draw: lens('#d9f4ff40', '#3a2418', ROUND) },
  aviator: {
    name: 'Gold aviators',
    draw: lens('#8a5a1dc8', '#e0a62a', 'M-9 -6 Q0 -8 9 -6 Q10 8 2 9 Q-8 9 -9 -6Z'),
  },
  heart: {
    name: 'Heart glasses',
    draw: lens('#ff4f9fd8', '#b3125f', 'M0 9 C-14 0 -10 -9 -4 -8 Q-1 -8 0 -4 Q1 -8 4 -8 C10 -9 14 0 0 9Z'),
  },
  star: {
    name: 'Star glasses',
    draw: lens(
      '#ffd23fe0',
      '#b0620c',
      'M0 -11 L3 -4 L11 -3.500 L5 2 L7 10 L0 5.500 L-7 10 L-5 2 L-11 -3.500 L-3 -4Z',
    ),
  },
  cateye: {
    name: 'Cat-eye glasses',
    draw: lens('#ffe1f340', '#e0238b', 'M-10 -8 Q0 -6 9 -5 Q9 7 1 8 Q-8 8 -10 -8Z'),
  },
  threed: {
    name: '3D glasses',
    draw: (k) => {
      k.path('M-18 -8 H26 V8 H9 L6 3 H2 L-1 8 H-18Z', '#fff');
      k.path('M-15 -5 H-1 V5 H-15Z', '#ff3b4fc0', null);
      k.path('M9 -5 H23 V5 H9Z', '#28a8ffc0', null);
    },
  },
  goggles: {
    name: 'Diving goggles',
    draw: (k) => {
      k.path('M-25 -5 L-17 -4 M25 -4 L26 -5', null);
      k.path(
        'M-18 -4 Q-18 -11 -10 -11 H18 Q26 -11 26 -4 Q26 10 15 10 Q8 10 4 4 Q0 10 -7 10 Q-18 10 -18 -4Z',
        '#8be9ff70',
        '#ffb020',
      );
      k.path(
        'M-18 -4 Q-18 -11 -10 -11 H18 Q26 -11 26 -4 Q26 10 15 10 Q8 10 4 4 Q0 10 -7 10 Q-18 10 -18 -4Z',
        null,
        '#c96a08',
      );
      k.path('M-13 -5 L-8 -8 M10 -5 L15 -8', null, '#fff');
    },
  },
  ski: {
    name: 'Ski goggles',
    draw: (k) => {
      k.path('M-26 -7 L26 -7 L26 2 L-25 2Z', '#fff');
      k.path(
        'M-18 -8 Q4 -13 26 -8 Q28 3 23 8 Q12 11 4 6 Q-4 11 -15 8 Q-20 3 -18 -8Z',
        k.lin(-18, -8, 26, 8, ['#ff5fa8', '#ffb13d', '#6d7dff']),
      );
      k.path('M-12 -5 L-5 2', null, '#ffffffc0');
    },
  },
  monocle: {
    name: 'Monocle',
    draw: (k) => {
      k.oval(15, 1, 8.5, 8.5, '#d9f4ff50', '#c98a12');
      k.path('M22 6 Q27 14 22 24', null, '#c98a12');
    },
  },
  patch: {
    name: 'Eye patch',
    draw: (k) => {
      k.path('M-25 -6 Q0 -13 26 -10', null, '#10142c');
      k.path('M6 -8 Q15 -12 24 -8 Q24 8 15 9 Q6 8 6 -8Z', '#1c2138');
    },
  },
  hero: {
    name: 'Hero mask',
    draw: (k) => {
      k.path(
        'M-25 -5 Q-14 -13 4 -8 Q18 -13 26 -5 Q28 8 16 10 Q8 10 4 5 Q0 10 -8 10 Q-22 10 -25 -5Z M-13 1 Q-7 6 -1 2 Q-6 -5 -13 1Z M21 1 Q15 6 9 2 Q14 -5 21 1Z',
        '#1c2138',
        undefined,
        'evenodd',
      );
    },
  },
  cyber: {
    name: 'Neon visor',
    draw: (k) => {
      k.path('M-25 -5 Q4 -12 26 -5 L25 5 Q4 10 -23 5Z', '#1b1446');
      k.path('M-20 -1 Q4 -6 22 -1', null, '#ff3df0');
      k.path('M-19 3 Q4 1 21 3', null, '#35f3ff');
    },
  },
  snowflake: {
    name: 'Christmas glasses',
    draw: (k) => {
      lens('#d9f4ff40', '#e8263c', ROUND)(k);
      for (const x of [-15, 23]) {
        k.path(`M${x} -8 q-7 -5 -8 2 q4 3 8 -2 q7 -5 8 2 q-4 3 -8 -2`, green, '#0e5a2a');
        k.oval(x, -8, 2.2, 2.2, red, null);
      }
    },
  },
};

/* Faces: beards, noses and make-up. */
const beard = (col) => (k) => {
  k.path(
    'M-24 3 Q-19 9 -10 8 Q-2 3 4 6 Q10 3 18 8 Q25 9 26 3 Q30 20 18 27 Q12 36 3 33 Q-8 36 -13 27 Q-26 20 -24 3Z',
    down(k, col, 0, 34),
  );
  k.path('M-1 11 Q4 15 9 11', '#813654');
  k.path('M4 8 Q-4 3 -10 9 Q-3 13 4 9 Q11 13 18 9 Q12 3 4 8Z', mix(col, '#ffffff', 0.35));
};
const lashes = (k, shade, lips) => {
  k.c.lineWidth = 1.9;
  if (shade)
    both((x) => k.path(`M${x - 5.5} -4 Q${x} -11 ${x + 5.5} -4 Q${x} -7.500 ${x - 5.5} -4Z`, shade, null));
  k.path('M-11 -4 L-15 -8 M-8.500 -6 L-10.500 -11 M19 -4 L23 -8 M16.500 -6 L18.500 -11', null, '#1a1030');
  k.path('M-1 8 Q1.500 5.500 4 7 Q6.500 5.500 9 8 Q4 14 -1 8Z', lips, '#8d1149');
  k.c.lineWidth = 2.25;
};
export const faces = {
  santabeard: { name: 'Santa beard', draw: beard('#f3f7fd') },
  beard: { name: 'Brown beard', draw: beard('#8a5431') },
  gingerbeard: { name: 'Ginger beard', draw: beard('#e0702b') },
  moustache: {
    name: 'Moustache',
    draw: (k) =>
      k.path(
        'M4 7 Q-6 1 -13 8 Q-16 7 -17 4 Q-19 14 -9 14 Q0 14 4 10 Q8 14 17 14 Q27 14 25 4 Q24 7 21 8 Q14 1 4 7Z',
        '#4a2c1a',
      ),
  },
  rednose: {
    name: 'Red nose',
    draw: (k) => (
      k.oval(4, 7, 5.4, 5, k.rad(2, 5, 8, ['#ffb0a8', red, '#a80f24'])),
      k.oval(2.4, 5, 1.4, 1.1, '#fff', null)
    ),
  },
  carrot: {
    name: 'Carrot nose',
    draw: (k) =>
      k.path('M1 3 Q16 4 27 11 Q14 14 2 11 Q-3 7 1 3Z', k.lin(0, 0, 26, 0, ['#ffb04a', '#ff7a1c'])),
  },
  clown: {
    name: 'Clown',
    draw: (k) => {
      both((x) =>
        k.path(`M${x} -14 L${x + 3} -6 H${x - 3}Z M${x} 14 L${x + 2.5} 8 H${x - 2.5}Z`, '#2f7df0', null),
      );
      k.path('M-9 10 Q4 23 17 10 Q4 14 -9 10Z', '#fff', red);
      k.oval(4, 7, 5, 4.6, red);
    },
  },
  lipstick: { name: 'Lashes and lipstick', draw: (k) => lashes(k, null, '#ff2d6f') },
  glam: {
    name: 'Glam make-up',
    draw: (k) => (
      lashes(k, '#b765ffc0', '#ff4fa8'),
      k.oval(-15, 9, 4.4, 2.8, '#ff5fa890', null),
      k.oval(22, 9, 3.8, 2.8, '#ff5fa890', null)
    ),
  },
  princess: {
    name: 'Pink sparkle',
    draw: (k) => (
      lashes(k, '#ff8fd0c0', '#ff5fa0'),
      k.star(-17, 8, 3.2, '#fff27a', null),
      k.star(-12, 12, 2.2, '#fff', null),
      k.star(23, 8, 2.8, '#fff27a', null)
    ),
  },
  hearts: {
    name: 'Heart cheeks',
    draw: (k) => (k.heart(-16, 9, 4.2, '#ff3d7f', null), k.heart(22, 9, 3.8, '#ff3d7f', null)),
  },
  freckles: {
    name: 'Freckles',
    draw: (k) =>
      [
        [-17, 7],
        [-13, 9],
        [-16, 11],
        [19, 7],
        [23, 9],
        [20, 11],
      ].forEach(([x, y]) => k.oval(x, y, 1.1, 1.1, '#a5522b', null)),
  },
  whiskers: {
    name: 'Cat whiskers',
    draw: (k) => {
      k.path('M1 5 H7 L4 8Z', '#ff7fae');
      k.c.lineWidth = 1.6;
      k.path('M-12 9 L-28 6 M-12 12 L-27 14 M18 9 L31 6 M18 12 L30 14', null);
      k.c.lineWidth = 2.25;
    },
  },
  tiger: {
    name: 'Tiger paint',
    draw: (k) =>
      k.path(
        'M-24 -3 L-15 0 L-24 3Z M-23 7 L-14 7 L-22 12Z M26 -3 L21 0 L26 3Z M27 7 L21 7 L26 12Z M-2 -22 L1 -13 L4 -22Z M7 -21 L8 -14 L13 -19Z M-12 -19 L-7 -14 L-7 -21Z',
        '#1c2138',
        null,
      ),
  },
  fangs: {
    name: 'Vampire fangs',
    draw: (k) => (
      k.path('M-3 6 Q4 13 11 6Z', '#7d1230'),
      k.path('M-1.500 7.500 L0 12 L2 8Z M6 8 L8 12 L9.500 7.500Z', '#fff', null)
    ),
  },
  starpaint: {
    name: 'Rock star paint',
    draw: (k) => {
      k.star(15, 1, 14, '#ff3dc8');
      k.oval(15, 1, 3.8, 6.6, '#0a1028', null);
      k.oval(14.2, -1.7, 1.55, 2, 'white', null);
    },
  },
};

/* Clothes. `body`, `legs`, `trim` and `boots` recolor the diver. The rest is drawn on top. */
const skirt = (k, fill, wide = 21, hem = -3, line) => {
  k.path(
    `M-13 -26 Q0 -22 13 -26 Q${wide - 2} -14 ${wide} ${hem - 2} Q${wide / 2} ${hem + 4} 0 ${hem + 1} Q${-wide / 2} ${hem + 4} ${-wide} ${hem - 2} Q${2 - wide} -14 -13 -26Z`,
    fill,
    line,
  );
};
const frill = (k, wide, y, col) => {
  for (let x = -wide + 3; x <= wide - 2; x += 5.6) k.oval(x, y + 2 - Math.abs(x) * 0.05, 3.6, 2.6, col);
};
const buttons = (k, col, from = -29, n = 3, x = 1) => {
  if (!k.back) for (let i = 0; i < n; i++) k.oval(x, from + i * 6, 1.8, 1.8, col, null);
};
const web = (k, line) => {
  k.c.lineWidth = 1;
  k.path(
    'M-14 -31 Q0 -26 15 -31 M-13 -25 Q0 -21 14 -25 M-7 -36 L-5 -24 M8 -36 L6 -24 M0 -36 V-23',
    null,
    line,
  );
  k.c.lineWidth = 2.25;
};
const spiderSuit = (base, side, line) => ({
  body: base,
  legs: side,
  boots: base,
  trim: base,
  sleeve: base,
  glove: base,
  plain: true,
  front: (k) => {
    web(k, line);
    k.path('M-14 -30 L-9 -28 L-10 -16 L-14 -15Z M15 -30 L10 -28 L10 -16 L13 -14Z', side, null);
    k.c.lineWidth = 1.3;
    k.path(
      'M1 -29 L-5 -33 M1 -29 L7 -33 M1 -27 L-6 -28 M1 -27 L8 -28 M1 -25 L-5 -21 M1 -25 L7 -21',
      null,
      '#12142a',
    );
    k.c.lineWidth = 2.25;
    k.oval(1, -27, 2, 3.4, '#12142a', null);
  },
});
export const clothes = {
  santa: {
    name: 'Santa suit',
    body: red,
    boots: black,
    trim: '#20263c',
    plain: true,
    cuff: '#fff',
    glove: '#fff',
    front: (k) => {
      if (!k.back) k.path('M-1.500 -34 H4 V-15 H-1.500Z', snow, null);
      k.path('M-14 -17 Q0 -12 14 -17 L14 -12 Q0 -7 -14 -12Z', snow);
      if (!k.back) k.path('M-4 -24 H7 V-17 H-4Z', null, gold);
    },
  },
  santadress: {
    name: 'Santa dress',
    body: red,
    legs: 'skin',
    boots: '#fff',
    trim: '#20263c',
    plain: true,
    cuff: '#fff',
    front: (k) => {
      skirt(k, down(k, red, -28, 0), 20, -7);
      frill(k, 20, -8, snow);
      k.path('M-13 -26 Q0 -22 13 -26 L13 -21 Q0 -17 -13 -21Z', '#20263c');
      if (!k.back) k.path('M-3 -25 H5 V-19 H-3Z', null, gold);
    },
  },
  elf: {
    name: 'Elf suit',
    body: green,
    legs: '#fff',
    boots: red,
    trim: '#7a3f1c',
    cuff: red,
    plain: true,
    legstripes: red,
    front: (k) => {
      k.path('M-15 -18 L-9 -9 L-5 -15 L0 -8 L5 -15 L9 -9 L15 -18 Q0 -12 -15 -18Z', '#187a3c');
      buttons(k, gold, -31, 2);
      k.path('M-12 -33 L-5 -26 L1 -32 L7 -26 L13 -33Z', red);
    },
  },
  reindeer: {
    name: 'Reindeer suit',
    body: '#a5693a',
    trim: red,
    boots: '#4a2c1a',
    plain: true,
    front: (k) => {
      if (!k.back) k.oval(1, -22, 8, 9, '#ecc794', null);
      if (k.back) k.oval(0, -15, 4.5, 4, snow);
    },
  },
  snowman: {
    name: 'Snowman',
    body: '#eef4fc',
    trim: '#dfe8f5',
    legs: '#eef4fc',
    boots: black,
    plain: true,
    glove: red,
    front: (k) => {
      k.oval(0, -19, 17, 13, k.rad(-5, -24, 22, ['#ffffff', '#f2f7fe', '#bccbe0']));
      buttons(k, '#1c2138', -26, 3);
    },
  },
  tree: {
    name: 'Christmas tree',
    body: green,
    legs: '#8a5431',
    boots: '#6b3f25',
    trim: green,
    plain: true,
    front: (k) => {
      k.path(
        'M-13 -30 L-20 -19 L-15 -19 L-24 -5 Q0 2 25 -5 L16 -19 L21 -19 L14 -30 Q0 -26 -13 -30Z',
        down(k, green, -30, 0),
      );
      k.path('M-15 -21 Q0 -13 17 -22 M-20 -9 Q0 0 21 -11', null, gold);
      for (const [x, y, f] of [
        [-8, -19, red],
        [7, -18, '#4fb4ff'],
        [-14, -7, '#ff7ad1'],
        [0, -5, red],
        [14, -8, gold],
        [0, -26, '#fff'],
      ])
        k.oval(x, y, 2.4, 2.4, f, null);
    },
  },
  sweater: {
    name: 'Christmas sweater',
    body: '#c81f3a',
    trim: '#1c4f9c',
    legs: '#2b4a86',
    boots: brown,
    cuff: green,
    plain: true,
    front: (k) => {
      k.path('M-13 -31 L-9 -28 L-5 -31 L-1 -28 L3 -31 L7 -28 L11 -31 L14 -29', null, '#fff');
      if (k.back) return;
      k.path('M1 -27 L6 -20 H-4Z M1 -24 L8 -16 H-6Z', '#35c26a', null);
      k.star(1, -27, 2.6, '#ffe14d', null);
    },
  },
  gingerbread: {
    name: 'Gingerbread',
    body: '#c47a3a',
    legs: '#c47a3a',
    boots: '#a8602a',
    trim: '#c47a3a',
    glove: '#c47a3a',
    cuff: '#fff',
    plain: true,
    front: (k) => {
      k.path('M-13 -17 Q-9 -20 -6 -17 T0 -17 T6 -17 T13 -17', null, '#fff');
      if (!k.back)
        [
          ['#ff5fa8', -30],
          ['#38d39f', -24],
        ].forEach(([f, y]) => k.oval(1, y, 2.3, 2.3, f, null));
    },
  },
  bat: {
    name: 'Bat suit',
    body: '#4a5270',
    legs: '#4a5270',
    boots: '#1c2138',
    trim: gold,
    glove: '#1c2138',
    cuff: '#1c2138',
    plain: true,
    front: (k) => {
      if (k.back) return;
      k.path(
        'M1 -25 Q-2 -23 -4 -26 Q-11 -26 -13 -32 Q-7 -33 -5 -30 L-1 -30 L-0.500 -33 L1 -31.500 L2.500 -33 L3 -30 L7 -30 Q9 -33 14 -32 Q13 -26 6 -26 Q4 -23 1 -25Z',
        '#12142a',
        gold,
      );
      k.path('M-3 -22 H5 V-17 H-3Z', '#ffe58a');
    },
  },
  batgirl: {
    name: 'Bat girl',
    body: '#6a3fb5',
    legs: '#3b3f5c',
    boots: '#ffd23f',
    trim: gold,
    glove: '#ffd23f',
    cuff: '#ffd23f',
    plain: true,
    front: (k) => {
      skirt(k, down(k, '#6a3fb5', -28, 0), 18, -10);
      k.path('M-13 -25 Q0 -21 13 -25 L13 -20 Q0 -16 -13 -20Z', gold);
      if (!k.back)
        k.path(
          'M1 -26 Q-9 -26 -10 -32 Q-5 -33 -3 -30 L1 -32 L5 -30 Q7 -33 12 -32 Q11 -26 1 -26Z',
          '#ffd23f',
          null,
        );
    },
  },
  spider: { name: 'Spider suit', ...spiderSuit('#e0202f', '#2450b8', '#6d0c1d') },
  spiderpink: { name: 'Pink spider suit', ...spiderSuit('#ff6cb8', '#f4f6ff', '#ffffff') },
  star: {
    name: 'Star hero',
    body: '#2e6fe0',
    legs: '#2e6fe0',
    boots: red,
    trim: gold,
    plain: true,
    front: (k) => {
      k.path('M-12 -20 Q0 -16 12 -20 L7 -10 Q0 -7 -7 -10Z', red);
      if (!k.back) {
        k.path('M-9 -33 H11 L13 -28 L1 -20 L-11 -28Z', '#ffe14d');
        k.star(1, -28, 5, red, null);
      }
    },
  },
  robot: {
    name: 'Robot suit',
    body: '#d8202c',
    legs: '#d8202c',
    boots: '#d8202c',
    trim: gold,
    sleeve: gold,
    glove: '#d8202c',
    cuff: '#8c1020',
    plain: true,
    front: (k) => {
      if (k.back) return k.path('M-6 -30 H7 V-20 H-6Z', gold);
      k.oval(1, -27, 5.6, 5.6, '#0c6f9c');
      k.oval(1, -27, 3.6, 3.6, k.rad(1, -27, 4, ['#ffffff', '#8df4ff']), null);
    },
  },
  ninja: {
    name: 'Ninja',
    body: '#2c334d',
    legs: '#2c334d',
    boots: '#171b2c',
    trim: red,
    glove: '#171b2c',
    cuff: red,
    plain: true,
    front: (k) => !k.back && k.path('M-9 -36 L3 -24 M11 -36 L-4 -22', null, '#6e779c'),
  },
  doll: {
    name: 'Pink doll dress',
    body: hot,
    legs: 'skin',
    boots: hot,
    trim: '#ffffff',
    sleeve: 'skin',
    plain: true,
    cuff: '#ff8fcb',
    front: (k) => {
      skirt(k, down(k, hot, -30, 2), 22, -6);
      for (const [x, y] of [
        [-12, -10],
        [-4, -14],
        [4, -8],
        [12, -12],
        [0, -19],
      ])
        k.heart(x, y, 2.4, '#ffd0ea', null);
      k.path('M-13 -26 Q0 -22 13 -26 L13 -22 Q0 -18 -13 -22Z', '#fff');
      if (!k.back) k.heart(1, -29, 3.2, '#fff', null);
    },
  },
  princess: {
    name: 'Princess gown',
    body: '#ff9ed2',
    legs: '#ff9ed2',
    boots: '#fff',
    trim: gold,
    plain: true,
    cuff: '#fff',
    glove: '#fff',
    front: (k) => {
      skirt(k, k.lin(0, -28, 0, 2, ['#ffc4e4', '#ff8fcb', '#d9529d']), 26, 0);
      k.path('M-5 -23 Q-14 -10 -15 -1 M5 -23 Q14 -10 15 -1', null, '#fff');
      frill(k, 26, -3, '#fff');
      k.path('M-13 -26 Q0 -22 13 -26', null, gold);
      if (!k.back) k.heart(1, -28, 3.2, '#ffe14d', null);
    },
  },
  iceprincess: {
    name: 'Ice princess',
    body: '#8fd8ff',
    legs: '#8fd8ff',
    boots: '#e8f8ff',
    trim: '#ffffff',
    plain: true,
    cuff: '#fff',
    glove: '#e8f8ff',
    front: (k) => {
      skirt(k, k.lin(0, -28, 0, 2, ['#d8f4ff', '#7ecbff', '#4a86e0']), 25, 0);
      for (const [x, y] of [
        [-14, -7],
        [-3, -12],
        [10, -8],
        [1, -4],
      ])
        k.path(
          `M${x} ${y - 3} v6 M${x - 2.6} ${y - 1.5} l5.200 3 M${x + 2.6} ${y - 1.5} l-5.200 3`,
          null,
          '#fff',
        );
      if (!k.back) k.star(1, -28, 3.6, '#fff', null);
    },
  },
  fairy: {
    name: 'Fairy dress',
    body: '#9ae66e',
    legs: 'skin',
    boots: '#58b83c',
    trim: '#58b83c',
    sleeve: '#ffe3d6',
    plain: true,
    cuff: '#ff77b7',
    front: (k) => {
      k.path(
        'M-13 -26 L-22 -6 L-13 -12 L-9 -3 L-2 -11 L4 -3 L10 -12 L15 -4 L22 -10 L13 -26 Q0 -22 -13 -26Z',
        down(k, '#7ed957', -28, 0),
      );
      k.path('M-13 -26 Q0 -22 13 -26', null, '#ff77b7');
      if (!k.back) k.oval(1, -28, 2.6, 2.6, '#ff77b7', null);
    },
  },
  tutu: {
    name: 'Ballet tutu',
    body: '#ffa8d6',
    legs: '#ffe3ef',
    boots: '#ff77b7',
    trim: '#ff77b7',
    sleeve: 'skin',
    plain: true,
    cuff: '#ffa8d6',
    front: (k) => {
      k.path(
        'M-13 -24 Q-26 -20 -29 -12 Q-15 -9 0 -9 Q15 -9 29 -12 Q26 -20 13 -24Z',
        k.lin(0, -24, 0, -8, ['#ffffff', '#ffc4e4', '#ff8fcb']),
      );
      k.path('M-8 -22 L-17 -11 M0 -22 V-10 M8 -22 L17 -11', null, '#ff9ed2');
      k.path('M-13 -26 Q0 -22 13 -26 L13 -22 Q0 -18 -13 -22Z', '#ff5fa8');
    },
  },
  mermaid: {
    name: 'Mermaid',
    body: '#a56bff',
    legs: '#1fc7a8',
    boots: '#17a58c',
    trim: '#ffe14d',
    sleeve: 'skin',
    plain: true,
    cuff: '#ffe14d',
    front: (k) => {
      k.path(
        'M-13 -24 Q0 -20 13 -24 Q18 -12 13 -5 L22 3 Q8 5 0 0 Q-8 5 -22 3 L-13 -5 Q-18 -12 -13 -24Z',
        down(k, '#22d3b2', -24, 4),
      );
      k.c.lineWidth = 1.4;
      for (const [y, xs] of [
        [-17, [-8, 0, 8]],
        [-11, [-11, -4, 4, 11]],
        [-5, [-7, 0, 7]],
      ])
        for (const x of xs) k.path(`M${x - 3.5} ${y} q3.500 5 7 0`, null, '#0d7f6c');
      k.c.lineWidth = 2.25;
      if (!k.back)
        for (const x of [-5, 7]) k.path(`M${x - 5} -29 Q${x} -36 ${x + 5} -29 L${x} -25Z`, '#d9a8ff');
    },
  },
  popstar: {
    name: 'Pop star',
    body: '#8b5bff',
    legs: 'skin',
    boots: '#fff',
    trim: '#ff3df0',
    plain: true,
    cuff: '#35f3ff',
    glove: '#ff3df0',
    front: (k) => {
      skirt(k, k.lin(-18, 0, 18, 0, ['#ff5fd0', '#8b5bff', '#35c8ff']), 19, -9);
      for (const [x, y] of [
        [-10, -14],
        [-2, -18],
        [6, -13],
        [12, -18],
        [-5, -29],
        [7, -31],
      ])
        k.star(x, y, 2.3, '#fff', null);
    },
  },
  witch: {
    name: 'Witch dress',
    body: '#5a3aa0',
    legs: '#ff8a2b',
    boots: '#1c2138',
    trim: '#ff8a2b',
    plain: true,
    legstripes: '#1c2138',
    front: (k) => {
      k.path(
        'M-13 -26 L-22 -5 L-14 -8 L-8 -2 L-1 -7 L6 -2 L13 -8 L22 -5 L13 -26 Q0 -22 -13 -26Z',
        down(k, '#46307e', -28, 0),
      );
      k.path('M-13 -26 Q0 -22 13 -26 L13 -21 Q0 -17 -13 -21Z', '#ff8a2b');
    },
  },
  pirate: {
    name: 'Pirate coat',
    body: '#fff',
    legs: '#3a4468',
    boots: '#4a2c1a',
    trim: brown,
    sleeve: '#a81f2f',
    cuff: gold,
    plain: true,
    stripes: red,
    front: (k) => {
      if (k.back) return k.path('M-14 -33 Q0 -37 15 -33 L17 -7 Q0 -3 -17 -7Z', down(k, '#a81f2f', -34, -4));
      k.path(
        'M-14 -33 L-7 -32 L-9 -14 L-15 -6 L-18 -8Z M15 -33 L9 -32 L10 -14 L15 -6 L18 -8Z',
        down(k, '#a81f2f', -34, -4),
      );
    },
  },
  cowboy: {
    name: 'Cowboy',
    body: '#d9483b',
    legs: '#3563ad',
    boots: '#7a4320',
    trim: '#5a3018',
    plain: true,
    front: (k) => {
      k.c.lineWidth = 1.2;
      k.path('M-6 -36 V-24 M7 -36 V-24 M-13 -30 Q0 -26 14 -30', null, '#ffb3a3');
      k.c.lineWidth = 2.25;
      k.path('M-14 -33 L-7 -33 L-9 -20 L-14 -16Z M15 -33 L9 -33 L10 -20 L14 -16Z', brown);
      if (!k.back) k.star(-10, -27, 2.8, gold, null);
      k.path('M-6 -34 Q1 -26 8 -34Z', '#ffd23f');
    },
  },
  cowgirl: {
    name: 'Pink cowgirl',
    body: '#fff',
    legs: 'skin',
    boots: hot,
    trim: '#ffb0dc',
    plain: true,
    cuff: pink,
    front: (k) => {
      skirt(k, down(k, pink, -28, 0), 19, -9);
      k.path('M-14 -33 L-7 -33 L-9 -22 L-14 -18Z M15 -33 L9 -33 L10 -22 L14 -18Z', hot);
      k.path('M-18 -11 L-17 -6 M-11 -9 L-11 -4 M-4 -8 V-3 M4 -8 V-3 M11 -9 V-4 M18 -11 L17 -6', null, '#fff');
    },
  },
  wizard: {
    name: 'Wizard robe',
    body: '#3f4fd0',
    legs: '#3f4fd0',
    boots: '#7a4320',
    trim: gold,
    plain: true,
    cuff: gold,
    front: (k) => {
      skirt(k, down(k, '#3f4fd0', -28, 2), 20, 0);
      for (const [x, y] of [
        [-11, -8],
        [-2, -13],
        [9, -7],
        [5, -29],
      ])
        k.star(x, y, 2.8, '#ffe14d', null);
      k.path('M-13 -26 Q0 -22 13 -26', null, gold);
    },
  },
  astronaut: {
    name: 'Space suit',
    body: '#e9eff8',
    legs: '#e9eff8',
    boots: '#8b9ab5',
    trim: '#ff8a2b',
    glove: '#8b9ab5',
    cuff: '#2f7df0',
    plain: true,
    front: (k) => {
      if (k.back) return;
      k.path('M-7 -33 H9 V-25 H-7Z', '#46577c');
      for (const [x, f] of [
        [-4, '#ff3b4f'],
        [1, '#ffe14d'],
        [6, '#38d39f'],
      ])
        k.oval(x, -29, 1.7, 1.7, f, null);
    },
  },
  chef: {
    name: 'Chef jacket',
    body: '#fbfcff',
    legs: '#59647f',
    boots: '#1c2138',
    trim: '#dfe6f2',
    plain: true,
    cuff: '#c81f3a',
    front: (k) => {
      if (k.back) return;
      for (const x of [-4, 6]) for (const y of [-31, -26]) k.oval(x, y, 1.7, 1.7, '#1c2138', null);
      k.path('M-8 -35 Q1 -26 10 -35 Q1 -31 -8 -35Z', '#c81f3a');
      k.path('M-9 -20 H11 V-6 Q1 -3 -9 -6Z', '#fff');
    },
  },
  royal: {
    name: 'Royal robe',
    body: '#a81f3f',
    legs: '#fff',
    boots: '#5a3018',
    trim: gold,
    plain: true,
    cuff: '#fff',
    front: (k) => {
      k.path('M-14 -33 L-7 -33 L-9 -4 L-19 -5Z M15 -33 L9 -33 L10 -4 L20 -5Z', down(k, '#a81f3f', -34, -2));
      k.path('M-7 -33 L-9 -4 M9 -33 L10 -4', null, '#fff');
      buttons(k, gold, -31, 2);
    },
  },
  rock: {
    name: 'Leather jacket',
    body: '#fff',
    legs: '#39405c',
    boots: '#171b2c',
    trim: '#c5cede',
    sleeve: '#2a2f45',
    cuff: '#c5cede',
    plain: true,
    front: (k) => {
      if (k.back) {
        k.path('M-14 -33 Q0 -38 15 -33 L14 -17 Q0 -13 -14 -17Z', down(k, black, -36, -14));
        return k.star(0, -26, 6, '#ffe14d', null);
      }
      k.path('M-14 -35 L-4 -34 L-6 -17 L-14 -16Z M15 -35 L6 -34 L8 -17 L14 -16Z', down(k, black, -36, -14));
      k.path('M1 -31 l-2 4 h4 l-3 5', null, '#ffb020');
    },
  },
  tux: {
    name: 'Tuxedo',
    body: '#262c44',
    legs: '#262c44',
    boots: '#10142c',
    trim: '#10142c',
    cuff: '#fff',
    plain: true,
    front: (k) => {
      if (k.back) return;
      k.path('M-8 -37 L1 -20 L10 -37Z', '#fff');
      k.path('M1 -31 L-6 -35 V-27Z M1 -31 L8 -35 V-27Z', red);
      k.oval(1, -24, 1.2, 1.2, '#10142c', null);
    },
  },
  football: {
    name: 'Football shirt',
    body: '#1f9d4d',
    legs: '#fff',
    boots: '#1c2138',
    trim: '#fff',
    plain: true,
    cuff: '#fff',
    front: (k) => {
      k.path('M1 -32 a3 2.700 0 1 0 0.010 0Z M1 -26.500 a3.500 3 0 1 0 0.010 0Z', null, '#fff');
    },
  },
  hawaii: {
    name: 'Beach shirt',
    body: '#ff8a5c',
    legs: '#ffe09a',
    boots: '#c98548',
    trim: '#2aa9b8',
    plain: true,
    front: (k) => {
      for (const [x, y, f] of [
        [-8, -29, '#fff27a'],
        [8, -31, '#fff'],
        [4, -24, '#fff27a'],
        [-4, -23, '#fff'],
      ]) {
        for (let n = 0; n < 5; n++)
          k.oval(x + Math.cos(n * 1.257) * 2.1, y + Math.sin(n * 1.257) * 2.1, 1.7, 1.7, f, null);
        k.oval(x, y, 1.1, 1.1, '#ff3d7f', null);
      }
    },
  },
  hoodie: {
    name: 'Hoodie',
    body: '#7b62ff',
    legs: '#39405c',
    boots: '#fff',
    trim: '#5b43d6',
    plain: true,
    front: (k) => {
      if (k.back) return k.oval(0, -32, 11, 6, '#5b43d6');
      k.path('M-3 -33 V-26 M5 -33 V-26', null, '#fff');
      k.path('M-8 -23 H10 L12 -16 H-10Z', '#6a50e8');
    },
  },
  skeleton: {
    name: 'Skeleton',
    body: '#232840',
    legs: '#232840',
    boots: '#10142c',
    trim: '#232840',
    glove: '#fff',
    plain: true,
    cuff: '#fff',
    front: (k) =>
      k.path('M1 -35 V-15 M-8 -31 Q1 -28 10 -31 M-8 -26 Q1 -23 10 -26 M-6 -21 Q1 -18 8 -21', null, '#fff'),
  },
  bee: {
    name: 'Bee',
    body: '#ffcf2f',
    legs: '#2a3047',
    boots: '#1c2138',
    trim: '#1c2138',
    plain: true,
    front: (k) => {
      k.oval(0, -19, 16, 13, down(k, '#ffcf2f', -30, -6));
      k.path(
        'M-15 -24 Q0 -19 15 -24 L16 -19 Q0 -14 -16 -19Z M-14 -13 Q0 -8 14 -13 L10 -9 Q0 -5 -10 -9Z',
        '#1c2138',
        null,
      );
    },
  },
  doctor: {
    name: 'Doctor',
    body: '#5cc8c8',
    legs: '#5cc8c8',
    boots: '#fff',
    trim: '#fff',
    sleeve: '#fbfcff',
    plain: true,
    cuff: '#dfe6f2',
    front: (k) => {
      k.path(
        k.back
          ? 'M-14 -33 Q0 -37 15 -33 L18 -6 Q0 -2 -18 -6Z'
          : 'M-14 -33 L-6 -33 L-7 -5 L-18 -6Z M15 -33 L8 -33 L9 -5 L18 -6Z',
        k.lin(0, -34, 0, -4, ['#ffffff', '#f4f7fc', '#cbd5e6']),
      );
      if (!k.back) k.path('M12 -26 v6 M9 -23 h6', null, red);
    },
  },
  thobe: {
    name: 'White thobe',
    body: '#fbfcff',
    legs: '#fbfcff',
    boots: '#8a5431',
    trim: '#e3e9f4',
    plain: true,
    cuff: '#dfe6f2',
    front: (k) => {
      k.path(
        'M-14 -30 Q0 -26 14 -30 L18 -3 Q0 2 -18 -3Z',
        k.lin(0, -32, 0, 0, ['#ffffff', '#f4f7fc', '#cbd5e6']),
      );
      if (!k.back) k.path('M1 -33 V-19', null, '#b9c5da');
      buttons(k, '#8fa0bd', -29, 2);
    },
  },
  abaya: {
    name: 'Abaya',
    body: '#4a2a5e',
    legs: '#4a2a5e',
    boots: '#2b1838',
    trim: gold,
    plain: true,
    cuff: gold,
    front: (k) => {
      k.path('M-14 -30 Q0 -26 14 -30 L20 -2 Q0 3 -20 -2Z', down(k, '#5b3475', -32, 2));
      k.path('M1 -30 V0 M-19 -5 Q0 0 19 -5', null, gold);
    },
  },
};

/* Extras. `behind` is worn on the back, `hold` is drawn from the hand (which closes around it
   with `grip`), `neck` lies under the chin. */
const cape = (col, lining = col) => ({
  behind: (k) => {
    const sway = k.pace * 3;
    k.path(
      `M-12 -37 Q0 -41 13 -37 Q24 -20 ${25 + sway} -4 Q12 2 ${sway} -2 Q-12 2 ${-25 + sway} -4 Q-24 -20 -12 -37Z`,
      down(k, k.back ? col : lining, -38, 2),
    );
    if (k.back)
      k.path(
        `M-6 -34 Q-9 -16 ${-11 + sway} -3 M7 -34 Q10 -16 ${12 + sway} -3`,
        null,
        mix(col, '#101a4a', 0.45),
      );
  },
});
const wings = (d, fill, more) => ({
  behind: (k) => {
    for (const s of [-1, 1]) {
      k.c.save();
      k.c.translate(s * 7, -30);
      k.c.scale(s, 1);
      k.c.rotate(k.pace * 0.12);
      for (const p of d) k.path(p, fill(k), more?.line ?? '#0b1834');
      more?.draw(k);
      k.c.restore();
    }
  },
});
const scarf = (a, b) => ({
  neck: (k) => {
    k.path('M-17 -36 Q0 -26 18 -36 L18 -29 Q0 -19 -17 -29Z', down(k, a, -36, -20));
    k.path('M-13 -32 l2 5 M-5 -29 l1 5 M4 -29 v5 M12 -31 l-1 5', null, b);
    if (!k.back) {
      k.path('M7 -28 L14 -27 L15 -10 L7 -11Z', down(k, a, -30, -8));
      k.path('M8 -20 L14 -19 M8 -15 L14.500 -14', null, b);
    }
  },
});
export const extras = {
  sack: {
    name: 'Gift sack',
    behind: (k) => {
      k.path('M14 -36 Q30 -44 38 -28 Q46 -6 30 -3 Q14 -2 12 -18 Q10 -28 14 -36Z', down(k, '#b5733a', -40, 0));
      k.path('M16 -35 Q22 -31 27 -38', null, '#ffd23f');
      k.star(28, -19, 5, '#ffe14d', null);
    },
  },
  candycane: {
    name: 'Candy cane',
    grip: true,
    hold: (k) => {
      const d = 'M2 10 L5 -14 Q6 -24 14 -23 Q21 -21 19 -13';
      k.c.lineWidth = 8;
      k.path(d, null);
      k.c.lineWidth = 4.6;
      k.path(d, null, '#fff');
      k.c.setLineDash([4, 5]);
      k.c.lineCap = 'butt';
      k.path(d, null, red);
      k.c.setLineDash([]);
      k.c.lineCap = 'round';
      k.c.lineWidth = 2.25;
    },
  },
  gift: {
    name: 'Present',
    hold: (k) => {
      k.path('M0 -7 H20 V11 H0Z', down(k, '#2fa8ff', -8, 12));
      k.path('M8 -7 H12 V11 H8Z M0 0 H20 V4 H0Z', '#ffe14d', null);
      k.path('M10 -7 Q0 -17 3 -8Z M10 -7 Q20 -17 17 -8Z', '#ffe14d');
    },
  },
  scarf: { name: 'Christmas scarf', ...scarf(red, '#fff') },
  greenscarf: { name: 'Green scarf', ...scarf(green, '#ffe14d') },
  pinkscarf: { name: 'Pink scarf', ...scarf(pink, '#fff') },
  bell: {
    name: 'Jingle bell',
    neck: (k) => {
      k.path('M-16 -35 Q0 -25 17 -35 L17 -30 Q0 -20 -16 -30Z', red);
      if (!k.back) {
        k.oval(1, -23, 5, 5, k.rad(-1, -25, 7, ['#fff6b0', gold, '#c98a12']));
        k.path('M-2 -22 H4 M1 -22 V-19', null, '#8a5a0c');
      }
    },
  },
  lights: {
    name: 'Christmas lights',
    neck: (k) => {
      k.path('M-15 -33 Q0 -22 16 -33 M-14 -20 Q0 -12 14 -22', null, '#1b6b36');
      [
        [-11, -28, red],
        [-3, -25, gold],
        [5, -25, '#4fb4ff'],
        [12, -29, '#ff7ad1'],
        [-8, -16, '#38d39f'],
        [0, -14.5, red],
        [8, -17, gold],
      ].forEach(([x, y, f]) => k.oval(x, y, 2.5, 2.9, f, '#0b183480'));
    },
  },
  batcape: { name: 'Bat cape', ...cape('#1f2438', '#2f3654') },
  redcape: { name: 'Hero cape', ...cape('#e8263c', '#b3152b') },
  pinkcape: { name: 'Pink cape', ...cape(pink, hot) },
  vampirecape: { name: 'Vampire cape', ...cape('#20243c', '#b3152b') },
  royalcape: {
    name: 'Royal cape',
    behind: (k) => {
      cape('#a81f3f', '#7d1230').behind(k);
      k.path('M-25 -5 Q-12 2 0 -2 Q12 2 25 -5 L26 0 Q12 7 0 3 Q-12 7 -26 0Z', '#fff');
      for (const x of [-16, -6, 6, 16]) k.oval(x, 1.5, 1.1, 1.6, '#1c2138', null);
    },
  },
  angel: {
    name: 'Angel wings',
    ...wings(
      ['M0 0 Q14 -26 38 -24 Q44 -14 36 -8 Q40 0 30 4 Q28 11 18 9 Q6 12 0 0Z'],
      (k) => k.lin(0, -24, 0, 10, ['#ffffff', '#f3f8ff', '#bccbe6']),
      {
        draw: (k) => k.path('M12 -6 Q24 -14 34 -13 M12 0 Q22 -5 31 -3', null, '#a9bbdb'),
      },
    ),
  },
  fairywings: {
    name: 'Fairy wings',
    ...wings(
      ['M0 -2 Q6 -28 30 -30 Q42 -18 28 -4 Q14 4 0 -2Z', 'M0 2 Q18 0 30 8 Q30 20 18 20 Q4 16 0 2Z'],
      (k) => k.lin(0, -28, 30, 18, ['#fdf0ffd8', '#c9a8ffd0', '#8fe6ffd0']),
      {
        line: '#7d5cc8',
        draw: (k) => k.path('M4 -5 Q16 -18 28 -22 M5 5 Q15 8 23 13', null, '#ffffffc0'),
      },
    ),
  },
  butterflywings: {
    name: 'Butterfly wings',
    ...wings(
      ['M0 -2 Q6 -30 32 -30 Q42 -14 26 -3 Q12 4 0 -2Z', 'M0 2 Q20 -2 30 9 Q28 22 16 20 Q4 16 0 2Z'],
      (k) => k.lin(0, -28, 24, 20, ['#ff9a3d', '#ff5fa8', '#8b5bff']),
      {
        draw: (k) =>
          [
            [27, -21, 4],
            [16, -12, 3],
            [20, 11, 3.4],
          ].forEach(([x, y, r]) => k.oval(x, y, r, r, '#fff3b0', null)),
      },
    ),
  },
  batwings: {
    name: 'Bat wings',
    ...wings(
      ['M0 0 Q10 -26 38 -26 Q33 -16 38 -6 Q30 -9 27 0 Q21 -5 16 5 Q10 -1 0 6Z'],
      (k) => down(k, '#5a3aa0', -26, 6),
      { draw: (k) => k.path('M4 -4 Q18 -20 36 -25 M16 -12 L26 -2', null, '#2b1858') },
    ),
  },
  jetpack: {
    name: 'Jetpack',
    behind: (k) => {
      for (const x of [-19, 19]) {
        k.path(`M${x - 5} -12 L${x} ${-1 + Math.abs(k.pace) * 3} L${x + 5} -12Z`, '#ffb020', '#ff5a1c');
        k.path(
          `M${x - 7} -32 Q${x} -44 ${x + 7} -32 V-11 H${x - 7}Z`,
          k.lin(x - 7, 0, x + 7, 0, ['#ffffff', '#c5d0e2', '#7d8dab']),
        );
        k.path(`M${x - 7} -24 H${x + 7}`, null, red);
      }
    },
  },
  backpack: {
    name: 'Backpack',
    behind: (k) => {
      k.path('M-19 -36 Q0 -46 20 -36 L21 -9 Q0 -3 -20 -9Z', down(k, '#ff8a2b', -42, -4));
      if (k.back) k.path('M-11 -22 H12 V-10 H-11Z', '#e06a12');
    },
    neck: (k) => !k.back && k.path('M-11 -35 L-12 -17 M12 -35 L12 -17', null, '#c4520f'),
  },
  scuba: {
    name: 'Scuba tank',
    behind: (k) => {
      for (const x of [-12, 12]) {
        k.path(
          `M${x - 10} -7 V-36 Q${x} -46 ${x + 10} -36 V-7 Q${x} -3 ${x - 10} -7Z`,
          down(k, '#ffd23f', -44, -4),
        );
        k.path(`M${x - 10} -27 H${x + 10} M${x - 10} -14 H${x + 10}`, null);
      }
    },
    neck: (k) => !k.back && k.path('M-10 -35 L-11 -17 M11 -35 L11 -17', null, '#ff8a2b'),
  },
  katana: {
    name: 'Ninja sword',
    behind: (k) => {
      k.c.save();
      k.c.translate(2, -17);
      k.c.rotate(1.2);
      k.c.scale(1.2, 1.2);
      k.path('M-2.500 -8 H2.500 V26 L0 30 L-2.500 26Z', '#2a3047');
      k.path('M-6 -11 H6 V-8 H-6Z', gold);
      k.path('M-2.500 -30 H2.500 V-11 H-2.500Z', red);
      k.c.restore();
    },
  },
  shield: {
    name: 'Viking shield',
    hold: (k) => {
      k.oval(6, 0, 13.5, 13.5, '#c5cede');
      k.oval(6, 0, 10.5, 10.5, '#b5733a');
      k.path('M6 -10 V10 M-4 0 H16', null, '#7a4320');
      k.oval(6, 0, 4, 4, gold);
    },
  },
  wand: {
    name: 'Magic wand',
    grip: true,
    hold: (k) => {
      k.path('M0 6 L14 -14', null);
      k.path('M2 4 L13 -12', null, '#fff');
      k.star(16, -17, 7.5, '#ffe14d');
    },
  },
  broom: {
    name: 'Broom',
    grip: true,
    hold: (k) => {
      k.c.lineWidth = 5.6;
      k.path('M-6 14 L14 -20', null);
      k.c.lineWidth = 2.8;
      k.path('M-6 14 L14 -20', null, '#c98548');
      k.c.lineWidth = 2.25;
      k.path('M10 -16 L18 -11 L30 -22 Q26 -34 16 -32Z', '#f0b94a');
      k.path('M15 -17 L24 -28 M18 -14 L28 -24', null, '#a86a1c');
    },
  },
  handbag: {
    name: 'Pink handbag',
    hold: (k) => {
      k.path('M2 2 Q8 -9 14 2', null, '#b01b6c');
      k.path('M-2 2 H18 L20 16 H-4Z', down(k, pink, 0, 18));
      k.heart(8, 8.5, 3.4, '#fff', null);
    },
  },
  flowers: {
    name: 'Flowers',
    grip: true,
    hold: (k) => {
      k.path('M0 12 L4 -4 H12 L8 12Z', '#fff');
      for (const [x, y, f] of [
        [2, -8, '#ff5fa8'],
        [10, -13, '#ffe14d'],
        [16, -6, '#b088ff'],
        [8, -4, '#ff8f6b'],
      ]) {
        k.oval(x, y, 4.6, 4.6, f);
        k.oval(x, y, 1.6, 1.6, '#fff', null);
      }
    },
  },
  balloon: {
    name: 'Balloon',
    grip: true,
    hold: (k) => {
      k.path('M0 0 Q10 -10 20 -22', null, '#fff');
      k.path(
        'M20 -22 C2 -34 10 -50 17 -45 Q20 -44 21 -40 Q24 -45 28 -44 C38 -42 36 -28 20 -22Z',
        k.rad(16, -40, 24, ['#ffb3c0', '#ff3d5f', '#b3152b']),
      );
    },
  },
  teddy: {
    name: 'Teddy bear',
    hold: (k) => {
      for (const x of [3, 15]) k.oval(x, -12, 3.6, 3.6, '#b5733a');
      k.oval(9, 5, 8, 8.5, '#c98548');
      k.oval(9, -6, 8, 7, '#c98548');
      k.oval(9, -3.5, 3.6, 2.8, '#f3d8a8', null);
      for (const x of [6, 12]) k.oval(x, -7, 1.1, 1.3, '#1c2138', null);
      k.oval(9, -4.6, 1.3, 1, '#1c2138', null);
    },
  },
  icecream: {
    name: 'Ice cream',
    grip: true,
    hold: (k) => {
      k.path('M1 -5 H15 L8 14Z', '#e0a050');
      k.oval(8, -8, 8, 6.5, '#ff9fc6');
      k.oval(8, -15, 6, 5.4, '#fff3d6');
      k.oval(8, -20.5, 2.4, 2.4, red);
    },
  },
  mic: {
    name: 'Microphone',
    grip: true,
    hold: (k) => {
      k.path('M0 4 L10 -10 L14 -7 L4 8Z', '#39405c');
      k.oval(14, -12, 5.6, 5.6, k.rad(12, -14, 8, ['#ffffff', '#b9c5da', '#69789a']));
    },
  },
  guitar: {
    name: 'Guitar',
    grip: true,
    hold: (k) => {
      k.path('M12 -10 L28 -32 L32 -29 L16 -7Z', '#5a3018');
      k.path('M27 -36 L35 -31 L31 -26 L24 -31Z', '#1c2138');
      k.path(
        'M-9 2 Q-10 -9 1 -8 Q6 -16 15 -10 Q22 -3 14 3 Q14 14 3 14 Q-8 13 -9 2Z',
        k.rad(2, -2, 20, ['#ffb13d', '#e0402b', '#8c1020']),
      );
      k.oval(6, 1, 3, 3, '#1c2138', null);
    },
  },
  ball: {
    name: 'Football',
    hold: (k) => {
      k.oval(9, 6, 9.5, 9.5, '#fff');
      k.path('M9 1 L13.500 4.500 L12 10 H6 L4.500 4.500Z', '#1c2138', null);
      k.path('M9 1 V-3.500 M13.500 4.500 L18 3 M12 10 L15 14 M6 10 L3 14 M4.500 4.500 L0 3', null, '#1c2138');
    },
  },
  spoon: {
    name: 'Chef spoon',
    grip: true,
    hold: (k) => {
      k.c.lineWidth = 5.6;
      k.path('M-2 10 L10 -12', null);
      k.c.lineWidth = 2.8;
      k.path('M-2 10 L10 -12', null, '#e0a050');
      k.c.lineWidth = 2.25;
      k.oval(12, -17, 5, 7, '#e0a050', undefined, 0.45);
    },
  },
  parrot: {
    name: 'Parrot',
    hold: (k) => {
      k.path('M2 -2 Q-2 -20 10 -22 Q20 -21 18 -8 Q17 2 10 8 L4 14 Q4 4 2 -2Z', down(k, '#ff4a3d', -22, 12));
      k.path('M4 -4 Q4 -12 10 -12 Q12 -2 6 6Z', '#2f9dff');
      k.path('M17 -18 Q25 -17 20 -10 Q18 -12 16 -13Z', '#ffd23f');
      k.oval(12.5, -16.5, 2.6, 2.6, '#fff', null);
      k.oval(13, -16.5, 1.3, 1.3, '#1c2138', null);
    },
  },
  duck: {
    name: 'Duck float',
    neck: (k) => {
      k.path(
        'M-24 -20 Q0 -27 24 -20 Q30 -11 22 -8 Q0 -1 -22 -8 Q-30 -11 -24 -20Z',
        down(k, '#ffd93d', -24, -2),
      );
      k.path('M-15 -19 Q0 -23 15 -19 Q0 -15 -15 -19Z', '#d99a12', null);
      if (k.back) return;
      k.oval(26, -26, 7.5, 7.5, '#ffd93d');
      k.path('M32 -27 Q41 -26 39 -22 Q35 -21 31 -22Z', '#ff8a2b');
      k.oval(28, -28, 1.5, 1.9, '#1c2138', null);
    },
  },
  pearls: {
    name: 'Pearl necklace',
    neck: (k) =>
      [
        [-13, -31],
        [-9, -28.5],
        [-4.5, -26.7],
        [0.5, -26],
        [5.5, -26.7],
        [10, -28.5],
        [14, -31],
      ].forEach(([x, y]) => k.oval(x, y, 2.8, 2.8, '#fff', '#a9b3cf')),
  },
  bowtie: {
    name: 'Bow tie',
    neck: (k) =>
      !k.back &&
      (k.path('M1 -30 L-10 -36 V-23Z M1 -30 L12 -36 V-23Z', red), k.oval(1, -30, 2.8, 3.2, '#b3152b')),
  },
  medal: {
    name: 'Gold medal',
    neck: (k) => {
      k.path('M-9 -34 L1 -23 L11 -34', null, '#2f7df0');
      if (!k.back) {
        k.oval(1, -20, 5, 5, gold);
        k.star(1, -20, 3.2, '#fff6b0', null);
      }
    },
  },
};

// A look is one name from each of these. The last one is the character itself; an empty name there
// means "give me a random one".
export const slots = [hats, glasses, faces, clothes, extras, shapes];
export const SHAPE = slots.length - 1;
export const bare = slots.map(() => '');
// Costumes only dress a character, they never change who it is.
export const costumes = [
  [
    'Christmas',
    [
      ['Santa', ['santa', '', 'santabeard', 'santa', 'sack']],
      ['Miss Santa', ['santa', '', 'lipstick', 'santadress', 'gift']],
      ['Elf', ['elf', '', '', 'elf', 'candycane']],
      ['Reindeer', ['antlers', '', 'rednose', 'reindeer', 'bell']],
      ['Snowman', ['tophat', '', 'carrot', 'snowman', 'scarf']],
      ['Christmas tree', ['tree', '', '', 'tree', 'gift']],
      ['Gingerbread', ['bow', '', 'hearts', 'gingerbread', 'candycane']],
      ['Cozy winter', ['snowbeanie', 'snowflake', '', 'sweater', 'lights']],
    ],
  ],
  [
    'Heroes',
    [
      ['Bat hero', ['bat', '', '', 'bat', 'batcape']],
      ['Bat girl', ['bat', '', 'lipstick', 'batgirl', 'batcape']],
      ['Spider hero', ['spider', '', '', 'spider', '']],
      ['Pink spider', ['spiderpink', '', '', 'spiderpink', '']],
      ['Star hero', ['', '', '', 'star', 'redcape']],
      ['Star girl', ['blonde', 'hero', 'lipstick', 'star', 'pinkcape']],
      ['Robot hero', ['robot', '', '', 'robot', '']],
      ['Ninja', ['ninja', '', '', 'ninja', 'katana']],
    ],
  ],
  [
    'Glam and fairy tale',
    [
      ['Pink doll', ['blonde', '', 'glam', 'doll', 'handbag']],
      ['Beach doll', ['blonde', 'heart', 'lipstick', 'doll', 'icecream']],
      ['Princess', ['tiara', '', 'princess', 'princess', 'wand']],
      ['Ice princess', ['brunette', '', 'princess', 'iceprincess', 'wand']],
      ['Fairy', ['flowers', '', 'princess', 'fairy', 'fairywings']],
      ['Mermaid', ['redhair', '', 'glam', 'mermaid', 'pearls']],
      ['Ballerina', ['bun', '', 'lipstick', 'tutu', 'flowers']],
      ['Pop star', ['pinkhair', 'star', 'glam', 'popstar', 'mic']],
      ['Butterfly', ['butterfly', '', 'princess', 'fairy', 'butterflywings']],
      ['Unicorn', ['unicorn', '', 'princess', 'tutu', 'angel']],
      ['Pink cowgirl', ['pinkcowboy', '', 'lipstick', 'cowgirl', 'handbag']],
      ['Bunny', ['bunny', '', 'hearts', 'tutu', 'pinkscarf']],
    ],
  ],
  [
    'Adventure and fun',
    [
      ['Pirate', ['pirate', 'patch', 'beard', 'pirate', 'parrot']],
      ['Cowboy', ['cowboy', '', 'moustache', 'cowboy', '']],
      ['Wizard', ['wizard', 'round', 'santabeard', 'wizard', 'wand']],
      ['Witch', ['witch', '', 'glam', 'witch', 'broom']],
      ['Astronaut', ['astronaut', '', '', 'astronaut', 'jetpack']],
      ['Chef', ['chef', '', 'moustache', 'chef', 'spoon']],
      ['King', ['crown', '', 'beard', 'royal', 'royalcape']],
      ['Viking', ['viking', '', 'gingerbeard', 'reindeer', 'shield']],
      ['Rock star', ['mohawk', 'sun', 'starpaint', 'rock', 'guitar']],
      ['Vampire', ['', '', 'fangs', 'tux', 'vampirecape']],
      ['Halloween', ['pumpkin', '', '', 'skeleton', 'batwings']],
      ['Cat', ['cat', '', 'whiskers', 'hoodie', 'bell']],
      ['Bee', ['butterfly', '', '', 'bee', 'fairywings']],
      ['Football player', ['cap', '', '', 'football', 'ball']],
      ['Gentleman', ['tophat', 'monocle', 'moustache', 'tux', 'bowtie']],
      ['Beach day', ['straw', 'sun', '', 'hawaii', 'duck']],
      ['Diver', ['shark', 'goggles', '', '', 'scuba']],
      ['Gulf style', ['ghutra', 'aviator', '', 'thobe', '']],
      ['Elegant abaya', ['hijab', '', 'lipstick', 'abaya', 'handbag']],
      ['Graduate', ['grad', 'round', '', 'wizard', 'medal']],
      ['Doctor', ['', 'round', '', 'doctor', 'teddy']],
      ['Party', ['party', 'threed', 'clown', 'hawaii', 'balloon']],
    ],
  ],
];
// What a client sends is only ever a list of known names.
export const wearable = (look) =>
  Array.isArray(look) &&
  look.length === slots.length &&
  look.every((v, i) => typeof v === 'string' && (v === '' || Object.hasOwn(slots[i], v)));
// Looks saved before there were characters to choose from have one name less.
export const upgrade = (look) => {
  const full = Array.isArray(look) && look.length === SHAPE ? [...look, ''] : look;
  return wearable(full) ? full : null;
};
// Random clothes that still look put together: usually a costume, sometimes with one thing changed.
export function surprise(random = Math.random) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  const look = [...pick(costumes.flatMap(([, list]) => list))[1]];
  if (random() < 0.5) {
    const slot = Math.floor(random() * SHAPE);
    look[slot] = pick(Object.keys(slots[slot]));
  }
  return look;
}
