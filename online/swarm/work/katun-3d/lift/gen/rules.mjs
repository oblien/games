// GENERATED from katun/3d/game.js, lines 435-445, 23070-23523, 24707-25346, 29339-29919
  var qn = Math.PI * 2,
    Et = (t, e = 0, i = 1) => Math.min(i, Math.max(e, t)),
    $i = (t, e, i) => t + (e - t) * i;
  function Lt(t) {
    let e = () => {
      t = (t + 1831565813) | 0;
      let i = Math.imul(t ^ (t >>> 15), t | 1);
      return ((i ^= i + Math.imul(i ^ (i >>> 7), i | 61)), ((i ^ (i >>> 14)) >>> 0) / 4294967296);
    };
    return ((e.state = () => t), e);
  }
const Ln=true, D=(t,e)=>e, kt=(t)=>t[1];
  var Zi = ['wood', 'stone', 'hay', 'milk', 'cheese'];
  var Ot = {
      home: {
        title: 'Kuća',
        desc: 'Ognjište porodice u selu. Zimi ovdje naloži vatru.',
        cost: { wood: 7, stone: 8 },
        time: 6,
      },
      hut: {
        title: 'Koliba',
        desc: 'Kamena koliba sa drvenim krovom. Sklonište za ljeto u planini.',
        cost: { wood: 5, stone: 4 },
        time: 5,
      },
      dairy: {
        title: 'Mljekar',
        desc: 'Pravi kolut sira od dvije posude mlijeka na svakih 5 s.',
        cost: { wood: 4, stone: 3 },
        time: 5,
        goods: { cheese: 1 },
      },
      pen: {
        title: 'Tor',
        desc: 'Prima još šest ovaca. Stado se okuplja kraj tora između dvije ispaše.',
        cost: { wood: 4, stone: 1 },
        time: 4,
      },
      haystack: {
        title: 'Sjenik',
        desc: 'Čuva sijeno. Od proljeća do jeseni dodaje dva snopa na svakih 12 s.',
        cost: { wood: 4, stone: 2 },
        time: 12,
        goods: { hay: 2 },
      },
      barn: {
        title: 'Staja',
        desc: 'Sklanja ovce od snijega. Ovdje ih nahrani zimi.',
        cost: { wood: 7, stone: 5 },
        time: 6,
      },
      sawmill: {
        title: 'Drvarnica',
        desc: 'Dodaje po dva drveta na svakih 12 s.',
        cost: { wood: 5, stone: 2 },
        time: 12,
        goods: { wood: 2 },
      },
      quarry: {
        title: 'Kamenolom',
        desc: 'Donosi po dva kamena na svakih 14 s.',
        cost: { wood: 6, stone: 1 },
        time: 14,
        goods: { stone: 2 },
      },
      spring: {
        title: 'Česma',
        desc: 'Pojilo za ovce. Pašnjaci se oporavljaju dvostruko brže.',
        cost: { wood: 1, stone: 5 },
        time: 5,
      },
      orchard: {
        title: 'Voćnjak',
        desc: 'Voćem ujesen možeš dobiti sir. Jedan kolut na svakih 16 s.',
        cost: { wood: 4, stone: 2 },
        time: 16,
        goods: { cheese: 1 },
      },
      pine: {
        title: 'Jela',
        desc: 'Zasadi tri jele za hlad i zaklon.',
        cost: { wood: 1 },
        time: 2,
        decor: !0,
      },
      garden: {
        title: 'Cvjetnjak',
        desc: 'Gorsko cvijeće uz kuću.',
        cost: { hay: 1 },
        time: 2,
        decor: !0,
      },
      wall: {
        title: 'Suvozid',
        desc: 'Niska ograda od složenog kamena.',
        cost: { stone: 2 },
        time: 2,
        decor: !0,
      },
      fire: {
        title: 'Ognjište',
        desc: 'Mala logorska vatra s klupama.',
        cost: { wood: 2, stone: 1 },
        time: 2,
        decor: !0,
      },
    },
    Na = Object.keys(Ot),
    Ri = {
      forest: { title: 'Šuma', good: 'wood', n: 5, time: 8 },
      stone: { title: 'Krš', good: 'stone', n: 4, time: 9 },
      grass: { title: 'Livada', good: 'hay', n: 5, time: 7 },
      pasture: { title: 'Pašnjak', good: 'milk', n: 3, time: 13 },
    };
  function Dt(t) {
    return t in Ri;
  }
  var jo = (t) => ({
      x: 91 + (t % 6) * 155 + (Math.floor(t / 6) % 2) * 43,
      y: 94 + Math.floor(t / 6) * 149,
    }),
    Ci = (t, e) => t.layout?.[t.season === 1 ? 1 : 0]?.[e] ?? jo(e),
    nt = (t) => t.maps[t.season === 1 ? 1 : 0],
    Qa = (t) => ({ kind: t, level: 1, wait: 0, build: 0, active: 0 });
  function d1(t) {
    let e = Array.from({ length: 24 }, () => null);
    for (let [i, n] of t
      ? [
          [1, 'forest'],
          [4, 'stone'],
          [7, 'pasture'],
          [11, 'grass'],
          [15, 'pasture'],
          [18, 'stone'],
          [22, 'forest'],
        ]
      : [
          [0, 'forest'],
          [3, 'pasture'],
          [5, 'stone'],
          [8, 'home'],
          [12, 'grass'],
          [13, 'pen'],
          [16, 'pasture'],
          [21, 'forest'],
        ])
      e[i] = Qa(n);
    return e;
  }
  var wi = (t, e) => nt(t).findIndex((i) => i?.kind === e && !i.build),
    xi = (t, e) => wi(t, e) >= 0,
    Vo = (t, e) => t.reduce((i, n) => (n?.kind === e && !n.build ? i + n.level : i), 0);
  function Yi(t) {
    return Math.min(28, 4 + 6 * Vo(t.maps[0], 'pen') + 6 * Vo(t.maps[1], 'pen'));
  }
  var Xo = (t) => 6 + Math.ceil(t.sheep.length * 0.8),
    No = (t) => 4 + Math.min(6, t.year - 1876),
    ll = (t, e, i) => ({ x: t, y: e, vx: 0, vy: 0, walk: 0, face: 1, offset: i });
  function M0(t, e) {
    let i = Lt(t.year + e + t.sheep.length);
    for (let n = 0; n < e && t.sheep.length < Yi(t); n++) {
      let a = t.destination < 0 ? t.dog : Ci(t, t.destination),
        r = n * 2.39996,
        s = 24 + Math.sqrt(n) * 25;
      t.sheep.push(
        ll(Et(a.x + Math.cos(r) * s, 26, 969), Et(a.y + Math.sin(r) * s * 0.9, 26, 608), i() * qn),
      );
    }
  }
  function c1(t = !1, e = 0) {
    let i = {
      year: 1876,
      season: e,
      time: 0,
      since: 0,
      creative: t,
      maps: [d1(!1), d1(!0)],
      sheep: [],
      dog: ll(386, 434, 2),
      guide: ll(191, 447, 0),
      hand: ll(494, 312, 1),
      stock: t
        ? { wood: 99, stone: 99, hay: 99, milk: 99, cheese: 99 }
        : { wood: 8, stone: 6, hay: 2, milk: 0, cheese: 0 },
      destination: -1,
      graze: 0,
      milked: 0,
      made: 0,
      trades: 0,
      food: !1,
      heat: !1,
      built: 0,
      earned: 0,
      events: [],
      last: 8,
    };
    return (M0(i, 5), i);
  }
  var y4 = (t, e) => t.creative || Zi.every((i) => t.stock[i] >= (e[i] ?? 0));
  function Jo(t, e) {
    if (!y4(t, e)) return !1;
    if (!t.creative) for (let i of Zi) t.stock[i] -= e[i] ?? 0;
    return !0;
  }
  function Qo(t, e, i, n) {
    ((t.stock[i] += n),
      t.events.push({ i: e, good: i, value: n }),
      i === 'cheese' && ((t.earned += n), t.season === 1 && (t.made += n)));
  }
  function l1(t, e, i) {
    let n = nt(t);
    return !Number.isInteger(i) || i < 0 || i >= n.length || n[i] || !Jo(t, Ot[e].cost)
      ? !1
      : ((n[i] = Qa(e)), (n[i].build = t.creative ? 0.36 : Ot[e].decor ? 1.15 : 3.7), (t.last = i), !0);
  }
  function ul(t, e) {
    let i = nt(t)[e];
    return !(
      !i ||
      Dt(i.kind) ||
      i.build ||
      (i.kind === 'home' && Vo(nt(t), 'home') === 1) ||
      (i.kind === 'pen' && t.sheep.length > 4 + 6 * (Vo(t.maps[0], 'pen') + Vo(t.maps[1], 'pen') - 1))
    );
  }
  function h1(t, e) {
    let i = nt(t),
      n = i[e];
    if (!ul(t, e) || !n || Dt(n.kind)) return !1;
    for (let a of Zi) {
      let r = Ot[n.kind].cost[a] ?? 0;
      r && !t.creative && Qo(t, e, a, Math.ceil(r * 0.6) * n.level);
    }
    return ((i[e] = null), !0);
  }
  function u1(t, e) {
    let i = nt(t)[e];
    return !i || Dt(i.kind) || !Ot[i.kind].goods || i.build || i.level === 3 || !Jo(t, Ot[i.kind].cost)
      ? !1
      : (i.level++, (i.build = t.creative ? 0.35 : 2.85), (t.last = e), !0);
  }
  function v0(t, e) {
    let i = nt(t)[e];
    if (!i || !Dt(i.kind) || i.wait > 0) return !1;
    let n = Ri[i.kind];
    return i.kind === 'pasture'
      ? t.season === 3
        ? !1
        : (t.destination !== e && (t.graze = 0), (t.destination = e), !0)
      : i.kind === 'grass' && t.season === 3
        ? !1
        : ((i.wait = n.time), (i.active = 0.83), (t.last = e), Qo(t, e, n.good, n.n), !0);
  }
  var fl = [
    { cost: { cheese: 1 }, get: { wood: 7 }, title: 'Sedam drva' },
    { cost: { cheese: 1 }, get: { stone: 6 }, title: 'Šest kamena' },
    { cost: { cheese: 1 }, get: { hay: 7 }, title: 'Sedam snopova sijena' },
    { cost: { milk: 4 }, get: { cheese: 1 }, title: 'Kolut sira' },
    { cost: { wood: 5, stone: 3 }, get: { hay: 5 }, title: 'Pet snopova sijena' },
    { cost: { cheese: 2 }, get: {}, title: 'Dvije ovce' },
  ];
  function f1(t, e) {
    let i = fl[e];
    if (!i || (e === 5 && Yi(t) < t.sheep.length + 2) || !Jo(t, i.cost)) return !1;
    e === 5 && (M0(t, 2), t.events.push({ i: wi(t, 'pen'), value: 2, good: 'sheep' }));
    for (let n of Zi) i.get[n] && Qo(t, wi(t, t.season === 1 ? 'hut' : 'home'), n, i.get[n]);
    return (t.trades++, !0);
  }
  function p1(t, e) {
    if (t.season !== 3) return !1;
    let i = nt(t)[e];
    return !i || i.build
      ? !1
      : i.kind === 'home' && !t.heat && Jo(t, { wood: No(t) })
        ? ((t.heat = !0), t.events.push({ i: e, value: 0, good: 'fire' }), !0)
        : i.kind === 'barn' && !t.food && Jo(t, { hay: Xo(t) })
          ? ((t.food = !0), t.events.push({ i: e, value: 0, good: 'sheep' }), !0)
          : !1;
  }
  function pl(t) {
    let e = Math.min(8, 3 + t.year - 1876),
      i = Xo(t),
      n = No(t),
      a = (s) => ({ label: Ot[s].title, done: xi(t, s), action: 'make-' + s }),
      r = (s, o, d, c) => ({ label: s + ' · ' + Math.min(o, d) + '/' + d, done: o >= d, action: c });
    switch (t.season) {
      case 0:
        return [
          r('Napasi stado', t.milked, Math.min(4, t.year - 1875), 'herd'),
          a('haystack'),
          r('Snopovi sijena', t.stock.hay, 6, 'grass'),
        ];
      case 1:
        return [a('hut'), a('dairy'), r('Kolutovi sira', t.made, e, 'dairy')];
      case 2:
        return [
          r('Trampa', t.trades, 1, 'market'),
          a('barn'),
          r('Sijeno za zimu', t.stock.hay, i, 'grass'),
          r('Drva za zimu', t.stock.wood, n, 'forest'),
        ];
      case 3:
        return [
          { label: 'Nahrani stado u staji', done: t.food, action: 'feed' },
          { label: 'Naloži vatru u kući', done: t.heat, action: 'heat' },
        ];
    }
  }
  var ml = (t) => t.creative || pl(t).every((e) => e.done);
  function m1(t, e) {
    if (!ml(t) || (!t.creative && e !== void 0)) return !1;
    let i = e ?? (t.season + 1) % 4;
    if (
      (i === 0 && t.season === 3 && !t.creative && (t.year++, M0(t, 2)),
      i !== t.season && (t.food = t.heat = !1),
      (t.season = i),
      (t.since = 0),
      (t.graze = 0),
      (t.destination = -1),
      (t.trades = 0),
      (t.milked = 0),
      (t.made = 0),
      (t.events = []),
      (t.last = wi(t, i === 1 ? 'hut' : 'home')),
      t.last < 0 && (t.last = 8),
      i === 3 && (t.destination = wi(t, 'barn')),
      i === 1 || i === 2)
    ) {
      let n = t.layout ? { x: 72, y: 486 } : jo(18);
      for (let [a, r] of [t.guide, t.dog, t.hand, ...t.sheep].entries())
        ((r.x = n.x + (a % 4) * 22), (r.y = n.y + Math.floor(a / 4) * 13), (r.vx = 0), (r.vy = 0));
    }
    return !0;
  }
  var hl = (t, e) => (t <= e + 1e-9 ? 0 : t - e);
  function D4(t, e, i, n) {
    if (Dt(e.kind)) {
      let r = e.kind === 'pasture' && xi(t, 'spring');
      e.wait = hl(e.wait, n * (r ? 2 : 1));
      return;
    }
    let a = Ot[e.kind];
    if (
      !(
        !a.goods ||
        (e.kind === 'haystack' && t.season === 3) ||
        (e.kind === 'orchard' && t.season !== 2)
      ) &&
      !(e.kind === 'dairy' && t.stock.milk < 2) &&
      ((e.wait = hl(e.wait, n)), !(e.wait > 0))
    ) {
      e.kind === 'dairy' && (t.stock.milk -= 2);
      for (let r of Zi) a.goods[r] && Qo(t, i, r, a.goods[r]);
      ((e.wait = a.time / (1 + (e.level - 1) * 0.55)), (e.active = 1.05));
    }
  }
  function g1(t, e) {
    ((t.time += e),
      (t.since += e),
      nt(t).forEach((i, n) => {
        i &&
          ((i.active = hl(i.active, e)),
          i.build > 0
            ? ((i.build = hl(i.build, e)),
              i.build ||
                (t.events.push({ i: n, value: 0, good: 'done' }),
                (i.active = 0.83),
                (i.wait = 3),
                t.built++))
            : D4(t, i, n, e));
      }),
      I4(t, e));
  }
  function cl(t, e, i, n, a) {
    let r = e - t.x,
      s = i - t.y,
      o = Math.hypot(r, s) || 1,
      d = Math.min(o * 3.8, n) / o,
      c = 1 - Math.exp(-6 * a);
    ((t.vx += (r * d - t.vx) * c),
      (t.vy += (s * d - t.vy) * c),
      (t.x += t.vx * a),
      (t.y += t.vy * a),
      (t.walk += Math.hypot(t.vx, t.vy) * a),
      Math.abs(t.vx) > 6 && (t.face = Math.sign(t.vx)));
  }
  function R4(t) {
    return nt(t).findIndex((e) => e?.kind === 'pasture' && !e.wait);
  }
  function I4(t, e) {
    let i = nt(t),
      n = t.season === 1;
    (t.season === 3 && (t.destination = wi(t, 'barn')),
      t.destination < 0 && t.season !== 3 && (t.since > 12 || t.milked > 0) && (t.destination = R4(t)));
    let a = t.destination >= 0 && i[t.destination]?.kind === 'pasture' && !i[t.destination].wait,
      r = wi(t, 'pen'),
      s = t.destination >= 0 ? Ci(t, t.destination) : r < 0 ? jo(n ? 14 : 13) : Ci(t, r),
      o = t.layout ? 0.67 : 1,
      d = s.x,
      c = s.y + (a ? 8 : 42) * o;
    cl(t.guide, Et(d - 82, 30, 960), Et(c + 24, 35, 611), 118, e);
    let l = Ci(t, t.last);
    cl(t.hand, Et(l.x + 63, 32, 967), Et(l.y + 64, 26, 610), 126, e);
    let h = 0,
      f = 0,
      m = 0;
    for (let p = 0; p < t.sheep.length; p++) {
      let u = t.sheep[p],
        v = Math.min(92, 22 + Math.sqrt(p) * 21) * o,
        M = t.time * 0.4 + u.offset,
        S = p * 2.39996,
        T = d + Math.cos(S) * v + Math.cos(M * 1.5) * 12,
        P = c + Math.sin(S) * v * 0.87 + Math.sin(M) * 16;
      for (let y of t.sheep) {
        if (y === u) continue;
        let I = Math.hypot(y.x - u.x, y.y - u.y);
        I > 0 &&
          I < 45 * o &&
          ((T += ((u.x - y.x) * (45 * o - I)) / I), (P += ((u.y - y.y) * (45 * o - I)) / I));
      }
      for (let y = 0; y < i.length; y++) {
        let I = i[y];
        if (!I || Dt(I.kind) || I.kind === 'garden' || y === t.destination) continue;
        let E = Ci(t, y),
          A = E.x - u.x,
          _ = E.y - u.y;
        if (Math.abs(A) > 81 || Math.abs(_) > 81) continue;
        let $ = T - u.x,
          k = P - u.y,
          J = Math.hypot($, k) || 1,
          F = ($ * A + k * _) / J,
          j = (k * A - $ * _) / J;
        if (F > 0 && F < J && Math.abs(j) < 46 * o) {
          let Z = j < 0 ? -1 : 1;
          ((T = E.x - ((Z * k) / J) * 56 * o), (P = E.y + ((Z * $) / J) * 56 * o));
          break;
        }
      }
      (cl(u, Et(T, 30, 975), Et(P, 22, 610), 104 + 11 * Math.cos(M), e),
        (f += u.x),
        (m += u.y),
        Math.hypot(u.x - d, u.y - c) < 125 && h++);
    }
    ((f /= t.sheep.length), (m /= t.sheep.length));
    let g = Math.atan2(m - c, f - d),
      b = Math.hypot(m - c, f - d) > 85;
    if (
      (cl(
        t.dog,
        Et(f + (b ? Math.cos(g) * 43 : 79 * Math.cos(t.time * 0.82)), 35, 962),
        Et(m + (b ? Math.sin(g) * 43 : 51 * Math.sin(t.time * 0.82)), 24, 605),
        245,
        e,
      ),
      a && h >= Math.ceil(t.sheep.length * 0.52) && ((t.graze += e), t.graze >= 3.2 - 1e-9))
    ) {
      let p = i[t.destination];
      (t.milked++,
        Qo(t, t.destination, 'milk', Math.ceil(t.sheep.length * 0.61)),
        (p.wait = Ri.pasture.time),
        (p.active = 0.9),
        (t.graze = 0),
        (t.destination = -1));
    }
  }
  var Pl = ['leaf', 'sun', 'fall', 'snow'];
  var jn = [
      {
        name: 'Kuči',
        summit: 'Kučka planina',
        info: [
          'Jedno ognjište i pet ovaca. Prvi izdig čeka.',
          'A single hearth and five sheep. Your first summer move awaits.',
        ],
      },
      {
        name: 'Durmitor',
        summit: 'Jezera',
        info: [
          'Visoki pašnjaci i kuće od kamena. Svako šišanje donosi dvije vune više.',
          'High pastures and stone houses. Two more fleeces at every shearing.',
        ],
      },
      {
        name: 'Bjelasica',
        summit: 'Jelovica',
        info: [
          'Vlažne livade pod bukovom šumom. Usjevi brže sazrijevaju.',
          'Damp meadows below the beech forest. Crops mature faster.',
        ],
      },
    ],
    As = [
      ['Stočarstvo', 'Shepherding'],
      ['Sirarstvo', 'Dairy'],
      ['Tkanje', 'Weaving'],
      ['Ratarstvo', 'Farming'],
    ],
    E0 = [
      ['Više mlijeka po ispaši', 'More milk per grazing'],
      ['Brže zrenje i prerada', 'Faster dairy work'],
      ['Više vune i brže tkanje', 'Extra wool and faster weaving'],
      ['Brže rastu usjevi', 'Crops grow faster'],
    ],
    Al = [
      ['Mliječna', 'Milk'],
      ['Runasta', 'Fleece'],
      ['Otporna', 'Hardy'],
    ],
    El = [
      ['Raž', 'Rye'],
      ['Lan', 'Flax'],
      ['Kupus', 'Cabbage'],
    ],
    L0 = ['rye', 'flax', 'cabbage'],
    Es = ['wool', 'rye', 'flax', 'cabbage', 'aged', 'cream', 'bread', 'cloth', 'rug', 'coins'],
    Ls = {
      clear: [
        ['Vedro', 'Clear'],
        ['Dobar dan za ispašu.', 'A good day for grazing.'],
      ],
      rain: [
        ['Kiša', 'Rain'],
        ['Zaliva sve posijane njive.', 'Waters all planted fields.'],
      ],
      mist: [
        ['Magla', 'Mist'],
        ['U hladu brže zrije sir.', 'Cheese ripens quickly in the shade.'],
      ],
      hot: [
        ['Žega', 'Heat'],
        ['Zalij njive ili sagradi česmu.', 'Water your fields or build a fountain.'],
      ],
      wind: [
        ['Bura', 'Wind'],
        ['Vuna se brzo suši za razboj.', 'Wool dries faster for the loom.'],
      ],
      snow: [
        ['Snijeg', 'Snow'],
        ['Uz toplu vatru poslovi idu brže.', 'A warm hearth speeds up craft work.'],
      ],
    },
    E1 = [
      'Stana',
      'Petar',
      'Jovana',
      'Vasilije',
      'Anđa',
      'Savo',
      'Jelena',
      'Luka',
      'Marija',
      'Milan',
      'Danica',
      'Radovan',
      'Vjera',
      'Janko',
      'Kata',
      'Andrija',
      'Milena',
      'Marko',
      'Vesna',
      'Vuk',
      'Ruža',
      'Tomo',
      'Anika',
      'Božo',
    ],
    xl = [
      'Bijela',
      'Šara',
      'Ruda',
      'Zora',
      'Rumenka',
      'Biserka',
      'Duga',
      'Sivka',
      'Mila',
      'Đurđa',
      'Pega',
      'Rosa',
      'Gara',
      'Dara',
    ],
    Zo = (t, e, i, n, a, r) => ({ id: t, name: e, born: i, parent: n, partner: a, job: r, years: 0 });
  function L1(t = 0, e = !1) {
    let i = c1(e),
      n = [
        Zo(0, 'Stana', 1844, -1, 1, 0),
        Zo(1, 'Petar', 1842, -1, 0, 1),
        Zo(2, 'Jovana', 1866, 0, -1, 2),
        Zo(3, 'Vasilije', 1871, 0, -1, 3),
      ],
      a = { ...i.stock, ...Object.fromEntries(Es.map((s) => [s, e ? 99 : 0])) };
    e || ((a.coins = 5), (a.wool = 2), (a.rye = 1));
    let r = {
      ...i,
      stock: a,
      version: 1,
      trip: null,
      trips: 0,
      region: t,
      kin: n,
      leader: 0,
      heir: 2,
      house: 1,
      founded: 1876,
      serial: 4,
      lineage: [{ name: n[0].name, year: 1876 }],
      breeding: [],
      pair: null,
      sheared: !1,
      fields: {},
      climate: 'clear',
      cloudIn: 19,
      weatherStep: 0,
      weatherSeed: 1876 + t * 533,
      work: [],
      friendship: [0, 0, 0],
      favours: [!1, !1, !1],
      choice: -1,
      theme: t === 0 ? 0 : t + 3,
      unlocked: [0, ...(t > 0 ? [t + 3] : [])],
      picked: 0,
      sewn: 0,
      recipes: 0,
      deliveries: 0,
      lambs: 0,
      letters: [],
      activities: 0,
      feast: -1,
      goal: 0,
      reputation: 0,
    };
    if (t === 1) {
      r.stock.stone += 6;
      for (let s of r.maps) s.reverse();
    } else if (t === 2) {
      r.stock.hay += 6;
      for (let s of r.maps) s.push(...s.splice(0, 5));
    }
    return ((r.last = wi(r, 'home')), D0(r), r);
  }
  var ft = (t, e) => t.year - e.born,
    Ki = (t) => t.kin.find((e) => e.id === t.leader),
    ys = (t) => t.kin.filter((e) => e.parent === t.leader),
    Yo = (t, e) =>
      Math.min(
        4,
        t.kin.reduce(
          (i, n) =>
            i +
            (n.job === e && n.id !== t.trip?.member && ft(t, n) >= 10 && ft(t, n) < 68
              ? 1 + Math.floor(n.years / 6)
              : 0),
          0,
        ),
      );
  function y1(t, e, i) {
    let n = t.kin.find((a) => a.id === e);
    return !n || ft(t, n) < 10 || ft(t, n) >= 68 || !As[i] || n.job === i
      ? !1
      : ((n.job = i), (n.years = 0), !0);
  }
  function D1(t, e) {
    return ys(t).some((i) => i.id === e) ? ((t.heir = e), !0) : !1;
  }
  function y0(t) {
    let e = t.kin.find((i) => i.id === t.heir);
    return e && e.parent === t.leader && ft(t, e) >= 18 && t.year - t.founded >= 12 ? e : null;
  }
  function A0(t, e, i = 0) {
    let n = t.serial++,
      a = Lt(n * 341 + 52),
      r = Zo(n, E1[n % E1.length], t.year - i, e, -1, Math.floor(a() * 4));
    return (t.kin.push(r), r);
  }
  function Z4(t) {
    let e = y0(t);
    if (!e || t.creative) return !1;
    ((t.leader = e.id), t.house++, (t.founded = t.year), t.lineage.push({ name: e.name, year: t.year }));
    let i = A0(t, -1, Math.max(19, ft(t, e) - 2));
    return ((i.partner = e.id), (e.partner = i.id), (t.heir = A0(t, e.id).id), (t.reputation += 10), !0);
  }
  function Y4(t, e) {
    for (let r of t.kin) ft(t, r) > 10 && ft(t, r) <= 68 && r.years++;
    ((t.kin = t.kin.filter((r) => ft(t, r) < 76 || r.id === t.leader)),
      !t.layout &&
        (t.year - t.founded === 4 ||
          (t.year - t.founded === 9 &&
            t.maps[0].filter((r) => r?.kind === 'home' && !r.build).length > 1)) &&
        A0(t, t.leader),
      !t.layout && (t.year - t.founded >= 20 || ft(t, Ki(t)) >= 60) && y0(t) && Z4(t));
    let i = t.pair,
      n = i ? 1 + +(i[1] === 2) : 0;
    t.sheep.splice(e + n);
    let a = i ? t.breeding[i[0]].trait : 0;
    ((t.lambs += t.sheep.length - e), D0(t, i ? [a, i[1]] : void 0));
    for (let [r, s] of t.breeding.entries())
      t.year - s.born < 10 + (r % 3) ||
        (t.breeding[r] = {
          name: xl[(r + t.year) % xl.length] + (r >= 14 ? ' II' : ''),
          born: t.year - 1,
          trait: s.trait,
        });
    ((t.pair = null), (t.sheared = !1));
  }
  function D0(t, e) {
    for (; t.breeding.length < t.sheep.length;) {
      let i = t.breeding.length,
        n = e ? e[(i + t.year) % 2] : i % 3;
      (t.breeding.push({
        name: xl[i % xl.length] + (i >= 14 ? ' II' : ''),
        trait: n,
        born: e ? t.year : t.year - 3,
      }),
        n === 2 && (t.sheep[i].offset = 5.9));
    }
  }
  function R1(t, e, i) {
    return t.pair ||
      t.season === 3 ||
      i < 0 ||
      i > 2 ||
      !t.breeding[e] ||
      Yi(t) <= t.sheep.length ||
      t.breeding[e].born === t.year ||
      !Rr(t, { hay: 2 })
      ? !1
      : ((t.pair = [e, i]), !0);
  }
  var I1 = (t, e) => t.breeding.filter((i) => i.trait === e).length;
  function _1(t) {
    return t.sheared || t.season > 1
      ? !1
      : ((t.sheared = !0),
        (t.stock.wool += t.sheep.length + I1(t, 1) + Yo(t, 2) + (t.region === 1 ? 2 : 0)),
        !0);
  }
  function Mt(t, e) {
    return t.creative || Object.entries(e).every(([i, n]) => t.stock[i] >= n);
  }
  function mi(t, e, i = 1) {
    for (let [n, a] of Object.entries(e)) t.stock[n] += a * i;
  }
  function Rr(t, e) {
    return Mt(t, e) ? (t.creative || mi(t, e, -1), !0) : !1;
  }
  var Ll = (t, e) => (t.season === 1 ? 'u' : 'v') + e,
    Xn = (t, e) => t.fields[Ll(t, e)];
  function U1(t, e, i) {
    let n = nt(t)[e];
    return !L0[i] || t.season === 3 || n?.kind !== 'garden' || n.build || Xn(t, e) || !Rr(t, { hay: 1 })
      ? !1
      : ((t.fields[Ll(t, e)] = { seed: i, age: 0, watered: xi(t, 'spring') || t.climate === 'rain' }),
        !0);
  }
  function $1(t, e) {
    let i = Xn(t, e);
    if (!i) return !1;
    if (i.age >= 1) {
      let n = 3 + +i.watered;
      ((t.stock[L0[i.seed]] += n), (t.picked += n), delete t.fields[Ll(t, e)]);
    } else if (!i.watered) i.watered = !0;
    else return !1;
    return !0;
  }
  var Jn = [
    { key: 'cream', cost: { milk: 2 }, seconds: 7, job: 1 },
    { key: 'aged', cost: { cheese: 2 }, seconds: 14, station: 'dairy', job: 1 },
    { key: 'rug', cost: { wool: 3 }, seconds: 11, job: 2 },
    { key: 'cloth', cost: { flax: 2, wool: 1 }, seconds: 8, job: 2 },
    { key: 'bread', cost: { rye: 1 }, seconds: 6, job: 3 },
    { key: 'cheese', cost: { milk: 2 }, seconds: 6, job: 1 },
  ];
  function yl(t, e) {
    let i = Jn[e];
    return i && t.work.length < 3 && (!i.station || xi(t, i.station)) && Mt(t, i.cost);
  }
  function k1(t, e) {
    return !yl(t, e) || !Rr(t, Jn[e].cost) ? !1 : (t.work.push({ recipe: e, left: Jn[e].seconds }), !0);
  }
  function B1(t, e) {
    if (!t.work[e]) return !1;
    let i = t.work.splice(e, 1)[0];
    return (t.creative || mi(t, Jn[i.recipe].cost), !0);
  }
  var sn = [
      {
        name: 'Jela',
        place: 'Medun',
        greeting: ['Na putu do pazara staje i kod nas.', 'She stops here on her way to market.'],
      },
      {
        name: 'Mitar',
        place: 'Kolašin',
        greeting: ['Donosi vijesti sa sjevera.', 'Brings news from the north.'],
      },
      {
        name: 'Vida',
        place: 'Žabljak',
        greeting: ['Dobro poznaje planinske staze.', 'Knows the highland trails by heart.'],
      },
    ],
    K4 = [
      [{ rye: 1 }, { bread: 1 }, { cheese: 2 }, { cream: 1 }, { aged: 1 }, { cabbage: 3 }],
      [{ wool: 2 }, { rug: 1 }, { cloth: 1 }, { cheese: 1 }, { rye: 2 }, { bread: 2 }],
      [{ hay: 3 }, { cream: 1 }, { cabbage: 2 }, { cheese: 2 }, { rug: 1 }, { aged: 1 }],
    ],
    G4 = [
      { stone: 2, coins: 4 },
      { wood: 3, coins: 5 },
      { hay: 4, coins: 4 },
    ];
  function Dl(t, e) {
    let i = K4[e][(t.season + (t.year - 1876) * 3) % 6],
      n = G4[e];
    return { wanted: i, gift: { ...n, coins: n.coins + Math.min(4, t.friendship[e]) } };
  }
  function H1(t, e) {
    if (t.favours[e] || !sn[e]) return !1;
    let { wanted: i, gift: n } = Dl(t, e);
    return Rr(t, i)
      ? (mi(t, n),
        t.friendship[e]++,
        t.deliveries++,
        (t.favours[e] = !0),
        t.trades++,
        (t.reputation += 3),
        t.friendship[e] === 3 && !t.unlocked.includes(e + 1) && t.unlocked.push(e + 1),
        !0)
      : !1;
  }
  function C1(t, e) {
    return f1(t, e) ? (D0(t), !0) : !1;
  }
  var Rl = [
      {
        name: ['Pokidana ograda', 'A broken fence'],
        note: [
          'Komšije spremaju tor. Možeš li pomoći?',
          'The neighbours are mending their fold. Can you help?',
        ],
        ask: { wood: 3 },
        reward: { wool: 2, coins: 3 },
        other: { hay: 2 },
      },
      {
        name: ['Prvi cvjetovi', 'First blossoms'],
        note: [
          'Djeca donose cvijeće sa livade. Uredi baštu ili ih pošalji po drva.',
          'The children gather meadow flowers. Tend the garden or send them for wood.',
        ],
        ask: { hay: 1 },
        reward: { rye: 2, cabbage: 1 },
        other: { wood: 2 },
      },
      {
        name: ['Na raskršću', 'At the pass'],
        note: ['Stiže karavan s primorja. Putnici su gladni.', 'A caravan from the coast is hungry.'],
        ask: { bread: 1 },
        reward: { coins: 6, flax: 2 },
        other: { milk: 1 },
      },
      {
        name: ['Moba', 'Many hands'],
        note: [
          'Rođaci nude pomoć za jedan dan. Nahrani ih ili im pokaži stazu.',
          'Relatives offer a day of work. Feed them or show them the trail.',
        ],
        ask: { cheese: 1 },
        reward: { wood: 8, stone: 5 },
        other: { wool: 1 },
      },
      {
        name: ['Jesenji pazar', 'Autumn fair'],
        note: [
          'Na pazaru traže tkanje za prvu slanu.',
          'Woven cloth is in demand before the first frost.',
        ],
        ask: { cloth: 1 },
        reward: { coins: 12, hay: 7 },
        other: { hay: 3 },
      },
      {
        name: ['Duga kiša', 'A long rain'],
        note: [
          'Skloni snopove pod novi krov ili sačuvaj suva drva.',
          'Shelter the crop under a fresh roof or collect dry wood.',
        ],
        ask: { stone: 3 },
        reward: { hay: 9, rye: 2 },
        other: { wood: 3 },
      },
      {
        name: ['Sijelo', 'Winter gathering'],
        note: [
          'Večeras se uz ognjište čuje pjesma. Podijeli hljeb.',
          'Tonight the hearth is full of song. Share a loaf.',
        ],
        ask: { bread: 1 },
        reward: { wool: 4, coins: 4 },
        other: { rye: 1 },
      },
      {
        name: ['Sniježni put', 'Snow on the road'],
        note: [
          'Zameteni putnici pitaju za vuneni pokrivač.',
          'Travellers caught in snow ask for a wool blanket.',
        ],
        ask: { rug: 1 },
        reward: { coins: 11, wood: 5 },
        other: { stone: 2 },
      },
    ],
    Il = (t) => 2 * t.season + ((t.year + t.region) % 2);
  function w1(t, e) {
    if (t.choice >= 0) return !1;
    let i = Il(t),
      n = Rl[i];
    return e && !Rr(t, n.ask)
      ? !1
      : ((t.choice = +e),
        mi(t, e ? n.reward : n.other),
        (t.reputation += e ? 3 : 1),
        t.letters.includes(i) || t.letters.push(i),
        !0);
  }
  var _l = [
    { name: ['Prva ispaša', 'First grazing'], check: (t) => t.activities, total: 1, act: 'herd' },
    {
      name: ['Ruke od vune', 'First shearing'],
      check: (t) => +t.sheared + t.sewn,
      total: 1,
      act: 'flock',
    },
    { name: ['Dar iz njive', 'First harvest'], check: (t) => t.picked, total: 3, act: 'field' },
    { name: ['Razboj', 'A working loom'], check: (t) => t.sewn, total: 1, act: 'make' },
    { name: ['Susjedi', 'Neighbours'], check: (t) => t.deliveries, total: 3, act: 'pazar' },
    { name: ['Jaganjci', 'Spring lambs'], check: (t) => t.lambs, total: 2, act: 'flock' },
    { name: ['Dobri domaćini', 'Good hosts'], check: (t) => t.letters.length, total: 6, act: 'letter' },
    {
      name: ['Tri prijatelja', 'Three friends'],
      check: (t) => Math.min(...t.friendship),
      total: 3,
      act: 'pazar',
    },
    { name: ['Majstor zanata', 'Master artisan'], check: (t) => t.recipes, total: 15, act: 'make' },
    { name: ['Novo koljeno', 'A new generation'], check: (t) => t.house, total: 2, act: 'family' },
    { name: ['Porodični ugled', 'A good name'], check: (t) => t.reputation, total: 180, act: 'pazar' },
    { name: ['Tri koljena', 'Three generations'], check: (t) => t.house, total: 3, act: 'family' },
  ];
  function F1(t) {
    let e = _l[t.goal];
    return !e || e.check(t) < e.total
      ? !1
      : (t.goal++, (t.stock.coins += 2 + t.goal), (t.reputation += 4), !0);
  }
  function V1(t, e) {
    return t.unlocked.includes(e) ? ((t.theme = e), !0) : !1;
  }
  function J1(t, e) {
    return h1(t, e) ? (delete t.fields[Ll(t, e)], !0) : !1;
  }
  function j1(t, e) {
    let i = t.year,
      n = t.sheep.length;
    return m1(t, e)
      ? (t.year !== i && Y4(t, n),
        (t.choice = -1),
        (t.feast = -1),
        (t.favours = [!1, !1, !1]),
        (t.climate = t.season === 3 ? 'snow' : 'clear'),
        (t.cloudIn = 15),
        (t.weatherStep = 0),
        (t.weatherSeed = (t.year * 11 + t.season * 127 + t.region) * 317),
        !0)
      : !1;
  }
  function O4(t) {
    let e = [
        ['rain', 'wind', 'clear', 'mist'],
        ['hot', 'rain', 'wind', 'clear'],
        ['mist', 'rain', 'clear', 'wind'],
        ['snow', 'clear', 'wind', 'mist'],
      ],
      i = Lt(t.weatherSeed + ++t.weatherStep),
      n = e[t.season].filter((a) => a !== t.climate);
    ((t.climate = n[Math.floor(i() * n.length)]), (t.cloudIn = 16 + Math.floor(i() * 25)));
  }
  function W4(t, e) {
    let i = t.work[0];
    if (!i) return;
    let n = Jn[i.recipe],
      a =
        (t.climate === 'wind' && n.job === 2) ||
        (t.climate === 'mist' && n.job === 1) ||
        (t.season === 3 && t.heat);
    ((i.left -= e * (1 + Yo(t, n.job) * 0.13 + (a ? 0.35 : 0))),
      i.left <= 0 &&
        (t.recipes++,
        n.job === 2 && t.sewn++,
        n.key === 'cheese' && (t.earned++, t.season === 1 && t.made++),
        t.stock[n.key]++,
        t.work.shift()));
  }
  function q4(t, e) {
    if (t.season === 3) return;
    let i = xi(t, 'spring') || t.climate === 'rain';
    for (let [n, a] of Object.entries(t.fields)) {
      if (!n.startsWith(t.season === 1 ? 'u' : 'v') || a.age >= 1) continue;
      i && (a.watered = !0);
      let r = t.climate === 'hot' && !a.watered ? 0.34 : 1;
      a.age = Math.min(
        1,
        a.age + (e / 20) * r * (1 + Number(a.watered) * 0.5 + Yo(t, 3) * 0.14 + +(t.region === 2) * 0.4),
      );
    }
  }
  function X1(t, e) {
    ((t.cloudIn -= e), t.cloudIn <= 0 && O4(t));
    let i = t.milked;
    if ((g1(t, e), t.milked > i)) {
      let n = Math.floor((Yo(t, 0) + I1(t, 0)) / 2);
      ((t.stock.milk += n), t.activities++);
      let a = [...t.events].reverse().find((r) => r.good === 'milk');
      a && (a.value += n);
    }
    (q4(t, e), W4(t, e), e3(t, e));
  }
  function N1(t, e = 24) {
    return (
      !!t &&
      t.version === 1 &&
      Array.isArray(t.kin) &&
      t.kin.every((i) => i && As[i.job]) &&
      t.kin.some((i) => i.id === t.leader) &&
      t.maps?.length === 2 &&
      t.maps.every((i) => Array.isArray(i) && i.length === e) &&
      t.sheep?.length > 0 &&
      t.breeding?.length === t.sheep.length &&
      !!jn[t.region] &&
      Array.isArray(t.work) &&
      t.work.every((i) => i && Jn[i.recipe]) &&
      Array.isArray(t.unlocked) &&
      (!t.trip || (!!Ds[t.trip.i] && Number.isFinite(t.trip.left))) &&
      !!t.fields &&
      !!t.stock &&
      Object.values(t.stock).every((i) => Number.isFinite(i) && i >= 0)
    );
  }
  var Ul = [
    {
      title: ['Sijelo', 'Gathering'],
      fee: { bread: 1, cheese: 1 },
      reward: { coins: 8, rye: 3 },
      detail: ['Priče kraj vatre zbližavaju porodicu.', 'Stories bring everyone to the hearth.'],
    },
    {
      title: ['Darovi', 'Gifts'],
      fee: { rug: 1, cream: 1 },
      reward: { coins: 11, wool: 3 },
      detail: ['Za svaku porodicu po dar.', 'Give each neighbour a winter present.'],
    },
    {
      title: ['Učenje', 'Lessons'],
      fee: { cloth: 1, cabbage: 2 },
      reward: { coins: 7, flax: 2 },
      detail: ['Stariji prenose svoje znanje.', 'The elders pass on their skills.'],
    },
  ];
  function Q1(t, e) {
    let i = Ul[e];
    if (!i || t.season !== 3 || !t.heat || t.feast >= 0 || !Rr(t, i.fee)) return !1;
    if (
      ((t.feast = e),
      mi(t, i.reward),
      (t.reputation += e === 0 ? 12 : 5),
      e === 1 &&
        (t.friendship = t.friendship.map(
          (n, a) => (n === 2 && !t.unlocked.includes(a + 1) && t.unlocked.push(a + 1), n + 1),
        )),
      e === 2)
    )
      for (let n of t.kin) ft(t, n) >= 10 && ft(t, n) < 68 && (n.years += 2);
    return !0;
  }
  var Ds = [
      { load: { cheese: 2 }, gifts: { rye: 3, coins: 6 }, duration: 22 },
      { load: { rug: 1, bread: 1 }, gifts: { wool: 5, coins: 12 }, duration: 34 },
      { load: { aged: 1, cloth: 1 }, gifts: { cream: 2, hay: 9, coins: 19 }, duration: 50 },
    ],
    $l = (t) => t.kin.find((e) => e.id !== t.leader && ft(t, e) >= 18 && ft(t, e) < 67);
  function z1(t, e) {
    let i = Ds[e],
      n = $l(t);
    return !i || !n || t.trip || !Rr(t, i.load)
      ? !1
      : ((t.trip = { i: e, member: n.id, left: i.duration }), !0);
  }
  function e3(t, e) {
    if (!t.trip || ((t.trip.left -= e * (t.climate === 'snow' ? 0.78 : 1)), t.trip.left > 0)) return;
    let i = t.trip.i;
    (mi(t, Ds[i].gifts), t.trades++, t.trips++, (t.reputation += 3 + i), (t.trip = null));
  }
  var th = [
      'Luka',
      'Zorka',
      'Vuk',
      'Anđa',
      'Jovan',
      'Danica',
      'Radule',
      'Mila',
      'Savo',
      'Jana',
      'Blažo',
      'Vjera',
      'Lazar',
      'Jelena',
      'Ilija',
      'Kata',
      'Joko',
      'Dara',
      'Miloš',
      'Ruža',
    ],
    Pg = (t) => t.year * 4 + t.season;
  function j0(t, e, i) {
    return {
      name: th[(i * 3 + e * 5) % th.length],
      village: e,
      born: t - 19 - ((i + e * 3) % 8),
      job: (i + e) % 4,
      familiarity: 0,
      met: -1,
    };
  }
  function xg(t) {
    return (
      (t.kin[0].born = 1835),
      (t.kin[1].born = 1833),
      (t.kin[2].born = 1857),
      (t.kin[3].born = 1863),
      {
        visitors: sn.map((e, i) => j0(t.year, i, 0)),
        weddings: 0,
        gifts: 0,
        births: 0,
        ties: { 0: 3, 1: 3, 2: 2, 3: 2 },
        lastBirth: 1875,
        seen: [],
      }
    );
  }
  var Ga = (t) => ys(t).find((e) => e.id === t.heir),
    ed = (t) => (t.familiarity === 0 ? {} : t.familiarity === 1 ? { wool: 1 } : { cheese: 1 }),
    ih = (t, e) => e.met === Pg(t);
  function Ag(t, e) {
    let i = t.visitors[e];
    return !i || i.familiarity >= 3 || ih(t, i) || !Mt(t, ed(i))
      ? !1
      : (t.creative || mi(t, ed(i), -1),
        i.familiarity++,
        (i.met = Pg(t)),
        i.familiarity === 2 && t.friendship[e]++,
        !0);
  }
  var nh = { cheese: 2, coins: 6 };
  function X0(t, e) {
    let i = Ga(t),
      n = t.visitors[e];
    return !!(
      i &&
      n &&
      n.familiarity === 3 &&
      i.partner === -1 &&
      ft(t, i) >= 18 &&
      t.year - n.born >= 18 &&
      t.trip?.member !== i.id &&
      Mt(t, nh)
    );
  }
  function Eg(t, e) {
    if (!X0(t, e)) return !1;
    let i = Ga(t),
      n = t.visitors[e];
    t.creative || mi(t, nh, -1);
    let a = {
      id: t.serial++,
      name: n.name,
      born: n.born,
      parent: -1,
      partner: i.id,
      job: n.job,
      years: 0,
    };
    return (
      (i.partner = a.id),
      t.kin.push(a),
      (t.ties[a.id] = 2),
      (t.friendship[e] += 2),
      t.friendship[e] >= 3 && !t.unlocked.includes(e + 1) && t.unlocked.push(e + 1),
      t.weddings++,
      (t.reputation += 12),
      (t.visitors[e] = j0(t.year, e, t.weddings + 1)),
      !0
    );
  }
  var td = { wool: 1 };
  function Lg(t, e) {
    let i = t.kin.find((n) => n.id === e);
    return !i ||
      i.id === t.leader ||
      i.id === t.trip?.member ||
      t.seen.includes(e) ||
      (t.ties[e] ?? 0) >= 5 ||
      !Mt(t, td)
      ? !1
      : (t.creative || mi(t, td, -1),
        t.gifts++,
        t.seen.push(e),
        (t.ties[e] = (t.ties[e] ?? 0) + 1),
        t.reputation++,
        t.ties[e] === 5 && (i.years += 6),
        !0);
  }
  function eh(t, e, i = 0) {
    let n = t.serial++,
      a = {
        id: n,
        born: t.year - i,
        parent: e,
        name: th[(n + 5 * t.house) % th.length],
        partner: -1,
        job: n % 4,
        years: 0,
      };
    return (t.kin.push(a), t.births++, (t.ties[n] = 1), (t.lastBirth = t.year), a);
  }
  var ah = (t) => {
    let e = Ga(t);
    return !!(e && ft(t, e) >= 18 && t.year - t.founded >= 4 && e.id !== t.trip?.member);
  };
  function N0(t) {
    let e = Ga(t);
    if (!e || !ah(t) || t.creative) return !1;
    ((t.leader = e.id),
      t.house++,
      (t.founded = t.year),
      (t.reputation += 15),
      t.lineage.push({ name: e.name, year: t.year }));
    let i = ys(t)[0] ?? eh(t, e.id);
    return ((t.heir = i.id), !0);
  }
  function yg(t) {
    if (((t.seen = []), t.season !== 0 || t.creative)) return;
    let e = new Set(t.kin.map((n) => n.id));
    for (let n of t.kin) e.has(n.partner) || (n.partner = -1);
    Ga(t) || (t.heir = (ys(t)[0] ?? eh(t, t.leader, Math.max(0, Math.min(17, ft(t, Ki(t)) - 21)))).id);
    let i = Ga(t);
    i.partner !== -1 &&
    ft(t, i) >= 19 &&
    t.year - t.lastBirth >= 2 &&
    t.kin.filter((n) => n.parent === i.id).length < 2
      ? eh(t, i.id)
      : t.year - t.founded === 5 && ys(t).length < 3 && ft(t, Ki(t)) < 54 && eh(t, t.leader);
    for (let [n, a] of t.visitors.entries())
      t.year - a.born >= 55 && (t.visitors[n] = j0(t.year, n, t.year - 1876));
    ft(t, Ki(t)) >= 68 && ah(t) && N0(t);
  }
  var Tn = [...Zi, ...Es.filter((t) => t !== 'coins')],
    M3 = {
      wood: 2,
      stone: 2,
      hay: 1,
      milk: 2,
      cheese: 5,
      rye: 3,
      flax: 3,
      cabbage: 2,
      wool: 3,
      cream: 6,
      aged: 13,
      rug: 11,
      cloth: 12,
      bread: 5,
      coins: 1,
    },
    sh = [
      ['rye', 'hay', 'flax', 'bread'],
      ['wood', 'stone', 'cabbage', 'cloth'],
      ['wool', 'milk', 'cheese', 'aged'],
    ],
    rh = [
      ['wool', 'aged', 'rug'],
      ['hay', 'cream', 'cheese'],
      ['flax', 'bread', 'rye'],
    ],
    Q0 = (t, e) => sh[t].includes(e),
    z0 = ['bread', 'cabbage', 'rye', 'cheese'];
  function Dg() {
    return {
      towns: sn.map((t, e) => {
        let i = Lt(1876 + e * 41);
        return {
          stock: Object.fromEntries(Tn.map((a) => [a, Math.floor(5 + i() * 6 + (Q0(e, a) ? 8 : 0))])),
          cash: 45 + e * 9,
          people: 17 + e * 5,
          flows: 0,
          tax: 0,
          export: sh[e][0],
          demand: rh[e][0],
          road: 0,
        };
      }),
      barter: 0,
      families: 0,
      hunger: 0,
      paid: 0,
      accounts: [],
      milled: 0,
      period: 0,
    };
  }
  var Z0 = (t) => t.maps[0].filter((e) => e?.kind === 'home' && !e.build).length,
    oh = (t) => Math.max(0, Z0(t) - 1),
    Y0 = (t) => z0.reduce((e, i) => e + t.stock[i], 0);
  function Rg(t) {
    return t.creative || t.families >= oh(t) || !Mt(t, { coins: 6, hay: 3 })
      ? !1
      : (mi(t, { coins: 6, hay: 3 }, -1), t.families++, (t.reputation += 3), !0);
  }
  function id(t, e, i, n) {
    let a = t.towns[e],
      r =
        (i === 'hay' && t.season === 3) ||
        (i === 'wood' && t.season > 1) ||
        (i === 'cheese' && t.season === 2)
          ? 1.24
          : 1,
      s = i === a.demand ? 1.34 : i === a.export ? 0.74 : 1,
      o = Math.min(0.16, t.friendship[e] * 0.018 + a.road * 0.04),
      d = Et((13 - a.stock[i]) / 18 + 0.92, 0.65, 1.65),
      c = Math.max(1, M3[i] * r * s * d);
    return n ? Math.max(2, Math.ceil(c * (1.16 - o))) : Math.max(1, Math.floor(c * (0.73 + o)));
  }
  function dh(t, e, i, n) {
    let a = t.towns[e];
    if (!a || !Tn.includes(i)) return !1;
    let r = id(t, e, i, n);
    return n ? a.stock[i] > 0 && t.stock.coins >= r : t.stock[i] > 0 && a.cash >= r;
  }
  function Ig(t, e, i, n) {
    if (!dh(t, e, i, n)) return !1;
    let a = t.towns[e],
      r = id(t, e, i, n),
      s = n ? 1 : -1;
    return (
      (a.stock[i] -= s),
      (a.cash += s * r),
      a.flows++,
      (t.stock[i] += s),
      (t.stock.coins -= s * r),
      t.barter++,
      t.trades++,
      !n && a.demand === i && a.tax < 3 && (a.tax++, t.reputation++),
      !n && a.flows % 8 === 0 && t.friendship[e]++,
      t.friendship[e] >= 3 && !t.unlocked.includes(e + 1) && t.unlocked.push(e + 1),
      !0
    );
  }
  function _g(t, e) {
    let i = t.towns[e];
    if (!i) return !1;
    let n = K0(t, e);
    return i.road >= 2 || !Mt(t, n) || t.friendship[e] < 2 + i.road
      ? !1
      : (t.creative || mi(t, n, -1), i.road++, (t.reputation += 6), !0);
  }
  var K0 = (t, e) => ({ wood: 5, stone: 6, coins: 8 + (t.towns[e]?.road ?? 0) * 6 });
  function Ug(t, e) {
    if (!H1(t, e)) return !1;
    t.friendship[e] >= 3 && !t.unlocked.includes(e + 1) && t.unlocked.push(e + 1);
    let i = t.towns[e];
    return (i.people++, (i.cash += 8), i.flows++, !0);
  }
  function $g(t, e) {
    for (t.period += e; t.period >= 14;) {
      t.period -= 14;
      for (let [i, n] of t.towns.entries()) {
        for (let a of Tn) {
          let r = a === n.demand ? 1 : 0,
            s = Q0(i, a) ? 2 + n.road : n.stock[a] < 3 ? 1 : 0;
          n.stock[a] = Et(n.stock[a] + s - r, 0, 32 + n.road * 8);
        }
        n.cash = Math.min(82 + n.people * 2, n.cash + 5 + n.road * 2);
      }
      !t.creative &&
        t.families > t.hunger &&
        ((t.stock.wood += t.families - t.hunger),
        t.season !== 3 && (t.stock.hay += Math.ceil((t.families - t.hunger) / 2)),
        (t.milled += t.families - t.hunger));
    }
  }
  function kg(t) {
    let e = (t.year - 1876) * 4 + t.season;
    for (let [i, n] of t.towns.entries()) {
      ((n.export = sh[i][(e + i) % sh[i].length]),
        (n.demand = rh[i][(e + i) % rh[i].length]),
        (n.tax = 0),
        (n.cash += 6 + n.road * 4));
      for (let a of Tn)
        n.stock[a] = Et(n.stock[a] + (Q0(i, a) ? 5 : 1) - (rh[i].includes(a) ? 3 : 2), 0, 44);
    }
    ((t.paid = 0), (t.hunger = 0));
    for (let i = 0; i < t.families; i++) {
      let n = z0.find((a) => t.stock[a] > 0);
      if (!n) {
        t.hunger++;
        continue;
      }
      (t.stock[n]--, (t.paid += 3), (t.stock.coins += 3), t.reputation++);
    }
    (t.accounts.push(t.stock.coins), t.accounts.length > 12 && t.accounts.shift());
  }
  function Bg(t) {
    let e = z0.find((i) => t.stock[i] > 0);
    return !t.hunger || !e
      ? !1
      : (t.stock[e]--, t.hunger--, (t.paid += 3), (t.stock.coins += 3), t.reputation++, !0);
  }
  var ch = 96,
    v3 = [
      {
        label: ['Bujične vode', 'Flash flood'],
        summary: [
          'Bujica nosi zalihe sijena. Podigni suvozid uz obalu.',
          'Floodwater threatens the hay. A dry-stone wall will turn the water.',
        ],
        payment: { stone: 4 },
        protection: 'wall',
        loss: { hay: 4, wood: 1 },
      },
      {
        label: ['Suša', 'Drought'],
        summary: [
          'Pojila presušuju. Česma čuva stado.',
          'The troughs are drying up. A fountain keeps the flock watered.',
        ],
        payment: { wood: 3, stone: 2 },
        protection: 'spring',
        loss: { milk: 4, hay: 2 },
      },
      {
        label: ['Oluja', 'Gale'],
        summary: [
          'Bura nosi krovove. Zasadi jele za zaklon.',
          'A north wind is lifting the roofs. Firs can shelter the houses.',
        ],
        payment: { wood: 4 },
        protection: 'pine',
        loss: { wood: 5, stone: 2 },
      },
      {
        label: ['Sniježni nanos', 'Snowdrift'],
        summary: [
          'Snijeg je zatrpao put. Ognjište grije radnike.',
          'Snow has buried the road. Keep the workers warm with a campfire.',
        ],
        payment: { cheese: 1 },
        protection: 'fire',
        loss: { cheese: 1, wool: 2 },
      },
    ],
    S3 = (t) => t.layout[+(t.season === 1)];
  var Cg = (t) =>
      Number.isFinite(t.x) && Number.isFinite(t.y) && t.x >= 37 && t.x <= 944 && t.y >= 61 && t.y <= 599,
    Hg = (t) =>
      t === 'wall'
        ? [34, 21]
        : t === 'fire' || t === 'garden'
          ? [39, 27]
          : t === 'pine'
            ? [35, 30]
            : t === 'pasture'
              ? [62, 48]
              : Dt(t)
                ? [54, 38]
                : [45, 38];
  function lh(t, e, i, n = -1) {
    if (!Cg(i)) return !1;
    let [a, r] = Hg(e);
    return nt(t).every((s, o) => {
      if (!s || o === n) return !0;
      let d = Ci(t, o),
        [c, l] = Hg(s.kind);
      return ((d.x - i.x) / (c + a)) ** 2 + ((d.y - i.y) / (l + r)) ** 2 >= 1;
    });
  }
  function G0(t, e, i = { x: 510, y: 365 }, n = -1) {
    for (let a = 0; a < 1750; a++) {
      let r = 17 * Math.sqrt(a),
        s = a * 2.399963,
        o = { x: Math.round(i.x + Math.cos(s) * r), y: Math.round(i.y + 0.82 * Math.sin(s) * r) };
      if (lh(t, e, o, n)) return o;
    }
    return null;
  }
  function wg(t, e, i, n = -1) {
    if (!Na.includes(e) || !lh(t, e, i, n) || t.finished) return !1;
    let a = nt(t),
      r = n === -1 ? a.indexOf(null) : n;
    if (r < 0) return !1;
    if (n >= 0) {
      if (a[n]?.kind !== e || a[n]?.build) return !1;
      t.last = r;
    } else if ((e === 'home' && t.season === 1) || (e === 'hut' && t.season !== 1) || !l1(t, e, r))
      return !1;
    return ((S3(t)[r] = { x: i.x, y: i.y }), !0);
  }
  var O0 = (t, e) => ul(t, e) && !(nt(t)[e]?.kind === 'home' && Z0(t) <= t.families + 1),
    Fg = (t, e) => O0(t, e) && J1(t, e);
  function Vg(t = 0, e = !1) {
    if (![0, 1, 2].includes(t)) throw Error('Unavailable land');
    let i = L1(t, e),
      n = () => Array.from({ length: ch }, (r, s) => jo(s % 24)),
      a = {
        ...i,
        ...xg(i),
        ...Dg(),
        pc: 1,
        layout: [n(), n()],
        threat: null,
        losses: 0,
        protected: 0,
        tour: 0,
        achieved: !1,
        finished: !1,
        seasonRecord: [],
        tasks: 0,
      };
    for (let [r, s] of a.maps.entries()) {
      ((s.length = ch), s.fill(null, 24));
      let o = Lt(4600 + t * 241 + r * 7);
      for (let [l, h] of a.layout[r].slice(0, 24).entries())
        s[l] &&
          ((h.x += Math.round((o() - 0.5) * 26)),
          (h.y += Math.round((o() - 0.5) * 25)),
          (h.x = Et(h.x, 65, 912)));
      let d = r ? ['grass', 'pasture', 'stone'] : ['stone', 'grass', 'pasture'],
        c = a.season;
      a.season = r;
      for (let [l, h] of d.entries()) {
        let f = G0(a, h, { x: 190 + 300 * l, y: 220 + ((l + r) % 2) * 183 });
        f && ((a.layout[r][24 + l] = f), (s[24 + l] = Qa(h)));
      }
      a.season = c;
    }
    return (
      e && (a.unlocked = [0, 1, 2, 3, 4, 5]),
      e || ((a.stock.wood += 4), (a.stock.stone += 3), (a.stock.coins += 4)),
      (a.accounts = [a.stock.coins]),
      a
    );
  }
  function Jg(t) {
    try {
      return (
        N1(t, ch) &&
        t.pc === 1 &&
        Number.isInteger(t.year) &&
        t.year >= 1876 &&
        t.year <= 9e4 &&
        Number.isInteger(t.season) &&
        t.season >= 0 &&
        t.season <= 3 &&
        !0 &&
        t.layout.length === 2 &&
        t.layout.every((e) => e.length === ch && e.every(Cg)) &&
        t.maps.every((e) =>
          e.every((i) => !i || [...Na, 'stone', 'grass', 'forest', 'pasture'].includes(i.kind)),
        ) &&
        t.kin.length <= 140 &&
        t.sheep.length <= 28 &&
        t.towns.length === 3 &&
        t.visitors.length === 3 &&
        Tn.every((e) => Number.isFinite(t.stock[e])) &&
        t.towns.every((e) => Tn.every((i) => Number.isFinite(e.stock[i]) && e.stock[i] >= 0)) &&
        Array.isArray(t.seen) &&
        Array.isArray(t.seasonRecord) &&
        Number.isFinite(t.period) &&
        t.period >= 0 &&
        t.period < 15
      );
    } catch {
      return !1;
    }
  }
  var T3 = (t) => 4 * (t.year - 1876) + t.season,
    Yn = (t) => (t.threat && t.threat.result === null ? v3[t.season] : null);
  function W0(t, e) {
    let i = Yn(t);
    if (!i || !t.threat) return !1;
    let n = xi(t, i.protection);
    if (e && !n && !Mt(t, i.payment)) return !1;
    if (n || e)
      (n || mi(t, i.payment, -1),
        (t.threat.result = n ? 'safe' : 'repair'),
        (t.reputation += n ? 5 : 2),
        t.protected++);
    else {
      for (let [a, r] of Object.entries(i.loss)) {
        let s = a;
        t.stock[s] = Math.max(0, t.stock[s] - r);
      }
      ((t.threat.result = 'loss'), t.losses++);
    }
    return !0;
  }
  function jg(t, e) {
    t.finished ||
      e < 0 ||
      !Number.isFinite(e) ||
      (X1(t, e),
      t.creative || $g(t, e),
      t.threat && !t.threat.result && ((t.threat.left -= e), t.threat.left <= 0 && W0(t, !1)));
  }
  var q0 = (t, e) => p1(t, wi(t, e === 'heat' ? 'home' : 'barn'));
  var nd = (t) => !t.finished && ml(t) && !Yn(t);
  function Xg(t, e) {
    if (!nd(t)) return !1;
    let i = t.season,
      n = t.reputation;
    if (!j1(t, e)) return !1;
    if (
      (t.creative ||
        (t.seasonRecord.push(n),
        t.seasonRecord.length > 16 && t.seasonRecord.shift(),
        kg(t),
        yg(t),
        t.tour++,
        (t.tasks += i === 0 || i === 1 ? 3 : i === 2 ? 4 : 2)),
      !t.creative)
    ) {
      let a = T3(t);
      ((t.threat =
        a >= 2 && (a === 2 || a % 3 !== 0)
          ? { stamp: a, left: 46 + ((a * 79) % 19), result: null }
          : null),
        ef(t).every((r) => r.done) && (t.achieved = !0));
    }
    return !0;
  }
  function ef(t) {
    let e = (i, n, a) => ({ words: i, n, total: a, done: n >= a });
    return [
      e(['Prezimi', 'Winters survived'], t.year - 1876, [4, 5, 5][t.region]),
      e(['Domaćinstva', 'Households'], t.families + 1, 3),
      [
        e(['Susjedske narudžbe', 'Neighbour orders'], t.deliveries, 8),
        e(['Stado', 'Flock'], t.sheep.length, 14),
        e(['Žetva', 'Harvest'], t.picked, 60),
      ][t.region],
      e(['Svadbe', 'Weddings'], t.weddings, 1),
      e(['Zaštićeno selo', 'Disasters averted'], t.protected, 3),
      e(['Koljeno', 'Generation'], t.house, 2),
    ];
  }
  function Ng(t) {
    return t.creative
      ? []
      : [
          t.activities > 0 && 'FLOCK',
          t.tour >= 1 && 'ASCENT',
          t.earned > 0 && 'DAIRY',
          t.year > 1876 && 'HEARTH',
          t.built >= 6 && 'PLANNER',
          t.deliveries >= 3 && 'TRADER',
          t.friendship.some((e) => e >= 3) && 'FRIEND',
          t.weddings > 0 && 'WEDDING',
          t.protected >= 1 && 'SHELTER',
          t.house >= 2 && 'LEGACY',
        ].filter(Boolean);
  }
  var Qg = (t) => Ot[t].cost;
export { Lt as mulberry, Lt, Zi as BASE_GOODS, Zi, Ot as BUILDINGS, Ot, Na as BUILDING_KINDS, Na, Ri as WILD, Ri, Dt as isWild, Dt, jo as gridSpot, jo, Ci as plotPos, Ci, nt as plots, nt, Qa as newPlot, Qa, wi as findBuilt, wi, xi as hasBuilt, xi, Yi as flockCap, Yi, Xo as winterHay, Xo, No as winterWood, No, M0 as spawnSheep, M0, c1 as baseState, c1, Jo as payBase, Jo, Qo as gain, Qo, l1 as build, l1, ul as canRemoveBase, ul, h1 as removeBase, h1, u1 as upgrade, u1, v0 as work, v0, fl as BARTER, fl, p1 as winterChore, p1, pl as seasonTasks, pl, ml as seasonReady, ml, m1 as advanceSeasonBase, m1, g1 as stepBase, g1, cl as steer, cl, I4 as stepFlock, I4, jn as REGIONS, jn, As as JOBS, As, Al as SHEEP_TRAITS, Al, El as CROPS, El, L0 as CROP_KEYS, L0, Es as EXTRA_GOODS, Es, Ls as CLIMATES, Ls, L1 as householdState, L1, ft as age, ft, Yo as skill, Yo, y1 as setJob, y1, D1 as setHeir, D1, R1 as pairSheep, R1, _1 as shear, _1, Mt as canPay, Mt, mi as addGoods, mi, Rr as pay, Rr, Xn as fieldAt, Xn, U1 as plant, U1, $1 as tend, $1, Jn as RECIPES, Jn, yl as canCraft, yl, k1 as craft, k1, B1 as cancelCraft, B1, sn as NEIGHBOURS, sn, Dl as orderOf, Dl, H1 as deliverBase, H1, C1 as barter, C1, Rl as LETTERS, Rl, w1 as answerLetter, w1, _l as GOALS, _l, F1 as claimGoal, F1, j1 as advanceSeasonHousehold, j1, O4 as rollWeather, O4, X1 as stepHousehold, X1, Ul as FEASTS, Ul, Q1 as holdFeast, Q1, Ds as CARAVANS, Ds, z1 as sendCaravan, z1, Ag as courtVisitor, Ag, Eg as wed, Eg, Lg as giveGift, Lg, N0 as succession, N0, Tn as TRADE_GOODS, Tn, M3 as BASE_PRICE, M3, Rg as settleFamily, Rg, id as price, id, dh as canTrade, dh, Ig as trade, Ig, _g as buildRoad, _g, K0 as roadCost, K0, Ug as deliver, Ug, $g as stepEconomy, $g, kg as seasonEconomy, kg, Bg as feedFamily, Bg, v3 as DISASTERS, v3, lh as canPlace, lh, G0 as findSpot, G0, wg as placeBuilding, wg, Fg as removeBuilding, Fg, Vg as newGame, Vg, Jg as validState, Jg, Yn as activeThreat, Yn, W0 as resolveThreat, W0, jg as step, jg, q0 as doWinterChore, q0, nd as canAdvance, nd, Xg as advanceSeason, Xg, ef as regionGoals, ef, Ng as medals, Ng };
