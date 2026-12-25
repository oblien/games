import { trad } from './langue.js';
const f = (e, c, a, d, o) => ({ nom: trad(e), css: c, css2: a, tenue: d, pal: o.split(' ').map((b) => `#${b}`) }),
  n = [
    f(
      'Bleu',
      '#2f7fe0',
      '#f4f6f8',
      'tricolore',
      '1d8fd6 f1f4f6 14234a 10224f 20242c f1f4f6 1b5fd0 eef1f4 0e63c9',
    ),
    f(
      'Rouge',
      '#e0442f',
      '#fbf0d9',
      'corail',
      'd8371f f6ead2 2a1c1c 3a1512 1f1b1b f6ead2 c22d18 f3ead8 c4321c',
    ),
    f(
      'Jaune',
      '#f0b02c',
      '#2b2a26',
      'miel',
      'f2ae1c 232528 2a2b2e 26272a 1c1d1f f2ae1c 1d1f22 26282b eda516',
    ),
    f(
      'Vert',
      '#2f9a60',
      '#f1f3e6',
      'sapin',
      '1f8a52 eef0dc 17302a 12302a 1c211f eef0dc 17734a e9ecdf 178a55',
    ),
  ],
  l = [
    f(
      'Noir',
      '#1b1b1f',
      '#ff4a42',
      'bloodmoon',
      '1f1f24 d81420 121215 1d1d21 101013 141417 c4101c 1a1a1d d81420',
    ),
    f(
      'Rouge',
      '#d81420',
      '#f6efe9',
      'bloodmoon2',
      'c4101c 121215 1a0a0c 8e0c15 101013 c4101c 101013 8e0c15 1f1f24',
    ),
    f(
      'Os',
      '#e9e4de',
      '#c4101c',
      'bloodmoon3',
      'e4dfd9 c4101c 1b1b1f 2a2a2e 101013 e4dfd9 c4101c e4dfd9 c4101c',
    ),
    f(
      'Acier',
      '#8b8b93',
      '#d81420',
      'bloodmoon4',
      '55555d d81420 1b1b1f 2a2a2e 101013 4a4a52 d81420 6a6a72 d81420',
    ),
  ],
  i = (e) => (e === 'andorre' ? l : n);
export { i as e };
