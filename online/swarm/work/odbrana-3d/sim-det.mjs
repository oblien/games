const detPow158 = (x) => { /* exp(1.58 ln x) with + - * / only */ let k = 0, m = x; while (m > 1.5) { m /= 2; k++; } const z = (m - 1) / (m + 1), z2 = z * z; let s = 0, p = z; for (let i = 1; i < 40; i += 2) { s += p / i; p *= z2; } const y = 1.58 * (2 * s + k * 0.6931471805599453); let r = 1, t = 1; const n = Math.floor(y), f = y - n; for (let i = 1; i < 24; i++) { t *= f / i; r += t; } for (let i = 0; i < n; i++) r *= 2.718281828459045; return r; };
// ---- game.js 33-40: ie lazy-module helper
  var ie = (i, e, t) => () => {
    if (t) throw t[0];
    try {
      return (i && (e = i((i = 0))), e);
    } catch (n) {
      throw ((t = [n]), n);
    }
  };
// ---- game.js 373-393: Ut: mulberry32 RNG, clamp, lerp, smoothstep, mod
  function Qe(i) {
    let e = () => {
      i = (i + 1831565813) | 0;
      let t = Math.imul(i ^ (i >>> 15), i | 1);
      return ((t ^= t + Math.imul(t ^ (t >>> 7), t | 61)), ((t ^ (t >>> 14)) >>> 0) / 4294967296);
    };
    return ((e.state = () => i), e);
  }
  var bi,
    N,
    pe,
    et,
    rn,
    Ut = ie(() => {
      'use strict';
      ((bi = Math.PI * 2),
        (N = (i, e = 0, t = 1) => Math.min(t, Math.max(e, i))),
        (pe = (i, e, t) => i + (e - i) * t),
        (et = (i) => ((i = N(i)), i * i * (3 - 2 * i))),
        (rn = (i, e) => ((i % e) + e) % e));
    });
// ---- game.js 2288-2785: Rs nearest road, X1 wave->spawn list, Z1 overtime wave, Kn: path class ya, base stages Ea, enemy kinds Xo
  function Rs(i, e, t = 0) {
    let n = 1 / 0,
      r;
    for (let [s, a] of i.entries()) {
      let o = N(a.closest(e).d, t, a.length - t),
        d = a.at(o),
        l = tt(e, d);
      l < n && ((n = l), (r = { ...d, road: s, d: o }));
    }
    return r;
  }
  function Vl(i, e, t, n, r, s, a, o, d, l) {
    return {
      name: i,
      roman: e,
      when: t,
      aim: n,
      after: r,
      money: s,
      roads: a.map((c) => new ya(c)),
      sites: o.map(([c, h]) => vt(c, h)),
      start: vt(...d),
      waves: l,
    };
  }
  function X1(i) {
    let e = [],
      t = [];
    for (let [n, r, s, a = 0.91, o = 0] of i.groups) {
      e[n] = (e[n] ?? 0) + o;
      for (let d = 0; d < s; d++) (t.push({ road: n, kind: r, time: e[n] }), (e[n] += a));
    }
    return t.sort((n, r) => n.time - r.time);
  }
  function Z1(i, e) {
    let t = Ea[i];
    if (e < t.waves.length) return t.waves[e];
    let n = [
        'line',
        'horse',
        'guard',
        'standard',
        'scout',
        'guard',
        'line',
        'horse',
        'guard',
        'standard',
        'horse',
      ],
      r = [],
      s = e - t.waves.length;
    for (let a = 0; a < t.roads.length; a++)
      for (let o = 0; o < 4; o++) {
        let d = n[(s * 3 + a * 2 + o + i) % n.length];
        r.push([a, d, d === 'standard' ? 2 : d === 'line' ? 10 : 6, 0.69, 0.2 * a]);
      }
    return (s % 4 === 3 && r.push([s % t.roads.length, 'chief', 1]), Jt('Beskrajna straža', ...r));
  }
  var vt,
    tt,
    Es,
    N1,
    j1,
    ya,
    Jt,
    Ob,
    V1,
    Q1,
    Ku,
    Ea,
    Xo,
    Kn = ie(() => {
      'use strict';
      Ut();
      ((vt = (i, e) => ({ x: i, y: e })),
        (tt = (i, e) => Math.sqrt((i.x - e.x) * (i.x - e.x) + (i.y - e.y) * (i.y - e.y))),
        (Es = (i, e, t) => vt(pe(i.x, e.x, t), pe(i.y, e.y, t))),
        (N1 = 1e3),
        (j1 = 600),
        (ya = class {
          dots = [];
          length = 0;
          constructor(e) {
            let t = e.map(([r, s]) => vt(r, s)),
              n = (r) => {
                let s = this.dots.at(-1);
                if (s) {
                  let a = tt(r, s);
                  if (a < 0.001) return;
                  this.length += a;
                }
                this.dots.push({ ...r, d: this.length });
              };
            n(t[0]);
            for (let r = 1; r < t.length - 1; r++) {
              let s = t[r],
                a = t[r - 1],
                o = t[r + 1],
                d = Math.min(94, 0.48 * tt(s, a), 0.48 * tt(s, o)),
                l = Es(s, a, d / tt(s, a)),
                c = Es(s, o, d / tt(s, o));
              for (let h = 0; h <= 12; h++) {
                let u = h / 12;
                n(Es(Es(l, s, u), Es(s, c, u), u));
              }
            }
            n(t.at(-1));
          }
          at(e, t = 0) {
            let n = 0,
              r = this.dots.length - 1;
            for (; r - n > 1;) {
              let c = (r + n) >> 1;
              this.dots[c].d <= e ? (n = c) : (r = c);
            }
            let s = this.dots[n],
              a = this.dots[r],
              o = a.d - s.d,
              d = N((e - s.d) / o),
              l = t / o;
            return vt(pe(s.x, a.x, d) - (a.y - s.y) * l, pe(s.y, a.y, d) + (a.x - s.x) * l);
          }
          closest(e) {
            let t = 1 / 0,
              n = 0;
            for (let r = 1; r < this.dots.length; r++) {
              let s = this.dots[r - 1],
                a = this.dots[r],
                o = a.x - s.x,
                d = a.y - s.y,
                l = N(((e.x - s.x) * o + (e.y - s.y) * d) / (o * o + d * d)),
                c = (e.x - s.x - l * o) ** 2 + (e.y - s.y - l * d) ** 2;
              c < t && ((t = c), (n = pe(s.d, a.d, l)));
            }
            return { ...this.at(n), d: n };
          }
        }));
      Jt = (i, ...e) => ({ title: i, groups: e });
      ((Ob = [
        [0, 306],
        [140, 302],
        [227, 142],
        [422, 115],
        [467, 262],
        [323, 435],
        [439, 510],
        [639, 478],
        [647, 229],
        [772, 166],
        [846, 304],
        [974, 306],
      ]),
        (V1 = [
          [480, 318],
          [620, 318],
          [698, 470],
          [836, 425],
          [832, 280],
          [973, 248],
        ]),
        (Q1 = [
          [676, 300],
          [782, 320],
          [854, 169],
          [969, 171],
        ]),
        (Ku = [
          [710, 325],
          [778, 198],
          [861, 312],
          [976, 313],
        ]),
        (Ea = [
          Vl(
            'Grahovo',
            'I',
            'Početak jula 1876.',
            'Sačuvaj prilaz selu.',
            'S Grahova su crnogorski bataljoni krenuli prema Hercegovini. Na putu su im se pridružili hercegovački ustanici.',
            225,
            [Ob],
            [
              [248, 286],
              [365, 209],
              [133, 413],
              [484, 385],
              [292, 529],
              [557, 152],
              [733, 335],
              [752, 498],
            ],
            [808, 248],
            [
              Jt('Izvidnica', [0, 'line', 7, 1.18]),
              Jt('U trku', [0, 'line', 4], [0, 'scout', 6, 0.68]),
              Jt('Zbijeni redovi', [0, 'line', 9, 0.57], [0, 'guard', 2, 1.1], [0, 'scout', 4]),
              Jt('Garda', [0, 'guard', 3], [0, 'line', 6, 0.63], [0, 'guard', 2], [0, 'scout', 5, 0.51]),
              Jt(
                'Pod barjakom',
                [0, 'standard', 1],
                [0, 'guard', 4, 0.84],
                [0, 'line', 10, 0.48],
                [0, 'scout', 7, 0.58],
                [0, 'guard', 2],
              ),
            ],
          ),
          Vl(
            'Bišina',
            'II',
            'Jul 1876.',
            'Zadrži oba prilaza mostu.',
            'Poslije neuspjeha kod Bišine, nedaleko od Nevesinja, Sjeverni odred povukao se prema crnogorskoj granici.',
            285,
            [
              [[0, 146], [167, 134], [293, 269], [322, 107], [441, 125], ...V1],
              [[0, 469], [148, 467], [230, 330], [324, 505], [455, 465], ...V1],
            ],
            [
              [148, 249],
              [331, 356],
              [379, 226],
              [272, 537],
              [594, 197],
              [595, 438],
              [741, 325],
              [839, 539],
              [846, 125],
            ],
            [562, 318],
            [
              Jt('Dvije staze', [0, 'line', 7, 1.08], [1, 'line', 7, 1, 1.5]),
              Jt('Brza smjena', [1, 'scout', 8, 0.75], [0, 'guard', 3, 1.6, 0.8], [0, 'line', 5]),
              Jt(
                'Prvi konjanici',
                [0, 'horse', 3, 1.9],
                [1, 'line', 10, 0.76, 0.8],
                [0, 'scout', 6, 0.68],
              ),
              Jt(
                'Prolaz kroz šumu',
                [1, 'standard', 1],
                [0, 'guard', 5, 1.25],
                [1, 'line', 11, 0.64],
                [0, 'horse', 3, 1.15],
              ),
              Jt(
                'S obje strane',
                [0, 'horse', 5, 1.05],
                [1, 'guard', 5, 1.15],
                [1, 'scout', 9, 0.48],
                [0, 'line', 8, 0.6],
              ),
              Jt(
                'Preko mosta',
                [1, 'guard', 5, 0.95],
                [0, 'standard', 1],
                [0, 'line', 12, 0.6],
                [1, 'horse', 5, 1],
                [0, 'guard', 4],
                [1, 'scout', 5],
              ),
            ],
          ),
          Vl(
            'Vrbica',
            'III',
            '27. jul 1876. · Predveče',
            'Odbrani logor prije svitanja.',
            'Uoči bitke crnogorski borci i hercegovački ustanici okupili su se kod sela Vrbice. Osmanska vojska stigla je u Bileću.',
            315,
            [
              [[0, 184], [178, 162], [267, 366], [466, 382], [421, 129], [595, 126], ...Q1],
              [[0, 460], [201, 481], [295, 272], [394, 205], [521, 493], [702, 482], ...Q1],
            ],
            [
              [113, 303],
              [271, 158],
              [365, 304],
              [378, 491],
              [535, 256],
              [592, 372],
              [692, 134],
              [801, 444],
              [911, 308],
            ],
            [696, 301],
            [
              Jt('U sumrak', [0, 'line', 7, 0.76], [1, 'scout', 7, 0.84, 0.85], [0, 'guard', 2]),
              Jt(
                'Noćna straža',
                [1, 'guard', 5, 1.2],
                [0, 'horse', 4, 1.55],
                [1, 'line', 6, 0.75],
                [0, 'scout', 5, 0.6],
              ),
              Jt(
                'Osmanski barjaci',
                [0, 'standard', 1],
                [1, 'standard', 1, 1, 2],
                [0, 'line', 10, 0.62],
                [1, 'line', 11, 0.58],
                [0, 'horse', 3],
              ),
              Jt(
                'Konjica',
                [1, 'horse', 6, 1.18],
                [0, 'guard', 6, 1.12],
                [0, 'scout', 8, 0.48],
                [1, 'horse', 3, 0.92],
              ),
              Jt(
                'Među borovima',
                [0, 'line', 14, 0.53],
                [1, 'guard', 6, 1.07, 1],
                [0, 'standard', 2, 1.3],
                [1, 'horse', 5, 1.08],
                [0, 'guard', 4],
              ),
              Jt(
                'Pred zoru',
                [0, 'guard', 6, 0.84],
                [1, 'horse', 6, 1.4],
                [1, 'scout', 10, 0.48],
                [0, 'horse', 4, 0.87],
                [0, 'guard', 4],
              ),
              Jt(
                'Napad na logor',
                [1, 'guard', 5, 0.9],
                [0, 'standard', 2, 1.6],
                [0, 'guard', 7, 0.84],
                [1, 'standard', 1],
                [1, 'line', 12, 0.48],
                [0, 'horse', 6, 0.99],
                [1, 'horse', 5, 0.96],
              ),
            ],
          ),
          Vl(
            'Vučji do',
            'IV',
            '28. jul 1876. · Jutro',
            'Izdrži osam talasa i sačuvaj barjak.',
            'Na Vučjem dolu crnogorska vojska i hercegovački ustanici pod vođstvom knjaza Nikole odnijeli su pobjedu. Velji rat trajao je do 1878. godine.',
            365,
            [
              [[0, 112], [170, 105], [310, 247], [363, 99], [609, 122], ...Ku],
              [[0, 306], [168, 309], [327, 432], [479, 238], [569, 308], ...Ku],
              [[0, 499], [179, 503], [284, 392], [452, 496], [621, 482], ...Ku],
            ],
            [
              [126, 209],
              [129, 406],
              [280, 96],
              [314, 305],
              [428, 188],
              [509, 383],
              [578, 223],
              [705, 502],
              [820, 410],
              [878, 142],
            ],
            [730, 282],
            [
              Jt(
                'Tri pravca',
                [0, 'line', 7, 1.09],
                [1, 'line', 6, 0.97, 2.1],
                [2, 'scout', 7, 0.83, 1],
                [1, 'guard', 2],
              ),
              Jt(
                'Prvi pritisak',
                [0, 'scout', 6, 0.8],
                [1, 'guard', 5, 1.3],
                [2, 'horse', 5, 1.28, 0.92],
                [0, 'line', 6, 0.7],
                [1, 'scout', 5, 0.68],
              ),
              Jt(
                'Na visoravni',
                [0, 'guard', 6, 1.23],
                [1, 'standard', 2, 1.8],
                [1, 'line', 9, 0.69],
                [2, 'line', 10, 0.83],
                [0, 'horse', 3],
              ),
              Jt(
                'Konjanici iz doline',
                [0, 'horse', 6, 1.27],
                [1, 'horse', 5, 1.06, 1.65],
                [2, 'horse', 6, 1.06, 3.2],
                [1, 'guard', 5],
              ),
              Jt(
                'Zastave u dimu',
                [2, 'standard', 2, 1.25],
                [2, 'line', 12, 0.58],
                [1, 'guard', 7, 1.05],
                [0, 'line', 10, 0.67],
                [1, 'horse', 4],
                [0, 'guard', 4],
              ),
              Jt(
                'Juriš garde',
                [0, 'guard', 7, 1.03],
                [1, 'guard', 6, 1.12, 0.7],
                [2, 'guard', 6, 1.08, 1],
                [0, 'scout', 8, 0.51],
                [1, 'horse', 6, 0.8],
                [2, 'line', 6, 0.59],
              ),
              Jt(
                'Obruč',
                [0, 'standard', 2],
                [1, 'horse', 7, 1.19],
                [2, 'standard', 2, 1.3],
                [0, 'guard', 7, 0.91],
                [2, 'guard', 7, 0.91],
                [1, 'line', 10, 0.48],
                [0, 'horse', 5, 1.3],
                [2, 'horse', 5, 1.1],
              ),
              Jt(
                'Zapovjednik',
                [0, 'guard', 5, 1.17],
                [1, 'line', 7, 0.67],
                [2, 'guard', 5, 1.2],
                [1, 'chief', 1, 1, 1.2],
                [0, 'horse', 6, 1.1],
                [2, 'standard', 1],
                [2, 'horse', 5, 1.15],
                [1, 'guard', 7, 0.85],
                [2, 'scout', 7, 0.57],
                [0, 'line', 10, 0.49],
              ),
            ],
          ),
        ]),
        (Xo = {
          line: {
            name: 'Pješak',
            hp: 65,
            speed: 65,
            reward: 9,
            cost: 1,
            hit: 9,
            info: 'Napreduje u velikim grupama.',
          },
          scout: {
            name: 'Izviđač',
            hp: 43,
            speed: 108,
            reward: 7,
            cost: 1,
            hit: 6,
            info: 'Brz i lak. Zvonik ga usporava.',
          },
          guard: {
            name: 'Gardista',
            hp: 170,
            speed: 49,
            reward: 14,
            cost: 2,
            hit: 18,
            info: 'Otporniji na kule. Zadrži ga kod gradine.',
          },
          horse: {
            name: 'Konjanik',
            hp: 123,
            speed: 121,
            reward: 13,
            cost: 2,
            hit: 21,
            info: 'Juri prema barjaku. Zaustavi ga pojačanjem.',
          },
          standard: {
            name: 'Barjaktar',
            hp: 152,
            speed: 55,
            reward: 15,
            cost: 2,
            hit: 12,
            info: 'Ubrzava obližnje osmanske jedinice.',
          },
          chief: {
            name: 'Zapovjednik',
            hp: 1990,
            speed: 46,
            reward: 110,
            cost: 20,
            hit: 64,
            info: 'Ako se probije do barjaka, bitka je izgubljena.',
          },
        }));
    });
// ---- game.js 3483-4068: Zo perks, Xl: steering helpers + base battle class jl
  var t0,
    xr,
    Zo = ie(() => {
      'use strict';
      Kn();
      ((t0 = ['coins', 'stone', 'hearts', 'time']),
        (xr = () => ({ coins: 0, stone: 0, hearts: 0, time: 0 })));
    });
  function tm(i, e, t) {
    return {
      x: e.x,
      y: e.y,
      id: i,
      hp: t,
      max: t,
      swing: 0,
      hurt: 0,
      run: 0,
      stride: 0,
      faceX: 1,
      faceY: 0,
      rest: 0,
      fighting: !1,
    };
  }
  function nm(i, e) {
    let t = i.swing;
    return (
      (i.rest = Math.max(0, i.rest - e)),
      (i.swing = Math.max(0, i.swing - e)),
      (i.hurt = Math.max(0, i.hurt - e)),
      (i.run *= 0.7659283383646487),
      (i.fighting = !1),
      t > im && i.swing <= im
    );
  }
  function n0(i, e) {
    let t = tt(e, i);
    t < 0.1 || ((i.faceX = (e.x - i.x) / t), (i.faceY = (e.y - i.y) / t));
  }
  function rm(i, e) {
    let t = tt(i, e);
    t && (n0(i, e), (i.stride += t), (i.x = e.x), (i.y = e.y), (i.run = 1));
  }
  function i0(i, e, t, n, r = 0) {
    let s = tt(i, e);
    if (s <= r + 0.2) return;
    let a = N((s - r) / 19, 0.32, 1),
      o = Math.min(s - r, t * n * a) / s;
    rm(i, vt(i.x + (e.x - i.x) * o, i.y + (e.y - i.y) * o));
  }
  var ai,
    em,
    lL,
    Nl,
    cL,
    r0,
    qn,
    hL,
    im,
    jl,
    Xl = ie(() => {
      'use strict';
      Ut();
      Kn();
      Zo();
      ((ai = 1 / 60),
        (em = 20),
        (lL = ['tower', 'company', 'keep', 'bell']),
        (Nl = {
          tower: {
            name: 'Kula',
            short: 'Brz napad',
            detail: 'Brzo pogađa po jednog protivnika.',
            price: [70, 95, 150],
            range: [190, 214, 238],
            damage: [23, 40, 63],
            period: [0.75, 0.68, 0.59],
          },
          company: {
            name: 'Četa',
            short: 'Zadržava',
            detail: 'Borci izlaze na put i zadržavaju protivnike. Mjesto okupljanja možeš pomjeriti.',
            price: [80, 105, 140],
            range: [185, 210, 244],
            damage: [13, 20, 28],
            period: [0.98, 0.88, 0.8],
          },
          keep: {
            name: 'Gradina',
            short: 'Po grupi',
            detail: 'Udarcem u zemlju pogađa cijelu grupu.',
            price: [115, 145, 195],
            range: [179, 206, 226],
            damage: [47, 79, 115],
            period: [2.32, 2.08, 1.87],
          },
          bell: {
            name: 'Zvonik',
            short: 'Usporava',
            detail: 'Zvuk zvona usporava i slabi sve protivnike u dometu.',
            price: [95, 110, 165],
            range: [147, 172, 191],
            damage: [7, 12, 19],
            period: [1.72, 1.59, 1.43],
          },
        }),
        (cL = { aid: 24, slide: 32 }),
        (r0 = [0.34, 0.46, 0.55]),
        (qn = (i, e, t) => {
          let n = Nl[i],
            r = e - 1;
          return {
            range: n.range[r],
            damage: Math.round(n.damage[r] * (i === 'company' ? 1 : 1 + 0.06 * t.stone)),
            period: n.period[r],
          };
        }),
        (hL = vt(0, 0)));
      im = 0.405 - 0.15;
      jl = class {
        stage;
        field;
        endless;
        perks;
        mode = 'plan';
        cash;
        hp = em;
        score = 0;
        kills = 0;
        wave = 0;
        cleared = 0;
        time = 0;
        countdown = 0;
        span = 1;
        flash = 0;
        powers = { aid: 0, slide: 0 };
        bases;
        enemies = [];
        friends = [];
        shots = [];
        hero;
        future = [];
        emit;
        #t = 0;
        #e;
        #i = 0;
        constructor(e = 0, t = xr(), n = !1, r = () => {}) {
          ((this.stage = e),
            (this.field = Ea[e]),
            (this.endless = n),
            (this.perks = { ...t }),
            (this.emit = r),
            (this.cash = this.field.money + 25 * t.coins),
            (this.bases = this.field.sites.map(() => null)),
            (this.#e = Qe(1876 + e * 407)));
          let s = Rs(this.field.roads, this.field.start);
          ((this.hero = this.addFriend('hero', s, s, 0, null)), (this.hero.faceX = -1));
        }
        stream() {
          return { seed: this.#e.state(), sequence: this.#t };
        }
        restoreStream(e, t) {
          ((this.#e = Qe(e)), (this.#t = t));
        }
        get over() {
          return this.mode === 'lost' || this.mode === 'won';
        }
        get stars() {
          return this.mode === 'won' ? 1 + +(this.hp >= 14) + +(this.hp === em) : 0;
        }
        get last() {
          return !this.endless && this.wave >= this.field.waves.length;
        }
        get available() {
          return !this.over && !this.last && this.future.length === 0;
        }
        get reward() {
          return this.available && this.wave > 0 ? Math.ceil(this.countdown * 1.7) : 0;
        }
        get priceFactor() {
          return this.mode === 'plan' ? 1 : 0.7;
        }
        get boss() {
          return this.enemies.find((e) => e.kind === 'chief' && e.hp > 0);
        }
        get exit() {
          return this.field.roads[0].dots.at(-1);
        }
        get upcoming() {
          return this.last ? null : Z1(this.stage, this.wave);
        }
        refund(e) {
          return Math.round(e.spent * this.priceFactor);
        }
        cooldown(e) {
          return cL[e] * (1 - 0.1 * this.perks.time);
        }
        tap(e) {
          return Rs(this.field.roads, e, 42);
        }
        call() {
          if (!this.available) return !1;
          let e = this.upcoming,
            t = this.reward;
          ((this.cash += t), (this.score += t * 4), (this.mode = 'active'), this.wave++);
          let n = X1(e);
          return (
            (this.future = n.map((r) => ({ ...r, time: this.time + 0.38 + r.time, wave: this.wave }))),
            (this.span = this.countdown = n.at(-1).time + 11.8 + Math.max(0, 3 - this.stage)),
            this.emit('start', this.field.roads[n[0].road].dots[0], t),
            !0
          );
        }
        build(e, t) {
          return this.construct(e, t, Nl[t]?.price[0]);
        }
        construct(e, t, n) {
          if (this.over || !this.field.sites[e] || this.bases[e] || !lL.includes(t)) return !1;
          let r = this.field.sites[e];
          if (this.cash < n) return !1;
          this.cash -= n;
          let s = {
            ...r,
            index: e,
            kind: t,
            level: 1,
            spent: n,
            cd: 0,
            kick: 0,
            born: this.time,
            priority: 'first',
            flag: this.tap(r),
            hits: 0,
          };
          return ((this.bases[e] = s), t === 'company' && this.muster(s), this.emit('build', s, -n), !0);
        }
        upgrade(e) {
          let t = this.bases[e];
          return t ? this.improve(e, Nl[t.kind].price[t.level]) : !1;
        }
        improve(e, t) {
          let n = this.bases[e];
          return !n || this.over || n.level >= 3 || t > this.cash
            ? !1
            : ((this.cash -= t),
              (n.spent += t),
              n.level++,
              (n.born = this.time),
              (n.cd = 0),
              n.kind === 'company' && this.muster(n),
              this.emit('upgrade', n, -t),
              !0);
        }
        sell(e) {
          let t = this.bases[e];
          if (!t || this.over) return !1;
          let n = this.refund(t);
          return (
            (this.cash += n),
            (this.bases[e] = null),
            (this.friends = this.friends.filter((r) => r.base !== t)),
            this.emit('sell', t, n),
            !0
          );
        }
        order(e, t, n = -1) {
          if (this.over) return !1;
          let r = this.tap(t);
          if (e === 'rally') {
            let s = this.bases[n];
            if (!s || s.kind !== 'company' || tt(s, r) > qn(s.kind, s.level, this.perks).range)
              return !1;
            s.flag = r;
            for (let a of this.friends)
              a.base === s && this.direct(a, this.formation(r, a.slot, s.level + 1));
          } else if (e === 'hero') {
            if (this.hero.hp <= 0) return !1;
            this.direct(this.hero, r);
          } else {
            if (this.mode !== 'active' || this.powers[e] > 0) return !1;
            if (((this.powers[e] = this.cooldown(e)), e === 'aid'))
              for (let s = 0; s < 3; s++) {
                let a = this.formation(r, s, 3),
                  o = this.addFriend('reserve', vt(r.x - 30 + s * 20, r.y + 30), a, s, null);
                o.expires = this.time + 13;
              }
            else
              for (let s = 0; s < 5; s++) {
                let a = s * Math.PI * 0.5,
                  o = s === 0 ? r : vt(r.x + [0, 0, -48, 0, 48][s], r.y + [0, 48, 0, -48, 0][s]);
                this.shots.push({
                  kind: 'slide',
                  from: vt(o.x + 33, o.y - 22),
                  to: o,
                  enemy: null,
                  time: 0,
                  duration: 0.33 + s * 0.115,
                  damage: (s === 0 ? 110 : 32) + this.stage * 5,
                  radius: s === 0 ? 108 : 82,
                  source: null,
                });
              }
          }
          return (this.emit('order', r, e === 'slide' ? 108 : e === 'aid' ? 55 : 29), !0);
        }
        direct(e, t) {
          ((e.home = t), (e.foe = null), (e.moving = !0), (e.swing = 0));
        }
        formation(e, t, n) {
          let r = this.tap(e);
          return this.field.roads[r.road].at(r.d + (t - (n - 1) / 2) * 25, t % 2 ? 10 : -10);
        }
        soldierHP(e, t) {
          return Math.round(
            (e === 'hero'
              ? 250 + this.stage * 42
              : e === 'reserve'
                ? 108 + this.stage * 14
                : 75 + t * 31) *
              (1 + this.perks.hearts * 0.2),
          );
        }
        addFriend(e, t, n, r, s) {
          let a = s?.level ?? 1,
            o = {
              ...tm(++this.#t, t, this.soldierHP(e, a)),
              role: e,
              base: s,
              slot: r,
              home: n,
              foe: null,
              level: a,
              expires: 1 / 0,
              ready: 0,
              moving: !0,
            };
          return (this.friends.push(o), o);
        }
        muster(e) {
          for (let t = 0; t <= e.level; t++) {
            let n = this.formation(e.flag, t, e.level + 1),
              r = this.friends.find((s) => s.base === e && s.slot === t);
            r
              ? ((r.level = e.level),
                (r.hp = r.max = this.soldierHP('ally', e.level)),
                (r.ready = 0),
                (r.home = n))
              : this.addFriend('ally', e, n, t, e);
          }
        }
        spawn(e) {
          let { kind: t, road: n, wave: r } = e,
            s = this.field.roads[n],
            a = Xo[t],
            o = Math.max(0, r - this.field.waves.length),
            d = (1 + [0, 0.36, 0.72, 0.8][this.stage] + (r - 1) * 0.095) * detPow158(1 + 0.17 * o),
            l = (this.#e() - 0.5) * 21,
            h = {
              ...tm(++this.#t, s.at(0, l), Math.round(a.hp * d)),
              kind: t,
              road: n,
              wave: r,
              lane: l,
              d: 0,
              speed: a.speed * (0.96 + 0.08 * this.#e()),
              remaining: s.length,
              slow: 0,
              strength: 0,
              stun: 0,
              waiting: 0,
              inspired: !1,
              marked: 0,
            };
          (this.enemies.push(h), t === 'chief' && this.emit('boss', h, 0));
        }
        damage(e, t, n = null) {
          if (
            !(e.hp <= 0) &&
            (e.kind === 'guard' && n?.kind === 'tower' && (t = Math.round(t * 0.64)),
            n && (n.hits += Math.min(t, e.hp)),
            (e.hp -= t),
            (e.hurt = 0.15),
            e.hp <= 0)
          ) {
            let r = Xo[e.kind].reward;
            (this.kills++, (this.cash += r), (this.score += r * 5), this.emit('fall', e, r));
          }
        }
        moveFriend(e, t) {
          if (e.expires <= this.time) return;
          if (e.hp <= 0) {
            if (e.ready > this.time) return;
            let c = e.base ?? e.home;
            ((e.x = c.x),
              (e.y = c.y),
              (e.hp = e.max),
              (e.moving = !0),
              (e.rest = 0),
              this.emit('revive', e, e.role === 'hero' ? 1 : 0));
          }
          let n = nm(e, t),
            r = e.role === 'hero',
            s = r ? 235 : 155;
          if (e.moving) {
            if ((i0(e, e.home, s, t), tt(e, e.home) > 6)) return;
            ((e.moving = !1), (e.faceX = -1), (e.faceY = 0));
          }
          let a = r ? 96 : 70;
          if ((e.foe && (e.foe.hp <= 0 || tt(e.home, e.foe) > a + 18) && (e.foe = null), !e.foe)) {
            let c = 1 / 0;
            for (let h of this.enemies) {
              if (h.hp <= 0 || tt(e.home, h) > a) continue;
              let f =
                (this.friends.some((m) => m !== e && m.foe === h) ? 100 : 0) +
                tt(e, h) +
                0.013 * h.remaining;
              f < c && ((c = f), (e.foe = h));
            }
          }
          let o = e.foe;
          if (!o) {
            (i0(e, e.home, s * 0.74, t, 2),
              tt(e, e.home) < 3 && ((e.faceX = -1), (e.faceY = 0)),
              e.rest <= 0 && (e.hp = Math.min(e.max, e.hp + e.max * t * 0.064)));
            return;
          }
          let d = o.kind === 'horse' || o.kind === 'chief' ? 25 : 20;
          if (tt(e, o) > d + 2) {
            i0(e, o, s, t, d);
            return;
          }
          (n0(e, o), (e.fighting = !0));
          let l = Nl.company;
          (n &&
            (this.damage(
              o,
              r ? 39 + this.stage * 6 : e.base ? l.damage[e.level - 1] : 20 + this.stage * 3,
              e.base,
            ),
            this.emit('swing', o, r ? 1 : 0)),
            e.rest <= 0 &&
              ((e.rest = r ? 0.67 : e.base ? l.period[e.level - 1] : 0.8), (e.swing = 0.405)));
        }
        moveEnemy(e, t, n) {
          if (e.hp <= 0) return;
          let r = nm(e, t);
          if (
            ((e.stun = Math.max(0, e.stun - t)),
            (e.slow = Math.max(0, e.slow - t)),
            e.slow || (e.strength = 0),
            e.stun > 0)
          )
            return;
          e.inspired = n.some((l) => l !== e && l.hp > 0 && tt(l, e) < 108);
          let s = e.kind === 'chief',
            a = this.friends.find((l) => l.hp > 0 && l.fighting && l.foe === e);
          if (a) {
            if (
              ((e.fighting = !0),
              n0(e, a),
              e.rest <= 0 && ((e.rest = s ? 0.88 : 1.12), (e.swing = 0.405)),
              r &&
                ((a.hp -= Math.round(Xo[e.kind].hit * (1 + this.stage * 0.12))),
                (a.hurt = 0.18),
                a.hp <= 0 &&
                  ((a.ready = this.time + (a.role === 'hero' ? 10 : 6)),
                  (a.foe = null),
                  (a.fighting = !1),
                  a.role === 'reserve' && (a.expires = 0),
                  this.emit('hurt', a, a.role === 'hero' ? 1 : 0))),
              (e.waiting += t),
              !s || e.waiting < 2.25)
            )
              return;
          } else e.waiting = 0;
          let o = e.speed * (1 - e.strength * (s ? 0.45 : 1)) * (e.inspired ? 1.21 : 1);
          e.d += o * t;
          let d = this.field.roads[e.road];
          if (((e.remaining = d.length - e.d), rm(e, d.at(e.d, e.lane)), e.remaining <= 0)) {
            e.hp = 0;
            let l = Xo[e.kind].cost;
            ((this.hp = Math.max(0, this.hp - l)), (this.flash = 0.44), this.emit('alert', e, -l));
          }
        }
        fire(e, t) {
          if (
            ((e.kick = Math.max(0, e.kick - t)),
            e.kind === 'company' || ((e.cd = Math.max(0, e.cd - t)), e.cd > 0))
          )
            return;
          let { range: n, damage: r, period: s } = qn(e.kind, e.level, this.perks),
            a = null,
            o = 1 / 0;
          for (let u of this.enemies)
            if (!(u.hp <= 0 || tt(u, e) > n))
              if (e.kind === 'bell')
                ((u.slow = s + 0.4),
                  (u.strength = Math.max(u.strength, r0[e.level - 1])),
                  this.damage(u, r, e),
                  (a = u));
              else {
                if (e.kind === 'tower' && u.hp <= u.marked) continue;
                let f = e.priority === 'strong' ? -(u.hp - u.marked) : u.remaining;
                f < o && ((a = u), (o = f));
              }
          if (!a) return;
          if (((e.cd = s), (e.kick = 0.26), e.kind === 'bell')) {
            this.emit('ring', e, n);
            return;
          }
          let d = e.kind === 'tower',
            l = d ? 0.1 + tt(e, a) / 1780 : 0.43 + tt(e, a) / 1410,
            c = a.fighting || a.stun > 0 ? 0 : l * a.speed * (1 - a.strength),
            h = this.field.roads[a.road].at(a.d + c, a.lane);
          (d && (a.marked += r),
            this.shots.push({
              from: e,
              to: h,
              enemy: d ? a : null,
              kind: e.kind,
              time: 0,
              duration: l,
              damage: r,
              radius: d ? 0 : 60 + e.level * 7,
              source: e,
            }));
        }
        impact(e) {
          let t = e.enemy;
          if (t)
            ((t.marked -= e.damage),
              t.hp > 0 && (this.damage(t, e.damage, e.source), this.emit('hit', t, 0)));
          else {
            let n = e.kind === 'slide';
            for (let r of this.enemies)
              tt(r, e.to) > e.radius ||
                (this.damage(r, e.damage, e.source),
                n && (r.stun = Math.max(r.stun, r.kind === 'chief' ? 0.08 : 0.36)));
            this.emit('boom', e.to, e.radius);
          }
        }
        frame(e) {
          for (this.#i += N(e, 0, 0.25); this.#i >= ai;) (this.step(), (this.#i -= ai));
        }
        step() {
          if (this.over) return;
          if (((this.time += ai), (this.flash = Math.max(0, this.flash - ai)), this.mode === 'active')) {
            for (
              this.last ||
              ((this.countdown = Math.max(0, this.countdown - ai)), this.countdown === 0 && this.call());
              this.future.length && this.future[0].time <= this.time;
            )
              this.spawn(this.future.shift());
            for (let t of ['aid', 'slide'])
              this.powers[t] <= 0 ||
                ((this.powers[t] = Math.max(0, this.powers[t] - ai)),
                this.powers[t] === 0 && this.emit('ready', hL, t === 'aid' ? 0 : 1));
          }
          this.friends = this.friends.filter((t) => t.expires > this.time);
          for (let t of this.friends) this.moveFriend(t, ai);
          if (this.mode === 'plan') return;
          for (let t of this.bases) t && this.fire(t, ai);
          for (let t = this.shots.length - 1; t >= 0; t--) {
            let n = this.shots[t];
            ((n.time += ai), !(n.time < n.duration) && (this.impact(n), this.shots.splice(t, 1)));
          }
          let e = this.enemies.filter((t) => t.kind === 'standard');
          for (let t of this.enemies) if ((this.moveEnemy(t, ai, e), this.hp <= 0)) break;
          if (((this.enemies = this.enemies.filter((t) => t.hp > 0)), this.hp <= 0)) {
            ((this.mode = 'lost'), this.emit('end', this.exit, 0));
            return;
          }
          (!this.future.length &&
            !this.enemies.length &&
            (this.countdown = Math.min(this.countdown, 4.5)),
            (this.cleared = (this.enemies[0]?.wave ?? this.future[0]?.wave ?? this.wave + 1) - 1),
            this.last &&
              !this.future.length &&
              !this.enemies.length &&
              ((this.mode = 'won'),
              (this.score += this.hp * 45),
              this.emit('end', this.exit, this.stars)));
        }
      };
    });
// ---- game.js 4642-4892: Gr: towers wi, heroes oi, schools Yl, perks Ia
  var wi,
    oi,
    Yl,
    Ia,
    Gr = ie(() => {
      'use strict';
      ((wi = [
        {
          title: ['Kula', 'Tower'],
          role: ['Brz napad', 'Rapid fire'],
          shape: 'tower',
          cost: [70, 95, 150],
          range: 190,
          description: [
            'Prati najbližeg protivnika do cilja. Dodirni za promjenu prioriteta.',
            'Tracks the nearest threat to the gate. Tap a built tower to change its priority.',
          ],
          forks: [
            { name: ['Stražara', 'Sentry'], tip: ['Dva brza pogotka.', 'Two rapid strikes.'] },
            {
              name: ['Vidikovac', 'Lookout'],
              tip: ['Duži domet i dvostruki udar.', 'Long range and double impact.'],
            },
          ],
        },
        {
          title: ['Četa', 'Company'],
          role: ['Zadržava', 'Blocks'],
          shape: 'company',
          cost: [80, 105, 140],
          range: 185,
          description: [
            'Čuva put oko znaka. Promijeni mjesto okupljanja po potrebi.',
            'Guards the rally point. Move it to another stretch of road when needed.',
          ],
          forks: [
            {
              name: ['Pobratimi', 'Brotherhood'],
              tip: ['Dvostruka snaga odbrane.', 'Twice the health.'],
            },
            {
              name: ['Izviđači', 'Pathfinders'],
              tip: ['Brže stižu i češće djeluju.', 'Move and act faster.'],
            },
          ],
        },
        {
          title: ['Gradina', 'Keep'],
          role: ['Po grupi', 'Area'],
          shape: 'keep',
          cost: [115, 145, 195],
          range: 179,
          description: [
            'Jedan udar zahvata grupu. Najbolje radi uz četu.',
            'Hits a group at once. Pair it with a company.',
          ],
          forks: [
            {
              name: ['Potres', 'Quake'],
              tip: ['Zaustavlja grupu na tren.', 'Briefly stuns the group.'],
            },
            {
              name: ['Lavina', 'Avalanche'],
              tip: ['Širi udar i više štete.', 'Larger, heavier impacts.'],
            },
          ],
        },
        {
          title: ['Zvonik', 'Belfry'],
          role: ['Usporava', 'Slows'],
          shape: 'bell',
          cost: [95, 110, 165],
          range: 147,
          description: [
            'Usporava i otkriva. Obližnje kule bolje vide kroz maglu i u mraku.',
            'Slows and reveals. Nearby buildings see through fog and darkness.',
          ],
          forks: [
            {
              name: ['Jeka', 'Echo'],
              tip: ['Usporava na širem prostoru.', 'Slows across a wider area.'],
            },
            {
              name: ['Otkucaj', 'Chime'],
              tip: ['Pogađa tri puta jače.', 'Each ring hits three times as hard.'],
            },
          ],
        },
        {
          title: ['Sokolana', 'Falconry'],
          role: ['Lov iz visine', 'Hunter'],
          shape: 'tower',
          cost: [135, 125, 180],
          range: 236,
          description: [
            'Soko prelijeće dug put i bira najjačeg u grupi.',
            'A long-ranging falcon seeks the strongest member of a group.',
          ],
          forks: [
            {
              name: ['Par sokola', 'Pair'],
              tip: ['Drugi soko bira drugu metu.', 'A second falcon seeks a second target.'],
            },
            {
              name: ['Orao', 'Eagle'],
              tip: ['Dvostruka snaga i duži domet.', 'Double strength and longer reach.'],
            },
          ],
        },
        {
          title: ['Zdenac', 'Well'],
          role: ['Liječi', 'Healing'],
          shape: 'bell',
          cost: [85, 90, 130],
          range: 164,
          description: [
            'Oporavlja borce i junaka. Posebno vrijedi po vrućini.',
            'Restores health to nearby allies. Especially effective in the heat.',
          ],
          forks: [
            {
              name: ['Vrelo', 'Spring'],
              tip: ['Budi pale borce ranije.', 'Revives nearby allies early.'],
            },
            { name: ['Travarka', 'Herbalist'], tip: ['Liječi dvostruko jače.', 'Doubles healing.'] },
          ],
        },
        {
          title: ['Kovačnica', 'Forge'],
          role: ['Podrška', 'Support'],
          shape: 'keep',
          cost: [115, 125, 165],
          range: 173,
          description: [
            'Ubrzava rad obližnjih kula, gradina i sokolana. Djeluje samo najjača.',
            'Speeds nearby towers, keeps and falconries. Only the strongest bonus applies.',
          ],
          forks: [
            { name: ['Mijeh', 'Bellows'], tip: ['Još brži rad.', 'A greater speed bonus.'] },
            {
              name: ['Žar', 'Embers'],
              tip: ['Jači pogoci u krugu.', 'Increases impact in its radius.'],
            },
          ],
        },
        {
          title: ['Pazar', 'Market'],
          role: ['Prihod', 'Income'],
          shape: 'company',
          cost: [95, 115, 145],
          range: 147,
          description: [
            'Donosi zlatnike dok traje talas. Samo jedan pazar po mapi.',
            'Earns gold during a wave. One market per map.',
          ],
          forks: [
            { name: ['Karavan', 'Caravan'], tip: ['Donosi zlato češće.', 'Brings gold more often.'] },
            {
              name: ['Moba', 'Gathering'],
              tip: ['Šalje dobrovoljce na put.', 'Sends volunteers to the road.'],
            },
          ],
        },
      ]),
        (oi = [
          {
            name: 'Vuk',
            from: ['Grahovo', 'Grahovo'],
            ability: ['Poklič', 'Rally'],
            tip: [
              'Oporavlja i ubrzava sve saborce na 7 sekundi.',
              'Restores all allies and boosts their speed for 7 seconds.',
            ],
            wait: 23,
            unlock: 0,
            color: '#bd3b24',
          },
          {
            name: 'Jela',
            from: ['Kuči', 'Kuči'],
            ability: ['Izvor', 'Renewal'],
            tip: [
              'Oživljava pale i obnavlja dva srca barjaka.',
              'Revives allies and restores two flag hearts.',
            ],
            wait: 34,
            unlock: 3,
            color: '#117571',
          },
          {
            name: 'Novak',
            from: ['Banjani', 'Banjani'],
            ability: ['Zastoj', 'Stillness'],
            tip: ['Zaustavlja čitav talas na tri sekunde.', 'Stops the whole wave for three seconds.'],
            wait: 25,
            unlock: 8,
            color: '#354e79',
          },
          {
            name: 'Milica',
            from: ['Rudine', 'Rudine'],
            ability: ['Krilati zov', 'Hawk call'],
            tip: [
              'Sokolovi prelijeću sve prolaze i obaraju najjače.',
              'Hawks sweep every road, striking the strongest foes.',
            ],
            wait: 27,
            unlock: 14,
            color: '#99621c',
          },
        ]),
        (Yl = [
          {
            name: ['Graditelji', 'Builders'],
            tip: ['Prvo poboljšanje svake zgrade košta 20 manje.', 'Each first upgrade costs 20 less.'],
          },
          {
            name: ['Čuvari', 'Wardens'],
            tip: ['Svaki preživljeni talas vraća jedno srce.', 'Restore one heart after each wave.'],
          },
          {
            name: ['Glasnici', 'Heralds'],
            tip: [
              'Dvostruka nagrada za rani poziv. Moći su spremne 20% ranije.',
              'Double early-wave rewards. Powers recharge 20% faster.',
            ],
          },
        ]),
        (Ia = [
          {
            id: 'coins',
            name: ['Zalihe', 'Supplies'],
            info: ['+25 zlata na početku', '+25 starting gold'],
          },
          {
            id: 'stone',
            name: ['Zidari', 'Masons'],
            info: ['+6% snage građevina', '+6% building power'],
          },
          {
            id: 'hearts',
            name: ['Sloga', 'Kinship'],
            info: ['+20% zdravlja boraca', '+20% ally health'],
          },
          {
            id: 'time',
            name: ['Hitrost', 'Swiftness'],
            info: ['10% brži oporavak moći', '10% quicker powers'],
          },
        ]));
    });
// ---- game.js 35005-35063: Lu: vows To, gu (p8/m8 = seal svg art)
  var To,
    gu,
    p8,
    m8,
    Lu = ie(() => {
      'use strict';
      ((To = [
        {
          name: ['Četiri ognjišta', 'Four hearths'],
          detail: [
            'U istom trenutku smiješ imati najviše četiri građevine.',
            'Have at most four buildings on the field at once.',
          ],
        },
        {
          name: ['Razni zanati', 'Many trades'],
          detail: [
            'Od svake vrste možeš podići samo jednu građevinu.',
            'Build only one of each kind at a time.',
          ],
        },
        {
          name: ['Bez smjene', 'No relief'],
          detail: [
            'Osloni se na svoju družinu. Pojačanje ne stiže.',
            'Your company stands alone. Recruits are unavailable.',
          ],
        },
        {
          name: ['Niski bedemi', 'Low walls'],
          detail: [
            'Građevine se mogu poboljšati samo do II stepena.',
            'Buildings may only reach tier II.',
          ],
        },
        {
          name: ['Mirna brda', 'Quiet hills'],
          detail: ['Sačuvaj put bez odrona.', 'Defend the road without rockfall.'],
        },
        {
          name: ['Posljednji bedem', 'Last redoubt'],
          detail: [
            'Čuvaj samo deset srca. Ni obnova ne prelazi tu granicu.',
            'Guard ten hearts. Healing cannot raise that limit.',
          ],
        },
      ]),
        (gu = (i) => i % To.length),
        (p8 = [
          'M30 13V47M13 30H47M18 18L42 42M18 42L42 18 M30 17a13 13 0 1 0 .01 0 M30 25a5 5 0 1 0 .01 0',
          'M12 41L29 16L36 26L40 21L49 41Z M22 28L26 30L30 26L35 30M39 29L31 41 M39 14v3',
          'M13 39V27Q30 13 47 27V39H41Q30 16 19 39Z M20 25L23 29M40 25L37 29M30 20V25M18 44Q24 40 30 44T42 44',
          'M18 37Q12 29 25 22Q24 29 29 29Q35 19 29 12Q48 23 41 37ZM25 37L30 29L34 37M21 46L39 40M21 40L39 46',
          'M22 45V14M23 17C30 10 35 24 45 16L43 32C33 39 30 24 23 31ZM14 45H31',
          'M20 45Q25 30 39 17M32 26Q33 12 44 14Q43 23 32 26M25 35Q34 25 43 33Q33 43 25 35M25 33Q12 25 23 16Q29 27 25 33',
          'M16 44L19 28H16V17H22V22H27V17H33V22H38V17H44V28H41L44 44H35V37A5 5 0 0 0 25 37V44ZM19 28H41',
        ]),
        (m8 = ['#276663', '#395370', '#246287', '#92281b', '#aa351c', '#416439', '#624662']));
    });
// ---- game.js 35064-35474: ng: chapters tg, maps ig 0-35
  var tg,
    ig,
    ng = ie(() => {
      'use strict';
      ((tg = [
        {
          name: ['Grahovo', 'Grahovo'],
          year: 1876,
          start: 0,
          end: 5,
          note: [
            'U julu 1876. Grahovo je mjesto okupljanja. Između njiva i sela vodi samo uzak drum.',
            'In July 1876 the column gathers at Grahovo. A narrow road links the fields and the village.',
          ],
        },
        {
          name: ['Crni kuk', 'Crni kuk'],
          year: 1876,
          start: 6,
          end: 11,
          note: [
            'Pristižu ustanici iz Hercegovine. Svi putevi vode ka istom barjaku.',
            'Volunteers arrive from Herzegovina. The winding roads meet at a single flag.',
          ],
        },
        {
          name: ['Bišina', 'Bišina'],
          year: 1876,
          start: 12,
          end: 17,
          note: [
            'Poslije Bišine, odred se povlači. Čuvaj prelaze dok se kolona ne vrati.',
            'After Bišina, the column turns back. Secure the crossings on the route home.',
          ],
        },
        {
          name: ['Vrbica', 'Vrbica'],
          year: 1876,
          start: 18,
          end: 23,
          note: [
            'Uveče 27. jula kod Vrbice se pale vatre. Glasnici stižu pred ponoć.',
            'Campfires burn near Vrbica on 27 July. Messengers arrive before midnight.',
          ],
        },
        {
          name: ['Vučji do', 'Vučji do'],
          year: 1876,
          start: 24,
          end: 29,
          note: [
            'Sviće 28. jul 1876. Na visoravni kraj Bileće počinje posljednja bitka ovog pohoda.',
            'Dawn on 28 July 1876. The final battle of this campaign begins near Bileća.',
          ],
        },
        {
          name: ['Grahovac', 'Grahovac'],
          year: 1858,
          start: 30,
          end: 32,
          note: [
            'Priča iz prošlosti. Na Grahovcu je u maju 1858. izvojevana važna pobjeda.',
            'A story from the past. A major victory was won at Grahovac in May 1858.',
          ],
        },
        {
          name: ['Nikšić', 'Nikšić'],
          year: 1877,
          start: 33,
          end: 35,
          note: [
            'Godinu poslije Vučjeg dola, Nikšić je u septembru 1877. prešao u crnogorske ruke.',
            'A year after Vučji do, Nikšić came under Montenegrin control in September 1877.',
          ],
        },
      ]),
        (ig = [
          [
            'Stari mlin',
            'Old mill',
            0,
            'sun',
            225,
            '0,264 165,264 235,114 446,114 434,434 663,493 760,295 981,295',
            'l sl ll lsll',
          ],
          [
            'Ograda',
            'Stone wall',
            0,
            'sun',
            235,
            '0,148 198,148 270,428 453,492 640,368 544,160 776,108 866,297 980,297',
            'ls ll lsl gl lsls',
          ],
          [
            'Pod lipom',
            'Under the lime tree',
            0,
            'rain',
            235,
            '0,323 157,323 207,485 393,473 393,132 637,104 792,194 667,425 980,419',
            'sl ll ssll gl slgl',
          ],
          [
            'Dvije njive',
            'Two fields',
            0,
            'wind',
            255,
            '0,396 132,398 266,142 436,106 577,331 413,453 677,525 840,201 980,198',
            'll hs lls gll hhsl',
          ],
          [
            'Karavanski put',
            'Caravan road',
            0,
            'heat',
            260,
            '0,222 198,209 286,102 404,236 270,470 554,473 572,156 763,147 809,357 980,357',
            'ls hl gll lhl lhgs sglh',
          ],
          [
            'Grahovo',
            'Grahovo',
            0,
            'sun',
            275,
            '0,301 145,304 226,145 405,105 484,254 315,449 466,503 641,444 654,211 801,145 857,308 980,308',
            'll lsl hsh lgl shgl bl',
            'ram',
          ],
          [
            'Kameni zub',
            'Stone tooth',
            3,
            'wind',
            270,
            '0,198 164,198 274,500 434,373 407,130 658,131 610,398 785,495 980,278',
            'sl llh slgs ghsl gfl',
          ],
          [
            'Raskršće',
            'Crossroads',
            3,
            'sun',
            290,
            '0,118 165,125 254,298 441,296 534,473 731,458 738,146 912,226 981,293|2:0,463 133,479',
            'll/s s/ll l/hsl gl/ls hl/gl fls/hl',
          ],
          [
            'Osoje',
            'Shadow slope',
            3,
            'mist',
            285,
            '0,444 158,441 260,110 434,155 509,360 300,471 587,512 781,92 980,190',
            'hsl slsl glgl fsll shgs ggshl',
          ],
          [
            'Zavala',
            'Hollow',
            0,
            'sun',
            300,
            '0,200 128,131 317,150 416,390 620,484 761,310 632,119 852,156 981,350|3:0,507 239,488',
            'ls/ls h/slh gs/ll hl/gsl gls/fl hfg/sh',
          ],
          [
            'Na buri',
            'Gale',
            3,
            'wind',
            300,
            '0,324 171,311 271,459 501,443 465,172 717,101 809,300 711,478 980,423|2:0,115 170,125',
            'hl/s lh/hs shh/gl gf/ll hh/ghl fsgh/lh',
          ],
          [
            'Crni kuk',
            'Crni kuk',
            3,
            'rain',
            320,
            '0,148 190,150 327,297 508,284 557,122 801,177 656,471 894,462 980,375|2:0,444 210,513',
            'll/ls hs/hl gls/fh gh/gs fgg/sh lhfl/hh b/ssl',
            'drummer',
          ],
          [
            'Vodenica',
            'Waterwheel',
            1,
            'sun',
            300,
            '0,394 190,438 222,133 397,110 466,318 622,318 706,149 861,187 764,448 980,407',
            'sll hlsh gfll shgl lfgh hsggs',
          ],
          [
            'Tri vrbe',
            'Three willows',
            1,
            'rain',
            310,
            '0,240 117,135 320,158 198,450 397,439 467,318 616,318 719,483 889,417 757,129 980,168',
            'gsl hllh gghl sfll hhgsl ghgfs',
          ],
          [
            'Zeleni vir',
            'Green pool',
            1,
            'mist',
            325,
            '0,142 162,122 308,276 469,318 620,318 705,112 905,183 762,464 981,461|2:0,441 187,466',
            'hl/ls gls/hl fg/ll slgh/hh gh/ggl hfg/lsl',
          ],
          [
            'Visoki most',
            'High bridge',
            1,
            'wind',
            325,
            '0,417 188,430 315,311 468,318 619,318 678,493 858,491 773,204 887,134 980,202|2:0,106 186,151',
            'sh/lh hh/sfl hgg/ls llh/ghh hfg/gll ghh/fgh',
          ],
          [
            'Klanac',
            'The narrows',
            1,
            'heat',
            335,
            '0,282 169,285 242,97 403,129 466,318 624,318 683,129 882,182 751,487 980,395|4:0,474 185,494 353,432',
            'sl/hl gls/hh hg/ffl lhgl/gsl ghl/hlg hhgs/fll hgl/gfg',
          ],
          [
            'Bišina',
            'Bišina',
            1,
            'mist',
            355,
            '0,131 155,117 241,286 455,318 625,318 701,490 881,405 736,167 897,109 980,213|2:0,457 172,483',
            'ls/llh gs/lhs hll/gg fgl/ghs hggh/hhl ghf/fgl b/hgl',
            'shade',
          ],
          [
            'Prvi logor',
            'First camp',
            2,
            'night',
            340,
            '0,213 210,162 114,412 380,474 488,233 628,94 792,182 659,439 980,394',
            'lslh ghls shhgl flgsl ggghl sshhgl fgghls',
          ],
          [
            'Straža',
            'Watchfire',
            2,
            'night',
            350,
            '0,124 212,103 321,292 478,383 718,383 651,130 885,207 868,466 980,472|2:0,468 130,371',
            'gs/lh hh/llh fg/gls slg/ghs lgh/fgh ghgs/gls hhgf/ghh',
          ],
          [
            'Glasnici',
            'Messengers',
            0,
            'rain',
            345,
            '0,323 130,478 322,448 397,146 603,105 727,334 591,446 822,489 980,245|2:0,147 201,150',
            'ls/hls hgs/gsl shg/lf hgl/ggh sgs/lfgh fhgg/hsl ggsh/hsg',
          ],
          [
            'Tihi drum',
            'Quiet road',
            2,
            'night',
            365,
            '0,394 147,443 299,333 487,318 521,474 716,460 709,127 857,146 980,285|2:0,138 171,170',
            'sl/gg gl/fsh ghl/ssh hhg/ggl fgh/gfs shhl/hgf lggg/flhh',
          ],
          [
            'Tri vatre',
            'Three fires',
            2,
            'night',
            370,
            '0,121 131,134 296,293 482,270 591,458 792,411 682,121 874,171 980,340|2:0,310 140,309|2:0,501 128,492',
            'l/s/ll hl/hl/s gs/g/lh fh/ls/gg gl/hsl/fh hgs/lg/gh fgg/sl/hgs',
          ],
          [
            'Vrbica',
            'Vrbica',
            2,
            'night',
            385,
            '0,197 189,95 325,301 560,166 773,172 676,411 438,505 793,507 980,361|2:0,454 169,490',
            'gl/lsl hgl/lsh slgl/fhh hgs/fgg lgh/gslh slgh/ghgs b/fgll',
            'rider',
          ],
          [
            'Ploče',
            'Stone slabs',
            3,
            'sun',
            380,
            '0,110 186,169 237,309 439,422 599,384 552,144 791,116 830,400 980,358|2:0,453 191,505',
            'gll/hl hl/ggs shfg/gl ggh/ssl glh/fhg glls/ghgg hggg/fsgl',
          ],
          [
            'Bijeli klanac',
            'White ravine',
            3,
            'mist',
            395,
            '0,210 173,137 349,287 514,134 754,113 619,359 818,482 980,304|2:0,465 187,475',
            'ss/ghl fgh/hsl sgsl/ggl hhh/gfg gfg/gsh hlgg/hhsl ggfg/hlgg',
          ],
          [
            'Tragovi',
            'Tracks',
            3,
            'wind',
            470,
            '0,108 141,111 362,300 498,473 705,473 587,121 793,118 866,306 980,298|2:0,262 171,331|2:0,468 199,500',
            'gs/l/hh sh/hh/gs hg/gl/fhl hhs/gg/hl ghh/fl/ghs hsg/gs/fgh hhgg/fg/hsl',
          ],
          [
            'Na visoravni',
            'Plateau',
            0,
            'heat',
            405,
            '0,447 216,488 386,315 482,110 711,137 537,460 799,477 876,240 980,211|2:0,152 239,116',
            'gls/hh ghsl/fg hgs/ggl lhhf/ggs hgg/gghh gghh/sggh hgfg/hhgl b/glh',
            'banner',
          ],
          [
            'Svitanje',
            'First light',
            3,
            'mist',
            420,
            '0,124 189,104 267,276 447,335 561,469 778,464 655,165 796,134 980,314|2:0,315 116,282|3:0,507 198,479',
            'll/hl/gs ghl/s/hl shg/sg/fhl fh/slh/ghg ghg/fgh/ghl hggl/gl/hfh ggfg/hhs/fll',
          ],
          [
            'Vučji do',
            'Vučji do',
            3,
            'sun',
            440,
            '0,106 155,134 318,292 491,291 578,137 799,102 667,433 832,459 980,252|2:0,326 179,306|3:0,507 271,501',
            'gl/sl/hl lh/ggh/sl hgh/gs/fhl fhh/ggl/gh ggl/ghh/shg ghgl/hgg/fhl gggh/hhg/fsl b/fhl/ghh',
            'marshal',
          ],
          [
            'Na granici',
            'Border post',
            0,
            'rain',
            300,
            '0,328 148,480 358,385 238,159 554,119 631,380 812,454 790,275 980,145',
            'gls llhgl hsfll gghh glfgs fghgh',
          ],
          [
            'Crveni kamen',
            'Red stone',
            3,
            'wind',
            345,
            '0,229 124,119 336,145 232,420 470,474 653,305 778,111 913,206 980,400|3:0,499 108,447',
            'ss/llh gg/hls ghl/fhh hgl/ggl gggh/hfg hghf/lggs',
          ],
          [
            'Grahovac',
            'Grahovac',
            0,
            'sun',
            385,
            '0,174 136,159 312,345 478,149 705,123 572,431 841,472 980,239|2:0,391 183,487',
            'glh/hl hgl/gls ggh/hlh lggs/ghs hggh/fgh fggl/ghgs b/hll',
            'ram',
          ],
          [
            'Sniježni put',
            'Snow road',
            3,
            'frost',
            335,
            '0,143 216,221 134,440 329,467 545,102 697,183 636,493 857,467 980,251',
            'ssh lghl gllh ggsfh fghls ghhgfl',
          ],
          [
            'Bedemi',
            'Ramparts',
            1,
            'rain',
            365,
            '0,150 158,130 283,291 462,318 617,318 655,475 893,477 766,127 980,222|2:0,439 185,488',
            'llh/gl glh/hlf ggl/gsh gflh/ghh ggfh/ghls ghlg/fghh',
          ],
          [
            'Nikšić',
            'Nikšić',
            2,
            'night',
            410,
            '0,126 185,116 331,291 516,314 544,476 797,449 655,135 904,161 980,332|2:0,282 179,308|3:0,460 212,502',
            'gls/l/hh hf/gl/lsh hgh/gh/fg ggs/ghl/hhg lgs/ggh/fhg ggfh/hhl/ghl b/fgs/hhs',
            'drummer',
          ],
        ]));
    });
// ---- game.js 35475-35641: sg: regions Ri, maps rg 36-47, big-map sizes Ao/Po
  var Ri,
    Ao,
    Po,
    rg,
    sg = ie(() => {
      ng();
      ((Ri = [
        ...tg,
        {
          name: ['Skadarsko jezero', 'Lake Skadar'],
          year: 1876,
          start: 36,
          end: 41,
          note: [
            'Zamišljeni pohod. Pod mjesečinom lađe prevoze žito preko jezera. Dočekaj ih kraj Vira i obezbijedi put za karavan.',
            'A fictional expedition. Boats carry grain across Lake Skadar by moonlight. Meet them at Vir and hold the caravan road.',
          ],
        },
        {
          name: ['Durmitor', 'Durmitor'],
          year: 1876,
          start: 42,
          end: 47,
          note: [
            'Zamišljeni pohod. Jesen stiže na Durmitor. Čuvaj stada na povratku sa katuna prije nego što snijeg zatvori prevoj.',
            'A fictional expedition. The high pastures are emptying. Guard the flocks on their descent before snow seals the pass.',
          ],
        },
      ]),
        (Ao = (i, e = 16) => ({ width: 1440, height: 810, pads: e, strength: i })),
        (Po = (i, e = 18) => ({ width: 1600, height: 940, pads: e, strength: i })),
        (rg = [
          ...ig,
          [
            'Na pristanu',
            'The landing',
            0,
            'rain',
            310,
            '0,192 202,191 336,619 647,662 800,368 604,158 1072,127 1225,421 1412,421|2:0,664 210,647',
            'sl/ll h/ssl ls/gl gl/hs fhl/gl ghlf/hsl slgs/hh',
            void 0,
            Ao(1.72),
          ],
          [
            'Crmnički drum',
            'Road through Crmnica',
            3,
            'heat',
            335,
            '0,415 165,420 346,177 494,368 348,620 644,652 762,317 982,104 1204,285 1012,525 1224,681 1410,446|2:0,87 185,84',
            'hs/ls ss/ll hgl/sl gll/hf gls/hhl ghhl/lsg flgh/ggh',
            void 0,
            Ao(2.16),
          ],
          [
            'Trska',
            'Reed beds',
            0,
            'mist',
            375,
            '0,151 182,168 369,418 552,177 821,137 1072,356 956,644 760,444 648,636 1148,735 1270,391 1410,391|2:0,637 201,645|3:0,352 200,323 411,90',
            'sl/s/l hh/ll/h g/sl/sf gh/lhl/sg gsl/g/lf fgl/hh/g ggfl/hls/h b/gh/sls',
            'shade',
            Ao(2.42, 17),
          ],
          [
            'Vjetar s vode',
            'Lake wind',
            3,
            'wind',
            385,
            '0,393 161,395 268,162 590,134 660,536 442,658 904,671 852,250 1130,129 1290,377 1124,601 1415,629|1:0,95 147,151|5:0,682 230,684',
            'hl/h/l hs/hh/sl hll/hs/f ghs/gh/h hhl/hl/gg hfh/ghl/l ggfh/hhh/gg',
            void 0,
            Ao(2.71, 18),
          ],
          [
            'Noćna plovidba',
            'Night crossing',
            2,
            'night',
            410,
            '0,101 214,123 350,361 211,606 556,721 763,661 900,266 677,147 1174,96 1241,373 1048,611 1414,583|2:0,653 133,639|6:0,382 178,382 386,145 496,320 796,397',
            'sl/l/sl ls/h/gl gsl/hl/ls gls/gs/hf hg/sll/hg hgf/hhl/gl ggh/fhs/gh ggfl/ggs/hh',
            void 0,
            Ao(2.94, 17),
          ],
          [
            'Svjetla Vira',
            'Lights of Vir',
            2,
            'night',
            445,
            '0,167 199,164 389,398 568,126 782,162 688,523 449,690 842,725 1129,499 919,344 1066,126 1242,175 1313,419 1416,417|2:0,678 145,681 285,429|3:0,388 155,375 340,102',
            'l/ls/s ls/fh/ll ghs/sg/gl gl/ghs/lh hfgl/sl/gs ggl/fsh/hg gfh/gls/lg gghh/ggh/fg bgh/gfh/hgl',
            'banner',
            Ao(3.16, 18),
          ],
          [
            'Ispod bora',
            'Under the pines',
            0,
            'wind',
            355,
            '0,282 216,276 350,691 672,798 893,599 673,250 831,111 1160,209 1088,712 1339,780 1450,441 1570,441|2:0,802 193,811',
            'ls/ll hll/ls gls/hs hlgs/gh hlfh/sgh ggsl/hhfg hhhg/ggls',
            void 0,
            Po(2.28),
          ],
          [
            'Put katuna',
            'The drovers’ path',
            3,
            'sun',
            390,
            '0,172 197,190 314,406 432,151 742,151 615,527 350,699 628,829 995,705 1150,333 985,134 1368,152 1376,640 1578,665|2:0,741 105,731 174,477|4:0,408 130,382 338,101',
            'sl/h/l sh/hl/g gls/hs/f hlh/gg/ss gsf/gh/hh hfh/ghs/gg ggfh/gg/hhh',
            void 0,
            Po(2.53),
          ],
          [
            'Vučji trag',
            'Wolf tracks',
            3,
            'mist',
            405,
            '0,488 210,472 412,144 750,193 810,451 575,391 410,720 846,810 1008,580 1126,151 1359,265 1245,686 1441,743 1570,478|1:0,110 168,138|6:0,801 223,822',
            's/l/ll lls/h/gs gh/ls/hf hsl/gl/g hlh/ghf/h ggfl/hgh/gs fhlh/gg/lg bgl/fgh/hh',
            'rider',
            Po(2.81, 19),
          ],
          [
            'Ledeni vjetar',
            'Ice wind',
            2,
            'frost',
            450,
            '0,140 290,158 514,461 604,170 1110,119 939,409 648,701 1066,808 1117,506 1348,221 1393,536 1563,554|2:0,779 198,807 383,614|2:0,437 221,475 329,325',
            'sl/ll/l hl/sg/l lgs/fh/hg gg/hll/gs hgf/ggl/hs gghh/fgs/hg hhgf/gg/hsg hggl/ghh/fgh',
            void 0,
            Po(3.12, 19),
          ],
          [
            'Sniježna kapija',
            'Snow gate',
            3,
            'frost',
            490,
            '0,95 200,145 372,475 265,757 636,829 838,491 563,139 992,115 1104,387 986,712 1251,779 1434,484 1284,184 1574,194|2:0,455 178,396|3:0,764 136,775',
            'l/ls/s gll/l/ss lhf/hh/gs gs/ghl/hf ghl/hfs/lgs ggh/ghh/hll ghhf/ggg/hg sggg/ggh/ghf bgh/hgf/hhs',
            'ram',
            Po(3.26, 20),
          ],
          [
            'Straža na Sedlu',
            'Watch at Sedlo',
            2,
            'night',
            510,
            '0,183 169,153 396,436 542,156 804,112 1006,401 799,509 554,741 952,844 1194,528 1143,148 1401,119 1395,543 1573,525|2:0,771 216,767|3:0,462 174,434 421,105|7:0,585 183,559 372,793',
            'sl/l/s/l ls/h/ls/s gls/h/gg/ls hgl/g/fs/hh gg/hh/gs/hf ghf/gh/sgl/gh hfg/ghh/gg/sgh ghgl/gg/gfh/hhl ggfh/gg/hhg/fhs bgh/fhh/gg/hgl',
            'marshal',
            Po(3.4, 20),
          ],
        ]));
    });
// ---- game.js 35642-35818: cr: map parser, pad generator b8, wave parser M8, weather Cn, bosses wn, levels Ti
  function ag(i) {
    return i.split(' ').map((e) => e.split(',').map(Number));
  }
  function g8(i) {
    let [e, ...t] = i.split('|'),
      n = ag(e);
    return [
      new ya(n),
      ...t.map((r) => {
        let [s, a] = r.split(':');
        return new ya([...ag(a), ...n.slice(+s)]);
      }),
    ];
  }
  function b8(i, e, t, n) {
    let r = Qe(2381 + t),
      s = [];
    for (let o = 0; o < (n ? 1300 : 630); o++) {
      let d = vt(
          73 + Math.round(r() * (n ? n.width - 159 : 841)),
          83 + Math.round(r() * (n ? n.height - 159 : 441)),
        ),
        l = Math.min(...i.map((h) => h.closest(d)).map((h) => tt(h, d)));
      if (l < 76 || l > 166 || (e && Math.abs(d.x - 530) < 86) || tt(d, i[0].at(i[0].length)) < 128)
        continue;
      let c = i.reduce((h, u) => {
        for (let f = 0; f < u.length; f += 34) tt(d, u.at(f)) < 178 && h++;
        return h;
      }, 0);
      s.push({ p: d, exposure: Math.min(20, c) + r() * 3 });
    }
    let a = [];
    for (let o = 0; o < (n?.pads ?? 10); o++) {
      let d = -1 / 0,
        l;
      for (let { p: c, exposure: h } of s) {
        let u = Math.min(...a.map((m) => tt(c, m)), 370);
        if (u < 134) continue;
        let f = h + u * (o % 2 ? 0.065 : 0.022);
        f > d && ((d = f), (l = c));
      }
      if (!l) break;
      a.push(l);
    }
    if (a.length < 5) throw Error('Too few building sites on map ' + t);
    return a;
  }
  function M8(i) {
    return i.split(' ').map((e, t) => {
      let n = [];
      return (
        e.split('/').forEach((r, s) =>
          Array.from(r).forEach((a, o) => {
            let [d, l, c] = L8[a];
            n.push([s, d, l, c, o ? 0.52 : s * 1.25]);
          }),
        ),
        { title: Mu[t % Mu.length][0], groups: n }
      );
    });
  }
  function Dp([i, e, t, n, r, s, a, o, d], l) {
    let c = g8(s),
      h = Math.max(
        0,
        Ri.findIndex((m) => l <= m.end),
      ),
      u,
      f = Rs(c, c[0].at(c[0].length - 163));
    return {
      id: l,
      size: d,
      name: i,
      en: e,
      chapter: h,
      terrain: t,
      weather: n,
      money: r,
      roads: c,
      get sites() {
        return (u ??= b8(c, t === 1, l, d));
      },
      start: f,
      waves: M8(a),
      boss: o,
      roman: String(l + 1),
      when: String(Ri[h].year),
      aim: Cn[n][0],
      after: Ri[h].note[0],
    };
  }
  function vu(i, e) {
    return e ? Ti[i].en : Ti[i].name;
  }
  function Ls(i = Date.now()) {
    return Math.floor((i - 4 * 864e5) / 6048e5);
  }
  function el(i) {
    let e = Qe(i * 179),
      t = 6 + Math.floor(e() * 24),
      n = 1 + Math.floor(e() * 7),
      r = Math.floor(e() * 4);
    return { id: t, banned: n, hero: r, week: i };
  }
  var Cn,
    wn,
    L8,
    Mu,
    Ti,
    og,
    cr = ie(() => {
      'use strict';
      Kn();
      Ut();
      sg();
      ((Cn = {
        sun: ['Vedro · svi dometi su puni', 'Clear · full range'],
        wind: ['Bura · jahači su 18% sporiji', 'High wind · riders 18% slower'],
        rain: ['Kiša · sporiji prolaz kroz blato', 'Rain · mud slows the march'],
        night: ['Noć · zvonici osvjetljavaju put', 'Night · bells light nearby towers'],
        frost: ['Mraz · nova gradnja košta 10 više', 'Frost · new buildings cost 10 more'],
        mist: ['Magla · 15% manji domet bez zvonika', 'Fog · 15% less range without a bell'],
        heat: ['Žega · zdenac oporavlja dvostruko', 'Heat · wells heal twice as fast'],
      }),
        (wn = {
          ram: [
            ['Oklopnik', 'Ironclad'],
            ['Prvi oklop popušta na polovini snage.', 'The first layer breaks at half health.'],
          ],
          drummer: [
            ['Dobošar', 'Drummer'],
            ['Na svaki znak dovodi pratnju.', 'Calls in escorts at each signal.'],
          ],
          shade: [
            ['Sjenka', 'Shade'],
            [
              'U naletima izmiče kulama. Zvonik ga otkriva.',
              'Fades from tower sight. Bells reveal him.',
            ],
          ],
          rider: [
            ['Konjanik', 'Rider'],
            ['Ubrzava na trećinama puta.', 'Surges at each third of the road.'],
          ],
          banner: [
            ['Crni barjak', 'Black banner'],
            ['Obnavlja snagu dok ima pratnju.', 'Recovers while his escort is near.'],
          ],
          marshal: [
            ['Serdar', 'The Marshal'],
            [
              'Mijenja zaštitu za brzinu i poziva pratnju.',
              'Trades armour for speed and calls escorts.',
            ],
          ],
        }));
      ((L8 = {
        l: ['line', 4, 0.8],
        s: ['scout', 4, 0.61],
        g: ['guard', 2, 1.05],
        h: ['horse', 3, 0.78],
        f: ['standard', 1, 1],
        b: ['chief', 1, 1],
      }),
        (Mu = [
          ['Prethodnica', 'Vanguard'],
          ['Brzi odred', 'Fast column'],
          ['Krila', 'Flanks'],
          ['Garda', 'Guard'],
          ['Zastave', 'Banners'],
          ['Nalet', 'Surge'],
          ['Obruč', 'Encirclement'],
          ['Posljednji talas', 'Final wave'],
        ]));
      Ti = rg.map(Dp);
      og = (i, e) => Mu[i % Mu.length][+e];
    });
// ---- game.js 35819-36422: Up: weekly il, expedition class tl (commands, replay, checkpoint)
  function Ip(i = 0) {
    return { id: i, hero: 0, school: 0, perks: xr(), mode: 'story', week: 0 };
  }
  function il(i) {
    let { id: e, hero: t } = el(i);
    return {
      ...Ip(e),
      mode: 'weekly',
      week: i,
      hero: t,
      school: 2,
      perks: { coins: 1, hearts: 1, time: 1, stone: 1 },
    };
  }
  var v8,
    Su,
    tl,
    S8,
    Up = ie(() => {
      'use strict';
      Xl();
      Zo();
      Kn();
      Lu();
      cr();
      Gr();
      ((v8 = ['place', 'raise', 'remove', 'send', 'target', 'rally', 'hero', 'aid', 'slide', 'skill']),
        (Su = (i) => vt(i.x, i.y)),
        (tl = class i extends jl {
          config;
          limit = -1;
          clock = 0;
          moves = [];
          bursts = [];
          skill = 0;
          rush = 0;
          bossTimer = 0;
          bossPhase = 0;
          bossVeil = !1;
          pending = 0;
          clearedWaves = 0;
          planCursor = 0;
          replaying = !1;
          constructor(e, t = () => {}) {
            let n = Ti[e.id];
            if (!n || !oi[e.hero]) throw Error('Unknown expedition');
            (super(Math.min(3, Math.floor(e.id / 7)), e.perks, e.mode === 'endless', t),
              (this.config = { ...e, perks: { ...e.perks } }),
              (this.field = n),
              (this.hp = this.maxHearts),
              e.mode === 'weekly' && (this.limit = el(e.week).banned),
              (this.cash = n.money + 25 * this.perks.coins),
              (this.bases = n.sites.map(() => null)));
            let r = Rs(n.roads, n.start);
            (Object.assign(this.hero, r, { home: Su(r), moving: !1 }),
              (this.hero.max = Math.round(this.hero.max * [1.15, 1, 1.26, 0.98][e.hero])),
              (this.hero.hp = this.hero.max));
          }
          get upcoming() {
            if (this.last) return null;
            if (this.wave < this.field.waves.length) return this.field.waves[this.wave];
            let e = [],
              t = ['guard', 'scout', 'line', 'horse', 'standard', 'horse', 'line'];
            for (let n = 0; n < this.field.roads.length; n++)
              for (let r = 0; r < 5; r++) {
                let s = t[(this.wave * 3 + r + n) % 7];
                e.push([n, s, s === 'standard' ? 1 : 3, 0.72, r * 0.28]);
              }
            return (
              (this.wave + 1 - this.field.waves.length) % 4 === 0 && e.push([0, 'chief', 1]),
              { title: 'Straža', groups: e }
            );
          }
          get reward() {
            return super.reward * (this.config.school === 2 ? 2 : 1);
          }
          cooldown(e) {
            return super.cooldown(e) * (this.config.school === 2 ? 0.8 : 1);
          }
          get multiplier() {
            let e = this.field.id;
            return this.field.size
              ? this.field.size.strength
              : e < 30
                ? 0.85 + 0.078 * e + (e > 11 ? 0.28 : 0)
                : [1.86, 2.46, 3.18, 2.18, 2.84, 3.16][e - 30];
          }
          get enemyTime() {
            return this.time - this.planCursor;
          }
          visual(e, t, n = t, r = 0.55) {
            this.replaying ||
              this.bursts.push({ kind: e, from: Su(t), to: Su(n), t: this.time, life: r });
          }
          cost(e, t = 0) {
            return (
              wi[e].cost[t] +
              (t === 0 && this.field.weather === 'frost' ? 10 : 0) -
              (t === 1 && !this.config.school ? 20 : 0)
            );
          }
          get vow() {
            return this.config.mode === 'valor' ? gu(this.config.id) : -1;
          }
          get maxHearts() {
            return this.vow === 5 ? 10 : 20;
          }
          get levelCap() {
            return this.vow === 3 ? 2 : 3;
          }
          restricted(e) {
            return (this.vow === 2 && e === 'aid') || (this.vow === 4 && e === 'slide');
          }
          limited(e) {
            return this.vow === 0 && this.bases.filter(Boolean).length >= 4
              ? !0
              : e === this.limit ||
                  ((e === 7 || this.vow === 1) && this.bases.some((t) => t?.variant === e));
          }
          place(e, t) {
            let n = wi[t];
            if (!n || this.limited(t) || !this.field.sites[e]) return !1;
            let r = this.cost(t);
            if (this.cash < r) return !1;
            let s = t === 7 ? 'bell' : n.shape;
            if (!this.construct(e, s, r)) return !1;
            let a = this.bases[e];
            return (
              Object.assign(a, {
                variant: t,
                fork: -1,
                spent: r,
                priority: t === 4 ? 'strong' : 'first',
                cd: t === 7 ? 5 : 0,
              }),
              !0
            );
          }
          promote(e, t) {
            if (e.level >= this.levelCap || (t !== 0 && !(e.level === 2 && t === 1))) return !1;
            let n = this.cost(e.variant, e.level);
            if (n > this.cash || !this.improve(e.index, n)) return !1;
            if (e.level === 3 && ((e.fork = t), e.variant === 1 && t === 0))
              for (let r of this.friends) r.base === e && ((r.max *= 2), (r.hp = r.max));
            return (e.variant === 7 && (e.cd = 4), !0);
          }
          act(e, t = 0, n = 0, r = 0) {
            if (
              this.over ||
              (!this.endless && this.moves.length >= 1500) ||
              this.restricted(e) ||
              !v8.includes(e) ||
              ((t = Math.round(t)),
              (n = Math.round(n)),
              (r = Math.round(r)),
              ![t, n, r].every(
                (o) => Number.isSafeInteger(o) && o >= -1 && o <= (this.field.size?.width ?? 1e3),
              ))
            )
              return !1;
            let s = this.bases[t],
              a = !1;
            switch (e) {
              case 'place':
                a = this.place(t, n);
                break;
              case 'raise':
                a = !!s && this.promote(s, n);
                break;
              case 'remove':
                a = this.sell(t);
                break;
              case 'send':
                if (this.mode === 'plan') {
                  this.time = this.planCursor = 0;
                  for (let o of this.bases) o && (o.born = -1);
                }
                a = this.call();
                break;
              case 'skill':
                a = this.activate();
                break;
              case 'target':
                s &&
                  [0, 2, 4].includes(s.variant) &&
                  ((s.priority = s.priority === 'first' ? 'strong' : 'first'), (a = !0));
                break;
              case 'hero':
              case 'aid':
              case 'slide':
              case 'rally':
                if (n > (this.field.size?.height ?? 600) || t < 0 || n < 0) return !1;
                if (((a = this.order(e, vt(t, n), r)), a && this.mode === 'plan'))
                  for (let o of this.friends)
                    (e === 'hero' ? o === this.hero : e === 'rally' && o.base?.index === r) &&
                      ((o.x = o.home.x), (o.y = o.home.y), (o.moving = !1));
                break;
            }
            return (
              a &&
                !this.endless &&
                ((e === 'skill' || e === 'send') && (t = 0),
                (e === 'skill' || e === 'send' || e === 'remove' || e === 'target') && (n = 0),
                e !== 'rally' && (r = 0),
                this.moves.push([this.clock, e, t, n, r])),
              a
            );
          }
          activate() {
            if (this.skill > 0 || this.mode !== 'active' || this.hero.hp <= 0) return !1;
            let e = this.config.hero;
            if (
              ((this.skill = oi[e].wait * (this.config.school === 2 ? 0.8 : 1)),
              e === 0 && (this.rush = 7),
              e <= 1)
            ) {
              for (let t of this.friends)
                (e === 1 && t.hp <= 0 && (t.ready = this.time),
                  t.hp > 0 &&
                    ((t.hp = Math.min(t.max, t.hp + t.max * (e ? 0.68 : 0.38))),
                    this.visual('heal', t)));
              e === 1 && (this.hp = Math.min(this.maxHearts, this.hp + 2));
            } else if (e === 2)
              for (let t of this.enemies)
                ((t.stun = Math.max(t.stun, t.kind === 'chief' ? 1.6 : 3)),
                  this.visual('frost', t, t, 1.6));
            else
              for (let t of [...this.enemies].sort((n, r) => r.hp - n.hp).slice(0, 7))
                (this.visual('falcon', this.hero, t), this.damage(t, 140));
            return (this.emit('ring', this.hero, 127), !0);
          }
          spawn(e) {
            super.spawn(e);
            let t = this.enemies.at(-1),
              n = t.kind === 'chief',
              r = 1 + [0, 0.36, 0.72, 0.8][this.stage] + (t.wave - 1) * 0.095;
            ((t.max = Math.max(
              1,
              Math.round(((t.max * (this.multiplier + (t.wave - 1) * 0.095)) / r) * (n ? 0.82 : 1)),
            )),
              (t.hp = t.max),
              this.vow !== -1 && (t.speed *= 1.12),
              this.field.weather === 'wind' && t.kind === 'horse' && (t.speed *= 0.82),
              this.field.weather === 'rain' && (t.speed *= 0.91),
              n && ((this.bossPhase = 0), (this.bossTimer = this.time + 3.7), (this.bossVeil = !1)));
          }
          moveFriend(e, t) {
            let n = e.base && e.base.fork === 1;
            super.moveFriend(e, t * (this.rush > 0 ? 1.35 : 1) * (n ? 1.4 : 1));
          }
          lit(e) {
            return this.bases.some((t) => t?.variant === 3 && tt(e, t) < 215 + t.level * 23);
          }
          radius(e, t, n, r = -1) {
            let s = e < 4 ? qn(wi[e].shape, t, this.perks).range : wi[e].range + 14 * (t - 1);
            ((e === 0 && r === 1) || (e === 3 && r === 0) || (e === 4 && r === 1)) && (s += 64);
            let a = this.field.weather;
            return (
              ![1, 3, 5, 6, 7].includes(e) &&
                !this.lit(n) &&
                (s *= a === 'night' ? 0.8 : a === 'mist' ? 0.85 : 1),
              s
            );
          }
          damage(e, t, n = null) {
            let r = n?.variant;
            if (e.kind === 'chief') {
              let s = this.field.boss;
              if (this.bossVeil && n && r !== 3 && !this.lit(n)) return;
              (s === 'ram' || s === 'marshal') && e.hp > e.max / 2 && (t *= 0.68);
            }
            (r === 4 && e.kind === 'guard' && (t /= 0.64), super.damage(e, Math.round(t), n));
          }
          allies(e, t) {
            for (let n of this.friends) {
              if (tt(n, e) > t) continue;
              if (n.hp <= 0) {
                e.fork === 0 && (n.ready -= 1.35);
                continue;
              }
              let r = n.hp,
                s = (this.field.weather === 'heat' ? 2 : 1) * (e.fork === 1 ? 2 : 1);
              ((n.hp = Math.min(n.max, n.hp + (12 + e.level * 10) * s)),
                r < n.hp && (this.visual('heal', n), (e.hits += n.hp - r)));
            }
          }
          fire(e, t) {
            if (e.variant === 1) return super.fire(e, t);
            if (((e.kick = Math.max(0, e.kick - t)), (e.cd = Math.max(0, e.cd - t)), e.cd > 0)) return;
            let n = e.variant,
              r = e.level,
              s = r - 1,
              a = e.fork,
              o = this.radius(n, r, e, a);
            if (n === 5) {
              (this.allies(e, o), (e.cd = 2.4 - s * 0.3));
              return;
            }
            if (n === 6) {
              ((e.cd = 2), this.visual('aura', e));
              return;
            }
            if (n === 7) {
              if (!this.enemies.some((g) => g.hp > 0)) return;
              let b = 14 + r * 6;
              if (
                ((e.cd = a === 0 ? 5.5 : 10 - s * 0.9),
                (this.cash += b),
                (e.hits += b),
                this.emit('fall', e, b),
                this.visual('coin', e),
                a === 1 &&
                  this.friends.filter((p) => p.role === 'reserve' && p.expires > this.time).length < 6)
              ) {
                let p = this.powers.aid;
                ((this.powers.aid = 0), this.order('aid', e.flag), (this.powers.aid = p));
              }
              return;
            }
            let d = this.enemies.filter((b) => b.hp > 0 && tt(b, e) <= o);
            if (!d.length) return;
            let l = qn(e.kind, r, this.perks),
              c = l.damage,
              h = l.period,
              u = 0,
              f = 0;
            for (let b of this.bases)
              !b ||
                b.variant !== 6 ||
                tt(b, e) > this.radius(6, b.level, b) ||
                ((u = Math.max(u, 0.11 * b.level + (b.fork === 0 ? 0.12 : 0))),
                b.fork === 1 && (f = 0.32));
            if (
              (n === 4 &&
                ((c = [74, 127, 176][s] * (a === 1 ? 2 : 1) * (1 + 0.06 * this.perks.stone)),
                (h = 1.54)),
              n === 3)
            ) {
              for (let b of d)
                ((b.slow = h + 0.48),
                  (b.strength = Math.max(b.strength, r0[s])),
                  this.damage(b, c * (a === 1 ? 3 : 1), e));
              ((e.cd = h), (e.kick = 0.26), this.emit('ring', e, o));
              return;
            }
            (n === 0 && (a === 0 && (h *= 0.5), a === 1 && (c *= 2)),
              n === 2 && a === 1 && (c *= 1.26),
              (h *= 1 - u),
              (c = Math.round(c * (1 + f))));
            let m = d.filter(
              (b) =>
                (n === 2 || b.hp > b.marked) && !(b.kind === 'chief' && this.bossVeil && !this.lit(e)),
            );
            if (
              (m.sort((b, g) =>
                e.priority === 'first' ? b.remaining - g.remaining : g.hp - g.marked - b.hp + b.marked,
              ),
              !!m.length)
            ) {
              ((e.cd = h), (e.kick = 0.26));
              for (let b of m.slice(0, n === 4 && a === 0 ? 2 : 1)) {
                if (n === 4) {
                  (this.visual('falcon', e, b, 0.38), this.damage(b, c, e), this.emit('hit', b, 0));
                  continue;
                }
                let g = n === 0,
                  p = g ? 0.1 + tt(e, b) / 1780 : 0.43 + tt(e, b) / 1410,
                  L = b.fighting || b.stun ? 0 : p * b.speed * (1 - b.strength);
                (g && (b.marked += c),
                  this.shots.push({
                    from: e,
                    to: this.field.roads[b.road].at(b.d + L, b.lane),
                    enemy: g ? b : null,
                    kind: g ? 'tower' : 'keep',
                    time: 0,
                    duration: p,
                    damage: c,
                    radius: g ? 0 : 60 + r * 7 + (a === 1 ? 39 : 0),
                    source: e,
                  }));
              }
            }
          }
          impact(e) {
            if ((super.impact(e), e.kind === 'keep' && e.source?.fork === 0))
              for (let t of this.enemies) tt(t, e.to) < e.radius && (t.stun = Math.max(t.stun, 0.93));
          }
          chief(e) {
            let t = this.field.boss ?? 'ram';
            if (
              (t === 'banner' &&
                this.enemies.some((n) => n !== e && n.hp > 0 && tt(e, n) < 140) &&
                (e.hp = Math.min(e.max, e.hp + ai * 28)),
              t === 'shade')
            ) {
              let n = this.time % 6.1 < 2.3 && !this.lit(e);
              (n !== this.bossVeil && this.visual('vanish', e), (this.bossVeil = n));
            }
            if (
              (t === 'rider' &&
                this.bossPhase < 2 &&
                e.d >= (this.field.roads[e.road].length * (1 + this.bossPhase)) / 3 &&
                (this.bossPhase++, (e.speed *= 1.45), this.emit('ring', e, 82)),
              t === 'marshal' &&
                e.hp <= e.max / 2 &&
                !this.bossPhase &&
                (this.bossPhase++, (e.speed *= 1.5), this.emit('ring', e, 110)),
              (t === 'drummer' || t === 'marshal') && this.time >= this.bossTimer)
            ) {
              this.bossTimer = this.time + 6;
              for (let n = 0; n < 2; n++) {
                this.spawn({ time: this.time, road: e.road, kind: n ? 'line' : 'scout', wave: e.wave });
                let r = this.enemies.at(-1);
                ((r.d = Math.max(0, e.d - n * 35 - 16)),
                  Object.assign(r, this.field.roads[e.road].at(r.d, r.lane)),
                  (r.remaining = this.field.roads[e.road].length - r.d));
              }
              this.emit('boss', e, 0);
            }
          }
          step() {
            if (this.over) return;
            if (this.mode === 'plan') {
              ((this.planCursor += ai), (this.time = this.planCursor));
              return;
            }
            (this.clock++,
              (this.skill = Math.max(0, this.skill - ai)),
              (this.rush = Math.max(0, this.rush - ai)));
            let e = this.boss;
            (e ? this.chief(e) : (this.bossVeil = !1),
              super.step(),
              this.cleared > this.clearedWaves &&
                (this.config.school === 1 &&
                  !this.over &&
                  (this.hp = Math.min(this.maxHearts, this.hp + 1)),
                (this.clearedWaves = this.cleared)),
              this.bursts.length && (this.bursts = this.bursts.filter((t) => this.time - t.t < t.life)));
          }
          frame(e, t) {
            for (this.pending += Math.min(0.25, Math.max(0, e)); this.pending >= ai;)
              (this.pending < 2 * ai && t?.(), this.step(), (this.pending -= ai));
            return this.pending / ai;
          }
          checkpoint() {
            if (!this.endless) return this.snapshot();
            let {
              time: e,
              mode: t,
              clock: n,
              cash: r,
              hp: s,
              score: a,
              kills: o,
              wave: d,
              cleared: l,
              countdown: c,
              span: h,
              flash: u,
              powers: f,
              skill: m,
              rush: b,
              bossTimer: g,
              bossPhase: p,
              bossVeil: L,
            } = this;
            return {
              version: 2,
              config: this.config,
              stream: this.stream(),
              state: {
                time: e,
                mode: t,
                clock: n,
                cash: r,
                hp: s,
                score: a,
                kills: o,
                wave: d,
                cleared: l,
                countdown: c,
                span: h,
                flash: u,
                powers: f,
                skill: m,
                rush: b,
                bossTimer: g,
                bossPhase: p,
                bossVeil: L,
              },
              bases: this.bases,
              enemies: this.enemies,
              future: this.future,
              friends: this.friends.map(({ base: M, foe: v, expires: A, ...P }) => ({
                ...P,
                expires: Number.isFinite(A) ? A : null,
                base: M?.index ?? null,
                foe: v?.id ?? null,
              })),
              shots: this.shots.map(({ source: M, enemy: v, from: A, ...P }) => ({
                ...P,
                from: Su(A),
                enemy: v,
                source: M && this.bases[M.index] === M ? M.index : M,
              })),
            };
          }
          static resume(e, t = () => {}) {
            if (e.version === 1) return i.replay(e, t);
            if (
              e.version !== 2 ||
              e.config.mode !== 'endless' ||
              !['plan', 'active'].includes(e.state.mode) ||
              e.bases.length !== Ti[e.config.id].sites.length ||
              !Number.isInteger(e.stream.seed) ||
              !Number.isSafeInteger(e.stream.sequence)
            )
              throw Error('Bad position');
            let n = new i(e.config, t);
            n.restoreStream(e.stream.seed, e.stream.sequence);
            for (let s of S8) {
              let a = e.state[s];
              if (s !== 'mode' && s !== 'powers' && !Number.isFinite(a) && typeof a != 'boolean')
                throw Error('Bad counter');
              Object.assign(n, { [s]: a });
            }
            ((n.clearedWaves = n.cleared),
              (n.planCursor = n.mode === 'plan' ? n.time : 0),
              (n.bases = e.bases),
              (n.enemies = e.enemies),
              (n.future = e.future));
            let r = new Map(n.enemies.map((s) => [s.id, s]));
            if (
              ((n.friends = e.friends.map(({ base: s, foe: a, expires: o, ...d }) => ({
                ...d,
                base: s === null ? null : n.bases[s],
                foe: a === null ? null : (r.get(a) ?? null),
                expires: o ?? 1 / 0,
              }))),
              (n.hero = n.friends.find((s) => s.role === 'hero')),
              !n.hero || n.bases.some((s, a) => s && (!wi[s.variant] || s.index !== a)))
            )
              throw Error('Bad company');
            return (
              (n.shots = e.shots.map(({ source: s, enemy: a, ...o }) => ({
                ...o,
                source: typeof s == 'number' ? n.bases[s] : s,
                enemy: a ? (r.get(a.id) ?? a) : null,
              }))),
              n
            );
          }
          snapshot() {
            if (this.endless) throw Error('Use a field checkpoint for endless play');
            return { version: 1, config: this.config, at: this.clock, moves: this.moves.slice() };
          }
          static replay(e, t = () => {}) {
            if (
              e?.version !== 1 ||
              !Number.isInteger(e.at) ||
              e.at < 0 ||
              e.at > 108e3 ||
              !Array.isArray(e.moves) ||
              e.moves.length > 1500
            )
              throw Error('Bad recording');
            let n = new i(e.config);
            n.replaying = !0;
            let r = (s) => {
              if (!Number.isSafeInteger(s) || s < n.clock || s > e.at) throw Error('Bad time');
              for (; n.clock < s;) {
                if (n.mode !== 'active') throw Error('Outside of battle');
                n.step();
              }
            };
            for (let s of e.moves) {
              if (!Array.isArray(s) || s.length !== 5 || !s.slice(2).every(Number.isInteger))
                throw Error('Bad action');
              if ((r(s[0]), !n.act(s[1], s[2], s[3], s[4]))) throw Error('Impossible order');
            }
            return (r(e.at), (n.replaying = !1), (n.emit = t), n);
          }
        }),
        (S8 = [
          'time',
          'mode',
          'clock',
          'cash',
          'hp',
          'score',
          'kills',
          'wave',
          'cleared',
          'countdown',
          'span',
          'flash',
          'powers',
          'skill',
          'rush',
          'bossTimer',
          'bossPhase',
          'bossVeil',
        ]));
    });
Up();
export { tl as Expedition, jl as Battle, Ti as levels, Ri as regions, wi as towers, oi as heroes, Yl as schools, Ia as perkInfo, Xo as kinds, To as vows, Cn as weather, wn as bosses, ai as DT, il as weeklyConfig, Ls as weekIndex, Qe as rng, xr as noPerks, tt as dist, ya as Path, qn as towerStats };
