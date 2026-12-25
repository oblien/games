const G = (f) => { let on = false; return () => { if (!on) { on = true; f(); } }; };
  function Te(t) {
    let e = () => {
      t = (t + 1831565813) | 0;
      let n = Math.imul(t ^ (t >>> 15), t | 1);
      return ((n ^= n + Math.imul(n ^ (n >>> 7), n | 61)), ((n ^ (n >>> 14)) >>> 0) / 4294967296);
    };
    return ((e.state = () => t), e);
  }
  var Ct,
    F,
    ge,
    ut,
    Bt,
    mt = G(() => {
      'use strict';
      ((Ct = Math.PI * 2),
        (F = (t, e = 0, n = 1) => Math.min(n, Math.max(e, t))),
        (ge = (t, e, n) => t + (e - t) * n),
        (ut = (t) => ((t = F(t)), t * t * (3 - 2 * t))),
        (Bt = (t, e) => ((t % e) + e) % e));
    });
  function Jt(t, e, ...n) {
    return Zt(...n).map((i) => ({ ...i, kind: t, r: e }));
  }
  var yn,
    Zt,
    _e,
    B2 = G(() => {
      'use strict';
      ((yn = (t, e) => ({ x: t, y: e })),
        (Zt = (...t) => Array.from({ length: t.length / 2 }, (e, n) => yn(t[n * 2], t[n * 2 + 1]))));
      _e = [
        {
          place: 'Grahovo',
          title: 'Pisma za štab',
          mission: 'letters',
          story: 'Glasniku su se u klancu rasula tri pisma. Pronađi ih i odnesi u kulu iznad sela.',
          hint: 'Priđi svakom pismu, pa se vrati do kule sa crvenim barjakom.',
          start: yn(-570, 310),
          stops: Zt(-458, 48, 143, -361, 656, 108),
          exit: yn(-52, 427),
          seal: yn(-697, -376),
          par: 24,
          tone: 1,
          night: 0.02,
          gifts: [],
          roads: [
            Zt(
              -944,
              494,
              -570,
              310,
              -458,
              48,
              -205,
              -140,
              143,
              -361,
              470,
              -248,
              656,
              108,
              338,
              289,
              -52,
              427,
              -570,
              310,
            ),
            Zt(-755, -564, -697, -376, -458, 48),
            Zt(-215, -144, -95, 70, -52, 427),
            Zt(656, 108, 985, -92),
          ],
          rocks: [
            ...Jt('hut', 39, -690, 184, -596, 16, -251, -253, 288, 176, 790, -190),
            ...Jt('tower', 43, -102, 536),
            ...Jt(
              'pine',
              23,
              -742,
              61,
              -292,
              145,
              -173,
              204,
              449,
              -21,
              -464,
              -460,
              366,
              -393,
              -625,
              -507,
              678,
              348,
            ),
            ...Jt('ruin', 28, -35, -371, 432, 390, -267, 458),
            ...Jt('rock', 41, -817, -113, 161, 7, 248, -119, -476, -274, 318, 520, 775, 269),
          ],
        },
        {
          place: 'Crni kuk',
          title: 'Vatre na grebenu',
          mission: 'fires',
          story: 'Izmaglica je prekrila prevoj. Zapali vatru na tri uzvišenja da četa nađe put.',
          hint: 'Ostani u zlatnom krugu dok se ne zatvori. Ako izađeš, plamen će polako utihnuti.',
          start: yn(3, 395),
          stops: Zt(-594, 22, 2, -426, 610, 86),
          exit: yn(3, 395),
          seal: yn(666, -421),
          par: 38,
          tone: 2,
          night: 0.81,
          gifts: ['trail'],
          roads: [
            Zt(
              -6,
              625,
              3,
              395,
              -331,
              251,
              -594,
              22,
              -405,
              -293,
              2,
              -426,
              356,
              -306,
              610,
              86,
              380,
              299,
              3,
              395,
            ),
            Zt(3, 395, 99, -120, 2, -426),
            Zt(357, -301, 666, -421, 881, -587),
          ],
          rocks: [
            ...Jt(
              'rock',
              52,
              -178,
              14,
              -245,
              -126,
              249,
              -170,
              388,
              65,
              -671,
              302,
              -498,
              -418,
              512,
              -480,
              -815,
              -51,
              853,
              108,
            ),
            ...Jt('ruin', 24, -380, 70, 13, -117, 400, 440, -136, -383),
            ...Jt(
              'pine',
              24,
              -343,
              -413,
              -820,
              157,
              216,
              65,
              -230,
              354,
              256,
              479,
              731,
              301,
              820,
              -306,
              -593,
              -297,
              71,
              550,
            ),
            ...Jt('hut', 32, -139, 478, 835, 406),
          ],
        },
        {
          place: 'Bišina',
          title: 'Posljednji karavan',
          mission: 'caravan',
          story:
            'Karavan sa zalihama kreće preko Bišine. Otprati ga do kamenog mosta prije nego što izgubi sav teret.',
          hint: 'Drži se karavana. Čeka te ako odmakneš. Odbij tri zasjede i prati ga preko mosta.',
          start: yn(-693, 251),
          stops: Zt(
            -727,
            332,
            -444,
            222,
            -315,
            -18,
            -69,
            -199,
            147,
            -81,
            324,
            -142,
            487,
            -342,
            733,
            -369,
          ),
          exit: yn(733, -369),
          seal: yn(157, 198),
          par: 54,
          tone: 0,
          night: 0.09,
          gifts: ['reach'],
          roads: [
            Zt(
              -941,
              415,
              -727,
              332,
              -444,
              222,
              -315,
              -18,
              -69,
              -199,
              147,
              -81,
              324,
              -142,
              487,
              -342,
              733,
              -369,
              967,
              -374,
            ),
            Zt(-315, -18, -584, -224, -791, -465),
            Zt(147, -81, 157, 198, 410, 419),
          ],
          rocks: [
            ...Jt(
              'rock',
              51,
              -713,
              82,
              -453,
              -73,
              -184,
              -355,
              59,
              -408,
              234,
              -332,
              460,
              50,
              308,
              192,
              -147,
              174,
              -345,
              417,
              27,
              273,
              -664,
              -432,
              620,
              -98,
            ),
            ...Jt(
              'pine',
              23,
              -620,
              -46,
              -841,
              259,
              283,
              350,
              -423,
              -326,
              -243,
              -249,
              385,
              -497,
              569,
              -536,
              681,
              -207,
              -103,
              286,
              -575,
              440,
              25,
              362,
            ),
            ...Jt('ruin', 32, 58, -8, -502, 95, 553, 288, -369, -470),
            ...Jt('hut', 36, 833, -489, 795, -200, -725, 491),
          ],
        },
        {
          place: 'Klanac',
          title: 'Nestali izviđači',
          mission: 'scouts',
          story: 'Tri izviđača ostala su iza čete. Skloni ih iz logora i izvedi ih kroz klanac.',
          hint: 'Priđi izviđaču i savladaj njegovu stražu. Oslobođeni borci pomažu ti na putu do prolaza.',
          start: yn(-662, 321),
          stops: Zt(-537, -203, 39, 258, 488, -351),
          exit: yn(776, 292),
          seal: yn(-86, -433),
          par: 43,
          tone: 1,
          night: 0.33,
          gifts: ['hawk'],
          roads: [
            Zt(-659, 644, -662, 321, -537, -203, -86, -433, 488, -351, 698, -118, 776, 292, 954, 416),
            Zt(-662, 321, -271, 100, 39, 258, 342, 187, 776, 292),
            Zt(-537, -203, -255, -16, 39, 258, 202, -53, 488, -351),
          ],
          rocks: [
            ...Jt('camp', 40, -625, -271, -50, 204, 389, -418),
            ...Jt('tower', 44, 820, 182),
            ...Jt(
              'pine',
              24,
              -420,
              -39,
              -843,
              -222,
              -567,
              444,
              367,
              60,
              630,
              -237,
              249,
              282,
              140,
              434,
              -441,
              -366,
              -76,
              -137,
              614,
              398,
              295,
              -281,
            ),
            ...Jt(
              'rock',
              46,
              -373,
              246,
              69,
              -219,
              -296,
              -298,
              418,
              355,
              526,
              -42,
              732,
              -506,
              -787,
              7,
              -199,
              390,
            ),
            ...Jt('ruin', 29, -128, 48, 142, 76, 233, -460),
          ],
        },
        {
          place: 'Vrbica',
          title: 'Noćna straža',
          mission: 'defend',
          story: 'Tabor je opkoljen. Sačuvaj barjak dok se četa okuplja na Vrbici.',
          hint: 'Odbij četiri čete. Plava traka pokazuje koliko barjak može izdržati. Poklič obnavlja dio njegove snage.',
          start: yn(-45, 100),
          stops: Zt(-586, -249, 518, -243, 422, 375, -504, 329),
          exit: yn(0, 0),
          seal: yn(299, -242),
          par: 73,
          tone: 2,
          night: 0.91,
          gifts: ['circle', 'cheer'],
          roads: [
            Zt(-965, -422, -586, -249, 0, 0, 422, 375, 901, 592),
            Zt(-839, 600, -504, 329, 0, 0, 518, -243, 852, -616),
            Zt(-344, 1, -240, -274, 95, -351, 368, 42, 140, 285, -190, 275, -344, 1),
          ],
          rocks: [
            ...Jt('camp', 42, -169, -42, 153, 10, -108, 227, 267, -362, -414, -401, 643, -110),
            ...Jt('fire', 20, -72, -152, 424, 66, -337, 384),
            ...Jt('ruin', 26, 294, 88, -301, -72, 104, -214, -34, 268),
            ...Jt('rock', 42, 643, 249, -686, -82, -573, 180, 142, 483),
            ...Jt('pine', 21, -489, 59, -384, -460, -745, 266, 573, -417, 381, 491, 707, 16, -67, -413),
          ],
        },
        {
          place: 'Vučji do',
          title: 'Barjak na visoravni',
          mission: 'summit',
          story:
            'Sviće na Vučjem dolu. Savladaj zapovjednike u oba tabora, zatim pašu u sredini. Podigni barjak na vrhu.',
          hint: 'Izaberi lijevi ili desni tabor. Izmakni se naletu zapovjednika. Kad paša padne, vrati se u zlatni krug na vrhu.',
          start: yn(-55, 475),
          stops: Zt(-605, 6, 590, -38, 0, -389),
          exit: yn(0, -389),
          seal: yn(-652, -460),
          par: 68,
          tone: 3,
          night: 0.24,
          gifts: ['thunder', 'reach'],
          roads: [
            Zt(
              -87,
              679,
              -55,
              475,
              -367,
              310,
              -605,
              6,
              -436,
              -260,
              0,
              -389,
              392,
              -248,
              590,
              -38,
              372,
              294,
              -55,
              475,
            ),
            Zt(-605, 6, -96, 75, 590, -38),
            Zt(0, -389, -96, 75, -55, 475),
            Zt(-436, -260, -652, -460, -879, -627),
          ],
          rocks: [
            ...Jt('camp', 39, -717, -77, 698, -125, 127, -471, -114, -505),
            ...Jt('tower', 42, 774, 350, -762, 302),
            ...Jt('rock', 44, -265, -31, 311, -85, 105, 244, -490, 425, 630, 268, 449, -461, -867, -292),
            ...Jt('pine', 23, 27, -151, 226, -247, 384, 127, -388, -405, -198, 308, -589, 246, 469, 454),
            ...Jt('ruin', 25, 15, 305, -400, 88, 162, 163, -315, -242),
          ],
        },
      ];
    });
  function dr(t) {
    let e = H2(t);
    return Math.floor(e / 60) + ':' + String(e % 60).padStart(2, '0');
  }
  var H2,
    Hl,
    go = G(() => {
      'use strict';
      H2 = (t) => Math.floor(t + 1e-7);
      Hl = (t, e) => H2(t) <= e;
    });
  function V2(t) {
    let e = _e[t];
    return {
      id: t,
      mask: 0,
      awake: 0,
      done: 0,
      fills: e.stops.map(() => 0),
      seal: !1,
      protect: 100,
      escort: { ...e.stops[0] },
      distance: 0,
      leg: 0,
      team: [],
      wave: 0,
      cooldown: 1.2,
      phase: 0,
      invulnerable: 0,
      flash: '',
      until: 0,
      selected: -1,
      path: [],
    };
  }
  var Ji,
    F2,
    ua,
    Qi = G(() => {
      'use strict';
      B2();
      go();
      Ji = ['I', 'II', 'III', 'IV', 'V', 'VI'];
      ((F2 = () => ({ stars: _e.map(() => 0), times: _e.map(() => 0), scores: _e.map(() => 0) })),
        (ua = (t) => {
          let e = t.stars.indexOf(0);
          return e < 0 ? _e.length - 1 : e;
        }));
    });
  function nn(t, e) {
    return t[e] ?? 0;
  }
  function Ef(t, e) {
    let n = Object.keys(Di).filter((s) => nn(t, s) < Di[s][3] && s !== 'bread'),
      i = (s) => {
        let o = s[Math.floor(e() * s.length)];
        return (n.splice(n.indexOf(o), 1), o);
      },
      r = [],
      a = n.filter((s) => s === 'hawk' || s === 'circle' || s === 'thunder' || s === 'trail');
    if ((a.length && r.push(i(a)), n.length)) {
      let s = n.filter((o) => t[o] && !r.includes(o));
      r.push(i(s.length && e() > 0.28 ? s : n));
    }
    for (; r.length < 3 && n.length;) r.push(i(n));
    return (r.length < 3 && r.push('bread'), r);
  }
  function ds(t, e) {
    return {
      health: 100 + (e === 2 ? 40 : 0) + nn(t, 'heart') * 25,
      speed: (183 + 16 * nn(t, 'wind')) * (e === 1 ? 1.15 : 1),
      cooldown: Math.max(0.95, 2.6 - (e === 1 ? 0.49 : 0) - nn(t, 'wind') * 0.27),
      power: 1 + (e === 0 ? 0.2 : 0) + nn(t, 'force') * 0.22,
      radius: 106 + nn(t, 'reach') * 16,
      angle: 1.27 + nn(t, 'reach') * 0.32,
      period: 0.63 * 0.865 ** nn(t, 'tempo'),
      pickup: 97 + nn(t, 'pull') * 57,
    };
  }
  function Cc(t = new Date()) {
    let e = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Podgorica',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(t),
      n = (i) => e.find((r) => r.type === i).value;
    return Number(n('year') + n('month') + n('day'));
  }
  var j2,
    Pf,
    Di,
    cs,
    Ic,
    fa = G(() => {
      'use strict';
      ((j2 = { campaign: 'Pohod', story: 'Do zore', endless: 'Bez kraja', daily: 'Izazov dana' }),
        (Pf = [
          {
            name: 'Gorski vuk',
            icon: 'attack',
            text: 'Jači zamah od prvog koraka. Nanosiš 20% više štete.',
          },
          { name: 'Sokolov let', icon: 'dash', text: 'Trčiš 15% brže i češće možeš u juriš.' },
          {
            name: 'Kameno srce',
            icon: 'heart',
            text: 'Počinješ sa 40 više zdravlja. Svaki novi talas vraća 12.',
          },
        ]),
        (Di = {
          hawk: ['Sivi soko', 'Soko se obrušava na protivnike.', 'Češće polijeće i pogađa jače.', 5],
          circle: [
            'Zlatno kolo',
            'Oko tebe kruže dvije zlatne zvijezde.',
            'Dodaje zvijezdu i pojačava kolo.',
            5,
          ],
          thunder: [
            'Grom s Lovćena',
            'Munja preskače na tri protivnika.',
            'Još dva skoka i jači udar.',
            5,
          ],
          trail: ['Žar', 'Iza svakog juriša ostaje vatren trag.', 'Trag duže gori i širi se.', 4],
          force: ['Gorostas', 'Svaki udar je 22% jači.', 'Još 22% snage za sve udare.', 5],
          tempo: ['Brze ruke', 'Kraći predah između zamaha.', 'Napadaš još brže.', 5],
          reach: ['Širok zamah', 'Zahvati širi luk i udaljenije mete.', 'Još veći domet i širi luk.', 4],
          wind: ['Gorski vjetar', 'Brži korak i češći juriš.', 'Korak je još brži, a predah kraći.', 4],
          pull: ['Zvijezda vodilja', 'Privlačiš zvijezde izdaleka.', 'Još veći krug privlačenja.', 3],
          heart: [
            'Čelično srce',
            'Još 25 zdravlja i oporavak od 45.',
            'Još 25 zdravlja i oporavak od 45.',
            4,
          ],
          heal: [
            'Planinski čaj',
            'Oporavi 2 zdravlja svakih 5 s.',
            'Oporavi još 2 zdravlja svakih 5 s.',
            4,
          ],
          cheer: [
            'Odjek',
            'Brži poklič. Vraća još 8 zdravlja.',
            'Poklič se brže puni i bolje liječi.',
            3,
          ],
          bread: ['Okrepljenje', 'Odmah vrati sve zdravlje.', 'Odmah vrati sve zdravlje.', 999],
        }));
      ((cs = 180), (Ic = (t) => Math.floor(5 + t * 4 + t ** 1.66 * 1.2)));
    });
  function wv(t, e) {
    let n = t.r + e.r,
      i = t.x - e.x,
      r = t.y - e.y;
    if (Math.abs(i) >= n || Math.abs(r) >= n) return;
    let a = i * i + r * r;
    if (a >= n * n) return;
    if (!a) {
      t.x += n;
      return;
    }
    let s = n / Math.sqrt(a) - 1;
    ((t.x += i * s), (t.y += r * s));
  }
  function Xt(t) {
    return t.quest ? _e[t.quest.id].rocks : N2;
  }
  function gi(t, e = N2) {
    for (let n of e) wv(t, n);
    ((t.x = F(t.x, -ft.x + t.r, ft.x - t.r)), (t.y = F(t.y, -ft.y + t.r, ft.y - t.r)));
  }
  function cr(t) {
    return ((t.seed = (Math.imul(t.seed, 1664525) + 1013904223) >>> 0), t.seed / 4294967296);
  }
  function kr(t, e, n) {
    let i = pa[e],
      r = t.step - 1,
      a = () => cr(t),
      s = 0,
      o = 0;
    if (n) ((s = n.x), (o = n.y));
    else {
      for (let c = 0; c < 14; c++) {
        let h = a() * Ct,
          u = (e === 'chief' ? 380 : 370) + a() * 220;
        if (
          ((s = t.hero.x + Math.cos(h) * u),
          (o = t.hero.y + Math.sin(h) * u),
          Math.abs(s) < ft.x && Math.abs(o) < ft.y)
        )
          break;
      }
      ((s = F(s, -ft.x + 28, ft.x - 28)),
        (o = F(o, -ft.y + 28, ft.y - 28)),
        be(t.hero, { x: s, y: o }) < 290 * 290 &&
          ((s = t.hero.x + (t.hero.x < 0 ? 355 : -355)), (o = t.hero.y)));
    }
    let l = Math.round(i.hp * (1 + r * (e === 'chief' ? 0.32 : 0.29))),
      d = {
        x: s,
        y: o,
        type: e,
        band: -1,
        goal: !1,
        id: ++t.serial,
        hp: l,
        max: l,
        r: i.r,
        power: i.power + Math.floor(r * 0.95),
        speed: (i.speed + Math.min(72, r * 5)) * (0.9 + a() * 0.22),
        vx: 0,
        vy: 0,
        face: s > t.hero.x ? -1 : 1,
        travel: a() * 44,
        cooldown: 0.48 + a(),
        wind: 0,
        charge: 0,
        angle: 0,
        hit: 0,
        stun: 0,
        orbit: 0,
        burn: 0,
        dash: -1,
      };
    return (gi(d, Xt(t)), t.enemies.push(d), d);
  }
  function kc(t = 'story', e = 1876, n = 0, i = 0) {
    t === 'daily' && (n = 0);
    let r = { x: 0, y: 0, r: 14, vx: 0, vy: 0, face: 1, travel: 0 },
      a = ds({}, n),
      s = {
        mode: t,
        quest: t === 'campaign' ? V2(i) : null,
        day: t === 'daily' ? e : 0,
        vow: n,
        seed: e,
        hero: r,
        now: 0,
        hp: a.health,
        aim: 0,
        rank: {},
        spec: a,
        kills: 0,
        chiefs: 0,
        combo: 0,
        longest: 0,
        chain: 0,
        level: 1,
        xp: 0,
        draft: [],
        offers: 1,
        strike: 0.34,
        swing: 0,
        direction: 0,
        dash: 0,
        nextDash: 0,
        dashId: 0,
        dashAngle: 0,
        grace: 0,
        power: 0,
        hit: 0,
        enemies: [],
        drops: [],
        fx: [],
        events: [],
        cool: 0.45,
        step: 1,
        shift: 30,
        serial: 0,
        bird: 0.2,
        bolt: 0.1,
        flames: [],
        heart: 5,
        trail: 0,
        shoutDelay: 0,
        slide: 11,
        danger: [],
        end: '',
      };
    if (s.quest) {
      let l = _e[i];
      Object.assign(r, l.start);
      for (let d of l.gifts) s.rank[d] = 1;
      return (
        (s.spec = ds(s.rank, n)),
        (s.step = l.intensity ?? 1 + Math.floor(i / 2)),
        (s.hp = s.spec.health),
        (s.slide = l.mission === 'caravan' ? 8 : l.mission === 'scouts' ? 12 : 1e8),
        (s.power = i === 0 ? 0 : 35),
        s
      );
    }
    let o = Te(e);
    for (let l = 0; l < 18; l++) {
      let d = l * 2.399 + o() * 0.22,
        c = 111 + (l % 6) * 30 + o() * 21;
      kr(s, l === 9 || l === 16 ? 'runner' : 'line', { x: Math.cos(d) * c, y: Math.sin(d) * c });
    }
    return s;
  }
  function lt(t, e, n, i, r = 0, a = 1, s, o) {
    t.fx.length < 225 &&
      t.fx.push({
        x: n.x,
        y: n.y,
        kind: e,
        ttl: i,
        span: i,
        angle: r,
        size: a,
        to: s ? { x: s.x, y: s.y } : void 0,
        type: o,
      });
  }
  function Uc(t) {
    let e = t.rank.circle ?? 0;
    return Array.from({ length: e ? e + 1 : 0 }, (n, i) => {
      let r = t.now * (2.71 + e * 0.25) + (i * Ct) / (e + 1),
        a = 85 + 7 * e;
      return { x: t.hero.x + Math.cos(r) * a, y: t.hero.y + Math.sin(r) * a };
    });
  }
  var ft,
    N2,
    pa,
    be,
    Vl,
    un = G(() => {
      'use strict';
      mt();
      Qi();
      fa();
      ((ft = { x: 935, y: 640 }),
        (N2 = [
          { x: -220, y: -181, r: 47, kind: 'tower' },
          { x: 235, y: -127, r: 27, kind: 'rock' },
          { x: -174, y: 100, r: 19, kind: 'fire' },
          { x: 180, y: 166, r: 24, kind: 'ruin' },
          { x: 50, y: -224, r: 13, kind: 'post' },
          { x: 23, y: 302, r: 22, kind: 'rock' },
          { x: -460, y: -20, r: 34, kind: 'ruin' },
          { x: 485, y: 36, r: 29, kind: 'rock' },
          { x: -340, y: 308, r: 25, kind: 'rock' },
          { x: 438, y: 310, r: 18, kind: 'fire' },
          { x: -400, y: -368, r: 21, kind: 'pine' },
          { x: 401, y: -414, r: 28, kind: 'ruin' },
          { x: -712, y: 46, r: 21, kind: 'post' },
          { x: 736, y: -174, r: 18, kind: 'fire' },
          { x: -75, y: -468, r: 38, kind: 'rock' },
          { x: 684, y: 392, r: 44, kind: 'tower' },
          { x: -644, y: -382, r: 36, kind: 'tower' },
          { x: 742, y: 129, r: 20, kind: 'pine' },
          { x: -695, y: 402, r: 24, kind: 'ruin' },
          { x: 225, y: 488, r: 14, kind: 'post' },
        ]),
        (pa = {
          line: { hp: 21, power: 8, speed: 49, r: 12, h: 52 },
          runner: { hp: 16, power: 11, speed: 91, r: 10, h: 47 },
          guard: { hp: 55, power: 13, speed: 39, r: 15, h: 61 },
          chief: { hp: 360, power: 19, speed: 50, r: 23, h: 85 },
        }),
        (be = (t, e) => (t.x - e.x) ** 2 + (t.y - e.y) ** 2));
      Vl = (t) =>
        t.kills * 10 +
        t.chiefs * 240 +
        t.longest * 3 +
        (t.quest
          ? Math.max(0, Math.floor((_e[t.quest.id].par * 1.3 - t.now) * 8)) + (t.quest.seal ? 250 : 0)
          : Math.floor(t.now) * 2) +
        (t.end === 'won' ? 500 : 0);
    });
  function Bc(t) {
    let e = _e[t.id];
    return e.mission === 'caravan' ? t.escort : e.mission === 'defend' ? e.exit : null;
  }
  function zi(t, e, n = 2) {
    let i = t.quest;
    ((i.flash = e), (i.until = t.now + n));
  }
  function Sn(t, e, n, i, r = !1, a = !1, s = 0, o = 101) {
    for (let l = 0; l < n; l++) {
      let d = !!s && l === 0,
        c = l * 2.4 + i * 0.44,
        h = d ? 0 : o * (0.65 + cr(t) * 0.76),
        u = d
          ? 'chief'
          : (l + 2) % 5 === 0
            ? 'runner'
            : l % 5 === 1 && t.quest.id > 0
              ? 'guard'
              : 'line',
        f = kr(t, u, { x: e.x + Math.cos(c) * h, y: e.y + Math.sin(c) * h });
      ((f.band = i),
        (f.goal = a && l % 4 !== 2),
        r && (f.sentry = { ...e }),
        d && ((f.max = f.hp = s), (f.cooldown = 1.15)));
    }
  }
  function J2(t, e) {
    let n = t.quest,
      i = _e[n.id],
      r = i.stops[e];
    n.awake |= 1 << e;
    for (let o of t.enemies) o.band === e && (o.sentry = void 0);
    let a = r.x > 0 ? -1 : 1,
      s = r.y > 0 ? -1 : 1;
    switch (i.mission) {
      case 'letters':
        Sn(t, { x: r.x + a * 235, y: r.y + s * 151 }, 6, e);
        break;
      case 'fires':
        (Sn(t, { x: r.x + a * 244, y: r.y + s * 104 }, 9, e),
          Sn(t, { x: r.x - a * 139, y: r.y + s * 186 }, 5, e));
        break;
      case 'scouts':
        Sn(t, { x: r.x + a * 185, y: r.y + s * 139 }, 4 + e, e);
        break;
      case 'summit':
        e === 2
          ? (Sn(t, r, 11, 2, !1, !1, 1e3),
            (n.phase = 1),
            t.events.push('boss'),
            zi(t, 'Paša je na visoravni!'))
          : (Sn(t, r, 9, e, !1, !1, 410), t.events.push('boss'), zi(t, 'Zapovjednik tabora'));
        break;
    }
  }
  function Q2(t, e = 0, n = 187601 + t * 39) {
    let i = _e[t],
      r = kc('campaign', n, e, t);
    switch (i.mission) {
      case 'letters':
        (i.stops.forEach((a, s) => Sn(r, a, 5 + s * 2, s, !0)), Sn(r, i.exit, 8, 3, !0));
        break;
      case 'fires':
        i.stops.forEach((a, s) => Sn(r, a, 5 + s, s, !0));
        break;
      case 'scouts':
        i.stops.forEach((a, s) => Sn(r, a, 7 + s, s, !0));
        break;
      case 'summit':
        Sn(r, { x: -23, y: 238 }, 10, 4);
        break;
      case 'caravan':
        Sn(r, { x: -448, y: 180 }, 5, 0, !1, !0);
        break;
      case 'defend':
        break;
    }
    return r;
  }
  function Zn(t) {
    let e = t.quest,
      n = _e[e.id],
      i = [],
      r = (a, s, o, l = !1, d = 0) => i.push({ x: a.x, y: a.y, index: s, kind: o, lit: l, progress: d });
    if (n.mission === 'defend') r(n.exit, 0, 'flag', !1, e.protect / 100);
    else if (n.mission === 'caravan')
      (r(e.escort, 0, 'cart', !1, e.protect / 100),
        jl(e.escort, n.exit) > 124 && r(n.exit, 3, 'home', !0));
    else {
      for (let [a, s] of n.stops.entries()) {
        if (
          (n.mission === 'summit' && a === 2 && e.done < 2) ||
          ((n.mission === 'letters' || n.mission === 'scouts') && Fl(e, a))
        )
          continue;
        let o =
          n.mission === 'letters'
            ? 'letter'
            : n.mission === 'fires'
              ? 'fire'
              : n.mission === 'scouts'
                ? 'scout'
                : 'chief';
        if (o === 'chief' && Fl(e, a)) continue;
        let l = o === 'chief' ? t.enemies.find((d) => d.band === a && d.type === 'chief') : void 0;
        r(l ?? s, a, o, Fl(e, a), e.fills[a]);
      }
      e.done === n.stops.length &&
        n.mission !== 'fires' &&
        r(n.exit, 3, 'home', !1, e.phase === 3 ? e.fills[2] : 0);
    }
    return (e.seal || r(n.seal, 4, 'seal'), i);
  }
  function Ur(t) {
    let e = t.quest,
      n = Zn(t).filter((r) => !r.lit && r.kind !== 'seal'),
      i = n.find((r) => r.index === e.selected);
    return i || n.sort((r, a) => be(r, t.hero) - be(a, t.hero))[0];
  }
  function z2(t) {
    let e = t.quest;
    switch (_e[e.id].mission) {
      case 'letters':
        return e.done === 3 ? 'Odnesi pisma u kulu' : 'Pokupi pisma · ' + e.done + '/3';
      case 'fires':
        return 'Zapali vatre · ' + e.done + '/3';
      case 'caravan':
        return (
          (jl(t.hero, e.escort) > 192 ? 'Vrati se do karavana' : 'Prati karavan') +
          ' · ' +
          Math.ceil(e.protect) +
          '%'
        );
      case 'scouts':
        return e.done === 3
          ? 'Izvedi četu iz klanca'
          : e.awake !== e.mask
            ? 'Savladaj stražu · ' + e.done + '/3'
            : 'Oslobodi izviđače · ' + e.done + '/3';
      case 'defend':
        return 'Sačuvaj barjak · ' + Math.ceil(e.protect) + '%';
      case 'summit':
        return e.done === 3
          ? 'Podigni barjak'
          : e.done === 2
            ? 'Savladaj pašu'
            : 'Savladaj zapovjednike · ' + e.done + '/2';
    }
  }
  function Z2(t, e) {
    let n = t.quest;
    if (!n || n.invulnerable > 0) return;
    let i = Bc(n);
    i &&
      ((n.protect = Math.max(0, n.protect - (e.type === 'chief' ? 12 : e.type === 'guard' ? 7 : 4))),
      (n.invulnerable = 0.48),
      lt(t, 'hit', i, 0.43, e.angle, 1.5),
      t.events.push('hit'),
      n.protect <= 0 && (t.end = 'lost'));
  }
  function $c(t, e, n, i) {
    let r = t.quest;
    ((r.mask |= 1 << e),
      r.done++,
      (r.fills[e] = 1),
      (r.selected = -1),
      (r.path = []),
      t.events.push('goal'),
      zi(t, i, 1.6),
      lt(t, 'flare', n, 0.7, 0, 118),
      (t.hp = Math.min(t.spec.health, t.hp + (t.limitedSupplies ? 4 : 9) + (t.vow === 2 ? 12 : 0))),
      (t.power = Math.min(100, t.power + (t.limitedSupplies ? 8 : 17))));
  }
  function bo(t, e, n) {
    let i = t.hp > 0 ? jl(t.hero, e) : 1 / 0;
    return n && n.hp > 0 ? Math.min(i, jl(n.hero, e)) : i;
  }
  function Iv(t, e, n, i, r) {
    let a = n.escort,
      s = bo(t, a, r) < 192,
      o = e.stops[n.leg + 1],
      l = t.enemies.filter((d) => d.goal && be(d, a) < 90 ** 2);
    if (o && s && !l.length) {
      let d = jl(a, o),
        c = Math.min(i * 48, d);
      if (
        ((a.x += ((o.x - a.x) * c) / (d || 1)),
        (a.y += ((o.y - a.y) * c) / (d || 1)),
        (n.distance += c),
        d <= c + 0.001 && (n.leg++, n.leg === 1 || n.leg === 3 || n.leg === 5))
      ) {
        n.wave++;
        let h = e.stops[n.leg + 1];
        (Sn(t, h, 9 + n.wave * 2, n.wave, !1, !0),
          Sn(t, { x: a.x - 179, y: a.y + (n.wave % 2 ? 200 : -200) }, 4 + n.wave, n.wave, !1, !0),
          t.events.push('wave'),
          zi(t, 'Zasjeda · ' + n.wave + '/3'));
      }
    } else !o && s && !t.enemies.some((d) => d.goal) && (t.end = 'won');
    (l.length && n.until < t.now && zi(t, 'Raščisti put karavanu!', 1.2),
      !o && t.enemies.some((d) => d.goal) && n.until < t.now && zi(t, 'Odbij posljednju zasjedu', 1.5));
  }
  function Cv(t, e, n, i) {
    if (t.enemies.length) return;
    if (n.wave === 4) {
      t.end = 'won';
      return;
    }
    if ((n.cooldown -= i) > 0) return;
    n.cooldown = 1.75;
    let r = e.stops[n.wave],
      a = n.wave++,
      s = n.wave === 4;
    (Sn(t, r, 11 + a * 4, a, !1, !0, s ? 360 : 0, 114),
      a > 0 && Sn(t, e.stops[(a + 2) % 4], 4 + a, a, !1, !0),
      a > 0 &&
        ((n.protect = Math.min(100, n.protect + 8)),
        (t.hp = Math.min(t.spec.health, t.hp + (t.vow === 2 ? 12 : 4)))),
      zi(t, ['Sa sjeverozapada!', 'Četa zdesna!', 'Dolaze s juga!', 'Posljednji nalet!'][a]),
      t.events.push(s ? 'boss' : 'wave'));
  }
  function kv(t, e, n) {
    let i = _e[e.id];
    e.done === 2 && !(e.awake & 4) && bo(t, i.exit, n) < 390 && J2(t, 2);
    let r = t.enemies.find((a) => a.type === 'chief' && a.band === 2);
    if (r && e.phase === 1 && r.hp < r.max * 0.54) {
      ((e.phase = 2), zi(t, 'Pojačanje s oba krila!'), t.events.push('boss'));
      for (let a of [-1, 1]) Sn(t, { x: r.x + a * 200, y: r.y + 135 }, 9, 5);
      t.slide = 1;
    }
    for (let a = 0; a < 3; a++)
      e.awake & (1 << a) &&
        !Fl(e, a) &&
        !t.enemies.some((s) => s.band === a && s.type === 'chief') &&
        ($c(t, a, i.stops[a], a === 2 ? 'Paša je pao · podigni barjak!' : 'Tabor je osvojen!'),
        a === 2 && ((e.phase = 3), (e.fills[2] = 0)));
  }
  function Rf(t, e) {
    return t.enemies.some((n) => n.hp > 0 && n.stun <= 0 && be(e, n) < 103 ** 2);
  }
  function Df(t, e, n, i = !1) {
    let r = t.quest,
      a = _e[r.id];
    if (
      ((r.invulnerable = Math.max(0, r.invulnerable - e)),
      !r.seal &&
        bo(t, a.seal, n) < 63 &&
        ((r.seal = !0),
        zi(t, 'Pronađen je pečat!'),
        lt(t, 'flare', a.seal, 0.7, 0, 140),
        t.events.push('seal'),
        (t.hp = Math.min(t.spec.health, t.hp + 28)),
        (t.power = 100)),
      a.mission === 'caravan')
    ) {
      Iv(t, a, r, e, n);
      return;
    }
    if (a.mission === 'defend') {
      Cv(t, a, r, e);
      return;
    }
    if (r.done === 3) {
      if (a.mission === 'scouts' && t.enemies.some((s) => s.band === 3)) {
        bo(t, a.exit, n) < 128 && t.now >= r.until && zi(t, 'Oslobodi prolaz!', 1.3);
        return;
      }
      bo(t, a.exit, n) < 85
        ? (a.mission !== 'summit' || (r.fills[2] += e / 2.7) >= 1) && (t.end = 'won')
        : a.mission === 'summit' && (r.fills[2] = Math.max(0, r.fills[2] - e * 0.25));
      return;
    }
    for (let [s, o] of a.stops.entries()) {
      if (Fl(r, s) || (a.mission === 'summit' && s === 2)) continue;
      let l = bo(t, o, n);
      (l < 315 && !(r.awake & (1 << s)) && J2(t, s),
        !(i && (a.mission === 'letters' || a.mission === 'fires') && l < 99 && Rf(t, o)) &&
          (a.mission === 'letters' && l < 59
            ? ($c(t, s, o, 'Pisma · ' + (r.done + 1) + '/3'), r.done === 3 && Sn(t, a.exit, 8, 3))
            : a.mission === 'fires'
              ? ((r.fills[s] = F(r.fills[s] + e * (l < 99 ? 1 / 4.3 : -0.105))),
                r.fills[s] === 1 && $c(t, s, o, 'Vatra je upaljena!'))
              : a.mission === 'scouts' &&
                l < 93 &&
                !t.enemies.some((d) => d.band === s) &&
                ($c(t, s, o, 'Izviđač je slobodan!'),
                r.team.push({ ...o, face: 1, travel: 0, swing: 0, wait: 0.2 }),
                r.done === 3 &&
                  (Sn(t, a.exit, 18, 3, !0), zi(t, 'Sa izviđačima oslobodi prolaz!', 2.2)))));
    }
    (a.mission === 'summit' && kv(t, r, n), r.done === 3 && a.mission === 'fires' && (t.end = 'won'));
  }
  function wf(t, e, n) {
    let i = t.quest;
    for (let [r, a] of i.team.entries()) {
      ((a.wait -= e), (a.swing = Math.max(0, a.swing - e)));
      let s = t.enemies
        .filter((f) => f.hp > 0 && be(f, a) < 96 ** 2)
        .sort((f, g) => be(f, a) - be(g, a))[0];
      if (s && a.wait <= 0) {
        let f = s.x - a.x,
          g = s.y - a.y;
        ((a.face = Math.sign(f) || 1), (a.swing = 0.32), (a.wait = 0.85), n(s, f, g));
      }
      let o = (r * Ct) / 3 + 0.35,
        l = t.hero.x + Math.cos(o) * 59,
        d = t.hero.y + Math.sin(o) * 59,
        c = Math.hypot(l - a.x, d - a.y) || 1,
        h = Math.min(1, e * Math.min(5, (172 + c * 0.55) / c));
      (!a.swing && Math.abs(l - a.x) > 7 && (a.face = Math.sign(l - a.x)),
        (a.travel += h * c),
        (a.x += (l - a.x) * h),
        (a.y += (d - a.y) * h));
      let u = { x: a.x, y: a.y, r: 11 };
      (gi(u, Xt(t)), (a.x = u.x), (a.y = u.y));
    }
  }
  var jl,
    Fl,
    bi = G(() => {
      'use strict';
      mt();
      un();
      Qi();
      ((jl = (t, e) => Math.sqrt(be(t, e))), (Fl = (t, e) => !!(t.mask & (1 << e))));
    });
  function Hc(t, e, n) {
    let i = e.x - t.x,
      r = e.y - t.y,
      a = i * i + r * r || 1;
    for (let s of n) {
      let o = F(((s.x - t.x) * i + (s.y - t.y) * r) / a),
        l = t.x + i * o - s.x,
        d = t.y + r * o - s.y;
      if (l * l + d * d < (s.r + 13.999) ** 2) return !1;
    }
    return !0;
  }
  function Vc(t, e, n) {
    let i = { x: e.x, y: e.y, r: 17 };
    gi(i, n);
    let r = { x: i.x, y: i.y };
    if (Hc(t, r, n)) return [r];
    let a = [t, r];
    for (let u of n) {
      let f = (u.r + 19) * 1.09;
      for (let g = 0; g < 8; g++) {
        let b = (g * Math.PI) / 4,
          p = { x: u.x + Math.cos(b) * f, y: u.y + Math.sin(b) * f };
        Math.abs(p.x) < ft.x - 18 && Math.abs(p.y) < ft.y - 18 && Hc(p, p, n) && a.push(p);
      }
    }
    let s = a.length,
      o = Array(s).fill(1 / 0),
      l = o.slice(),
      d = new Int16Array(s),
      c = new Uint8Array(s);
    for (o[0] = l[0] = 0; ;) {
      let u = -1,
        f = 1 / 0;
      for (let g = 0; g < s; g++) !c[g] && l[g] < f && ((u = g), (f = l[g]));
      if (u === -1) return [];
      if (u === 1) break;
      c[u] = 1;
      for (let g = 1; g < s; g++) {
        if (c[g]) continue;
        let b = o[u] + Math.sqrt(be(a[g], a[u]));
        b >= o[g] || !Hc(a[u], a[g], n) || ((o[g] = b), (l[g] = b + Math.sqrt(be(a[g], r))), (d[g] = u));
      }
    }
    let h = [];
    for (let u = 1; u !== 0; u = d[u]) h.unshift(a[u]);
    return h;
  }
  function Fc(t, e) {
    let n = t.quest;
    n && (n.path = Vc(t.hero, e, Xt(t)));
  }
  function If(t) {
    let e = t.quest;
    if (!e?.path.length) return null;
    for (; e.path.length > 1 && (be(e.path[0], t.hero) < 10 ** 2 || Hc(t.hero, e.path[1], Xt(t)));)
      e.path.shift();
    let n = e.path[0],
      i = n.x - t.hero.x,
      r = n.y - t.hero.y,
      a = Math.hypot(i, r);
    if (a < 6) return ((e.path = []), null);
    let s = Math.max(e.path.length === 1 ? 24 : 9, a);
    return { x: i / s, y: r / s };
  }
  var Mo = G(() => {
    'use strict';
    mt();
    un();
  });
  function xo(t, e, n) {
    t.grace > 0 ||
      t.dash > 0 ||
      t.hp <= 0 ||
      ((t.chain = 0),
      (t.hp = Math.max(0, t.hp - e)),
      (t.grace = 0.72),
      (t.hit = 0.37),
      t.events.push('hit'),
      (t.hero.vx += Math.cos(n) * 145),
      (t.hero.vy += Math.sin(n) * 145),
      lt(t, 'hit', t.hero, 0.35, n, 1.8));
  }
  function ma(t, e) {
    ((t.hp = Math.min(t.hp + e, t.spec.health)), lt(t, 'heal', t.hero, 0.71));
  }
  function Uv(t, e, n) {
    (t.kills++,
      (t.combo = t.chain > 0 ? t.combo + 1 : 1),
      (t.chain = 1.95),
      (t.longest = Math.max(t.longest, t.combo)));
    let i = e.type === 'chief';
    (i && t.chiefs++,
      (t.power = Math.min(100, t.power + (i ? 36 : 4.8) * (1 + 0.26 * nn(t.rank, 'cheer')))),
      lt(t, 'fall', e, 0.53, n, 1, void 0, e.type));
    let r = (a, s, o = 0) => {
      t.drops.push({ x: e.x + o, y: e.y, kind: a, value: s, drawn: !1, life: 42 });
    };
    (r('star', i ? 18 : e.type === 'guard' ? 3 : 1),
      (i || t.kills % 44 === 0) && r('magnet', 0, -18),
      (i || t.kills % (t.limitedSupplies ? 32 : 21) === 0) &&
        r('fruit', t.limitedSupplies ? 14 : 23, 20));
  }
  function bn(t, e, n, i, r) {
    if (e.hp <= 0) return;
    let a = e.brace !== void 0 && t.dash <= 0 && e.stun <= 0 && Math.cos(i - e.brace) < -0.45;
    ((e.hp -= Math.ceil(n * t.spec.power * (a ? 0.35 : 1))), (e.hit = 0.16));
    let s = e.type === 'chief' ? 0.17 : e.type === 'guard' ? 0.54 : 1;
    ((e.vx += Math.cos(i) * r * s), (e.vy += Math.sin(i) * r * s), e.hp <= 0 && Uv(t, e, i));
  }
  function Nc(t, e, n) {
    let i = t.hero,
      r = t.spec.speed,
      a = Math.hypot(e.x, e.y),
      s = Math.max(1, a);
    if (
      (a > 0.1 && ((t.aim = Math.atan2(e.y, e.x)), Math.abs(e.x) > 0.12 && (i.face = Math.sign(e.x))),
      (t.nextDash = Math.max(0, t.nextDash - n)),
      e.dash &&
        t.nextDash <= 0 &&
        ((t.dash = 0.275),
        t.dashId++,
        (t.dashAngle = t.aim),
        (t.grace = 0.42),
        (t.nextDash = t.spec.cooldown),
        (t.trail = 0),
        t.events.push('dash')),
      (t.shoutDelay = Math.max(0, t.shoutDelay - n)),
      e.call && t.power >= 100 && !t.shoutDelay)
    ) {
      ((t.shoutDelay = 10 - nn(t.rank, 'cheer')),
        (t.power = 0),
        (t.grace = 1.1),
        t.events.push('call'),
        lt(t, 'call', i, 0.53, 0, 263),
        ma(t, 5 + 8 * nn(t.rank, 'cheer')),
        t.quest && Bc(t.quest) && (t.quest.protect = Math.min(100, t.quest.protect + 10)));
      for (let d of t.enemies)
        be(d, i) > 263 ** 2 ||
          ((d.stun = 1.05),
          (d.wind = d.charge = 0),
          bn(t, d, 42 + 8 * nn(t.rank, 'cheer'), Math.atan2(d.y - i.y, d.x - i.x), 420));
    }
    if (t.dash > 0) {
      let d = 440 + 395 * Math.sin(Math.PI * F(t.dash / 0.275));
      ((i.vx = Math.cos(t.dashAngle) * d),
        (i.vy = Math.sin(t.dashAngle) * d),
        (t.trail -= n) <= 0 &&
          ((t.trail = 0.041),
          lt(t, 'dash', i, 0.24, t.dashAngle),
          t.rank.trail && t.flames.push({ x: i.x, y: i.y, life: 1.8 + 0.4 * t.rank.trail })),
        (t.dash = Math.max(0, t.dash - n)));
    } else {
      let d = 1 - Math.exp(-n * (a > 0.1 ? 16 : 20));
      ((i.vx += ((e.x / s) * r - i.vx) * d), (i.vy += ((e.y / s) * r - i.vy) * d));
    }
    let o = i.x,
      l = i.y;
    ((i.x += i.vx * n), (i.y += i.vy * n), gi(i, Xt(t)), (i.travel += Math.hypot(i.x - o, i.y - l)));
  }
  function Cf(t, e, n, i) {
    let r,
      a = n * n;
    for (let s of t.enemies) {
      if (s.hp <= 0 || i?.has(s)) continue;
      let o = be(s, e);
      o < a && ((a = o), (r = s));
    }
    return r;
  }
  function G2(t, e, n) {
    let i = t.hero,
      { period: r, radius: a, angle: s } = t.spec;
    if (((t.swing = Math.max(0, t.swing - e)), (t.strike -= e) <= 0 && t.dash <= 0)) {
      let o = Cf(t, i, a);
      if (o || n !== void 0) {
        ((t.strike = r), (t.swing = Math.min(0.37, r)));
        let l = n ?? Math.atan2(o.y - i.y, o.x - i.x);
        ((t.direction = l),
          (i.face = Math.cos(l) < 0 ? -1 : 1),
          lt(t, 'cut', i, 0.24, l, a),
          t.events.push('cut'));
        for (let d of t.enemies) {
          let c = be(d, i);
          if (c > (a + d.r * 0.25) ** 2) continue;
          let h = Math.atan2(d.y - i.y, d.x - i.x);
          (c < 37 ** 2 || Math.cos(h - l) > Math.cos(s)) && bn(t, d, 26, h, 139);
        }
      } else t.strike = 0.04;
    }
    Uf(t, e);
  }
  function Uf(t, e, n = !0) {
    let i = t.hero,
      r = t.rank.hawk,
      a = t.rank.thunder;
    if (r && (t.bird -= e) <= 0 && n) {
      t.bird = 1.57 - r * 0.176;
      let s = t.now * 2.6,
        o = { x: i.x + Math.cos(s) * 81, y: i.y + Math.sin(s) * 73 },
        l = Cf(t, o, 370);
      if (l) {
        let d = Math.atan2(l.y - o.y, l.x - o.x);
        (lt(t, 'falcon', o, 0.32, d, r, l), t.events.push('hawk'));
        for (let c of t.enemies) be(l, c) < (44 + r * 7) ** 2 && bn(t, c, 32 + r * 13, d, 160);
      }
    }
    if (a && (t.bolt -= e) <= 0 && n) {
      let s = new Set(),
        o = i;
      for (let l = 0; l < 1 + a * 2; l++) {
        let d = Cf(t, o, l ? 211 : 333, s);
        if (!d) break;
        (s.add(d),
          lt(t, 'thunder', o, 0.33, 0, a, d),
          bn(t, d, 24 + a * 15, Math.atan2(d.y - o.y, d.x - o.x), 77),
          (o = d));
      }
      (s.size && t.events.push('thunder'), (t.bolt = 2.86 - 0.21 * a));
    }
  }
  function Jc(t, e, n = !0, i = 38) {
    let r = n ? Uc(t) : [];
    for (let a of t.flames) a.life -= e;
    t.flames.length && (t.flames = t.flames.filter((a) => a.life > 0));
    for (let a of t.enemies) {
      if (a.hp <= 0) continue;
      let s = Math.atan2(a.y - t.hero.y, a.x - t.hero.x);
      (i &&
        a.dash !== t.dashId &&
        t.dash > 0 &&
        be(a, t.hero) < (a.r + 39) ** 2 &&
        ((a.dash = t.dashId), (a.stun = 0.42), (a.wind = a.charge = 0), bn(t, a, i, t.dashAngle, 275)),
        a.orbit < t.now &&
          r.some((o) => be(a, o) < (21 + a.r) ** 2) &&
          ((a.orbit = t.now + 0.4), bn(t, a, 15 + nn(t.rank, 'circle') * 4, s, 89)),
        a.burn < t.now &&
          t.flames.some((o) => be(a, o) < (a.r + 24 + nn(t.rank, 'trail') * 5) ** 2) &&
          ((a.burn = t.now + 0.32), bn(t, a, 20 + nn(t.rank, 'trail') * 6, s, 14)));
    }
  }
  function $v(t, e, n, i) {
    if (e.sentry && e.hp === e.max && be(e.sentry, t.hero) > 315 ** 2) {
      e.vx = e.vy = 0;
      return;
    }
    e.sentry = void 0;
    let r = e.goal && t.quest ? Bc(t.quest) : null,
      a = r && be(e, t.hero) > 74 ** 2,
      s = a ? r : t.hero,
      o = s.x - e.x,
      l = s.y - e.y,
      d = Math.hypot(o, l) || 0.001,
      c = e.type === 'chief',
      h = e.type === 'runner',
      u = () => {
        a ? Z2(t, e) : i?.(t, e) || xo(t, e.power, e.angle);
      };
    ((e.hit = Math.max(0, e.hit - n)), (e.cooldown -= n));
    let f = 0,
      g = 0;
    if (e.stun > 0) e.stun -= n;
    else if (e.charge > 0)
      ((e.charge -= n),
        (f = Math.cos(e.angle) * (c ? 421 : 348)),
        (g = Math.sin(e.angle) * (c ? 421 : 348)),
        d < e.r + 20 && u(),
        e.charge <= 0 && e.stun <= 0 && ((e.cooldown = c ? 1.83 : 2.8), (e.stun = 0.34)));
    else if (e.wind > 0)
      ((e.wind -= n),
        e.wind <= 0 &&
          (h || c
            ? (e.charge = c ? 0.54 : 0.45)
            : (d < e.r + (i ? 41 : 32) && u(), (e.cooldown = 1.03), (e.stun = Math.max(e.stun, 0.15)))));
    else if ((h || c) && e.cooldown <= 0 && d < (c ? 223 : 132))
      ((e.wind = c ? 0.81 : 0.53), (e.angle = Math.atan2(l, o)));
    else if (d < e.r + (i ? 32 : 19))
      e.cooldown <= 0 &&
        ((e.angle = Math.atan2(l, o)),
        c || h ? (e.wind = 0.55) : ((e.wind = i ? 0.39 : 0.225), (e.cooldown = 1.18)));
    else {
      let p = Math.atan2(l, o);
      for (let m of Xt(t)) {
        let M = m.r + e.r + 3,
          x = m.x - e.x,
          v = m.y - e.y;
        if (Math.abs(x) > M + 51 || Math.abs(v) > M + 51) continue;
        let T = (x * o + v * l) / d,
          A = (x * l - v * o) / d;
        if (T <= 0 || T >= d || Math.abs(A) > M) continue;
        let _ = Math.asin(Math.min(1, M / (Math.hypot(x, v) || 1)));
        p = Math.atan2(v, x) + (A < 0 ? -1 : 1) * _;
        break;
      }
      ((f = Math.cos(p) * e.speed), (g = Math.sin(p) * e.speed));
    }
    Math.abs(o) > 6 && (e.face = o > 0 ? 1 : -1);
    let b = 1 - Math.exp(-n * (e.charge > 0 ? 28 : 10));
    ((e.vx += (f - e.vx) * b),
      (e.vy += (g - e.vy) * b),
      (e.x += e.vx * n),
      (e.y += e.vy * n),
      (e.travel += Math.hypot(e.vx, e.vy) * n));
  }
  function O2(t, e, n, i) {
    let r = t.enemies;
    jc.fill(-1);
    for (let a = 0; a < r.length; a++) {
      let s = r[a];
      if (s.hp <= 0) continue;
      let o = n && n.hp > 0 && (!t.hp || be(s, n.hero) < be(s, t.hero)) ? n : t;
      $v(o, s, e, i);
      let l = Math.floor(s.x / 48) + 24,
        d = Math.floor(s.y / 48) + 17,
        c = d * kf + l;
      for (let p = -1; p <= 1; p++)
        for (let m = -1; m <= 1; m++)
          for (let M = jc[c + p * kf + m]; M >= 0; M = X2[M]) {
            let x = r[M],
              v = s.x - x.x,
              T = s.y - x.y,
              A = s.r + x.r,
              _ = v * v + T * T;
            if (_ >= A * A) continue;
            let E = _ < 0.001 ? 0.5 : 0.4 * (A / Math.sqrt(_) - 1),
              L = _ < 0.001 ? 0.7 : v * E,
              y = T * E;
            ((s.x += L), (s.y += y), (x.x -= L), (x.y -= y));
          }
      ((X2[a] = jc[c]), (jc[c] = a));
      let h = o.hero,
        u = s.x - h.x,
        f = s.y - h.y,
        g = s.r + h.r,
        b = u * u + f * f;
      if (b < g * g && o.dash <= 0 && !s.charge) {
        let p = g / (Math.sqrt(b) || 1) - 1;
        ((s.x += u * p), (s.y += f * p));
      }
      gi(s, Xt(t));
    }
    for (let a of r) gi(a, Xt(t));
  }
  function W2(t, e, n, i = Ic(t.level)) {
    for (let r of t.drops) {
      r.life -= e;
      let a = n && n.hp > 0 && (!t.hp || be(r, n.hero) < be(r, t.hero)) ? n : t,
        s = a.hero,
        o = be(r, s),
        l = r.kind === 'star' ? a.spec.pickup : 64;
      if ((o < l * l && (r.drawn = !0), r.drawn)) {
        let d = Math.sqrt(o),
          c = e * (444 + d * 1.7);
        if (d < 18 + c) {
          if (((r.life = 0), r.kind === 'fruit')) (ma(a, r.value), t.events.push('heart'));
          else if (r.kind === 'magnet') {
            for (let h of t.drops) h.kind === 'star' && (h.drawn = !0);
            t.events.push('heart');
          } else (Number.isFinite(i) && (t.xp += r.value), t.events.push('loot'));
          lt(t, 'spark', r, 0.35);
        } else ((r.x += ((s.x - r.x) * c) / d), (r.y += ((s.y - r.y) * c) / d));
      }
    }
    ((t.drops = t.drops.filter((r) => r.life > 0)),
      t.xp >= i &&
        !t.draft.length &&
        (t.hp > 0 || (n && n.hp > 0)) &&
        ((t.xp -= i), t.level++, (t.draft = Ef(t.rank, () => cr(t)))));
  }
  function Y2(t, e) {
    return t.end || !t.draft.includes(e)
      ? !1
      : ((t.rank[e] = nn(t.rank, e) + 1),
        (t.spec = ds(t.rank, t.vow)),
        (t.draft = []),
        (t.grace = Math.max(t.grace, 0.75)),
        e === 'heart' || e === 'bread'
          ? ma(t, e === 'bread' ? t.spec.health : 45)
          : t.limitedSupplies || ma(t, 5),
        e === 'hawk' && (t.bird = 0.14),
        e === 'thunder' && (t.bolt = 0.16),
        lt(t, 'flare', t.hero, 0.58, 0, 110),
        !0);
  }
  function K2(t) {
    if (!t.draft.length || t.offers <= 0) return !1;
    let e = t.draft.join(',');
    t.offers--;
    for (let n = 0; n < 6 && ((t.draft = Ef(t.rank, () => cr(t))), t.draft.join(',') === e); n++);
    return !0;
  }
  function q2(t, e, n) {
    if (((t.slide -= e), t.slide <= 0)) {
      t.slide = Math.max(3.3, 6.3 - t.step * 0.38);
      let i = n && n.hp > 0 && (!t.hp || t.serial % 2) ? n.hero : t.hero,
        r = Math.min(5, 1 + Math.floor(t.step / 2)),
        a = cr(t) * Math.PI * 2;
      for (let s = 0; s < r; s++) {
        let o = a + (Math.PI * 2 * s) / (r - 1 || 1);
        t.danger.push({
          x: i.x + (s ? Math.cos(o) * 158 : 0),
          y: i.y + (s ? Math.sin(o) * 158 : 0),
          life: 1.66 + s * 0.095,
          r: s ? 69 : 85,
        });
      }
    }
    for (let i of t.danger)
      if ((i.life -= e) <= 0) {
        (be(t.hero, i) < i.r * i.r && xo(t, 22 + Math.min(t.step, 9), t.aim),
          n && be(n.hero, i) < i.r * i.r && xo(n, 22 + Math.min(t.step, 9), n.aim),
          lt(t, 'dust', i, 0.59, 0, i.r));
        for (let r of t.enemies)
          be(r, i) < i.r * i.r && bn(t, r, 26, Math.atan2(r.y - i.y, r.x - i.x), 118);
      }
    t.danger.length && (t.danger = t.danger.filter((i) => i.life > 0));
  }
  function e3(t, e, n = !1) {
    let i = t.mode !== 'endless' && t.now >= 150;
    if (t.now >= t.shift && (!i || t.step < 6)) {
      (t.step++, (t.shift += 30), t.vow === 2 && ma(t, 12));
      let s = t.step % 3 === 0;
      t.events.push(s ? 'boss' : 'wave');
      let o = n
        ? ([0, 0, 8, 11, 15, 20, 24][t.step] ?? 28)
        : ([0, 0, 17, 28, 45, 75, 142][t.step] ?? 132);
      (s &&
        t.enemies.length >= 280 &&
        t.enemies.splice(
          Math.max(
            0,
            t.enemies.findIndex((l) => l.type !== 'chief'),
          ),
          1,
        ),
        s && kr(t, 'chief'));
      for (let l = 0; l < o && t.enemies.length < 280; l++) kr(t, l % 3 === 0 ? 'runner' : 'line');
    }
    if ((t.cool -= e) > 0 || t.enemies.length >= 280) return;
    let r = cr(t),
      a =
        r < Math.min(0.12 + t.step * 0.022, 0.29)
          ? 'runner'
          : t.step > 1 && r < Math.min(0.19 + t.step * 0.047, 0.53)
            ? 'guard'
            : 'line';
    (kr(t, a),
      (t.cool = n ? 1 / Math.min(7, 1.63 + t.now * 0.015) : 1 / Math.min(24, 2.8 + t.now * 0.078)));
  }
  var kf,
    jc,
    X2,
    Nl = G(() => {
      'use strict';
      bi();
      Mo();
      mt();
      un();
      fa();
      ((kf = 48), (jc = new Int32Array(kf * 34)), (X2 = new Int32Array(384)));
    });
  function Tn(t) {
    let {
        place: e,
        title: n,
        story: i,
        mission: r,
        weather: a,
        tone: s,
        night: o,
        terrain: l,
        gifts: d,
        par: c,
        intensity: h,
      } = t,
      u = [];
    for (let [b, p] of Object.entries(l)) {
      let m = b;
      for (let M of Qc(p)) u.push({ ...M, kind: m, r: Bv[m] });
    }
    let f = [_e.find((b) => b.mission === r).hint, t3[r]];
    ga.push({ title: n, story: i, hint: f, weather: a });
    let g = {
      place: e,
      title: n[0],
      mission: r,
      story: i[0],
      hint: f[0],
      start: $f(t.start),
      stops: Qc(t.stops),
      exit: $f(t.exit),
      seal: $f(t.seal),
      par: c,
      tone: s,
      night: o,
      gifts: d,
      intensity: h,
      roads: t.ways.map(Qc),
      rocks: u,
    };
    _e.push(g);
  }
  var Jl,
    t3,
    ga,
    Qc,
    $f,
    Bv,
    Ql = G(() => {
      'use strict';
      Qi();
      ((Jl = [
        ['Put do Vučjeg dola', 'Road to Vučji do'],
        ['Preko Morače', 'Across the Morača'],
        ['Bijeli vrhovi', 'White peaks'],
      ]),
        (t3 = {
          letters: 'Pass through all three letters, then take them to the tower with the red flag.',
          fires: 'Stay in each gold circle until the fire catches. Progress fades slowly if you leave.',
          scouts: 'Defeat the guards, approach each scout, then lead your team out through the pass.',
          caravan: 'Stay beside the cart or it will stop. Repel three ambushes and cross the bridge.',
          defend:
            'Hold off four waves. The blue bar shows the flag’s strength. A rally restores some of it.',
          summit:
            'Take both camps, then face the commander. Dodge his rush and raise the flag in the gold ring.',
        }),
        (ga = _e.map((t, e) => ({
          title: [
            t.title,
            [
              'Letters for the camp',
              'Ridge fires',
              'The last caravan',
              'Missing scouts',
              'Night watch',
              'The highland flag',
            ][e],
          ],
          story: [
            t.story,
            [
              'A courier lost three letters in the pass. Find them and carry them to the tower above the village.',
              'Mist has swallowed the pass. Light the three hilltop fires to guide the company home.',
              'The last cart carries food for the village. See it safely across the bridge.',
              'Three scouts were left behind. Free them and lead them out of the gorge.',
              'The camp is surrounded. Guard the flag until your company reaches Vrbica.',
              'The path to the plateau runs between two camps. Take them both, then raise your flag at Vučji do.',
            ][e],
          ],
          hint: [t.hint, t3[t.mission]],
          weather: ['clear', 'mist', 'rain', 'wind', 'clear', 'wind'][e],
        }))),
        (Qc = (t) => Array.from({ length: t.length / 2 }, (e, n) => ({ x: t[n * 2], y: t[n * 2 + 1] }))),
        ($f = (t) => Qc(t)[0]),
        (Bv = { camp: 37, tower: 46, pine: 20, hut: 32, ruin: 30, rock: 36, fire: 19, post: 14 }));
      Ji.push('VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII');
      Tn({
        place: 'Medun',
        title: ['Tri glasa', 'Three voices'],
        story: [
          'Kiša je sprala tragove na putu za Medun. U tri tabora neko još čeka poziv.',
          'Rain has washed away the trail to Medun. Someone in each of the three camps is still waiting for your call.',
        ],
        mission: 'scouts',
        weather: 'rain',
        intensity: 3,
        par: 53,
        tone: 1,
        night: 0.23,
        gifts: ['cheer', 'pull'],
        start: [-735, -385],
        stops: [-587, 301, 92, -309, 651, 201],
        exit: [595, -440],
        seal: [70, 482],
        ways: [
          [
            -955, -524, -735, -385, -495, -153, -587, 301, -341, 251, 70, 482, 342, 298, 651, 201, 498,
            -88, 595, -440, 905, -620,
          ],
          [-587, 301, -186, 116, 92, -309, 498, -88],
          [92, -309, -297, -225, -735, -385],
        ],
        terrain: {
          camp: [-703, 226, 8, -406, 754, 127],
          tower: [729, -471, -266, 340],
          pine: [-835, -340, -765, 51, -460, 450, 312, -77, 459, 173, 873, 422],
          rock: [-386, -84, 27, 174, 221, -480, -112, 443],
          post: [507, -494, 651, 499],
          fire: [-545, 403, 195, -303, 697, 323],
        },
      });
      Tn({
        place: 'Fundina',
        title: ['Svjetlo na jugu', 'Southern lights'],
        story: [
          'Po prvoj kiši utihnule su vatre nad Fundinom. Iz doline se još vidi samo blijeda svjetlost.',
          'The first rain has put out the fires above Fundina. Only a faint glow still reaches the valley.',
        ],
        mission: 'fires',
        weather: 'mist',
        intensity: 3,
        par: 48,
        tone: 0,
        night: 0.71,
        gifts: ['trail', 'wind'],
        start: [24, 481],
        stops: [-674, -187, 27, -385, 690, -82],
        exit: [24, 481],
        seal: [543, 433],
        ways: [
          [21, 695, 24, 481, -196, 234, -674, -187, -748, -407, -939, -602],
          [-674, -187, -312, -102, 27, -385, 403, -175, 690, -82, 932, -150],
          [690, -82, 543, 433, 245, 254, 24, 481],
          [27, -385, 197, -19, -196, 234],
        ],
        terrain: {
          ruin: [-815, -275, 77, -510, 763, -215],
          hut: [-436, 357, 448, 66],
          pine: [-390, -343, -307, -401, -191, -95, 379, -400, 752, 395, 490, 552],
          rock: [-413, 68, 77, 188, 512, -301, 110, -139],
          post: [130, 486, -643, 127],
          fire: [-575, 500],
        },
      });
      Tn({
        place: 'Zeta',
        title: ['Čekanje na mostu', 'Wait at the bridge'],
        story: [
          'Voda raste, a na drugoj obali još nema nikoga. Posljednja kola čekaju da otvoriš put.',
          'Water is rising and the far bank is deserted. The last cart waits for you to clear the road.',
        ],
        mission: 'caravan',
        weather: 'rain',
        intensity: 3,
        par: 69,
        tone: 2,
        night: 0.32,
        gifts: ['circle', 'reach'],
        start: [-735, 365],
        stops: [-715, 312, -459, 160, -230, -90, -53, -220, 219, -47, 366, -243, 535, -346, 792, -384],
        exit: [792, -384],
        seal: [-680, -154],
        ways: [
          [
            -1e3, 405, -715, 312, -459, 160, -230, -90, -53, -220, 219, -47, 366, -243, 535, -346, 792,
            -384, 950, -474,
          ],
          [-941, -315, -680, -154, -459, 160, -312, 395, 142, 446, 398, 281, 219, -47],
        ],
        terrain: {
          hut: [-815, 448, -525, -214, 289, 401, 819, -521],
          pine: [-694, 114, -363, -45, 182, -362, 52, 49, 446, 409, 740, -146],
          rock: [-361, 319, -109, -411, 330, 126, 436, -422],
          ruin: [-21, 319],
          tower: [-810, -301, 838, 177],
          post: [449, -186],
        },
      });
      Tn({
        place: 'Rijeka Crnojevića',
        title: ['Tri pečata', 'Three seals'],
        story: [
          'Na pazaru su se pomiješale torbe. Raznesi pisma prije nego što se magla povuče sa vode.',
          'Bags have been mixed up at the market. Recover the letters before the mist lifts off the water.',
        ],
        mission: 'letters',
        weather: 'mist',
        intensity: 4,
        par: 34,
        tone: 1,
        night: 0.15,
        gifts: ['hawk', 'wind'],
        start: [-727, 73],
        stops: [-496, -430, 687, -266, 463, 361],
        exit: [-595, 445],
        seal: [-6, 128],
        ways: [
          [
            -974, 102, -727, 73, -496, -430, -56, -535, 192, -322, 687, -266, 770, -5, 463, 361, -34,
            399, -595, 445, -727, 73,
          ],
          [-727, 73, -309, -172, -6, 128, 321, 48, 687, -266],
          [-6, 128, -34, 399],
        ],
        terrain: {
          tower: [-710, 490, -116, -298],
          hut: [-461, 384, 610, -423, 576, 434],
          ruin: [-642, -259, 411, -174],
          rock: [-394, -50, -307, 236, 208, 266, 789, 201],
          pine: [-872, 332, -141, 266, 123, -56, 400, 568, 807, -325],
          post: [-413, -347, 30, 507],
          fire: [264, 458],
        },
      });
      Tn({
        place: 'Morača',
        title: ['Straža pod stijenom', 'Under the cliffs'],
        story: [
          'Čuje se tutanj iz klisure. Četiri puta vode do barjaka na obali.',
          'A rumble echoes out of the gorge. Four trails lead down to the flag on the riverbank.',
        ],
        mission: 'defend',
        weather: 'wind',
        intensity: 4,
        par: 85,
        tone: 2,
        night: 0.54,
        gifts: ['circle', 'force', 'cheer'],
        start: [-130, 155],
        stops: [-708, -358, 616, -185, 138, 470, -460, 364],
        exit: [-110, 79],
        seal: [-309, -220],
        ways: [
          [-954, -554, -708, -358, -486, -182, -110, 79, 278, -101, 616, -185, 937, -302],
          [277, 644, 138, 470, -110, 79, -460, 364, -828, 521],
          [-309, -220, -110, 79],
        ],
        terrain: {
          tower: [-425, 83, 143, -357],
          rock: [-279, 261, 236, 119, -561, -51, 558, 198],
          pine: [-709, 187, -719, 225, 592, -413, -545, 466, 341, 454, 17, -441, 762, 39],
          hut: [-758, 455, 439, -384],
          fire: [-49, -132, 133, 291],
          ruin: [460, 23],
        },
      });
      Tn({
        place: 'Sinjajevina',
        title: ['Gospodar magle', 'Keeper of the mist'],
        story: [
          'Sa visoravni se čuje rog. Pronađi oba tabora, a zatim prati zvuk kroz maglu.',
          'A horn sounds from the plateau. Find both camps, then follow the sound through the mist.',
        ],
        mission: 'summit',
        weather: 'mist',
        intensity: 4,
        par: 80,
        tone: 3,
        night: 0.79,
        gifts: ['thunder', 'force', 'pull'],
        start: [643, 428],
        stops: [-584, 186, 621, -129, -186, -424],
        exit: [-186, -424],
        seal: [-702, -358],
        ways: [
          [
            899, 606, 643, 428, 155, 238, -584, 186, -702, -358, -186, -424, 208, -154, 621, -129, 643,
            428,
          ],
          [-584, 186, -258, -104, -186, -424],
          [155, 238, 208, -154],
          [155, 238, -117, 454, -504, 601],
        ],
        terrain: {
          camp: [-718, 103, 785, -169],
          fire: [-635, 330, 592, -277],
          tower: [-283, -529, 35, -466],
          pine: [-405, 413, -491, -351, 138, 48, 358, 523, 743, 251, 443, -371],
          rock: [-271, 128, -59, 30, 463, 214, 282, -325],
          ruin: [-829, -451, 86, 440],
          post: [-99, -294, -132, 297],
        },
      });
      Tn({
        place: 'Kolašin',
        title: ['Tanki led', 'Thin ice'],
        story: [
          'Prvi snijeg zatrpao je tragove iza glasnika. Pronađi pisma prije mraka.',
          'The first snow has buried the courier’s tracks. Recover the letters before dark.',
        ],
        mission: 'letters',
        weather: 'snow',
        intensity: 4,
        par: 34,
        tone: 2,
        night: 0.31,
        gifts: ['trail', 'pull', 'wind'],
        start: [-127, -488],
        stops: [-719, 33, 31, 459, 718, -2],
        exit: [-45, -68],
        seal: [317, -393],
        ways: [
          [
            -364, -678, -127, -488, -507, -231, -719, 33, -481, 403, 31, 459, 529, 277, 718, -2, 408,
            -101, -45, -68, -127, -488,
          ],
          [317, -393, 408, -101],
          [-719, 33, -45, -68, 31, 459],
        ],
        terrain: {
          tower: [-138, -156, 491, -436],
          camp: [-761, 195],
          hut: [-181, 461, 756, 210, -70, 560],
          pine: [-759, -244, -590, 138, -298, -379, 521, 119, 220, 294, 920, -154, 133, -472],
          rock: [-238, 106, 318, 128, 626, -246, -395, 315],
          fire: [40, 134],
          post: [881, 33, -294, -89],
        },
      });
      Tn({
        place: 'Bjelasica',
        title: ['U zavjetrini', 'Shelter from the wind'],
        story: [
          'Mećava je rasturila karavan. Odvedi kola sa zalihama do ognjišta s druge strane mosta.',
          'A blizzard has scattered the caravan. Lead the supply cart to the hearth beyond the bridge.',
        ],
        mission: 'caravan',
        weather: 'snow',
        intensity: 4,
        par: 81,
        tone: 3,
        night: 0.43,
        gifts: ['hawk', 'reach', 'heal'],
        start: [-758, 364],
        stops: [-740, 297, -385, 237, -110, 410, 172, 207, 152, -89, 313, -319, 541, -355, 806, -387],
        exit: [806, -387],
        seal: [-371, -154],
        ways: [
          [
            -939, 354, -740, 297, -385, 237, -110, 410, 172, 207, 152, -89, 313, -319, 541, -355, 806,
            -387, 925, -461,
          ],
          [-385, 237, -371, -154, -69, -440, 313, -319],
          [172, 207, 397, 380, 765, 420],
        ],
        terrain: {
          ruin: [-454, 57, -187, -372, 436, 199],
          hut: [-594, -327, 720, -504, -830, 498],
          rock: [-120, 165, 294, 67, -627, -9, 5, -186, 810, 33],
          pine: [23, 520, 309, 362, 369, -80, -251, 523, -688, -365, 214, -458, 611, 89],
          post: [-507, 342, 812, -269],
          fire: [-303, -267, 543, -469],
        },
      });
      Tn({
        place: 'Biogradska gora',
        title: ['Šapat iz šume', 'Whispers in the forest'],
        story: [
          'Iza stabala kriju se tri straže. Nađi drugove i izvedi ih iz stare šume.',
          'Three patrols lie hidden in the trees. Gather your companions and lead them out of the old forest.',
        ],
        mission: 'scouts',
        weather: 'mist',
        intensity: 4,
        par: 59,
        tone: 0,
        night: 0.49,
        gifts: ['circle', 'hawk', 'heart'],
        start: [667, 290],
        stops: [673, -324, -39, 163, -623, -284],
        exit: [-709, 399],
        seal: [-53, -456],
        ways: [
          [
            925, 444, 667, 290, 578, 64, 673, -324, 303, -135, -39, 163, -339, -113, -623, -284, -533,
            82, -709, 399, -892, 469,
          ],
          [-623, -284, -53, -456, 673, -324],
          [-709, 399, -359, 287, -39, 163, 314, 405, 667, 290],
        ],
        terrain: {
          camp: [797, -246, -103, 51, -701, -404],
          fire: [673, -454, 36, 278, -746, -199],
          pine: [
            -804, 43, -781, 144, -671, 62, -393, 456, -293, 407, -387, -356, -89, -245, 105, -217, 360,
            24, 484, 338, 480, 402, 741, 97, 841, 124, 641, 486, 302, -446,
          ],
          rock: [-308, 66, 350, 242, -571, 454],
          ruin: [491, -299, -158, 490],
        },
      });
      Tn({
        place: 'Tara',
        title: ['Odjek kanjona', 'Echo of the canyon'],
        story: [
          'Vjetar nosi glasove preko rijeke. Čuvaj barjak na uskom putu dok se četa ne vrati.',
          'Voices carry across the river on the wind. Hold the flag on the narrow trail until the company returns.',
        ],
        mission: 'defend',
        weather: 'wind',
        intensity: 5,
        par: 87,
        tone: 1,
        night: 0.26,
        gifts: ['thunder', 'tempo', 'circle'],
        start: [154, -4],
        stops: [-521, -408, 747, 78, -90, 515, -623, 216],
        exit: [104, -66],
        seal: [404, -405],
        ways: [
          [-874, -558, -521, -408, -244, -181, 104, -66, 362, -46, 747, 78, 971, 316],
          [404, -405, 104, -66, 72, 243, -90, 515, -158, 688],
          [-623, 216, -293, 120, 104, -66],
        ],
        terrain: {
          ruin: [-253, 303, 404, 216],
          rock: [-334, -38, -424, 6, 138, 356, 579, -238, -45, -328],
          tower: [-443, 410, 681, 360],
          pine: [350, 428, 693, -349, 18, -479, -691, -221, -693, -166, -531, 307],
          post: [228, 242, 274, -290],
          fire: [-111, -18],
        },
      });
      Tn({
        place: 'Durmitor',
        title: ['Tri noćna ognja', 'Three fires in the night'],
        story: [
          'Tri porodice traže put iz zavijane doline. Zapali visoke vatre da ih dočekaju.',
          'Three families are looking for a path out of the snowbound valley. Light the high beacons to show them the way.',
        ],
        mission: 'fires',
        weather: 'snow',
        intensity: 5,
        par: 52,
        tone: 3,
        night: 0.89,
        gifts: ['trail', 'cheer', 'heal'],
        start: [-789, -99],
        stops: [-355, 345, 109, -349, 672, 218],
        exit: [-789, -99],
        seal: [-544, -397],
        ways: [
          [
            -981, -37, -789, -99, -593, 109, -355, 345, -44, 203, 109, -349, 397, -152, 672, 218, 931,
            458,
          ],
          [-789, -99, -544, -397, -174, -183, 109, -349],
          [-355, 345, -7, 435, 277, 274, 672, 218],
        ],
        terrain: {
          ruin: [-486, 396, 163, -505, 744, 77],
          rock: [-227, -337, 486, 105, -246, 75, 101, 264, 583, -361, -60, -547, -724, 245],
          tower: [-780, -415],
          pine: [131, 42, 314, 375, 567, 480, -306, -116, -217, 438, -132, 489, -581, 281, 825, 308],
          hut: [352, -367, -673, -210],
          post: [358, 163, 547, 299],
        },
      });
      Tn({
        place: 'Lovćen',
        title: ['Kad svane', 'When dawn breaks'],
        story: [
          'Posljednji uspon. Na vrhu još gori jedna svijeća. Zauzmi oba tabora i podigni barjak prije prvih zraka.',
          'One last climb. A single candle burns on the peak. Take both camps and raise the flag before first light.',
        ],
        mission: 'summit',
        weather: 'snow',
        intensity: 5,
        par: 87,
        tone: 3,
        night: 0.69,
        gifts: ['thunder', 'tempo', 'heart', 'reach'],
        start: [-38, 478],
        stops: [-662, -49, 617, 143, 142, -464],
        exit: [142, -464],
        seal: [-516, -478],
        ways: [
          [
            -148, 727, -38, 478, -356, 257, -662, -49, -516, -478, -249, -295, 142, -464, 485, -178, 617,
            143, 375, 266, -38, 478,
          ],
          [-662, -49, -212, 21, 142, -464],
          [-212, 21, 203, 99, 617, 143],
          [-38, 478, 203, 99, 142, -464],
        ],
        terrain: {
          tower: [-14, -544, 278, -531],
          camp: [-797, -134, 741, 249],
          rock: [-383, -139, -498, 156, 72, -115, 332, -204, 125, 361, 477, 6],
          fire: [-727, 100, 711, 29, -61, -393],
          pine: [-701, -372, -646, 436, -254, 489, -133, -220, 382, 495, 817, -427, 457, -381],
          ruin: [-829, 349, 694, -297],
          post: [-316, -397, 257, 335],
        },
      });
    });
  function Vf(t, e) {
    return fs(t, e) ? ((t.hero = e), !0) : !1;
  }
  function r3(t, e) {
    if (!t.found[e] || !ba[e]) return !1;
    let n = Math.floor(e / 4);
    return ((t.gear[n] = t.gear[n] === e ? -1 : e), !0);
  }
  function a3(t, e) {
    let n = t.talents[e];
    return !us[e] || n >= 3 || hs(t) < n + 1 ? !1 : (t.talents[e]++, !0);
  }
  function s3(t) {
    t.talents.fill(0);
  }
  function o3(t) {
    if (!t || t.version !== 1) return !1;
    for (let [e, n] of Object.entries(Bf())) {
      let i = t[e];
      if (Array.isArray(n)) {
        if (!Array.isArray(i) || i.length !== n.length || i.some((r) => typeof r != typeof n[0]))
          return !1;
      } else if (!Number.isFinite(i)) return !1;
    }
    return (
      fs(t, t.hero) &&
      Number.isInteger(t.vow) &&
      t.vow >= 0 &&
      t.vow <= 2 &&
      hs(t) >= 0 &&
      t.talents.every((e) => Number.isInteger(e) && e >= 0 && e <= 3)
    );
  }
  function l3(t, e, n, i, r) {
    if (!e.end) return;
    let a = Vl(e);
    (t.finished++,
      (t.slain += e.kills),
      (t.best = Math.max(t.best, a)),
      (t.longest = Math.max(t.longest, e.longest)),
      t.heroes[n.hero]++);
    for (let [s, o] of r.entries()) o && t.bonds[s]++;
    if ((e.end === 'won' && t.wins++, e.quest && e.end === 'won')) {
      let s = e.quest,
        o = s.id;
      (t.stars[o] || t.clears++,
        s.seal &&
          ((t.seals[o] = !0),
          ba.forEach((l, d) => {
            l.level === o && (t.found[d] = !0);
          })),
        Hl(e.now, _e[o].par) && (t.swift[o] = !0),
        i && (t.elite[o] = !0),
        (t.stars[o] = 1 + Number(t.seals[o]) + Number(t.swift[o])),
        (t.scores[o] = Math.max(t.scores[o], a)),
        (t.times[o] = Math.min(t.times[o] || 1 / 0, e.now)));
    } else
      e.mode === 'daily' && e.day >= t.day
        ? ((t.daily = Math.max(e.day === t.day ? t.daily : 0, a)), (t.day = e.day))
        : (e.mode === 'story' || e.mode === 'endless') &&
          ((t[e.mode] = Math.max(t[e.mode], a)), (t.seconds = Math.max(t.seconds, e.now)));
  }
  var Bf,
    Hf,
    zc,
    n3,
    hs,
    on,
    us,
    i3,
    ba,
    $r,
    fs,
    Br = G(() => {
      'use strict';
      Qi();
      un();
      go();
      Ql();
      ((Bf = () => ({
        ...F2(),
        version: 1,
        day: 0,
        daily: 0,
        story: 0,
        endless: 0,
        seconds: 0,
        hero: 0,
        vow: 0,
        gear: [-1, -1, -1],
        talents: us.map(() => 0),
        finished: 0,
        wins: 0,
        clears: 0,
        best: 0,
        slain: 0,
        longest: 0,
        seals: _e.map(() => !1),
        swift: _e.map(() => !1),
        elite: _e.map(() => !1),
        found: ba.map(() => !1),
        bonds: $r.map(() => 0),
        heroes: [0, 0, 0, 0],
      })),
        (Hf = (t) => t.reduce((e, n) => e + n, 0)),
        (zc = (t) => t.filter(Boolean).length),
        (n3 = (t) => Hf(t.stars) + zc(t.elite)),
        (hs = (t) => n3(t) - t.talents.reduce((e, n) => e + (n * (n + 1)) / 2, 0)),
        (on = [
          {
            name: 'Vuk',
            trim: '#bc3420',
            stars: 0,
            lore: ['Glasnik sa Grahova', 'Courier from Grahovo'],
            power: [
              'Brzi zamasi. Poklič odmah vraća juriš.',
              'Fast swings. Rally instantly recharges your dash.',
            ],
            gift: 'tempo',
          },
          {
            name: 'Jela',
            trim: '#15745c',
            stars: 3,
            lore: ['Travarka iz Kuča', 'Herbalist from Kuči'],
            power: [
              'Planinski čaj. Poklič vraća još 22 zdravlja i obnavlja barjak ili kola.',
              'Mountain tea. Rally restores 22 extra health and repairs the flag or cart.',
            ],
            gift: 'heal',
          },
          {
            name: 'Novak',
            trim: '#354e79',
            stars: 8,
            lore: ['Čuvar Banjana', 'Warden of Banjani'],
            power: [
              'Čelično srce. Poklič na dvije sekunde zaustavlja sve protivnike.',
              'Heart of steel. Rally freezes every foe for two seconds.',
            ],
            gift: 'heart',
          },
          {
            name: 'Milica',
            trim: '#a86a1e',
            stars: 14,
            lore: ['Sokolarka iz Rudina', 'Falconer from Rudine'],
            power: [
              'Sivi soko. Poklič zove još tri sokola.',
              'Grey falcon. Rally calls three more falcons.',
            ],
            gift: 'hawk',
          },
        ]),
        (us = [
          { name: ['Korak', 'Stride'], desc: ['+3% brzine', '+3% speed'], mark: 'wind' },
          { name: ['Čvrstina', 'Resolve'], desc: ['+7 zdravlja', '+7 health'], mark: 'heart' },
          { name: ['Snaga', 'Might'], desc: ['+4% snage', '+4% power'], mark: 'force' },
          {
            name: ['Vidik', 'Eyesight'],
            desc: ['+14 dometa privlačenja', '+14 pickup range'],
            mark: 'pull',
          },
          {
            name: ['Odjek', 'Echo'],
            desc: ['+10 početnog pokliča', '+10 starting rally'],
            mark: 'cheer',
          },
          {
            name: ['Odmor', 'Rest'],
            desc: ['Juriš se vraća 5% brže', 'Dash cooldown −5%'],
            mark: 'trail',
          },
          {
            name: ['Brzina', 'Rhythm'],
            desc: ['3% kraći razmak zamaha', 'Swing interval −3%'],
            mark: 'tempo',
          },
          { name: ['Širina', 'Sweep'], desc: ['+5 dometa zamaha', '+5 swing range'], mark: 'reach' },
          { name: ['Sreća', 'Fortune'], desc: ['+1 zamjena darova', '+1 gift redraw'], mark: 'thunder' },
        ]),
        (i3 = [
          ['Znamen', 'Emblem'],
          ['Odjeća', 'Attire'],
          ['Uspomena', 'Keepsake'],
        ]),
        (ba = [
          {
            level: 0,
            name: ['Dvoglavac', 'Double eagle'],
            desc: ['+12% snage pri punom zdravlju', '+12% power at full health'],
            mark: 'force',
          },
          {
            level: 3,
            name: ['Vijenac', 'Laurel'],
            desc: ['Svaki deseti protivnik vraća 6 zdravlja', 'Every tenth defeat restores 6 health'],
            mark: 'heal',
          },
          {
            level: 6,
            name: ['Krilo', 'Wing'],
            desc: ['Poslije juriša sve zvijezde lete ka tebi', 'Dashing draws in every star'],
            mark: 'hawk',
          },
          {
            level: 12,
            name: ['Zlatni vez', 'Gold thread'],
            desc: ['Svaki novi dar puni poklič za 24', 'Each gift charges rally by 24'],
            mark: 'cheer',
          },
          { level: 1, name: ['Opanci', 'Opanci'], desc: ['+7% brzine', '+7% speed'], mark: 'wind' },
          { level: 4, name: ['Dolama', 'Dolman'], desc: ['+18 zdravlja', '+18 health'], mark: 'heart' },
          {
            level: 8,
            name: ['Struka', 'Wool cloak'],
            desc: ['Poklič štiti još 1,2 s', 'Rally guards you for 1.2s longer'],
            mark: 'trail',
          },
          {
            level: 13,
            name: ['Čoja', 'Broadcloth'],
            desc: ['Juriš se vraća 18% brže', 'Dash cooldown −18%'],
            mark: 'tempo',
          },
          {
            level: 2,
            name: ['Zvončić', 'Bell'],
            desc: ['+60 dometa privlačenja', '+60 pickup range'],
            mark: 'pull',
          },
          {
            level: 5,
            name: ['Brojanica', 'Prayer beads'],
            desc: ['+2 zamjene darova', '+2 gift redraws'],
            mark: 'circle',
          },
          {
            level: 11,
            name: ['Perunov kamen', 'Storm stone'],
            desc: ['Počinješ sa Gromom', 'Begin with Thunder'],
            mark: 'thunder',
          },
          {
            level: 17,
            name: ['Zora', 'Dawn'],
            desc: ['Jednom se vrati sa pola zdravlja', 'Revive once at half health'],
            mark: 'heart',
          },
        ]),
        ($r = [
          {
            mark: 'hawk',
            pair: 'reach',
            name: ['Dvije sjenke', 'Twin shadows'],
            desc: ['Drugi soko slijeće na udaljenu metu.', 'A second falcon swoops on a distant foe.'],
          },
          {
            mark: 'thunder',
            pair: 'tempo',
            name: ['Oluja', 'Tempest'],
            desc: ['Grom se dvostruko brže vraća.', 'Thunder recharges twice as fast.'],
          },
          {
            mark: 'trail',
            pair: 'wind',
            name: ['Ognjeni prsten', 'Ring of fire'],
            desc: [
              'Po završetku juriša izbija krug plamena.',
              'A ring of fire erupts when a dash ends.',
            ],
          },
          {
            mark: 'circle',
            pair: 'pull',
            name: ['Sunčevo kolo', 'Sun wheel'],
            desc: [
              'Kolo svake tri sekunde oslobađa talas svjetlosti.',
              'The circle pulses with light every three seconds.',
            ],
          },
          {
            mark: 'heart',
            pair: 'heal',
            name: ['Živa voda', 'Living water'],
            desc: [
              'Obnova zdravlja svake dvije sekunde i štit na pola zdravlja.',
              'Recover every two seconds and gain a shield at half health.',
            ],
          },
          {
            mark: 'cheer',
            pair: 'force',
            name: ['Gorski glas', 'Mountain voice'],
            desc: [
              'Poklič ponovo odjekne nakon jedne sekunde.',
              'Rally echoes a second time after one second.',
            ],
          },
        ]),
        (fs = (t, e) => !!on[e] && n3(t) >= on[e].stars));
    });
  function jv(t) {
    return t < 6
      ? []
      : d3[(t - 6) % d3.length].map(([e, n], i) => ({
          x: e,
          y: n,
          r: i === 2 ? 103 : 76,
          kind: ['spring', 'coal', 'bog'][i],
          cool: 0,
        }));
  }
  function Lo(t) {
    return $r.map((e) => nn(t.rank, e.mark) >= 2 && nn(t.rank, e.pair) >= 1);
  }
  function yo(t) {
    let e = ds(t.rank, t.vow),
      [n, i, r, a, , s, o, l] = t.kit.talents;
    ((e.speed *= 1 + 0.03 * n + Number(Ma(t, 4)) * 0.07),
      (e.health += 7 * i + Number(Ma(t, 5)) * 18),
      (e.pickup += 14 * a + Number(Ma(t, 8)) * 60),
      (e.power *= 1 + 0.04 * r),
      (e.cooldown *= 1 - s * 0.05 - Number(Ma(t, 7)) * 0.18),
      (e.period *= 1 - o * 0.03),
      (e.radius += 5 * l),
      (t.spec = e));
  }
  function c3(t, e) {
    t.rank[e] = Math.min(Di[e][3], nn(t.rank, e) + 1);
  }
  function Ff(t) {
    if (t.serial !== t.processed) {
      for (let e of t.enemies)
        if (
          !(e.id <= t.processed) &&
          (t.elite && ((e.max = e.hp = Math.ceil(e.max * 1.42)), (e.speed *= 1.18), (e.power += 4)),
          e.type === 'chief')
        ) {
          let n = Math.floor((t.quest?.id ?? 0) / 6);
          ((e.max = e.hp = Math.round(e.max * (1 + n * 0.22))),
            (t.boss[e.id] = { until: t.now + 3.4, phase: 0 }));
        }
      t.processed = t.serial;
    }
  }
  function u3(t, e, n = 0, i = !1, r = e === 'daily' ? Cc() : 187601 + n * 39) {
    if (e === 'campaign' && !_e[n]) throw new RangeError('Chapter');
    let a = e === 'daily' ? Vv(r) : Fv(t),
      s = e === 'campaign' ? Q2(n, a.vow, r) : kc(e, r, a.vow),
      o = s.quest ? ga[n].weather : ['wind', 'mist', 'rain', 'snow'][r % 4],
      l = {
        ...s,
        edition: 1,
        kit: a,
        elite: !!s.quest && i,
        claimed: !1,
        crown: !1,
        learned: [],
        next: 0,
        echo: 0,
        sun: 3,
        below: !1,
        climate: o,
        zones: s.quest ? jv(n) : [],
        blitz: 0,
        slowed: !1,
        haste: 0,
        processed: 0,
        boss: {},
        first: r,
        herald: 0,
      };
    return (
      c3(l, on[a.hero].gift),
      Ma(l, 10) && c3(l, 'thunder'),
      l.elite && (l.step++, (l.slide = Math.min(l.slide, 9))),
      (l.learned = Lo(l)),
      yo(l),
      (l.power += 10 * a.talents[4]),
      (l.offers += a.talents[8] + (Ma(l, 9) ? 2 : 0)),
      (l.hp = l.spec.health),
      Ff(l),
      l
    );
  }
  function f3(t) {
    return !t ||
      t.edition !== 1 ||
      t.end ||
      t.claimed ||
      !on[t.kit?.hero] ||
      !t.hero ||
      !t.spec ||
      !t.rank ||
      !t.boss ||
      !(t.hp > 0 && Number.isFinite(t.now)) ||
      (t.mode === 'campaign'
        ? !t.quest || !_e[t.quest.id] || !Array.isArray(t.quest.path)
        : t.quest || !['endless', 'story', 'daily'].includes(t.mode)) ||
      ![
        t.enemies,
        t.zones,
        t.events,
        t.fx,
        t.danger,
        t.drops,
        t.flames,
        t.draft,
        t.kit.gear,
        t.kit.talents,
        t.learned,
      ].every(Array.isArray)
      ? !1
      : t.draft.every((e) => !!Di[e]) && t.kit.talents.length === us.length;
  }
  function p3(t, e) {
    return e.claimed || !e.end ? !1 : (l3(t, e, e.kit, e.elite, e.learned), (e.claimed = !0), !0);
  }
  function jf(t) {
    if (!(t.draft.length < 3))
      for (let [e, n] of $r.entries()) {
        if (t.learned[e]) continue;
        let i = nn(t.rank, n.mark),
          r = nn(t.rank, n.pair);
        if (i + r < 1 || (!i && r < 2)) continue;
        let a = i >= 2 ? n.pair : n.mark;
        if (t.draft.includes(a)) break;
        if (cr(t) < 0.54) {
          t.draft[2] = a;
          break;
        }
      }
  }
  function m3(t) {
    return K2(t) ? (jf(t), !0) : !1;
  }
  function g3(t, e) {
    let n = t.spec.health,
      i = t.hp;
    if (!Y2(t, e)) return !1;
    (yo(t),
      (t.hp = e === 'bread' ? t.spec.health : Math.min(t.spec.health, i + (t.spec.health > n ? 45 : 5))),
      Ma(t, 3) && (t.power = Math.min(100, t.power + 24)));
    let r = Lo(t);
    for (let [a, s] of r.entries())
      s &&
        !t.learned[a] &&
        ((t.herald = a + 1), lt(t, 'call', t.hero, 0.62, 0, 203), t.events.push('seal'));
    return ((t.learned = r), !0);
  }
  function b3(t, e) {
    ((t.hp = Math.min(t.spec.health, t.hp + e)), lt(t, 'heal', t.hero, 0.67));
  }
  function h3(t, e, n) {
    lt(t, 'call', t.hero, 0.53, 0, e);
    for (let i of t.enemies)
      i.hp > 0 && be(i, t.hero) < e * e && bn(t, i, n, Math.atan2(i.y - t.hero.y, i.x - t.hero.x), 162);
  }
  function M3(t, e) {
    let n = t.enemies
      .filter((i) => i.hp > 0 && be(i, t.hero) < 240100)
      .sort((i, r) => be(r, t.hero) - be(i, t.hero));
    for (let i of n.slice(0, e)) {
      let r = Math.atan2(i.y - t.hero.y, i.x - t.hero.x);
      (lt(t, 'falcon', t.hero, 0.33, r, 2, i), bn(t, i, 53, r, 130));
    }
    n.length && t.events.push('hawk');
  }
  function Zc(t) {
    switch (t.kit.hero) {
      case 0:
        t.nextDash = 0;
        break;
      case 1:
        (b3(t, 22), t.quest && (t.quest.protect = Math.min(100, t.quest.protect + 13)));
        break;
      case 2:
        for (let e of t.enemies) ((e.stun = 2), (e.wind = e.charge = 0));
        t.blitz = 2;
        break;
      case 3:
        M3(t, 3);
        break;
    }
    (Ma(t, 6) && (t.grace += 1.2), t.learned[5] && (t.echo = 1));
  }
  function x3(t, e, n = !0) {
    ((t.slowed = !1), (t.haste = Math.max(0, t.haste - e)));
    for (let i of t.zones)
      if ((n && (i.cool = Math.max(0, i.cool - e)), !(i.cool > 0 || be(t.hero, i) > i.r * i.r))) {
        if (i.kind === 'bog') {
          t.slowed = !0;
          continue;
        }
        (i.kind === 'spring'
          ? (b3(t, 27),
            (t.grace = Math.max(t.grace, 1.05)),
            t.quest && (t.quest.protect = Math.min(100, t.quest.protect + 7)))
          : ((t.haste = 7), (t.nextDash = 0)),
          lt(t, 'flare', i, 0.55, 0, 85),
          (i.cool = 22),
          t.events.push('heart'));
      }
  }
  function vo(t, e, n, i = 1.82) {
    t.danger.push({ x: e.x, y: e.y, r: n, life: i });
  }
  function Nf(t) {
    for (let e of t.enemies.slice()) {
      let n = t.boss[e.id];
      if (e.type !== 'chief' || e.hp <= 0 || !n || t.blitz > 0) continue;
      let i = zl(t, e),
        r = Math.atan2(t.hero.y - e.y, t.hero.x - e.x);
      if (!n.phase && e.hp <= 0.5 * e.max) {
        if ((n.phase++, i === 0))
          for (let a = 0; a < 3; a++) {
            let s = r + (a - 1) * 1.6,
              o = kr(t, 'runner', { x: e.x + Math.cos(s) * 125, y: e.y + Math.sin(s) * 125 });
            o.band = e.band;
          }
        else if (i === 1)
          for (let a = 0; a < 6; a++)
            vo(
              t,
              { x: e.x + Math.cos((a * Math.PI) / 3) * 165, y: e.y + Math.sin((a * Math.PI) / 3) * 165 },
              65,
              1.74,
            );
        else
          for (let a = -1; a <= 1; a++)
            vo(t, { x: t.hero.x + a * 159, y: t.hero.y }, 68, 1.6 + 0.15 * a);
        lt(t, 'flare', e, 0.68, 0, 130);
      }
      if (!(n.until > t.now || be(t.hero, e) > 440 ** 2))
        if (((n.until = t.now + (t.elite ? 4.6 : 6.4) - n.phase * 0.9), i === 0)) vo(t, t.hero, 87);
        else if (i === 1)
          for (let a = 0; a <= 2; a++)
            vo(
              t,
              { x: e.x + Math.cos(r) * (86 + a * 123), y: e.y + Math.sin(r) * (86 + a * 123) },
              59,
              1.42 + a * 0.2,
            );
        else {
          vo(t, t.hero, 64, 1.6);
          let a = t.now * 0.7;
          for (let s = 0; s < 3; s++) {
            let o = a + (s * 2 * Math.PI) / 3;
            vo(t, { x: t.hero.x + Math.cos(o) * 161, y: t.hero.y + Math.sin(o) * 161 }, 63, 1.9);
          }
        }
    }
    for (let e in t.boss) t.enemies.some((n) => n.id === Number(e)) || delete t.boss[e];
  }
  function Xc(t, e, n = !0) {
    if (
      (t.learned[0] && (t.next -= e) <= 0 && n && (M3(t, 1), (t.next = 1.85)),
      t.learned[1] && (t.bolt -= e),
      t.learned[2] && t.dash > 0 && t.dash <= e)
    )
      for (let i = 0; i < 12; i++) {
        let r = (i * Math.PI) / 6;
        t.flames.push({ x: t.hero.x + Math.cos(r) * 74, y: t.hero.y + Math.sin(r) * 74, life: 2.1 });
      }
    (t.learned[3] && (t.sun -= e) <= 0 && n && (h3(t, 192, 42), (t.sun = 3)),
      t.learned[4] &&
        ((t.heart -= e * 1.5),
        !t.below &&
          t.hp <= t.spec.health * 0.5 &&
          ((t.grace = 2), (t.below = !0), lt(t, 'flare', t.hero, 0.75, 0, 163)),
        t.hp > t.spec.health * 0.72 && (t.below = !1)),
      t.echo > 0 && (t.echo -= e) <= 0 && (h3(t, 256, 56), t.events.push('call')));
  }
  var Hv,
    Vv,
    Fv,
    d3,
    zl,
    Ma,
    Zl = G(() => {
      'use strict';
      un();
      Nl();
      bi();
      fa();
      Ql();
      Br();
      ((Hv = (t) => ((Math.imul(t, 517) + 2) >>> 0) & 3),
        (Vv = (t) => ({ hero: Hv(t), vow: 0, talents: us.map(() => 0), gear: [-1, -1, -1] })),
        (Fv = ({ hero: t, vow: e, talents: n, gear: i }) => ({
          hero: t,
          vow: e,
          talents: [...n],
          gear: [...i],
        })),
        (d3 = [
          [
            [-322, 146],
            [445, -70],
            [106, -186],
          ],
          [
            [288, 117],
            [-474, -92],
            [-147, 278],
          ],
          [
            [-205, -105],
            [374, -199],
            [264, 16],
          ],
          [
            [-308, -176],
            [405, 20],
            [164, -319],
          ],
          [
            [-171, 189],
            [93, -68],
            [-332, -113],
          ],
          [
            [-102, 338],
            [62, -355],
            [281, 180],
          ],
          [
            [-304, -160],
            [369, 237],
            [-446, 361],
          ],
          [
            [-404, 238],
            [185, 85],
            [274, -267],
          ],
          [
            [-351, 223],
            [410, -217],
            [207, 332],
          ],
          [
            [28, 6],
            [284, -20],
            [-175, 65],
          ],
          [
            [45, 421],
            [-516, 145],
            [278, -232],
          ],
          [
            [171, 265],
            [-452, -132],
            [381, -228],
          ],
        ]));
      zl = (t, e) =>
        t.quest ? (Math.floor(t.quest.id / 6) + e.band + 3) % 3 : Math.floor(e.id / 7) % 3;
      Ma = (t, e) => t.kit.gear.includes(e);
    });
  function S3(t, e) {
    let n = va(t);
    return !n || (e !== 1 && e !== 2)
      ? !1
      : ((n.path = e), (n.reload = 0), t.events.push('seal'), lt(t, 'flare', n.hero, 0.65, 0, 145), !0);
  }
  function Jf(t, e, n, i, r, a, s, o, l) {
    t.rounds.length >= 96 ||
      (t.rounds.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(n) * i,
        vy: Math.sin(n) * i,
        left: r / i,
        span: r / i,
        power: s,
        caster: a,
        pierce: o,
        skip: [],
        tag: l,
      }),
      a && t.shots++);
  }
  function L3(t, e, n) {
    let i = (e.path === 1 ? 168 : 155) + (e.rank.reach ?? 0) * 8,
      r = (a) =>
        be(a, e.hero) < i * i &&
        (e.path === 1 || Math.cos(Math.atan2(a.y - e.hero.y, a.x - e.hero.x) - n) > -0.22);
    for (let a of t.enemies) {
      if (a.hp <= 0 || !r(a)) continue;
      let s = Math.atan2(a.y - e.hero.y, a.x - e.hero.x);
      (e.duel && (e.duel.proc = !0),
        bn(e, a, e.path === 2 ? 68 : 34, s, 180),
        !(e.duel && a.type === 'chief') && ((a.wind = a.charge = 0), (a.stun = Math.max(a.stun, 0.24))));
    }
    for (let a of t.rounds) !a.caster && r(a) && ((a.left = 0), lt(t, 'spark', a, 0.24));
    (lt(t, 'cut', e.hero, 0.29, n, i),
      e.path === 1 && lt(t, 'cut', e.hero, 0.29, n + Math.PI, i),
      t.events.push('cut'));
  }
  function Oc(t, e, n, i, r = !1) {
    if (
      ((e.reload = Math.max(0, e.reload - i)),
      (e.recoil = Math.max(0, e.recoil - i)),
      e.echoCut > 0 && (e.echoCut -= i) <= 0 && L3(t, e, e.lastAim + Math.PI),
      e.reload > 0 || e.dash > 0 || (e.duel && !r))
    )
      return;
    let a = In[e.weapon],
      s = n.look;
    if (s === void 0) {
      let o = a.reach * a.reach;
      for (let l of t.enemies) {
        let d = be(l, e.hero);
        if (l.hp <= 0 || d > o) continue;
        let c = e.weapon ? Math.sqrt(d) / 740 : 0;
        ((s = Math.atan2(l.y + l.vy * c - e.hero.y, l.x + l.vx * c - e.hero.x)), (o = d));
      }
      if (s === void 0) return;
    }
    if (
      ((e.reload = Gc(e)),
      (e.lastAim = s),
      (e.recoil = 0.22),
      (e.hero.face = Math.cos(s) >= 0 ? 1 : -1),
      !e.weapon)
    )
      (L3(t, e, s), (e.swing = 0.26), (e.direction = s), e.path === 1 && (e.echoCut = 0.24));
    else {
      if (e.weapon === 1) {
        let l = e.path === 1 ? 2 : 1;
        for (let d = 0; d <= (e.path === 2 ? 1 : 0); d++)
          for (let c = -l; c <= l; c++)
            Jf(
              t,
              e.hero,
              s + c * 0.165 + d * Math.PI,
              698,
              a.reach + 24,
              e.number,
              19,
              1,
              e.path === 1 ? 'bounce' : e.path === 2 ? 'stun' : 'lead',
            );
      } else
        Jf(
          t,
          e.hero,
          s,
          904,
          a.reach + 24,
          e.number,
          46,
          e.path === 2 ? 7 : 3,
          e.path === 1 ? 'spark' : 'lead',
        );
      let o = e.weapon === 1 ? 31 : 53;
      ((e.hero.vx -= Math.cos(s) * o), (e.hero.vy -= Math.sin(s) * o));
    }
  }
  function T3(t, e) {
    let n = t.ally;
    return n && n.hp > 0 && (!t.hp || be(n.hero, e) < be(t.hero, e)) ? n : t;
  }
  function Jv(t, e, n) {
    if (Nv(t, e)) {
      (lt(t, 'spark', e, 0.16), (e.left = 0));
      return;
    }
    let i = Math.atan2(e.vy, e.vx);
    if (!e.caster) {
      let a = T3(t, e);
      !a.dash && be(a.hero, e) < 20 ** 2 && (n?.(a, e) || xo(a, e.power, i), (e.left = 0));
      return;
    }
    let r = e.caster === 2 ? t.ally : t;
    for (let a of t.enemies)
      if (!(a.hp <= 0 || be(e, a) > (a.r + 6) ** 2 || e.skip.includes(a.id))) {
        if (
          (e.skip.push(a.id),
          r.duel && (r.duel.proc = !0),
          bn(r, a, e.power, i, 94),
          e.tag === 'stun' && (!r.duel || a.type !== 'chief'))
        )
          ((a.stun = 0.39), (a.charge = a.wind = 0));
        else if (e.tag === 'spark') {
          ((e.tag = 'lead'), lt(t, 'flare', a, 0.38, 0, 93), r.flames.push({ x: a.x, y: a.y, life: 2 }));
          for (let s of t.enemies)
            s.hp > 0 && be(a, s) < 99 ** 2 && bn(r, s, 30, Math.atan2(s.y - a.y, s.x - a.x), 108);
        } else if (e.tag === 'bounce') {
          e.tag = 'lead';
          let s = t.enemies.find((o) => o.hp > 0 && o.id !== a.id && be(o, a) < 176 ** 2);
          if (s) {
            let o = Math.atan2(s.y - e.y, s.x - e.x);
            ((e.vx = 719 * Math.cos(o)),
              (e.vy = 719 * Math.sin(o)),
              (e.left = 0.28),
              e.pierce++,
              lt(t, 'spark', e, 0.23));
          }
        }
        if (--e.pierce <= 0) {
          e.left = 0;
          break;
        }
      }
  }
  function A3(t, e, n) {
    for (let i of t.rounds) {
      let r = Math.max(1, Math.ceil((Math.hypot(i.vx, i.vy) * e) / 8));
      for (let a = 0; a < r && i.left > 0; a++)
        ((i.left -= e / r), (i.x += (i.vx * e) / r), (i.y += (i.vy * e) / r), Jv(t, i, n));
    }
    t.rounds.length && (t.rounds = t.rounds.filter((i) => i.left > 0));
    for (let i of t.powder)
      if (!((i.left -= e) > 0)) {
        for (let r of [t, t.ally])
          r && r.hp && be(i, r.hero) < 79 ** 2 && xo(r, 17, Math.atan2(r.hero.y - i.y, r.hero.x - i.x));
        for (let r of t.enemies)
          r.hp > 0 && be(i, r) < 93 ** 2 && bn(t, r, 34, Math.atan2(r.y - i.y, r.x - i.x), 245);
        (lt(t, 'dust', i, 0.58, 0, 86), t.events.push('thunder'));
      }
    t.powder.length && (t.powder = t.powder.filter((i) => i.left > 0));
  }
  function Qf(t) {
    if (t.assigned === t.serial) return;
    let e = t.quest?.id ?? Math.floor(t.now / 34) + 3,
      n = e === 0 ? 2 : e < 3 ? 4 : 6;
    for (let i of t.enemies) {
      if (i.id <= t.assigned) continue;
      if (t.duel) {
        let a = i.type === 'chief';
        ((i.power += a ? 6 : 7),
          (i.speed *= a ? 1.1 : i.type === 'runner' ? 1.11 : 1.31),
          !a && e < 4 && (i.max = i.hp = Math.round(i.max * 1.19)));
      }
      t.ally &&
        ((i.max = i.hp = Math.round(i.max * (i.type === 'chief' ? 1.64 : 1.37))), (i.speed *= 1.04));
      let r = e < 2 ? 5 : e < 6 ? 4 : 3;
      i.type === 'chief' ||
        i.goal ||
        i.id % r ||
        ((i.role = Qv[(Math.floor(i.id / r) + e) % n]),
        i.role === 'shield' && ((i.max = i.hp = Math.ceil(i.hp * 1.18)), (i.speed *= 0.84)),
        i.role === 'flanker' && ((i.speed *= 1.28), (i.type = 'runner')),
        (i.skill = t.now + 1 + (i.id % 5) * 0.4));
    }
    t.assigned = t.serial;
  }
  function _3(t, e) {
    for (let n of t.enemies) {
      if (!n.role || n.hp <= 0) continue;
      let i = T3(t, n),
        r = i.hero,
        a = be(r, n);
      if (n.role === 'shield') {
        let s = Math.atan2(r.y - n.y, r.x - n.x),
          o = n.brace ?? s;
        n.brace = o + F(Math.atan2(Math.sin(s - o), Math.cos(s - o)), -e * 3, e * 3);
        continue;
      }
      if (n.sentry || n.stun > 0 || n.charge > 0 || n.wind > 0) {
        n.prepare = 0;
        continue;
      }
      if (n.role === 'flanker') {
        if (a < 360 ** 2 && a > 140 ** 2) {
          let s = Math.atan2(r.y - n.y, r.x - n.x) + (n.id % 2 ? 1 : -1) * 1.38;
          ((n.vx += Math.cos(s) * e * 850), (n.vy += Math.sin(s) * e * 850));
        }
        continue;
      }
      if (n.prepare) {
        if (((n.vx *= 0.75), (n.vy *= 0.75), (n.cooldown = 0.5), (n.prepare -= e) > 0)) continue;
        ((n.prepare = 0),
          Jf(t, n, n.direction, 340, 502, 0, 12 + (t.elite ? 4 : 0), 1, 'enemy'),
          lt(t, 'spark', n, 0.24),
          (n.skill = t.now + 4),
          (n.stun = 0.32));
        continue;
      }
      if (!(t.now < (n.skill ?? 0) || a > 441 ** 2)) {
        if (n.role === 'marksman' && a > 105 ** 2 && t.rounds.length < 42)
          ((n.prepare = 1.04), (n.direction = Math.atan2(r.y - n.y, r.x - n.x)));
        else if (n.role === 'sapper' && a > 60 ** 2 && t.powder.length < 6) {
          let s = { x: r.x + r.vx * 0.14, y: r.y + r.vy * 0.14 };
          (t.powder.push({ ...s, from: { x: n.x, y: n.y }, left: 1.96 }), (n.skill = t.now + 6.9));
        } else if (n.role === 'doctor' || n.role === 'drummer') {
          let s = n.role === 'doctor',
            o = !1;
          for (let l of t.enemies)
            if (!(l.hp <= 0 || l.id === n.id || l.sentry || l.stun > 0 || be(l, n) > 177 ** 2)) {
              if (s && l.hp < l.max)
                ((l.hp = Math.min(l.max, l.hp + Math.min(22, Math.ceil(0.18 * l.max)))),
                  lt(t, 'heal', l, 0.6),
                  (o = !0));
              else if (!s && !l.charge && !l.wind) {
                let d = Math.atan2(r.y - l.y, r.x - l.x);
                ((l.vx += Math.cos(d) * 223),
                  (l.vy += Math.sin(d) * 223),
                  (l.cooldown = Math.max(0, l.cooldown - 0.85)),
                  (o = !0));
              }
            }
          o
            ? (lt(t, 'call', n, 0.45, 0, 174), (n.skill = t.now + (s ? 5 : 4.6)))
            : (n.skill = t.now + 0.65);
        }
      }
    }
  }
  var In,
    ps,
    y3,
    xa,
    Xl,
    v3,
    va,
    Gc,
    Nv,
    Qv,
    Hr = G(() => {
      'use strict';
      un();
      Nl();
      mt();
      ((In = [
        {
          name: ['Jatagan', 'Yatagan'],
          title: ['Oštrica', 'Blade'],
          color: '#f9bc56',
          rate: 1.8,
          reach: 153,
          desc: [
            'Brži zamasi. Širok udar odbija metke i zaustavlja juriš.',
            'Swift cuts. A heavy sweep deflects shots and interrupts a charge.',
          ],
          paths: [
            {
              name: ['Vihor', 'Whirlwind'],
              desc: [
                'Dvostruki udar u punom krugu. Obara i najbliži plotun.',
                'Two full circles. Both sweeps knock incoming shots away.',
              ],
            },
            {
              name: ['Crveni trag', 'Red trail'],
              desc: [
                'Udari dvaput jače, a juriš odmah vraća snažni zamah.',
                'Strike twice as hard. A dash immediately readies the next sweep.',
              ],
            },
          ],
        },
        {
          name: ['Ledenica', 'Ledenica'],
          title: ['Kubura', 'Pistol'],
          color: '#f69a67',
          rate: 1.16,
          reach: 303,
          desc: [
            'Tri zrna u lepezi. Posebno snažna izbliza.',
            'Three shots in a fan. Most powerful up close.',
          ],
          paths: [
            {
              name: ['Lastavice', 'Swallows'],
              desc: [
                'Pet zrna. Svako može da odskoči do još jedne mete.',
                'Five shots. Each can ricochet to a second target.',
              ],
            },
            {
              name: ['Dvije kubure', 'A matched pair'],
              desc: [
                'Pucaj i iza leđa. Svako zrno na trenutak zaustavlja metu.',
                'Fire a second fan behind you. Each shot briefly stuns.',
              ],
            },
          ],
        },
        {
          name: ['Džeferdar', 'Džeferdar'],
          title: ['Puška', 'Long gun'],
          color: '#81d7dd',
          rate: 1.67,
          reach: 502,
          desc: [
            'Precizan hitac kroz tri mete. Drži odstojanje.',
            'A straight shot through three targets. Keep your distance.',
          ],
          paths: [
            {
              name: ['Varnica', 'Wildfire'],
              desc: [
                'Prvi pogodak izaziva prasak i plamen na zemlji.',
                'First contact bursts into sparks and ignites the ground.',
              ],
            },
            {
              name: ['Orlov let', 'Eagle flight'],
              desc: [
                'Brže puni pušku. Zrno prolazi kroz sedam meta.',
                'Reload faster. A single shot can pass through seven targets.',
              ],
            },
          ],
        },
      ]),
        (ps = {
          marksman: {
            name: ['Strijelac', 'Sharpshooter'],
            desc: [
              'Crvena linija otkriva hitac. Skloni se iza stijene.',
              'A red line signals a shot. Take cover behind a rock.',
            ],
            color: '#f59a60',
          },
          drummer: {
            name: ['Dobošar', 'Drummer'],
            desc: [
              'Bubanj pokreće četu u juriš. Prvo ućutkaj njega.',
              'His drum rushes nearby troops forward. Silence him first.',
            ],
            color: '#ebb63a',
          },
          sapper: {
            name: ['Miner', 'Sapper'],
            desc: [
              'Pazi na narandžasti krug. Eksplozija pogađa i njegovu četu.',
              'Leave the orange ring. The explosion also hits nearby foes.',
            ],
            color: '#ff663d',
          },
          shield: {
            name: ['Štitonoša', 'Shield bearer'],
            desc: [
              'Štit ublažava udar spreda. Zaobiđi ga ili kreni u juriš.',
              'His shield stops frontal hits. Circle him or dash through.',
            ],
            color: '#91c2ff',
          },
          doctor: {
            name: ['Vidar', 'Field medic'],
            desc: [
              'Liječi ranjene u blizini, čak i zapovjednike.',
              'Heals the wounded within reach, including commanders.',
            ],
            color: '#94edae',
          },
          flanker: {
            name: ['Izvidnik', 'Outrider'],
            desc: [
              'Kruži oko tebe. Izmiči u stranu kad krene naprijed.',
              'Circles before charging. Step sideways as he closes in.',
            ],
            color: '#cd99ff',
          },
        }),
        (y3 = (t, e) => ({
          weapon: t,
          path: 0,
          reload: 0.28,
          echoCut: 0,
          lastAim: 0,
          recoil: 0,
          aid: 0,
          revives: 0,
          number: e,
        })),
        (xa = 12),
        (Xl = (t) => !t.duel || t.duel.finishers > 0 || t.duel.counters > 0),
        (v3 = (t) => !t.path && Xl(t)),
        (va = (t) => (t.end || t.kills < xa ? null : v3(t) ? t : t.ally && v3(t.ally) ? t.ally : null)));
      ((Gc = (t) =>
        In[t.weapon].rate *
        (t.weapon === 2 && t.path === 2 ? 0.6 : 1) *
        Math.max(0.63, 1 - (t.rank.tempo ?? 0) * 0.06)),
        (Nv = (t, e) =>
          Xt(t).some((n) => n.kind !== 'post' && n.kind !== 'fire' && be(n, e) < n.r * n.r * 0.68)));
      Qv = Object.keys(ps);
    });
  function E3(t) {
    ((t.duel = Zf()),
      (t.limitedSupplies = !0),
      (t.rank = { [on[t.kit.hero].gift]: 1 }),
      t.kit.gear.includes(10) && (t.rank.thunder = 1),
      (t.learned = Lo(t)),
      (t.reload = 0),
      yo(t),
      (t.hp = t.spec.health));
  }
  function R3(t) {
    if (t === void 0) return !0;
    if (!t || typeof t != 'object') return !1;
    let e = Zf(),
      n = Object.keys(e);
    return (
      n.every((i) => typeof e[i] != 'number' || Number.isFinite(t[i])) &&
      n.every((i) => typeof e[i] != 'number' || i === 'angle' || t[i] >= 0) &&
      [t.beat, t.beats, t.attacks, t.counters, t.finishers, t.parries].every(Number.isInteger) &&
      t.beat <= 4 &&
      t.beats <= 2 &&
      t.cooldown <= 1 &&
      t.animation <= 1 &&
      t.contact <= 1 &&
      t.guard <= Wc &&
      t.guardWait <= Yc &&
      t.counter <= 0.84 &&
      t.link <= 0.83 &&
      t.buffer <= 0.14 &&
      t.breathe <= 0.29 &&
      t.tired <= 0.45 &&
      t.surge <= 0.83 &&
      t.span <= 1 &&
      t.duration <= 1 &&
      t.stamina >= 0 &&
      t.stamina <= 100 &&
      typeof t.success == 'boolean' &&
      typeof t.rhythm == 'boolean' &&
      typeof t.proc == 'boolean' &&
      (t.facing === void 0 || Number.isFinite(t.facing)) &&
      ['cut', 'guard', 'weapon'].includes(t.swing) &&
      (t.queue === null || ['cut', 'guard', 'weapon'].includes(t.queue))
    );
  }
  function D3(t) {
    if (_t)
      for (let e of [t, t.ally])
        e &&
          ((e.limitedSupplies = !0),
          e.duel || ((e.duel = Zf()), (e.strike = e.swing = e.recoil = e.reload = e.echoCut = 0)),
          (e.duel.queue = null),
          (e.duel.buffer = 0),
          (e.duel.facing = void 0));
  }
  function w3(t, e) {
    return t.stamina < e ? ((t.tired = 0.45), !1) : ((t.stamina -= e), (t.breathe = 0.29), !0);
  }
  function Zv(t, e, n, i) {
    if (n.facing !== void 0) return n.facing;
    let r = i === 'guard',
      a = r ? 210 : i === 'weapon' ? [160, 325, 522][e.weapon] : e.spec.radius + 18,
      s = a * a,
      o = e.aim;
    for (let l of t.enemies) {
      if (l.hp <= 0) continue;
      let d = be(l, e.hero);
      if (d > a * a) continue;
      let c = d * (r && (l.charge > 0 || l.wind > 0) ? 0.15 : 1);
      if (c >= s) continue;
      let h = i === 'weapon' && e.weapon ? 0.18 + Math.sqrt(d) / (e.weapon === 1 ? 698 : 904) : 0;
      ((o = Math.atan2(l.y + l.vy * h - e.hero.y, l.x + l.vx * h - e.hero.x)), (s = c));
    }
    if (r)
      for (let l of t.rounds) {
        if (l.caster || l.left <= 0) continue;
        let d = be(l, e.hero);
        d > 110 ** 2 || d * 0.12 >= s || ((o = Math.atan2(-l.vy, -l.vx)), (s = d * 0.12));
      }
    return o;
  }
  function So(t, e) {
    if (!e.hp || t.stun > 0 || t.hp <= 0 || !(t.wind > 0 || t.charge > 0)) return !1;
    let n = Math.sqrt(be(t, e.hero));
    if (t.type !== 'chief' && t.type !== 'runner') return n < t.r + 41 && t.wind <= Wc;
    if (n > t.r + 20) {
      let r = Math.atan2(e.hero.y - t.y, e.hero.x - t.x) - t.angle;
      if (Math.cos(r) < 0 || Math.abs(Math.sin(r) * n) >= t.r + 20) return !1;
    }
    let i = Math.max(0, n - t.r - 20) / (t.type === 'chief' ? 421 : 348);
    return Math.max(0, t.wind) + i <= Wc && (!t.charge || t.charge > i);
  }
  function Xf(t, e) {
    let n = t.duel;
    return !!n && n.guard > 0 && t.dash <= 0 && !!t.hp && Math.cos(e - n.angle) >= 0.12;
  }
  function I3(t, e) {
    let n = t.duel;
    return !n || !Xf(t, e)
      ? !1
      : (n.success ||
          ((n.success = !0),
          n.parries++,
          (n.stamina = Math.min(100, n.stamina + 42)),
          (n.guardWait = 0.32),
          (n.counter = 0.84),
          (n.cooldown = 0),
          (n.queue = null),
          (t.power = Math.min(100, t.power + 12)),
          lt(
            t,
            'spark',
            { x: t.hero.x + Math.cos(e) * 28, y: t.hero.y + Math.sin(e) * 28 },
            0.32,
            e,
            zf,
          ),
          t.events.push('seal')),
        !0);
  }
  function k3(t, e) {
    let n = Math.atan2(e.y - t.hero.y, e.x - t.hero.x);
    return I3(t, n)
      ? (C3.set(e, t.now),
        (e.wind = e.charge = 0),
        (e.stun = e.type === 'chief' ? 0.63 : 0.97),
        (e.cooldown = 1.05),
        (e.vx = Math.cos(n) * 114),
        (e.vy = Math.sin(n) * 114),
        !0)
      : !1;
  }
  function U3(t, e) {
    return I3(t, Math.atan2(-e.vy, -e.vx));
  }
  function Xv(t, e) {
    let n = e.beat === 4,
      i = e.beat === 3,
      r = t.spec.radius * (n ? 1.16 : i ? 1.04 : 0.861),
      a = F(t.spec.angle + (n ? 0.69 : i ? 0.44 : -0.19), 0.8, 2.12),
      s = n ? 92 : i ? 59 : e.beat === 2 ? 31 : 25,
      o = !1;
    (t.events.push('cut'), lt(t, 'cut', t.hero, i || n ? 0.293 : 0.214, e.angle, r));
    for (let l of t.enemies) {
      if (l.hp <= 0 || be(l, t.hero) > (r + 0.26 * l.r) ** 2) continue;
      let d = Math.atan2(l.y - t.hero.y, l.x - t.hero.x);
      Math.cos(d - e.angle) < Math.cos(a) ||
        ((n || (i && l.type !== 'chief')) &&
          ((l.stun = Math.max(l.stun, n ? 0.66 : 0.27)), (l.wind = l.charge = 0)),
        bn(t, l, s * (e.rhythm ? 1.16 : 1), d, n ? 254 : i ? 183 : 61),
        (o = !0));
    }
    return (
      o
        ? (n && e.counters++,
          i && e.finishers++,
          (e.surge = i || n ? 0.83 : 0.32),
          (e.stamina = Math.min(100, e.stamina + (e.rhythm ? 10 : 2) + (i || n ? 8 : 0))),
          (e.beats = i || n ? 0 : e.beat),
          (e.link = e.beats ? 0.83 : 0),
          (i || n) &&
            lt(
              t,
              'spark',
              { x: t.hero.x + Math.cos(e.angle) * 49, y: t.hero.y + Math.sin(e.angle) * 49 },
              0.29,
              e.angle,
            ))
        : (e.beats = e.link = 0),
      o
    );
  }
  function Gv(t, e, n, i) {
    let r = i === 'cut' && n.counter > 0;
    if (((n.queue = null), !r && !w3(n, La[i]))) return;
    if (
      ((n.angle = Zv(t, e, n, i)),
      (e.hero.face = Math.cos(n.angle) < 0 ? -1 : 1),
      (n.swing = i),
      i === 'guard')
    ) {
      ((n.guard = Wc),
        (n.guardWait = Yc),
        (n.success = !1),
        (n.cooldown = n.duration = 0.33),
        (n.animation = n.contact = e.swing = e.recoil = 0));
      return;
    }
    (n.attacks++,
      (n.guard = 0),
      (n.rhythm = i === 'cut' && P3(n, n.link + 0.14 - n.buffer)),
      (n.beat = r ? 4 : i === 'cut' ? (n.rhythm ? n.beats + 1 : 1) : 0),
      r && (n.counter = 0),
      i === 'weapon' && (n.link = n.beats = 0));
    let a = F(e.spec.period / 0.63, 0.6, 1.07),
      s = i === 'weapon' ? 1 : a,
      o = n.beat === 3 || i === 'weapon';
    ((n.duration = n.cooldown = (o ? 0.566 : r ? 0.398 : 0.39) * s),
      (n.span = n.animation = (o ? 0.46 : 0.34) * s),
      (n.contact = (o ? 0.184 : 0.117) * s),
      (e.direction = n.angle));
  }
  function Ov(t, e) {
    ((t.guard = Math.max(0, t.guard - e)),
      (t.guardWait = Math.max(0, t.guardWait - e)),
      (t.cooldown = Math.max(0, t.cooldown - e)),
      (t.animation = Math.max(0, t.animation - e)),
      (t.counter = Math.max(0, t.counter - e)),
      (t.breathe = Math.max(0, t.breathe - e)),
      (t.surge = Math.max(0, t.surge - e)),
      (t.tired = Math.max(0, t.tired - e)),
      t.breathe || (t.stamina = Math.min(100, t.stamina + 33 * e)),
      (t.link = Math.max(0, t.link - e)) === 0 && (t.beats = 0),
      (t.buffer = Math.max(0, t.buffer - e)) === 0 && (t.queue = null));
  }
  function $3(t, e, n, i) {
    let r = e.duel;
    (Ov(r, i),
      (e.swing = Math.max(0, e.swing - i)),
      n.action &&
        ((r.queue = n.action),
        (r.buffer = 0.14),
        (r.facing = n.look ?? (Math.hypot(n.x, n.y) > 0.25 ? Math.atan2(n.y, n.x) : void 0))),
      e.hit > 0.309 &&
        ((r.contact = r.guard = r.animation = r.link = r.beats = r.counter = 0),
        (r.cooldown = Math.max(r.cooldown, 0.094))));
    let a = n.dash && e.nextDash <= 0 && w3(r, La.dash),
      s = n.call && e.power >= 100 && e.shoutDelay <= 0;
    ((a || s) &&
      ((r.queue = null),
      (r.contact = r.guard = r.animation = r.link = r.beats = e.swing = e.recoil = 0),
      (r.cooldown = 0.186)),
      n.look !== void 0 && !n.x && !n.y && (e.aim = n.look));
    let l =
      (r.guard ? 0.46 : r.contact ? 0.48 : r.animation ? 0.72 : 1) / Math.max(1, Math.hypot(n.x, n.y));
    if (
      (Nc(e, { ...n, call: s, dash: a, x: n.x * l, y: n.y * l }, i),
      s && Zc(e),
      a && (e.path === 2 && e.weapon === 0 && (e.reload = 0), e.kit.gear.includes(2)))
    )
      for (let f of t.drops) f.kind === 'star' && (f.drawn = !0);
    let d = r.queue;
    d &&
      !e.dash &&
      !r.contact &&
      (r.cooldown <= 0 || (d === 'guard' && r.surge > 0)) &&
      !(d === 'weapon' && e.reload > 0) &&
      !(d === 'guard' && r.guardWait > 0) &&
      Gv(t, e, r, d);
    let c = r.contact > 0 && (r.contact = Math.max(0, r.contact - i)) === 0,
      h = c && r.swing === 'weapon';
    (r.animation && r.swing === 'cut' && (e.swing = (0.26 * r.animation) / r.span),
      Oc(t, e, { ...n, look: r.angle }, i, h));
    let u = c && r.swing === 'cut' && Xv(e, r);
    (r.proc && (r.surge = Math.max(r.surge, 0.45)),
      Uf(e, i, u || r.proc),
      (r.proc = !1),
      Xc(e, i, r.surge > 0),
      Jc(e, i, r.surge > 0, 0));
  }
  var _t,
    Wc,
    zf,
    Yc,
    La,
    zv,
    Kc,
    P3,
    qc,
    Zf,
    C3,
    Gf,
    ya = G(() => {
      'use strict';
      mt();
      un();
      Nl();
      Br();
      Zl();
      Hr();
      ((_t = !0),
        (Wc = 0.213),
        (zf = 2),
        (Yc = 0.69),
        (La = { cut: 11, guard: 13, weapon: 23, dash: 18 }),
        (zv = (t) => (t.quest ? 2 : 5)),
        (Kc = (t) => (t.level > zv(t) ? 1 / 0 : 18 + 13 * (t.level - 1))),
        (P3 = (t, e) => t.beats > 0 && e > 0.223 && e < 0.534),
        (qc = (t) => P3(t, t.link)),
        (Zf = () => ({
          stamina: 100,
          tired: 0,
          breathe: 0,
          cooldown: 0,
          duration: 0,
          guard: 0,
          guardWait: 0,
          counter: 0,
          success: !1,
          link: 0,
          beats: 0,
          beat: 0,
          proc: !1,
          rhythm: !1,
          angle: 0,
          contact: 0,
          animation: 0,
          span: 0,
          swing: 'cut',
          queue: null,
          buffer: 0,
          surge: 0,
          parries: 0,
          counters: 0,
          finishers: 0,
          attacks: 0,
        })));
      ((C3 = new WeakMap()), (Gf = (t) => C3.get(t) ?? -1 / 0));
    });
  var Xr = G(() => {
    'use strict';
    Ql();
    Jl.push(['Put soli', 'The Salt Road']);
    Ji.push('XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV');
    Tn({
      place: 'Njeguši',
      title: ['Kameni prag', 'The stone door'],
      mission: 'letters',
      weather: 'mist',
      story: [
        'Na kamenim stepenicama leže tri poruke trgovca solju. U njima su skice skrivenih prolaza. Donesi ih na prevoj.',
        'Three notes lie on the old stone steps. A salt merchant drew the hidden passes on them. Carry them to the ridge.',
      ],
      intensity: 5,
      par: 36,
      tone: 2,
      night: 0.28,
      start: [-710, -290],
      stops: [-527, 345, 49, -209, 628, 157],
      exit: [278, -447],
      seal: [-234, -401],
      gifts: ['circle', 'wind', 'cheer', 'reach', 'trail'],
      ways: [
        [
          -966, -295, -710, -290, -509, -90, -527, 345, -181, 132, 49, -209, 412, -87, 628, 157, 954,
          182,
        ],
        [-710, -290, -234, -401, 49, -209, 278, -447, 719, -541],
        [-527, 345, -247, 428, 262, 356, 628, 157, 476, -238, 278, -447],
      ],
      terrain: {
        tower: [171, -533, 380, -517],
        camp: [-441, 452, 739, 205],
        hut: [-684, -142, -554, -263, 188, -78],
        fire: [-152, -296, 452, 111],
        ruin: [-329, -70, 213, 200, -725, 271],
        rock: [-581, 130, -315, 230, 31, 110, 379, -281, 579, -372, -409, -486],
        pine: [
          -711, 84, -804, 376, -112, 309, 434, 452, 664, 327, 807, -154, 746, -337, -22, -448, 700, 468,
          -641, 463,
        ],
      },
    });
    Tn({
      place: 'Krstac',
      title: ['Nestala smjena', 'Missing watch'],
      mission: 'scouts',
      weather: 'wind',
      story: [
        'Na Krscu je straža ostala odsječena. Oslobodi izviđače i povedi ih do staze kojom će proći karavan.',
        'The watch at Krstac was cut off. Free the scouts and take them to the head of the convoy trail.',
      ],
      intensity: 5,
      par: 70,
      tone: 1,
      night: 0.06,
      start: [53, -455],
      stops: [-605, -17, 662, -86, 61, 366],
      exit: [-653, 406],
      seal: [633, 394],
      gifts: ['thunder', 'heart', 'circle', 'cheer', 'force'],
      ways: [
        [-902, -272, -605, -17, -365, -241, 53, -455, 314, -316, 662, -86, 953, 84],
        [-605, -17, 50, 87, 662, -86],
        [53, -455, 50, 87, 61, 366, -253, 281, -653, 406, -975, 537],
        [61, 366, 633, 394, 662, -86],
      ],
      terrain: {
        camp: [-618, -161, 762, 16, 178, 464],
        tower: [-711, 275],
        fire: [-461, 13, 534, -201, 209, 299],
        rock: [-421, -376, -128, -197, -308, 190, 260, -92, 442, 135, -147, 414, 665, -321],
        pine: [-731, -373, -764, 105, -77, 506, 356, 470, 773, 291, 491, -399, -181, -454, 823, -229],
        hut: [328, 125, -318, 380],
        ruin: [-127, 151, 84, -198, 516, 241],
      },
    });
    Tn({
      place: 'Lovćen',
      title: ['Svjetla pod vrhom', 'Lights below the peak'],
      mission: 'fires',
      weather: 'rain',
      story: [
        'Na planini je svaka krivina ista. Tri ognja, od podnožja do vrha, pokazaće ljudima put kroz oblake.',
        'Every turn looks the same in this weather. Light the fires from the foothills to the summit to guide the convoy through the clouds.',
      ],
      intensity: 6,
      par: 55,
      tone: 0,
      night: 0.66,
      start: [718, 370],
      stops: [449, 163, -543, 86, 37, -417],
      exit: [37, -417],
      seal: [-624, -330],
      gifts: ['trail', 'hawk', 'thunder', 'pull', 'force'],
      ways: [
        [941, 411, 718, 370, 449, 163, 161, -36, -211, 258, -543, 86, -964, 421],
        [-543, 86, -217, -171, 37, -417, 407, -102, 449, 163],
        [449, 163, 96, 389, -211, 258],
        [-543, 86, -624, -330, -106, -516, 37, -417],
      ],
      terrain: {
        camp: [579, 147, 171, -489, -679, 175],
        rock: [543, -194, -21, -81, -367, 348, 280, 342, -358, -291, 306, -402, -173, 436],
        pine: [
          -818, 407, -769, 3, -673, -169, -415, -435, -87, -306, -156, 72, 616, -366, 757, -50, 808,
          -215, -71, 488,
        ],
        ruin: [-331, 59, 245, -217],
        tower: [770, 129, -413, -84],
        post: [-544, 244, 437, 301, -109, -424],
      },
    });
    Tn({
      place: 'Ivanova korita',
      title: ['Posljednja vreća', 'The last sack'],
      mission: 'caravan',
      weather: 'wind',
      story: [
        'Ostala su samo jedna kola. Prati ih kraj izvora, preko čistine i dalje na istok. Uspori na okuci.',
        'Only one cart is left. Walk it past the spring, across the clearing and east. Slow down at the bend.',
      ],
      intensity: 5,
      par: 82,
      tone: 1,
      night: 0.17,
      start: [-693, 249],
      stops: [-729, 183, -493, 133, -305, -188, -66, -104, 172, 121, 390, 63, 514, -99, 753, -147],
      exit: [753, -147],
      seal: [119, -303],
      gifts: ['thunder', 'circle', 'force', 'cheer', 'hawk'],
      ways: [
        [
          -965, 333, -729, 183, -493, 133, -305, -188, -66, -104, 172, 121, 390, 63, 514, -99, 753, -147,
          968, -263,
        ],
        [-305, -188, 119, -303, 514, -99],
        [-493, 133, -331, 322, 124, 388, 390, 63],
      ],
      terrain: {
        tower: [807, -276, 811, -3],
        camp: [-449, 308, 433, -249],
        hut: [-640, 8, -581, -126, 292, 321, 486, 224],
        rock: [-272, 85, -81, 200, 328, -413, -501, -329, 681, 168],
        pine: [
          -795, -239, -813, 357, -479, 444, -100, 433, 530, 385, 771, 405, 691, -393, 387, -99, -85,
          -430, 30, -478, -277, -416,
        ],
        ruin: [-209, 462, 85, -96, -379, -71],
        fire: [-503, -434, 302, 461],
      },
    });
    Tn({
      place: 'Dubovik',
      title: ['Četiri puta', 'Four roads'],
      mission: 'defend',
      weather: 'clear',
      story: [
        'Sol je sklonjena u podrum. Drži raskrsnicu dok mještani ne izvedu konje na drugu stranu brda.',
        'The salt is in the cellar. Hold the crossroads until the villagers get their horses over the hill.',
      ],
      intensity: 6,
      par: 92,
      tone: 2,
      night: 0.36,
      start: [-17, 125],
      stops: [-591, -359, 659, -156, -164, 459, 193, -442],
      exit: [-12, 3],
      seal: [-361, -59],
      gifts: ['cheer', 'heart', 'hawk', 'force', 'thunder', 'circle'],
      ways: [
        [-949, -440, -591, -359, -361, -59, -12, 3, 324, -141, 659, -156, 974, -254],
        [300, -653, 193, -442, -12, 3, -164, 459, -260, 661],
        [-712, 431, -361, -59, -310, -367, 193, -442],
        [324, -141, 457, 147, 585, 465],
      ],
      terrain: {
        tower: [-201, -249, 272, 233],
        camp: [689, -282, -661, -483],
        fire: [-482, 404, 539, -361],
        hut: [395, -327, 517, 67, 435, 338, -396, 277, -450, 139],
        rock: [-700, -131, 29, -331, -305, 71, 681, 211, 23, 427],
        pine: [
          -687, 162, -813, -325, -332, -493, -319, 456, 201, 392, 637, 329, 812, 55, 724, -411, 331,
          -506, 501, -45,
        ],
        ruin: [-595, 260, -126, 291, 160, -206],
      },
    });
    Tn({
      place: 'Cetinje',
      title: ['Povratak', 'Homecoming'],
      mission: 'summit',
      weather: 'clear',
      story: [
        'Pred tobom su posljednja dva tabora. Kad utihnu bubnjevi, podigni barjak na prevoju da selo zna da je put opet otvoren.',
        'Two camps remain. When the drums fall silent, raise the flag on the ridge so the village knows the road is open again.',
      ],
      intensity: 6,
      par: 115,
      tone: 1,
      night: 0.12,
      start: [-65, 463],
      stops: [-561, 36, 577, -29, -14, -419],
      exit: [-14, -419],
      seal: [365, 287],
      gifts: ['thunder', 'hawk', 'cheer', 'tempo', 'heart', 'force', 'circle'],
      ways: [
        [-112, 658, -65, 463, -340, 197, -561, 36, -890, -30, -970, -44],
        [-561, 36, -344, -264, -14, -419, 289, -255, 577, -29, 830, 125, 968, 124],
        [-65, 463, 365, 287, 577, -29],
        [-65, 463, 61, 173, -136, -111, -14, -419],
        [-561, 36, 70, 29, 577, -29],
      ],
      terrain: {
        tower: [-141, -514, 109, -519, 711, 361],
        camp: [-675, -94, 723, -132],
        fire: [-708, 135, 516, -172, 21, -270],
        hut: [-624, 391, -487, 308, 161, 456, 243, 412],
        ruin: [241, 149, -334, -93, 170, -192],
        rock: [-138, 193, 402, 53, -522, -306, 525, -390, -322, 448],
        pine: [
          -791, 327, -821, -241, -439, -488, -278, -392, -254, 79, 367, -432, 366, -178, 796, 41, 653,
          260, 469, 434, 19, 343,
        ],
      },
    });
  });
  function n1(t) {
    try {
      return (
        o3(t) &&
        t.desktop === 1 &&
        t1(t.weapon) &&
        t1(t.reserve) &&
        hd(t, t.second) &&
        t.second !== t.hero &&
        Array.isArray(t.history) &&
        t.history.length <= 16 &&
        t.mastery.length === 3 &&
        t.uses.length === 6 &&
        [...t.mastery, ...t.uses].every((e) => Number.isInteger(e) && e >= 0) &&
        t.stars.every((e) => [0, 1, 2, 3].includes(e)) &&
        typeof t.joined == 'boolean'
      );
    } catch {
      return !1;
    }
  }
  function kh(t, e, n, i) {
    return e !== 'campaign'
      ? ['story', 'daily', 'endless'].includes(e) && !i
      : !!_e[n] && Number.isInteger(n) && ua(t) >= n && (!i || !!t.stars[n]);
  }
  function wg(t, e, n, i, r, a) {
    let s = r === 1,
      o = u3(s ? t : { ...t, hero: t.second }, e, n, i, a),
      l = e === 'daily' ? o.day % 3 : s ? t.weapon : t.reserve,
      d = { ...o, ...y3(l, r) };
    return (_t && E3(d), d);
  }
  function i1(t, e, n = 0, i = !1, r) {
    if (!n1(t) || !kh(t, e, n, i)) throw Error('Chapter or roster unavailable');
    let a = {
      ...wg(t, e, n, i, 1, r),
      pc: 1,
      ally: null,
      rounds: [],
      powder: [],
      assigned: 0,
      shots: 0,
    };
    if (t.joined && e !== 'daily') {
      let s = (a.ally = wg(t, e, n, i, 2, r));
      ((s.hero.x += 44),
        (s.hero.y += 23),
        gi(s.hero, Xt(a)),
        (s.dashId = 1e7),
        (s.enemies = []),
        (s.quest = null),
        (s.zones = []),
        (s.boss = {}));
    }
    if (a.quest && a.quest.id >= 18)
      for (let [s, o] of a.zones.entries()) {
        let l = _e[n].roads,
          d = l[s % l.length],
          c = d[Math.min(d.length - 1, Math.floor(d.length * (0.24 + s * 0.19)))],
          h = { x: c.x + (s - 1) * 37, y: c.y + (s === 2 ? 112 : -38), r: 29 };
        (gi(h, Xt(a)), (o.x = h.x), (o.y = h.y));
      }
    return (Qf(a), a);
  }
  function r1(t) {
    try {
      if (
        !t ||
        t.pc !== 1 ||
        t.end ||
        t.claimed ||
        (!t.hp && !t.ally?.hp) ||
        !f3(t.hp > 0 ? t : { ...t, hp: 1 }) ||
        (t.mode === 'daily' && (t.day !== Cc() || t.ally)) ||
        !Number.isFinite(t.now) ||
        !Array.isArray(t.rounds) ||
        t.rounds.length > 96 ||
        !Array.isArray(t.powder) ||
        t.powder.length > 6 ||
        t.enemies.length > 355 ||
        t.rounds.some(
          (e) => !Array.isArray(e.skip) || !Number.isFinite(e.vx) || (e.caster === 2 && !t.ally),
        )
      )
        return !1;
      for (let e of [t, t.ally])
        if (
          e &&
          (!t1(e.weapon) ||
            (_t && !R3(e.duel)) ||
            ![0, 1, 2].includes(e.path) ||
            !e.kit ||
            !e.spec ||
            !on[e.kit.hero] ||
            ![e.hp, e.hero.x, e.hero.y, e.power, e.reload, e.aid].every(Number.isFinite) ||
            e.hp < 0 ||
            !Array.isArray(e.flames) ||
            !Array.isArray(e.learned))
        )
          return !1;
      return !t.ally || (t.ally.number === 2 && t.ally.kit.hero !== t.kit.hero);
    } catch {
      return !1;
    }
  }
  function $g(t, e) {
    if (!t.draft.includes(e) || t.end) return !1;
    let n = !t.hp,
      i = t.ally;
    if (!g3(t, e)) return !1;
    if ((n && (t.hp = 0), i)) {
      let r = i.hp;
      ((i.rank[e] = Math.min(Di[e][3], (i.rank[e] ?? 0) + 1)),
        (i.learned = Lo(i)),
        (i.level = t.level),
        yo(i),
        (i.hp = r
          ? e === 'bread'
            ? i.spec.health
            : Math.min(i.spec.health, r + (e === 'heart' ? 45 : _t ? 0 : 5))
          : 0),
        i.kit.gear.includes(3) && (i.power = Math.min(100, i.power + 24)),
        (i.grace = Math.max(0.85, i.grace)));
    }
    return !0;
  }
  function Hg(t, e) {
    let n = [];
    if (!p3(t, e)) return n;
    let i = e.end === 'won',
      r = e.quest?.id;
    e.ally &&
      ((t.rescues += e.ally.revives + e.revives), i && (t.coWins++, r !== void 0 && n.push('ALLIES')));
    for (let a of [e, e.ally])
      a &&
        (a.learned.some(Boolean) && n.push('COMBO'),
        a.path && (n.push('STEEL'), t.uses[a.weapon * 2 + a.path - 1]++),
        (t.mastery[a.weapon] += a === e ? e.kills - (e.ally?.kills ?? 0) : a.kills));
    return (
      t.history.unshift(i ? 1 : 0),
      (t.history = t.history.slice(0, 16)),
      i && e.quest
        ? (n.push('LETTER'),
          e.quest.seal && n.push('SECRET'),
          e.elite && n.push('HEROIC'),
          r === 5 && n.push('BORDER'),
          r === 17 && n.push('LAST'),
          r === 23 && n.push('RETURN'))
        : i && e.mode === 'story' && n.push('DAWN'),
      [...new Set(n)]
    );
  }
  function Ig(t, e, n) {
    t.hp ||
      !e.hp ||
      (Vg(t, e) < ud && !e.dash && e.hit < 0.18
        ? ((t.aid += n),
          t.aid >= _a &&
            ((t.hp = Math.ceil(t.spec.health * 0.43)),
            (t.aid = 0),
            (t.grace = 2.75),
            (e.grace = Math.max(1, e.grace)),
            e.revives++,
            lt(e, 'flare', t.hero, 0.77, 0, 130),
            e.events.push('heart')))
        : (t.aid = Math.max(0, t.aid - n * 0.55)));
  }
  function My(t, e) {
    ((e.now = t.now),
      (e.quest = t.quest),
      (e.enemies = t.enemies),
      (e.drops = t.drops),
      (e.fx = t.fx),
      (e.events = t.events),
      (e.zones = t.zones),
      (e.step = t.step),
      (e.level = t.level));
  }
  function xy(t) {
    ((t.quest = null), (t.enemies = []), (t.drops = []), (t.fx = []), (t.events = []), (t.zones = []));
  }
  function vy(t, e) {
    let n = Vg(t, e);
    if (n < e1 * 0.84) return;
    let i = (t.hero.x - e.hero.x) / n,
      r = (t.hero.y - e.hero.y) / n;
    for (let [a, s, o] of [
      [t, e, 1],
      [e, t, -1],
    ]) {
      if (!a.hp) continue;
      let l = Math.max(0, (a.hero.vx * i + a.hero.vy * r) * o),
        d = Math.min(1, (n - e1 * 0.84) / 56) * l;
      ((a.hero.vx -= i * d * o), (a.hero.vy -= r * d * o));
      let c = Math.max(0, n - e1) * (s.hp ? 0.5 : 1);
      ((a.hero.x -= i * c * o), (a.hero.y -= r * c * o), gi(a.hero, Xt(t)));
    }
  }
  function Cg(t, e, n, i) {
    if (!e.hp) {
      ((e.hero.vx = e.hero.vy = 0), (e.dash = e.swing = e.hit = e.recoil = 0));
      return;
    }
    let r = e.dashId,
      a = e.shoutDelay;
    ((e.grace = Math.max(0, e.grace - i)),
      (e.hit = Math.max(0, e.hit - i)),
      e !== t && (e.chain -= i),
      (e.blitz = Math.max(0, e.blitz - i)),
      e.rank.heal && (e.heart -= i) <= 0 && ((e.heart = 5), ma(e, e.rank.heal * 2)),
      x3(e, i, e === t || !t.hp));
    let s = e.spec;
    if (
      ((e.spec = {
        ...s,
        speed: s.speed * (e.slowed ? 0.69 : 1),
        period: s.period * (e.haste ? 0.66 : 1) * (e.weapon === 0 ? 0.91 : 1),
        power: s.power * (e.kit.gear.includes(0) && e.hp >= s.health ? 1.12 : 1),
      }),
      _t)
    ) {
      ($3(t, e, n, i), (e.spec = s));
      return;
    }
    if (
      (Xc(e, i),
      n.look !== void 0 && !n.x && !n.y && (e.aim = n.look),
      Nc(e, n, i),
      e.dashId !== r && (e.path === 2 && e.weapon === 0 && (e.reload = 0), e.kit.gear.includes(2)))
    )
      for (let o of t.drops) o.kind === 'star' && (o.drawn = !0);
    (e.shoutDelay > a && Zc(e),
      n.look !== void 0 && !e.dash && (e.hero.face = Math.cos(n.look) < 0 ? -1 : 1),
      G2(e, i, e.weapon === 0 ? n.look : void 0),
      Oc(t, e, n, i),
      Jc(e, i),
      (e.spec = s));
  }
  function kg(t) {
    t.hp ||
      t.crown ||
      !t.kit.gear.includes(11) ||
      ((t.hp = Math.ceil(t.spec.health / 2)),
      (t.crown = !0),
      (t.grace = 3),
      t.events.push('seal'),
      lt(t, 'flare', t.hero, 0.68, 0, 188));
  }
  function Fg(t, e, n, i = Bn) {
    if (t.end || Ss(t) || !(i > 0) || i > 0.05) return;
    ((t.now += i), (t.chain -= i));
    let r = t.ally,
      a = r?.kills ?? 0,
      s = r?.chiefs ?? 0,
      o = t.kills;
    for (let d of t.fx) d.ttl -= i;
    if ((t.fx.length && (t.fx = t.fx.filter((d) => d.ttl > 0)), t.quest))
      if (e.x || e.y || e.dash) t.quest.path = [];
      else {
        let d = If(t);
        d && (!_t || !e.action) && (e = { ...e, ...d });
      }
    else {
      let d = t.hp;
      (e3(t, i, _t), d || (t.hp = 0));
    }
    if ((r && My(t, r), t.hp)) Nf(t);
    else if (r) {
      let d = t.hero;
      ((t.hero = r.hero), Nf(t), (t.hero = d));
    }
    if (
      (Cg(t, t, e, i),
      r && (Cg(t, r, n, i), vy(t, r), Ig(t, r, i), Ig(r, t, i)),
      t.quest?.team.length && wf(t.hp ? t : r, i, (d, c, h) => bn(t, d, 31, Math.atan2(h, c), 110)),
      _3(t, i),
      A3(t, i, _t ? U3 : void 0),
      q2(t, i, r ?? void 0),
      O2(t, i, r ?? void 0, _t ? k3 : void 0),
      r &&
        ((t.kills += r.kills - a),
        (t.chiefs += r.chiefs - s),
        (t.longest = Math.max(r.longest, t.longest)),
        (r.power = Math.min(100, r.power + Math.max(0, t.kills - o - (r.kills - a)) * 1.35)),
        (t.power = Math.min(100, t.power + (r.kills - a) * 1.35))),
      W2(t, i, r ?? void 0, _t ? Kc(t) : void 0),
      (t.enemies = t.enemies.filter((d) => d.hp > 0)),
      kg(t),
      r && kg(r),
      (!t.hp && !r?.hp) || (t.quest && t.quest.protect <= 0))
    )
      t.end = 'lost';
    else if (t.quest) {
      let d = t.hp,
        c = t.quest.done,
        h = t.quest.seal,
        u = t.quest.wave;
      (Df(t, i, r ?? void 0, _t),
        d || (t.hp = 0),
        r &&
          r.hp &&
          (!h && t.quest.seal && ((r.hp = Math.min(r.spec.health, r.hp + 28)), (r.power = 100)),
          (t.quest.done > c || t.quest.wave > u) &&
            ((r.hp = Math.min(r.spec.health, r.hp + (_t ? 4 : 9))),
            (r.power = Math.min(100, r.power + (_t ? 8 : 17))))));
    } else t.mode !== 'endless' && t.now >= cs && t.chiefs >= 2 && (t.end = 'won');
    if ((r && xy(r), t.end)) {
      t.draft = [];
      return;
    }
    (Ff(t), Qf(t));
    let l = Math.floor(t.kills / 10) - Math.floor(o / 10);
    if (l > 0) for (let d of [t, r]) d?.hp && d.kit.gear.includes(1) && ma(d, 6 * l);
    t.draft.length && jf(t);
  }
  var Ug,
    t1,
    hd,
    Ss,
    Bg,
    Vg,
    _a,
    ud,
    e1,
    Bn,
    Vo = G(() => {
      'use strict';
      ya();
      Xr();
      Zl();
      Br();
      Nl();
      bi();
      un();
      fa();
      Mo();
      Qi();
      Hr();
      ((Ug = () => ({
        ...Bf(),
        desktop: 1,
        weapon: 0,
        reserve: 1,
        second: 1,
        joined: !1,
        history: [],
        mastery: [0, 0, 0],
        uses: [0, 0, 0, 0, 0, 0],
        coWins: 0,
        rescues: 0,
      })),
        (t1 = (t) => Number.isInteger(t) && !!In[t]),
        (hd = (t, e) => !!on[e] && (e === 1 || fs(t, e))));
      Ss = (t) => !!(t.draft.length || va(t));
      Bg = (t) => m3(t);
      ((Vg = (t, e) => Math.sqrt(be(t.hero, e.hero))), (_a = 1.85), (ud = 91), (e1 = 476));
      Bn = 1 / 90;
    });
export { Bt, F, Gf, Hr, In, So, Te, Ur, Xf, Xt, Zl, Zn, _e, be, bi, ft, ge, mt, ps, qc, un, ut, ya, zf, zl, Bn, Vo, Xr, _a, ud, i1, Ug, Fg, Ss, $g, va, S3 };
export { jv, d3 };
