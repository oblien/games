// The sound engine reads WAV data URLs. Keep the original audio in editable files.
const localSoundEffects = await Promise.all(
  [
    './audio/wav-01.wav',
    './audio/wav-02.wav',
    './audio/wav-03.wav',
    './audio/wav-04.wav',
    './audio/wav-05.wav',
    './audio/wav-06.wav',
    './audio/wav-07.wav',
    './audio/wav-08.wav',
    './audio/wav-09.wav',
    './audio/wav-10.wav',
    './audio/wav-11.wav',
    './audio/wav-12.wav',
    './audio/wav-13.wav',
    './audio/wav-14.wav',
    './audio/wav-15.wav',
    './audio/wav-16.wav',
    './audio/wav-17.wav',
    './audio/wav-18.wav',
    './audio/wav-19.wav',
    './audio/wav-20.wav',
    './audio/wav-21.wav',
  ].map(async (path) => {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Could not load ' + path);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }),
);
(() => {
  var mt = window.highlands,
    Pi = (typeof __DIORAMA__ < 'u' && __DIORAMA__ ? 'pc1876.3d.' : 'pc1876.') + 'junak.full.',
    Td = mt?.boot(),
    Ia = Td?.mirror ?? Object.create(null);
  try {
    if (!mt)
      for (let e = 0; e < localStorage.length; e++) {
        let t = localStorage.key(e);
        t?.startsWith(Pi) && (Ia[t.slice(Pi.length)] = localStorage.getItem(t));
      }
  } catch {}
  Ia['1876.language'] ||
    (Ia['1876.language'] = JSON.stringify(
      /^(cnr|sr|bs|hr)(-|$)/.test(navigator.language) ? 'cnr' : 'en',
    ));
  window.game1876 = { mirror: Ia, namespace: Pi };
  window.Native1876 = {
    postMessage(e) {
      let { key: t, value: a, type: i } = JSON.parse(e);
      i === 'save'
        ? mt
          ? mt.put(t, a)
          : localStorage.setItem(Pi + t, a)
        : i === 'exit'
          ? mt?.setWindow('quit')
          : i === 'reload' && (mt ? mt.setWindow('reload') : location.reload());
    },
  };
  document.documentElement.classList.add('pc', 'junak', 'edition');
  mt?.notice((e) => window.dispatchEvent(new CustomEvent('pc-alert', { detail: e })));
  var Ct = Td ?? { connected: !1, cloud: !1, workshop: !1, store: !1, mirror: Ia };
  var N = Math.PI * 2,
    k = (e, t = 0, a = 1) => Math.min(a, Math.max(t, e)),
    S = (e, t, a) => e + (t - e) * a,
    pe = (e) => ((e = k(e)), e * e * (3 - 2 * e)),
    O = (e, t) => ((e % t) + t) % t;
  function C(e) {
    let t = () => {
      e = (e + 1831565813) | 0;
      let a = Math.imul(e ^ (e >>> 15), e | 1);
      return ((a ^= a + Math.imul(a ^ (a >>> 7), a | 61)), ((a ^ (a >>> 14)) >>> 0) / 4294967296);
    };
    return ((t.state = () => e), t);
  }
  var le = (e, t) => ({ x: e, y: t }),
    q = (...e) => Array.from({ length: e.length / 2 }, (t, a) => le(e[a * 2], e[a * 2 + 1]));
  function z(e, t, ...a) {
    return q(...a).map((i) => ({ ...i, kind: e, r: t }));
  }
  var Q = [
    {
      place: 'Grahovo',
      title: 'Pisma za štab',
      mission: 'letters',
      story: 'Glasniku su se u klancu rasula tri pisma. Pronađi ih i odnesi u kulu iznad sela.',
      hint: 'Priđi svakom pismu, pa se vrati do kule sa crvenim barjakom.',
      start: le(-570, 310),
      stops: q(-458, 48, 143, -361, 656, 108),
      exit: le(-52, 427),
      seal: le(-697, -376),
      par: 24,
      tone: 1,
      night: 0.02,
      gifts: [],
      roads: [
        q(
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
        q(-755, -564, -697, -376, -458, 48),
        q(-215, -144, -95, 70, -52, 427),
        q(656, 108, 985, -92),
      ],
      rocks: [
        ...z('hut', 39, -690, 184, -596, 16, -251, -253, 288, 176, 790, -190),
        ...z('tower', 43, -102, 536),
        ...z(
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
        ...z('ruin', 28, -35, -371, 432, 390, -267, 458),
        ...z('rock', 41, -817, -113, 161, 7, 248, -119, -476, -274, 318, 520, 775, 269),
      ],
    },
    {
      place: 'Crni kuk',
      title: 'Vatre na grebenu',
      mission: 'fires',
      story: 'Izmaglica je prekrila prevoj. Zapali vatru na tri uzvišenja da četa nađe put.',
      hint: 'Ostani u zlatnom krugu dok se ne zatvori. Ako izađeš, plamen će polako utihnuti.',
      start: le(3, 395),
      stops: q(-594, 22, 2, -426, 610, 86),
      exit: le(3, 395),
      seal: le(666, -421),
      par: 38,
      tone: 2,
      night: 0.81,
      gifts: ['trail'],
      roads: [
        q(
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
        q(3, 395, 99, -120, 2, -426),
        q(357, -301, 666, -421, 881, -587),
      ],
      rocks: [
        ...z(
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
        ...z('ruin', 24, -380, 70, 13, -117, 400, 440, -136, -383),
        ...z(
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
        ...z('hut', 32, -139, 478, 835, 406),
      ],
    },
    {
      place: 'Bišina',
      title: 'Posljednji karavan',
      mission: 'caravan',
      story:
        'Karavan sa zalihama kreće preko Bišine. Otprati ga do kamenog mosta prije nego što izgubi sav teret.',
      hint: 'Drži se karavana. Čeka te ako odmakneš. Odbij tri zasjede i prati ga preko mosta.',
      start: le(-693, 251),
      stops: q(-727, 332, -444, 222, -315, -18, -69, -199, 147, -81, 324, -142, 487, -342, 733, -369),
      exit: le(733, -369),
      seal: le(157, 198),
      par: 54,
      tone: 0,
      night: 0.09,
      gifts: ['reach'],
      roads: [
        q(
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
        q(-315, -18, -584, -224, -791, -465),
        q(147, -81, 157, 198, 410, 419),
      ],
      rocks: [
        ...z(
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
        ...z(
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
        ...z('ruin', 32, 58, -8, -502, 95, 553, 288, -369, -470),
        ...z('hut', 36, 833, -489, 795, -200, -725, 491),
      ],
    },
    {
      place: 'Klanac',
      title: 'Nestali izviđači',
      mission: 'scouts',
      story: 'Tri izviđača ostala su iza čete. Skloni ih iz logora i izvedi ih kroz klanac.',
      hint: 'Priđi izviđaču i savladaj njegovu stražu. Oslobođeni borci pomažu ti na putu do prolaza.',
      start: le(-662, 321),
      stops: q(-537, -203, 39, 258, 488, -351),
      exit: le(776, 292),
      seal: le(-86, -433),
      par: 43,
      tone: 1,
      night: 0.33,
      gifts: ['hawk'],
      roads: [
        q(-659, 644, -662, 321, -537, -203, -86, -433, 488, -351, 698, -118, 776, 292, 954, 416),
        q(-662, 321, -271, 100, 39, 258, 342, 187, 776, 292),
        q(-537, -203, -255, -16, 39, 258, 202, -53, 488, -351),
      ],
      rocks: [
        ...z('camp', 40, -625, -271, -50, 204, 389, -418),
        ...z('tower', 44, 820, 182),
        ...z(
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
        ...z(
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
        ...z('ruin', 29, -128, 48, 142, 76, 233, -460),
      ],
    },
    {
      place: 'Vrbica',
      title: 'Noćna straža',
      mission: 'defend',
      story: 'Tabor je opkoljen. Sačuvaj barjak dok se četa okuplja na Vrbici.',
      hint: 'Odbij četiri čete. Plava traka pokazuje koliko barjak može izdržati. Poklič obnavlja dio njegove snage.',
      start: le(-45, 100),
      stops: q(-586, -249, 518, -243, 422, 375, -504, 329),
      exit: le(0, 0),
      seal: le(299, -242),
      par: 73,
      tone: 2,
      night: 0.91,
      gifts: ['circle', 'cheer'],
      roads: [
        q(-965, -422, -586, -249, 0, 0, 422, 375, 901, 592),
        q(-839, 600, -504, 329, 0, 0, 518, -243, 852, -616),
        q(-344, 1, -240, -274, 95, -351, 368, 42, 140, 285, -190, 275, -344, 1),
      ],
      rocks: [
        ...z('camp', 42, -169, -42, 153, 10, -108, 227, 267, -362, -414, -401, 643, -110),
        ...z('fire', 20, -72, -152, 424, 66, -337, 384),
        ...z('ruin', 26, 294, 88, -301, -72, 104, -214, -34, 268),
        ...z('rock', 42, 643, 249, -686, -82, -573, 180, 142, 483),
        ...z('pine', 21, -489, 59, -384, -460, -745, 266, 573, -417, 381, 491, 707, 16, -67, -413),
      ],
    },
    {
      place: 'Vučji do',
      title: 'Barjak na visoravni',
      mission: 'summit',
      story:
        'Sviće na Vučjem dolu. Savladaj zapovjednike u oba tabora, zatim pašu u sredini. Podigni barjak na vrhu.',
      hint: 'Izaberi lijevi ili desni tabor. Izmakni se naletu zapovjednika. Kad paša padne, vrati se u zlatni krug na vrhu.',
      start: le(-55, 475),
      stops: q(-605, 6, 590, -38, 0, -389),
      exit: le(0, -389),
      seal: le(-652, -460),
      par: 68,
      tone: 3,
      night: 0.24,
      gifts: ['thunder', 'reach'],
      roads: [
        q(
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
        q(-605, 6, -96, 75, 590, -38),
        q(0, -389, -96, 75, -55, 475),
        q(-436, -260, -652, -460, -879, -627),
      ],
      rocks: [
        ...z('camp', 39, -717, -77, 698, -125, 127, -471, -114, -505),
        ...z('tower', 42, 774, 350, -762, 302),
        ...z('rock', 44, -265, -31, 311, -85, 105, 244, -490, 425, 630, 268, 449, -461, -867, -292),
        ...z('pine', 23, 27, -151, 226, -247, 384, 127, -388, -405, -198, 308, -589, 246, 469, 454),
        ...z('ruin', 25, 15, 305, -400, 88, 162, 163, -315, -242),
      ],
    },
  ];
  var Ad = (e) => Math.floor(e + 1e-7);
  function Xe(e) {
    let t = Ad(e);
    return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  }
  var Ea = (e, t) => Ad(e) <= t;
  var Je = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  function Rd(e) {
    let t = Q[e];
    return {
      id: e,
      mask: 0,
      awake: 0,
      done: 0,
      fills: t.stops.map(() => 0),
      seal: !1,
      protect: 100,
      escort: { ...t.stops[0] },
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
  var Ud = () => ({ stars: Q.map(() => 0), times: Q.map(() => 0), scores: Q.map(() => 0) }),
    $t = (e) => {
      let t = e.stars.indexOf(0);
      return t < 0 ? Q.length - 1 : t;
    };
  var Bd = { campaign: 'Pohod', story: 'Do zore', endless: 'Bez kraja', daily: 'Izazov dana' },
    Jr = [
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
    ],
    Ae = {
      hawk: ['Sivi soko', 'Soko se obrušava na protivnike.', 'Češće polijeće i pogađa jače.', 5],
      circle: [
        'Zlatno kolo',
        'Oko tebe kruže dvije zlatne zvijezde.',
        'Dodaje zvijezdu i pojačava kolo.',
        5,
      ],
      thunder: ['Grom s Lovćena', 'Munja preskače na tri protivnika.', 'Još dva skoka i jači udar.', 5],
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
      heal: ['Planinski čaj', 'Oporavi 2 zdravlja svakih 5 s.', 'Oporavi još 2 zdravlja svakih 5 s.', 4],
      cheer: ['Odjek', 'Brži poklič. Vraća još 8 zdravlja.', 'Poklič se brže puni i bolje liječi.', 3],
      bread: ['Okrepljenje', 'Odmah vrati sve zdravlje.', 'Odmah vrati sve zdravlje.', 999],
    };
  function te(e, t) {
    return e[t] ?? 0;
  }
  function Qr(e, t) {
    let a = Object.keys(Ae).filter((d) => te(e, d) < Ae[d][3] && d !== 'bread'),
      i = (d) => {
        let s = d[Math.floor(t() * d.length)];
        return (a.splice(a.indexOf(s), 1), s);
      },
      r = [],
      n = a.filter((d) => d === 'hawk' || d === 'circle' || d === 'thunder' || d === 'trail');
    if ((n.length && r.push(i(n)), a.length)) {
      let d = a.filter((s) => e[s] && !r.includes(s));
      r.push(i(d.length && t() > 0.28 ? d : a));
    }
    for (; r.length < 3 && a.length;) r.push(i(a));
    return (r.length < 3 && r.push('bread'), r);
  }
  function vt(e, t) {
    return {
      health: 100 + (t === 2 ? 40 : 0) + te(e, 'heart') * 25,
      speed: (183 + 16 * te(e, 'wind')) * (t === 1 ? 1.15 : 1),
      cooldown: Math.max(0.95, 2.6 - (t === 1 ? 0.49 : 0) - te(e, 'wind') * 0.27),
      power: 1 + (t === 0 ? 0.2 : 0) + te(e, 'force') * 0.22,
      radius: 106 + te(e, 'reach') * 16,
      angle: 1.27 + te(e, 'reach') * 0.32,
      period: 0.63 * 0.865 ** te(e, 'tempo'),
      pickup: 97 + te(e, 'pull') * 57,
    };
  }
  var Xt = 180;
  var bi = (e) => Math.floor(5 + e * 4 + e ** 1.66 * 1.2);
  function Di(e = new Date()) {
    let t = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Podgorica',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(e),
      a = (i) => t.find((r) => r.type === i).value;
    return Number(a('year') + a('month') + a('day'));
  }
  var W = { x: 935, y: 640 },
    Jd = [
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
    ],
    Pt = {
      line: { hp: 21, power: 8, speed: 49, r: 12, h: 52 },
      runner: { hp: 16, power: 11, speed: 91, r: 10, h: 47 },
      guard: { hp: 55, power: 13, speed: 39, r: 15, h: 61 },
      chief: { hp: 360, power: 19, speed: 50, r: 23, h: 85 },
    },
    A = (e, t) => (e.x - t.x) ** 2 + (e.y - t.y) ** 2;
  function S0(e, t) {
    let a = e.r + t.r,
      i = e.x - t.x,
      r = e.y - t.y;
    if (Math.abs(i) >= a || Math.abs(r) >= a) return;
    let n = i * i + r * r;
    if (n >= a * a) return;
    if (!n) {
      e.x += a;
      return;
    }
    let d = a / Math.sqrt(n) - 1;
    ((e.x += i * d), (e.y += r * d));
  }
  function ae(e) {
    return e.quest ? Q[e.quest.id].rocks : Jd;
  }
  function je(e, t = Jd) {
    for (let a of t) S0(e, a);
    ((e.x = k(e.x, -W.x + e.r, W.x - e.r)), (e.y = k(e.y, -W.y + e.r, W.y - e.r)));
  }
  function ye(e) {
    return ((e.seed = (Math.imul(e.seed, 1664525) + 1013904223) >>> 0), e.seed / 4294967296);
  }
  function tt(e, t, a) {
    let i = Pt[t],
      r = e.step - 1,
      n = () => ye(e),
      d = 0,
      s = 0;
    if (a) ((d = a.x), (s = a.y));
    else {
      for (let c = 0; c < 14; c++) {
        let h = n() * N,
          L = (t === 'chief' ? 380 : 370) + n() * 220;
        if (
          ((d = e.hero.x + Math.cos(h) * L),
          (s = e.hero.y + Math.sin(h) * L),
          Math.abs(d) < W.x && Math.abs(s) < W.y)
        )
          break;
      }
      ((d = k(d, -W.x + 28, W.x - 28)),
        (s = k(s, -W.y + 28, W.y - 28)),
        A(e.hero, { x: d, y: s }) < 290 * 290 &&
          ((d = e.hero.x + (e.hero.x < 0 ? 355 : -355)), (s = e.hero.y)));
    }
    let o = Math.round(i.hp * (1 + r * (t === 'chief' ? 0.32 : 0.29))),
      l = {
        x: d,
        y: s,
        type: t,
        band: -1,
        goal: !1,
        id: ++e.serial,
        hp: o,
        max: o,
        r: i.r,
        power: i.power + Math.floor(r * 0.95),
        speed: (i.speed + Math.min(72, r * 5)) * (0.9 + n() * 0.22),
        vx: 0,
        vy: 0,
        face: d > e.hero.x ? -1 : 1,
        travel: n() * 44,
        cooldown: 0.48 + n(),
        wind: 0,
        charge: 0,
        angle: 0,
        hit: 0,
        stun: 0,
        orbit: 0,
        burn: 0,
        dash: -1,
      };
    return (je(l, ae(e)), e.enemies.push(l), l);
  }
  function Mi(e = 'story', t = 1876, a = 0, i = 0) {
    e === 'daily' && (a = 0);
    let r = { x: 0, y: 0, r: 14, vx: 0, vy: 0, face: 1, travel: 0 },
      n = vt({}, a),
      d = {
        mode: e,
        quest: e === 'campaign' ? Rd(i) : null,
        day: e === 'daily' ? t : 0,
        vow: a,
        seed: t,
        hero: r,
        now: 0,
        hp: n.health,
        aim: 0,
        rank: {},
        spec: n,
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
    if (d.quest) {
      let o = Q[i];
      Object.assign(r, o.start);
      for (let l of o.gifts) d.rank[l] = 1;
      return (
        (d.spec = vt(d.rank, a)),
        (d.step = o.intensity ?? 1 + Math.floor(i / 2)),
        (d.hp = d.spec.health),
        (d.slide = o.mission === 'caravan' ? 8 : o.mission === 'scouts' ? 12 : 1e8),
        (d.power = i === 0 ? 0 : 35),
        d
      );
    }
    let s = C(t);
    for (let o = 0; o < 18; o++) {
      let l = o * 2.399 + s() * 0.22,
        c = 111 + (o % 6) * 30 + s() * 21;
      tt(d, o === 9 || o === 16 ? 'runner' : 'line', { x: Math.cos(l) * c, y: Math.sin(l) * c });
    }
    return d;
  }
  function y(e, t, a, i, r = 0, n = 1, d, s) {
    e.fx.length < 225 &&
      e.fx.push({
        x: a.x,
        y: a.y,
        kind: t,
        ttl: i,
        span: i,
        angle: r,
        size: n,
        to: d ? { x: d.x, y: d.y } : void 0,
        type: s,
      });
  }
  var Sa = (e) =>
    e.kills * 10 +
    e.chiefs * 240 +
    e.longest * 3 +
    (e.quest
      ? Math.max(0, Math.floor((Q[e.quest.id].par * 1.3 - e.now) * 8)) + (e.quest.seal ? 250 : 0)
      : Math.floor(e.now) * 2) +
    (e.end === 'won' ? 500 : 0);
  function Hi(e) {
    let t = e.rank.circle ?? 0;
    return Array.from({ length: t ? t + 1 : 0 }, (a, i) => {
      let r = e.now * (2.71 + t * 0.25) + (i * N) / (t + 1),
        n = 85 + 7 * t;
      return { x: e.hero.x + Math.cos(r) * n, y: e.hero.y + Math.sin(r) * n };
    });
  }
  var Za = (e, t) => Math.sqrt(A(e, t)),
    Va = (e, t) => !!(e.mask & (1 << t));
  function ki(e) {
    let t = Q[e.id];
    return t.mission === 'caravan' ? e.escort : t.mission === 'defend' ? t.exit : null;
  }
  function Qe(e, t, a = 2) {
    let i = e.quest;
    ((i.flash = t), (i.until = e.now + a));
  }
  function ce(e, t, a, i, r = !1, n = !1, d = 0, s = 101) {
    for (let o = 0; o < a; o++) {
      let l = !!d && o === 0,
        c = o * 2.4 + i * 0.44,
        h = l ? 0 : s * (0.65 + ye(e) * 0.76),
        L = l
          ? 'chief'
          : (o + 2) % 5 === 0
            ? 'runner'
            : o % 5 === 1 && e.quest.id > 0
              ? 'guard'
              : 'line',
        m = tt(e, L, { x: t.x + Math.cos(c) * h, y: t.y + Math.sin(c) * h });
      ((m.band = i),
        (m.goal = n && o % 4 !== 2),
        r && (m.sentry = { ...t }),
        l && ((m.max = m.hp = d), (m.cooldown = 1.15)));
    }
  }
  function Qd(e, t) {
    let a = e.quest,
      i = Q[a.id],
      r = i.stops[t];
    a.awake |= 1 << t;
    for (let s of e.enemies) s.band === t && (s.sentry = void 0);
    let n = r.x > 0 ? -1 : 1,
      d = r.y > 0 ? -1 : 1;
    switch (i.mission) {
      case 'letters':
        ce(e, { x: r.x + n * 235, y: r.y + d * 151 }, 6, t);
        break;
      case 'fires':
        (ce(e, { x: r.x + n * 244, y: r.y + d * 104 }, 9, t),
          ce(e, { x: r.x - n * 139, y: r.y + d * 186 }, 5, t));
        break;
      case 'scouts':
        ce(e, { x: r.x + n * 185, y: r.y + d * 139 }, 4 + t, t);
        break;
      case 'summit':
        t === 2
          ? (ce(e, r, 11, 2, !1, !1, 1e3),
            (a.phase = 1),
            e.events.push('boss'),
            Qe(e, 'Paša je na visoravni!'))
          : (ce(e, r, 9, t, !1, !1, 410), e.events.push('boss'), Qe(e, 'Zapovjednik tabora'));
        break;
    }
  }
  function gd(e, t = 0, a = 187601 + e * 39) {
    let i = Q[e],
      r = Mi('campaign', a, t, e);
    switch (i.mission) {
      case 'letters':
        (i.stops.forEach((n, d) => ce(r, n, 5 + d * 2, d, !0)), ce(r, i.exit, 8, 3, !0));
        break;
      case 'fires':
        i.stops.forEach((n, d) => ce(r, n, 5 + d, d, !0));
        break;
      case 'scouts':
        i.stops.forEach((n, d) => ce(r, n, 7 + d, d, !0));
        break;
      case 'summit':
        ce(r, { x: -23, y: 238 }, 10, 4);
        break;
      case 'caravan':
        ce(r, { x: -448, y: 180 }, 5, 0, !1, !0);
        break;
      case 'defend':
        break;
    }
    return r;
  }
  function at(e) {
    let t = e.quest,
      a = Q[t.id],
      i = [],
      r = (n, d, s, o = !1, l = 0) => i.push({ x: n.x, y: n.y, index: d, kind: s, lit: o, progress: l });
    if (a.mission === 'defend') r(a.exit, 0, 'flag', !1, t.protect / 100);
    else if (a.mission === 'caravan')
      (r(t.escort, 0, 'cart', !1, t.protect / 100),
        Za(t.escort, a.exit) > 124 && r(a.exit, 3, 'home', !0));
    else {
      for (let [n, d] of a.stops.entries()) {
        if (
          (a.mission === 'summit' && n === 2 && t.done < 2) ||
          ((a.mission === 'letters' || a.mission === 'scouts') && Va(t, n))
        )
          continue;
        let s =
          a.mission === 'letters'
            ? 'letter'
            : a.mission === 'fires'
              ? 'fire'
              : a.mission === 'scouts'
                ? 'scout'
                : 'chief';
        if (s === 'chief' && Va(t, n)) continue;
        let o = s === 'chief' ? e.enemies.find((l) => l.band === n && l.type === 'chief') : void 0;
        r(o ?? d, n, s, Va(t, n), t.fills[n]);
      }
      t.done === a.stops.length &&
        a.mission !== 'fires' &&
        r(a.exit, 3, 'home', !1, t.phase === 3 ? t.fills[2] : 0);
    }
    return (t.seal || r(a.seal, 4, 'seal'), i);
  }
  function yt(e) {
    let t = e.quest,
      a = at(e).filter((r) => !r.lit && r.kind !== 'seal'),
      i = a.find((r) => r.index === t.selected);
    return i || a.sort((r, n) => A(r, e.hero) - A(n, e.hero))[0];
  }
  function Id(e) {
    let t = e.quest;
    switch (Q[t.id].mission) {
      case 'letters':
        return t.done === 3 ? 'Odnesi pisma u kulu' : 'Pokupi pisma · ' + t.done + '/3';
      case 'fires':
        return 'Zapali vatre · ' + t.done + '/3';
      case 'caravan':
        return (
          (Za(e.hero, t.escort) > 192 ? 'Vrati se do karavana' : 'Prati karavan') +
          ' · ' +
          Math.ceil(t.protect) +
          '%'
        );
      case 'scouts':
        return t.done === 3
          ? 'Izvedi četu iz klanca'
          : t.awake !== t.mask
            ? 'Savladaj stražu · ' + t.done + '/3'
            : 'Oslobodi izviđače · ' + t.done + '/3';
      case 'defend':
        return 'Sačuvaj barjak · ' + Math.ceil(t.protect) + '%';
      case 'summit':
        return t.done === 3
          ? 'Podigni barjak'
          : t.done === 2
            ? 'Savladaj pašu'
            : 'Savladaj zapovjednike · ' + t.done + '/2';
    }
  }
  function Ed(e, t) {
    let a = e.quest;
    if (!a || a.invulnerable > 0) return;
    let i = ki(a);
    i &&
      ((a.protect = Math.max(0, a.protect - (t.type === 'chief' ? 12 : t.type === 'guard' ? 7 : 4))),
      (a.invulnerable = 0.48),
      y(e, 'hit', i, 0.43, t.angle, 1.5),
      e.events.push('hit'),
      a.protect <= 0 && (e.end = 'lost'));
  }
  function ji(e, t, a, i) {
    let r = e.quest;
    ((r.mask |= 1 << t),
      r.done++,
      (r.fills[t] = 1),
      (r.selected = -1),
      (r.path = []),
      e.events.push('goal'),
      Qe(e, i, 1.6),
      y(e, 'flare', a, 0.7, 0, 118),
      (e.hp = Math.min(e.spec.health, e.hp + (e.limitedSupplies ? 4 : 9) + (e.vow === 2 ? 12 : 0))),
      (e.power = Math.min(100, e.power + (e.limitedSupplies ? 8 : 17))));
  }
  function da(e, t, a) {
    let i = e.hp > 0 ? Za(e.hero, t) : 1 / 0;
    return a && a.hp > 0 ? Math.min(i, Za(a.hero, t)) : i;
  }
  function V0(e, t, a, i, r) {
    let n = a.escort,
      d = da(e, n, r) < 192,
      s = t.stops[a.leg + 1],
      o = e.enemies.filter((l) => l.goal && A(l, n) < 90 ** 2);
    if (s && d && !o.length) {
      let l = Za(n, s),
        c = Math.min(i * 48, l);
      if (
        ((n.x += ((s.x - n.x) * c) / (l || 1)),
        (n.y += ((s.y - n.y) * c) / (l || 1)),
        (a.distance += c),
        l <= c + 0.001 && (a.leg++, a.leg === 1 || a.leg === 3 || a.leg === 5))
      ) {
        a.wave++;
        let h = t.stops[a.leg + 1];
        (ce(e, h, 9 + a.wave * 2, a.wave, !1, !0),
          ce(e, { x: n.x - 179, y: n.y + (a.wave % 2 ? 200 : -200) }, 4 + a.wave, a.wave, !1, !0),
          e.events.push('wave'),
          Qe(e, 'Zasjeda · ' + a.wave + '/3'));
      }
    } else !s && d && !e.enemies.some((l) => l.goal) && (e.end = 'won');
    (o.length && a.until < e.now && Qe(e, 'Raščisti put karavanu!', 1.2),
      !s && e.enemies.some((l) => l.goal) && a.until < e.now && Qe(e, 'Odbij posljednju zasjedu', 1.5));
  }
  function Z0(e, t, a, i) {
    if (e.enemies.length) return;
    if (a.wave === 4) {
      e.end = 'won';
      return;
    }
    if ((a.cooldown -= i) > 0) return;
    a.cooldown = 1.75;
    let r = t.stops[a.wave],
      n = a.wave++,
      d = a.wave === 4;
    (ce(e, r, 11 + n * 4, n, !1, !0, d ? 360 : 0, 114),
      n > 0 && ce(e, t.stops[(n + 2) % 4], 4 + n, n, !1, !0),
      n > 0 &&
        ((a.protect = Math.min(100, a.protect + 8)),
        (e.hp = Math.min(e.spec.health, e.hp + (e.vow === 2 ? 12 : 4)))),
      Qe(e, ['Sa sjeverozapada!', 'Četa zdesna!', 'Dolaze s juga!', 'Posljednji nalet!'][n]),
      e.events.push(d ? 'boss' : 'wave'));
  }
  function C0(e, t, a) {
    let i = Q[t.id];
    t.done === 2 && !(t.awake & 4) && da(e, i.exit, a) < 390 && Qd(e, 2);
    let r = e.enemies.find((n) => n.type === 'chief' && n.band === 2);
    if (r && t.phase === 1 && r.hp < r.max * 0.54) {
      ((t.phase = 2), Qe(e, 'Pojačanje s oba krila!'), e.events.push('boss'));
      for (let n of [-1, 1]) ce(e, { x: r.x + n * 200, y: r.y + 135 }, 9, 5);
      e.slide = 1;
    }
    for (let n = 0; n < 3; n++)
      t.awake & (1 << n) &&
        !Va(t, n) &&
        !e.enemies.some((d) => d.band === n && d.type === 'chief') &&
        (ji(e, n, i.stops[n], n === 2 ? 'Paša je pao · podigni barjak!' : 'Tabor je osvojen!'),
        n === 2 && ((t.phase = 3), (t.fills[2] = 0)));
  }
  function gr(e, t) {
    return e.enemies.some((a) => a.hp > 0 && a.stun <= 0 && A(t, a) < 103 ** 2);
  }
  function Ir(e, t, a, i = !1) {
    let r = e.quest,
      n = Q[r.id];
    if (
      ((r.invulnerable = Math.max(0, r.invulnerable - t)),
      !r.seal &&
        da(e, n.seal, a) < 63 &&
        ((r.seal = !0),
        Qe(e, 'Pronađen je pečat!'),
        y(e, 'flare', n.seal, 0.7, 0, 140),
        e.events.push('seal'),
        (e.hp = Math.min(e.spec.health, e.hp + 28)),
        (e.power = 100)),
      n.mission === 'caravan')
    ) {
      V0(e, n, r, t, a);
      return;
    }
    if (n.mission === 'defend') {
      Z0(e, n, r, t);
      return;
    }
    if (r.done === 3) {
      if (n.mission === 'scouts' && e.enemies.some((d) => d.band === 3)) {
        da(e, n.exit, a) < 128 && e.now >= r.until && Qe(e, 'Oslobodi prolaz!', 1.3);
        return;
      }
      da(e, n.exit, a) < 85
        ? (n.mission !== 'summit' || (r.fills[2] += t / 2.7) >= 1) && (e.end = 'won')
        : n.mission === 'summit' && (r.fills[2] = Math.max(0, r.fills[2] - t * 0.25));
      return;
    }
    for (let [d, s] of n.stops.entries()) {
      if (Va(r, d) || (n.mission === 'summit' && d === 2)) continue;
      let o = da(e, s, a);
      (o < 315 && !(r.awake & (1 << d)) && Qd(e, d),
        !(i && (n.mission === 'letters' || n.mission === 'fires') && o < 99 && gr(e, s)) &&
          (n.mission === 'letters' && o < 59
            ? (ji(e, d, s, 'Pisma · ' + (r.done + 1) + '/3'), r.done === 3 && ce(e, n.exit, 8, 3))
            : n.mission === 'fires'
              ? ((r.fills[d] = k(r.fills[d] + t * (o < 99 ? 1 / 4.3 : -0.105))),
                r.fills[d] === 1 && ji(e, d, s, 'Vatra je upaljena!'))
              : n.mission === 'scouts' &&
                o < 93 &&
                !e.enemies.some((l) => l.band === d) &&
                (ji(e, d, s, 'Izviđač je slobodan!'),
                r.team.push({ ...s, face: 1, travel: 0, swing: 0, wait: 0.2 }),
                r.done === 3 &&
                  (ce(e, n.exit, 18, 3, !0), Qe(e, 'Sa izviđačima oslobodi prolaz!', 2.2)))));
    }
    (n.mission === 'summit' && C0(e, r, a), r.done === 3 && n.mission === 'fires' && (e.end = 'won'));
  }
  function Er(e, t, a) {
    let i = e.quest;
    for (let [r, n] of i.team.entries()) {
      ((n.wait -= t), (n.swing = Math.max(0, n.swing - t)));
      let d = e.enemies
        .filter((m) => m.hp > 0 && A(m, n) < 96 ** 2)
        .sort((m, u) => A(m, n) - A(u, n))[0];
      if (d && n.wait <= 0) {
        let m = d.x - n.x,
          u = d.y - n.y;
        ((n.face = Math.sign(m) || 1), (n.swing = 0.32), (n.wait = 0.85), a(d, m, u));
      }
      let s = (r * N) / 3 + 0.35,
        o = e.hero.x + Math.cos(s) * 59,
        l = e.hero.y + Math.sin(s) * 59,
        c = Math.hypot(o - n.x, l - n.y) || 1,
        h = Math.min(1, t * Math.min(5, (172 + c * 0.55) / c));
      (!n.swing && Math.abs(o - n.x) > 7 && (n.face = Math.sign(o - n.x)),
        (n.travel += h * c),
        (n.x += (o - n.x) * h),
        (n.y += (l - n.y) * h));
      let L = { x: n.x, y: n.y, r: 11 };
      (je(L, ae(e)), (n.x = L.x), (n.y = L.y));
    }
  }
  function Ti(e, t, a) {
    let i = t.x - e.x,
      r = t.y - e.y,
      n = i * i + r * r || 1;
    for (let d of a) {
      let s = k(((d.x - e.x) * i + (d.y - e.y) * r) / n),
        o = e.x + i * s - d.x,
        l = e.y + r * s - d.y;
      if (o * o + l * l < (d.r + 13.999) ** 2) return !1;
    }
    return !0;
  }
  function v0(e, t, a) {
    let i = { x: t.x, y: t.y, r: 17 };
    je(i, a);
    let r = { x: i.x, y: i.y };
    if (Ti(e, r, a)) return [r];
    let n = [e, r];
    for (let L of a) {
      let m = (L.r + 19) * 1.09;
      for (let u = 0; u < 8; u++) {
        let f = (u * Math.PI) / 4,
          $ = { x: L.x + Math.cos(f) * m, y: L.y + Math.sin(f) * m };
        Math.abs($.x) < W.x - 18 && Math.abs($.y) < W.y - 18 && Ti($, $, a) && n.push($);
      }
    }
    let d = n.length,
      s = Array(d).fill(1 / 0),
      o = s.slice(),
      l = new Int16Array(d),
      c = new Uint8Array(d);
    for (s[0] = o[0] = 0; ;) {
      let L = -1,
        m = 1 / 0;
      for (let u = 0; u < d; u++) !c[u] && o[u] < m && ((L = u), (m = o[u]));
      if (L === -1) return [];
      if (L === 1) break;
      c[L] = 1;
      for (let u = 1; u < d; u++) {
        if (c[u]) continue;
        let f = s[L] + Math.sqrt(A(n[u], n[L]));
        f >= s[u] || !Ti(n[L], n[u], a) || ((s[u] = f), (o[u] = f + Math.sqrt(A(n[u], r))), (l[u] = L));
      }
    }
    let h = [];
    for (let L = 1; L !== 0; L = l[L]) h.unshift(n[L]);
    return h;
  }
  function oa(e, t) {
    let a = e.quest;
    a && (a.path = v0(e.hero, t, ae(e)));
  }
  function Sr(e) {
    let t = e.quest;
    if (!t?.path.length) return null;
    for (; t.path.length > 1 && (A(t.path[0], e.hero) < 10 ** 2 || Ti(e.hero, t.path[1], ae(e)));)
      t.path.shift();
    let a = t.path[0],
      i = a.x - e.hero.x,
      r = a.y - e.hero.y,
      n = Math.hypot(i, r);
    if (n < 6) return ((t.path = []), null);
    let d = Math.max(t.path.length === 1 ? 24 : 9, n);
    return { x: i / d, y: r / d };
  }
  function sa(e, t, a) {
    e.grace > 0 ||
      e.dash > 0 ||
      e.hp <= 0 ||
      ((e.chain = 0),
      (e.hp = Math.max(0, e.hp - t)),
      (e.grace = 0.72),
      (e.hit = 0.37),
      e.events.push('hit'),
      (e.hero.vx += Math.cos(a) * 145),
      (e.hero.vy += Math.sin(a) * 145),
      y(e, 'hit', e.hero, 0.35, a, 1.8));
  }
  function bt(e, t) {
    ((e.hp = Math.min(e.hp + t, e.spec.health)), y(e, 'heal', e.hero, 0.71));
  }
  function X0(e, t, a) {
    (e.kills++,
      (e.combo = e.chain > 0 ? e.combo + 1 : 1),
      (e.chain = 1.95),
      (e.longest = Math.max(e.longest, e.combo)));
    let i = t.type === 'chief';
    (i && e.chiefs++,
      (e.power = Math.min(100, e.power + (i ? 36 : 4.8) * (1 + 0.26 * te(e.rank, 'cheer')))),
      y(e, 'fall', t, 0.53, a, 1, void 0, t.type));
    let r = (n, d, s = 0) => {
      e.drops.push({ x: t.x + s, y: t.y, kind: n, value: d, drawn: !1, life: 42 });
    };
    (r('star', i ? 18 : t.type === 'guard' ? 3 : 1),
      (i || e.kills % 44 === 0) && r('magnet', 0, -18),
      (i || e.kills % (e.limitedSupplies ? 32 : 21) === 0) &&
        r('fruit', e.limitedSupplies ? 14 : 23, 20));
  }
  function se(e, t, a, i, r) {
    if (t.hp <= 0) return;
    let n = t.brace !== void 0 && e.dash <= 0 && t.stun <= 0 && Math.cos(i - t.brace) < -0.45;
    ((t.hp -= Math.ceil(a * e.spec.power * (n ? 0.35 : 1))), (t.hit = 0.16));
    let d = t.type === 'chief' ? 0.17 : t.type === 'guard' ? 0.54 : 1;
    ((t.vx += Math.cos(i) * r * d), (t.vy += Math.sin(i) * r * d), t.hp <= 0 && X0(e, t, i));
  }
  function Ri(e, t, a) {
    let i = e.hero,
      r = e.spec.speed,
      n = Math.hypot(t.x, t.y),
      d = Math.max(1, n);
    if (
      (n > 0.1 && ((e.aim = Math.atan2(t.y, t.x)), Math.abs(t.x) > 0.12 && (i.face = Math.sign(t.x))),
      (e.nextDash = Math.max(0, e.nextDash - a)),
      t.dash &&
        e.nextDash <= 0 &&
        ((e.dash = 0.275),
        e.dashId++,
        (e.dashAngle = e.aim),
        (e.grace = 0.42),
        (e.nextDash = e.spec.cooldown),
        (e.trail = 0),
        e.events.push('dash')),
      (e.shoutDelay = Math.max(0, e.shoutDelay - a)),
      t.call && e.power >= 100 && !e.shoutDelay)
    ) {
      ((e.shoutDelay = 10 - te(e.rank, 'cheer')),
        (e.power = 0),
        (e.grace = 1.1),
        e.events.push('call'),
        y(e, 'call', i, 0.53, 0, 263),
        bt(e, 5 + 8 * te(e.rank, 'cheer')),
        e.quest && ki(e.quest) && (e.quest.protect = Math.min(100, e.quest.protect + 10)));
      for (let l of e.enemies)
        A(l, i) > 263 ** 2 ||
          ((l.stun = 1.05),
          (l.wind = l.charge = 0),
          se(e, l, 42 + 8 * te(e.rank, 'cheer'), Math.atan2(l.y - i.y, l.x - i.x), 420));
    }
    if (e.dash > 0) {
      let l = 440 + 395 * Math.sin(Math.PI * k(e.dash / 0.275));
      ((i.vx = Math.cos(e.dashAngle) * l),
        (i.vy = Math.sin(e.dashAngle) * l),
        (e.trail -= a) <= 0 &&
          ((e.trail = 0.041),
          y(e, 'dash', i, 0.24, e.dashAngle),
          e.rank.trail && e.flames.push({ x: i.x, y: i.y, life: 1.8 + 0.4 * e.rank.trail })),
        (e.dash = Math.max(0, e.dash - a)));
    } else {
      let l = 1 - Math.exp(-a * (n > 0.1 ? 16 : 20));
      ((i.vx += ((t.x / d) * r - i.vx) * l), (i.vy += ((t.y / d) * r - i.vy) * l));
    }
    let s = i.x,
      o = i.y;
    ((i.x += i.vx * a), (i.y += i.vy * a), je(i, ae(e)), (i.travel += Math.hypot(i.x - s, i.y - o)));
  }
  function Vr(e, t, a, i) {
    let r,
      n = a * a;
    for (let d of e.enemies) {
      if (d.hp <= 0 || i?.has(d)) continue;
      let s = A(d, t);
      s < n && ((n = s), (r = d));
    }
    return r;
  }
  function Vd(e, t, a) {
    let i = e.hero,
      { period: r, radius: n, angle: d } = e.spec;
    if (((e.swing = Math.max(0, e.swing - t)), (e.strike -= t) <= 0 && e.dash <= 0)) {
      let s = Vr(e, i, n);
      if (s || a !== void 0) {
        ((e.strike = r), (e.swing = Math.min(0.37, r)));
        let o = a ?? Math.atan2(s.y - i.y, s.x - i.x);
        ((e.direction = o),
          (i.face = Math.cos(o) < 0 ? -1 : 1),
          y(e, 'cut', i, 0.24, o, n),
          e.events.push('cut'));
        for (let l of e.enemies) {
          let c = A(l, i);
          if (c > (n + l.r * 0.25) ** 2) continue;
          let h = Math.atan2(l.y - i.y, l.x - i.x);
          (c < 37 ** 2 || Math.cos(h - o) > Math.cos(d)) && se(e, l, 26, h, 139);
        }
      } else e.strike = 0.04;
    }
    Cr(e, t);
  }
  function Cr(e, t, a = !0) {
    let i = e.hero,
      r = e.rank.hawk,
      n = e.rank.thunder;
    if (r && (e.bird -= t) <= 0 && a) {
      e.bird = 1.57 - r * 0.176;
      let d = e.now * 2.6,
        s = { x: i.x + Math.cos(d) * 81, y: i.y + Math.sin(d) * 73 },
        o = Vr(e, s, 370);
      if (o) {
        let l = Math.atan2(o.y - s.y, o.x - s.x);
        (y(e, 'falcon', s, 0.32, l, r, o), e.events.push('hawk'));
        for (let c of e.enemies) A(o, c) < (44 + r * 7) ** 2 && se(e, c, 32 + r * 13, l, 160);
      }
    }
    if (n && (e.bolt -= t) <= 0 && a) {
      let d = new Set(),
        s = i;
      for (let o = 0; o < 1 + n * 2; o++) {
        let l = Vr(e, s, o ? 211 : 333, d);
        if (!l) break;
        (d.add(l),
          y(e, 'thunder', s, 0.33, 0, n, l),
          se(e, l, 24 + n * 15, Math.atan2(l.y - s.y, l.x - s.x), 77),
          (s = l));
      }
      (d.size && e.events.push('thunder'), (e.bolt = 2.86 - 0.21 * n));
    }
  }
  function Ui(e, t, a = !0, i = 38) {
    let r = a ? Hi(e) : [];
    for (let n of e.flames) n.life -= t;
    e.flames.length && (e.flames = e.flames.filter((n) => n.life > 0));
    for (let n of e.enemies) {
      if (n.hp <= 0) continue;
      let d = Math.atan2(n.y - e.hero.y, n.x - e.hero.x);
      (i &&
        n.dash !== e.dashId &&
        e.dash > 0 &&
        A(n, e.hero) < (n.r + 39) ** 2 &&
        ((n.dash = e.dashId), (n.stun = 0.42), (n.wind = n.charge = 0), se(e, n, i, e.dashAngle, 275)),
        n.orbit < e.now &&
          r.some((s) => A(n, s) < (21 + n.r) ** 2) &&
          ((n.orbit = e.now + 0.4), se(e, n, 15 + te(e.rank, 'circle') * 4, d, 89)),
        n.burn < e.now &&
          e.flames.some((s) => A(n, s) < (n.r + 24 + te(e.rank, 'trail') * 5) ** 2) &&
          ((n.burn = e.now + 0.32), se(e, n, 20 + te(e.rank, 'trail') * 6, d, 14)));
    }
  }
  function y0(e, t, a, i) {
    if (t.sentry && t.hp === t.max && A(t.sentry, e.hero) > 315 ** 2) {
      t.vx = t.vy = 0;
      return;
    }
    t.sentry = void 0;
    let r = t.goal && e.quest ? ki(e.quest) : null,
      n = r && A(t, e.hero) > 74 ** 2,
      d = n ? r : e.hero,
      s = d.x - t.x,
      o = d.y - t.y,
      l = Math.hypot(s, o) || 0.001,
      c = t.type === 'chief',
      h = t.type === 'runner',
      L = () => {
        n ? Ed(e, t) : i?.(e, t) || sa(e, t.power, t.angle);
      };
    ((t.hit = Math.max(0, t.hit - a)), (t.cooldown -= a));
    let m = 0,
      u = 0;
    if (t.stun > 0) t.stun -= a;
    else if (t.charge > 0)
      ((t.charge -= a),
        (m = Math.cos(t.angle) * (c ? 421 : 348)),
        (u = Math.sin(t.angle) * (c ? 421 : 348)),
        l < t.r + 20 && L(),
        t.charge <= 0 && t.stun <= 0 && ((t.cooldown = c ? 1.83 : 2.8), (t.stun = 0.34)));
    else if (t.wind > 0)
      ((t.wind -= a),
        t.wind <= 0 &&
          (h || c
            ? (t.charge = c ? 0.54 : 0.45)
            : (l < t.r + (i ? 41 : 32) && L(), (t.cooldown = 1.03), (t.stun = Math.max(t.stun, 0.15)))));
    else if ((h || c) && t.cooldown <= 0 && l < (c ? 223 : 132))
      ((t.wind = c ? 0.81 : 0.53), (t.angle = Math.atan2(o, s)));
    else if (l < t.r + (i ? 32 : 19))
      t.cooldown <= 0 &&
        ((t.angle = Math.atan2(o, s)),
        c || h ? (t.wind = 0.55) : ((t.wind = i ? 0.39 : 0.225), (t.cooldown = 1.18)));
    else {
      let $ = Math.atan2(o, s);
      for (let P of ae(e)) {
        let D = P.r + t.r + 3,
          B = P.x - t.x,
          R = P.y - t.y;
        if (Math.abs(B) > D + 51 || Math.abs(R) > D + 51) continue;
        let X = (B * s + R * o) / l,
          E = (B * o - R * s) / l;
        if (X <= 0 || X >= l || Math.abs(E) > D) continue;
        let Z = Math.asin(Math.min(1, D / (Math.hypot(B, R) || 1)));
        $ = Math.atan2(R, B) + (E < 0 ? -1 : 1) * Z;
        break;
      }
      ((m = Math.cos($) * t.speed), (u = Math.sin($) * t.speed));
    }
    Math.abs(s) > 6 && (t.face = s > 0 ? 1 : -1);
    let f = 1 - Math.exp(-a * (t.charge > 0 ? 28 : 10));
    ((t.vx += (m - t.vx) * f),
      (t.vy += (u - t.vy) * f),
      (t.x += t.vx * a),
      (t.y += t.vy * a),
      (t.travel += Math.hypot(t.vx, t.vy) * a));
  }
  var Zr = 48,
    Ai = new Int32Array(Zr * 34),
    Sd = new Int32Array(384);
  function Zd(e, t, a, i) {
    let r = e.enemies;
    Ai.fill(-1);
    for (let n = 0; n < r.length; n++) {
      let d = r[n];
      if (d.hp <= 0) continue;
      let s = a && a.hp > 0 && (!e.hp || A(d, a.hero) < A(d, e.hero)) ? a : e;
      y0(s, d, t, i);
      let o = Math.floor(d.x / 48) + 24,
        l = Math.floor(d.y / 48) + 17,
        c = l * Zr + o;
      for (let $ = -1; $ <= 1; $++)
        for (let P = -1; P <= 1; P++)
          for (let D = Ai[c + $ * Zr + P]; D >= 0; D = Sd[D]) {
            let B = r[D],
              R = d.x - B.x,
              X = d.y - B.y,
              E = d.r + B.r,
              Z = R * R + X * X;
            if (Z >= E * E) continue;
            let g = Z < 0.001 ? 0.5 : 0.4 * (E / Math.sqrt(Z) - 1),
              G = Z < 0.001 ? 0.7 : R * g,
              ue = X * g;
            ((d.x += G), (d.y += ue), (B.x -= G), (B.y -= ue));
          }
      ((Sd[n] = Ai[c]), (Ai[c] = n));
      let h = s.hero,
        L = d.x - h.x,
        m = d.y - h.y,
        u = d.r + h.r,
        f = L * L + m * m;
      if (f < u * u && s.dash <= 0 && !d.charge) {
        let $ = u / (Math.sqrt(f) || 1) - 1;
        ((d.x += L * $), (d.y += m * $));
      }
      je(d, ae(e));
    }
    for (let n of r) je(n, ae(e));
  }
  function Cd(e, t, a, i = bi(e.level)) {
    for (let r of e.drops) {
      r.life -= t;
      let n = a && a.hp > 0 && (!e.hp || A(r, a.hero) < A(r, e.hero)) ? a : e,
        d = n.hero,
        s = A(r, d),
        o = r.kind === 'star' ? n.spec.pickup : 64;
      if ((s < o * o && (r.drawn = !0), r.drawn)) {
        let l = Math.sqrt(s),
          c = t * (444 + l * 1.7);
        if (l < 18 + c) {
          if (((r.life = 0), r.kind === 'fruit')) (bt(n, r.value), e.events.push('heart'));
          else if (r.kind === 'magnet') {
            for (let h of e.drops) h.kind === 'star' && (h.drawn = !0);
            e.events.push('heart');
          } else (Number.isFinite(i) && (e.xp += r.value), e.events.push('loot'));
          y(e, 'spark', r, 0.35);
        } else ((r.x += ((d.x - r.x) * c) / l), (r.y += ((d.y - r.y) * c) / l));
      }
    }
    ((e.drops = e.drops.filter((r) => r.life > 0)),
      e.xp >= i &&
        !e.draft.length &&
        (e.hp > 0 || (a && a.hp > 0)) &&
        ((e.xp -= i), e.level++, (e.draft = Qr(e.rank, () => ye(e)))));
  }
  function vd(e, t) {
    return e.end || !e.draft.includes(t)
      ? !1
      : ((e.rank[t] = te(e.rank, t) + 1),
        (e.spec = vt(e.rank, e.vow)),
        (e.draft = []),
        (e.grace = Math.max(e.grace, 0.75)),
        t === 'heart' || t === 'bread'
          ? bt(e, t === 'bread' ? e.spec.health : 45)
          : e.limitedSupplies || bt(e, 5),
        t === 'hawk' && (e.bird = 0.14),
        t === 'thunder' && (e.bolt = 0.16),
        y(e, 'flare', e.hero, 0.58, 0, 110),
        !0);
  }
  function Xd(e) {
    if (!e.draft.length || e.offers <= 0) return !1;
    let t = e.draft.join(',');
    e.offers--;
    for (let a = 0; a < 6 && ((e.draft = Qr(e.rank, () => ye(e))), e.draft.join(',') === t); a++);
    return !0;
  }
  function yd(e, t, a) {
    if (((e.slide -= t), e.slide <= 0)) {
      e.slide = Math.max(3.3, 6.3 - e.step * 0.38);
      let i = a && a.hp > 0 && (!e.hp || e.serial % 2) ? a.hero : e.hero,
        r = Math.min(5, 1 + Math.floor(e.step / 2)),
        n = ye(e) * Math.PI * 2;
      for (let d = 0; d < r; d++) {
        let s = n + (Math.PI * 2 * d) / (r - 1 || 1);
        e.danger.push({
          x: i.x + (d ? Math.cos(s) * 158 : 0),
          y: i.y + (d ? Math.sin(s) * 158 : 0),
          life: 1.66 + d * 0.095,
          r: d ? 69 : 85,
        });
      }
    }
    for (let i of e.danger)
      if ((i.life -= t) <= 0) {
        (A(e.hero, i) < i.r * i.r && sa(e, 22 + Math.min(e.step, 9), e.aim),
          a && A(a.hero, i) < i.r * i.r && sa(a, 22 + Math.min(e.step, 9), a.aim),
          y(e, 'dust', i, 0.59, 0, i.r));
        for (let r of e.enemies)
          A(r, i) < i.r * i.r && se(e, r, 26, Math.atan2(r.y - i.y, r.x - i.x), 118);
      }
    e.danger.length && (e.danger = e.danger.filter((i) => i.life > 0));
  }
  function Yd(e, t, a = !1) {
    let i = e.mode !== 'endless' && e.now >= 150;
    if (e.now >= e.shift && (!i || e.step < 6)) {
      (e.step++, (e.shift += 30), e.vow === 2 && bt(e, 12));
      let d = e.step % 3 === 0;
      e.events.push(d ? 'boss' : 'wave');
      let s = a
        ? ([0, 0, 8, 11, 15, 20, 24][e.step] ?? 28)
        : ([0, 0, 17, 28, 45, 75, 142][e.step] ?? 132);
      (d &&
        e.enemies.length >= 280 &&
        e.enemies.splice(
          Math.max(
            0,
            e.enemies.findIndex((o) => o.type !== 'chief'),
          ),
          1,
        ),
        d && tt(e, 'chief'));
      for (let o = 0; o < s && e.enemies.length < 280; o++) tt(e, o % 3 === 0 ? 'runner' : 'line');
    }
    if ((e.cool -= t) > 0 || e.enemies.length >= 280) return;
    let r = ye(e),
      n =
        r < Math.min(0.12 + e.step * 0.022, 0.29)
          ? 'runner'
          : e.step > 1 && r < Math.min(0.19 + e.step * 0.047, 0.53)
            ? 'guard'
            : 'line';
    (tt(e, n),
      (e.cool = a ? 1 / Math.min(7, 1.63 + e.now * 0.015) : 1 / Math.min(24, 2.8 + e.now * 0.078)));
  }
  var Ca = [
      ['Put do Vučjeg dola', 'Road to Vučji do'],
      ['Preko Morače', 'Across the Morača'],
      ['Bijeli vrhovi', 'White peaks'],
    ],
    Fd = {
      letters: 'Pass through all three letters, then take them to the tower with the red flag.',
      fires: 'Stay in each gold circle until the fire catches. Progress fades slowly if you leave.',
      scouts: 'Defeat the guards, approach each scout, then lead your team out through the pass.',
      caravan: 'Stay beside the cart or it will stop. Repel three ambushes and cross the bridge.',
      defend:
        'Hold off four waves. The blue bar shows the flag’s strength. A rally restores some of it.',
      summit:
        'Take both camps, then face the commander. Dodge his rush and raise the flag in the gold ring.',
    },
    Dt = Q.map((e, t) => ({
      title: [
        e.title,
        [
          'Letters for the camp',
          'Ridge fires',
          'The last caravan',
          'Missing scouts',
          'Night watch',
          'The highland flag',
        ][t],
      ],
      story: [
        e.story,
        [
          'A courier lost three letters in the pass. Find them and carry them to the tower above the village.',
          'Mist has swallowed the pass. Light the three hilltop fires to guide the company home.',
          'The last cart carries food for the village. See it safely across the bridge.',
          'Three scouts were left behind. Free them and lead them out of the gorge.',
          'The camp is surrounded. Guard the flag until your company reaches Vrbica.',
          'The path to the plateau runs between two camps. Take them both, then raise your flag at Vučji do.',
        ][t],
      ],
      hint: [e.hint, Fd[e.mission]],
      weather: ['clear', 'mist', 'rain', 'wind', 'clear', 'wind'][t],
    })),
    Bi = (e) => Array.from({ length: e.length / 2 }, (t, a) => ({ x: e[a * 2], y: e[a * 2 + 1] })),
    vr = (e) => Bi(e)[0],
    Y0 = { camp: 37, tower: 46, pine: 20, hut: 32, ruin: 30, rock: 36, fire: 19, post: 14 };
  function he(e) {
    let {
        place: t,
        title: a,
        story: i,
        mission: r,
        weather: n,
        tone: d,
        night: s,
        terrain: o,
        gifts: l,
        par: c,
        intensity: h,
      } = e,
      L = [];
    for (let [f, $] of Object.entries(o)) {
      let P = f;
      for (let D of Bi($)) L.push({ ...D, kind: P, r: Y0[P] });
    }
    let m = [Q.find((f) => f.mission === r).hint, Fd[r]];
    Dt.push({ title: a, story: i, hint: m, weather: n });
    let u = {
      place: t,
      title: a[0],
      mission: r,
      story: i[0],
      hint: m[0],
      start: vr(e.start),
      stops: Bi(e.stops),
      exit: vr(e.exit),
      seal: vr(e.seal),
      par: c,
      tone: d,
      night: s,
      gifts: l,
      intensity: h,
      roads: e.ways.map(Bi),
      rocks: L,
    };
    Q.push(u);
  }
  Je.push('VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII');
  he({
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
        -955, -524, -735, -385, -495, -153, -587, 301, -341, 251, 70, 482, 342, 298, 651, 201, 498, -88,
        595, -440, 905, -620,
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
  he({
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
  he({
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
        -1e3, 405, -715, 312, -459, 160, -230, -90, -53, -220, 219, -47, 366, -243, 535, -346, 792, -384,
        950, -474,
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
  he({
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
        -974, 102, -727, 73, -496, -430, -56, -535, 192, -322, 687, -266, 770, -5, 463, 361, -34, 399,
        -595, 445, -727, 73,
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
  he({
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
  he({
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
      [899, 606, 643, 428, 155, 238, -584, 186, -702, -358, -186, -424, 208, -154, 621, -129, 643, 428],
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
  he({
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
        -364, -678, -127, -488, -507, -231, -719, 33, -481, 403, 31, 459, 529, 277, 718, -2, 408, -101,
        -45, -68, -127, -488,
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
  he({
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
        -939, 354, -740, 297, -385, 237, -110, 410, 172, 207, 152, -89, 313, -319, 541, -355, 806, -387,
        925, -461,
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
  he({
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
        925, 444, 667, 290, 578, 64, 673, -324, 303, -135, -39, 163, -339, -113, -623, -284, -533, 82,
        -709, 399, -892, 469,
      ],
      [-623, -284, -53, -456, 673, -324],
      [-709, 399, -359, 287, -39, 163, 314, 405, 667, 290],
    ],
    terrain: {
      camp: [797, -246, -103, 51, -701, -404],
      fire: [673, -454, 36, 278, -746, -199],
      pine: [
        -804, 43, -781, 144, -671, 62, -393, 456, -293, 407, -387, -356, -89, -245, 105, -217, 360, 24,
        484, 338, 480, 402, 741, 97, 841, 124, 641, 486, 302, -446,
      ],
      rock: [-308, 66, 350, 242, -571, 454],
      ruin: [491, -299, -158, 490],
    },
  });
  he({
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
  he({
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
      [-981, -37, -789, -99, -593, 109, -355, 345, -44, 203, 109, -349, 397, -152, 672, 218, 931, 458],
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
  he({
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
  var Xr = () => ({
      ...Ud(),
      version: 1,
      day: 0,
      daily: 0,
      story: 0,
      endless: 0,
      seconds: 0,
      hero: 0,
      vow: 0,
      gear: [-1, -1, -1],
      talents: Ft.map(() => 0),
      finished: 0,
      wins: 0,
      clears: 0,
      best: 0,
      slain: 0,
      longest: 0,
      seals: Q.map(() => !1),
      swift: Q.map(() => !1),
      elite: Q.map(() => !1),
      found: Mt.map(() => !1),
      bonds: it.map(() => 0),
      heroes: [0, 0, 0, 0],
    }),
    yr = (e) => e.reduce((t, a) => t + a, 0),
    Ji = (e) => e.filter(Boolean).length,
    xd = (e) => yr(e.stars) + Ji(e.elite),
    Yt = (e) => xd(e) - e.talents.reduce((t, a) => t + (a * (a + 1)) / 2, 0),
    ie = [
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
    ],
    Ft = [
      { name: ['Korak', 'Stride'], desc: ['+3% brzine', '+3% speed'], mark: 'wind' },
      { name: ['Čvrstina', 'Resolve'], desc: ['+7 zdravlja', '+7 health'], mark: 'heart' },
      { name: ['Snaga', 'Might'], desc: ['+4% snage', '+4% power'], mark: 'force' },
      {
        name: ['Vidik', 'Eyesight'],
        desc: ['+14 dometa privlačenja', '+14 pickup range'],
        mark: 'pull',
      },
      { name: ['Odjek', 'Echo'], desc: ['+10 početnog pokliča', '+10 starting rally'], mark: 'cheer' },
      { name: ['Odmor', 'Rest'], desc: ['Juriš se vraća 5% brže', 'Dash cooldown −5%'], mark: 'trail' },
      {
        name: ['Brzina', 'Rhythm'],
        desc: ['3% kraći razmak zamaha', 'Swing interval −3%'],
        mark: 'tempo',
      },
      { name: ['Širina', 'Sweep'], desc: ['+5 dometa zamaha', '+5 swing range'], mark: 'reach' },
      { name: ['Sreća', 'Fortune'], desc: ['+1 zamjena darova', '+1 gift redraw'], mark: 'thunder' },
    ],
    Kd = [
      ['Znamen', 'Emblem'],
      ['Odjeća', 'Attire'],
      ['Uspomena', 'Keepsake'],
    ],
    Mt = [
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
    ],
    it = [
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
        desc: ['Po završetku juriša izbija krug plamena.', 'A ring of fire erupts when a dash ends.'],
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
    ],
    xt = (e, t) => !!ie[t] && xd(e) >= ie[t].stars;
  function Yr(e, t) {
    return xt(e, t) ? ((e.hero = t), !0) : !1;
  }
  function Gd(e, t) {
    if (!e.found[t] || !Mt[t]) return !1;
    let a = Math.floor(t / 4);
    return ((e.gear[a] = e.gear[a] === t ? -1 : t), !0);
  }
  function wd(e, t) {
    let a = e.talents[t];
    return !Ft[t] || a >= 3 || Yt(e) < a + 1 ? !1 : (e.talents[t]++, !0);
  }
  function Wd(e) {
    e.talents.fill(0);
  }
  function Nd(e) {
    if (!e || e.version !== 1) return !1;
    for (let [t, a] of Object.entries(Xr())) {
      let i = e[t];
      if (Array.isArray(a)) {
        if (!Array.isArray(i) || i.length !== a.length || i.some((r) => typeof r != typeof a[0]))
          return !1;
      } else if (!Number.isFinite(i)) return !1;
    }
    return (
      xt(e, e.hero) &&
      Number.isInteger(e.vow) &&
      e.vow >= 0 &&
      e.vow <= 2 &&
      Yt(e) >= 0 &&
      e.talents.every((t) => Number.isInteger(t) && t >= 0 && t <= 3)
    );
  }
  function zd(e, t, a, i, r) {
    if (!t.end) return;
    let n = Sa(t);
    (e.finished++,
      (e.slain += t.kills),
      (e.best = Math.max(e.best, n)),
      (e.longest = Math.max(e.longest, t.longest)),
      e.heroes[a.hero]++);
    for (let [d, s] of r.entries()) s && e.bonds[d]++;
    if ((t.end === 'won' && e.wins++, t.quest && t.end === 'won')) {
      let d = t.quest,
        s = d.id;
      (e.stars[s] || e.clears++,
        d.seal &&
          ((e.seals[s] = !0),
          Mt.forEach((o, l) => {
            o.level === s && (e.found[l] = !0);
          })),
        Ea(t.now, Q[s].par) && (e.swift[s] = !0),
        i && (e.elite[s] = !0),
        (e.stars[s] = 1 + Number(e.seals[s]) + Number(e.swift[s])),
        (e.scores[s] = Math.max(e.scores[s], n)),
        (e.times[s] = Math.min(e.times[s] || 1 / 0, t.now)));
    } else
      t.mode === 'daily' && t.day >= e.day
        ? ((e.daily = Math.max(t.day === e.day ? e.daily : 0, n)), (e.day = t.day))
        : (t.mode === 'story' || t.mode === 'endless') &&
          ((e[t.mode] = Math.max(e[t.mode], n)), (e.seconds = Math.max(e.seconds, t.now)));
  }
  var F0 = (e) => ((Math.imul(e, 517) + 2) >>> 0) & 3,
    x0 = (e) => ({ hero: F0(e), vow: 0, talents: Ft.map(() => 0), gear: [-1, -1, -1] }),
    K0 = ({ hero: e, vow: t, talents: a, gear: i }) => ({
      hero: e,
      vow: t,
      talents: [...a],
      gear: [...i],
    }),
    qd = [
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
    ];
  function G0(e) {
    return e < 6
      ? []
      : qd[(e - 6) % qd.length].map(([t, a], i) => ({
          x: t,
          y: a,
          r: i === 2 ? 103 : 76,
          kind: ['spring', 'coal', 'bog'][i],
          cool: 0,
        }));
  }
  var Fr = (e, t) =>
    e.quest ? (Math.floor(e.quest.id / 6) + t.band + 3) % 3 : Math.floor(t.id / 7) % 3;
  function ca(e) {
    return it.map((t) => te(e.rank, t.mark) >= 2 && te(e.rank, t.pair) >= 1);
  }
  var Ht = (e, t) => e.kit.gear.includes(t);
  function ha(e) {
    let t = vt(e.rank, e.vow),
      [a, i, r, n, , d, s, o] = e.kit.talents;
    ((t.speed *= 1 + 0.03 * a + Number(Ht(e, 4)) * 0.07),
      (t.health += 7 * i + Number(Ht(e, 5)) * 18),
      (t.pickup += 14 * n + Number(Ht(e, 8)) * 60),
      (t.power *= 1 + 0.04 * r),
      (t.cooldown *= 1 - d * 0.05 - Number(Ht(e, 7)) * 0.18),
      (t.period *= 1 - s * 0.03),
      (t.radius += 5 * o),
      (e.spec = t));
  }
  function _d(e, t) {
    e.rank[t] = Math.min(Ae[t][3], te(e.rank, t) + 1);
  }
  function xr(e) {
    if (e.serial !== e.processed) {
      for (let t of e.enemies)
        if (
          !(t.id <= e.processed) &&
          (e.elite && ((t.max = t.hp = Math.ceil(t.max * 1.42)), (t.speed *= 1.18), (t.power += 4)),
          t.type === 'chief')
        ) {
          let a = Math.floor((e.quest?.id ?? 0) / 6);
          ((t.max = t.hp = Math.round(t.max * (1 + a * 0.22))),
            (e.boss[t.id] = { until: e.now + 3.4, phase: 0 }));
        }
      e.processed = e.serial;
    }
  }
  function eo(e, t, a = 0, i = !1, r = t === 'daily' ? Di() : 187601 + a * 39) {
    if (t === 'campaign' && !Q[a]) throw new RangeError('Chapter');
    let n = t === 'daily' ? x0(r) : K0(e),
      d = t === 'campaign' ? gd(a, n.vow, r) : Mi(t, r, n.vow),
      s = d.quest ? Dt[a].weather : ['wind', 'mist', 'rain', 'snow'][r % 4],
      o = {
        ...d,
        edition: 1,
        kit: n,
        elite: !!d.quest && i,
        claimed: !1,
        crown: !1,
        learned: [],
        next: 0,
        echo: 0,
        sun: 3,
        below: !1,
        climate: s,
        zones: d.quest ? G0(a) : [],
        blitz: 0,
        slowed: !1,
        haste: 0,
        processed: 0,
        boss: {},
        first: r,
        herald: 0,
      };
    return (
      _d(o, ie[n.hero].gift),
      Ht(o, 10) && _d(o, 'thunder'),
      o.elite && (o.step++, (o.slide = Math.min(o.slide, 9))),
      (o.learned = ca(o)),
      ha(o),
      (o.power += 10 * n.talents[4]),
      (o.offers += n.talents[8] + (Ht(o, 9) ? 2 : 0)),
      (o.hp = o.spec.health),
      xr(o),
      o
    );
  }
  function to(e) {
    return !e ||
      e.edition !== 1 ||
      e.end ||
      e.claimed ||
      !ie[e.kit?.hero] ||
      !e.hero ||
      !e.spec ||
      !e.rank ||
      !e.boss ||
      !(e.hp > 0 && Number.isFinite(e.now)) ||
      (e.mode === 'campaign'
        ? !e.quest || !Q[e.quest.id] || !Array.isArray(e.quest.path)
        : e.quest || !['endless', 'story', 'daily'].includes(e.mode)) ||
      ![
        e.enemies,
        e.zones,
        e.events,
        e.fx,
        e.danger,
        e.drops,
        e.flames,
        e.draft,
        e.kit.gear,
        e.kit.talents,
        e.learned,
      ].every(Array.isArray)
      ? !1
      : e.draft.every((t) => !!Ae[t]) && e.kit.talents.length === Ft.length;
  }
  function ao(e, t) {
    return t.claimed || !t.end ? !1 : (zd(e, t, t.kit, t.elite, t.learned), (t.claimed = !0), !0);
  }
  function Kr(e) {
    if (!(e.draft.length < 3))
      for (let [t, a] of it.entries()) {
        if (e.learned[t]) continue;
        let i = te(e.rank, a.mark),
          r = te(e.rank, a.pair);
        if (i + r < 1 || (!i && r < 2)) continue;
        let n = i >= 2 ? a.pair : a.mark;
        if (e.draft.includes(n)) break;
        if (ye(e) < 0.54) {
          e.draft[2] = n;
          break;
        }
      }
  }
  function io(e) {
    return Xd(e) ? (Kr(e), !0) : !1;
  }
  function ro(e, t) {
    let a = e.spec.health,
      i = e.hp;
    if (!vd(e, t)) return !1;
    (ha(e),
      (e.hp = t === 'bread' ? e.spec.health : Math.min(e.spec.health, i + (e.spec.health > a ? 45 : 5))),
      Ht(e, 3) && (e.power = Math.min(100, e.power + 24)));
    let r = ca(e);
    for (let [n, d] of r.entries())
      d &&
        !e.learned[n] &&
        ((e.herald = n + 1), y(e, 'call', e.hero, 0.62, 0, 203), e.events.push('seal'));
    return ((e.learned = r), !0);
  }
  function no(e, t) {
    ((e.hp = Math.min(e.spec.health, e.hp + t)), y(e, 'heal', e.hero, 0.67));
  }
  function Od(e, t, a) {
    y(e, 'call', e.hero, 0.53, 0, t);
    for (let i of e.enemies)
      i.hp > 0 && A(i, e.hero) < t * t && se(e, i, a, Math.atan2(i.y - e.hero.y, i.x - e.hero.x), 162);
  }
  function oo(e, t) {
    let a = e.enemies
      .filter((i) => i.hp > 0 && A(i, e.hero) < 240100)
      .sort((i, r) => A(r, e.hero) - A(i, e.hero));
    for (let i of a.slice(0, t)) {
      let r = Math.atan2(i.y - e.hero.y, i.x - e.hero.x);
      (y(e, 'falcon', e.hero, 0.33, r, 2, i), se(e, i, 53, r, 130));
    }
    a.length && e.events.push('hawk');
  }
  function Qi(e) {
    switch (e.kit.hero) {
      case 0:
        e.nextDash = 0;
        break;
      case 1:
        (no(e, 22), e.quest && (e.quest.protect = Math.min(100, e.quest.protect + 13)));
        break;
      case 2:
        for (let t of e.enemies) ((t.stun = 2), (t.wind = t.charge = 0));
        e.blitz = 2;
        break;
      case 3:
        oo(e, 3);
        break;
    }
    (Ht(e, 6) && (e.grace += 1.2), e.learned[5] && (e.echo = 1));
  }
  function so(e, t, a = !0) {
    ((e.slowed = !1), (e.haste = Math.max(0, e.haste - t)));
    for (let i of e.zones)
      if ((a && (i.cool = Math.max(0, i.cool - t)), !(i.cool > 0 || A(e.hero, i) > i.r * i.r))) {
        if (i.kind === 'bog') {
          e.slowed = !0;
          continue;
        }
        (i.kind === 'spring'
          ? (no(e, 27),
            (e.grace = Math.max(e.grace, 1.05)),
            e.quest && (e.quest.protect = Math.min(100, e.quest.protect + 7)))
          : ((e.haste = 7), (e.nextDash = 0)),
          y(e, 'flare', i, 0.55, 0, 85),
          (i.cool = 22),
          e.events.push('heart'));
      }
  }
  function la(e, t, a, i = 1.82) {
    e.danger.push({ x: t.x, y: t.y, r: a, life: i });
  }
  function Gr(e) {
    for (let t of e.enemies.slice()) {
      let a = e.boss[t.id];
      if (t.type !== 'chief' || t.hp <= 0 || !a || e.blitz > 0) continue;
      let i = Fr(e, t),
        r = Math.atan2(e.hero.y - t.y, e.hero.x - t.x);
      if (!a.phase && t.hp <= 0.5 * t.max) {
        if ((a.phase++, i === 0))
          for (let n = 0; n < 3; n++) {
            let d = r + (n - 1) * 1.6,
              s = tt(e, 'runner', { x: t.x + Math.cos(d) * 125, y: t.y + Math.sin(d) * 125 });
            s.band = t.band;
          }
        else if (i === 1)
          for (let n = 0; n < 6; n++)
            la(
              e,
              { x: t.x + Math.cos((n * Math.PI) / 3) * 165, y: t.y + Math.sin((n * Math.PI) / 3) * 165 },
              65,
              1.74,
            );
        else
          for (let n = -1; n <= 1; n++)
            la(e, { x: e.hero.x + n * 159, y: e.hero.y }, 68, 1.6 + 0.15 * n);
        y(e, 'flare', t, 0.68, 0, 130);
      }
      if (!(a.until > e.now || A(e.hero, t) > 440 ** 2))
        if (((a.until = e.now + (e.elite ? 4.6 : 6.4) - a.phase * 0.9), i === 0)) la(e, e.hero, 87);
        else if (i === 1)
          for (let n = 0; n <= 2; n++)
            la(
              e,
              { x: t.x + Math.cos(r) * (86 + n * 123), y: t.y + Math.sin(r) * (86 + n * 123) },
              59,
              1.42 + n * 0.2,
            );
        else {
          la(e, e.hero, 64, 1.6);
          let n = e.now * 0.7;
          for (let d = 0; d < 3; d++) {
            let s = n + (d * 2 * Math.PI) / 3;
            la(e, { x: e.hero.x + Math.cos(s) * 161, y: e.hero.y + Math.sin(s) * 161 }, 63, 1.9);
          }
        }
    }
    for (let t in e.boss) e.enemies.some((a) => a.id === Number(t)) || delete e.boss[t];
  }
  function gi(e, t, a = !0) {
    if (
      (e.learned[0] && (e.next -= t) <= 0 && a && (oo(e, 1), (e.next = 1.85)),
      e.learned[1] && (e.bolt -= t),
      e.learned[2] && e.dash > 0 && e.dash <= t)
    )
      for (let i = 0; i < 12; i++) {
        let r = (i * Math.PI) / 6;
        e.flames.push({ x: e.hero.x + Math.cos(r) * 74, y: e.hero.y + Math.sin(r) * 74, life: 2.1 });
      }
    (e.learned[3] && (e.sun -= t) <= 0 && a && (Od(e, 192, 42), (e.sun = 3)),
      e.learned[4] &&
        ((e.heart -= t * 1.5),
        !e.below &&
          e.hp <= e.spec.health * 0.5 &&
          ((e.grace = 2), (e.below = !0), y(e, 'flare', e.hero, 0.75, 0, 163)),
        e.hp > e.spec.health * 0.72 && (e.below = !1)),
      e.echo > 0 && (e.echo -= t) <= 0 && (Od(e, 256, 56), e.events.push('call')));
  }
  var be = [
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
    ],
    va = {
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
    },
    ho = (e, t) => ({
      weapon: e,
      path: 0,
      reload: 0.28,
      echoCut: 0,
      lastAim: 0,
      recoil: 0,
      aid: 0,
      revives: 0,
      number: t,
    }),
    jt = 12,
    Xa = (e) => !e.duel || e.duel.finishers > 0 || e.duel.counters > 0,
    lo = (e) => !e.path && Xa(e),
    kt = (e) => (e.end || e.kills < jt ? null : lo(e) ? e : e.ally && lo(e.ally) ? e.ally : null);
  function Lo(e, t) {
    let a = kt(e);
    return !a || (t !== 1 && t !== 2)
      ? !1
      : ((a.path = t), (a.reload = 0), e.events.push('seal'), y(e, 'flare', a.hero, 0.65, 0, 145), !0);
  }
  var Ii = (e) =>
    be[e.weapon].rate *
    (e.weapon === 2 && e.path === 2 ? 0.6 : 1) *
    Math.max(0.63, 1 - (e.rank.tempo ?? 0) * 0.06);
  var w0 = (e, t) =>
    ae(e).some((a) => a.kind !== 'post' && a.kind !== 'fire' && A(a, t) < a.r * a.r * 0.68);
  function wr(e, t, a, i, r, n, d, s, o) {
    e.rounds.length >= 96 ||
      (e.rounds.push({
        x: t.x,
        y: t.y,
        vx: Math.cos(a) * i,
        vy: Math.sin(a) * i,
        left: r / i,
        span: r / i,
        power: d,
        caster: n,
        pierce: s,
        skip: [],
        tag: o,
      }),
      n && e.shots++);
  }
  function co(e, t, a) {
    let i = (t.path === 1 ? 168 : 155) + (t.rank.reach ?? 0) * 8,
      r = (n) =>
        A(n, t.hero) < i * i &&
        (t.path === 1 || Math.cos(Math.atan2(n.y - t.hero.y, n.x - t.hero.x) - a) > -0.22);
    for (let n of e.enemies) {
      if (n.hp <= 0 || !r(n)) continue;
      let d = Math.atan2(n.y - t.hero.y, n.x - t.hero.x);
      (t.duel && (t.duel.proc = !0),
        se(t, n, t.path === 2 ? 68 : 34, d, 180),
        !(t.duel && n.type === 'chief') && ((n.wind = n.charge = 0), (n.stun = Math.max(n.stun, 0.24))));
    }
    for (let n of e.rounds) !n.caster && r(n) && ((n.left = 0), y(e, 'spark', n, 0.24));
    (y(e, 'cut', t.hero, 0.29, a, i),
      t.path === 1 && y(e, 'cut', t.hero, 0.29, a + Math.PI, i),
      e.events.push('cut'));
  }
  function Ei(e, t, a, i, r = !1) {
    if (
      ((t.reload = Math.max(0, t.reload - i)),
      (t.recoil = Math.max(0, t.recoil - i)),
      t.echoCut > 0 && (t.echoCut -= i) <= 0 && co(e, t, t.lastAim + Math.PI),
      t.reload > 0 || t.dash > 0 || (t.duel && !r))
    )
      return;
    let n = be[t.weapon],
      d = a.look;
    if (d === void 0) {
      let s = n.reach * n.reach;
      for (let o of e.enemies) {
        let l = A(o, t.hero);
        if (o.hp <= 0 || l > s) continue;
        let c = t.weapon ? Math.sqrt(l) / 740 : 0;
        ((d = Math.atan2(o.y + o.vy * c - t.hero.y, o.x + o.vx * c - t.hero.x)), (s = l));
      }
      if (d === void 0) return;
    }
    if (
      ((t.reload = Ii(t)),
      (t.lastAim = d),
      (t.recoil = 0.22),
      (t.hero.face = Math.cos(d) >= 0 ? 1 : -1),
      !t.weapon)
    )
      (co(e, t, d), (t.swing = 0.26), (t.direction = d), t.path === 1 && (t.echoCut = 0.24));
    else {
      if (t.weapon === 1) {
        let o = t.path === 1 ? 2 : 1;
        for (let l = 0; l <= (t.path === 2 ? 1 : 0); l++)
          for (let c = -o; c <= o; c++)
            wr(
              e,
              t.hero,
              d + c * 0.165 + l * Math.PI,
              698,
              n.reach + 24,
              t.number,
              19,
              1,
              t.path === 1 ? 'bounce' : t.path === 2 ? 'stun' : 'lead',
            );
      } else
        wr(
          e,
          t.hero,
          d,
          904,
          n.reach + 24,
          t.number,
          46,
          t.path === 2 ? 7 : 3,
          t.path === 1 ? 'spark' : 'lead',
        );
      let s = t.weapon === 1 ? 31 : 53;
      ((t.hero.vx -= Math.cos(d) * s), (t.hero.vy -= Math.sin(d) * s));
    }
  }
  function uo(e, t) {
    let a = e.ally;
    return a && a.hp > 0 && (!e.hp || A(a.hero, t) < A(e.hero, t)) ? a : e;
  }
  function W0(e, t, a) {
    if (w0(e, t)) {
      (y(e, 'spark', t, 0.16), (t.left = 0));
      return;
    }
    let i = Math.atan2(t.vy, t.vx);
    if (!t.caster) {
      let n = uo(e, t);
      !n.dash && A(n.hero, t) < 20 ** 2 && (a?.(n, t) || sa(n, t.power, i), (t.left = 0));
      return;
    }
    let r = t.caster === 2 ? e.ally : e;
    for (let n of e.enemies)
      if (!(n.hp <= 0 || A(t, n) > (n.r + 6) ** 2 || t.skip.includes(n.id))) {
        if (
          (t.skip.push(n.id),
          r.duel && (r.duel.proc = !0),
          se(r, n, t.power, i, 94),
          t.tag === 'stun' && (!r.duel || n.type !== 'chief'))
        )
          ((n.stun = 0.39), (n.charge = n.wind = 0));
        else if (t.tag === 'spark') {
          ((t.tag = 'lead'), y(e, 'flare', n, 0.38, 0, 93), r.flames.push({ x: n.x, y: n.y, life: 2 }));
          for (let d of e.enemies)
            d.hp > 0 && A(n, d) < 99 ** 2 && se(r, d, 30, Math.atan2(d.y - n.y, d.x - n.x), 108);
        } else if (t.tag === 'bounce') {
          t.tag = 'lead';
          let d = e.enemies.find((s) => s.hp > 0 && s.id !== n.id && A(s, n) < 176 ** 2);
          if (d) {
            let s = Math.atan2(d.y - t.y, d.x - t.x);
            ((t.vx = 719 * Math.cos(s)),
              (t.vy = 719 * Math.sin(s)),
              (t.left = 0.28),
              t.pierce++,
              y(e, 'spark', t, 0.23));
          }
        }
        if (--t.pierce <= 0) {
          t.left = 0;
          break;
        }
      }
  }
  function fo(e, t, a) {
    for (let i of e.rounds) {
      let r = Math.max(1, Math.ceil((Math.hypot(i.vx, i.vy) * t) / 8));
      for (let n = 0; n < r && i.left > 0; n++)
        ((i.left -= t / r), (i.x += (i.vx * t) / r), (i.y += (i.vy * t) / r), W0(e, i, a));
    }
    e.rounds.length && (e.rounds = e.rounds.filter((i) => i.left > 0));
    for (let i of e.powder)
      if (!((i.left -= t) > 0)) {
        for (let r of [e, e.ally])
          r && r.hp && A(i, r.hero) < 79 ** 2 && sa(r, 17, Math.atan2(r.hero.y - i.y, r.hero.x - i.x));
        for (let r of e.enemies)
          r.hp > 0 && A(i, r) < 93 ** 2 && se(e, r, 34, Math.atan2(r.y - i.y, r.x - i.x), 245);
        (y(e, 'dust', i, 0.58, 0, 86), e.events.push('thunder'));
      }
    e.powder.length && (e.powder = e.powder.filter((i) => i.left > 0));
  }
  var N0 = Object.keys(va);
  function Wr(e) {
    if (e.assigned === e.serial) return;
    let t = e.quest?.id ?? Math.floor(e.now / 34) + 3,
      a = t === 0 ? 2 : t < 3 ? 4 : 6;
    for (let i of e.enemies) {
      if (i.id <= e.assigned) continue;
      if (e.duel) {
        let n = i.type === 'chief';
        ((i.power += n ? 6 : 7),
          (i.speed *= n ? 1.1 : i.type === 'runner' ? 1.11 : 1.31),
          !n && t < 4 && (i.max = i.hp = Math.round(i.max * 1.19)));
      }
      e.ally &&
        ((i.max = i.hp = Math.round(i.max * (i.type === 'chief' ? 1.64 : 1.37))), (i.speed *= 1.04));
      let r = t < 2 ? 5 : t < 6 ? 4 : 3;
      i.type === 'chief' ||
        i.goal ||
        i.id % r ||
        ((i.role = N0[(Math.floor(i.id / r) + t) % a]),
        i.role === 'shield' && ((i.max = i.hp = Math.ceil(i.hp * 1.18)), (i.speed *= 0.84)),
        i.role === 'flanker' && ((i.speed *= 1.28), (i.type = 'runner')),
        (i.skill = e.now + 1 + (i.id % 5) * 0.4));
    }
    e.assigned = e.serial;
  }
  function po(e, t) {
    for (let a of e.enemies) {
      if (!a.role || a.hp <= 0) continue;
      let i = uo(e, a),
        r = i.hero,
        n = A(r, a);
      if (a.role === 'shield') {
        let d = Math.atan2(r.y - a.y, r.x - a.x),
          s = a.brace ?? d;
        a.brace = s + k(Math.atan2(Math.sin(d - s), Math.cos(d - s)), -t * 3, t * 3);
        continue;
      }
      if (a.sentry || a.stun > 0 || a.charge > 0 || a.wind > 0) {
        a.prepare = 0;
        continue;
      }
      if (a.role === 'flanker') {
        if (n < 360 ** 2 && n > 140 ** 2) {
          let d = Math.atan2(r.y - a.y, r.x - a.x) + (a.id % 2 ? 1 : -1) * 1.38;
          ((a.vx += Math.cos(d) * t * 850), (a.vy += Math.sin(d) * t * 850));
        }
        continue;
      }
      if (a.prepare) {
        if (((a.vx *= 0.75), (a.vy *= 0.75), (a.cooldown = 0.5), (a.prepare -= t) > 0)) continue;
        ((a.prepare = 0),
          wr(e, a, a.direction, 340, 502, 0, 12 + (e.elite ? 4 : 0), 1, 'enemy'),
          y(e, 'spark', a, 0.24),
          (a.skill = e.now + 4),
          (a.stun = 0.32));
        continue;
      }
      if (!(e.now < (a.skill ?? 0) || n > 441 ** 2)) {
        if (a.role === 'marksman' && n > 105 ** 2 && e.rounds.length < 42)
          ((a.prepare = 1.04), (a.direction = Math.atan2(r.y - a.y, r.x - a.x)));
        else if (a.role === 'sapper' && n > 60 ** 2 && e.powder.length < 6) {
          let d = { x: r.x + r.vx * 0.14, y: r.y + r.vy * 0.14 };
          (e.powder.push({ ...d, from: { x: a.x, y: a.y }, left: 1.96 }), (a.skill = e.now + 6.9));
        } else if (a.role === 'doctor' || a.role === 'drummer') {
          let d = a.role === 'doctor',
            s = !1;
          for (let o of e.enemies)
            if (!(o.hp <= 0 || o.id === a.id || o.sentry || o.stun > 0 || A(o, a) > 177 ** 2)) {
              if (d && o.hp < o.max)
                ((o.hp = Math.min(o.max, o.hp + Math.min(22, Math.ceil(0.18 * o.max)))),
                  y(e, 'heal', o, 0.6),
                  (s = !0));
              else if (!d && !o.charge && !o.wind) {
                let l = Math.atan2(r.y - o.y, r.x - o.x);
                ((o.vx += Math.cos(l) * 223),
                  (o.vy += Math.sin(l) * 223),
                  (o.cooldown = Math.max(0, o.cooldown - 0.85)),
                  (s = !0));
              }
            }
          s
            ? (y(e, 'call', a, 0.45, 0, 174), (a.skill = e.now + (d ? 5 : 4.6)))
            : (a.skill = e.now + 0.65);
        }
      }
    }
  }
  var w = typeof __DIORAMA__ < 'u' && __DIORAMA__,
    Si = 0.213,
    Vi = 0.69,
    Tt = { cut: 11, guard: 13, weapon: 23, dash: 18 },
    z0 = (e) => (e.quest ? 2 : 5),
    Zi = (e) => (e.level > z0(e) ? 1 / 0 : 18 + 13 * (e.level - 1)),
    mo = (e, t) => e.beats > 0 && t > 0.223 && t < 0.534,
    $o = (e) => mo(e, e.link),
    Nr = () => ({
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
    });
  function Po(e) {
    ((e.duel = Nr()),
      (e.limitedSupplies = !0),
      (e.rank = { [ie[e.kit.hero].gift]: 1 }),
      e.kit.gear.includes(10) && (e.rank.thunder = 1),
      (e.learned = ca(e)),
      (e.reload = 0),
      ha(e),
      (e.hp = e.spec.health));
  }
  function bo(e) {
    if (e === void 0) return !0;
    if (!e || typeof e != 'object') return !1;
    let t = Nr(),
      a = Object.keys(t);
    return (
      a.every((i) => typeof t[i] != 'number' || Number.isFinite(e[i])) &&
      a.every((i) => typeof t[i] != 'number' || i === 'angle' || e[i] >= 0) &&
      [e.beat, e.beats, e.attacks, e.counters, e.finishers, e.parries].every(Number.isInteger) &&
      e.beat <= 4 &&
      e.beats <= 2 &&
      e.cooldown <= 1 &&
      e.animation <= 1 &&
      e.contact <= 1 &&
      e.guard <= Si &&
      e.guardWait <= Vi &&
      e.counter <= 0.84 &&
      e.link <= 0.83 &&
      e.buffer <= 0.14 &&
      e.breathe <= 0.29 &&
      e.tired <= 0.45 &&
      e.surge <= 0.83 &&
      e.span <= 1 &&
      e.duration <= 1 &&
      e.stamina >= 0 &&
      e.stamina <= 100 &&
      typeof e.success == 'boolean' &&
      typeof e.rhythm == 'boolean' &&
      typeof e.proc == 'boolean' &&
      (e.facing === void 0 || Number.isFinite(e.facing)) &&
      ['cut', 'guard', 'weapon'].includes(e.swing) &&
      (e.queue === null || ['cut', 'guard', 'weapon'].includes(e.queue))
    );
  }
  function Do(e) {
    if (w)
      for (let t of [e, e.ally])
        t &&
          ((t.limitedSupplies = !0),
          t.duel || ((t.duel = Nr()), (t.strike = t.swing = t.recoil = t.reload = t.echoCut = 0)),
          (t.duel.queue = null),
          (t.duel.buffer = 0),
          (t.duel.facing = void 0));
  }
  function Mo(e, t) {
    return e.stamina < t ? ((e.tired = 0.45), !1) : ((e.stamina -= t), (e.breathe = 0.29), !0);
  }
  function q0(e, t, a, i) {
    if (a.facing !== void 0) return a.facing;
    let r = i === 'guard',
      n = r ? 210 : i === 'weapon' ? [160, 325, 522][t.weapon] : t.spec.radius + 18,
      d = n * n,
      s = t.aim;
    for (let o of e.enemies) {
      if (o.hp <= 0) continue;
      let l = A(o, t.hero);
      if (l > n * n) continue;
      let c = l * (r && (o.charge > 0 || o.wind > 0) ? 0.15 : 1);
      if (c >= d) continue;
      let h = i === 'weapon' && t.weapon ? 0.18 + Math.sqrt(l) / (t.weapon === 1 ? 698 : 904) : 0;
      ((s = Math.atan2(o.y + o.vy * h - t.hero.y, o.x + o.vx * h - t.hero.x)), (d = c));
    }
    if (r)
      for (let o of e.rounds) {
        if (o.caster || o.left <= 0) continue;
        let l = A(o, t.hero);
        l > 110 ** 2 || l * 0.12 >= d || ((s = Math.atan2(-o.vy, -o.vx)), (d = l * 0.12));
      }
    return s;
  }
  function Ho(e, t) {
    if (!t.hp || e.stun > 0 || e.hp <= 0 || !(e.wind > 0 || e.charge > 0)) return !1;
    let a = Math.sqrt(A(e, t.hero));
    if (e.type !== 'chief' && e.type !== 'runner') return a < e.r + 41 && e.wind <= Si;
    if (a > e.r + 20) {
      let r = Math.atan2(t.hero.y - e.y, t.hero.x - e.x) - e.angle;
      if (Math.cos(r) < 0 || Math.abs(Math.sin(r) * a) >= e.r + 20) return !1;
    }
    let i = Math.max(0, a - e.r - 20) / (e.type === 'chief' ? 421 : 348);
    return Math.max(0, e.wind) + i <= Si && (!e.charge || e.charge > i);
  }
  function jo(e, t) {
    let a = e.duel;
    return !a || a.guard <= 0 || e.dash > 0 || !e.hp || Math.cos(t - a.angle) < 0.12
      ? !1
      : (a.success ||
          ((a.success = !0),
          a.parries++,
          (a.stamina = Math.min(100, a.stamina + 42)),
          (a.guardWait = 0.32),
          (a.counter = 0.84),
          (a.cooldown = 0),
          (a.queue = null),
          (e.power = Math.min(100, e.power + 12)),
          y(e, 'spark', { x: e.hero.x + Math.cos(t) * 28, y: e.hero.y + Math.sin(t) * 28 }, 0.32, t, 2),
          e.events.push('seal')),
        !0);
  }
  function ko(e, t) {
    let a = Math.atan2(t.y - e.hero.y, t.x - e.hero.x);
    return jo(e, a)
      ? ((t.wind = t.charge = 0),
        (t.stun = t.type === 'chief' ? 0.63 : 0.97),
        (t.cooldown = 1.05),
        (t.vx = Math.cos(a) * 114),
        (t.vy = Math.sin(a) * 114),
        !0)
      : !1;
  }
  function To(e, t) {
    return jo(e, Math.atan2(-t.vy, -t.vx));
  }
  function _0(e, t) {
    let a = t.beat === 4,
      i = t.beat === 3,
      r = e.spec.radius * (a ? 1.16 : i ? 1.04 : 0.861),
      n = k(e.spec.angle + (a ? 0.69 : i ? 0.44 : -0.19), 0.8, 2.12),
      d = a ? 92 : i ? 59 : t.beat === 2 ? 31 : 25,
      s = !1;
    (e.events.push('cut'), y(e, 'cut', e.hero, i || a ? 0.293 : 0.214, t.angle, r));
    for (let o of e.enemies) {
      if (o.hp <= 0 || A(o, e.hero) > (r + 0.26 * o.r) ** 2) continue;
      let l = Math.atan2(o.y - e.hero.y, o.x - e.hero.x);
      Math.cos(l - t.angle) < Math.cos(n) ||
        ((a || (i && o.type !== 'chief')) &&
          ((o.stun = Math.max(o.stun, a ? 0.66 : 0.27)), (o.wind = o.charge = 0)),
        se(e, o, d * (t.rhythm ? 1.16 : 1), l, a ? 254 : i ? 183 : 61),
        (s = !0));
    }
    return (
      s
        ? (a && t.counters++,
          i && t.finishers++,
          (t.surge = i || a ? 0.83 : 0.32),
          (t.stamina = Math.min(100, t.stamina + (t.rhythm ? 10 : 2) + (i || a ? 8 : 0))),
          (t.beats = i || a ? 0 : t.beat),
          (t.link = t.beats ? 0.83 : 0),
          (i || a) &&
            y(
              e,
              'spark',
              { x: e.hero.x + Math.cos(t.angle) * 49, y: e.hero.y + Math.sin(t.angle) * 49 },
              0.29,
              t.angle,
            ))
        : (t.beats = t.link = 0),
      s
    );
  }
  function O0(e, t, a, i) {
    let r = i === 'cut' && a.counter > 0;
    if (((a.queue = null), !r && !Mo(a, Tt[i]))) return;
    if (
      ((a.angle = q0(e, t, a, i)),
      (t.hero.face = Math.cos(a.angle) < 0 ? -1 : 1),
      (a.swing = i),
      i === 'guard')
    ) {
      ((a.guard = Si),
        (a.guardWait = Vi),
        (a.success = !1),
        (a.cooldown = a.duration = 0.33),
        (a.animation = a.contact = t.swing = t.recoil = 0));
      return;
    }
    (a.attacks++,
      (a.guard = 0),
      (a.rhythm = i === 'cut' && mo(a, a.link + 0.14 - a.buffer)),
      (a.beat = r ? 4 : i === 'cut' ? (a.rhythm ? a.beats + 1 : 1) : 0),
      r && (a.counter = 0),
      i === 'weapon' && (a.link = a.beats = 0));
    let n = k(t.spec.period / 0.63, 0.6, 1.07),
      d = i === 'weapon' ? 1 : n,
      s = a.beat === 3 || i === 'weapon';
    ((a.duration = a.cooldown = (s ? 0.566 : r ? 0.398 : 0.39) * d),
      (a.span = a.animation = (s ? 0.46 : 0.34) * d),
      (a.contact = (s ? 0.184 : 0.117) * d),
      (t.direction = a.angle));
  }
  function es(e, t) {
    ((e.guard = Math.max(0, e.guard - t)),
      (e.guardWait = Math.max(0, e.guardWait - t)),
      (e.cooldown = Math.max(0, e.cooldown - t)),
      (e.animation = Math.max(0, e.animation - t)),
      (e.counter = Math.max(0, e.counter - t)),
      (e.breathe = Math.max(0, e.breathe - t)),
      (e.surge = Math.max(0, e.surge - t)),
      (e.tired = Math.max(0, e.tired - t)),
      e.breathe || (e.stamina = Math.min(100, e.stamina + 33 * t)),
      (e.link = Math.max(0, e.link - t)) === 0 && (e.beats = 0),
      (e.buffer = Math.max(0, e.buffer - t)) === 0 && (e.queue = null));
  }
  function Ao(e, t, a, i) {
    let r = t.duel;
    (es(r, i),
      (t.swing = Math.max(0, t.swing - i)),
      a.action &&
        ((r.queue = a.action),
        (r.buffer = 0.14),
        (r.facing = a.look ?? (Math.hypot(a.x, a.y) > 0.25 ? Math.atan2(a.y, a.x) : void 0))),
      t.hit > 0.309 &&
        ((r.contact = r.guard = r.animation = r.link = r.beats = r.counter = 0),
        (r.cooldown = Math.max(r.cooldown, 0.094))));
    let n = a.dash && t.nextDash <= 0 && Mo(r, Tt.dash),
      d = a.call && t.power >= 100 && t.shoutDelay <= 0;
    ((n || d) &&
      ((r.queue = null),
      (r.contact = r.guard = r.animation = r.link = r.beats = t.swing = t.recoil = 0),
      (r.cooldown = 0.186)),
      a.look !== void 0 && !a.x && !a.y && (t.aim = a.look));
    let o =
      (r.guard ? 0.46 : r.contact ? 0.48 : r.animation ? 0.72 : 1) / Math.max(1, Math.hypot(a.x, a.y));
    if (
      (Ri(t, { ...a, call: d, dash: n, x: a.x * o, y: a.y * o }, i),
      d && Qi(t),
      n && (t.path === 2 && t.weapon === 0 && (t.reload = 0), t.kit.gear.includes(2)))
    )
      for (let m of e.drops) m.kind === 'star' && (m.drawn = !0);
    let l = r.queue;
    l &&
      !t.dash &&
      !r.contact &&
      (r.cooldown <= 0 || (l === 'guard' && r.surge > 0)) &&
      !(l === 'weapon' && t.reload > 0) &&
      !(l === 'guard' && r.guardWait > 0) &&
      O0(e, t, r, l);
    let c = r.contact > 0 && (r.contact = Math.max(0, r.contact - i)) === 0,
      h = c && r.swing === 'weapon';
    (r.animation && r.swing === 'cut' && (t.swing = (0.26 * r.animation) / r.span),
      Ei(e, t, { ...a, look: r.angle }, i, h));
    let L = c && r.swing === 'cut' && _0(t, r);
    (r.proc && (r.surge = Math.max(r.surge, 0.45)),
      Cr(t, i, L || r.proc),
      (r.proc = !1),
      gi(t, i, r.surge > 0),
      Ui(t, i, r.surge > 0, 0));
  }
  function Ro(e, t) {
    let a = 0,
      i = () => {
        a ||
          (a = requestAnimationFrame(() => {
            ((a = 0), t.resize(innerWidth, innerHeight));
          }));
      };
    for (let r of e.querySelectorAll('canvas.panorama, canvas.wind'))
      r.addEventListener('contextrestored', i);
    return t;
  }
  var Uo = {
    odbrana: [
      ['FIRST_WATCH', 'Prva straža', 'First watch', 'Odbrani prvi put.', 'Win your first battle.'],
      [
        'NO_PASSAGE',
        'Niko ne prolazi',
        'None shall pass',
        'Završi bitku sa 20 srca.',
        'Finish with all 20 hearts.',
      ],
      ['GRAHOVO', 'Zbor', 'Muster', 'Osvoji Grahovo.', 'Clear the Grahovo chapter.'],
      [
        'ENGINEER',
        'Neimar',
        'Master builder',
        'Upotrijebi svih osam vrsta građevina u jednoj pobjedi.',
        'Win using all eight building types in one battle.',
      ],
      ['OATH', 'Zadata riječ', 'Word of honour', 'Ispuni zavjet.', 'Keep a vow.'],
      ['VUCJI_DO', 'Vučji do', 'Vučji do', 'Završi pohod iz 1876.', 'Finish the 1876 campaign.'],
      ['WEEK', 'Sedam dana', 'Seven days', 'Pobijedi u sedmičnom izazovu.', 'Win the weekly challenge.'],
      [
        'NIGHT',
        'Duga noć',
        'Long night',
        'Izdrži 15 talasa u Straži.',
        'Clear 15 waves on endless watch.',
      ],
      ['LAKE', 'Svjetionik', 'Lamplighter', 'Završi pohod na jezeru.', 'Finish Lake Skadar.'],
      ['PASS', 'Iznad oblaka', 'Above the clouds', 'Završi pohod na Durmitoru.', 'Finish Durmitor.'],
      [
        'CARTOGRAPHER',
        'Kartograf',
        'Cartographer',
        'Pobijedi na sopstvenoj karti.',
        'Win a map you designed.',
      ],
      [
        'CONSTELLATION',
        'Sazvježđe',
        'Constellation',
        'Osvoji sve 144 zvijezde.',
        'Win all 144 campaign stars.',
      ],
    ],
    katun: [
      ['FLOCK', 'Pastir', 'Shepherd', 'Napasi stado.', 'Graze your first flock.'],
      ['ASCENT', 'Izdig', 'Summer ascent', 'Stigni u katun.', 'Reach a summer pasture.'],
      ['DAIRY', 'Sirar', 'Cheesemaker', 'Napravi sir.', 'Make your first cheese.'],
      ['HEARTH', 'Ognjište', 'Hearth', 'Prezimi prvi put.', 'Survive a winter.'],
      [
        'PLANNER',
        'Neimar',
        'Village planner',
        'Postavi šest ukrasa ili zgrada.',
        'Place six buildings or decorations.',
      ],
      ['TRADER', 'Karavan', 'Caravan', 'Ispuni tri narudžbe.', 'Fill three village orders.'],
      [
        'FRIEND',
        'Dobri susjedi',
        'Good neighbours',
        'Sprijatelji se sa susjedom.',
        'Befriend a neighbour.',
      ],
      ['WEDDING', 'Svadba', 'Wedding day', 'Priredi svadbu.', 'Celebrate a wedding.'],
      [
        'SHELTER',
        'Zaklon',
        'Shelter',
        'Zaštiti imanje od nepogode.',
        'Protect a household from a disaster.',
      ],
      ['LEGACY', 'Nasljeđe', 'Legacy', 'Predaj imanje nasljedniku.', 'Pass the farm to an heir.'],
    ],
    junak: [
      ['LETTER', 'Pismo', 'Sealed letter', 'Završi prvu misiju.', 'Complete your first mission.'],
      ['SECRET', 'Tajni znak', 'Hidden mark', 'Nađi skriveni pečat.', 'Find a hidden seal.'],
      ['COMBO', 'Sloga', 'Unity', 'Spoji dva dara.', 'Combine two gifts.'],
      ['ALLIES', 'Saborci', 'Comrades', 'Pobijedi u paru.', 'Win a chapter in local co-op.'],
      ['STEEL', 'Kaljeno gvožđe', 'Honed steel', 'Razvij oružje.', 'Evolve a weapon.'],
      ['BORDER', 'Preko granice', 'Across the border', 'Završi prvu knjigu.', 'Finish the first book.'],
      ['HEROIC', 'Hrabrost', 'Valour', 'Završi junačku misiju.', 'Clear a heroic chapter.'],
      ['LAST', 'Posljednji junak', 'The last hero', 'Završi treću knjigu.', 'Finish the third book.'],
      ['DAWN', 'Zora', 'First light', 'Preživi do zore.', 'Survive until dawn.'],
      ['RETURN', 'Povratak', 'Homecoming', 'Završi posljednju knjigu.', 'Finish the final book.'],
    ],
  };
  var Bo = {
    FIRST_WATCH:
      'M10 50H54M17 49L19 23H45L47 49M22 23V18H42V23M14 18L32 8L50 18ZM25 49V39A7 7 0 0 1 39 39V49M25 26V30M39 26V30',
    NO_PASSAGE: 'M32 53Q10 42 12 15L32 9L52 15Q54 42 32 53ZM22 29L30 37L42 23',
    GRAHOVO: 'M13 47L38 10M33 19Q43 15 52 28L43 43Q34 31 24 33M13 53H51',
    ENGINEER:
      'M11 42L43 10L54 21L22 53ZM34 20L40 26M27 27L31 31M20 34L26 40M13 19L19 13L26 21M44 37L52 51L39 45',
    OATH: 'M11 26H53L49 44Q34 62 15 44ZM20 25V16Q22 10 26 16V26M26 23V11Q30 6 34 11V26M34 24V14Q39 9 42 14V26M42 24V17Q46 13 49 18V26M14 33H30L41 40',
    VUCJI_DO:
      'M12 12L26 20L38 20L52 12L49 32L41 44L32 53L23 44L15 32ZM21 29L26 32M43 29L38 32M28 42H36L32 46Z',
    WEEK: 'M12 19H52V49H12ZM12 27H52M22 13V22M42 13V22M19 34H24M30 34H35M41 34H46M19 42H24M30 42H35',
    NIGHT: 'M36 11A21 21 0 1 0 53 42A22 22 0 0 1 36 11ZM47 15V27M41 21H53',
    LAKE: 'M8 47Q14 43 20 47T32 47T44 47T56 47M23 44L27 25H37L41 44M24 25V18L32 11L40 18V25ZM11 18L17 21M53 18L47 21M32 29V34',
    PASS: 'M6 47L28 14L39 31L46 24L58 47ZM19 29L26 26L31 31L35 26M38 31L29 47M17 15L19 11M12 18L8 16',
    CARTOGRAPHER:
      'M10 15L25 11L39 16L54 11V48L39 53L25 48L10 53ZM25 11V48M39 16V53M15 35L20 30M29 29L34 35M44 26L49 21M49 26L44 21',
    CONSTELLATION:
      'M13 37L19 21L35 32L48 13L51 43L31 51ZM9 37H17M13 33V41M15 21H23M19 17V25M30 32H40M35 27V37M43 13H53M48 8V18M47 43H55M51 39V47',
    FLOCK:
      'M15 43C4 40 6 21 16 22Q19 9 32 17Q44 11 49 24M12 42Q30 51 42 39M36 24Q46 20 56 27L51 41Q38 41 36 24ZM46 28H47M18 45V51M35 45V51',
    ASCENT: 'M7 49L28 24L39 36L46 29L57 49ZM28 24V8L45 14L28 19M18 37L28 34L36 38',
    DAIRY: 'M11 32L42 14Q53 19 54 32V46H11ZM11 32H54M37 24H39M26 39H28M45 39H47',
    HEARTH: 'M10 32L32 12L54 32M15 30V51H49V30M26 51C14 37 34 38 31 24C38 29 45 44 36 51',
    PLANNER:
      'M10 50H54M12 50V33L26 20L40 33V50M22 50V39H30V50M37 27L45 19L54 29V50M8 33H41M12 16V26M7 21H17',
    TRADER: 'M9 17H17L23 39H47L53 24H19M28 23V17H44V24M25 45A4 4 0 1 0 25.1 45M44 45A4 4 0 1 0 44.1 45',
    FRIEND:
      'M9 47V39Q9 32 22 32Q34 32 34 39V47ZM16 22A6 6 0 1 0 28 22A6 6 0 1 0 16 22M36 33Q55 28 55 39V47H40M37 22A6 6 0 1 0 49 22A6 6 0 1 0 37 22',
    WEDDING:
      'M8 36A15 15 0 1 0 38 36A15 15 0 1 0 8 36M26 36A15 15 0 1 0 56 36A15 15 0 1 0 26 36M28 14L32 8L36 14',
    SHELTER:
      'M9 39L32 22L55 39M16 36V51H48V36M18 11L14 19M28 8L24 16M41 8L37 16M51 14L47 22M27 51V40H37V51',
    LEGACY:
      'M32 51V31M21 50H43M32 40L19 28M32 35L45 21M20 35C2 35 5 16 19 18Q28 1 39 15C58 11 60 32 45 32Q41 42 32 37',
    LETTER:
      'M10 17H54V47H10ZM10 17L32 36L54 17M10 47L24 31M54 47L40 31M28 34A4 4 0 1 0 36 34A4 4 0 1 0 28 34',
    SECRET: 'M9 31Q32 7 55 31Q32 55 9 31ZM24 31A8 8 0 1 0 40 31A8 8 0 1 0 24 31M32 10V14M32 48V52',
    COMBO:
      'M28 20L34 14C49 1 63 24 49 34L40 42L33 39M36 44L30 50C15 63 1 40 15 30L24 22L31 25M22 42L42 22',
    ALLIES:
      'M12 11L24 15L48 43L43 48L15 20ZM38 50L50 38M45 45L52 52M53 11L41 15L35 21M24 34L12 46L18 51L30 39M12 39L25 52M17 46L11 52',
    STEEL: 'M10 54L21 43M13 35L29 51M20 42L37 17L54 9L46 26L23 45M16 14V26M10 20H22M48 37V49M42 43H54',
    BORDER:
      'M8 44Q15 39 22 44T36 44T50 44M10 38Q32 3 54 38M18 38Q32 15 46 38M11 25V35M53 25V35M34 10H44L40 6M44 10L40 15',
    HEROIC:
      'M18 12H46V24Q46 34 32 41Q18 34 18 24ZM18 16H10Q7 33 21 32M46 16H54Q57 33 43 32M32 41V50M21 51H43M27 23L32 28L38 20',
    LAST: 'M11 50H53M16 44L23 31L30 28V21M21 21L23 15Q32 7 41 15L43 21ZM43 21L37 29L47 35L54 45M30 28L37 29M28 35L32 44L38 35',
    DAWN: 'M9 41H55M17 41A15 15 0 1 1 47 41M32 10V18M14 18L20 24M50 18L44 24M7 31L12 32M57 31L52 32M20 49H44',
    RETURN: 'M12 26L32 10L52 26V48H37M32 29H19Q9 29 9 40Q9 51 20 51H27M24 21L32 29L24 37M42 28V36',
  };
  function Jo(e, t) {
    let [a, i, r, n, d, s] = t
      ? ['#531f13', '#f9ce7d', '#9e381b', '#ce5d27', '#b47834', '#fff0bc']
      : ['#0c1821', '#83918c', '#1b303b', '#263f48', '#455c61', '#a6b6b0'];
    return `<svg class="p-die" viewBox="0 0 96 96" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <circle cx="48" cy="48" r="46" fill="${a}" stroke="${i}" stroke-width="2"/>
 <circle cx="48" cy="48" r="42" fill="${d}" stroke="${i}" stroke-width="3" stroke-dasharray="2.3 3.2"/>
 <circle cx="48" cy="48" r="38" fill="${r}" stroke="${a}" stroke-width="2"/>
 <path d="M12 48 A36 36 0 0 1 84 48 Q54 26 12 48" fill="${n}"/>
 <circle cx="48" cy="48" r="35" fill="none" stroke="${i}"/>
 <g transform="translate(16 16)" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="${Bo[e]}" stroke-width="6.4" stroke="${a}" transform="translate(0 1.25)"/>
 <path d="${Bo[e]}" stroke-width="3.5" stroke="${s}"/></g>
 </svg>`;
  }
  function ts() {
    try {
      return JSON.parse(window.Native1876?.initialState?.() ?? '{}');
    } catch {
      return {};
    }
  }
  var rt = window.game1876 ?? ts(),
    zr = rt.mirror,
    ya = new Map(),
    Ci = window.Native1876 ?? window.webkit?.messageHandlers?.native1876;
  function ke(e, t) {
    try {
      return (
        JSON.parse(ya.get(e) ?? zr?.[e] ?? (rt.namespace ? null : localStorage.getItem(e)) ?? 'null') ??
        t
      );
    } catch {
      return t;
    }
  }
  var Qo = !0;
  function Re(e, t) {
    let a = JSON.stringify(t);
    if (a === void 0) return !1;
    let i = !1;
    if (Ci && zr)
      try {
        (Ci.postMessage(JSON.stringify({ type: 'save', value: a, key: e })), (zr[e] = a), (i = !0));
      } catch {}
    if (i && rt.namespace) return (ya.delete(e), !0);
    try {
      return (localStorage.setItem((rt.namespace ?? '') + e, a), ya.delete(e), !0);
    } catch {
      return i
        ? (ya.delete(e), !0)
        : (ya.set(e, a),
          Qo && ((Qo = !1), window.dispatchEvent(new Event('mountain-storage-error'))),
          !1);
    }
  }
  var as = ke('1876.language', 'cnr'),
    De = as === 'en',
    p = (e, t) => (De ? t : e);
  function is(e) {
    return (
      Array.isArray(e) &&
      e.length === 4 &&
      e.every((t) => typeof t == 'number' && Number.isFinite(t) && t >= 0)
    );
  }
  var tl = is(rt.safeArea) ? rt.safeArea : void 0;
  var al = ke('1876.cameraSpace', !1) === !0;
  var Y = (e) => e[De ? 1 : 0],
    nt = (e) =>
      e
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;'),
    il = new Set(rt.owned ?? []);
  var rl = rt.store === !0,
    nl = rt.service?.replace(/\/$/, '') ?? '';
  var dl = ke('1876.haptic', !0);
  function rs(e, t = '') {
    Ci?.postMessage(JSON.stringify({ type: e, value: t }));
  }
  var go = !1;
  var ns = () => '1876.view:' + Io,
    vi = (e = 'menu') => {
      if (go) return;
      let t = De ? 'cnr' : 'en';
      Re('1876.language', t) &&
        ((go = !0),
        window.dispatchEvent(new Event('mountain-suspend')),
        Io && Re(ns(), { target: t, view: e, at: Date.now() }),
        Ci ? rs('reload') : location.reload());
    };
  var Io;
  var ds = [
      ['KeyW', 'Gore', 'Up'],
      ['KeyA', 'Lijevo', 'Left'],
      ['KeyS', 'Dolje', 'Down'],
      ['KeyD', 'Desno', 'Right'],
    ],
    os = ['KeyH', 'Sakrij trake', 'Hide interface'];
  var _r = [
      ...ds.map(([e, t, a]) => [e, '1 · ' + t, '1 · ' + a]),
      ['Space', '1 · Juriš', '1 · Dash'],
      ['KeyE', '1 · Poklič', '1 · Rally'],
      ['ArrowUp', '2 · Gore', '2 · Up'],
      ['ArrowLeft', '2 · Lijevo', '2 · Left'],
      ['ArrowDown', '2 · Dolje', '2 · Down'],
      ['ArrowRight', '2 · Desno', '2 · Right'],
      ['ShiftRight', '2 · Juriš', '2 · Dash'],
      ['Enter', '2 · Poklič', '2 · Rally'],
      ['KeyM', 'Karta', 'Map'],
      ['KeyP', 'Predah', 'Pause'],
      ['KeyR', 'Zamijeni darove', 'Redraw gifts'],
      os,
    ],
    Eo = typeof __DIORAMA__ < 'u' && __DIORAMA__ && !0;
  if (Eo)
    for (let [e, t] of [
      ['KeyJ', 'KeyK', 'KeyL'],
      ['Comma', 'Period', 'Slash'],
    ].entries()) {
      let a = e + 1 + ' · ';
      _r.push(
        [t[0], a + 'Udarac', a + 'Strike'],
        [t[1], a + 'Pariranje', a + 'Parry'],
        [t[2], a + 'Oružje', a + 'Weapon'],
      );
    }
  var dt = _r.map(([e]) => e),
    ss = Object.fromEntries(dt.map((e) => [e, e])),
    qr = {
      Space: 'Space',
      ArrowUp: '↑',
      ArrowDown: '↓',
      ArrowLeft: '←',
      ArrowRight: '→',
      ShiftRight: 'R Shift',
      Enter: 'Enter',
      Comma: ',',
      Period: '.',
      Slash: '/',
    },
    Xi = (e) => /^(Key[A-Z]|Space)$/.test(e) || dt.includes(e),
    So = () => ({ ...ss }),
    Vo = 'pc.shortcuts';
  function ls() {
    let e = ke(Vo, {});
    if (Eo) {
      let a = new Set(Object.values(e));
      for (let i of dt.slice(-6))
        if (!(i in e)) {
          let r = [i, ...'UIOTYGBNZXCV'.split('').map((n) => 'Key' + n)].find((n) => !a.has(n));
          r && ((e[i] = r), a.add(r));
        }
    }
    let t = dt.map((a) => e[a]);
    return t.some((a) => typeof a != 'string' || !Xi(a)) || new Set(t).size !== dt.length
      ? So()
      : Object.fromEntries(dt.map((a) => [a, e[a]]));
  }
  var Ye = ls(),
    Zo = () => new Map(Object.entries(Ye).map(([e, t]) => [t, e])),
    Or = Zo(),
    Ya = (e) => Or.get(e) ?? (dt.includes(e) ? '' : e),
    Fe = (e) => qr[Ye[e] ?? e] ?? (Ye[e] ?? e).replace(/^Key/, ''),
    ge = (e) =>
      e.replace(/\b(WASD|Space|Razmak|R Shift|Enter|[A-Z])\b|[↑←↓→]/gu, (t) => {
        if (t === 'WASD') {
          let i = [...t].map((r) => Fe('Key' + r));
          return i.join(i.some((r) => r.length > 1) ? ' ' : '');
        }
        let a = t === 'Razmak' ? 'Space' : (Object.keys(qr).find((i) => qr[i] === t) ?? 'Key' + t);
        return dt.includes(a) && Ye[a] !== a ? Fe(a) : t;
      }),
    Co = () => _r.map(([e, t, a]) => ({ code: e, name: p(t, a), cap: Fe(e), changed: Ye[e] !== e }));
  function vo() {
    ((Or = Zo()), Re(Vo, Ye));
    for (let e of document.querySelectorAll('kbd[data-legend]')) e.textContent = ge(e.dataset.legend);
  }
  function Xo(e, t) {
    if (!dt.includes(e) || !Xi(t)) return !1;
    let a = Or.get(t);
    return (a === e || (a && (Ye[a] = Ye[e]), (Ye[e] = t), vo()), !0);
  }
  function yo() {
    ((Ye = So()), vo());
  }
  var cs = {
    sound:
      '<path d="M4 12h5l7-6v20l-7-6H4z" fill="currentColor"/><path d="M21 11q5 5 0 10M25 7q9 9 0 18"/>',
    music:
      '<path d="M11 24V8l15-4v16M11 12l15-4"/><g fill="currentColor"><ellipse cx="7.5" cy="24.2" rx="3.8" ry="3.1"/><ellipse cx="22.5" cy="20.2" rx="3.8" ry="3.1"/></g>',
    mute: '<path d="M4 12h5l7-6v20l-7-6H4z" fill="currentColor"/><path d="m22 12 7 8m0-8-7 8"/>',
    fullscreen: '<path d="M5 12V5h7m8 0h7v7m0 8v7h-7m-8 0H5v-7"/>',
    collapse: '<path d="M12 5v7H5m22 0h-7V5m0 22v-7h7M5 20h7v7"/>',
    map: '<path d="m3 8 9-4 9 4 8-4v20l-8 4-9-4-9 4ZM12 4v20m9-16v20"/><path stroke-dasharray="1 3" d="M6 20q9-10 11-5t8-2"/><path d="m23 10 3 3m0-3-3 3"/>',
    book: '<path d="M16 9Q11 5 3 6v19q8-1 13 2 5-3 13-2V6q-8-1-13 3v18Z"/><path d="M7 11q3-.2 5 1m-5 3q3-.2 5 1m-5 3q3-.2 5 1m8-8q2-1 5-1m-5 5q2-1 5-1m-5 5q2-1 5-1" stroke-width="1.4"/>',
    gamepad:
      '<path d="M9 7h14q4 0 5 7l2 9q0 5-4 4l-6-6h-8l-6 6q-4 1-4-4l2-9q1-7 5-7Z"/><path d="M7 14h6m-3-3v6"/><circle cx="21" cy="16" r="1.2" fill="currentColor"/><circle cx="24" cy="12" r="1.2" fill="currentColor"/>',
    play: '<path fill="currentColor" stroke-width="1" d="M7 4Q7 2 10 3l19 12q2 1 0 2L10 29q-3 2-3-1Z"/>',
    check: '<path d="m5 16 7 7L27 8" stroke-width="3.5"/>',
    lock: '<rect x="7" y="14" width="18" height="14" rx="2"/><path d="M10 14V9a6 6 0 0 1 12 0v5m-6 5v3"/>',
    close: '<path d="m7 7 18 18M25 7 7 25" stroke-width="2.6"/>',
    restart: '<path d="M6 9a11.8 11.8 0 1 1-1.5 11M5 3v8h8" stroke-width="2.8"/>',
    home: '<path d="M3 15 16 4l13 11m-23-2v15h7v-9h6v9h7V13"/>',
    pause: '<path fill="currentColor" stroke="none" d="M7 5h6v22H7zM19 5h6v22h-6z"/>',
    next: '<path d="M4 16h23m-9-9 9 9-9 9" stroke-width="2.8"/>',
    prev: '<path d="M28 16H5m9-9-9 9 9 9" stroke-width="2.8"/>',
    heart:
      '<path stroke-width="1.5" d="M16 28 4 16C-4 5 10 0 16 10 22 0 36 5 28 16Z" fill="currentColor"/>',
    star: '<path fill="currentColor" stroke-width="1" d="m16 1 4 10 11 1-8.5 7.3L25.2 30 16 24l-9.2 6 2.7-10.7L1 12l11-1z"/>',
    seal: '<circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="10" stroke-width="1.2"/><path fill="currentColor" stroke="none" d="M12 9h8l-2 5 5-2v8l-5-2 2 5h-8l2-5-5 2v-8l5 2z"/>',
    flag: '<path d="M6 29V4m0 2c7-6 12 5 21-1v15c-9 6-14-5-21 1"/><path d="M16 10v7m-3-4 6 1"/>',
    attack:
      '<path d="M10 20 24 5l6-2-2 6-15 14z" fill="currentColor" stroke-width="1.4"/><path d="M6 17l10 10M5 28l6-6m-8 4 4 4" stroke-width="2.7"/><path d="M16 4C10 4 4 9 3 15" stroke-width="1.4"/>',
    jump: '<path fill="currentColor" stroke-width="1" d="M2 18 16 3l14 15-11-5v11h-6V13Z"/><path d="M10 28h12" stroke-width="2.8"/>',
    dash: '<path fill="currentColor" stroke-width="1" d="m3 5 14 11L3 27l6-11zm13 0 14 11-14 11 6-11z"/>',
    target:
      '<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="7"/><circle cx="16" cy="16" r="2" fill="currentColor"/>',
    clock: '<circle cx="16" cy="16" r="12"/><path d="M16 9v8l5 3"/>',
    leaf: '<path fill="currentColor" d="M5 25Q-1 8 27 3q2 24-19 24l13-17Z" stroke="none"/>',
    exit: '<path d="M14 5H5v22h9m-3-11h17m-7-7 7 7-7 7"/>',
  };
  function v(e) {
    return `<svg class="icon" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">${cs[e]}</svg>`;
  }
  function en() {
    let e = C(1876),
      t = (i, r) => Math.round(i + e() * r),
      a = '';
    for (let i = 0; i < 37; i++) {
      let r = t(8, 78),
        n = t(1, 9),
        d = t(4, 46),
        s = t(321, 47);
      a += `M${d} ${r}l${t(3, 25)} ${-n / 2}L${s} ${r - 3}l-${t(6, 35)} ${n}L${d + 8} ${r + n / 2}Z`;
    }
    return `<svg viewBox="0 0 370 100" preserveAspectRatio="none" class="ink" aria-hidden="true">
    <path d="M21 8L307 4L350 12L330 38L352 48L319 85L35 90L14 82L34 53L20 44L39 22Z${a}" fill="currentColor" fill-rule="nonzero"/>
    <path d="M13 10L132 5L263 6L315 2L337 6L144 7ZM8 89L122 91L327 86L293 91L77 95ZM48 97L202 94L159 97Z" fill="currentColor"/>
    <path d="M48 14L327 11M31 83L296 79L327 80" fill="none" stroke="#ffcc79" opacity=".5" stroke-width="1.1"/>
    <path d="M38 47l6-4 5 4-5 4ZM316 46l6-4 5 4-5 4Z" fill="#fada97"/>
  </svg>`;
  }
  function tn(e, t, a = 'play') {
    return `<button class="primary" data-action="${e}">${en()}<span>${v(a)}${t}</span></button>`;
  }
  function an(e, t, a) {
    return `<button class="tool" data-action="${e}" aria-label="${t}" title="${t}">${v(a)}</button>`;
  }
  var V = (e, t = document) => t.querySelector(e);
  var Yi = (e) => `<kbd data-legend="${nt(e)}">${nt(ge(e))}</kbd>`,
    Ue = (e) => (e ? ` data-tip="${nt(e)}"` : '');
  function F(e, t, a = '', i = '', r = !1) {
    return `<button type="button" data-pc="${nt(e)}" class="p-btn ${a.replace('primary', 'p-primary')}"${Ue(i)}${r ? ' disabled' : ''}>${t}</button>`;
  }
  function st(e, t, a, i = '') {
    return `<button type="button" data-pc="${e}" class="p-tool ${i}" aria-label="${nt(a)}"${Ue(a)}>${v(t)}</button>`;
  }
  var ee = (e, t) => v(e) + '<span>' + t + '</span>',
    sn = () =>
      F(
        'language',
        De ? 'Crnogorski' : 'English',
        'small p-text',
        p('Promijeni jezik', 'Change language'),
      );
  var ln = () => (Ct.connected ? (Ct.cloud ? 'Steam Cloud' : 'Steam') : p('Na računaru', 'Local save')),
    Ka = Uo.junak,
    La = ke('pc.medals', {}),
    Ee = {
      music: 70,
      effects: 85,
      motion: !matchMedia('(prefers-reduced-motion:reduce)').matches,
      ...ke('pc.prefs', {}),
    },
    Fi = () => !Ee.motion,
    Ko = () => Re('pc.prefs', Ee),
    cn = () => Ka.filter((e) => La[e[0]]).length + '/' + Ka.length,
    yi = 0,
    xe,
    re,
    ot,
    rn = null,
    Ga = '',
    nn = () => {},
    dn = () => {},
    Go = () => vi('menu'),
    Yo = () => {},
    Fa = [];
  function wo() {
    if (!Fa.length) {
      yi = 0;
      return;
    }
    let e = V('#p-notice');
    ((e.textContent = Fa.shift()),
      e.classList.add('alive'),
      (yi = window.setTimeout(() => {
        (e.classList.remove('alive'), (yi = window.setTimeout(wo, 200)));
      }, 2450)));
  }
  function Ie(e) {
    !e || Fa.at(-1) === e || (Fa.length < 5 && Fa.push(e), yi || wo());
  }
  function Wo(e) {
    if (La[e]) return;
    let t = Ka.find((a) => a[0] === e);
    if (!t) throw Error('Unknown medal ' + e);
    ((La[e] = Date.now()),
      Re('pc.medals', La),
      window.highlands?.unlock(e),
      Ie('✦ ' + p('Odlikovanje', 'Achievement') + '  ·  ' + t[De ? 2 : 1]));
  }
  var Se = () => !!re?.open;
  function Ke() {
    if (!re.open) return;
    ((Ga = ''),
      xe && ((xe.hidden = !0), document.body.append(xe)),
      document.body.append(V('#p-notice')),
      re.close(),
      (re.innerHTML = ''));
    let e = nn;
    ((nn = () => {}), e(), rn?.focus({ preventScroll: !0 }), (rn = null));
  }
  function Te(e, t, a = !1, i) {
    (re.open || (rn = document.activeElement),
      (Ga = ''),
      i && (nn = i),
      (re.className = 'p-pane' + (a ? ' compact' : '')));
    let r = V('#p-notice');
    (xe && (xe.hidden = !0),
      (re.innerHTML = `<header class="p-title"><h2 id="p-heading">${e}</h2>${st('closeDesk', 'close', p('Zatvori', 'Close') + ' · Esc')}</header><div class="p-inside">${t}</div>`),
      re.append(r),
      xe && re.append(xe),
      re.open || re.showModal(),
      xe && (xe.hidden = !0),
      (re.scrollTop = 0));
  }
  function on() {
    ((ot.effectsVolume = Ee.effects / 100),
      (ot.musicVolume = Ee.music / 100),
      ot.level(),
      document.documentElement.classList.toggle('p-still', !Ee.motion));
  }
  function hs() {
    Te(
      p('Odlikovanja', 'Achievements') + '   ·   ' + cn(),
      `<div class="p-medals">${Ka.map(([e, t, a, i, r]) => {
        let n = La[e];
        return `<article class="p-medal ${n ? 'won' : ''}">${Jo(e, !!n)}<div><b>${p(t, a)}</b><span>${p(i, r)}</span></div></article>`;
      }).join('')}</div>`,
    );
  }
  function Fo(e, t) {
    return `<label class="p-slider"><b>${t}</b><input aria-label="${t}" type="range" min="0" max="100" step="5" value="${Ee[e]}" data-level="${e}"><output>${Ee[e]}%</output></label>`;
  }
  function xa(e = '', t = '') {
    let a = re.querySelector('.p-bindings')?.parentElement?.scrollTop ?? 0,
      i = p('Pritisni taster', 'Press a key'),
      r = p(
        'Izaberi komandu i pritisni slovo ili razmak. Zauzeti tasteri mijenjaju mjesta. Esc prekida izmjenu.',
        'Select an action, then press a letter or Space. Assigned keys swap places. Esc cancels an edit.',
      ),
      n = Co()
        .map(
          ({ code: o, name: l, cap: c, changed: h }) =>
            `<div><span>${l}</span>${F('remap:' + o, o === e ? i : c, 'small ' + (o === e ? 'brass' : h ? 'chosen' : ''))}</div>`,
        )
        .join('');
    (Te(
      p('Tastatura', 'Keyboard controls'),
      `<p class="p-sub">${r}</p><section class="p-bindings">${n}</section>
  <div class="p-strip p-bindnav">${F('defaults', p('Početne komande', 'Restore defaults'), 'small')}${F('settings', p('Nazad', 'Back'), 'primary small')}</div>`,
    ),
      (Ga = e));
    let d = t || e,
      s = V('.p-inside', re);
    ((s.scrollTop = a),
      d && re.querySelector('[data-pc="remap:' + d + '"]')?.focus({ preventScroll: !0 }));
  }
  function xo() {
    let e = (t, a) => `<div class="p-choice"><b>${t}</b>${a}</div>`;
    Te(
      p('Podešavanja', 'Settings'),
      e(p('Jezik', 'Language'), sn()) +
        e(p('Tastatura', 'Keyboard'), F('bindings', p('Podesi', 'Remap keys'), 'small')) +
        Fo('music', p('Muzika', 'Music')) +
        Fo('effects', p('Zvučni efekti', 'Sound effects')) +
        e(p('Cijeli ekran', 'Fullscreen'), F('screen', v('fullscreen') + ' F11', 'small')) +
        e(
          p('Animacije menija', 'Menu animations'),
          F('motion', Ee.motion ? p('Da', 'On') : p('Ne', 'Off'), 'small'),
        ) +
        e(
          p('Zasluge i licence', 'Credits and licenses'),
          F('legal', v('book') + ' ' + p('Otvori', 'Open'), 'small'),
        ) +
        `<p class="p-sub">${ln()}  ·  ${p('Napredak se čuva automatski.', 'Progress saves automatically.')}  ·  v1.1.0</p>`,
      !0,
    );
  }
  function Ls() {
    Te(
      p('Zasluge', 'Credits'),
      `<p class="p-gold">Crna Gora · Montenegro 1876</p>
    <p>© 2026 Stevan Bogosavljević</p>
    <p>${p('Izmišljene priče i junaci nadahnuti istorijom Crne Gore. Muzika i efekti su nastali uz pomoć alata Google Lyria.', 'Fictional stories and characters inspired by Montenegrin history. Music and sound effects created with Google Lyria.')}</p>
    <p>${p('Igra radi bez mreže. Sačuvane igre ostaju na računaru. Kada je Steam povezan i sinhronizacija dozvoljena, sačuvane igre koristi i Steam Cloud.', 'Play is available offline. Saves stay on your PC. When Steam is connected and syncing is enabled, Steam Cloud also stores saves.')}</p>
    <details><summary>${p('Licence', 'Licenses')}</summary><pre>${nt(
      V('#game-license').textContent +
        `
` +
        V('#font-licenses').textContent,
    )}</pre></details>
    ${F('settings', p('Nazad', 'Back'), 'small')}`,
    );
  }
  function No() {
    let e = window.highlands;
    e
      ? e.setWindow('toggle')
      : document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement
            .requestFullscreen()
            .catch(() => Ie(p('Cijeli ekran nije dostupan.', 'Fullscreen unavailable.')));
  }
  function us(e) {
    switch (e) {
      case 'language':
        Go();
        break;
      case 'settings':
        xo();
        break;
      case 'bindings':
        xa();
        break;
      case 'defaults':
        (yo(), xa());
        break;
      case 'motion':
        ((Ee.motion = !Ee.motion), Ko(), on(), xo());
        break;
      case 'screen':
        No();
        break;
      case 'legal':
        Ls();
        break;
      case 'achievements':
        hs();
        break;
      case 'closeDesk':
        Ke();
        break;
      case 'wishlist':
        Ct.store && window.highlands?.setWindow('store');
        break;
      case 'quit':
        window.highlands && (dn(), window.highlands.setWindow('quit'));
        break;
      default:
        if (e.startsWith('remap:')) {
          xa(e.slice(6));
          break;
        }
        return !1;
    }
    return !0;
  }
  var ua = () => (window.highlands ? F('quit', ee('exit', p('Izađi', 'Quit')), 'p-text small') : ''),
    zo = () =>
      Ct.store
        ? F('wishlist', ee('star', p('Dodaj na Steam listu želja', 'Wishlist on Steam')), 'primary')
        : '';
  function fs() {
    let e = (xe = document.createElement('div'));
    ((e.id = 'p-hint'), (e.hidden = !0), document.body.append(e));
    let t = null;
    function a(n, d) {
      if (e.hidden) return;
      let s = t?.closest('[data-hints-left]'),
        o = s ? s.getBoundingClientRect().left - e.offsetWidth - 14 : n + 15;
      ((e.style.left = Math.max(8, Math.min(innerWidth - e.offsetWidth - 12, o)) + 'px'),
        (e.style.top =
          Math.max(8, d + e.offsetHeight + 28 > innerHeight ? d - e.offsetHeight - 13 : d + 21) + 'px'));
    }
    function i(n) {
      if (
        ((t = n.target?.closest?.('[data-tip]')), !t || (re.open && !re.contains(t)) || !t.dataset.tip)
      ) {
        e.hidden = !0;
        return;
      }
      ((e.textContent = t.dataset.tip.replace(/(^| · )([FM])(?= · |$)/, (s, o, l) => o + ge(l))),
        (e.hidden = !1));
      let d = t.getBoundingClientRect();
      n instanceof MouseEvent ? a(n.clientX, n.clientY) : a(d.left, d.bottom);
    }
    (document.addEventListener('pointerover', i),
      document.addEventListener('focusin', i),
      document.addEventListener('pointermove', (n) => {
        e.hidden || a(n.clientX, n.clientY);
      }));
    let r = () => {
      e.hidden = !0;
    };
    for (let n of ['pointerdown', 'pointerleave', 'wheel', 'keydown', 'focusout'])
      document.addEventListener(n, r, !0);
    new MutationObserver(() => {
      !e.hidden && !t?.isConnected && r();
    }).observe(document.body, { childList: !0, subtree: !0 });
  }
  function qo(e, t) {
    if (
      ((ot = e),
      (dn = t.suspend),
      t.language && (Go = t.language),
      t.help && (Yo = t.help),
      document.body.insertAdjacentHTML(
        'beforeend',
        '<dialog id="p-modal" aria-labelledby="p-heading"></dialog><div id="p-notice" role="status"></div>',
      ),
      (re = V('#p-modal')),
      on(),
      Ct.connected)
    )
      for (let [a] of Ka) La[a] && window.highlands?.unlock(a);
    ((re.oncancel = (a) => {
      (a.preventDefault(), Ke());
    }),
      re.addEventListener('input', (a) => {
        let i = a.target,
          r = i.dataset.level;
        (r === 'music' || r === 'effects') &&
          ((Ee[r] = i.valueAsNumber), (i.nextElementSibling.textContent = i.value + '%'), on(), Ko());
      }),
      re.addEventListener('change', () => ot.tap()),
      document.addEventListener('click', (a) => {
        let i = a.target?.closest('button[data-pc]');
        if (!i || i.disabled) return;
        let r = i.dataset.pc;
        (ot.unlock(), ot.tap(), us(r) || t.command(r, i));
      }),
      window.addEventListener(
        'keydown',
        (a) => {
          if (re.open && Ga) {
            if ((a.preventDefault(), a.stopImmediatePropagation(), a.repeat)) return;
            let i = Ga;
            if (a.code === 'Escape') {
              xa('', i);
              return;
            }
            if (a.ctrlKey || a.metaKey || a.altKey || !Xi(a.code)) {
              Ie(p('Upotrijebi slovo ili razmak.', 'Use a letter or Space.'));
              return;
            }
            Xo(i, a.code) && (xa('', i), ot.tap());
            return;
          }
          if (a.code === 'F11' || (a.altKey && a.code === 'Enter')) {
            (a.preventDefault(), a.repeat || No());
            return;
          }
          if (re.open) {
            (a.key === 'Escape' && (a.preventDefault(), Ke()), a.stopImmediatePropagation());
            return;
          }
          a.code === 'F1' && (a.preventDefault(), a.repeat || Yo());
        },
        !0,
      ),
      window.addEventListener('pointerdown', () => ot.unlock(), { passive: !0 }),
      window.addEventListener('beforeunload', dn),
      window.addEventListener('pc-alert', (a) => {
        let { detail: i } = a;
        if (i === 'overlay')
          return Ie(p('Steam prikaz nije dostupan.', 'The Steam overlay is unavailable.'));
        Ie(
          i === 'cloud'
            ? p(
                'Napredak je sačuvan samo na ovom računaru.',
                'Progress was saved on this computer only.',
              )
            : p('Provjeri slobodan prostor za čuvanje.', 'Could not save. Check available disk space.'),
        );
      }),
      Ct.recovery && Ie(p('Obnovljena je rezervna kopija.', 'Recovered a backup save.')),
      fs());
  }
  var xi = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 0 160 120" xmlns:xlink="http://www.w3.org/1999/xlink" fill="#18272c" aria-hidden="true">
  <defs>
    <g id="eagle-half">
      <path d="M-1 52Q-1 41 10 35L16 32L11 30L6 31L10 26L4 27L15 21L25 24Q32 20 34 30L27 28L24 27L20 29L25 32L36 34L29 36L19 34L21 37L13 38L21 41L12 42L16 48L25 43L30 35L38 30L35 25L44 28Q58 27 73 12L72 19Q70 25 50 35L64 30L78 22L75 30Q69 36 54 40L66 39L80 33L77 40L55 48L77 45L73 52L53 55L73 57L69 63L49 61L66 67L60 72L42 65L55 76L48 79L33 68L38 77L29 72L21 78L12 74L0 94Z"/>
      <path d="M8 79L14 75L21 84L31 87L36 84L44 87L38 89L43 94L38 93L36 98L33 91L26 94L27 90L14 89Z"/>
      <path d="M7 75Q10 93 25 98L36 103L25 105L15 101L22 112L10 109L0 120L-2 77Z"/>
      <path d="M9 20L7 15L12 13L16 17L20 14L24 17L28 14L26 21L17 20Z"/>
      <path fill="#f7deaf" d="M17 24L22 25L19 27ZM34 42L45 36L35 45L32 52L38 49L32 57L27 55L22 60L24 54L30 50ZM44 44L40 51L52 44L42 54L47 56L39 57L35 61L34 56ZM17 55L22 52L16 63L19 70L14 68ZM8 92L17 101L10 98ZM5 100L8 106L4 110Z"/>
    </g>
  </defs>
  <use xlink:href="#eagle-half"/><use xlink:href="#eagle-half" transform="scale(-1 1)"/>
  <path d="M-5 16L-8 8L-4 11L0 7L4 11L8 8L5 16ZM-1 0H1V3H4V5H1V10H-1V5H-4V3H-1Z"/>
  <path fill="#f7deaf" d="M-11 51H11V67L0 76L-11 67Z"/>
  <path d="M-4 54H4L2 60L8 57V65L2 62L4 69H-4L-2 62L-8 65V57L-2 60Z"/>
</svg>
`;
  var ms =
      '<svg viewBox="0 0 32 32" class="icon" stroke="currentColor" fill="none" stroke-width="2.5"><circle cx="16" cy="16" r="5"/><circle cx="16" cy="16" r="11"/><path d="M16 1V6M16 26V31M1 16H6M26 16H31M5 5L9 9M23 23L27 27M5 27L9 23M23 9L27 5" stroke-width="4"/></svg>',
    _o = (e) =>
      `<canvas class="panorama"></canvas><div class="portrait">${e}</div><canvas class="wind"></canvas>`;
  function Oo(e) {
    return `<div class="p-tint"></div>
    <div class="p-imprint"><div class="p-emblem">${xi}</div>
    <h1 aria-label="${nt(e.brand)}">${e.logo}</h1>
    <div class="p-year">${p('Crna Gora', 'Montenegro')} <em>✦</em> 1876</div>
    </div>
    <div class="p-launch">
      <button class="primary" data-pc="begin">${en()}<span>${v('play')} ${e.cta}</span></button>
      ${e.subtitle ? `<div class="p-byline">${e.subtitle}</div>` : ''}
      <div class="p-deck">${e.menu}${F('help', ee('book', p('Vodič', 'Guide')), 'p-text', 'F1')}</div>
    </div>
    <div class="p-utils">${sn()}${st('screen', 'fullscreen', p('Cijeli ekran', 'Fullscreen') + ' · F11')}
      <button class="p-tool" data-pc="settings" aria-label="${p('Podešavanja', 'Settings')}"${Ue(p('Podešavanja', 'Settings'))}>${ms}</button></div>
    <div class="p-homefoot"><div class="p-strip">${F('achievements', ee('seal', p('Odlikovanja', 'Achievements') + '  ' + cn()), 'p-text small')}${ua()}</div><small>${ln()}   ·   v1.1.0</small></div>`;
  }
  function Ve(e, t, a = 1) {
    let i = document.createElement('canvas');
    ((i.width = Math.ceil(e * a)), (i.height = Math.ceil(t * a)));
    let r = i.getContext('2d');
    return (r.scale(a, a), r);
  }
  function j(e, t, a, i = !0) {
    (e.beginPath(), e.moveTo(a[0], a[1]));
    for (let r = 2; r < a.length; r += 2) e.lineTo(a[r], a[r + 1]);
    i ? ((e.fillStyle = t), e.fill()) : ((e.strokeStyle = t), e.stroke());
  }
  function M(e, t, a, i, r, n, d = 0) {
    ((e.fillStyle = t),
      e.beginPath(),
      e.ellipse(a, i, Math.max(0, r), Math.max(0, n), d, 0, N),
      e.fill());
  }
  function fa(e, t, a, i) {
    let r = e.createLinearGradient(0, t, 0, a);
    return (i.forEach((n, d) => r.addColorStop(d / (i.length - 1), n)), r);
  }
  function Kt(e, t, a, i, r, n = 0.3) {
    let d = C(r);
    ((e.fillStyle = fa(e, 0, a, i)), e.fillRect(0, 0, t, a), e.save());
    for (let s = 0; s < 25; s++) {
      let o = (d() * 1.2 - 0.1) * t,
        l = (d() * 0.64 - 0.04) * a,
        c = (0.08 + d() * 0.24) * t,
        h = c * (0.025 + 0.13 * d()),
        L = d() < 0.35 ? '#9c6951' : '#fff6d0';
      for (let m = 0; m < 22; m++) {
        let u = d() * 2 - 1,
          f = o + u * c,
          $ = l - h * (1 - u * u) * d() - 6 * u,
          P = (0.15 + d() * 0.8) * c;
        ((e.globalAlpha = n * (0.02 + 0.21 * d())),
          j(e, L, [
            f - P,
            $ + 6,
            f - P * 0.45,
            $,
            f,
            $ - d() * h * 0.7,
            f + P,
            $ - 4,
            f + P * 0.1,
            $ + d() * 5,
          ]));
      }
    }
    e.restore();
  }
  function Gt(e, t, a, i, r, n) {
    let d = e.createRadialGradient(t, a, 0, t, a, 2.25 * i);
    (d.addColorStop(0, n),
      d.addColorStop(1, n.slice(0, 7) + '00'),
      (e.fillStyle = d),
      e.fillRect(t - 2.25 * i, a - 2.25 * i, i * 4.5, i * 4.5),
      M(e, r, t, a, i, i));
  }
  function Le(e, t, a, i, r, n, d) {
    let s = i * (n() - 0.5) * 0.17;
    j(e, r, [t - 0.024 * i, a, t + s, a - i, t + 0.03 * i, a]);
    for (let o = 0; o < 8; o++) {
      let l = o / 10,
        c = t + s * (1 - l),
        h = a - i + i * l,
        L = (0.07 + 0.23 * l) * i * (0.66 + n() * 0.45),
        m = L * (0.69 + 0.52 * n());
      (j(e, r, [
        c,
        h,
        c - L * 0.65,
        h + i * 0.14,
        c - L * 0.46,
        h + i * 0.13,
        c - L,
        h + i * 0.2,
        c - L * 0.45,
        h + i * 0.18,
        c - L * 0.64,
        h + i * 0.23,
        c,
        h + i * 0.19,
        c + m,
        h + i * 0.215,
        c + m * 0.75,
        h + i * 0.156,
        c + m * 0.88,
        h + i * 0.174,
      ]),
        d &&
          j(e, d, [
            c,
            h + 0.025 * i,
            c - L,
            h + 0.2 * i,
            c - L * 0.4,
            h + 0.14 * i,
            c - L * 0.5,
            h + 0.174 * i,
            c - L * 0.02,
            h + 0.136 * i,
          ]));
    }
  }
  function me(e, t, a, i, r, n, d) {
    let s = t + i * (0.12 + d() * 0.3),
      o = t + i * (0.46 + d() * 0.35);
    (j(e, n[0], [
      t,
      a,
      s,
      a - r * 0.86,
      o,
      a - r,
      t + i * 0.93,
      a - r * 0.61,
      t + i,
      a,
      t + i * 0.52,
      a + r * 0.1,
    ]),
      j(e, n[1], [
        t,
        a,
        s,
        a - r * 0.87,
        o,
        a - r,
        t + i * 0.35,
        a - r * 0.4,
        t + i * 0.4,
        a - r * 0.42,
        t + i * 0.24,
        a - r * 0.15,
        t + i * 0.13,
        a - r * 0.19,
      ]),
      j(e, n[2], [
        s,
        a - r * 0.86,
        o,
        a - r,
        t + i * 0.93,
        a - r * 0.61,
        o - i * 0.07,
        a - r * 0.76,
        t + i * 0.27,
        a - r * 0.65,
      ]),
      j(e, n[2], [t + i * 0.39, a - r * 0.19, o, a - r * 0.72, t + i * 0.51, a - r * 0.38]));
  }
  function Be(e, t, a) {
    let i = C(a),
      r = [e[0]],
      n = ([d, s], [o, l], c) => {
        if (o - d < 4) {
          r.push([o, l]);
          return;
        }
        let h = 0.4 + i() * 0.2,
          L = [S(d, o, h), S(s, l, h) + (i() - 0.5) * c];
        (n([d, s], L, c * 0.61), n(L, [o, l], c * 0.61));
      };
    for (let d = 1; d < e.length; d++) n(e[d - 1], e[d], t);
    return r;
  }
  function wt(e, t) {
    let a = 0,
      i = e.length - 1;
    for (; i - a > 1;) {
      let o = (a + i) >> 1;
      e[o][0] <= t ? (a = o) : (i = o);
    }
    let [r, n] = e[a],
      [d, s] = e[i];
    return S(n, s, k((t - r) / (d - r)));
  }
  function Wt(e, t, a, i, r, n = 1) {
    let [d, s, o, l] = i,
      c = C(r),
      h = t.at(-1)[0];
    (e.save(), e.beginPath(), e.moveTo(t[0][0], a));
    for (let [L, m] of t) e.lineTo(L, m);
    (e.lineTo(h, a), e.closePath(), (e.fillStyle = d), e.fill(), e.clip());
    for (let L = 0; L < t.length - 2; L += 3) {
      let [m, u] = t[L],
        f = Math.min(t.length - 1, L + 3 + ((c() * 22) | 0)),
        $ = (t[f][0] - m) * (0.68 + c() * 2) * n,
        P = t[f][1] > u ? 1 : -1,
        D = m + $ * P,
        B = t.slice(L, f + 1).flat(),
        R = [
          D + 6,
          u + $ * 0.51,
          D + $ * 0.25,
          u + $ * 0.81,
          D,
          u + $,
          m + $ * P * 0.48,
          u + $ * 0.5,
          m + $ * P * 0.32,
          u + $ * 0.45,
        ];
      ((e.globalAlpha = 0.17 + c() * 0.58), j(e, P > 0 ? o : s, [...B, ...R]));
      let X = P > 0 && c() < 0.78 ? d : l;
      for (let E = 0; E < 5; E++) {
        let Z = S(m, t[f][0], c()),
          g = wt(t, Z) + c() * $ * 0.33,
          G = $ * (0.15 + c() * 0.49),
          ue = G * (P * 0.68 + (c() - 0.5) * 0.82);
        j(e, X, [
          Z,
          g,
          Z + 1.6 + c() * G * 0.18,
          g + G * 0.1,
          Z + ue * 0.48,
          g + G * 0.54,
          Z + ue * 0.6,
          g + G * 0.56,
          Z + ue,
          g + G,
          Z + ue * 0.22,
          g + G * 0.42,
          Z + ue * 0.27,
          g + G * 0.39,
        ]);
      }
    }
    e.globalAlpha = 0.7;
    for (let L = 1; L < t.length; L += 2) {
      let [m, u] = t[L],
        [f, $] = t[L - 1];
      $ > u && j(e, l, [f, $, m, u, m - 2, u + 2, m - 2 - c() * 8, u + c() * 9]);
    }
    e.restore();
  }
  function Ki(e, t, a, i, r) {
    let n = r ? '#75645b' : '#ffe1aa',
      d = r ? '#323941' : '#ac7962',
      s = r ? '#4a363c' : '#a14228',
      o = r ? '#15202c' : '#343944';
    (e.save(), e.translate(t, a), e.scale(i, i));
    let l = 27;
    (j(e, d, [0, 0, 0, -l, 22, -l + 1, 22, 0]),
      j(e, n, [-20, -1, -20, -l, -10, -l - 14, 1, -l, 1, 0]),
      j(e, s, [-11, -l - 15, 12, -l - 14, 26, -l + 2, 2, -l + 2]),
      j(e, o, [
        -23,
        -l + 3,
        -11,
        -l - 16,
        3,
        -l + 2,
        25,
        -l + 2,
        22,
        -l + 4,
        1,
        -l + 3,
        -11,
        -l - 11,
        -20,
        -l + 3,
      ]),
      (e.fillStyle = o),
      e.fillRect(-14, -14, 7, 14),
      e.fillRect(-13, -l + 3, 5, 6),
      e.fillRect(5, -l + 6, 4, 7),
      e.fillRect(14, -l + 6, 4, 7),
      r && ((e.fillStyle = '#ffae4d'), e.fillRect(5, -l + 6, 3, 5), e.fillRect(-12, -l + 4, 3, 4)),
      e.restore());
  }
  function e1(e, t, a) {
    let i = '#ffdfa3',
      r = '#be885a',
      n = '#493a38',
      d = '#e7b778';
    (e.save(),
      e.translate(t, a),
      M(e, r, 49, -12, 11, 15),
      j(e, n, [40, -20, 51, -29, 61, -20]),
      j(e, r, [0, 0, 0, -33, 48, -36, 49, -6]),
      j(e, i, [-33, 0, -33, -34, -16, -51, 2, -34, 2, 0]),
      j(e, n, [-36, -31, -16, -55, 35, -54, 52, -34, 1, -32, -16, -49]),
      j(e, '#9c4931', [-13, -52, 34, -53, 50, -35, 3, -35]),
      j(e, i, [-25, -46, -25, -66, -16, -75, -7, -66, -7, -46]),
      j(e, n, [-28, -65, -16, -78, -4, -65, -9, -65, -16, -73, -24, -65]),
      (e.fillStyle = n),
      e.fillRect(-17, -85, 2, 10),
      e.fillRect(-20, -82, 8, 1.7),
      e.fillRect(-21, -61, 10, 11),
      M(e, n, -16, -61, 5, 6),
      j(e, d, [-20, -52, -18, -60, -14, -60, -12, -52]),
      (e.fillStyle = r),
      e.fillRect(-27, -48, 22, 2),
      (e.fillStyle = n),
      e.fillRect(-21, -14, 10, 14),
      e.fillRect(20, -28, 3.5, 13),
      e.fillRect(53, -17, 2, 6),
      M(e, r, -16, -32, 5.8, 5.8),
      M(e, i, -16, -32, 3.9, 3.9),
      M(e, r, -16, -32, 2.5, 2.5),
      (e.fillStyle = d));
    for (let s = 0; s < 6; s++) e.fillRect(s % 2 === 0 ? -33 : -5, -8 - s * 4, 6, 1.6);
    e.restore();
  }
  function Gi(e, t, a, i, r) {
    let n = C(424);
    (e.save(), e.translate(t, a), e.scale(i, i));
    let d = r ? '#1a2a33' : '#364541',
      s = r ? '#2a3b43' : '#757047';
    for (let o = 0; o < 16; o++) {
      let l = n() * 262 - 131;
      Le(e, l, 0.28 * Math.abs(l), 28 + n() * 38, d, n, s);
    }
    r ? Ki(e, 20, -17, 1.12, !0) : e1(e, 23, -11);
    for (let o = 0; o < 8; o++) {
      let l = o * 29 - 93;
      Ki(e, l, Math.abs(l) * 0.27 + 3, 0.57 + n() * 0.35, r);
    }
    for (let o = 0; o < 44; o++) {
      let l = n() * 255 - 122;
      M(e, d, l, Math.abs(l) * 0.22 + 10, 8 + n() * 17, 4 + n() * 13);
    }
    for (let o = 0; o < 6; o++) {
      let l = o * 39 - 134;
      Ki(e, l, Math.abs(l) * 0.16 + 31, 0.66 + n() * 0.38, r);
    }
    for (let o = 0; o < 38; o++) {
      let l = n() * 288 - 133;
      M(e, d, l, Math.abs(l) * 0.14 + 29, 9 + n() * 17, 5 + n() * 12);
    }
    e.restore();
  }
  function pa(e, t, a, i, r, n) {
    let d = C(55);
    for (let s = 0; s < 7; s++) {
      let o = s * 0.14,
        l = r * (1.5 + d() * 0.85) + s * 3.1,
        c = Math.sin(l) * 0.48 - 0.22;
      (e.save(),
        e.translate(t - o * i * 145, a + i * (o * 40 + d() * 18 + 3 * Math.sin(l * 0.61))),
        e.scale(i * (1 - o * 0.42), i * (1 - o * 0.42)),
        (e.fillStyle = n),
        e.beginPath(),
        e.moveTo(-12, 6 * c),
        e.quadraticCurveTo(-4, 8 * c - 3, 0, 0),
        e.quadraticCurveTo(4, 8 * c - 4, 13, 8 * c - 1),
        e.quadraticCurveTo(5, 7 * c - 1, 0, 3),
        e.quadraticCurveTo(-5, 7 * c, -12, 6 * c),
        e.fill(),
        e.restore());
    }
  }
  var H = '#15242d',
    Ge = '#ffdfa1';
  function b(e, t, a, i) {
    ((e.lineWidth = a), j(e, t, i, !1));
  }
  function I(e, t, a, i = '', r = 1.2) {
    let n = new Path2D(t);
    ((e.fillStyle = a), e.fill(n), i && ((e.strokeStyle = i), (e.lineWidth = r), e.stroke(n)));
  }
  function J(e, t, a, i, r, n) {
    ((e.fillStyle = t), e.fillRect(a, i, r, n));
  }
  function ne(e, t, a, i, r) {
    let n = e.createRadialGradient(t, a, 0, t, a, i);
    (n.addColorStop(0, r),
      n.addColorStop(1, r.slice(0, 7) + '00'),
      (e.fillStyle = n),
      e.fillRect(t - i, a - i, i * 2, i * 2));
  }
  function Wi(e, t, a, i, r, n = !1, d = !1) {
    let s = n
      ? ['#63584d', '#70624e', '#524e48', '#444647', '#373e41', '#474948', '#9b784d']
      : ['#fed68e', '#f5ca80', '#eeb673', '#de9e5b', '#ffdfa0', '#ffdfa0', '#e3a666'];
    (J(e, n ? '#222d32' : '#a36440', 0, -a, t, a),
      e.save(),
      e.beginPath(),
      e.rect(0, -a, t, a),
      e.clip());
    let l = 0;
    for (let c = -a; c < 0;) {
      let h = i * (0.8 + r() * 0.48);
      for (let L = -i * r(); L < t;) {
        let m = i * (1.1 + r() * 2.2),
          u = 0.16 * i * r(),
          f = i * (d ? 0.047 : 0.095),
          $ = L + m - f,
          P = c + h - f,
          D = s[Math.floor(r() * (s.length - 0.6))];
        if (
          (j(e, D, [
            L + u,
            c + u * 0.3,
            $ - u,
            c,
            $,
            c + u,
            $ - 0.2 * u,
            P - u,
            $ - u * 1.2,
            P,
            L + u * 0.4,
            P - u * 0.35,
            L,
            P - u,
            L,
            c + u,
          ]),
          r() < 0.62 &&
            j(e, n ? '#c7996250' : '#ffeabaaf', [
              L + u,
              c + u * 0.3,
              $ - u,
              c,
              L + u * 0.6,
              c + 0.06 * i,
              L + 0.06 * i,
              c + h * 0.6,
            ]),
          d)
        ) {
          for (let B = 0; B < 3; B++) {
            let R = L + r() * m,
              X = c + h * r(),
              E = 0.7 + r() * 2.5;
            j(e, r() < 0.5 ? '#15242d48' : '#ffe8aa66', [
              R,
              X,
              R + E,
              X - 0.8,
              R + E * 0.56,
              X + 0.19,
              R - 0.7,
              X + 0.62,
            ]);
          }
          if (r() < 0.26)
            for (let B = 0; B < 6; B++) {
              let R = L + 2 + B * 1.9;
              j(e, n ? '#18232a8d' : '#77473277', [R, P, R + h * 0.46, P - r() * h * 0.75, R + 1, P]);
            }
        }
        L += m;
      }
      (d && J(e, n ? '#d69a6066' : '#fff3b58c', l++ % 2 ? 0 : t - i * 1.2, c, i * 1.2, h * 0.94),
        (c += h));
    }
    e.restore();
  }
  function wi(e, t, a, i, r, n = !1) {
    (e.save(), e.translate(t, a), e.scale(i / 24, r / 48));
    let d = n ? '#9b734d' : '#ffecaf';
    I(e, 'M-16 2V-35C-15-59 15-58 16-35V2Z', n ? '#242e32' : '#8b5536', H, 1.1);
    for (let s = 0; s < 7; s++) {
      let o = (s - 3) * 0.45;
      (e.save(),
        e.translate(0, -35),
        e.rotate(o),
        j(e, s === 3 ? d : n ? '#765d45' : '#dfa258', [-2.7, -12, -3.4, -18, 2.8, -18, 2.4, -11]),
        e.restore());
    }
    (I(e, 'M-12 0V-35C-11-52 11-52 12-35V0Z', H),
      I(e, 'M-12 0V-33Q-10-43-5-43L-6-5H11L12 0Z', n ? '#a65a29' : '#5d4030'),
      j(e, n ? '#4d4640' : '#af713e', [-14, 1, 15, 1, 17, 6, -14, 8]),
      J(e, d, -17, -2, 34, 4),
      b(e, H, 2.25, [-17, 2, 17, 2, 16, 5]),
      e.restore());
  }
  function $s(e) {
    j(e, H, [-120, -251, -20, -332, 19, -333, 117, -260, 102, -249, 25, -266, -98, -242]);
    let t = [
      [-118, -256, 24, -273, -10, -331, 18, -332],
      [24, -273, 118, -257, 18, -332, 20, -332],
    ];
    for (let [a, [i, r, n, d, s, o, l, c]] of t.entries()) {
      let h = (L, m) => [S(S(i, n, L), S(s, l, L), m), S(S(r, d, L), S(o, c, L), m)];
      j(e, a ? '#6e281f' : '#c63b1b', [i, r, n, d, l, c, s, o]);
      for (let L = 0; L < 8; L++) {
        let m = L / 8,
          u = m + 0.125,
          f = 18 - L * 2;
        for (let $ = 0; $ < f; $++) {
          let P = $ / f,
            D = ($ + 1) / f;
          (j(e, a ? ($ % 3 ? '#291f24' : '#472126') : $ % 2 ? '#8a2d19' : '#a82e17', [
            ...h(P, m),
            ...h(D, m),
            ...h(P + 0.36 / f, u),
          ]),
            j(e, a ? '#b13c1c' : '#f4792a', [...h(P, m), ...h(P + 0.08 / f, m), ...h(P + 0.8 / f, u)]));
        }
        b(e, a ? '#231f26' : '#6d2c22', 1, [...h(0, m), ...h(1, m)]);
      }
    }
    (b(e, H, 4, [-120, -252, -12, -334, 19, -334, 119, -257]),
      b(e, '#ffc66f', 3, [-118, -254, -10, -331, 16, -331, 24, -274]),
      b(e, '#ff802f', 2, [-117, -255, 26, -272]));
  }
  function Ni(e) {
    let t = C(553);
    (e.save(), (e.lineJoin = 'round'), j(e, H, [-109, 22, -103, -254, 27, -273, 105, -254, 111, 20]));
    for (let a of [!1, !0]) {
      let i = a ? 76 : 125;
      (e.save(),
        a ? e.transform(1, 0.2, 0.012, 1, 26, -9) : e.transform(1, -0.14, -0.011, 1, -101, 9),
        Wi(e, i, 256, 10.4, t, a, !0),
        a
          ? j(e, '#101f2be5', [17, 0, 51, -120, 43, -117, 74, -238, 80, -230, 80, 0])
          : j(e, '#862e1740', [0, -35, 117, -151, 94, -99, 125, -136, 126, 0, 0, 0]));
      for (let r = 0; r < 2; r++) {
        let n = -154 - r * 70;
        (j(e, H, [0, n - 4, i, n - 3, i, n + 3, 5, n + 4]),
          J(e, a ? '#86684b' : Ge, -2, n - 5, i + 4, 4),
          j(e, a ? '#12212c70' : '#62342188', [0, n + 2, i, n + 1, i, n + 5, 0, n + 9]));
      }
      J(e, H, 0, -252, i, 16);
      for (let r = 2; r < i; r += 15)
        (j(e, H, [r, -244, r + 12, -243, r + 11, -228, r + 5, -226]),
          j(e, a ? '#795134' : '#c5662b', [r, -242, r + 9, -243, r + 3, -229]),
          J(e, a ? '#deb064' : '#fbd578', r, -242, 3, 8));
      if (a) {
        wi(e, 37, -172, 21, 41, !0);
        for (let r of [14, 49]) J(e, H, r, -119, 7, 24);
        for (let r = 0; r < 68; r++) {
          let n = 8 + t() * 55,
            d = -201 + t() * 187;
          j(e, '#15242d96', [n, d, n + 14, d - 22, n + 1.55, d]);
        }
      } else {
        (wi(e, 34, -170, 24, 43), wi(e, 90, -170, 24, 43));
        for (let r of [19, 98]) (J(e, '#fff2b6', r, -109, 9, 25), J(e, H, r, -110, 7, 24));
        wi(e, 62, 1, 33, 69);
        for (let r = 0; r < 7; r++)
          J(
            e,
            r % 2 ? '#50352a' : '#71452a',
            51 + r * 3,
            -44 + Math.abs(r - 3) * 2,
            2,
            44 - Math.abs(r - 3) * 2,
          );
        (J(e, H, 47, -14, 30, 3), J(e, H, 47, -32, 30, 3));
        for (let r = 0; r < 21; r++) J(e, r % 2 ? Ge : '#ffe5a1', 0, -233 + r * 10.2, 2 + t() * 6, 8.7);
        b(
          e,
          '#6f4832',
          1.5,
          [4, -136, 14, -128, 13, -122, 32, -115, 30, -95, 39, -88, 31, -83, 39, -69],
        );
      }
      e.restore();
    }
    ($s(e), e.restore());
  }
  var t1 = [
      [
        [13, 72],
        [25, 44],
        [43, 61],
        [59, 35],
        [74, 56],
        [87, 30],
      ],
      [
        [15, 36],
        [29, 69],
        [47, 48],
        [61, 70],
        [72, 37],
        [88, 56],
      ],
      [
        [13, 64],
        [26, 25],
        [42, 54],
        [56, 73],
        [71, 42],
        [87, 65],
      ],
      [
        [12, 43],
        [29, 71],
        [41, 34],
        [57, 62],
        [71, 25],
        [86, 53],
      ],
      [
        [11, 70],
        [25, 46],
        [41, 64],
        [54, 32],
        [73, 60],
        [87, 25],
      ],
    ],
    hn = (e, t) =>
      t
        ? [
            [17, 66],
            [50, 37],
            [82, 60],
          ]
        : t1[e % t1.length];
  function Ps(e, t, a, i, r) {
    (e.save(),
      e.translate(t, a),
      e.scale(i, i),
      e.rotate(r),
      j(e, '#977549', [-47, 16, -14, -9, 0, -51, 14, -27, 35, 6, 50, 16]),
      j(e, '#bb985d', [-38, 10, 0, -51, 8, -18, 1, -6, -27, 13]),
      j(e, '#fbdf9c', [-47, 16, -14, -12, 0, -51, -5, -15, -3, -4, -19, -3]),
      j(e, '#fff0bb', [-15, -11, 0, -51, 20, -18, 3, -27, 1, -15, -3, -25]));
    for (let n = 1; n <= 6; n++) b(e, '#5c4926a6', 1.5, [n * 3 - 4, n * 8 - 49, n * 4 + 9, n * 6 - 25]);
    (b(e, '#624d37', 1.5, [-48, 16, -15, -13, 0, -51, 12, -35, 40, 10]), e.restore());
  }
  function a1(e, t, a) {
    let i = e.getContext('2d'),
      r = C(21314 + t),
      n = (e.width = 1360),
      d = (e.height = 884);
    i.lineCap = i.lineJoin = 'round';
    let s = i.createRadialGradient(680, 408, 70, 580, 480, 930);
    (s.addColorStop(0, '#f6db9f'),
      s.addColorStop(0.67, '#ddba7f'),
      s.addColorStop(1, '#a27345'),
      (i.fillStyle = s),
      i.fillRect(0, 0, n, d));
    for (let u = 0; u < 7; u++) {
      let f = r() * n,
        $ = r() * d,
        P = 2 + ~~(r() * 5);
      for (let D = 1; D < 32; D++) {
        i.beginPath();
        for (let B = 0; B <= 201; B++) {
          let R = (B / 200) * Math.PI * 2,
            X = 10 * D * (1 + Math.sin(R * P) * 0.091 + Math.sin(R * 13) * 0.045);
          i.lineTo(f + X * Math.cos(R), $ + 0.68 * X * Math.sin(R));
        }
        ((i.strokeStyle = '#7d542521'), (i.lineWidth = 1.1), i.stroke());
      }
    }
    let o = new Path2D('M584 -100 C379 80 791 139 611 325 S749 583 510 652 Q432 722 566 1000');
    for (let [u, f] of [
      [52, '#795c3b6a'],
      [46, '#f7da9a'],
      [37, '#54878a'],
      [31, '#81aca0'],
      [3, '#d8e6bf'],
    ])
      ((i.lineWidth = u), (i.strokeStyle = f), i.stroke(o));
    if (t === 7)
      for (let u = 0; u < 42; u++)
        M(i, '#588b88', 315 + u * 19, 828 + Math.cos(u * 0.3) * 44, 138, 101, 0.2);
    for (let u = 0; u < 8500; u++) M(i, '#43281516', r() * n, r() * d, r() * 3.4 + 0.3, r() * 1.4 + 0.2);
    let l = hn(t, a).map(([u, f]) => [(u * n) / 100, (f * d) / 100]),
      c = (u, f, $) => l.every(([P, D]) => Math.hypot(u - P, f - D) > $);
    for (let u = 0; u < 6; u++) {
      let f = r() * n,
        $ = r() * d;
      for (let P = 0; P < 20; P++) {
        let D = f + r() * 340 - 150,
          B = $ + r() * 170 - 90;
        c(D, B, 122) && Le(i, D, B, 14 + r() * 47, '#3e583dc9', r, '#819052');
      }
    }
    for (let u = 0; u < 4; u++)
      for (let f = 0; f < 16; f++) {
        let $ = u % 2 === 0 ? f * 61 : 730 + f * 51,
          D = (u < 2 ? (u ? 138 : 76) : 800 + u * 9) + Math.cos(f * 0.7 + t) * 45 + r() * 45;
        c($, D, 138) && Ps(i, $, D, (0.5 + r() * 0.85) * (t === 8 ? 1.44 : 1), r() * 0.4 - 0.2);
      }
    (i.save(), (i.globalAlpha = 0.83), Gi(i, 260, 255, 0.74, !1), i.restore());
    let h = new Path2D();
    h.moveTo(...l[0]);
    for (let u = 1; u < l.length; u++) {
      let [f, $] = l[u],
        [P, D] = l[u - 1];
      h.bezierCurveTo(P + 111, D - 4, f - 119, $ + 9, f, $);
    }
    for (let [u, f] of [
      [22, '#a07342'],
      [17, '#fee6aa'],
      [6, '#93321e'],
    ])
      ((i.lineWidth = u), (i.strokeStyle = f), u === 6 && i.setLineDash([10, 14]), i.stroke(h));
    i.setLineDash([]);
    let [L, m] = l.at(-1);
    (i.save(),
      i.translate(L + 37, m - 38),
      i.scale(0.39, 0.39),
      Ni(i),
      i.restore(),
      i.save(),
      i.translate(115, 130));
    for (let u = 0; u < 16; u++) {
      let f = u % 4 ? (u % 2 ? 31 : 46) : 70;
      (i.rotate(Math.PI / 8),
        j(i, '#61452b', [-8, 0, 0, -f, 8, 0]),
        j(i, '#ffe8aa', [0, 0, 0, 1 - f, 6, 0]));
    }
    (M(i, '#842d20', 0, 0, 7, 7), i.restore());
    for (let u of [12, 18, 25])
      ((i.lineWidth = u === 18 ? 3 : 1),
        (i.strokeStyle = '#4e331aa2'),
        i.strokeRect(u, u, n - u * 2, d - u * 2));
  }
  function lt(e, t, a, i, r, n, d = !1) {
    let s = O(n * 2.2, Math.PI * 2),
      o = Math.abs(i);
    (e.save(), e.translate(t, a), i < 0 && e.scale(-1, 1));
    let l = (f, $) => {
      let P = f * 7.6 - s + $ * 1.5,
        D = Math.sin(P) * 0.095 + Math.cos(P * 2 - 0.65) * 0.037;
      return [
        o * (f + f * (0.065 * Math.sin(P - 0.9) + 0.077 * (1 - $))),
        r * ($ + f * (D + (d ? -0.67 : -0.14)) + (0.48 - $) * Math.sin(P + 1) * f * 0.13),
      ];
    };
    function c(f, $, P = 5) {
      ((e.fillStyle = f), e.beginPath());
      for (let D = 0; D < $.length; D++) {
        let B = $[D],
          R = $[(D + 1) % $.length];
        for (let X = 0; X < P; X++) {
          let E = X / P,
            Z = 1 - E,
            [g, G] = l(B[0] * Z + R[0] * E, B[1] * Z + R[1] * E);
          !X && !D ? e.moveTo(g, G) : e.lineTo(g, G);
        }
      }
      (e.closePath(), e.fill());
    }
    let h = (f, $, P, D, B, R = 12) =>
        c(
          B,
          [
            [f, $],
            [P, $],
            [P, D],
            [f, D],
          ],
          R,
        ),
      L = '#c22418',
      m = '#ffebbf';
    (h(0, 0, 1, 1, L, 26),
      h(0.014, 0.018, 0.98, 0.98, m, 26),
      h(0.072, 0.085, 0.921, 0.913, L, 26),
      c('#ed4220', [
        [0.074, 0.092],
        [0.91, 0.092],
        [0.66, 0.12],
        [0.43, 0.13],
        [0.56, 0.14],
        [0.074, 0.19],
      ]),
      c('#a61b18', [
        [0.065, 0.86],
        [0.41, 0.82],
        [0.21, 0.81],
        [0.86, 0.76],
        [0.93, 0.83],
        [0.93, 0.91],
        [0.08, 0.92],
      ]),
      c(m, [
        [0.418, 0.18],
        [0.582, 0.18],
        [0.548, 0.33],
        [0.54, 0.437],
        [0.611, 0.422],
        [0.722, 0.375],
        [0.722, 0.625],
        [0.611, 0.578],
        [0.54, 0.563],
        [0.548, 0.67],
        [0.582, 0.82],
        [0.418, 0.82],
        [0.452, 0.67],
        [0.46, 0.563],
        [0.39, 0.578],
        [0.278, 0.625],
        [0.278, 0.375],
        [0.39, 0.422],
        [0.46, 0.437],
        [0.452, 0.33],
      ]));
    for (let f of [0.459, 0.486, 0.53]) h(f, 0.46, f + 0.012, 0.54, '#a02a1f', 2);
    (h(0.459, 0.49, 0.487, 0.505, '#a02a1f', 2),
      h(0.513, 0.526, 0.524, 0.54, '#a02a1f', 1),
      h(0.523, 0.46, 0.55, 0.47, '#a02a1f', 2),
      h(0.523, 0.53, 0.55, 0.54, '#a02a1f', 2));
    let u = d ? 64 : 14;
    for (let f = 0; f < u; f++) {
      let $ = f / u,
        P = Math.sin($ * 7.6 - s + 0.3);
      e.globalAlpha = 0.02 + 0.44 * P * P;
      let D = $ + 0.052 * Math.cos(s);
      c(
        P > 0 ? '#541423' : '#ff7930',
        [
          [Math.min(1, Math.max(0, D)), 0],
          [Math.min(1, Math.max(0, D + 1.06 / u)), 0],
          [Math.min(1, $ + 1.06 / u), 1],
          [$, 1],
        ],
        3,
      );
    }
    ((e.globalAlpha = 0.42),
      c('#6d1320', [
        [0, 0],
        [0.27, 0.33],
        [0.08, 0.08],
        [0.29, 0.2],
        [0.02, 0.04],
      ]),
      c('#68121c', [
        [0, 1],
        [0.44, 0.59],
        [0.15, 0.761],
        [0.59, 0.38],
        [0.09, 0.65],
        [0, 0.73],
      ]),
      c('#741920', [
        [0.15, 0.99],
        [0.43, 0.79],
        [0.6, 0.77],
        [0.37, 0.84],
      ]),
      e.restore());
  }
  var Ln = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 820 920" fill="#12212a" aria-hidden="true">
  <!-- The profile is built in separate ink, midtone and cut-light plates. -->
  <defs>
    <pattern id="etch" width="5.5" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
      <path fill="#141e25" d="M0 0H1.4L.8 6H0Z"/>
    </pattern>
    <pattern id="cross-etch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(55)">
      <path fill="#111d24" d="M0 0H2L1 9H0ZM9 5V6L0 7V5Z"/>
    </pattern>
    <pattern id="gold-stitch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <path fill="#ffda87" d="M0 0H3V8H0Z"/>
    </pattern>
    <linearGradient id="vest" x1="0" x2="0.8" y2="1">
      <stop stop-color="#fa5a26"/><stop offset=".37" stop-color="#bc271c"/><stop offset="1" stop-color="#541c22"/>
    </linearGradient>
    <linearGradient id="linen" x1=".2" x2=".72" y2=".84">
      <stop stop-color="#fff0bb"/><stop offset=".56" stop-color="#e9b679"/><stop offset="1" stop-color="#9c6950"/>
    </linearGradient>
    <linearGradient id="face" x1="0" x2=".95" y2=".4">
      <stop stop-color="#ffd180"/><stop offset=".5" stop-color="#e99150"/><stop offset="1" stop-color="#9d4833"/>
    </linearGradient>
    <linearGradient id="sash" x1=".3" x2=".52" y2="1">
      <stop stop-color="#422127"/><stop offset=".55" stop-color="#b64321"/><stop offset="1" stop-color="#391e22"/>
    </linearGradient>
    <g id="lace" fill="none" stroke="#e69d45" stroke-width="3.3">
      <path d="M0 1Q26 4 43 1C69-6 54-16 49-9C43 1 67 9 74 1C79-7 70-9 66-3C56 12 85 13 86 1C86-14 66-5 68 1C70 5 80 8 91 1M0 7Q27 10 43 6C57 3 57 15 52 15C42 15 50 4 63 7"/>
      <path stroke="#ffdb80" stroke-width="1.7" d="M0 4L43 4M75 1H94"/>
      <circle cx="95" cy="1" r="4" fill="#ffce71"/>
    </g>
    <g id="buckle">
      <path d="M-16-3L-11-9H8L15 0L7 10H-12Z" fill="#422527" stroke="#be7640" stroke-width="2"/>
      <circle r="7" fill="#efae56"/><circle r="4" fill="#70412d"/><circle cx="-2" cy="-3" r="2.7" fill="#ffe8ad"/>
    </g>
  </defs>

  <!-- Thick struka folded over the far shoulder -->
  <path d="M227 388Q186 380 142 420L103 466L67 561L63 671L16 771L-9 921H404L426 379Z"/>
  <path fill="#6e2c29" d="M147 422L100 489L65 629L136 516L198 396Z"/>
  <path fill="#b45029" d="M175 405Q122 422 82 536L112 480L109 504Z"/>
  <path fill="#f9b85d" d="M144 417Q110 439 78 532L95 496L80 554L111 469Z"/>

  <!-- Far arm and linen sleeve -->
  <path d="M217 394Q169 393 111 503L82 591L65 611L69 634L49 664L50 685L36 695L31 731L17 751L23 778L-.5 837L14 921H222L257 413Z"/>
  <path fill="url(#linen)" d="M208 405L174 414Q101 478 89 591L72 614L77 628L61 657L57 692L43 699L37 731L26 751L30 773L101 791L190 713Z"/>
  <path fill="#ffedb1" d="M174 420L141 452L99 569L92 566Q115 465 174 420M94 586L76 617L114 581L89 622L135 574L87 658L60 681L66 653L79 634L76 620ZM88 665L47 713L45 730L66 711L32 759L82 727L60 740L104 684Z"/>
  <path fill="#704738" d="M156 451L113 559L125 509L98 573L97 555L90 590L121 561L99 609L127 579L76 669L93 647L65 704L97 670L53 753L105 712L112 723L78 768L170 741L203 434Z"/>
  <path d="M145 468L130 555L106 606L136 579L83 685L87 691L63 725L120 669L73 762L117 743L91 799L173 821L217 405Z"/>
  <path fill="url(#etch)" d="M148 443L111 533L96 590L120 581L64 673L109 640L52 720L23 767L72 774L154 709L184 487Z"/>
  <path fill="none" stroke="#462e29" stroke-width="2" d="M163 427Q134 452 111 527M89 598L125 545M97 615L66 655M40 709L102 633M29 753L67 723M56 762L115 681"/>
  <path fill="#b36339" d="M30 779L89 808L49 920H-2L8 851Z"/>
  <path fill="#feae5d" d="M31 787L43 795L25 827L11 894L7 871Z"/>

  <!-- Neck and the head's cast shadow -->
  <path d="M341 291L350 356L304 387L331 525L545 460L523 335L492 238Z"/>
  <path fill="#8c392b" d="M348 327L355 367L328 401L348 472L409 460L513 367L476 256Z"/>
  <path fill="#e38145" d="M359 348L358 383L338 404L360 448L388 445L422 391L389 419L369 409L367 387L453 313Z"/>
  <path d="M341 312L354 379L367 403L368 375L406 354L391 372L448 335L415 382L480 322L493 355L486 263Z"/>
  <path fill="url(#etch)" d="M385 363L443 318L477 310L489 371L429 413L386 429Z"/>

  <!-- Red džamadan. The opening and hem follow the turned rib cage. -->
  <path d="M343 357L324 335L287 344L253 365L191 400L156 448L128 515L116 586L119 694L99 766L75 920H743L701 670L687 493L640 419L569 377L531 335L507 322L474 368L363 467Z"/>
  <path fill="url(#vest)" d="M320 342L281 356L202 406L168 449L138 530L128 611L128 694L104 775L448 774L629 764L658 494L617 418L552 385L512 334L472 383L354 475Z"/>
  <path fill="#6e2325" d="M292 353L214 421L170 531L138 672L163 599L137 754L115 701L104 774L324 741L358 515L315 344ZM526 400Q421 468 382 604L531 461L408 597L555 511L415 672L574 610L353 758L639 737L634 442Z"/>
  <path fill="#ed4821" d="M270 374L219 416L179 508L195 440L164 492L143 557L167 441L211 397ZM304 377L272 413L225 530L255 406L222 466L234 419ZM378 490L485 392L451 432L523 389L495 420L528 411L399 506Z"/>
  <path d="M308 354L260 466L210 676L197 648L169 788L323 741L378 464L332 419ZM151 509L129 596L135 697L157 573L158 660L175 527L167 543L181 460ZM533 710L488 674L522 660L534 611L578 495L610 431L664 477L677 737L368 773Z"/>
  <path fill="url(#cross-etch)" opacity=".68" d="M183 460L139 569L150 722L189 737L244 418ZM554 456L481 551L438 686L293 738L607 708L613 472Z"/>
  <path fill="none" stroke="#e49941" stroke-width="5" d="M200 412C155 485 137 586 127 720M212 405Q151 501 138 665M284 362Q205 446 183 673L162 754"/>
  <path fill="none" stroke="#ffd477" stroke-width="2" stroke-dasharray="3 5" d="M207 411Q148 504 135 684M291 362Q215 446 189 673L167 754"/>
  <path fill="#ffc462" d="M185 414L168 443L134 542L139 505L167 432L207 391L272 359L214 400Z"/>

  <!-- Cream standing collar and soft shirt folds -->
  <path d="M323 344L345 355L371 428L461 373L485 326L506 295L543 341L442 499L291 699L282 507Z"/>
  <path fill="url(#linen)" d="M326 349L343 360L366 435L396 420L470 365L505 304L529 350L421 482L300 666L294 521Z"/>
  <path fill="#fff2c4" d="M325 354L340 364L357 420L333 398L303 477L312 415ZM364 447L396 425L427 412L375 471L355 482L345 518L329 511ZM484 346L504 314L514 341L418 439L468 384L404 422Z"/>
  <path fill="#935539" d="M336 408L354 430L321 440L315 478L345 451L318 509L367 441L363 435L338 384ZM365 474L453 399L410 419L459 372L388 426L364 436L380 437ZM323 529L359 489L316 593L346 548L309 632Z"/>
  <path d="M336 415L348 428L333 433L313 484ZM356 422L364 437L392 420L366 448L345 472L355 439L331 459ZM352 494L368 467L324 590L306 609L342 523L312 557Z"/>
  <path fill="none" stroke="#5f3329" stroke-width="3" d="M339 360L319 376L305 429M321 452L303 530M403 428L486 363L504 327M364 493L302 631"/>
  <path fill="url(#etch)" d="M338 381L353 434L314 529L307 470ZM427 409L368 451L313 617L337 601L503 344Z"/>

  <!-- Interlacing soutache on the two lapels -->
  <path d="M318 347L289 352Q244 417 212 707L249 766L277 710L296 513L343 380Z"/>
  <path fill="#ad2c1a" d="M315 349Q268 394 249 570L232 681L250 713L269 689L292 506L337 376Z"/>
  <g fill="none" stroke="#ecaa52">
    <path stroke-width="6" d="M318 350Q270 379 245 567L232 688M331 373Q296 426 286 509L261 709"/>
    <path stroke-width="2" d="M309 349Q264 384 240 567L222 681M319 370Q288 399 276 513L251 686"/>
    <path stroke-width="6" stroke-dasharray="2 6" d="M320 369Q279 390 260 564L246 683"/>
  </g>
  <g transform="matrix(-.69 -.2 -.13 .95 268 462)">
    <use xlink:href="#lace"/><use xlink:href="#lace" y="37"/><use xlink:href="#lace" y="74"/><use xlink:href="#lace" y="111"/><use xlink:href="#lace" y="148"/><use xlink:href="#lace" y="185"/><use xlink:href="#lace" y="222"/>
  </g>
  <path d="M511 315Q497 368 414 428C327 491 328 578 244 724L294 761Q347 583 438 488L565 368Z"/>
  <path fill="#b8311c" d="M516 330Q493 388 418 436C340 489 323 593 258 721L288 754Q345 592 430 486L555 368Z"/>
  <g fill="none" stroke="#e7a04b">
    <path stroke-width="6" d="M515 323Q494 384 418 432C340 488 327 581 257 721M550 364L430 484Q341 590 287 754"/>
    <path stroke-width="2.5" d="M520 329Q500 384 423 438C344 493 332 586 264 724M541 359L420 480Q332 592 280 746"/>
    <path stroke-width="9" stroke-dasharray="3 5" d="M529 345Q513 395 430 443C351 504 336 589 270 739"/>
    <path stroke="#ffdb7b" stroke-width="1.5" d="M525 338Q509 388 424 443C349 498 336 587 267 732M534 350Q515 399 434 446C350 509 334 600 275 735"/>
  </g>
  <g transform="rotate(-11 445 519)">
    <use xlink:href="#lace" x="443" y="459"/><use xlink:href="#lace" transform="translate(405 490) scale(1.33 1)"/>
    <use xlink:href="#lace" transform="translate(368 523) scale(1.56 1)"/><use xlink:href="#lace" transform="translate(339 556) scale(1.75 1)"/>
    <use xlink:href="#lace" transform="translate(311 589) scale(1.87 1)"/><use xlink:href="#lace" transform="translate(286 622) scale(2.05 1)"/>
    <use xlink:href="#lace" transform="translate(271 655) scale(2.11 1)"/><use xlink:href="#lace" transform="translate(248 688) scale(2.19 1)"/>
    <use xlink:href="#lace" transform="translate(229 721) scale(2.38 1)"/>
  </g>
  <g transform="rotate(22 370 512)">
    <use xlink:href="#buckle" x="414" y="418"/><use xlink:href="#buckle" x="399" y="449"/><use xlink:href="#buckle" x="387" y="480"/><use xlink:href="#buckle" x="381" y="511"/><use xlink:href="#buckle" x="377" y="542"/><use xlink:href="#buckle" x="373" y="573"/><use xlink:href="#buckle" x="370" y="604"/><use xlink:href="#buckle" x="366" y="635"/><use xlink:href="#buckle" x="361" y="666"/>
  </g>

  <!-- Broad woven sash and embossed leather belt -->
  <path d="M114 671L242 695L409 677L572 606L617 860L512 920H72L72 859L87 765L85 733L101 722Z"/>
  <path fill="url(#sash)" d="M118 684Q283 725 567 620L587 768L347 853L165 829L90 817L104 760L97 739L115 718Z"/>
  <path fill="#e06a27" d="M123 692Q277 733 519 647Q327 735 132 714L211 731L105 724ZM131 743Q289 759 499 694Q364 754 188 756Z"/>
  <path fill="#471f24" d="M103 729L231 744L324 727L294 740L555 668L559 686L364 738L460 730L176 799L109 773Z"/>
  <path d="M90 751Q278 822 569 682L577 789L367 886L84 866Z"/>
  <path fill="#79402a" d="M100 767Q289 827 567 698L559 789Q348 881 89 837Z"/>
  <path fill="#ac592c" d="M100 772Q288 834 563 705L560 736Q354 827 228 813L254 817L97 795Z"/>
  <path fill="none" stroke="#e09047" stroke-width="3" d="M97 773Q289 834 564 706M88 829Q327 875 560 776"/>
  <path fill="none" stroke="#ffd486" stroke-width="2" stroke-dasharray="6 5" d="M95 780Q289 841 562 713M88 819Q327 867 557 770"/>
  <path fill="url(#cross-etch)" d="M108 798Q331 862 551 731L560 778Q345 879 91 828Z"/>
  <g transform="translate(238 817) rotate(-3)">
    <path stroke="#172027" stroke-width="8" fill="#d58b47" d="M-68-9L-50-38L-12-34L0-44L15-34L54-34L73-3L56 29L20 30L1 43L-14 30L-52 31Z"/>
    <path stroke="#ffcd78" stroke-width="4" fill="#692e23" d="M-55-5L-44-25L-11-24L1-34L16-23L48-23L62-3L48 19L15 20L0 31L-14 19L-44 20Z"/>
    <circle r="21" fill="#e59144"/><circle r="16" fill="#482025"/>
    <path fill="#ffcf76" d="M-8-13H8L4-4L13-8V8L4 4L8 13H-8L-4 4L-13 8V-8L-4-4Z"/>
    <use xlink:href="#buckle" x="-37" y="-2"/><use xlink:href="#buckle" x="38" y="-2"/>
  </g>
  <path fill="#8e271e" d="M91 847L129 885L260 918L188 921L75 890ZM293 851L560 792L405 868L348 920L329 883L239 857Z"/>
  <path fill="#b15c2f" d="M302 851L526 807L405 844L355 897L333 861Z"/>

  <!-- Near shoulder, lit ridges of folds and rolled cuff -->
  <path d="M530 366L611 386L653 404Q706 429 728 496L750 563L746 586L756 613L771 631L775 677L796 717L788 745L806 779L791 799L811 864L800 920H467L497 824L478 800L487 752L468 719L503 656L511 607L524 503L523 453Z"/>
  <path fill="url(#linen)" d="M568 388L623 402L671 426L700 454L722 511L741 564L738 590L750 621L763 634L769 675L782 717L777 742L797 782L764 807L663 843L515 818L491 786L498 755L480 716L507 661L530 570L527 469Z"/>
  <path fill="#fff0bc" d="M576 398Q663 401 700 471L669 451L635 446L591 490L624 437L595 450L547 542L564 464ZM597 503L662 454L632 490L675 463L602 565L623 514L564 598ZM608 571L624 546L604 625L646 578L598 666L582 681L606 594L592 617L543 650ZM677 478L709 490L718 546L697 519L691 594L676 511L648 577ZM532 653L512 701L568 661L533 714L621 662L519 753L492 713ZM502 774L575 739L562 756L680 730L580 780L518 806Z"/>
  <path fill="#89563e" d="M599 405L569 479L556 562L590 505L554 635L569 620L528 693L524 668L483 720L516 643L518 509ZM652 442L585 534L596 496ZM683 461L640 529L616 578L625 544L595 628L647 549L636 604L683 486L690 550L689 482ZM715 493L720 570L704 518L706 605L695 577L677 644L692 626L658 685L733 625L702 692L768 635L741 615L737 557ZM531 749L629 650L601 699L664 670L602 726L667 701L574 751L585 732L546 762ZM497 751L515 766L502 781L546 812L534 792L667 750L635 774L777 696L764 749L716 804L572 829L508 821L488 800Z"/>
  <path d="M617 411Q566 490 570 549L552 561L571 501L561 524L551 581L531 623L544 608L527 661L499 710L489 710L513 648L518 580L531 483ZM623 465L581 545L588 509ZM702 466L658 462L714 483L731 560L707 515L738 615L746 635L685 706L752 656L748 671L770 640L746 596L745 560ZM660 508L628 579L652 554L629 627L678 523L652 552ZM620 653L585 690L654 623L586 715L557 727ZM675 695L567 756L648 728L629 742L738 687L688 706L725 671ZM486 777L521 811L630 778L582 802L709 779L770 710L775 747L792 753L712 838L524 843L488 814Z"/>
  <path fill="url(#etch)" d="M597 411L554 510L570 510L542 607L563 590L490 731L538 544ZM678 455L621 560L653 536L616 613L673 539L686 590L710 556L699 645L749 608L729 534L698 484ZM486 716L572 666L529 727L604 693L487 775ZM598 777L714 692L665 740L770 671L750 733L667 791L594 819Z"/>
  <path fill="url(#cross-etch)" d="M531 490L615 402L552 516L498 711L485 723L545 739L509 757L536 816L493 812L487 771L468 727L505 643ZM681 614L754 582L774 673L657 763L736 680L691 689L756 633Z"/>
  <path fill="none" stroke="#522f28" stroke-width="2" d="M686 446L637 425L616 429M695 455L647 439L592 480M599 622L653 499M649 525L603 604M582 579L618 502M717 530L727 602M694 570L673 648M677 577L623 669M585 664L518 723M567 646L503 713M493 762L540 787L615 755M605 765L664 744M744 720L696 766"/>
  <path d="M545 819L633 807L773 757L798 791L810 865L804 920H469L493 870Z"/>
  <path fill="#a45332" d="M563 834L760 788L782 823L789 920H497L514 864Z"/>
  <path fill="#e88a47" d="M588 834L751 801L694 836L596 859L527 903L546 860Z"/>
  <path fill="#622f2b" d="M730 822L607 921L768 919L787 883L769 832L759 869L709 885Z"/>
  <path fill="url(#etch)" d="M506 872L712 813L663 840L771 788L801 884L671 920L546 915L662 842L547 890L500 920Z"/>
  <path fill="#e1a76a" d="M497 790L535 810L686 781L755 750L781 737L802 776L786 788L711 794L631 829L512 839L488 814Z"/>
  <path fill="#fff0b7" d="M500 806L547 823L602 809L593 819L703 784L691 778L780 750L762 767L715 778L750 774L637 812L581 830L510 826Z"/>
  <path fill="none" stroke="#4d302b" stroke-width="3" d="M509 815L547 818L681 785M577 831L656 809L779 777M668 795L768 753"/>

  <!-- Embroidered shoulder seam -->
  <path d="M494 344L528 325L603 371L655 405L605 415L577 450L548 561L522 641L478 709L448 676L497 565L510 464L572 395Z"/>
  <path fill="url(#vest)" d="M522 333L563 359L613 386L636 404L599 411Q568 432 544 547L519 630L476 699L444 670L490 548L508 453L560 394Z"/>
  <path fill="#e34321" d="M553 364L612 389L576 391L534 444L517 542L516 471L489 572L509 460L558 394Z"/>
  <path fill="none" stroke="#eda94f" stroke-width="4" d="M535 342L600 393Q554 412 534 531L509 624L471 685M627 404Q571 402 549 493L538 549L516 624L476 692M570 381Q521 428 508 526L485 610L453 667"/>
  <path fill="none" stroke="#ffcf70" stroke-width="9" stroke-dasharray="3 6" d="M584 387Q544 399 522 525L496 618L463 678"/>
  <path fill="none" stroke="#ffde83" stroke-width="2" d="M589 391Q545 410 527 527L502 622L467 682M559 373L622 400Q568 400 545 498L524 588"/>
  <path fill="#161e25" d="M505 338L562 369L592 385L557 383L514 411L498 391Z"/>


  <!-- Hair, windblown to the lee of the neck -->
  <path d="M303 111L327 75L506 95L556 153L566 210Q578 236 611 226Q600 241 566 241Q581 256 596 246Q587 269 558 259Q583 296 615 268Q595 308 550 281Q560 306 598 304Q578 319 554 313Q562 332 607 328Q577 353 532 322Q536 347 558 350L532 350Q546 368 563 369Q533 378 501 351L508 371L475 336L458 354L456 306L411 270L369 169L310 169L292 160L264 175L282 150Q247 165 245 187Q236 159 274 141Q241 155 213 142Q249 151 280 119Q249 132 234 117Q254 126 284 103Z"/>
  <path fill="#30404a" d="M506 146L549 184L543 168Q583 230 550 224L579 234Q541 239 522 202L538 221L521 193L520 229L528 277L508 244L511 286L492 247ZM537 235Q553 266 582 258Q565 269 547 260Q545 287 578 294Q554 295 536 276Q531 298 567 317Q542 316 526 299Q524 322 552 341Q518 337 509 305L508 334L480 304L500 311L500 253L514 279L521 232ZM260 146L297 122L320 133L289 140L306 136L282 150L285 142Z"/>
  <g fill="none" stroke="#0d1b24" stroke-linecap="round">
    <path stroke-width="3" d="M296 111C258 116 260 161 206 124M306 109C278 126 205 103 246 163M322 139C266 143 262 182 241 178M529 166Q571 197 582 167Q587 186 573 187M536 207C550 218 613 204 596 250M538 269Q567 333 620 277M545 287C561 308 620 302 605 336M527 329C548 355 563 345 581 367"/>
    <path stroke-width="1.7" d="M278 122Q261 102 234 107M278 147C251 132 214 202 220 160M549 209Q575 196 585 206M549 239Q581 286 615 247M572 321Q624 319 634 293M522 332Q546 392 587 344"/>
  </g>
  <path fill="none" stroke="#98603c" stroke-width="2.3" d="M535 179Q574 224 600 219M537 209L549 231L542 227L560 243M532 256Q552 297 582 292M544 282Q560 314 591 309M509 291Q515 321 534 328M528 312Q543 337 567 339M572 332L590 333M292 121L249 145M307 141L275 159"/>
  <path fill="none" stroke="#f0ab56" stroke-width="2" d="M306 113Q265 119 241 131M295 118Q241 165 221 140M296 141Q280 135 258 166M300 150L272 170M486 308L507 342"/>

  <!-- Face contours and planes -->
  <path d="M305 117L407 106L482 157L494 224L461 280Q455 304 401 339L368 353L332 361L312 353L302 336L306 316L300 305L288 299L287 283L281 269L260 264L255 253L281 222L291 206L286 192L294 160Z"/>
  <path fill="url(#face)" d="M310 120L419 132L477 186L483 225L452 287L421 317L365 345L335 355L314 346L307 335L310 313L300 301L292 297L296 279L291 264L264 258L261 253L287 220L297 204L292 191L301 161Z"/>
  <path fill="#803d2e" d="M307 129L429 145L448 216L475 202L452 280L408 326L360 346L328 351L316 343L341 344L373 332L398 314L374 319L405 282L393 288L412 250L435 222L422 186L394 177L367 180L353 167L336 168L313 162L296 175Z"/>
  <path fill="#e08044" d="M335 169L388 174L412 182L423 221L406 239L377 262L375 276L338 254L358 235L333 238L348 219L381 209L354 195L316 199L303 180Z"/>
  <path fill="#ffce7a" d="M308 151L361 162L326 167L319 177L305 175L311 182L294 190L303 164ZM303 201L311 209L303 217L280 251L261 254L285 223ZM289 252L308 244L320 251L297 257ZM344 224L372 219L400 204L373 232L352 234L364 228L330 237ZM355 239L382 234L366 250L347 248ZM304 285L328 284L343 290L325 295L294 295ZM316 313L342 312L360 328L336 338L314 337L310 327Z"/>
  <path fill="#ffe9ad" d="M303 156L311 154L300 178L294 182ZM293 210L304 209L264 254L279 256L263 257L260 254ZM314 244L324 249L310 248ZM350 224L377 218L360 225ZM294 294L320 296L299 300ZM313 315L328 318L310 332Z"/>
  <path fill="#aa512d" d="M293 170L327 176L311 175L328 185L317 195L299 199L292 193ZM301 212L328 201L358 208L348 215L325 225L315 221L308 216L311 238L326 240L314 241L304 248L296 253L283 250L298 230L300 233ZM332 242L354 244L371 261L350 252L380 290L375 304L338 264L313 259ZM367 280L371 311L352 335L357 319L333 304L339 296L349 304L333 281Z"/>
  <path d="M306 116L421 126L462 162L456 198L446 228L449 244L435 261L429 241L433 218L413 200L409 180L380 162L335 155L353 159L305 148L294 166Z"/>
  <path d="M413 161L412 199L446 234L454 270L448 275L456 277Q445 308 411 322L433 303L406 315L422 301L396 315L370 339L356 343L334 350L356 350L410 332L450 306L473 269L476 183Z"/>
  <path d="M397 158L404 184L389 174L410 207L415 191L423 214L430 215L417 176L452 226L444 185L426 162Z"/>
  <path fill="#35414a" d="M431 164L462 191L446 187L451 215L425 178L432 208L413 175L414 163Z"/>
  <path fill="url(#etch)" d="M343 156L393 155L411 183L379 167L353 170ZM368 218L412 195L427 225L399 249L378 264L387 290L369 276L373 257L402 221ZM407 241L444 225L441 278L393 319L356 337L380 304L395 275ZM282 225L303 213L302 231L277 247ZM297 262L330 240L348 263L327 278L295 275Z"/>
  <path fill="url(#cross-etch)" opacity=".72" d="M420 212L448 247L426 298L365 347L324 351L313 335L364 328L370 307L401 291L401 277Z"/>
  <!-- Ear -->
  <path d="M447 211Q463 176 490 194Q507 204 498 226L484 257Q481 276 459 275L445 264L443 251Z"/>
  <path fill="#cb6f3d" d="M450 215Q465 189 486 198Q500 204 493 224L479 254L477 265L463 271L450 262L452 247Z"/>
  <path fill="#733426" d="M451 229Q459 203 480 204Q489 207 484 220L474 238L472 253L458 261L454 250L462 238L456 232Z"/>
  <path fill="#ffbf66" d="M450 220Q460 195 482 198L491 205L474 201L460 209ZM457 225L478 211L465 232L472 231L460 241L466 227L454 234ZM463 267L480 248L476 263Z"/>
  <path d="M457 218Q466 201 482 205L487 211L482 222L483 210L471 211ZM454 237L465 226L459 241L469 237L460 251L453 251Z"/>

  <!-- Far brow, nose, expression and the nearer eye -->
  <path d="M285 191L293 182L310 189L302 202L291 208L288 198L278 196Z"/>
  <path fill="#fff0c0" d="M287 199L298 198L292 204Z"/>
  <path d="M278 193L290 195L293 206L285 203Z"/>
  <path d="M286 221L294 203L296 210L273 241ZM262 258L290 258L307 250L317 252L302 261L315 259L302 266L282 265L262 262ZM308 245L315 240L324 245L325 252L318 259L320 249Z"/>
  <path fill="#6c3026" d="M315 186L371 177L398 184L371 191L356 209L326 220L313 214L310 201Z"/>
  <path d="M309 190L319 194L348 176L340 183L366 173L397 177L381 179L403 184L377 184L389 188L365 188L343 196L316 203L307 196L325 186Z"/>
  <path fill="#ffdda0" d="M318 207L341 197L360 198L346 207L323 211Z"/>
  <path d="M315 209L326 198L346 193L369 195L350 199L334 201L321 208L342 207L363 199L350 208L331 212L324 211L314 215Z"/>
  <path d="M325 203L331 198L341 198Q347 211 330 210Z"/>
  <circle cx="333" cy="202" r="2.3" fill="#fff3cd"/>
  <path d="M324 217L348 211L368 201L351 214ZM352 216L375 204L388 206L373 207ZM365 200L390 195L376 200ZM309 177L304 164L323 185ZM321 179L334 170L323 184ZM372 173L356 166L391 176ZM312 153L352 164L328 162ZM370 325L386 294L391 291L386 306Z"/>
  <g fill="none" stroke="#743426" stroke-width="2" stroke-linecap="round">
    <path d="M307 164L333 168L360 164L393 175M333 174L354 170L368 172M322 218L316 228L316 234M361 218L385 218M366 212L383 211M375 208L401 202M376 221L398 217M330 243L347 235L373 233M336 245L352 251L371 272M330 247L338 252M385 275L403 257M400 272L420 237M395 257L414 231M392 248L407 230M425 267L433 248M336 331L346 324"/>
  </g>
  <!-- Upper lip, strong moustache and short stubble -->
  <path d="M289 281L306 284L352 279L333 291L306 292L291 296L305 285ZM298 300L324 299L343 294L333 308L316 310L307 306Z"/>
  <path fill="#a3492f" d="M294 292L313 288L341 287L329 295L311 294Z"/>
  <path fill="#552e28" d="M306 317L316 306L334 309L353 294L336 315L314 314Z"/>
  <path d="M301 262C277 255 261 289 245 281Q232 275 240 265Q225 278 241 289Q260 305 298 280L288 289L313 281C341 278 345 307 379 300Q398 295 404 272Q387 296 361 272Q332 247 301 262Z"/>
  <path d="M246 287L264 295L289 287L281 291L300 281L296 291L313 281L330 288L326 281L350 296L350 292L368 302L365 299L394 297L386 294L370 294L311 266L266 285Z"/>
  <path fill="#38404a" d="M264 286L289 266L303 265L287 270L277 282L282 273ZM314 265Q337 252 367 285L348 274L369 292L337 275L344 282Z"/>
  <path fill="none" stroke="#aa643d" stroke-width="1.8" d="M254 286Q263 288 278 271L292 264M300 267L280 284M313 263Q330 250 363 276M323 265L357 283M354 288Q372 302 393 286"/>
  <path fill="none" stroke="#141f27" stroke-width="2.5" d="M351 283Q390 315 405 280M268 281Q241 295 238 276M310 336L317 346M316 333L322 345M323 337L326 344M330 336L333 344M337 335L339 340M346 332L347 339M354 325L355 333M360 322L361 332M365 317L366 326M386 313L380 325M394 310L390 316M406 296L400 309M410 294L408 301M420 275L413 292M424 265L420 284M426 285L423 292"/>
  <path fill="#ffda85" d="M282 263L259 259L263 264L277 266ZM308 313L305 335L315 349L336 357L359 350L333 352L318 344L311 332Z"/>


  <!-- Kapa, a low, flat red crown with a black band -->
  <path d="M286 133L292 78Q300 49 384 48Q479 43 550 88L564 104L555 183L548 190Q471 149 379 142L319 141L288 143Z"/>
  <path fill="#b62319" d="M298 98L298 78Q308 52 392 54Q480 51 546 93L556 106L549 128L343 103Z"/>
  <path fill="#ee4c1f" d="M307 88L303 77Q322 54 401 57L460 63L410 66L448 72L353 71L386 76L319 84Z"/>
  <path fill="#721e20" d="M353 83L429 76L494 86L463 75L525 91L552 105L551 123L428 95L306 95Z"/>
  <path fill="url(#etch)" d="M421 58Q520 65 560 105L551 121L495 101L461 87L493 87Z"/>
  <path fill="#f5a449" d="M304 80Q315 60 385 57L437 62L378 61L326 70ZM311 85L345 80L360 81Z"/>
  <path d="M289 85Q416 66 559 121L556 184Q405 131 285 141Z"/>
  <path fill="#2e3c44" d="M296 91L360 84Q449 83 553 125L550 152Q512 125 476 126L524 142L428 117L375 108L388 112L345 107L300 112L330 103L303 105Z"/>
  <path fill="#1c2a33" d="M324 92Q405 80 535 121L502 118L464 112L504 125L419 111L431 108L395 104L408 101L360 97L380 91Z"/>
  <path fill="url(#cross-etch)" d="M319 91Q453 88 553 128L546 178L435 142L342 126L311 134Z"/>
  <path fill="#e49a49" d="M297 80L330 83L303 93L293 134L287 138Z"/>
  <path fill="#ffcf77" d="M300 74L294 84L289 134L295 124L307 81L341 71Z"/>
  <path fill="none" stroke="#a35b32" stroke-width="2" d="M296 95Q393 73 532 121M294 134Q391 122 491 154M540 127L538 164M544 131L544 143"/>
  <path fill="none" stroke="#e9ab5a" stroke-width="2" stroke-dasharray="3 5" d="M299 90Q395 72 551 120M295 137Q391 124 545 179"/>
  <path d="M298 130Q373 114 534 163L544 177Q380 130 296 145L267 158Z"/>
  <path fill="#dc8a43" d="M292 135L310 131L343 131L300 139L266 156Z"/>
  <path fill="none" stroke="#d08244" stroke-width="2.3" d="M310 140Q265 138 248 189M304 135Q258 148 238 137"/>
  <path fill="#ffde89" d="M156 446L189 404L239 381L199 406L162 446L118 504ZM651 406L688 430L706 454L678 430ZM117 690L117 709L104 726L110 710ZM489 714L488 729L499 747L493 751L482 723Z"/>
</svg>
`;
  function un() {
    let e = C(980);
    for (let t of [!1, !0]) {
      let a = t ? 364 : 400,
        i = document.createElement('canvas');
      i.width = i.height = a;
      let r = i.getContext('2d', { willReadFrequently: !0 });
      if (!r) continue;
      let n = r.createImageData(a, a);
      for (let s = 0; s < n.data.length; s += 4) {
        let o = (e() + e() + e()) / 3;
        ((n.data[s] = n.data[s + 1] = n.data[s + 2] = t ? 0 : 255 * o),
          (n.data[s + 3] = t ? 255 - 60 * o ** 4 : 255));
      }
      (r.putImageData(n, 0, 0), t && (r.globalCompositeOperation = 'destination-out'));
      for (let s = 0; s < 4400; s++) {
        r.globalAlpha = e() * 0.74;
        let o = e() ** 7,
          l = e() * a,
          c = e() * a,
          h = e() < 0.5 ? '#3c2919' : '#fcf5db';
        s % 9
          ? M(r, h, l, c, 0.4 + 1.2 * o, 0.3 + 0.9 * e(), e() * 6)
          : j(r, h, [l, c, l + o * 17, c - o * 7, l + o * 8, c + 1 - o * 3]);
      }
      let d = i.toDataURL();
      d === 'data:,' ||
        r.isContextLost?.() ||
        !r.getImageData(0, 0, 1, 1).data[3] ||
        document.documentElement.style.setProperty(t ? '--worn' : '--paper', `url(${d})`);
    }
  }
  function Ze(e, t, a, i = 2) {
    let r = Math.min(i, window.devicePixelRatio || 1, Math.sqrt(36e5 / (t * a))),
      n = e.getContext('2d');
    return (
      (e.width = Math.max(1, Math.ceil(t * r))),
      (e.height = Math.max(1, Math.ceil(a * r))),
      n.scale(r, r),
      n
    );
  }
  function Ds(e, t, a, i, r, n, d) {
    let s = C(1876);
    (Kt(e, t, a, ['#e7b979', '#f7dfae', '#ffe7b4', '#ec9951'], 35, 0.4),
      Gt(e, r + d * 0.39, n + d * 0.273, d * 0.226, '#ffedbc', '#ffdb86a0'),
      e.save());
    let o = Math.max(t / 1600, a / 1100),
      l = i ? 220 - (t / o) * 0.097 : 0;
    (e.scale(o, a / 900), e.translate(-l, 0));
    let c = i ? -78 : 0,
      h = (u) => u.map((f, $) => [(1600 * $) / (u.length - 1), f + c]),
      L = [
        Be(
          h([490, 545, 574, 607, 593, 547, 565, 517, 536, 491, 455, 530, 608, 599, 553, 453, 436]),
          52,
          98,
        ),
        Be(
          h([538, 561, 620, 619, 659, 597, 614, 586, 507, 535, 610, 665, 660, 591, 549, 594, 518]),
          49,
          181,
        ),
        Be(
          h([573, 626, 661, 659, 690, 689, 637, 651, 601, 623, 704, 680, 632, 589, 598, 577, 582]),
          38,
          287,
        ),
        Be(
          h([726, 681, 680, 706, 725, 742, 743, 687, 672, 687, 692, 686, 679, 632, 653, 626, 632]),
          31,
          32,
        ),
        Be(
          h([720, 744, 770, 754, 778, 764, 740, 733, 667, 680, 678, 660, 692, 693, 725, 715, 642]),
          18,
          42,
        ),
      ],
      m = [
        ['#bdaca0', '#efcea0', '#988d81', '#ffe1af'],
        ['#879492', '#d8bc90', '#667583', '#f7deb0'],
        ['#536e73', '#a9a283', '#395767', '#eed39e'],
        ['#435756', '#727454', '#304752', '#e6b06b'],
        ['#213740', '#324540', '#192c34', '#6b704d'],
      ];
    for (let u = 0; u < L.length; u++) {
      if ((Wt(e, L[u], 902, m[u], 333 + u, u === 3 ? 0.62 : 1), u >= 2))
        for (let f = 0; f < 155; f++) {
          let $ = s() * 1600,
            P = wt(L[u], $) + 9 * s() + 3;
          Le(e, $, P, 5 + s() * u ** 2, m[u][2], s);
        }
      u === 3 && Gi(e, 220, wt(L[3], 220) + 4, i ? 0.66 : 0.88, !1);
    }
    for (let u of [-1, 1]) {
      (e.save(), u === 1 && (e.translate(1600, 0), e.scale(-1, 1)));
      for (let f = 0; f < 23; f++) {
        let $ = s() * 170;
        Le(e, $, 807, 40 + s() * (168 - $ * 0.83), '#142931', s, '#354238');
      }
      e.restore();
    }
    ((e.fillStyle = fa(e, 680, 900, ['#10222c00', '#101c26e1', '#101821'])),
      e.fillRect(0, 678, 1600, 222));
    for (let u = 0; u < 85; u++) {
      let f = s() * 1710 - 55;
      me(
        e,
        f,
        897 + s() * 15,
        25 + s() * 135,
        10 + ((95 * Math.abs(800 - f)) / 800) * s(),
        ['#091824', '#192932', '#544b37'],
        s,
      );
    }
    e.restore();
  }
  var wa = class {
    el;
    wind;
    width = 0;
    height = 0;
    hh = 0;
    hx = 0;
    hy = 0;
    small = !1;
    constructor(t) {
      this.el = t;
      let a = document.createElement('div');
      a.className = 'motes';
      let i = C(113);
      ((a.innerHTML = Array.from(
        { length: 35 },
        () =>
          `<i style="left:${(i() * 105).toFixed(2)}%;--n:${(2 + 5 * i()).toFixed(1)}px;animation-delay:-${i() * 10}s;animation-duration:${5 + 5 * i()}s"></i>`,
      ).join('')),
        this.el.appendChild(a));
    }
    resize(t, a) {
      ((this.width = t), (this.height = a));
      let i = (this.small = t / a <= 1.03),
        r = (this.hh = i ? a * 0.724 : k(t * 0.61, a * 1.02, a * 1.24)),
        n = (this.hx = (i ? 0.611 : 0.755) * t - r * 0.424),
        d = (this.hy = i ? a * 0.276 : -0.013 * a),
        s = this.el.querySelector('.portrait');
      s.style.cssText = `left:${n}px;top:${d}px;height:${r}px;width:${(r * 820) / 920}px`;
      let o = Ze(this.el.querySelector('.panorama'), t, a);
      ((this.wind = Ze(this.el.querySelector('.wind'), t, a, 1.4)),
        Ds(o, t, a, i, n, d, r),
        this.paint(0));
    }
    paint(t) {
      let { wind: a, width: i, height: r, hx: n, hy: d, hh: s, small: o } = this;
      a.clearRect(0, 0, i, r);
      let l = Math.max(0.52 * s, i - n - 0.32 * s),
        c = n + 0.517 * s,
        h = d + 0.202 * s;
      (j(a, '#573528', [
        c,
        h,
        c - 2,
        h - 38,
        c + 4,
        h - 32,
        c + s * 0.126,
        h + s * 0.48,
        c + s * 0.11,
        h + s * 0.5,
      ]),
        lt(a, c, h, l, s * 0.377, t, !0));
      let L = o ? 0.9 * i : 0.65 * i,
        m = ((t * 16 + 0.146 * i) % (L + 180)) - 30,
        u = (o ? 0.53 : 0.556) * r - Math.sin(t * 0.32) * 6;
      pa(a, m, u, k(r / 1060, 0.4, 0.93), t, '#273239');
    }
  };
  var fn = localSoundEffects[0];
  var pn = localSoundEffects[1];
  var mn = localSoundEffects[2];
  var $n = localSoundEffects[3];
  var Pn = localSoundEffects[4];
  var bn = localSoundEffects[5];
  var Dn = localSoundEffects[6];
  var Mn = localSoundEffects[7];
  var Wa = localSoundEffects[8];
  var Hn = localSoundEffects[9];
  var jn = localSoundEffects[10];
  var kn = localSoundEffects[11];
  var Na = localSoundEffects[12];
  var Tn = localSoundEffects[13];
  var An = localSoundEffects[14];
  var Rn = localSoundEffects[15];
  var Un = localSoundEffects[16];
  var Bn = localSoundEffects[17];
  var Jn = localSoundEffects[18];
  var Qn = localSoundEffects[19];
  var gn = localSoundEffects[20];
  var Ys = 12;
  function Fs(e, t) {
    let a = atob(t.slice(t.indexOf(',') + 1)),
      i = e.createBuffer(1, (a.length - 44) / 2, 24e3),
      r = i.getChannelData(0);
    for (let n = 0, d = 44; n < r.length; n++, d += 2) {
      let s = a.charCodeAt(d) | (a.charCodeAt(d + 1) << 8);
      r[n] = ((s << 16) >> 16) / 32768;
    }
    return i;
  }
  var zi = class {
    ctx;
    bus;
    buffers = new Map();
    voices = new Set();
    next = new Map();
    previous = new Map();
    vary = C(2304);
    constructor(t, a) {
      ((this.ctx = t), (this.bus = a));
    }
    release(t, a) {
      (t.gain.gain.setTargetAtTime(0, a, 0.003), t.source.stop(a + 0.016), this.voices.delete(t));
    }
    stop() {
      for (let t of this.voices) this.release(t, this.ctx.currentTime);
      this.next.clear();
    }
    play(t, a, { rate: i = 1, jitter: r = 0, wait: n = 0, pan: d = 0, gap: s = 0 } = {}) {
      let o = this.ctx,
        l = o.currentTime,
        c = typeof t == 'string' ? t : t[0];
      if (!c || a <= 0 || (s && l < (this.next.get(c) ?? 0))) return;
      if (this.voices.size >= Ys) {
        let D,
          B = a;
        for (let R of this.voices) {
          let X = R.level * k((R.until - l) / 0.12);
          X <= B && ((D = R), (B = X));
        }
        if (!D) return;
        this.release(D, l);
      }
      let h = c;
      if (typeof t != 'string' && t.length > 1) {
        let D = ((this.previous.get(c) ?? -1) + 1 + Math.floor(this.vary() * (t.length - 1))) % t.length;
        (this.previous.set(c, D), (h = t[D]));
      }
      let L = this.buffers.get(h);
      (L || ((L = Fs(o, h)), this.buffers.set(h, L)), s && this.next.set(c, l + s));
      let m = o.createBufferSource(),
        u = o.createGain();
      m.buffer = L;
      let f = k(i * (1 + r * (2 * this.vary() - 1)), 0.42, 2.7);
      if (((m.playbackRate.value = f), (u.gain.value = a), m.connect(u), d && o.createStereoPanner)) {
        let D = o.createStereoPanner();
        ((D.pan.value = k(d, -1, 1)), u.connect(D).connect(this.bus));
      } else u.connect(this.bus);
      let $ = l + Math.max(0, n),
        P = { source: m, gain: u, level: a, until: $ + L.duration / f };
      return (
        this.voices.add(P),
        (m.onended = () => {
          (this.voices.delete(P), m.disconnect(), u.disconnect());
        }),
        m.start($),
        !0
      );
    }
  };
  var qi = class {
    ctx;
    url;
    gain;
    bus;
    track;
    pauseTimer;
    volume = 0;
    constructor(t, a, i) {
      ((this.ctx = t),
        (this.url = i),
        (this.bus = t.createGain()),
        (this.gain = this.bus.gain),
        (this.gain.value = 0),
        this.bus.connect(a));
    }
    play() {
      if (!(!this.volume || (this.track && !this.track.paused)))
        try {
          if (!this.track) {
            let t = new Audio();
            ((t.loop = !0),
              this.ctx.createMediaElementSource(t).connect(this.bus),
              (t.src = this.url),
              (this.track = t));
          }
          this.track.play().catch(() => {});
        } catch {}
    }
    level(t, a) {
      this.volume = t;
      let i = this.ctx.currentTime;
      (this.gain.cancelScheduledValues(i),
        this.gain.setTargetAtTime(t, i, t ? 0.08 : 0.018),
        window.clearTimeout(this.pauseTimer),
        t
          ? this.play()
          : this.track &&
            !this.track.paused &&
            (a
              ? this.track.pause()
              : (this.pauseTimer = window.setTimeout(() => this.track?.pause(), 115))));
    }
    accent() {
      if (!this.volume) return;
      let t = this.ctx.currentTime;
      (this.gain.cancelScheduledValues(t),
        this.gain.setTargetAtTime(this.volume * 0.38, t, 0.012),
        this.gain.setTargetAtTime(this.volume, t + 0.16, 0.14));
    }
  };
  var i1 = '1876-melody';
  function xs() {
    try {
      return localStorage.getItem(i1) !== 'false';
    } catch {
      return !0;
    }
  }
  var za = class {
    enabled;
    effectsVolume = 1;
    musicVolume = 1;
    scene = 'quiet';
    ctx;
    song;
    soundtrack;
    master;
    foley;
    lastCue = -1;
    score = xs();
    suspended = !1;
    constructor(t, a) {
      ((this.song = a), (this.enabled = t));
    }
    unlock() {
      if (!(!this.enabled || this.suspended)) {
        if (this.ctx?.state === 'running') {
          this.soundtrack?.play();
          return;
        }
        try {
          if (!this.ctx) {
            let t = new AudioContext({ latencyHint: 'interactive' });
            ((this.ctx = t), (this.master = t.createGain()), (this.master.gain.value = 0.78));
            let a = t.createDynamicsCompressor();
            ((a.threshold.value = -12),
              (a.knee.value = 9),
              (a.attack.value = 0.003),
              (a.release.value = 0.125),
              (a.ratio.value = 6),
              this.master.connect(a).connect(t.destination),
              (this.foley = new zi(t, this.master)),
              (this.soundtrack = new qi(t, this.master, this.song)));
          }
          (this.ctx.state !== 'running' && this.ctx.resume().catch(() => {}), this.level());
        } catch {}
      }
    }
    bed() {
      return !this.score || this.scene === 'quiet' || this.scene === 'end'
        ? 0
        : this.musicVolume * (this.scene === 'menu' ? 0.39 : 0.275);
    }
    level() {
      if (!this.ctx || !this.master) return;
      let t = this.ctx.currentTime,
        a = this.enabled && !this.suspended;
      (a || this.foley?.stop(),
        this.master.gain.setTargetAtTime(a ? 0.78 : 0, t, 0.007),
        this.soundtrack?.level(a ? this.bed() : 0, this.suspended));
    }
    toggleScore() {
      this.score = !this.score;
      try {
        localStorage.setItem(i1, JSON.stringify(this.score));
      } catch {}
      this.level();
    }
    set(t) {
      ((t === 'quiet' || t === 'menu' || (this.scene === 'end' && t !== 'end')) &&
        (this.foley?.stop(), (this.lastCue = -1)),
        (this.scene = t),
        this.level());
    }
    sample(t, a, i) {
      this.enabled &&
        !this.suspended &&
        this.ctx &&
        this.effectsVolume > 0 &&
        this.foley?.play(t, a * this.effectsVolume, i) &&
        (this.lastCue = this.ctx.currentTime);
    }
    accent() {
      this.soundtrack?.accent();
    }
    tap() {
      this.ctx &&
        this.ctx.currentTime - this.lastCue > 0.035 &&
        this.sample(gn, 0.138, { jitter: 0.063 });
    }
    chime(t = 1, a = 0.21, i = 0) {
      this.sample(Bn, a, { rate: t, wait: i });
    }
    flourish(t = !0) {
      (this.accent(),
        this.sample(Wa, 0.35, { rate: t ? 0.89 : 1 }),
        (t ? [1, 1.5, 2] : [1.19, 1, 0.75]).forEach((i, r) =>
          this.chime(i, 0.33 - r * 0.035, 0.04 + r * (t ? 0.103 : 0.153)),
        ));
    }
    finish(t) {
      (this.foley?.stop(),
        this.set('end'),
        this.sample(Na, 0.41, { rate: t ? 1.02 : 0.79 }),
        this.sample(Wa, 0.4, { rate: t ? 0.89 : 1, wait: 0.015 }),
        (t ? [1, 1.5, 2, 2.24, 2.52, 2] : [1.19, 1, 0.89, 0.75]).forEach((i, r) =>
          this.chime(i, 0.38 - 0.022 * r, 0.05 + r * (t ? 0.126 : 0.212)),
        ),
        this.sample(Wa, 0.28, { rate: t ? 1.333 : 0.667, wait: t ? 0.685 : 0.72 }));
    }
  };
  function _i(e, t) {
    let a = t.map(([i, r, n]) => ({
      x: i * e.speed,
      kind: r,
      seal: Array.isArray(n) ? void 0 : n,
      sequence: Array.isArray(n) ? n : void 0,
    }));
    return { ...e, length: e.speed * e.duration, marks: a };
  }
  var Ks = [
    _i(
      {
        name: 'Grahovo',
        numeral: 'I',
        when: 'Početak jula 1876.',
        mission: 'Prenesi poruku četi na granici.',
        note: 'Na početku Veljeg rata crnogorska vojska kreće prema Hercegovini. Na tom putu pridružuju joj se hercegovački ustanici.',
        speed: 330,
        duration: 30,
      },
      [
        [3.9, 'wall', 'high'],
        [6.7, 'guard'],
        [9.1, 'guard'],
        [10.95, 'wall'],
        [13.05, 'guard', 'low'],
        [14.7, 'guard'],
        [16.3, 'wall'],
        [18.4, 'volley'],
        [21.1, 'guard'],
        [22.55, 'wall', 'high'],
        [24.35, 'volley'],
        [26.4, 'guard'],
        [27.55, 'guard'],
      ],
    ),
    _i(
      {
        name: 'Bišina',
        numeral: 'II',
        when: 'Jul 1876.',
        mission: 'Zaštiti odstupnicu Sjevernog odreda.',
        note: 'Poslije neuspjeha na Bišini, nedaleko od Nevesinja, Sjeverni odred se povlači. Put ga vodi nazad prema Vrbici.',
        speed: 354,
        duration: 34,
      },
      [
        [3, 'guard'],
        [4.3, 'guard'],
        [5.66, 'wall', 'high'],
        [7.25, 'volley'],
        [9, 'wall'],
        [10.65, 'guard'],
        [11.83, 'guard'],
        [13.15, 'volley', 'low'],
        [15.2, 'wall'],
        [16.54, 'guard'],
        [17.75, 'volley'],
        [19.55, 'guard'],
        [20.65, 'guard'],
        [22, 'wall', 'high'],
        [23.58, 'guard'],
        [25.1, 'duel', ['dash', 'attack']],
        [27.5, 'volley'],
        [29.27, 'wall'],
        [30.58, 'guard'],
        [31.65, 'guard'],
      ],
    ),
    _i(
      {
        name: 'Vrbica',
        numeral: 'III',
        when: '27. jul 1876. · Predveče',
        mission: 'Probij se do logora prije svitanja.',
        note: 'Uoči bitke crnogorski i hercegovački borci okupljaju se kod Vrbice. Osmanske snage pod Muktar-pašom stižu u Bileću.',
        speed: 370,
        duration: 38,
      },
      [
        [2.7, 'volley'],
        [4.45, 'wall'],
        [5.8, 'guard'],
        [6.76, 'guard'],
        [8.25, 'wall', 'high'],
        [9.58, 'guard'],
        [10.7, 'volley'],
        [12.46, 'wall'],
        [13.82, 'guard'],
        [14.9, 'guard'],
        [16.32, 'duel', ['jump', 'attack', 'attack']],
        [18.75, 'wall'],
        [20.32, 'volley', 'low'],
        [21.84, 'guard'],
        [22.95, 'guard'],
        [24.25, 'wall'],
        [25.6, 'volley'],
        [27.3, 'wall', 'high'],
        [28.78, 'guard'],
        [29.8, 'guard'],
        [30.77, 'guard'],
        [32.11, 'volley'],
        [33.84, 'wall'],
        [35.04, 'guard'],
        [36, 'guard'],
      ],
    ),
    _i(
      {
        name: 'Vučji do',
        numeral: 'IV',
        when: '28. jul 1876. · Jutro',
        mission: 'Odbij osmanski napad i stigni do barjaka.',
        note: 'Na Vučjem dolu, istočno od Bileće, crnogorske snage i hercegovački ustanici pod vođstvom knjaza Nikole odnijeli su pobjedu. Velji rat trajao je do 1878. godine.',
        speed: 388,
        duration: 45,
      },
      [
        [2.8, 'guard'],
        [3.79, 'guard'],
        [4.95, 'wall'],
        [6.16, 'volley'],
        [7.65, 'guard'],
        [8.59, 'guard'],
        [9.9, 'wall', 'high'],
        [11.24, 'volley'],
        [12.98, 'wall'],
        [14.34, 'duel', ['dash', 'jump', 'attack']],
        [16.71, 'guard'],
        [17.79, 'volley'],
        [19.38, 'wall'],
        [20.64, 'guard'],
        [21.59, 'guard'],
        [22.88, 'volley', 'low'],
        [24.45, 'guard'],
        [25.54, 'wall'],
        [26.76, 'wall'],
        [28.1, 'volley'],
        [29.56, 'guard'],
        [30.54, 'guard'],
        [31.49, 'guard'],
        [32.71, 'wall', 'high'],
        [34.05, 'volley'],
        [35.54, 'guard'],
        [36.55, 'wall'],
        [37.73, 'guard'],
        [38.68, 'guard'],
        [40, 'volley'],
        [42.25, 'duel', ['jump', 'attack', 'dash', 'attack', 'jump', 'attack']],
      ],
    ),
  ];
  var x3 = 1 / 120;
  var Oi = 0.405,
    r1 = 0.52;
  var Gs = 34,
    K3 = Gs + 10;
  var qa = 185;
  var n1 = 32,
    d1 = 72,
    G3 = d1 * 9.81,
    w3 = d1 * 4.3;
  var ct = (e, t) => ({ x: e, y: t });
  function we(e, t, a) {
    return ct(S(e.x, t.x, a), S(e.y, t.y, a));
  }
  function oe(e, t, a) {
    return ct(e.x + t, e.y + a);
  }
  function o1(e, t, a, i, r) {
    let n = t.x - e.x,
      d = t.y - e.y,
      s = Math.hypot(n, d),
      o = k(s, Math.abs(a - i) + 0.001, a + i - 0.001),
      l = s ? n / s : 0,
      c = s ? d / s : 1,
      h = (a * a - i * i + o * o) / (2 * o),
      L = r * Math.sqrt(Math.max(0, a * a - h * h));
    return { bend: oe(e, l * h + c * L, c * h - l * L), end: oe(e, l * o, c * o) };
  }
  var _a = [
    [0.35, -32.75, -6, 0.18],
    [0.48, -42, -29, 1.02],
    [0.61, -29, -43, 1.27],
    [0.74, -2, -32, 0.83],
    [0.85, 22, -25, 0.28],
    [0.95, 36, -13, -0.18],
    [1, 32, -6, -0.06],
  ];
  function ws(e) {
    if (e <= 0.35) return { x: 32 - e * qa, y: -6, roll: S(-0.06, 0.18, pe((e - 0.21) / 0.14)) };
    let t = 1;
    for (; e > _a[t][0];) t++;
    let a = _a[t - 1],
      i = _a[t],
      r = (e - a[0]) / (i[0] - a[0]),
      n = _a[t - 2] ?? [0.29, a[1] + 0.06 * qa, -6, 0],
      d = _a[t + 1] ?? [1.06, 32 - 0.06 * qa, -6, 0],
      s = (o) => {
        let l = ((i[o] - n[o]) / (i[0] - n[0])) * (i[0] - a[0]),
          c = ((d[o] - a[o]) / (d[0] - a[0])) * (i[0] - a[0]);
        return S(a[o], i[o], pe(r)) + r * (1 - r) * ((1 - r) * l - r * c);
      };
    return { x: s(1), y: s(2), roll: s(3) };
  }
  function Oa(e) {
    let t = O(e.distance / qa, 1),
      a = pe((e.speed - 15) / 200),
      i = pe(e.lift / 34),
      r = 1 - e.dodge / r1,
      n = pe(r / 0.18) * pe((1 - r) / 0.32),
      d = 1 - e.attack / Oi,
      s = pe(d / 0.16) * pe((1 - d) / 0.32),
      o = pe((d - 0.14) / 0.49),
      l = Math.sin(o * Math.PI) * s,
      c = e.duelMove === 'jump' ? s : 0,
      h = pe(e.victory ?? 0),
      L = Math.sin((t + 0.08) * N),
      m = Math.cos((t - 0.16) * N * 2),
      u = a * (1 - i) * (1 - n),
      f =
        S(0.035 + a * 0.145 + 0.027 * L * u, 0.97, n) +
        s * (o * 0.23 - 0.085) -
        e.hurt * 0.38 +
        i * 0.105 -
        e.slope * 0.18 -
        0.065 * h +
        c * 0.27,
      $ = ct(
        3 * l - 6 * e.hurt,
        -56 + 3.3 * m * u + e.landing * 7 + n * 24 + i * 4 + e.guard * 3 + l * 2 + c * 13,
      ),
      P = oe($, Math.sin(f) * 36, -Math.cos(f) * 36 + Math.sin(e.time * 4) * 0.56),
      D = oe(P, 4 + 5 * n - e.hurt * 3, -17 + 9 * n),
      B = (L * u + (o - 0.45) * s * 2) * 4.2;
    function R(E) {
      let g = oe($, (E ? 1 : -1) * 2 - B * 0.36, 0),
        G = ws(O(t + (E ? 0 : 0.5), 1)),
        ue = ct(E ? -18 - e.guard * 7 - 5 * h : 19 + e.guard * 5 + 4 * h, -6),
        Qa = we(ue, G, a);
      Qa.y -= e.slope * Qa.x;
      let fe = S(-e.slope * 0.8, G.roll - e.slope, a),
        ft = pe((110 - e.vy) / 395),
        Br = E ? ct(S(18, 32, ft), S(-38, -12, ft)) : ct(S(-37, -19, ft), S(-32, -24, ft));
      fe = S(fe, E ? 0.15 : 1.08, i);
      let ga = we(Qa, Br, i);
      return (
        (ga = we(ga, E ? ct(-49, -8) : ct(31, -7), n)),
        (fe = S(fe, E ? 0.43 : -0.11, n)),
        { root: g, ...o1(g, ga, 32.6, 31.8, 1), roll: fe }
      );
    }
    function X(E) {
      let Z = E ? 1 : -1,
        g = oe(P, Z * (B - 3), 4 + Z * 1.1),
        G = Math.cos(N * (t - 0.008)) * Z,
        ue = oe(g, E ? 18 - 24 * G : 9 - 30 * G, 17 + 13 * G),
        Qa = E ? oe(g, 29, 19) : oe(g, 34, -1),
        fe = we(Qa, ue, a);
      ((fe = we(fe, E ? oe(g, -25, 19) : oe(g, 34, -14), i)),
        (fe = we(fe, E ? oe(g, -37, 16) : oe(g, 24, 26), n)));
      let ft = e.side > 0,
        Br = ft ? oe(g, 15, -36) : oe(g, 17, 32),
        ga = ft ? oe(g, 32, 24) : oe(g, 31, -23),
        pt = we(Br, ga, o);
      ((pt.x += Math.sin(Math.PI * o) * 26),
        e.duelMove === 'jump'
          ? ((pt.x = g.x + 18 + o * 19), (pt.y = g.y + 28 - 12 * o))
          : e.duelMove === 'dash'
            ? ((pt.x = g.x + 8 + o * 31), (pt.y = g.y - 35 + 29 * o))
            : e.duelMove === 'attack' && ((pt.x = g.x + 32), (pt.y = g.y - 6)),
        (fe = we(fe, E ? pt : oe(g, -28, 15), s)),
        (fe = we(fe, E ? oe(g, 21, 13) : oe(g, -21, 27), e.hurt)),
        (fe = we(fe, E ? oe(g, -18, -42) : ct(n1, -110), h)));
      let Pe = S(-1.13, -0.72 + 0.57 * G, a);
      return (
        (Pe = S(Pe, 0.56, i)),
        (Pe = S(Pe, 2.95, n)),
        (Pe = S(Pe, ft ? S(-2.35, 0.69, o) : S(1.21, -1.09, o), s)),
        e.duelMove === 'jump' && (Pe = S(Pe, S(0.97, 0.28, o), s)),
        e.duelMove === 'dash' && (Pe = S(Pe, S(-1.9, 0.08, o), s)),
        e.duelMove === 'attack' && (Pe = S(Pe, -1.38, s)),
        (Pe = S(Pe, -2.2, h)),
        { root: g, ...o1(g, fe, 23.5, 23.8, -1), blade: Pe }
      );
    }
    return {
      hips: $,
      chest: P,
      head: D,
      lean: f,
      dip: n,
      legFar: R(!1),
      legNear: R(!0),
      armFar: X(!1),
      armNear: X(!0),
      punch: l,
      cut: o,
      attack: s,
      running: u,
      phase: t,
      victory: h,
    };
  }
  var x = '#101c25',
    $e = '#ffcd67',
    Sn = '#fff2c2',
    c1 = '#e43019',
    En = new Map(),
    Ws = (e) => (En.has(e) || En.set(e, new Path2D(e)), En.get(e));
  function T(e, t, a, i, r = 1.65) {
    let n = Ws(t);
    ((e.fillStyle = a), e.fill(n), i && ((e.strokeStyle = i), (e.lineWidth = r), e.stroke(n)));
  }
  function er(e, t, a, i) {
    (e.translate(t.x, t.y),
      e.rotate(Math.atan2(t.x - a.x, a.y - t.y)),
      e.scale(1, Math.hypot(t.x - a.x, t.y - a.y) / i));
  }
  function Ns(e, t, a, i, r) {
    (e.save(),
      e.translate(t.x, t.y),
      e.rotate(a),
      T(
        e,
        'M-5-6L4-5L6-2L13 1Q16 1 15 4L13 6L-5 6L-6 3Z',
        i ? (r ? '#b75d2e' : '#78422f') : '#392d2b',
        x,
      ),
      T(e, 'M-5 2L2 4L15 2L13 6L-5 6Z', x),
      i
        ? T(e, 'M-3-3L0-3L4 3H1ZM2-4L5-3L8 2L6 2ZM11 0L14 0L12 2L9 2Z', r ? '#ffd086' : '#b87f47')
        : T(e, 'M-2-3L5-2L9 1L1 1Z', '#866048'),
      e.restore());
  }
  function s1(e, t, a, i) {
    (e.save(),
      er(e, t.bend, t.end, 32),
      a
        ? (T(e, 'M-6-3L6-2L7 8L4 31L-4 31L-7 13Z', i ? Sn : '#bb956c', x),
          T(e, 'M-6 2L5 3L4 7L-2 8L-1 15L-3 17L1 16L-2 24L3 22L-4 28L-6 14Z', i ? '#b67a4d' : '#644533'),
          T(e, 'M-6 7L6 6L6 9L-6 10ZM-5 25L5 24L5 27L-5 28Z', '#81281c'),
          T(e, 'M3 10L6 8L3 22L1 25Z', '#ffcf82'))
        : (T(e, 'M-6-4L7-3L6 9L4 30L-5 30L-7 11Z', i ? '#31435b' : '#212f45', x),
          T(e, 'M-7 10L6 10L5 31L-6 32Z', '#312729', x),
          T(e, 'M-6 11L6 10L6 13L-6 14ZM2 15L4 14L3 26L0 29Z', '#76503a')),
      e.restore(),
      Ns(e, t.end, t.roll, a, i),
      e.save(),
      er(e, t.root, t.bend, 33),
      a
        ? (T(
            e,
            'M-11-4Q-2-12 10-5L13 8L12 20L8 30Q10 38 0 38L-9 35L-8 31L-13 22L-14 8Z',
            i ? '#344a62' : '#1d3043',
            x,
            2,
          ),
          T(e, 'M-12 0L1 1L-4 9L9 5L-3 16L-1 25L5 28L-4 31L4 37L-8 34L-7 30L-12 21Z', '#162536'),
          T(e, 'M0 0L9-3L11 9L7 14L10 13L5 26L4 30L0 18L5 12L0 14L6 6L-2 8Z', i ? '#557188' : '#364b5e'),
          T(e, 'M7-1L10 1L11 8L8 17L9 7L7 9L10 4Z', i ? '#b7b39b' : '#6b7b80'))
        : (T(
            e,
            'M-10-4Q-1-10 9-6L10 12L8 23L8 32L5 37L-6 37L-8 31L-10 16Z',
            i ? '#2b4967' : '#1a3048',
            x,
          ),
          T(e, 'M-9 0L4 4L-4 9L7 7L-4 19L2 27L-2 30L6 35L-6 36L-8 25Z', '#162438'),
          T(e, 'M7 4L8 3L6 28L4 32L4 20Z', i ? '#ce4e30' : '#70332e')),
      e.restore());
  }
  function zs(e, t, a, i) {
    (e.save(),
      e.translate(t.head.x, t.head.y),
      e.rotate(
        0.13 * t.lean - 0.18 * i.hurt + t.running * 0.04 * Math.sin(t.phase * 12.56) - t.victory * 0.16,
      ),
      T(e, 'M-7-3L1-6L6 13L-7 17L-9 9Z', '#b76538', x),
      T(e, 'M-8-8L1-13L8-9L9-5L8-2L12 2L9 3L9 8L7 11L0 10L-5 6L-8 3Z', '#efa358', x),
      T(e, 'M-1-8L5-8L7-4L4-4L8 1L6 3L3 1L-2 4L0 8L6 10L-1 10L-5 6L-6-5Z', '#b95b32'),
      T(e, 'M7-7L8-3L6-2L10 1L7 1L4-1L0 2L2-4ZM8 6L8 9L4 9Z', '#ffda81'),
      T(e, 'M-9-8L7-10L8-7L0-7L-2-4L-3 3L-6-1L-7 6L-12 8L-10 4L-14 4L-10-1L-12-4Z', x),
      T(e, 'M-5-1L-3-2L-3 2L-5 2Z', '#efa051'),
      T(e, 'M9-4L8-2L4-3L1-5L4-5ZM9 2Q5 1 1 4L-2 4L1 6L6 4L11 6L13 4L10 4Z', x),
      M(e, x, 6.6, -1.8, 1.2, 1.2),
      a === 'hero'
        ? (T(e, 'M-12 0L-8 4L-10 8L-17 11L-13 6L-20 6L-14 4L-19 1L-12 2Z', x),
          T(e, 'M-13 3L-8 3L-11 5L-16 5Z', '#534035'),
          T(e, 'M-12-6L-11-14Q-3-18 8-14L10-8Q1-10-12-6Z', c1, x, 1.7),
          T(e, 'M-12-6L-12-11L8-13L10-7L4-7Z', x),
          T(e, 'M-10-13L-2-15L7-14L-4-13Z', $e),
          T(e, 'M1-12L4-12L4-10L2-9Z', $e))
        : (T(e, 'M-12-7L-8-19L6-18L9-6Z', a === 'officer' ? '#a21618' : '#cb261e', x),
          T(e, 'M-9-15L-7-18L6-17L7-15L-4-15L-5-8L-11-7Z', '#ff5d31'),
          T(e, 'M-11-7L-8-17L-2-18L-5-11L-4-7Z', '#872126'),
          a === 'officer' && T(e, 'M-11-10L8-9L8-7L-12-7Z', $e),
          (e.lineWidth = 2.5),
          j(e, x, [-1, -19, -11, -18, -16, -9 + Math.sin(i.time * 10) * 2], !1),
          T(e, 'M-2 5L1 9L8 10L6 14L0 12L-3 9Z', x)),
      e.restore());
  }
  function qs(e, t, a) {
    if ((e.save(), e.translate(t.hips.x, t.hips.y), e.rotate(t.lean), a === 'hero')) {
      (T(e, 'M-14-3L-15-24Q-17-39-7-43L6-44L14-34L15-26L11-17L13-4L8 5L-13 4Z', c1, x, 2.2),
        T(e, 'M-13-2L-14-30L-8-41L-4-34L-1-16L11-20L2-11L12-8L10 1Z', '#8b1e1a'),
        T(e, 'M-6-42L6-45L12-39L11-26L8-31L4-30Z', Sn, x, 1),
        T(e, 'M-5-42L6-31L8-14L6-11L4-29Z', $e),
        T(e, 'M12-35L16-28L13-17L11-16Z', '#ff9a46'),
        T(e, 'M-15-36L-11-39L-8-30L-8-13L-11-14Z', $e),
        (e.lineWidth = 1.5));
      for (let i = 0; i < 4; i++) {
        let r = -31 + i * 4.4;
        (j(e, $e, [-2, r + 2, 5, r, 11, r - 0.6], !1), M(e, $e, -2, r + 1, 1.5, 1.4));
      }
      (T(e, 'M-15-11Q-2-9 13-13L15-4L-16-1Z', '#b46531', x),
        T(e, 'M-13-8L13-11L14-9L-14-6Z', '#ffc565'),
        T(e, 'M3-10L10-11L11-5L4-4Z', $e, x, 1),
        T(e, 'M-14-2L14-5L12 1L-12 4Z', '#bc231a', x, 1));
    } else {
      let i = a === 'officer';
      (T(e, 'M-15-37L-6-44L10-42L16-29L12-6L17 10L-20 8L-14-12Z', i ? '#18354f' : '#2e5072', x, 2.2),
        T(e, 'M-14-36L-8-38L-3-24L-4-19L9-17L-5-9L0 6L-18 7L-12-14Z', '#172b42'),
        T(e, 'M-8-44H9L11-39L-6-37Z', '#c83122', x, 1),
        T(e, 'M9-39L12-37L8 5L6 4Z', i ? $e : '#bf4531'),
        T(e, 'M-10-42L-4-43L14-17L12-10Z', i ? '#c83a1e' : '#ffe1a8', x, 1.2),
        T(e, 'M-15-12L14-14L14-8L-15-6Z', i ? '#d04320' : '#714632', x),
        T(e, 'M4-13L11-14L11-8L5-8Z', $e, x, 0.8));
      for (let r = 0; r < 4; r++) M(e, $e, 7, -34 + r * 5.3, 1.15, 1.15);
      i &&
        (T(e, 'M-17-37L-13-42L1-40L3-34L-12-32L-15-27Z', $e, x, 1.1),
        T(e, 'M-20 6L14 8L16 10L-19 9Z', $e));
    }
    e.restore();
  }
  function l1(e, t, a, i) {
    let r = a === 'hero',
      n = r ? (i ? Sn : '#d6975b') : i ? '#375b77' : '#253e55',
      d = r ? (i ? '#bd7744' : '#884832') : '#192e46';
    (e.save(),
      er(e, t.root, t.bend, 24),
      T(e, 'M-8-2Q-4-11 5-6L9-1L8 10L9 14L6 18L7 23Q3 31-6 26L-8 19L-7 16L-10 9Z', n, x, 1.9),
      T(e, 'M-8-1L-4-5L-4 5L-2 10L5 4L0 13L4 11L-4 19L5 16L1 24L-6 25L-7 20L-4 16L-8 10Z', d),
      r
        ? (T(e, 'M-7-2L-2-6L5-5L1 0L-2 1L0 6L-4 7Z', '#fff8d2'),
          T(e, 'M-7 18L6 14L8 20L-6 24Z', n, x, 1.1))
        : (T(e, 'M-7-4L4-7L7-4L-5 0L-8 3Z', a === 'officer' ? $e : '#d0a263', x, 1),
          a === 'officer' && T(e, 'M-7 3L7-1L8 5L-7 8Z', '#ecb751')),
      e.restore(),
      e.save(),
      er(e, t.bend, t.end, 24),
      T(e, 'M-6-1L-1-5L6-3L6 5L4 21L-4 22L-7 7Z', r ? '#d9813d' : n, x),
      T(e, 'M-6 1L-1 1L1 9L5 8L1 11L0 21L-4 20Z', r ? '#9d4628' : d),
      r
        ? T(e, 'M3-2L6 1L3 18L2 7Z', '#ffce78')
        : (T(e, 'M-6 13L5 11L5 19L-5 20Z', '#c83c26', x, 1),
          a === 'officer' && T(e, 'M-6 11L6 10L5 13L-6 15Z', $e)),
      e.restore(),
      e.save(),
      e.translate(t.end.x, t.end.y),
      i && a !== 'sentinel'
        ? (e.rotate(t.blade),
          T(e, 'M-10-2L0-2L3-6L9-6L8-2Q34 3 55-4Q42 6 8 5L9 8L4 8L2 2L-10 2Z', x, x),
          T(e, 'M9-1Q35 3 53-3Q39 5 9 4Z', '#fff4cf'),
          T(e, 'M9-1L32 1L11 2Z', '#9ba8a2'),
          T(e, 'M4-6H7V7H4ZM-10-2H-6V2H-10Z', $e))
        : i &&
          (T(e, 'M-26 1L-19-4L52-5L53-1L-9 2L-23 9Z', '#835032', x, 2),
          T(e, 'M0-5L57-6V-3L3-2Z', '#525864', x, 1)),
      T(e, 'M-5-3L0-6L5-3L6 2L1 6L-4 4Z', '#d67c3c', x, 1.55),
      T(e, 'M-4-3L0-5L4-2L0-2L-1 2Z', '#ffc46f'),
      e.restore());
  }
  function _s(e, t, a) {
    let i = t.hips.x - 10,
      r = t.hips.y - 4,
      n = a.time * 16,
      d = 24 + 33 * k(a.speed / 345),
      s = 12 - 12 * t.running + 7 * Math.sin(n) + a.vy * 0.034,
      o = r + s - 2;
    (e.beginPath(),
      e.moveTo(i + 7, r - 5),
      e.bezierCurveTo(i - 18, r + 12 * Math.cos(n - 0.8), i - d * 0.61, o - 18, i - d, o),
      e.lineTo(i - d + 12, o + 1),
      e.lineTo(i - d + 6, o + 8),
      e.bezierCurveTo(i - d * 0.7, o - 7, i - 15, r + 7 + 10 * Math.cos(n - 0.8), i + 6, r + 3),
      (e.fillStyle = '#d52615'),
      e.fill(),
      (e.lineWidth = 1.7),
      (e.strokeStyle = '#4e1c19'),
      e.stroke(),
      j(e, '#ff8c33', [
        i,
        r - 3,
        i - 19,
        r + 7 * Math.cos(n - 0.8),
        i - d + 14,
        o - 3,
        i - d * 0.58,
        o - 2,
      ]));
  }
  function Os(e, t, a, i) {
    let r = Oi - a.attack;
    if (r < 0.075 || r > 0.319) return;
    let n = [],
      d = [],
      s = Math.min(0.11, r - 0.051);
    for (let o = 0; o <= 7; o++) {
      let l = (s * o) / 7,
        c =
          o === 0
            ? t.armNear
            : Oa({ ...a, attack: a.attack + l, distance: a.distance - a.speed * l, time: a.time - l })
                .armNear,
        h = Math.cos(c.blade),
        L = Math.sin(c.blade),
        m = c.end.x - l * a.speed + 3 * L,
        u = c.end.y + l * a.vy - 3 * h,
        f = 55 - 14 * Math.sin((Math.PI * o) / 7);
      (n.push(m + 55 * h, u + 55 * L), d.unshift(m + f * h, u + f * L));
    }
    (e.save(),
      (e.globalAlpha *= pe((0.32 - r) / 0.067) * pe((r - 0.075) / 0.06)),
      j(e, i ? '#ffca5e8a' : '#ff6e4357', [...n, ...d]),
      (e.lineWidth = 3.3),
      j(e, i ? '#fff8cb' : '#ff995e', n, !1),
      (e.lineWidth = 1.1),
      j(e, i ? '#ffefaa' : '#ff9153', d, !1),
      e.restore());
  }
  function ei(e, t, a) {
    let i = Oa(t),
      r = a === 'hero';
    ((e.lineJoin = 'round'),
      (e.lineCap = 'round'),
      r && _s(e, i, t),
      l1(e, i.armFar, a, !1),
      s1(e, i.legFar, r, !1),
      s1(e, i.legNear, r, !0),
      qs(e, i, a),
      zs(e, i, a, t),
      i.attack && t.duelMove !== 'attack' && Os(e, i, t, r),
      l1(e, i.armNear, a, !0));
  }
  var Pa = (e, t) => ({ x: e, y: t }),
    ma = (e, t) => Math.hypot(e.x - t.x, e.y - t.y),
    $a = (e, t, a) => Pa(S(e.x, t.x, a), S(e.y, t.y, a));
  var Zn = class {
    dots = [];
    length = 0;
    constructor(t) {
      let a = t.map(([r, n]) => Pa(r, n)),
        i = (r) => {
          let n = this.dots.at(-1);
          if (n) {
            let d = ma(r, n);
            if (d < 0.001) return;
            this.length += d;
          }
          this.dots.push({ ...r, d: this.length });
        };
      i(a[0]);
      for (let r = 1; r < a.length - 1; r++) {
        let n = a[r],
          d = a[r - 1],
          s = a[r + 1],
          o = Math.min(94, 0.48 * ma(n, d), 0.48 * ma(n, s)),
          l = $a(n, d, o / ma(n, d)),
          c = $a(n, s, o / ma(n, s));
        for (let h = 0; h <= 12; h++) {
          let L = h / 12;
          i($a($a(l, n, L), $a(n, c, L), L));
        }
      }
      i(a.at(-1));
    }
    at(t, a = 0) {
      let i = 0,
        r = this.dots.length - 1;
      for (; r - i > 1;) {
        let c = (r + i) >> 1;
        this.dots[c].d <= t ? (i = c) : (r = c);
      }
      let n = this.dots[i],
        d = this.dots[r],
        s = d.d - n.d,
        o = k((t - n.d) / s),
        l = a / s;
      return Pa(S(n.x, d.x, o) - (d.y - n.y) * l, S(n.y, d.y, o) + (d.x - n.x) * l);
    }
    closest(t) {
      let a = 1 / 0,
        i = 0;
      for (let r = 1; r < this.dots.length; r++) {
        let n = this.dots[r - 1],
          d = this.dots[r],
          s = d.x - n.x,
          o = d.y - n.y,
          l = k(((t.x - n.x) * s + (t.y - n.y) * o) / (s * s + o * o)),
          c = (t.x - n.x - l * s) ** 2 + (t.y - n.y - l * o) ** 2;
        c < a && ((a = c), (i = S(n.d, d.d, l)));
      }
      return { ...this.at(i), d: i };
    }
  };
  var _ = (e, ...t) => ({ title: e, groups: t });
  function tr(e, t, a, i, r, n, d, s, o, l) {
    return {
      name: e,
      roman: t,
      when: a,
      aim: i,
      after: r,
      money: n,
      roads: d.map((c) => new Zn(c)),
      sites: s.map(([c, h]) => Pa(c, h)),
      start: Pa(...o),
      waves: l,
    };
  }
  var e2 = [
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
    ],
    h1 = [
      [480, 318],
      [620, 318],
      [698, 470],
      [836, 425],
      [832, 280],
      [973, 248],
    ],
    L1 = [
      [676, 300],
      [782, 320],
      [854, 169],
      [969, 171],
    ],
    Vn = [
      [710, 325],
      [778, 198],
      [861, 312],
      [976, 313],
    ],
    t2 = [
      tr(
        'Grahovo',
        'I',
        'Početak jula 1876.',
        'Sačuvaj prilaz selu.',
        'S Grahova su crnogorski bataljoni krenuli prema Hercegovini. Na putu su im se pridružili hercegovački ustanici.',
        225,
        [e2],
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
          _('Izvidnica', [0, 'line', 7, 1.18]),
          _('U trku', [0, 'line', 4], [0, 'scout', 6, 0.68]),
          _('Zbijeni redovi', [0, 'line', 9, 0.57], [0, 'guard', 2, 1.1], [0, 'scout', 4]),
          _('Garda', [0, 'guard', 3], [0, 'line', 6, 0.63], [0, 'guard', 2], [0, 'scout', 5, 0.51]),
          _(
            'Pod barjakom',
            [0, 'standard', 1],
            [0, 'guard', 4, 0.84],
            [0, 'line', 10, 0.48],
            [0, 'scout', 7, 0.58],
            [0, 'guard', 2],
          ),
        ],
      ),
      tr(
        'Bišina',
        'II',
        'Jul 1876.',
        'Zadrži oba prilaza mostu.',
        'Poslije neuspjeha kod Bišine, nedaleko od Nevesinja, Sjeverni odred povukao se prema crnogorskoj granici.',
        285,
        [
          [[0, 146], [167, 134], [293, 269], [322, 107], [441, 125], ...h1],
          [[0, 469], [148, 467], [230, 330], [324, 505], [455, 465], ...h1],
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
          _('Dvije staze', [0, 'line', 7, 1.08], [1, 'line', 7, 1, 1.5]),
          _('Brza smjena', [1, 'scout', 8, 0.75], [0, 'guard', 3, 1.6, 0.8], [0, 'line', 5]),
          _('Prvi konjanici', [0, 'horse', 3, 1.9], [1, 'line', 10, 0.76, 0.8], [0, 'scout', 6, 0.68]),
          _(
            'Prolaz kroz šumu',
            [1, 'standard', 1],
            [0, 'guard', 5, 1.25],
            [1, 'line', 11, 0.64],
            [0, 'horse', 3, 1.15],
          ),
          _(
            'S obje strane',
            [0, 'horse', 5, 1.05],
            [1, 'guard', 5, 1.15],
            [1, 'scout', 9, 0.48],
            [0, 'line', 8, 0.6],
          ),
          _(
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
      tr(
        'Vrbica',
        'III',
        '27. jul 1876. · Predveče',
        'Odbrani logor prije svitanja.',
        'Uoči bitke crnogorski borci i hercegovački ustanici okupili su se kod sela Vrbice. Osmanska vojska stigla je u Bileću.',
        315,
        [
          [[0, 184], [178, 162], [267, 366], [466, 382], [421, 129], [595, 126], ...L1],
          [[0, 460], [201, 481], [295, 272], [394, 205], [521, 493], [702, 482], ...L1],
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
          _('U sumrak', [0, 'line', 7, 0.76], [1, 'scout', 7, 0.84, 0.85], [0, 'guard', 2]),
          _(
            'Noćna straža',
            [1, 'guard', 5, 1.2],
            [0, 'horse', 4, 1.55],
            [1, 'line', 6, 0.75],
            [0, 'scout', 5, 0.6],
          ),
          _(
            'Osmanski barjaci',
            [0, 'standard', 1],
            [1, 'standard', 1, 1, 2],
            [0, 'line', 10, 0.62],
            [1, 'line', 11, 0.58],
            [0, 'horse', 3],
          ),
          _(
            'Konjica',
            [1, 'horse', 6, 1.18],
            [0, 'guard', 6, 1.12],
            [0, 'scout', 8, 0.48],
            [1, 'horse', 3, 0.92],
          ),
          _(
            'Među borovima',
            [0, 'line', 14, 0.53],
            [1, 'guard', 6, 1.07, 1],
            [0, 'standard', 2, 1.3],
            [1, 'horse', 5, 1.08],
            [0, 'guard', 4],
          ),
          _(
            'Pred zoru',
            [0, 'guard', 6, 0.84],
            [1, 'horse', 6, 1.4],
            [1, 'scout', 10, 0.48],
            [0, 'horse', 4, 0.87],
            [0, 'guard', 4],
          ),
          _(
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
      tr(
        'Vučji do',
        'IV',
        '28. jul 1876. · Jutro',
        'Izdrži osam talasa i sačuvaj barjak.',
        'Na Vučjem dolu crnogorska vojska i hercegovački ustanici pod vođstvom knjaza Nikole odnijeli su pobjedu. Velji rat trajao je do 1878. godine.',
        365,
        [
          [[0, 112], [170, 105], [310, 247], [363, 99], [609, 122], ...Vn],
          [[0, 306], [168, 309], [327, 432], [479, 238], [569, 308], ...Vn],
          [[0, 499], [179, 503], [284, 392], [452, 496], [621, 482], ...Vn],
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
          _(
            'Tri pravca',
            [0, 'line', 7, 1.09],
            [1, 'line', 6, 0.97, 2.1],
            [2, 'scout', 7, 0.83, 1],
            [1, 'guard', 2],
          ),
          _(
            'Prvi pritisak',
            [0, 'scout', 6, 0.8],
            [1, 'guard', 5, 1.3],
            [2, 'horse', 5, 1.28, 0.92],
            [0, 'line', 6, 0.7],
            [1, 'scout', 5, 0.68],
          ),
          _(
            'Na visoravni',
            [0, 'guard', 6, 1.23],
            [1, 'standard', 2, 1.8],
            [1, 'line', 9, 0.69],
            [2, 'line', 10, 0.83],
            [0, 'horse', 3],
          ),
          _(
            'Konjanici iz doline',
            [0, 'horse', 6, 1.27],
            [1, 'horse', 5, 1.06, 1.65],
            [2, 'horse', 6, 1.06, 3.2],
            [1, 'guard', 5],
          ),
          _(
            'Zastave u dimu',
            [2, 'standard', 2, 1.25],
            [2, 'line', 12, 0.58],
            [1, 'guard', 7, 1.05],
            [0, 'line', 10, 0.67],
            [1, 'horse', 4],
            [0, 'guard', 4],
          ),
          _(
            'Juriš garde',
            [0, 'guard', 7, 1.03],
            [1, 'guard', 6, 1.12, 0.7],
            [2, 'guard', 6, 1.08, 1],
            [0, 'scout', 8, 0.51],
            [1, 'horse', 6, 0.8],
            [2, 'line', 6, 0.59],
          ),
          _(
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
          _(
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
    ];
  function u1(e, t, a, i, r) {
    (M(e, '#0a1a2388', t, a, i, r), M(e, '#111d2345', t + i * 0.14, a, i * 1.2, r * 1.2));
  }
  function ba(e, t, a, i, r = !1) {
    (e.save(),
      e.translate(t, a),
      e.scale(i, i),
      (e.lineJoin = 'round'),
      u1(e, 0, -1, 29, 7),
      I(e, 'M-29 0L-10-36L13-37L30-6L6 2Z', r ? '#ad311c' : '#c7a475', H, 2),
      j(e, r ? '#e85a22' : '#ffe1a0', [-27, -1, -10, -34, 6, 0]),
      j(e, '#563429', [-7, -34, 12, -35, 28, -6, 19, -5]),
      j(e, H, [-20, -1, -10, -23, -4, 1]),
      b(e, H, 1.4, [-35, 2, -8, -37, 14, -37, 36, -2]),
      j(e, '#fff9d1', [-26, -1, -12, -32, -20, -2, -10, -22, -19, 0]),
      r && (b(e, '#fee390', 2, [-3, -27, 17, -29]), b(e, '#fee390', 2, [3, -31, 14, -7])),
      e.restore());
  }
  function f1(e, t, a, i, r, n) {
    (e.save(),
      e.translate(t, a),
      e.rotate(r),
      M(e, n, 0, 0, i, i),
      M(e, '#ae211b', i * 0.36, -i * 0.18, i * 0.8, i * 0.8));
    let d = [];
    for (let s = 0; s < 10; s++) {
      let o = i * (s % 2 ? 0.17 : 0.42);
      d.push(i * 0.99 + Math.cos(s * Math.PI * 0.2) * o, Math.sin(s * Math.PI * 0.2) * o);
    }
    (j(e, n, d), e.restore());
  }
  function p1(e, t, a, i) {
    return (
      '<canvas class="panorama" aria-hidden="true"></canvas><canvas class="wind" aria-hidden="true"></canvas><div class="portrait" aria-hidden="true">' +
      a +
      '</div><div class="footshade"></div><div class="mast"><div class="crest">' +
      xi +
      '</div><h1 aria-label="' +
      e +
      ' · Crna Gora 1876">' +
      t +
      '<span class="date">CRNA GORA <b>✦</b> 1876</span></h1></div><div class="start">' +
      tn('play', 'Igraj') +
      '</div><nav aria-label="Glavni meni">' +
      i
        .map(
          ([r, n, d]) => '<button data-action="' + r + '">' + v(d) + '<span>' + n + '</span></button>',
        )
        .join('<i></i>') +
      '</nav><div class="tools">' +
      an('sound', 'Zvuk', 'sound') +
      an('screen', 'Cijeli ekran', 'fullscreen') +
      '</div>'
    );
  }
  var ar = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1048 151" fill="currentColor" fill-rule="evenodd" aria-hidden="true">
  <path transform="translate(0 0)" d="M0 4H59C94 4 109 18 109 46C109 74 92 91 61 91H51V134L69 138V146H0V138L13 134V16L0 12ZM51 16V79H56C68 79 70 68 70 46C70 24 67 16 56 16Z"/>
  <path transform="translate(115 0)" d="M55 1C94 1 108 27 108 76C108 123 93 149 55 149C15 149 1 120 1 76C1 25 19 1 55 1ZM55 14C43 14 41 29 41 75C41 124 44 136 55 136C66 136 68 122 68 75C68 28 67 14 55 14Z"/>
  <path transform="translate(230 0)" d="M90 9V50H80L73 28Q68 14 56 14Q39 14 39 31Q39 43 59 56C86 72 95 82 95 105Q95 149 43 149Q18 149 2 139V96H12L21 122Q27 136 41 136Q61 136 61 118Q61 105 40 93C16 79 2 65 2 44Q2 1 50 1Q74 1 90 9Z"/>
  <path transform="translate(332 0)" d="M0 4H70V12L52 16V134H65Q77 134 82 120L91 92H101V146H0V138L14 134V16L0 12Z"/>
  <path transform="translate(107 -31)" d="M352 35H421V43L408 47V128Q408 181 365 181Q345 181 332 173L335 137H346L354 162Q357 168 363 168Q372 168 372 145V47L352 43Z"/>
  <path transform="translate(534 0)" d="M1 4H102V47H93L85 25Q82 16 71 16H51V66H59Q68 66 70 57L73 46H82V98H73L70 87Q68 78 59 78H51V134H68Q81 134 85 124L95 97H105V146H1V138L14 134V16L1 12Z"/>
  <path transform="translate(645 0)" d="M0 4H51C91 4 110 24 110 74C110 123 90 146 50 146H0V138L14 134V16L0 12ZM51 16V134C69 134 71 111 71 77C71 33 68 16 51 16Z"/>
  <path transform="translate(761 0)" d="M0 4H50L92 93V16L76 12V4H120V12L108 16V146H80L28 38V133L44 138V146H0V138L13 133V16L0 12Z"/>
  <path transform="translate(555 -31)" d="M352 35H421V43L408 47V128Q408 181 365 181Q345 181 332 173L335 137H346L354 162Q357 168 363 168Q372 168 372 145V47L352 43Z"/>
  <path transform="translate(554 -31)" d="M428 35H494V43L480 47V165L494 169V177H428V169L442 165V47L428 43Z"/>
</svg>
`;
  var ir = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 604 151" fill="currentColor" fill-rule="evenodd" aria-hidden="true">
  <path transform="translate(-332 -31)" d="M352 35H421V43L408 47V128Q408 181 365 181Q345 181 332 173L335 137H346L354 162Q357 168 363 168Q372 168 372 145V47L352 43Z"/>
  <path transform="translate(-18 -31)" d="M114 35H181V43L167 47V134Q167 162 185 162Q205 162 205 132L204 48L189 43V35H234V43L222 48L221 137Q219 180 178 180Q133 180 130 140L129 47L114 43Z"/>
  <path transform="translate(223 0)" d="M0 4H50L92 93V16L76 12V4H120V12L108 16V146H80L28 38V133L44 138V146H0V138L13 133V16L0 12Z"/>
  <path transform="translate(350 0)" d="M0 146V138L10 134L44 4H77L111 134L121 138V146H55V138L69 134L63 110H31L25 134L38 138V146ZM34 97H60L47 43Z"/>
  <path transform="translate(478 0)" d="M0 4H63V12L50 16V72L89 16L75 12V4H120V12L108 16L77 58L116 134L126 138V146H76V138L79 136L54 84L50 90V134L62 138V146H0V138L13 134V16L0 12Z"/>
</svg>
`;
  var Ec = p1('Posljednji junak', ar + ir, '', [
    ['campaign', 'Pohod', 'map'],
    ['modes', 'Izazovi', 'flag'],
    ['help', 'Kako igrati', 'gamepad'],
  ]);
  function r2(e, t, a, i) {
    let r = C(216),
      n = (d) => a * ((i ? 0.695 : 0.736) + Math.sin((d / t) * 6 - 0.85) * 0.038);
    for (let d = 0; d < 4; d++) {
      let s = ['#96341f', '#612329', '#35202a', '#141e29'][d];
      for (let o = -20; o < t + 30; o += a * (0.008 + r() * 0.013)) {
        let l = n(o) + a * (r() * 0.044 + 0.062 * d),
          c = a * (74e-5 + d * 26e-5);
        if ((e.save(), e.translate(o, l), e.scale(c, c), r() < 0.13)) {
          let h = 45 + r() * 70;
          (b(e, s, 3, [2, 46, -7, -h]),
            j(e, d === 3 ? '#301b22' : s, [
              -7,
              -h,
              -60,
              -h - 7,
              -79,
              -h + 20,
              -49,
              -h + 19,
              -3,
              -h + 28,
            ]),
            r() > 0.28 && f1(e, -32, -h + 11, 9, 0, '#d06b32'));
        }
        (r() < 0.44 && b(e, s, 1.6, [0, 38, -r() * 31, -23 - r() * 42]),
          M(e, s, 0, 5, 9, 12),
          j(e, s, [-11, 2, -8, -10, 6, -9, 11, 3]),
          j(e, s, [-25, 126, -18, 25, -10, 16, 0, 11, 14, 19, 23, 36, 28, 150]),
          e.restore());
      }
    }
  }
  var rr = class extends wa {
    resize(t, a, i) {
      ((this.width = t), (this.height = a));
      let r = (this.small = t / a < 1.04),
        n = C(146),
        d = (this.hh = r ? Math.min(t * 0.91, a * 0.412) : k(t * 0.328, a * 0.49, a * 0.685)),
        s = (this.hx = t * (i ?? (r ? 0.574 : 0.744))),
        o = (this.hy = r ? a * 0.706 : Math.min(a * 0.81, a * 0.18 + d)),
        l = Ze(this.el.querySelector('.panorama'), t, a, 1.8);
      ((this.wind = Ze(this.el.querySelector('.wind'), t, a, 1.65)),
        Kt(l, t, a, ['#e89b5e', '#ffdb91', '#fd8a3e', '#d24622', '#341c2c', '#121b26'], 515, 0.54),
        Gt(l, s - d * 0.051, o - d * 0.592, d * 0.607, '#ffefa7', '#ffc552cb'),
        ne(l, s, o - 0.62 * d, d * 0.85, '#fff4aa59'));
      let c = [
        ['#cf572b', '#f29449', '#a34233', '#ffda7a'],
        ['#83332b', '#e75f22', '#5b2833', '#ffae46'],
        ['#312739', '#9e3e26', '#251f30', '#fe7527'],
      ];
      for (let L = 0; L < 3; L++) {
        let m = Array.from({ length: 17 }, (f, $) => [
            ($ * t) / 16,
            a * (0.502 + L * 0.087 + 0.156 * n() + 0.044 * Math.sin($ * 0.68)),
          ]),
          u = Be(m, a * 0.138, 916 + L);
        Wt(l, u, a, c[L], 62 + L, 1.13);
      }
      ((l.fillStyle = '#121b27'), l.fillRect(0, a * 0.893, t, a * 0.107), r2(l, t, a, r));
      for (let L = 0; L < 62; L++) {
        let m = n() < 0.5 ? n() * t * 0.12 : t * (0.93 + n() * 0.1);
        Le(l, m, a, a * (0.22 + n() * 0.3), '#111b25', n, '#522727');
      }
      (l.save(), l.translate(s, o), l.scale(d / 400, d / 400));
      let h = ['#101a24', '#4d3030', '#f78331'];
      (j(l, H, [-300, 410, -117, 19, -33, -9, 139, 5, 488, 105, 526, 495]),
        me(l, -148, 97, 342, 107, h, n));
      for (let L = 0; L < 55; L++) {
        let m = n() * 545 - 198;
        me(l, m, 118 + n() * 190, 23 + n() * 190, 48 + n() * 61, h, n);
      }
      (j(l, '#141d24', [-129, 26, -85, 4, -4, -7, 77, 3, 119, 15, 156, 67, 37, 51, -38, 88]),
        j(l, '#ff9e39', [-128, 26, -85, 3, -1, -7, 72, 2, 16, 4, 3, -1, -81, 13]),
        j(l, '#91331d', [-85, 18, -23, 2, 32, 7, -4, 14, -52, 26, -35, 20]),
        l.restore(),
        this.paint(0));
    }
    paint(t) {
      let { wind: a, width: i, height: r, hx: n, hy: d, hh: s, small: o } = this;
      (a.clearRect(0, 0, i, r),
        pa(a, (t * 14 + i * 0.13) % (i * 0.57), r * 0.51, (0.68 * r) / 760, t, '#6e2a1e'),
        a.save(),
        a.translate(n, d));
      let l = s / 400;
      a.scale(l, l);
      let c = o ? -350 : -419;
      (b(a, H, 8, [78, -5, 114, c]),
        b(a, '#ea8c36', 2, [75, -12, 111, c]),
        M(a, H, 114, c - 5, 7, 8),
        M(a, '#ffd375', 112, c - 6, 3, 4),
        lt(a, 111, c + 8, o ? 263 : 338, o ? 156 : 224, t, !0));
      let h = Math.sin(t * 4) * 9;
      (j(a, '#701e21', [
        31,
        -288,
        111,
        -260,
        142,
        -182,
        207,
        -145 + h,
        154,
        -139 + h,
        166,
        -123 + h,
        88,
        -158,
        21,
        -213,
      ]),
        j(a, '#bd2817', [24, -283, 104, -256, 153, -179 + h, 188, -157 + h, 108, -177, 50, -220]),
        j(a, '#f85619', [27, -287, 106, -264, 150, -187 + h, 95, -251]),
        a.scale(-2.96, 2.96),
        ei(
          a,
          {
            time: t * 0.45,
            distance: 0,
            speed: 0,
            lift: 0,
            vy: 0,
            slope: -0.02,
            landing: 0,
            dodge: 0,
            attack: 0,
            guard: 0.12,
            side: 1,
            hurt: 0,
          },
          'hero',
        ),
        a.restore());
    }
  };
  var n2 = [Rn, Tn, Un, An],
    d2 = [bn, Dn, Mn];
  function m1(e, t, a) {
    !t.dash &&
      Math.floor(t.hero.travel / 47.5) > Math.floor(a / 47.5) &&
      e.sample(n2, 0.126, { gap: 0.115, jitter: 0.095, rate: 1.12 });
    for (let i of new Set(t.events))
      switch (i) {
        case 'goal':
          (e.accent(), e.chime(1.5, 0.3), e.chime(2, 0.25, 0.116));
          break;
        case 'seal':
          (e.sample(mn, 0.23), e.flourish());
          break;
        case 'cut':
          (e.sample(Jn, 0.191, { pan: t.hero.face * 0.18, jitter: 0.12, gap: 0.092 }),
            e.sample(d2, 0.147, { pan: t.hero.face * 0.18, wait: 0.061, jitter: 0.151, gap: 0.136 }));
          break;
        case 'hit':
          (e.accent(), e.sample(Qn, 0.326, { rate: 0.82, jitter: 0.07, gap: 0.168 }));
          break;
        case 'dash':
          e.sample(pn, 0.35, { rate: 1.05, pan: 0.32 * Math.cos(t.dashAngle) });
          break;
        case 'wave':
          e.sample(Na, 0.34, { gap: 0.48 });
          break;
        case 'call':
          (e.accent(), e.sample(Hn, 0.37, { rate: 1.29 }), e.chime(1.5, 0.21, 0.21));
          break;
        case 'boss':
          (e.accent(), e.sample(fn, 0.43, { rate: 0.68, gap: 0.55 }));
          break;
        case 'loot':
          e.sample(kn, 0.102, { rate: [1, 1.12, 1.334, 1.498][t.xp % 4], gap: 0.132 });
          break;
        case 'heart':
          (e.chime(1.333, 0.167), e.chime(2, 0.145, 0.09));
          break;
        case 'hawk':
          e.sample(Pn, 0.137, { pan: 0.3, jitter: 0.117, gap: 0.8 });
          break;
        case 'thunder':
          e.sample(jn, 0.36, { jitter: 0.093, gap: 0.32 });
          break;
      }
    t.events.length = 0;
  }
  var $1 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1048 151" fill="currentColor" fill-rule="evenodd" aria-hidden="true">
  <g transform="scale(1.22573 1)">
    <path transform="translate(0 0)" d="M1 4H111V53H102L94 26Q91 16 79 16H75V134L91 138V146H21V138L37 134V16H33Q21 16 18 26L10 53H1Z"/>
    <path transform="translate(119 0)" d="M0 4H59V12L50 16V66H77V16L68 12V4H127V12L114 16V134L127 138V146H68V138L77 134V79H50V134L59 138V146H0V138L13 134V16L0 12Z"/>
    <path transform="translate(254 0)" d="M1 4H102V47H93L85 25Q82 16 71 16H51V66H59Q68 66 70 57L73 46H82V98H73L70 87Q68 78 59 78H51V134H68Q81 134 85 124L95 97H105V146H1V138L14 134V16L1 12Z"/>
    <path transform="translate(409 0)" d="M0 4H70V12L52 16V134H65Q77 134 82 120L91 92H101V146H0V138L14 134V16L0 12Z"/>
    <path transform="translate(516 0)" d="M0 146V138L10 134L44 4H77L111 134L121 138V146H55V138L69 134L63 110H31L25 134L38 138V146ZM34 97H60L47 43Z"/>
    <path transform="translate(640 0)" d="M90 9V50H80L73 28Q68 14 56 14Q39 14 39 31Q39 43 59 56C86 72 95 82 95 105Q95 149 43 149Q18 149 2 139V96H12L21 122Q27 136 41 136Q61 136 61 118Q61 105 40 93C16 79 2 65 2 44Q2 1 50 1Q74 1 90 9Z"/>
    <path transform="translate(742 0)" d="M1 4H111V53H102L94 26Q91 16 79 16H75V134L91 138V146H21V138L37 134V16H33Q21 16 18 26L10 53H1Z"/>
  </g>
</svg>
`;
  var P1 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 604 151" fill="currentColor" fill-rule="evenodd" aria-hidden="true">
  <g transform="scale(1.24793 1)">
    <path transform="translate(0 0)" d="M0 4H59V12L50 16V66H77V16L68 12V4H127V12L114 16V134L127 138V146H68V138L77 134V79H50V134L59 138V146H0V138L13 134V16L0 12Z"/>
    <path transform="translate(135 0)" d="M1 4H102V47H93L85 25Q82 16 71 16H51V66H59Q68 66 70 57L73 46H82V98H73L70 87Q68 78 59 78H51V134H68Q81 134 85 124L95 97H105V146H1V138L14 134V16L1 12Z"/>
    <path transform="translate(246 0)" d="M0 4H61C94 4 107 20 107 43Q107 70 81 78Q92 82 99 102L109 134L119 138V146H73L56 85H50V134L61 138V146H0V138L13 134V16L0 12ZM50 16V73H54C66 73 70 64 70 43C70 22 65 16 55 16Z"/>
    <path transform="translate(373 0)" d="M55 1C94 1 108 27 108 76C108 123 93 149 55 149C15 149 1 120 1 76C1 25 19 1 55 1ZM55 14C43 14 41 29 41 75C41 124 44 136 55 136C66 136 68 122 68 75C68 28 67 14 55 14Z"/>
  </g>
</svg>
`;
  var b1 = './audio/track.mp3';
  var D1 = {
      hawk: [
        'Grey falcon',
        'A falcon dives at nearby foes.',
        'The falcon strikes harder and more often.',
      ],
      circle: [
        'Golden circle',
        'Two golden stars orbit you.',
        'Add another star and strengthen the circle.',
      ],
      thunder: [
        'Thunder of Lovćen',
        'Lightning leaps between three foes.',
        'More power and two more leaps.',
      ],
      trail: ['Embers', 'Each dash leaves a trail of fire.', 'The trail grows wider and burns longer.'],
      force: ['Giant', 'All hits deal 22% more damage.', 'Add 22% to the power of every hit.'],
      tempo: ['Quick hands', 'Swing more often.', 'Shorten the interval again.'],
      reach: ['Wide sweep', 'Reach further with a wider arc.', 'Increase range and arc again.'],
      wind: [
        'Mountain wind',
        'Move faster and dash more often.',
        'Gain more speed and dash even sooner.',
      ],
      pull: ['Guiding star', 'Draw in distant stars.', 'Increase your pickup range.'],
      heart: [
        'Heart of steel',
        'Gain 25 health capacity and heal 45.',
        'Gain another 25 capacity and heal 45.',
      ],
      heal: [
        'Mountain tea',
        'Recover 2 health every 5 seconds.',
        'Recover 2 more health every 5 seconds.',
      ],
      cheer: [
        'Echo',
        'Rally faster and restore 8 more health.',
        'Charge faster and recover more health.',
      ],
      bread: ['Second wind', 'Recover all your health.', 'Recover all your health.'],
    },
    ti = (e) => (De ? D1[e][0] : Ae[e][0]),
    Cn = (e, t) => (De ? D1[e] : Ae[e])[t ? 2 : 1],
    M1 = (e) => p(Jr[e].name, ['Mountain wolf', 'Falcon flight', 'Stone heart'][e]),
    H1 = (e) =>
      p(
        Jr[e].text,
        [
          'Start with 20% more power.',
          'Move 15% faster and dash more often.',
          'Start with 40 more health. Each wave or checkpoint restores 12.',
        ][e],
      ),
    Da = (e) =>
      p(
        Bd[e],
        { campaign: 'Campaign', story: 'Until dawn', daily: 'Daily challenge', endless: 'Endless' }[e],
      ),
    nr = p('Pečat', 'Seal'),
    Nt = p('Pohod', 'Campaign'),
    j1 = p('Junaci', 'Heroes'),
    vn = p('Izazovi', 'Challenges'),
    Xn = p('Ponovi', 'Retry'),
    Nc = p('Do zore', 'Until dawn'),
    zc = p('Opcije', 'Settings');
  var c2 = {
      'Odnesi pisma u kulu': 'Take the letters to the tower',
      'Pokupi pisma': 'Gather the letters',
      'Zapali vatre': 'Light the fires',
      'Vrati se do karavana': 'Return to the cart',
      'Prati karavan': 'Escort the cart',
      'Izvedi četu iz klanca': 'Lead the team out',
      'Savladaj stražu': 'Clear the guards',
      'Oslobodi izviđače': 'Free the scouts',
      'Sačuvaj barjak': 'Guard the flag',
      'Podigni barjak': 'Raise the flag',
      'Savladaj pašu': 'Defeat the commander',
      'Savladaj zapovjednike': 'Take the camps',
      'Paša je na visoravni!': 'The commander has arrived!',
      'Zapovjednik tabora': 'Camp leader',
      Zasjeda: 'Ambush',
      'Raščisti put karavanu!': 'Clear the road!',
      'Odbij posljednju zasjedu': 'Repel the last ambush',
      'Sa sjeverozapada!': 'From the northwest!',
      'Četa zdesna!': 'From the right!',
      'Dolaze s juga!': 'From the south!',
      'Posljednji nalet!': 'Last wave!',
      'Pojačanje s oba krila!': 'Reinforcements on both sides!',
      'Paša je pao': 'Victory',
      'podigni barjak!': 'raise the flag!',
      'Tabor je osvojen!': 'Camp taken!',
      'Pronađen je pečat!': 'Seal found!',
      'Oslobodi prolaz!': 'Clear the pass!',
      Pisma: 'Letters',
      'Vatra je upaljena!': 'Beacon lit!',
      'Izviđač je slobodan!': 'Scout freed!',
      'Sa izviđačima oslobodi prolaz!': 'Clear the pass with your scouts!',
    },
    yn = (e) =>
      De
        ? e
            .split(' · ')
            .map((t) => c2[t] ?? t)
            .join(' · ')
        : e,
    dr = (e) => yn(Id(e));
  var qc = p('Junak', 'Hero'),
    ai = p('Podvig', 'Heroic'),
    k1 = p('Dalje', 'Next'),
    At = p('Nastavi', 'Resume'),
    or = p('Nivo', 'Level'),
    Yn = p('Bodovi', 'Points'),
    ii = p('Talas', 'Wave'),
    Fn = p('Rekord', 'Best'),
    Ma = p('Ljetopis', 'Records'),
    sr = p('Znanje', 'Training'),
    lr = p('Oprema', 'Gear'),
    T1 = p('Spojevi', 'Fusions'),
    xn = p('Vodič', 'Guide'),
    Kn = p(
      'Plavi izvori liječe, žar ubrzava zamah, a ljubičasto blato usporava korak.',
      'Blue springs heal, embers speed up swings, and purple mud slows you down.',
    ),
    A1 = p('Sakupi pečat i završi označeno poglavlje.', 'Collect the seal and finish its chapter.');
  Ca.push(['Put soli', 'The Salt Road']);
  Je.push('XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV');
  he({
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
      [-966, -295, -710, -290, -509, -90, -527, 345, -181, 132, 49, -209, 412, -87, 628, 157, 954, 182],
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
  he({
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
  he({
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
        -818, 407, -769, 3, -673, -169, -415, -435, -87, -306, -156, 72, 616, -366, 757, -50, 808, -215,
        -71, 488,
      ],
      ruin: [-331, 59, 245, -217],
      tower: [770, 129, -413, -84],
      post: [-544, 244, 437, 301, -109, -424],
    },
  });
  he({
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
        -795, -239, -813, 357, -479, 444, -100, 433, 530, 385, 771, 405, 691, -393, 387, -99, -85, -430,
        30, -478, -277, -416,
      ],
      ruin: [-209, 462, 85, -96, -379, -71],
      fire: [-503, -434, 302, 461],
    },
  });
  he({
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
        -687, 162, -813, -325, -332, -493, -319, 456, 201, 392, 637, 329, 812, 55, 724, -411, 331, -506,
        501, -45,
      ],
      ruin: [-595, 260, -126, 291, 160, -206],
    },
  });
  he({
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
        -791, 327, -821, -241, -439, -488, -278, -392, -254, 79, 367, -432, 366, -178, 796, 41, 653, 260,
        469, 434, 19, 343,
      ],
    },
  });
  var R1 = new Map();
  function U1(e, t, a, i, r) {
    let n = C(125),
      d = a ? 55 : 33;
    if (
      (e.save(),
      (e.lineJoin = 'round'),
      I(e, 'M-39-20L-18-28L81-17L48 1L7 6Z', '#261f2252'),
      e.save(),
      e.translate(-35, -8),
      e.transform(1, 0.29, 0, 1, 0, 0),
      J(e, H, -2, -d - 2, 44, d + 4),
      i)
    )
      for (let o = 0; o < d; o += 5) J(e, o % 2 ? '#bb7034' : '#9f5426', 0, -d + o, 40, 4.2);
    else Wi(e, 40, d, 5.4, n);
    (J(e, H, 11, -25, 17, 25), J(e, '#733d21', 13, -22, 10, 22), J(e, '#f5c27d', 9, -27, 21, 3));
    for (let o = 0; o < 3; o++) J(e, '#412723', 15 + o * 3, -22, 1, 22);
    if (
      (b(e, '#cc843e', 1.8, [13, -20, 23, -20, 23, -19, 13, -5, 23, -5]),
      a && (J(e, H, 13, -48, 14, 13), J(e, '#ffd57a', 14, -47, 5, 7), J(e, Ge, 10, -35, 20, 2)),
      e.restore(),
      e.save(),
      e.translate(5, 3),
      e.transform(1, -0.39, 0, 1, 0, 0),
      J(e, H, -1, -d - 1, 37, d + 3),
      i)
    )
      for (let o = 0; o < d; o += 5) J(e, '#553320', 0, -d + o, 34, 4);
    else Wi(e, 34, d, 5, n, !0);
    for (let o of a ? [0, 1] : [0])
      for (let l of [4, 21])
        (J(e, H, l, -23 - 22 * o, 9, 12),
          J(e, '#cc8752', l + 1, -22 - 22 * o, 3, 8),
          J(e, '#cca067', l - 2, -12 - 22 * o, 13, 1.8));
    (J(e, '#10191f80', 0, -d, 35, 8),
      e.restore(),
      e.translate(0, -d),
      I(e, 'M-38-8L-17-36L7 5Z', i ? '#c6793d' : '#ffe1a0', H, 2.8),
      I(e, 'M-10-12L-21-15L-21-23L-11-19Z', H),
      I(
        e,
        'M-44-7L-18-42L18-54L46-11L5 7L-18-33L-39-4Z',
        r ? '#fff2d6' : t ? '#bd3a1a' : '#384548',
        H,
        3,
      ));
    let s = r ? '#b6ced4' : t ? '#75241c' : '#12202a';
    for (let o = 0; o < 8; o++) b(e, s, 1.05, [-16 + o * 4.9, -39 - o * 1.63, 6 + o * 5, 3 - o * 2.04]);
    for (let o = 0; o < 6; o++) b(e, s, 1.3, [-11 + 4 * o, -30 + 6.6 * o, 26 + 3.9 * o, -43 + 6.4 * o]);
    (j(e, r ? '#fff9ea' : t ? '#f78332' : '#748581', [-40, -9, -18, -42, 18, -54, 20, -50, -17, -36]),
      b(e, Ge, 2, [-42, -7, -18, -40, 5, 5]),
      i ||
        (I(e, 'M7-39V-59L14-62L19-59V-43Z', '#bc7244', H, 2.2),
        J(e, Ge, 8, -59, 5, 17),
        J(e, H, 5, -63, 16, 5)),
      e.restore());
  }
  function Ha(e, t, a, i, r, n, d = !1) {
    (e.save(), (e.lineCap = 'round'));
    for (let s = 0; s < n; s++) {
      let o = t + (s * i) / n,
        l = a + (s * r) / n,
        c = t + ((s + 1) * i) / n,
        h = a + ((s + 1) * r) / n;
      d
        ? (b(e, H, 10, [o, l - 4, c, h - 4]),
          b(e, s % 2 ? '#bf9263' : '#a28665', 7, [o, l - 5, c, h - 5]),
          b(e, '#ffe4a6', 3, [o, l - 8, c - 1, h - 8]))
        : (b(e, H, 4, [o, l - 7, c, h - 7]), b(e, '#e7a65b', 1.8, [o, l - 8, c, h - 8]));
    }
    if (!d)
      for (let s = 0; s <= n; s++) {
        let o = t + (s * i) / n,
          l = a + (s * r) / n;
        (b(e, H, 4, [o, l, o - 1, l - 11]), b(e, '#e7a65b', 1.7, [o - 1, l - 2, o - 2, l - 12]));
      }
    e.restore();
  }
  function h2(e, t, a) {
    (e.save(), (e.lineJoin = 'round'), (e.lineCap = 'round'));
    let i = C(918);
    switch ((M(e, '#30211e68', 2, -2, 48, 12), t)) {
      case 'tower':
      case 'keep':
        (e.save(),
          e.scale(0.3, 0.3),
          Ni(e),
          e.restore(),
          t === 'keep' && (e.translate(-26, 4), e.scale(0.71, 0.71), U1(e, !0, !1, !1, a)));
        break;
      case 'pit':
        for (let r = 0; r < 7; r++)
          me(
            e,
            -47 + i() * 54,
            -17 + r * 3,
            21 + i() * 34,
            (7 - r) * 8,
            ['#323c3c', '#838173', '#f8d399'],
            i,
          );
        for (let r = 0; r < 8; r++) {
          let n = -22 + (r % 4) * 15,
            d = -Math.floor(r / 4) * 9;
          (J(e, H, n, d - 9, 15, 10),
            J(e, '#d2a46b', n + 1, d - 8, 12, 7),
            J(e, Ge, n + 1, d - 8, 12, 2));
        }
        break;
      case 'camp':
      case 'den':
        (ba(e, -14, -13, 1.15, t === 'camp'), ba(e, 19, -1, 0.92), ba(e, -30, 3, 0.66));
        break;
      case 'fair':
        for (let r = 0; r < 2; r++) {
          (e.save(),
            e.translate(r ? 18 : -19, r ? 3 : -8),
            J(e, H, -23, -35, 46, 33),
            J(e, '#824623', -20, -14, 40, 10));
          for (let n = 0; n < 7; n++) M(e, n % 2 ? '#ee9a28' : '#de3c1d', n * 5 - 15, -15, 3, 3);
          for (let n = 0; n < 6; n++) {
            let d = -20 + n * 7;
            (j(e, n % 2 ? '#bd2618' : Ge, [d - 2, -24, d + 5, -22, d + 11, -41, d + 4, -42]),
              M(e, n % 2 ? '#922213' : '#eed797', d + 1.5, -23, 3.8, 3));
          }
          (b(e, H, 2.3, [-22, -24, -16, -42, 26, -41, 19, -23]), e.restore());
        }
        break;
      case 'well':
        (M(e, H, 0, -4, 26, 11),
          J(e, '#b58555', -24, -19, 48, 14),
          M(e, Ge, 0, -19, 26, 10),
          M(e, H, 0, -19, 19, 6),
          b(e, H, 4, [-20, -21, -20, -50, 20, -50, 20, -18]),
          I(e, 'M-29-45L-19-64L21-64L31-45Z', '#ac311c', H, 3));
        break;
      default: {
        let r = t === 'pen',
          n = t === 'saw';
        if (
          (e.save(),
          (r || n) && (e.translate(-16, -13), e.scale(0.78, 0.78)),
          U1(e, t !== 'hut' && t !== 'saw', t === 'barn' || t === 'mill', n || r || t === 'barn', a),
          e.restore(),
          r && (Ha(e, -49, -8, 47, 17, 4), Ha(e, 0, 9, 44, -14, 4)),
          n)
        )
          for (let d = 0; d < 6; d++) {
            let s = 2 + 11 * (d % 3) + Math.floor(d / 3) * 5,
              o = -3 - Math.floor(d / 3) * 9;
            (b(e, H, 11, [s, o, s + 25, o - 9]),
              b(e, '#8a3f1d', 8, [s, o, s + 25, o - 9]),
              M(e, H, s, o, 6, 6),
              M(e, Ge, s, o, 4.8, 4.8),
              M(e, '#ae5225', s, o, 2, 2));
          }
        if (t === 'mill') {
          (e.translate(28, -20),
            e.scale(0.75, 1),
            M(e, H, 0, 0, 25, 25),
            M(e, '#bc672c', 0, 0, 23, 23),
            M(e, H, 0, 0, 19, 19));
          for (let d = 0; d < 12; d++) (e.rotate(N / 12), b(e, '#e49547', 3, [0, 0, 24, 0]));
          M(e, H, 0, 0, 6, 6);
        }
      }
    }
    e.restore();
  }
  function Rt(e, t, a, i, r, n = !1) {
    let d = t + Number(n),
      s = R1.get(d);
    if (!s) {
      let o = Ve(172, 151, 2);
      (o.translate(79, 132), h2(o, t, n), (s = o.canvas), R1.set(d, s));
    }
    e.drawImage(s, a - 79 * r, i - 132 * r, 172 * r, 151 * r);
  }
  function Ut(e, t, a, i, r, n = 1) {
    e.save();
    let d = e.globalAlpha;
    for (let s = 0; s < 8; s++) {
      let o = O(s / 8 + r * 0.34, 1),
        l = Math.sin(s * 7 + o * 5);
      ((e.globalAlpha = d * 0.45 * (1 - o) ** 1.6),
        M(
          e,
          '#fff5e5',
          t + (o * o * n * 34 + o * l * 9) * i,
          a - o * 59 * i,
          (3 + 9 * o) * i,
          (5 + 6 * o) * i,
        ));
    }
    e.restore();
  }
  var cr = [
    {
      sky: ['#e5a95b', '#ffde92', '#ffe7b0'],
      peak: ['#546973', '#c8ab7b', '#334d58', '#ffecbf'],
      field: ['#687b4a', '#bec162', '#d7b259', '#b29643', '#6b743a'],
      tree: ['#112e30', '#264633', '#597039', '#a59e41'],
      rock: ['#353e38', '#86745a', '#f4c377'],
      grass: ['#fdec85', '#fff2aa', '#84532b', '#5e6d31', '#393f2a'],
    },
    {
      sky: ['#508ba1', '#b8dbcc', '#f6d189'],
      peak: ['#37636c', '#92a48c', '#284956', '#d5dbb9'],
      field: ['#3d634f', '#829954', '#91a660', '#7a9050', '#34624a'],
      tree: ['#102a2d', '#104335', '#246c44', '#809d50'],
      rock: ['#263f41', '#737960', '#c1d092'],
      grass: ['#bbd576', '#f7e689', '#716134', '#286343', '#203c31'],
    },
    {
      sky: ['#475276', '#d68958', '#ffc174'],
      peak: ['#454966', '#a97360', '#2a384d', '#edaf83'],
      field: ['#394c4c', '#718450', '#a49c52', '#957037', '#474f38'],
      tree: ['#162431', '#213832', '#4e573a', '#a3753a'],
      rock: ['#303344', '#756050', '#ee9a61'],
      grass: ['#eca54f', '#ffc777', '#7f442a', '#535533', '#242f2e'],
    },
    {
      sky: ['#ad5c41', '#f5ad50', '#ffdf91'],
      peak: ['#50444d', '#b66d44', '#332f3e', '#ffbe61'],
      field: ['#674937', '#b58039', '#cb9944', '#a47232', '#504432'],
      tree: ['#192329', '#463429', '#804321', '#da7631'],
      rock: ['#393139', '#86563b', '#ffad5a'],
      grass: ['#f6b33a', '#ffd47a', '#8e4b2c', '#686037', '#362b27'],
    },
    {
      sky: ['#86adbd', '#d8e6dc', '#fff4c6'],
      peak: ['#78939f', '#deeaeb', '#48687b', '#fff7de'],
      field: ['#87a6b1', '#d0dddb', '#ffefd2', '#dde9eb', '#90b1bf'],
      tree: ['#162e39', '#24444d', '#638484', '#ecf6ed'],
      rock: ['#44515e', '#90b0bc', '#fffcec'],
      grass: ['#ffffff', '#ffeddb', '#92a9b6', '#838f90', '#5a7583'],
    },
  ];
  function B1(e, t, a, i, r, n = !0) {
    let d = C(r);
    (Kt(e, t, a + 1, i.sky, r, 0.4),
      n && Gt(e, t * 0.716, a * 0.47, Math.min(t * 0.075, a * 0.27), '#fff6be', '#ffcc7b94'));
    let s = Math.max(6, Math.ceil((t / a) * 1.6));
    for (let o = 0; o < 3; o++) {
      let l = Array.from({ length: s + 1 }, (h, L) => [
          (t * L) / s,
          (0.36 + o * 0.158 + d() * 0.34) * a,
        ]),
        c = Be(l, a * 0.27, r + o);
      Wt(
        e,
        c,
        a + 4,
        o === 0
          ? [i.peak[1], i.peak[3], i.peak[0], i.peak[3]]
          : o === 1
            ? i.peak
            : [i.peak[2], i.peak[0], i.tree[0], i.peak[1]],
        r + 230 + o,
        a / 146,
      );
    }
    for (let o = 0; o < 3; o++) {
      let l = Array.from({ length: s + 1 }, (h, L) => [(t * L) / s, (0.74 + o * 0.08 + d() * 0.16) * a]),
        c = Be(l, a * 0.087, r + o);
      j(e, i.tree[o], [-1, a + 3, ...c.flat(), t + 1, a + 3]);
      for (let h = 0; h < t; h += 1 + d() * 3)
        Le(e, h, wt(c, h) + 2, a * (0.02 + d() * 0.117), i.tree[o], d);
    }
  }
  function J1(e, t, a, i, r, n, d = 1) {
    (e.save(),
      (e.fillStyle = fa(e, a, i, r.field)),
      e.fillRect(0, a, t, i - a),
      e.beginPath(),
      e.rect(0, a, t, i - a),
      e.clip());
    let s = (t * (i - a)) / d ** 2;
    for (let o = 0; o < k(s / 1600, 220, 1350); o++) {
      let l = n() * t,
        c = a + n() * (i - a),
        h = (15 + 100 * n() ** 2) * d,
        L = (n() - 0.54) * h * 0.61,
        m = h * (0.08 + n() * 0.35);
      ((e.globalAlpha = 0.02 + n() * 0.125),
        j(e, r.grass[Math.floor(n() * 5)], [
          l - h,
          c + L,
          l - 0.3 * h,
          c - m,
          l + 0.6 * h,
          c - m * 0.42,
          l + h,
          c - L,
          l + 0.34 * h,
          c + m * 0.45,
          l - h * 0.5,
          c + m,
        ]));
    }
    for (let o = 0; o < k(s / 185, 950, 14e3); o++) {
      let l = n() * t,
        c = a + n() * (i - a),
        h = d * (0.3 + n() * 0.83),
        L = n(),
        m = r.grass[Math.floor(n() * 5)];
      ((e.globalAlpha = 0.18 + n() * 0.55),
        L < 0.25
          ? j(e, m, [
              l - 3 * h,
              c,
              l - 7 * h,
              c - 6 * h,
              l - 2 * h,
              c - 2 * h,
              l,
              c - 8 * h,
              l + 1 * h,
              c - 3 * h,
              l + 5 * h,
              c - 5 * h,
              l + 2 * h,
              c,
            ])
          : L < 0.94
            ? j(e, m, [l - 5 * h, c, l + 8 * h, c - 1.8 * h, l + 2 * h, c + 0.4 * h])
            : (M(e, r.grass[4], l, c, 2.6 * h, 0.95 * h),
              M(e, r.grass[1], l - h, c - 0.95 * h, 1.8 * h, 1.1 * h)));
    }
    e.restore();
  }
  function ja(e, t, a, i, r, n, d = !1) {
    if ((M(e, '#14282536', t + i * 0.19, a, i * 0.45, i * 0.104, -0.16), d)) {
      Le(e, t, a, i, r.tree[n() > 0.6 ? 1 : 0], n, r === cr[4] ? r.tree[3] : r.tree[2]);
      return;
    }
    (b(e, r.tree[0], 0.082 * i, [t - 1, a, t + 1, a - i * 0.74]),
      b(e, '#be7837', 0.028 * i, [t - 1 - i * 0.016, a, t - i * 0.03, a - i * 0.54]));
    let s = 0.35 * i;
    for (let o = 0; o < 8; o++) {
      let l = o * 2.4,
        c = Math.sin(l) * s * 0.69,
        h = Math.cos(l) * s * 0.71,
        L = t + c,
        m = a - 0.65 * i + h,
        u = (0.43 + n() * 0.26) * s;
      (M(e, r.tree[0], L, m, u, u * 0.96),
        M(e, r.tree[1], L - u * 0.22, m - u * 0.26, u * 0.86, u * 0.83));
    }
    for (let o = 0; o < 22; o++) {
      let l = n() * 6,
        c = n() * 0.97,
        h = (Math.sin(l) * c - 0.19) * s,
        L = (Math.cos(l) * c - 0.31) * s,
        m = t + h,
        u = a - 0.65 * i + L,
        f = (0.12 + n() * 0.29) * s;
      (M(e, r.tree[o < 17 ? 2 : 3], m, u, f, f * 0.75),
        j(e, r.tree[3], [
          m - f,
          u,
          m - f * 0.2,
          u - f * 0.86,
          m + f * 0.32,
          u - f * 0.69,
          m - f * 0.25,
          u - f * 0.33,
        ]));
    }
  }
  function ka(e, t, a, i, r, n) {
    (M(e, '#22282643', t + i * 0.21, a, i * 0.58, i * 0.13),
      me(e, t - i * 0.5, a, i, i * (0.42 + 0.53 * n()), r.rock, n));
    for (let d = 0; d < 5; d++)
      me(
        e,
        t + i * (n() - 0.63),
        a + i * n() * 0.15,
        i * (0.15 + n() * 0.3),
        i * (0.08 + n() * 0.23),
        r.rock,
        n,
      );
  }
  var hr = class {
    w;
    h;
    scale;
    focus;
    depth;
    x = 0;
    y = 0;
    shakeX = 0;
    shakeY = 0;
    constructor(t, a) {
      ((this.w = t),
        (this.h = a),
        (this.focus = a * 0.564),
        (this.depth = a * 1.2),
        (this.scale = Math.max(0.62, t / 1240, a / 965, Math.min(t / 515, a / 575))));
    }
    follow(t, a, i) {
      let r = a === 0 ? 1 : 1 - Math.exp(-a * 9),
        n = this.w / this.scale,
        d = this.h / this.scale,
        s = k(t.hero.x + k(t.hero.vx * 0.17, -43, 43), -W.x + n * 0.271, W.x - n * 0.271),
        o = k(t.hero.y + k(t.hero.vy * 0.15, -34, 34), -W.y + d * 0.29, W.y - d * 0.18);
      ((this.x += (s - this.x) * r), (this.y += (o - this.y) * r));
      let l = i ? 0 : Math.max(0, t.hit - 0.13) * 24;
      ((this.shakeX = l * Math.sin(t.now * 88)), (this.shakeY = l * Math.cos(t.now * 74)));
    }
    point(t, a) {
      let i = (a - this.y) * this.scale * 0.677,
        r = 1 / (1 - Math.min(0.94, i / this.depth));
      return {
        x: this.w * 0.5 + this.shakeX + (t - this.x) * this.scale * r,
        y: this.focus + this.shakeY + i * r,
        s: this.scale * r,
      };
    }
    locate(t) {
      return this.point(t.x, t.y);
    }
    pick(t, a) {
      let i = Math.max(0.18, 1 + (a - this.focus - this.shakeY) / this.depth);
      return {
        x: this.x + (t - this.w * 0.5 - this.shakeX) / (i * this.scale),
        y: this.y + (a - this.focus - this.shakeY) / (0.677 * i * this.scale),
      };
    }
  };
  var Bt = 1700,
    Ta = 663,
    Lr = 2150,
    Wn = { x: Bt, y: Ta };
  function L2(e, t, a) {
    let i = cr[a?.tone ?? 0],
      r = C(11425 + (t.quest?.id ?? -1) * 617),
      n = ae(t),
      d = -Ta;
    (e.translate(Bt, Ta),
      (e.lineJoin = 'round'),
      (e.lineCap = 'round'),
      e.save(),
      e.translate(-Bt, -Ta),
      J1(e, Bt * 2, 0, Lr, i, r, 1.4),
      e.restore());
    let s = (o) => {
      for (let [l, c] of [
        [125, '#61422115'],
        [98, '#b2763839'],
        [72, '#e3934950'],
        [55, '#ffe0995c'],
        [40, '#e4a55644'],
      ])
        b(e, c, l, o);
    };
    if (a) for (let o of a.roads) s(o.flatMap((l) => [l.x, l.y]));
    else
      (s([-1012, 580, -594, 461, -242, 302, 139, 56, 284, -167, 582, -362, 964, -624]),
        s([-926, -370, -706, -355, -464, -203, -95, -65, 146, 33, 527, 290, 887, 370]),
        s([-223, 269, -83, 41, 112, -365, 137, -674]));
    for (let o = 0; o < 3700; o++) {
      let l = (r() - 0.5) * 2020,
        c = (r() - 0.5) * 1400,
        h = 2 + r() * 8,
        L = r();
      if (L < 0.66)
        j(e, r() < 0.5 ? '#6651303b' : '#f6d97a55', [l - h, c, l + h, c - 3, l + h * 0.68, c + 2]);
      else if (L < 0.87)
        (M(e, '#56432844', l + 3, c + 3, h * 0.91, h * 0.55),
          me(e, l - h * 0.6, c, h, h * 0.68, ['#675b41', '#a5894f', '#ffe196'], r));
      else {
        let m = r() < 0.46 ? '#bd562b' : '#f9e398';
        for (let u = 0; u < 5; u++) {
          let f = l + r() * 22 - 11,
            $ = c + r() * 16 - 8;
          (b(e, '#66662a', 2, [f, $ + 4, f - r() * 4, $ - 5]), M(e, m, f, $ - 5, 1.8, 2));
        }
      }
    }
    if (a) {
      if (a.mission === 'caravan') {
        let o = [];
        for (let l = -740; l <= 744; l += 12)
          o.push(640 + 48 * Math.sin((l + 362) / 115) - 33 * Math.sin((l + 362) / 49), l);
        for (let [l, c] of [126, 104, 89, 68, 37].entries())
          b(e, ['#674324', '#ad8f53', '#235759', '#268791', '#4fa1a4'][l], c, o);
        for (let l = 2; l < o.length; l += 2) {
          let c = o[l] + r() * 60 - 30,
            h = o[l + 1];
          (b(e, '#e6f7c693', 2, [c - 8, h - 3, c, h, c + 9, h - 3]),
            r() < 0.55 && ka(e, o[l] + (r() < 0.5 ? -49 : 49), h, 12 + r() * 19, i, r));
        }
        (e.save(), e.translate(637, -362), e.rotate(-0.115), J(e, '#211f21', -88, -59, 176, 119));
        for (let l = 0; l < 14; l++)
          J(e, l % 3 ? '#c38c51' : '#daab65', -86 + l * 12.5, -56 - r() * 3, 11.5, 112 + r() * 5);
        for (let l of [-49, 49])
          (b(e, '#54352c', 7, [-94, l, 94, l]), b(e, '#e6ba7b', 2, [-93, l - 2, 93, l - 2]));
        e.restore();
      }
      if (a.mission === 'letters' || a.mission === 'scouts')
        for (let o of n.filter((l) => l.kind === 'hut' || l.kind === 'camp')) {
          (e.save(), e.translate(o.x, o.y), e.rotate(-0.21), J(e, '#5d381f44', -115, -89, 174, 133));
          for (let l = 0; l < 16; l++)
            b(e, l % 3 ? '#8b55285c' : '#ffe9939e', 4, [-113 + l * 5, -80, -113 + l * 5, 42]);
          e.restore();
        }
      if (a.mission === 'defend' || a.mission === 'summit') {
        let o = a.exit;
        for (let l = 0; l < 5; l++) M(e, '#b2823c22', o.x, o.y, 248 - l * 32, 222 - l * 24);
        for (let l = 0; l < 69; l++) {
          let c = l * 2.4,
            h = 163 + r() * 120;
          M(e, '#76432641', o.x + Math.cos(c) * h, o.y + Math.sin(c) * h, 18 + r() * 6, 8);
        }
      }
    }
    for (let o of n) {
      M(e, '#602e2545', o.x + 9, o.y, o.r * 1.54, o.r * 0.94);
      for (let l = 0; l < 9; l++) {
        let c = l * 0.697,
          h = o.r + r() * 15;
        me(e, o.x + Math.cos(c) * h, o.y + Math.sin(c) * h, 5 + r() * 14, 4 + r() * 8, i.rock, r);
      }
    }
    for (let o = -1; o <= 1; o += 2) {
      let l = o * W.x;
      J(e, '#292a2a', l, d, o * 865, Lr);
      for (let c = 0; c < 420; c++) {
        let h = l + (r() ** 2 * 500 + 19) * o,
          L = d + r() * Lr;
        c % 3 === 1 ? ka(e, h, L, 58 + r() * 151, i, r) : ja(e, h, L, 71 + r() * 130, i, r, !0);
      }
      for (let c = 0; c < 77; c++) {
        let h = d + c * 18,
          L = 14 + r() * 43,
          m = l + o * (r() * 19 - 8);
        (M(e, '#32291954', l, h, L * 0.62, 11), me(e, o === 1 ? m : m - L, h, L, L * 0.48, i.rock, r));
      }
    }
    J(e, '#323128', -Bt, 640, Bt * 2, 1200);
    for (let o = 0; o < 330; o++) {
      let l = (r() - 0.5) * 2130;
      ka(e, l, W.y + 88 + r() * 150, 57 + r() * 163, i, r);
    }
  }
  var wn,
    Q1 = -2,
    ur = class extends hr {
      c;
      ridge;
      floor;
      colors;
      constructor(t, a, i, r) {
        (super(a, i), (this.c = Ze(t, a, i, 1.65)));
        let n = r.quest?.id ?? -1,
          d = Q[n],
          s = cr[d?.tone ?? 0];
        if (((this.colors = s), !wn || Q1 !== n)) {
          let h = Ve(Bt * 2, Lr);
          ((Q1 = n), L2(h, r, d), (wn = h.canvas));
        }
        this.floor = wn;
        let o = Ve(a * 1.28, i * 0.49, 1.2),
          l = i * 0.32;
        (o.save(),
          B1(o, a * 1.28, l, s, 396 + n * 19, (d?.night ?? 0) < 0.67),
          o.restore(),
          J(o, '#495c3d', 0, l, a * 1.28, i * 0.16));
        let c = C(73134);
        for (let h = 0; h < 264; h++) {
          let L = c() * a * 1.28,
            m = l * 1.12;
          Le(o, L, m, i * (0.15 * c() + 0.03), '#233d31', c, '#697339');
        }
        this.ridge = o.canvas;
      }
      ground(t, a) {
        let { c: i, w: r, h: n, colors: d } = this,
          s = Math.max(-50, this.point(0, -Ta).y);
        (J(i, '#252b26', 0, 0, r, n),
          s > 0 &&
            (J(i, d.sky[0], 0, 0, r, s),
            i.drawImage(this.ridge, -r * (0.14 + this.x * 13e-5), s - n * 0.299, r * 1.28, n * 0.49),
            a || pa(i, O(t * 14 + r * 0.21, r + 75), s - 37, 0.48, t, H)),
          this.land(s),
          this.fringe(t, s));
      }
      land(t) {
        let { c: a, w: i, h: r } = this,
          n = Math.max(7, Math.round(r / 92));
        for (let d = Math.max(0, Math.floor(t) - 1); d < r; d += n) {
          let s = this.pick(0, d),
            o = this.pick(i, d + n + 1),
            l = this.pick(0, d + n * 0.5),
            c = this.pick(i, d + n * 0.5);
          a.drawImage(this.floor, l.x + Bt, Math.max(s.y + Ta, 0), c.x - l.x, o.y - s.y, 0, d, i, n + 1);
        }
      }
      still(t, a) {
        a(this.c);
      }
      fringe(t, a) {
        let { c: i, w: r, h: n, colors: d } = this;
        for (let s = -7; s <= 7; s++) {
          let o = C(s * 3246 + 21);
          for (let l of [-1, 1]) {
            let c = this.point(l * (W.x + 28 + o() * 66), s * 105),
              h = this.point(s * 150, W.y + 36 + o() * 35);
            (c.x > -145 &&
              c.x < r + 140 &&
              c.y > 0 &&
              c.y < n + 170 &&
              ja(i, c.x, c.y, c.s * (48 + o() * 77), d, o, o() > 0.3),
              s % 2 && h.y < n + 130 && h.y > 0 && Le(i, h.x, h.y, 79 * h.s, d.tree[0], o, d.tree[1]));
          }
        }
        if (a > -40)
          for (let s = -7; s <= 7; s++) {
            let o = C(4291 + s),
              l = this.point(s * 145 + o() * 21, -632 + o() * 15);
            l.x < -150 ||
              l.x > r + 165 ||
              (i.save(), i.translate(l.x, l.y), i.scale(l.s, l.s), Nn(i, d, s, o, t), i.restore());
          }
      }
    };
  function Nn(e, t, a, i, r) {
    if (a === 0 || a === -4 || a === 5) (Rt(e, 'tower', 0, -2, 1.08), Ha(e, -45, 2, 77, 0, 7, !0));
    else {
      if (a % 3 === 1 || a === -1 || a === -6)
        return (
          Rt(e, a % 2 ? 'home' : 'hut', 0, 0, 0.87),
          r !== void 0 && Ut(e, 13, -84, 1, r + a),
          ba(e, -74, 12, 0.89),
          !0
        );
      ka(e, 12, -11, 67, t, i);
      for (let n = 0; n < 3; n++) ja(e, i() * 122 - 56, 9, 42 + i() * 93, t, i, n % 2 === 0);
    }
    return !1;
  }
  function g1(e, t) {
    return t.y < e.y && e.y - t.y < 170 && Math.abs(t.x - e.x) < 65;
  }
  function I1(e, t, a, i, r) {
    let { c: n, colors: d } = e,
      { x: s, y: o, s: l } = e.locate(t);
    if (!(s < -100 * l || s > e.w + 100 * l || o < 0 || o > e.h + 170 * l)) {
      if (
        (n.save(),
        n.translate(s, o),
        n.scale(l, l),
        (g1(t, i) || (r && g1(t, r))) && (n.globalAlpha = 0.42),
        t.kind === 'tower')
      )
        (Rt(n, 'keep', 0, 0, 1.23), b(n, H, 3, [-7, -119, -7, -178]), lt(n, -7, -175, 78, 49, a));
      else if (t.kind === 'hut' || t.kind === 'camp')
        t.kind === 'hut'
          ? (Rt(n, 'home', 0, 0, 1.18),
            Ut(n, 14, -123, 1.28, a + t.x),
            e.still(t, (c) => Ha(c, -93, 9, 58, -5, 7, !0)))
          : Rt(n, 'camp', 0, 0, 1.15);
      else if (t.kind === 'rock') e.still(t, (c) => ka(c, 0, 5, t.r * 2.13, d, C(t.x)));
      else if (t.kind === 'pine') e.still(t, (c) => Le(c, 0, 4, 168, '#1b352f', C(t.y), '#637436'));
      else if (t.kind === 'post')
        (b(n, H, 4, [-4, 0, -3, -133]),
          b(n, '#bd6f35', 1.8, [-5, 0, -4, -133]),
          lt(n, -3, -130, 83, 54, a * 1.22),
          me(n, -13, 3, 27, 21, d.rock, C(t.x)));
      else if (t.kind === 'ruin')
        e.still(t, (c) => {
          for (let h = 3; h >= 0; h--) Ha(c, -29 + h * 3, -h * 8, 57 - h * 8, -11, 5, !0);
          me(c, -33, 3, 27, 16, d.rock, C(t.y));
        });
      else {
        ne(n, 0, -9, 76, '#ffa91ebb');
        for (let c = 0; c < 6; c++) {
          let h = c * 1.94;
          b(n, '#442721', 7, [-19 * Math.cos(h), -12 * Math.sin(h), 22 * Math.cos(h), 11 * Math.sin(h)]);
          let L = O(a * 1.6 + c / 6, 1);
          j(n, c % 2 ? '#cd3512' : '#f28115', [-12, 0, 8 * Math.cos(a * 6 + c), -L * 36 - 11, 15, -4]);
        }
        (j(n, '#ffcc38', [-12, -6, -6, -27, 0, -14, 7, -29, 8, -19, 14, -20, 9, -5]),
          j(n, '#fffbcb', [-6, -6, -3, -14, 1, -10, 4, -19, 8, -7]));
        for (let c = 0; c < 5; c++) {
          let h = O(a * 0.8 + c * 0.2, 1);
          M(n, '#ffc445', 11 * Math.sin(c * 3 + h * 3), -18 - h * 44, 1.8, 2.4);
        }
        Ut(n, 0, -28, 0.88, a, 1.4);
      }
      n.restore();
    }
  }
  var u2 = `#version 300 es
out vec2 screen;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  screen = vec2(p.x, 1. - p.y);
  gl_Position = vec4(2. * p - 1., 0., 1.);
}`,
    f2 = `#version 300 es
precision highp float;
in vec2 screen;
uniform vec4 view;
uniform vec4 eye;
uniform sampler2D field;
out vec4 colour;
void main() {
  vec2 v = screen * view.xy - view.zw;
  float z = max(.18, 1. + v.y / eye.w);
  vec2 world = eye.xy + v * vec2(1., 1. / .677) / (z * eye.z);
  vec2 uv = world / vec2(textureSize(field, 0));
  colour = texture(field, uv);
  if (any(lessThan(uv, vec2(0.))) || any(greaterThan(uv, vec2(1.))))
    colour = vec4(.145, .169, .149, 1.);
}`;
  function p2() {
    let e = document.createElement('canvas'),
      t = e.getContext('webgl2', {
        alpha: !1,
        depth: !1,
        stencil: !1,
        antialias: !1,
        failIfMajorPerformanceCaveat: !0,
      });
    if (!t || t.getParameter(t.MAX_TEXTURE_SIZE) < 4096) return null;
    let a = t.createProgram();
    if (!a) return null;
    for (let [s, o] of [
      [t.VERTEX_SHADER, u2],
      [t.FRAGMENT_SHADER, f2],
    ]) {
      let l = t.createShader(s);
      if (!l) return null;
      (t.shaderSource(l, o), t.compileShader(l), t.attachShader(a, l), t.deleteShader(l));
    }
    if ((t.linkProgram(a), !t.getProgramParameter(a, t.LINK_STATUS))) return null;
    t.useProgram(a);
    let i = t.getUniformLocation(a, 'view'),
      r = t.getUniformLocation(a, 'eye'),
      n = t.createTexture();
    if (!n || !i || !r) return null;
    (t.bindTexture(t.TEXTURE_2D, n),
      t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE),
      t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE),
      t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.LINEAR),
      t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.LINEAR_MIPMAP_LINEAR));
    let d;
    return (s, o) => {
      if (t.isContextLost()) return (e.remove(), !1);
      let { c: l, floor: c, w: h, h: L } = s;
      if (d !== c) {
        if (
          (t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, t.RGBA, t.UNSIGNED_BYTE, c),
          t.generateMipmap(t.TEXTURE_2D),
          t.getError() !== t.NO_ERROR)
        )
          throw new Error('Ground texture unavailable');
        d = c;
      }
      ((e.width !== l.canvas.width || e.height !== l.canvas.height) &&
        ((e.width = l.canvas.width), (e.height = l.canvas.height), t.viewport(0, 0, e.width, e.height)),
        t.uniform4f(i, h, L, h / 2 + s.shakeX, s.focus + s.shakeY),
        t.uniform4f(r, Wn.x + s.x, Wn.y + s.y, s.scale, s.depth),
        t.drawArrays(t.TRIANGLES, 0, 3));
      let m = Math.max(0, o);
      return l.canvas.parentNode
        ? (e.nextElementSibling !== l.canvas && ((e.id = 'j-terrain'), l.canvas.before(e)),
          m < L && l.clearRect(0, m, h, L - m),
          !0)
        : !1;
    };
  }
  var fr;
  function E1(e, t) {
    try {
      return (fr === void 0 && (fr = p2()), fr?.(e, t) ?? !1);
    } catch {
      return ((fr = null), !1);
    }
  }
  var pr = class extends ur {
    woods = [];
    hamlet = [];
    obstacles = new Map();
    still(t, a) {
      let i = this.obstacles.get(t),
        r =
          t.kind === 'rock'
            ? Math.ceil(4 * t.r + 12)
            : t.kind === 'hut'
              ? 204
              : t.kind === 'pine'
                ? 126
                : 92,
        n = t.kind === 'rock' ? Math.ceil(2.5 * t.r + 34) : t.kind === 'pine' ? 200 : 88;
      if (!i) {
        let d = Ve(r, n, 2);
        (d.translate(r / 2, n - 28), a(d), (i = d.canvas), this.obstacles.set(t, i));
      }
      this.c.drawImage(i, -r / 2, 28 - n, r, n);
    }
    land(t) {
      E1(this, t) || super.land(t);
    }
    prepare() {
      let t = this.colors;
      for (let a = -7; a <= 7; a++) {
        for (let r of [-1, 1]) {
          let n = C(a * 3246 + (r < 0 ? 21 : 129)),
            d = r * (W.x + 28 + n() * 66),
            s = W.y + 36 + n() * 35,
            o = 48 + n() * 77,
            l = n() > 0.3;
          (this.woods.push({
            x: d,
            y: a * 105,
            width: 172,
            height: 194,
            phase: 0,
            paint: (c) => (ja(c, 0, 0, o, t, n, l), !1),
          }),
            a % 2 &&
              this.woods.push({
                x: a * 150 + r * 14,
                y: s,
                width: 78,
                height: 122,
                phase: 0,
                paint: (c) => (Le(c, 0, 0, 79, t.tree[0], C(6841 + a * 23 + r), t.tree[1]), !1),
              }));
        }
        let i = C(4291 + a);
        this.hamlet.push({
          x: a * 145 + i() * 21,
          y: -632 + i() * 15,
          width: 328,
          height: 206,
          phase: a,
          paint: (r) => Nn(r, t, a, i),
        });
      }
    }
    fringe(t, a) {
      this.woods.length || this.prepare();
      for (let i of this.woods) this.cluster(i, t);
      if (a > -40) for (let i of this.hamlet) this.cluster(i, t);
    }
    cluster(t, a) {
      let { x: i, y: r, s: n } = this.locate(t),
        d = t.width,
        s = t.height,
        o = i - n * d * 0.5,
        l = r - n * (s - 36);
      if (!(o >= this.w || l >= this.h || o + n * d <= 0 || l + n * s <= 0)) {
        if (!t.image) {
          let c = Ve(d, s, 2);
          ((c.lineJoin = 'round'),
            (c.lineCap = 'round'),
            c.translate(d * 0.5, s - 36),
            (t.chimney = t.paint(c)),
            (t.image = c.canvas));
        }
        (this.c.drawImage(t.image, o, l, d * n, s * n),
          t.chimney && Ut(this.c, i + 13 * n, r - 84 * n, n, a + t.phase));
      }
    }
  };
  var S1 = new Map();
  function m2(e, t, a) {
    let i = t === 'run' ? 24 : t === 'attack' ? 21 : t === 'stun' ? 1 : 9,
      r = Math.floor(O(a, 1) * i),
      n = e + t + r,
      d = S1.get(n);
    if (!d) {
      let s = Ve(199, 162, 0.84);
      (s.translate(79, 149), (s.lineJoin = 'round'), (s.lineCap = 'round'));
      let o = r / i;
      (ei(
        s,
        {
          time: o * 1.56,
          distance: t === 'run' ? o * 185 : 0,
          speed: t === 'run' ? 226 : 0,
          lift: 0,
          vy: 0,
          slope: 0,
          landing: 0,
          dodge: 0,
          attack: t === 'attack' ? 0.405 * (1 - o) : 0,
          side: 1,
          hurt: t === 'stun' ? 0.81 : 0,
          guard: t === 'rest' ? 0.22 : 0,
        },
        e,
      ),
        (d = s.canvas),
        S1.set(n, d));
    }
    return d;
  }
  function zt(e, t, a, i, r, n, d, s, o = !0) {
    (o && M(e, '#28231f5c', a, i, r * 0.32, r * 0.086),
      e.save(),
      e.translate(a, i),
      e.scale(n < 0 ? -1 : 1, 1));
    let l = r / 136;
    (e.drawImage(m2(t, d, s), -79 * l, -149 * l, 199 * l, 162 * l), e.restore());
  }
  function V1(e, t, a, i) {
    let r = t / 8;
    M(e, '#341f205c', 10, 0, 79, 14);
    for (let n = 0; n < 4; n++) {
      let d = 31 + (n % 2) * 7 + Math.floor(n / 2) * 26,
        s = r + (n * Math.PI) / 2,
        o = (i ? 8 : 2) * Math.sin(s),
        l = i ? Math.max(0, Math.cos(s)) * 6 : 0;
      (b(e, H, 6, [d, -34, d + o * 0.68 + 3, -17, d + o, -2 - l, d + o + 3, -1 - l]),
        b(e, n % 2 ? '#cf9757' : '#714533', 3.1, [d, -34, d + o * 0.68 + 3, -17, d + o, -5 - l]));
    }
    (e.save(),
      e.translate(0, i ? 1.6 * Math.cos(r * 2) : Math.sin(2 * a)),
      I(e, 'M26-31Q10-25 15-9L9-16L15-36L25-49Z', '#302327', H, 2),
      I(e, 'M25-24Q15-37 27-49L58-47L72-64L85-61L94-46L88-41L76-45L68-27L56-23L31-26Z', '#956142', H, 3),
      I(e, 'M61-49L70-65L67-78L77-66L83-76L82-60L76-60Z', '#342321', H, 2),
      M(e, H, 80, -56, 2.1, 2.4),
      b(e, H, 2, [89, -50, 84, -43, 56, -33, 34, -46, 19, -36]),
      b(e, '#f4c86a', 3, [45, -46, 44, -30, 60, -28, 67, -48]),
      b(e, H, 6, [-40, -20, 52, -27]),
      b(e, '#a87333', 3, [-40, -20, 52, -27]));
    for (let n = 0; n < 3; n++) {
      let d = -55 + n * 20;
      (M(e, H, d, -35, 15, 17),
        M(e, n === 1 ? '#b9572a' : '#e5b16b', d, -35, 13, 15),
        b(e, '#593a1e', 2, [d - 8, -46, d + 6, -26]));
    }
    (J(e, H, -73, -35, 76, 22),
      J(e, '#a76532', -70, -32, 70, 15),
      b(e, '#dda253', 2, [-69, -27, -3, -27]),
      e.restore());
    for (let n of [-59, -12]) {
      (e.save(),
        e.translate(n, -12),
        e.rotate(t / 12),
        M(e, H, 0, 0, 14, 14),
        M(e, '#b47339', 0, 0, 11, 11),
        M(e, '#473226', 0, 0, 9, 9));
      for (let d = 0; d < 4; d++) (e.rotate(Math.PI * 0.25), b(e, '#eebe78', 1.8, [-9, 0, 9, 0]));
      (M(e, H, 0, 0, 3, 3), e.restore());
    }
  }
  var $2 = '#fabc37',
    ri = '#fff0b7';
  function mr(e, t, a, i, r, n, d, s) {
    (e.beginPath(),
      e.ellipse(t, a, i * r, i * r * 0.67, 0, -Math.PI / 2, -Math.PI / 2 + k(n) * N),
      (e.strokeStyle = d),
      (e.lineWidth = s * i),
      e.stroke());
  }
  function Z1(e, t, a) {
    let i = t.quest,
      r = e.c;
    if (i.path.length > 0) {
      (r.save(), (r.lineCap = 'round'));
      let d = [t.hero, ...i.path].flatMap((o) => {
        let l = e.locate(o);
        return [l.x, l.y];
      });
      (r.setLineDash([2, 13]),
        (r.lineDashOffset = -t.now * 25),
        b(r, '#46301aab', 7, d),
        b(r, '#ffe08a', 4, d));
      let s = e.locate(i.path[i.path.length - 1]);
      (mr(r, s.x, s.y, s.s, 19 + Math.sin(t.now * 5) * 3, 1, ri, 3), r.restore());
    }
    for (let d of a) {
      if (d.lit && d.kind !== 'home') continue;
      let { x: s, y: o, s: l } = e.locate(d),
        c =
          d.kind === 'cart'
            ? 190
            : d.kind === 'fire'
              ? 99
              : d.kind === 'flag'
                ? 103
                : d.kind === 'home'
                  ? 85
                  : d.kind === 'scout'
                    ? 93
                    : d.kind === 'letter'
                      ? 59
                      : d.kind === 'seal'
                        ? 39
                        : 62,
        h =
          d.kind === 'seal'
            ? '#76ffee'
            : d.kind === 'chief'
              ? '#ff9d66'
              : d.kind === 'flag' || d.kind === 'cart'
                ? '#7bdef9'
                : '#ffdf72',
        L = A(t.hero, d) < c * c;
      (M(r, h + (L ? '35' : '16'), s, o, l * c, l * c * 0.67),
        mr(r, s, o, l, c, 1, '#35220a70', 4.8),
        mr(r, s, o, l, c, 1, h, 2.2),
        d.progress &&
          ['fire', 'home'].includes(d.kind) &&
          mr(r, s, o, l, c - 6, d.progress, '#fff4ce', 7));
    }
  }
  function P2(e) {
    (I(e, 'M-21-13H21V13H-21Z', '#fff0ae', '#452816', 3),
      I(e, 'M-21-12L0 4L21-12M-21 13L-4 0M21 13L4 0', '#0000', '#a36732', 2),
      M(e, '#85291a', 0, 2, 6, 6),
      M(e, '#e34823', 0, 1, 4, 4));
  }
  function b2(e) {
    (M(e, '#202021', 0, 0, 20, 20),
      M(e, '#f6af30', 0, 0, 17, 17),
      M(e, '#761918', 0, 0, 14, 14),
      M(e, '#bd3020', 0, 0, 12, 12),
      I(e, 'M-4-10H4L2-2L10-4V4L2 2L4 10H-4L-2 2L-10 4V-4L-2-2Z', ri));
  }
  function D2(e, t, a) {
    for (let i = 0; i < 3; i++) {
      let r = 30 - i * 3,
        n = -3 - i * 7;
      (b(e, H, 10, [-r, n, r, n - 4]),
        b(e, '#af6134', 6, [-r, n, r, n - 4]),
        M(e, '#edb567', i % 2 ? -r : r, n - 4, 3, 3));
    }
    if (!(a <= 0)) {
      (ne(e, 0, -42, 92 + a * 72, '#ffbf328b'),
        e.save(),
        e.translate(0, -16),
        e.scale(0.62 + a * 0.55, 0.42 + a * 0.81));
      for (let i = 0; i < 12; i++) {
        let r = O(t * 1.7 + i / 12, 1),
          n = Math.sin(16 * i) * 15;
        (j(e, i % 2 ? '#fd5b13' : '#ff9c1a', [
          n - 9,
          -1,
          n + 8,
          -1,
          Math.sin(t * 9 + i) * 12,
          -r * 53 - 2,
        ]),
          M(e, ri, 13 * Math.sin(i + r * 5), -r * 104, 1.6, 2));
      }
      (j(e, '#fff295', [-16, -2, -10, -24, -1, -9, 5, -31, 16, -4]),
        e.restore(),
        Ut(e, 0, -85, 0.88, t + a, 1.52));
    }
  }
  function zn(e, t, a, i = 1) {
    if (
      (b(e, H, 6, [0, 0, 0, -135]),
      b(e, '#dc9e4b', 2, [-1, 0, -1, -135]),
      M(e, H, 0, -135, 5, 5),
      M(e, $2, 0, -136, 3, 3),
      !a)
    )
      lt(e, 1, -51 - 79 * i, 85, 49, t * 1.2);
    else {
      let r = 5 * Math.sin(t * 3);
      (j(e, H, [0, -132, 80, -134 + r, 80, -81 + r, 0, -78]),
        j(e, '#9a1919', [2, -130, 78, -132 + r, 78, -83 + r, 2, -81]),
        M(e, ri, 36, -106, 16, 16),
        M(e, '#9a1919', 41, -109, 15, 15),
        j(
          e,
          ri,
          [
            55, -116, 57, -111, 63, -111, 58, -107, 59, -101, 55, -104, 50, -101, 52, -107, 47, -111, 53,
            -111,
          ],
        ));
    }
  }
  function C1(e, t, a) {
    let i = e.c,
      r = t.quest,
      n = t.now,
      { x: d, y: s, s: o } = e.locate(a);
    if (!(d < -165 * o || d > e.w + 165 * o || s < -15 || s > e.h + 180 * o)) {
      if ((i.save(), i.translate(d, s), i.scale(o, o), a.kind === 'seal' || a.kind === 'letter')) {
        let l = a.kind === 'letter';
        (M(i, '#29161557', 0, 0, 23, 8),
          i.translate(0, -31 - 5 * Math.sin(n * 3)),
          ne(i, 0, 0, 60, l ? '#ffce33ee' : '#78ffeaaa'),
          i.rotate(0.073 * Math.sin(3 * n)),
          l ? P2(i) : b2(i));
      } else if (a.kind === 'fire') D2(i, n, a.lit ? 1 : a.progress);
      else if (a.kind === 'scout')
        (ne(i, 0, -24, 56, '#ffe4899c'),
          zt(i, 'hero', 0, 0, 63, -1, 'stun', 0.12),
          b(i, '#4a2617', 5, [-10, -28, 11, -28]),
          b(i, '#e9ae63', 3, [-11, -29, 11, -29]));
      else if (a.kind === 'chief') r.awake & (1 << a.index) || zn(i, n, !0);
      else if (a.kind === 'flag') zn(i, n, !1);
      else if (a.kind === 'cart')
        V1(
          i,
          r.distance,
          n,
          A(t.hero, a) < 192 ** 2 && r.leg < 7 && !t.enemies.some((l) => l.goal && A(l, a) < 8100),
        );
      else if (a.kind === 'home') {
        if (Q[r.id].mission === 'scouts') for (let l of [-1, 1]) Rt(i, 'tower', l * 92, 0, 0.9);
        zn(i, n, !1, r.phase === 3 ? r.fills[2] : 1);
      }
      if (a.kind === 'cart' || a.kind === 'flag') {
        let l = a.kind === 'cart' ? -92 : -155;
        (J(i, H, -47, l, 94, 10),
          J(i, r.protect < 35 ? '#fd482c' : '#57dfee', -45, l + 2, 0.9 * r.protect, 6));
      }
      i.restore();
    }
  }
  function v1(e, t, a) {
    let i = t.quest,
      r = Q[i.id],
      n = yt(t);
    if (!n || t.end) return;
    let { c: d, w: s, h: o } = e;
    for (let l of a) {
      if (l.lit || l.kind === 'seal') continue;
      let c = e.locate(l),
        h = l.index === n.index,
        L =
          l.kind === 'home' || l.kind === 'flag'
            ? 151
            : l.kind === 'chief'
              ? 127
              : l.kind === 'cart'
                ? 103
                : l.kind === 'scout'
                  ? 85
                  : 71,
        m = k(c.s, 0.83, 1.3),
        u = s * 0.5,
        f = o * 0.51,
        $ = c.x,
        P = c.y - L * c.s - 6 * Math.sin(t.now * 4),
        D = o < 450 ? 96 : 149,
        B = o - (o < 450 ? 90 : 160),
        R = P > B,
        X = P < D,
        E = $ < 23 || $ > s - 23 || R || X;
      if (E && !h) continue;
      let Z = $ - u,
        g = P - f;
      if (E) {
        let ue = Math.max(1, Math.abs(Z) / (u - 23), g > 0 ? g / (B - f) : -g / (f - D));
        (($ = k(u + Z / ue, 22, s - 22)), (P = k(f + g / ue, D, B)));
      }
      if (h && r.mission === 'caravan' && A(l, t.hero) < 124 ** 2) continue;
      (d.save(), d.translate($, P), d.scale(m, m), E && d.rotate(Math.atan2(g, Z) - Math.PI / 2));
      let G = l.kind === 'chief' ? '#ff8951' : h ? '#ffcf43' : '#fff3b8';
      (I(d, 'M-13-5L0 0L13-5L0 13Z', G, H, 2.6),
        I(d, 'M-10-12L0-8L10-12', '#0000', '#222322', 5),
        I(d, 'M-10-12L0-8L10-12', '#0000', G, 2),
        d.restore());
    }
  }
  var Y1 = { line: 'sentinel', runner: 'guard', guard: 'officer', chief: 'officer' };
  function qn(e, t, a, i, r = !1) {
    (e.save(),
      e.translate(t, a),
      e.scale(i, i),
      I(
        e,
        'M0-1.21L.36-.38L1.11 0L.37.4L0 1.27L-.36.41L-1.15 0L-.36-.4Z',
        r ? '#fff6a9' : '#ffc434',
        r ? '#e85e0b' : '#7b3813',
        0.18,
      ),
      j(e, '#ffffd3', [0, -0.98, 0, 0.02, -0.8, 0, -0.32, -0.26]),
      j(e, '#ef6b0d', [0, 1.16, 0, 0, 0.91, 0, 0.4, 0.27]),
      e.restore());
  }
  function F1(e, t, a, i, r, n) {
    (e.save(), e.translate(t, a), e.scale(n * i, i));
    let d = 12 * Math.sin(r * 13);
    (j(e, H, [
      -10,
      0,
      -23,
      d - 13,
      -38,
      d - 18,
      -27,
      d - 18,
      -11,
      d - 16,
      3,
      -6,
      11,
      -6,
      17,
      -1,
      10,
      0,
      4,
      6,
      -9,
      4,
      -24,
      10,
      -16,
      0,
    ]),
      j(e, '#a7491e', [-17, 1, -9, -2, 10, -6, 3, 4, -6, 4, -18, 7]),
      j(e, H, [-4, 1, -28, 15 - d, -21, 13 - d, -28, 19 - d, -6, 11 - d, 6, 1]),
      j(e, '#ffdf8b', [6, -4, 12, -5, 16, -1, 12, -2, 7, 0]),
      e.restore());
  }
  function M2(e, t, a, i, r, n, d) {
    (e.save(), e.translate(t, a), e.scale(1, 0.69), e.rotate(r));
    let s = S(-n, n * 0.58, d * d),
      o = S(-n, n, k(0.22 + d * 1.44));
    for (let [l, c] of [
      ['#f64b1644', 0.48],
      ['#ffbe3e9e', 0.78],
      ['#fffdc4', 0.945],
    ])
      (e.beginPath(), e.arc(0, 0, i, s, o), e.arc(0, 0, i * c, o, s, !0), (e.fillStyle = l), e.fill());
    e.restore();
  }
  function X1(e, t, a) {
    let { c: i } = e,
      { x: r, y: n, s: d } = e.locate(t),
      s = 1 - t.ttl / t.span,
      o = a.now;
    if (!(r < -d * 400 || n < -d * 400 || r > e.w + d * 400 || n > e.h + d * 400)) {
      switch ((i.save(), (i.globalAlpha = k((1 - s) * 1.68)), t.kind)) {
        case 'cut':
          M2(i, r, n - d * 19, d * t.size, t.angle, a.spec.angle, s);
          break;
        case 'fall': {
          let l = t.type,
            c = Pt[l].h * d;
          (i.translate(
            r + Math.cos(t.angle) * d * 37 * s,
            n - d * 43 * Math.sin(s * Math.PI) + Math.sin(t.angle) * 20 * s * d,
          ),
            i.rotate((Math.cos(t.angle) > 0 ? 1 : -1) * s * 1.56),
            zt(i, Y1[l], 0, 0, c * (1 - s * 0.38), Math.cos(t.angle), 'stun', 0, !1));
          break;
        }
        case 'falcon': {
          let l = e.locate(t.to),
            c = S(r, l.x, s),
            h = S(n - d * 129, l.y - d * 27, s);
          (b(i, '#ffed9799', d * 5, [r, n - d * 129, c, h]),
            F1(i, c, h, d * 1.4, o, Math.sign(l.x - r) || 1));
          break;
        }
        case 'thunder': {
          let l = e.locate(t.to),
            c = C(Math.floor(t.x * 9 + t.y * 19)),
            h = [];
          for (let L = 0; L <= 7; L++)
            h.push(
              S(r, l.x, L / 7) + (L % 7 ? c() - 0.5 : 0) * 30 * d,
              S(n - 42 * d, l.y - 37 * l.s, L / 7) + (L % 7 ? c() - 0.5 : 0) * 24 * d,
            );
          (b(i, '#076c987b', 10 * d, h), b(i, '#84ecfb', 6 * d, h), b(i, '#fffef4', 2.5 * d, h));
          break;
        }
        case 'dash': {
          (i.translate(r, n),
            i.rotate(t.angle),
            (i.globalAlpha *= 0.67),
            j(i, '#ffdb5e', [-97 * d, -16 * d, 24 * d, -34 * d, 4 * d, 9 * d]));
          break;
        }
        case 'flare':
        case 'call': {
          (i.beginPath(),
            i.ellipse(r, n, t.size * d * s, t.size * d * s * 0.68, 0, 0, N),
            (i.lineWidth = (1 - s) * d * 32),
            (i.strokeStyle = '#ffe98c'),
            i.stroke());
          break;
        }
        case 'dust': {
          for (let l = 0; l < 23; l++) {
            let c = (0.4 + s) * t.size * (0.15 + (l % 4) * 0.22) * d;
            M(
              i,
              l % 2 ? '#694533b8' : '#f5d193b8',
              r + c * Math.sin(l * 12),
              n + c * 0.68 * Math.cos(l * 12) - s * d * 20,
              (12 + 17 * s) * d,
              (10 + 16 * s) * d,
            );
          }
          break;
        }
        default: {
          let l = t.kind === 'heal',
            c = t.kind === 'hit';
          for (let h = 0; h < 7; h++) {
            let L = d * s * (c ? 55 : 30),
              m = h * 2.41,
              u = r + Math.cos(m) * L,
              f = n - L * 1.6 + Math.sin(m) * L - d * 17;
            b(i, l ? '#c2ff8b' : c ? '#f78127' : '#fffacd', 2.7 * d, [
              u,
              f,
              u + d * 6 * Math.cos(m),
              f + d * 6 * Math.sin(m),
            ]);
          }
        }
      }
      i.restore();
    }
  }
  function H2(e, t, a, i) {
    (e.save(),
      e.translate(t, a),
      e.scale(i, i),
      I(e, 'M-10-4L-5 1L0-8L5 1L10-4L7 5H-7Z', '#ffe17c', H, 2),
      e.restore());
  }
  function j2(e, t, a) {
    let i = e.locate(t),
      { w: r, h: n, c: d } = e,
      s = i.x - r * 0.5,
      o = i.y - n * 0.5,
      l = Math.max(Math.abs(s) / (r * 0.5 - 21), Math.abs(o) / (n * 0.5 - 87));
    l < 1 ||
      (d.save(),
      d.translate(r * 0.5 + s / l, n * 0.5 + o / l),
      d.rotate(Math.atan2(o, s)),
      I(d, 'M-10-9L8 0L-10 9L-5 0Z', a, H, 2),
      d.restore());
  }
  function k2(e, t, a) {
    let { c: i } = e,
      { x: r, y: n, s: d } = e.locate(t),
      s = t.type === 'chief',
      o = Pt[t.type].h * d;
    if (r < -o || r > e.w + o || n < -12 || n > e.h + o + 22) return;
    let l = t.wind > 0,
      c = t.charge > 0 || t.stun > 0.1;
    s && (M(i, '#ae210f82', r, n, o * 0.58, o * 0.19), H2(i, r, n - o * 1.2, d * 1.5));
    let h =
      t.hit > 0.06 ? 'stun' : c || l ? 'attack' : Math.abs(t.vx) + Math.abs(t.vy) > 10 ? 'run' : 'rest';
    if (
      (zt(
        i,
        Y1[t.type],
        r,
        n,
        o,
        t.face,
        h,
        h === 'attack'
          ? t.charge > 0
            ? 0.49
            : l
              ? 0.21
              : 0.68
          : h === 'run'
            ? t.travel / (Pt[t.type].h * 1.31)
            : a * 0.6,
      ),
      t.type === 'runner')
    ) {
      let L = a * 12 + t.id;
      j(i, '#cc2c1f', [
        r - t.face * o * 0.08,
        n - o * 0.77,
        r - t.face * o * 0.51,
        n - o * 0.62 + Math.sin(L) * o * 0.06,
        r - t.face * o * 0.15,
        n - o * 0.68,
      ]);
    }
    if (s || (t.hp < t.max && t.hit > 0)) {
      let L = o * (s ? 1.05 : 0.61);
      (J(i, H, r - L * 0.5 - 1, n - o * 1.025 - 2, L + 2, s ? 8 : 5),
        J(i, s ? '#ffa34e' : '#e84926', r - L * 0.5, n - o * 1.025 - 1, (L * t.hp) / t.max, s ? 6 : 3));
    }
  }
  function _n(e, t) {
    let { c: a } = e,
      i = t.hero,
      { x: r, y: n, s: d } = e.locate(i),
      s = t.now;
    t.grace > 0 &&
      (a.beginPath(),
      a.ellipse(r, n - 37 * d, 36 * d, 52 * d, 0, 0, N),
      (a.fillStyle = '#ffedab27'),
      a.fill(),
      (a.strokeStyle = '#fff3b49e'),
      (a.lineWidth = d * 2),
      a.stroke());
    let o = t.swing > 0,
      l = Math.abs(i.vx) + Math.abs(i.vy) > 9;
    (a.save(),
      a.translate(r, n),
      a.rotate(k(i.vx * 28e-5, -0.17, 0.17)),
      t.hit > 0 && Math.floor(s * 17) % 2 && (a.globalAlpha = 0.64),
      zt(
        a,
        'hero',
        0,
        0,
        74 * d,
        i.face,
        t.dash ? 'run' : o ? 'attack' : l ? 'run' : 'rest',
        t.dash
          ? i.travel / 93
          : o
            ? 1 - t.swing / Math.min(0.37, t.spec.period)
            : l
              ? i.travel / 95
              : s * 0.69,
      ),
      a.restore());
    let c = n - d * (89 + 3 * Math.sin(s * 4));
    (b(a, H, 7 * d, [r - 9 * d, c - 5 * d, r, c + d, r + 9 * d, c - 5 * d]),
      b(a, '#ffdd53', 4 * d, [r - 9 * d, c - 5 * d, r, c + d, r + 9 * d, c - 5 * d]));
  }
  function T2(e, t) {
    let { c: a } = e;
    for (let i of t.danger) {
      let { x: r, y: n, s: d } = e.locate(i),
        s = 1 - k(i.life / 1.66);
      if (
        (a.beginPath(),
        a.ellipse(r, n, d * i.r, d * i.r * 0.66, 0, 0, N),
        (a.fillStyle = '#891a1385'),
        a.fill(),
        (a.lineWidth = 3 * d),
        (a.strokeStyle = '#ffda94'),
        a.stroke(),
        a.beginPath(),
        a.ellipse(r, n, d * i.r * s, d * i.r * 0.66 * s, 0, 0, N),
        (a.fillStyle = '#f4301a84'),
        a.fill(),
        (a.fillStyle = '#ffefc7'),
        (a.textAlign = 'center'),
        (a.font = '900 ' + Math.floor(d * 37) + 'px Vollkorn,serif'),
        a.fillText('!', r, n + 8 * d),
        i.life < 0.37)
      ) {
        let o = n - d * 770 * i.life;
        (j(a, H, [
          r - 17 * d,
          o,
          r - 7 * d,
          o - 28 * d,
          r + 7 * d,
          o - 29 * d,
          r + 18 * d,
          o - 13 * d,
          r + 12 * d,
          o,
        ]),
          j(a, '#da8752', [
            r - 17 * d,
            o,
            r - 7 * d,
            o - 28 * d,
            r + 7 * d,
            o - 29 * d,
            r - 5 * d,
            o - 19 * d,
          ]));
      }
    }
    for (let i of t.enemies) {
      if (i.wind <= 0) continue;
      let r = i.type === 'chief',
        n = r ? 222 : i.type === 'runner' ? 154 : 39,
        d = e.locate(i),
        s = e.point(i.x + Math.cos(i.angle) * n, i.y + Math.sin(i.angle) * n),
        o = [d.x, d.y, s.x, s.y];
      (b(a, '#73191086', d.s * (r ? 54 : 29), o),
        b(a, '#ff52249e', d.s * (r ? 37 : 14), o),
        b(a, '#ffcc7e', d.s * 2, o));
    }
  }
  function On(e, t, a, i, r) {
    e.follow(t, a, i);
    let { w: n, h: d, c: s } = e,
      o = t.now;
    (s.save(), (s.lineJoin = 'round'), (s.lineCap = 'round'), e.ground(o, i));
    let l = t.quest ? Q[t.quest.id].night : k((1 - Math.cos(((o + 6) * N) / 180)) * 0.51);
    J(s, 'rgba(20,27,65,' + l * 0.56 + ')', 0, 0, n, d);
    let c = e.locate(t.hero);
    l > 0.12 && ne(s, c.x, c.y, 275 * c.s, '#fff1994b');
    let h = r?.partner;
    if (h && l > 0.12) {
      let f = e.locate(h.hero);
      ne(s, f.x, f.y, 275 * f.s, '#96ebff4b');
    }
    for (let f of h ? t.flames.concat(h.flames) : t.flames) {
      let { x: $, y: P, s: D } = e.locate(f),
        B = k(f.life * 2);
      M(s, '#e4571888', $, P, 35 * D * B, 20 * D * B);
      for (let R = 0; R < 4; R++) {
        let X = o * 8 + R * 1.225,
          E = $ + Math.cos(X) * D * 17,
          Z = P + Math.sin(X) * 9 * D;
        j(s, R % 2 ? '#ffce3c' : '#fe7021', [
          E - 6 * D,
          Z,
          E + 7 * D,
          Z,
          E - D * 8,
          Z - (24 + 9 * Math.sin(X)) * D * B,
        ]);
      }
    }
    r?.ground?.(e, t, i);
    let L = t.quest ? at(t) : [];
    (t.quest && Z1(e, t, L), T2(e, t));
    for (let f of t.drops) {
      let { x: $, y: P, s: D } = e.locate(f);
      $ < -20 ||
        $ > n + 20 ||
        P < -20 ||
        P > d + 20 ||
        (f.kind === 'star'
          ? qn(s, $, P - 5 * D, 7 * D * (1 + 0.16 * Math.sin(o * 6 + $)))
          : (M(s, H, $, P - 7 * D, 13 * D, 13 * D),
            f.kind === 'fruit'
              ? (M(s, '#f13920', $, P - 6 * D, 9 * D, 8 * D),
                M(s, '#fff5d5', $ - 3 * D, P - 9 * D, 2 * D, 2 * D),
                M(s, '#9cb647', $ + 4 * D, P - 15 * D, 5 * D, 3 * D, -0.6))
              : qn(s, $, P - 7 * D, 10 * D, !0)));
    }
    for (let f of t.fx) (f.kind === 'fall' || f.kind === 'dash') && X1(e, f, t);
    let m = ae(t).map((f) => ({ y: f.y, rock: f }));
    for (let f of L) m.push({ y: f.y - 1, marker: f });
    if (t.quest) for (let [f, $] of t.quest.team.entries()) m.push({ y: $.y, ally: f });
    for (let f of t.enemies) m.push({ y: f.y, enemy: f });
    (m.push({ y: t.hero.y, hero: t }),
      h && m.push({ y: h.hero.y, hero: h }),
      m.sort((f, $) => f.y - $.y),
      M(s, '#381e185e', c.x, c.y, 42 * c.s, 22 * c.s),
      s.beginPath(),
      s.ellipse(c.x, c.y, 40 * c.s, 20 * c.s, 0, 0, N),
      (s.lineWidth = 3 * c.s),
      (s.strokeStyle = '#ffe684'),
      s.stroke());
    for (let f of m)
      if (f.enemy) (k2(e, f.enemy, o), r?.opponent?.(e, f.enemy, o));
      else if (f.rock) I1(e, f.rock, o, t.hero, h?.hero);
      else if (f.marker) C1(e, t, f.marker);
      else if (f.ally !== void 0) {
        let $ = t.quest.team[f.ally],
          P = e.locate($);
        (M(s, '#95e9ff8a', P.x, P.y, P.s * 22, P.s * 8),
          zt(
            s,
            'hero',
            P.x,
            P.y,
            P.s * 59,
            $.face,
            $.swing
              ? 'attack'
              : Math.abs($.x - t.hero.x) + Math.abs($.y - t.hero.y) > 87
                ? 'run'
                : 'rest',
            $.swing ? 1 - $.swing / 0.32 : $.travel / 79,
          ));
      } else f.hero && (r?.hero ?? _n)(e, f.hero);
    (y1(e, t), h && y1(e, h));
    for (let f of t.fx) f.kind !== 'fall' && f.kind !== 'dash' && X1(e, f, t);
    if (!t.quest) for (let f of t.enemies) f.type === 'chief' && j2(e, f, '#ff9a39');
    if (!i)
      for (let f = 0; f < 23; f++) {
        let $ = O(f ** 2 * 77 - o * 32, n),
          P = O(d + f * 51 - o * ((f % 2) + 17), d);
        M(s, '#ffe995ae', $, P, 1.55, 1, -0.5);
      }
    let u = s.createRadialGradient(n * 0.5, d * 0.5, 0, n * 0.5, d * 0.5, Math.hypot(n, d) * 0.57);
    (u.addColorStop(0, '#0e171c00'),
      u.addColorStop(0.61, '#0e151f00'),
      u.addColorStop(1, t.hit > 0.03 ? '#a40a07b8' : '#091520b4'),
      (s.fillStyle = u),
      s.fillRect(0, 0, n, d),
      t.quest && v1(e, t, L),
      s.restore());
  }
  function y1(e, t) {
    if (t.hp <= 0) return;
    let a = t.now,
      i = e.c;
    if (t.rank.hawk && t.bird > 0.32) {
      let r = a * 2.6,
        n = e.point(t.hero.x + Math.cos(r) * 81, t.hero.y + Math.sin(r) * 73);
      F1(i, n.x, n.y - 120 * n.s, n.s, a, Math.sin(r) > 0 ? -1 : 1);
    }
    for (let r of Hi(t)) {
      let { x: n, y: d, s } = e.locate(r);
      (ne(i, n, d - 18 * s, 22 * s, '#ffb112cc'), qn(i, n, d - 18 * s, s * 14, !0));
    }
  }
  var qt = '#ffc760',
    ht = '#ffecb8',
    A2 = '#202734',
    $r = '#b93116';
  function ni(e, t, a, i, r, n, d = 1) {
    (e.beginPath(),
      e.ellipse(t, a, i, i * 0.62, 0, -N / 4, N * (d - 0.25)),
      (e.strokeStyle = r),
      (e.lineWidth = n),
      e.stroke());
  }
  function x1(e, t) {
    let a = t,
      i = a.hero,
      { x: r, y: n, s: d } = e.locate(i),
      s = a.now,
      o = e.c,
      l = a.kit.hero,
      c = ie[l].trim,
      h = (l === 2 ? 0.62 : 0.57) * d,
      L = Oa({
        distance: (i.travel / h) * d,
        speed: Math.min(226, Math.hypot(i.vx, i.vy) * 1.18),
        time: s,
        lift: 0,
        vy: 0,
        slope: 0,
        landing: 0,
        dodge: 0,
        attack: (a.swing / Math.min(0.37, a.spec.period)) * 0.405,
        side: 1,
        hurt: k(a.hit / 0.38),
        guard: 0,
      });
    (a.grace > 0 &&
      (M(o, '#ffeca73b', r, n - 39 * d, 35 * d, 51 * d),
      (o.strokeStyle = '#ffe6a8cb'),
      (o.lineWidth = 1.6 * d),
      o.stroke()),
      o.save(),
      o.translate(r, n),
      o.scale(h * i.face, h),
      o.rotate(k(i.vx * i.face * 14e-5, -0.11, 0.11)),
      a.hit > 0 && Math.floor(s * 17) % 2 && (o.globalAlpha = 0.61));
    let m = (D, B, R, X, E) => {
        let Z = E ? [R.x + 8, R.y + 2] : [];
        (b(o, H, E ? 16 : 13, [D.x, D.y, B.x, B.y, R.x, R.y, ...Z]),
          b(o, X ? ht : '#b89a74', E ? 10 : 7, [B.x, B.y, R.x, R.y]),
          b(o, X ? ht : '#937545', E ? 17 : 9, [D.x, D.y, B.x, B.y]),
          E
            ? (b(o, $r, 5, [R.x, R.y - 6, R.x, R.y]), b(o, '#a75b28', 7, [R.x - 2, R.y + 2, ...Z]))
            : (b(o, X ? c : '#633e38', 7, [D.x, D.y, D.x * 0.33 + B.x * 0.67, D.y * 0.33 + B.y * 0.67]),
              M(o, '#fcc277', R.x, R.y, 4.5, 5)));
      },
      u = 5 * Math.sin(7 * s) + 2 * Math.sin(12 * s),
      f = 18 + L.running * 28;
    (j(o, c, [
      L.chest.x,
      L.chest.y - 7,
      L.chest.x - f,
      L.chest.y + 8 + u,
      L.chest.x - f * 0.74,
      L.chest.y + 9 + u,
      L.chest.x - f - 14,
      L.chest.y + 17 + u,
      L.chest.x - 6,
      L.chest.y + 14,
    ]),
      m(L.legFar.root, L.legFar.bend, L.legFar.end, !1, !0),
      m(L.armFar.root, L.armFar.bend, L.armFar.end, !1, !1),
      m(L.legNear.root, L.legNear.bend, L.legNear.end, !0, !0),
      o.save(),
      o.translate(L.hips.x, L.hips.y),
      o.rotate(L.lean),
      I(o, 'M-14 -3L-15 -27Q-18 -46 1 -45L11 -42L15 -26L12 -5L22 14L9 17L-6 19L-23 16Z', ht, H, 3),
      I(o, 'M-13 -39L-4 -45L6 -28L10 -43L16 -32L12 -8L-11 -6Z', c, H, 2),
      b(o, qt, 2, [-9, -39, 3, -17, 8, -30]),
      b(o, H, 10, [-12, -10, 13, -10]),
      b(o, $r, 6, [-12, -10, 13, -10]),
      M(o, qt, 5, -10, 4, 4),
      b(o, c, 3, [-17, 11, 5, 12, 16, 9]),
      o.restore(),
      o.save(),
      o.translate(L.head.x, L.head.y),
      o.rotate(L.lean * 0.24),
      I(o, 'M-11 -7L6 -9L10 -4L9 -2L13 2L10 3L10 9L4 12L-8 6Z', '#ffbe6e', H, 2.4),
      I(o, 'M-9 -1L-3 1L5 12L-7 9L-10 4Z', '#b65b2d'),
      M(o, H, 5, -2, 1.7, 1.7),
      b(o, H, 2, [2, -5, 8, -4]),
      l === 2
        ? (I(o, 'M-12 -8L-12 -19Q-1 -24 10 -19L10 -7Z', $r, A2, 3),
          b(o, H, 4, [-11, -11, 9, -10]),
          I(o, 'M-8 1L-3 5L6 3L12 6L6 7L12 11L5 22L2 19L-3 21L-6 12L-11 9Z', '#e0c493', H, 2),
          I(o, 'M-9 4L1 8L6 5L9 13L3 11L4 17L-4 11Z', ht))
        : (I(o, 'M10 -9Q4 -23 -12 -16L-16 -8L-15 3L-21 13L-8 10L-1 -6Z', c, H, 2.5),
          b(o, qt, 2, [8, -9, 3, -13, -6, -10, -12, -2, -14, 7]),
          b(o, $r, 1.3, [6, 6, 9, 5]),
          l === 3 && I(o, 'M-4 -13Q-14 -32 -26 -27L-18 -20L-21 -20L-7 -10Z', ht, H, 2)),
      o.restore(),
      m(L.armNear.root, L.armNear.bend, L.armNear.end, !0, !1));
    let $ = L.armNear.end;
    (o.save(),
      o.translate($.x, $.y),
      o.rotate(L.armNear.blade),
      I(o, 'M5 -4L35 -4Q46 -5 58 -13Q45 2 27 4L5 4Z', L.attack ? qt : ht, H, 2),
      b(o, qt, 4, [6, -9, 6, 8]),
      o.restore(),
      o.restore());
    let P = n - d * (92 + 3 * Math.sin(s * 4));
    (b(o, H, 7 * d, [r - 9 * d, P - 5 * d, r, P + d, r + 9 * d, P - 5 * d]),
      b(o, qt, 4 * d, [r - 9 * d, P - 5 * d, r, P + d, r + 9 * d, P - 5 * d]));
  }
  var R2 = (e, t, a, i) => {
    let r = t.kind === 'spring',
      n = t.kind === 'bog',
      d = r ? '#47e5e9' : n ? '#c890f0' : '#ff9225';
    if (
      (e.save(),
      t.cool > 0 && (e.globalAlpha = 0.5),
      M(e, r ? '#12455277' : n ? '#43175647' : '#a32d1488', 0, 0, t.r, t.r * 0.62),
      ni(e, 0, 0, t.r, '#10263275', 6),
      ni(e, 0, 0, t.r, d, 2, 1 - t.cool / 22),
      i || ni(e, 0, 0, t.r * 0.88, d, 1.5, 0.72 + 0.19 * Math.cos(a * 2)),
      ne(e, 0, -14, 37, d + '84'),
      n)
    ) {
      for (let s = 0; s < 7; s++)
        b(e, '#633556', 3, [-51 + s * 14, -5 + (s % 3) * 13, -33 + s * 14, -11 + (s % 3) * 13]);
      I(e, 'M-12 -18L0 -7L12 -18M-12 -31L0 -20L12 -31', 'transparent', ht, 4);
    } else
      r
        ? (I(e, 'M0 -38C-40 7 30 5 0 -38Z', d, H, 3), M(e, ht, 5, -12, 2.5, 5))
        : (I(e, 'M-9 0L-16 -10L-10 -26L-6 -20L0 -40L6 -20L13 -24L15 -7L8 0Z', d, H, 3),
          I(e, 'M-6 0L0 -18L7 -7L6 0Z', ht));
    e.restore();
  };
  function K1(e, t, a) {
    let i = t,
      { w: r, h: n, c: d } = e;
    (i.climate === 'snow' && J(d, '#c7dcff4d', 0, 0, r, n),
      i.climate === 'rain' && J(d, '#243a6222', 0, 0, r, n),
      i.elite && J(d, '#4c00111a', 0, 0, r, n));
    for (let c of i.zones) {
      let h = e.locate(c);
      h.x < -190 ||
        h.x > r + 190 ||
        h.y < -190 ||
        h.y > n + 190 ||
        (d.save(), d.translate(h.x, h.y), d.scale(h.s, h.s), R2(d, c, i.now, a), d.restore());
    }
    let { x: s, y: o, s: l } = e.locate(i.hero);
    (i.haste && ni(d, s, o, 47 * l, qt, 4, i.haste / 7),
      i.slowed && ni(d, s, o, 43 * l, '#cb70ff', 4),
      i.blitz && ne(d, s, o, r * 0.64, '#a4dbff51'));
  }
  var U2 = ['#ff8e35', '#57ebea', '#d19df9'];
  function G1(e, t, a) {
    let i = a.blitz > 0;
    if (!i && t.type !== 'chief') return;
    let { x: r, y: n, s: d } = e.locate(t),
      s = e.c;
    if (
      r < -80 ||
      r > e.w + 80 ||
      n < -20 ||
      n > e.h + 204 ||
      (i && M(s, '#83dfff7c', r, n - 22 * d, 15 * d, 28 * d), t.type !== 'chief')
    )
      return;
    (s.save(), s.translate(r, n - 108 * d), s.scale(d, d));
    let o = Fr(a, t),
      l = [
        'M-18 0L-9 -11L-4 -1L0 -14L5 -1L9 -11L18 0L8 6H-8Z',
        'M0 -17L-13 -4L-9 2L-5 -3L-6 7H6L5 -3L9 2L13 -4Z',
        'M-16 -5L-10 -12L0 1L10 -12L16 -5L11 5L0 10L-11 5Z',
      ][o];
    (I(s, l, U2[o], H, 2.6), s.restore());
  }
  function w1(e, t, a) {
    if (a) return;
    let { w: i, h: r, c: n } = e,
      d = t.now;
    if (t.climate === 'mist') {
      for (let c = 0; c < 9; c++)
        ne(n, O(c * 374 + d * 24, i + 560) - 280, O(i * 138 + c * 227, r), 222, '#fff4cf56');
      return;
    }
    if (t.climate === 'clear') return;
    let s = t.climate === 'snow',
      o = t.climate === 'wind',
      l = o ? 19 : 70;
    n.save();
    for (let c = 0; c < l; c++) {
      let h = 1 + (c % 5) * 0.19,
        L = O(379 * c + 31 * c * c - d * (o ? 130 : 57) * h, i + 33) - 15,
        m = O(257 * c + d * h * (o ? 14 : s ? 46 : 332), r + 58) - 32;
      s
        ? M(n, '#fffaf1ce', L + Math.cos(d * 1.5 + c) * 8, m, 1.52 * h, 1.7 * h)
        : o
          ? M(n, c % 3 ? '#e9a237d0' : '#edda7cd1', L, m + Math.sin(d * 4 + c) * 9, 4 * h, 1.6, d * 4)
          : b(n, '#dbedff78', 0.85, [L, m, L - 2 * h, m + 10 * h]);
    }
    n.restore();
  }
  var _1 = () => ({
      ...Xr(),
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
    }),
    td = (e) => Number.isInteger(e) && !!be[e],
    di = (e, t) => !!ie[t] && (t === 1 || xt(e, t));
  function ad(e) {
    try {
      return (
        Nd(e) &&
        e.desktop === 1 &&
        td(e.weapon) &&
        td(e.reserve) &&
        di(e, e.second) &&
        e.second !== e.hero &&
        Array.isArray(e.history) &&
        e.history.length <= 16 &&
        e.mastery.length === 3 &&
        e.uses.length === 6 &&
        [...e.mastery, ...e.uses].every((t) => Number.isInteger(t) && t >= 0) &&
        e.stars.every((t) => [0, 1, 2, 3].includes(t)) &&
        typeof e.joined == 'boolean'
      );
    } catch {
      return !1;
    }
  }
  function Pr(e, t, a, i) {
    return t !== 'campaign'
      ? ['story', 'daily', 'endless'].includes(t) && !i
      : !!Q[a] && Number.isInteger(a) && $t(e) >= a && (!i || !!e.stars[a]);
  }
  function W1(e, t, a, i, r, n) {
    let d = r === 1,
      s = eo(d ? e : { ...e, hero: e.second }, t, a, i, n),
      o = t === 'daily' ? s.day % 3 : d ? e.weapon : e.reserve,
      l = { ...s, ...ho(o, r) };
    return (w && Po(l), l);
  }
  function id(e, t, a = 0, i = !1, r) {
    if (!ad(e) || !Pr(e, t, a, i)) throw Error('Chapter or roster unavailable');
    let n = {
      ...W1(e, t, a, i, 1, r),
      pc: 1,
      ally: null,
      rounds: [],
      powder: [],
      assigned: 0,
      shots: 0,
    };
    if (e.joined && t !== 'daily') {
      let d = (n.ally = W1(e, t, a, i, 2, r));
      ((d.hero.x += 44),
        (d.hero.y += 23),
        je(d.hero, ae(n)),
        (d.dashId = 1e7),
        (d.enemies = []),
        (d.quest = null),
        (d.zones = []),
        (d.boss = {}));
    }
    if (n.quest && n.quest.id >= 18)
      for (let [d, s] of n.zones.entries()) {
        let o = Q[a].roads,
          l = o[d % o.length],
          c = l[Math.min(l.length - 1, Math.floor(l.length * (0.24 + d * 0.19)))],
          h = { x: c.x + (d - 1) * 37, y: c.y + (d === 2 ? 112 : -38), r: 29 };
        (je(h, ae(n)), (s.x = h.x), (s.y = h.y));
      }
    return (Wr(n), n);
  }
  function rd(e) {
    try {
      if (
        !e ||
        e.pc !== 1 ||
        e.end ||
        e.claimed ||
        (!e.hp && !e.ally?.hp) ||
        !to(e.hp > 0 ? e : { ...e, hp: 1 }) ||
        (e.mode === 'daily' && (e.day !== Di() || e.ally)) ||
        !Number.isFinite(e.now) ||
        !Array.isArray(e.rounds) ||
        e.rounds.length > 96 ||
        !Array.isArray(e.powder) ||
        e.powder.length > 6 ||
        e.enemies.length > 355 ||
        e.rounds.some(
          (t) => !Array.isArray(t.skip) || !Number.isFinite(t.vx) || (t.caster === 2 && !e.ally),
        )
      )
        return !1;
      for (let t of [e, e.ally])
        if (
          t &&
          (!td(t.weapon) ||
            (w && !bo(t.duel)) ||
            ![0, 1, 2].includes(t.path) ||
            !t.kit ||
            !t.spec ||
            !ie[t.kit.hero] ||
            ![t.hp, t.hero.x, t.hero.y, t.power, t.reload, t.aid].every(Number.isFinite) ||
            t.hp < 0 ||
            !Array.isArray(t.flames) ||
            !Array.isArray(t.learned))
        )
          return !1;
      return !e.ally || (e.ally.number === 2 && e.ally.kit.hero !== e.kit.hero);
    } catch {
      return !1;
    }
  }
  var _t = (e) => !!(e.draft.length || kt(e));
  function O1(e, t) {
    if (!e.draft.includes(t) || e.end) return !1;
    let a = !e.hp,
      i = e.ally;
    if (!ro(e, t)) return !1;
    if ((a && (e.hp = 0), i)) {
      let r = i.hp;
      ((i.rank[t] = Math.min(Ae[t][3], (i.rank[t] ?? 0) + 1)),
        (i.learned = ca(i)),
        (i.level = e.level),
        ha(i),
        (i.hp = r
          ? t === 'bread'
            ? i.spec.health
            : Math.min(i.spec.health, r + (t === 'heart' ? 45 : w ? 0 : 5))
          : 0),
        i.kit.gear.includes(3) && (i.power = Math.min(100, i.power + 24)),
        (i.grace = Math.max(0.85, i.grace)));
    }
    return !0;
  }
  var e0 = (e) => io(e);
  function t0(e, t) {
    let a = [];
    if (!ao(e, t)) return a;
    let i = t.end === 'won',
      r = t.quest?.id;
    t.ally &&
      ((e.rescues += t.ally.revives + t.revives), i && (e.coWins++, r !== void 0 && a.push('ALLIES')));
    for (let n of [t, t.ally])
      n &&
        (n.learned.some(Boolean) && a.push('COMBO'),
        n.path && (a.push('STEEL'), e.uses[n.weapon * 2 + n.path - 1]++),
        (e.mastery[n.weapon] += n === t ? t.kills - (t.ally?.kills ?? 0) : n.kills));
    return (
      e.history.unshift(i ? 1 : 0),
      (e.history = e.history.slice(0, 16)),
      i && t.quest
        ? (a.push('LETTER'),
          t.quest.seal && a.push('SECRET'),
          t.elite && a.push('HEROIC'),
          r === 5 && a.push('BORDER'),
          r === 17 && a.push('LAST'),
          r === 23 && a.push('RETURN'))
        : i && t.mode === 'story' && a.push('DAWN'),
      [...new Set(a)]
    );
  }
  var a0 = (e, t) => Math.sqrt(A(e.hero, t.hero)),
    Aa = 1.85,
    nd = 91,
    ed = 476;
  function N1(e, t, a) {
    e.hp ||
      !t.hp ||
      (a0(e, t) < nd && !t.dash && t.hit < 0.18
        ? ((e.aid += a),
          e.aid >= Aa &&
            ((e.hp = Math.ceil(e.spec.health * 0.43)),
            (e.aid = 0),
            (e.grace = 2.75),
            (t.grace = Math.max(1, t.grace)),
            t.revives++,
            y(t, 'flare', e.hero, 0.77, 0, 130),
            t.events.push('heart')))
        : (e.aid = Math.max(0, e.aid - a * 0.55)));
  }
  function B2(e, t) {
    ((t.now = e.now),
      (t.quest = e.quest),
      (t.enemies = e.enemies),
      (t.drops = e.drops),
      (t.fx = e.fx),
      (t.events = e.events),
      (t.zones = e.zones),
      (t.step = e.step),
      (t.level = e.level));
  }
  function J2(e) {
    ((e.quest = null), (e.enemies = []), (e.drops = []), (e.fx = []), (e.events = []), (e.zones = []));
  }
  function Q2(e, t) {
    let a = a0(e, t);
    if (a < ed * 0.84) return;
    let i = (e.hero.x - t.hero.x) / a,
      r = (e.hero.y - t.hero.y) / a;
    for (let [n, d, s] of [
      [e, t, 1],
      [t, e, -1],
    ]) {
      if (!n.hp) continue;
      let o = Math.max(0, (n.hero.vx * i + n.hero.vy * r) * s),
        l = Math.min(1, (a - ed * 0.84) / 56) * o;
      ((n.hero.vx -= i * l * s), (n.hero.vy -= r * l * s));
      let c = Math.max(0, a - ed) * (d.hp ? 0.5 : 1);
      ((n.hero.x -= i * c * s), (n.hero.y -= r * c * s), je(n.hero, ae(e)));
    }
  }
  function z1(e, t, a, i) {
    if (!t.hp) {
      ((t.hero.vx = t.hero.vy = 0), (t.dash = t.swing = t.hit = t.recoil = 0));
      return;
    }
    let r = t.dashId,
      n = t.shoutDelay;
    ((t.grace = Math.max(0, t.grace - i)),
      (t.hit = Math.max(0, t.hit - i)),
      t !== e && (t.chain -= i),
      (t.blitz = Math.max(0, t.blitz - i)),
      t.rank.heal && (t.heart -= i) <= 0 && ((t.heart = 5), bt(t, t.rank.heal * 2)),
      so(t, i, t === e || !e.hp));
    let d = t.spec;
    if (
      ((t.spec = {
        ...d,
        speed: d.speed * (t.slowed ? 0.69 : 1),
        period: d.period * (t.haste ? 0.66 : 1) * (t.weapon === 0 ? 0.91 : 1),
        power: d.power * (t.kit.gear.includes(0) && t.hp >= d.health ? 1.12 : 1),
      }),
      w)
    ) {
      (Ao(e, t, a, i), (t.spec = d));
      return;
    }
    if (
      (gi(t, i),
      a.look !== void 0 && !a.x && !a.y && (t.aim = a.look),
      Ri(t, a, i),
      t.dashId !== r && (t.path === 2 && t.weapon === 0 && (t.reload = 0), t.kit.gear.includes(2)))
    )
      for (let s of e.drops) s.kind === 'star' && (s.drawn = !0);
    (t.shoutDelay > n && Qi(t),
      a.look !== void 0 && !t.dash && (t.hero.face = Math.cos(a.look) < 0 ? -1 : 1),
      Vd(t, i, t.weapon === 0 ? a.look : void 0),
      Ei(e, t, a, i),
      Ui(t, i),
      (t.spec = d));
  }
  function q1(e) {
    e.hp ||
      e.crown ||
      !e.kit.gear.includes(11) ||
      ((e.hp = Math.ceil(e.spec.health / 2)),
      (e.crown = !0),
      (e.grace = 3),
      e.events.push('seal'),
      y(e, 'flare', e.hero, 0.68, 0, 188));
  }
  var Ot = 1 / 90;
  function i0(e, t, a, i = Ot) {
    if (e.end || _t(e) || !(i > 0) || i > 0.05) return;
    ((e.now += i), (e.chain -= i));
    let r = e.ally,
      n = r?.kills ?? 0,
      d = r?.chiefs ?? 0,
      s = e.kills;
    for (let l of e.fx) l.ttl -= i;
    if ((e.fx.length && (e.fx = e.fx.filter((l) => l.ttl > 0)), e.quest))
      if (t.x || t.y || t.dash) e.quest.path = [];
      else {
        let l = Sr(e);
        l && (!w || !t.action) && (t = { ...t, ...l });
      }
    else {
      let l = e.hp;
      (Yd(e, i, w), l || (e.hp = 0));
    }
    if ((r && B2(e, r), e.hp)) Gr(e);
    else if (r) {
      let l = e.hero;
      ((e.hero = r.hero), Gr(e), (e.hero = l));
    }
    if (
      (z1(e, e, t, i),
      r && (z1(e, r, a, i), Q2(e, r), N1(e, r, i), N1(r, e, i)),
      e.quest?.team.length && Er(e.hp ? e : r, i, (l, c, h) => se(e, l, 31, Math.atan2(h, c), 110)),
      po(e, i),
      fo(e, i, w ? To : void 0),
      yd(e, i, r ?? void 0),
      Zd(e, i, r ?? void 0, w ? ko : void 0),
      r &&
        ((e.kills += r.kills - n),
        (e.chiefs += r.chiefs - d),
        (e.longest = Math.max(r.longest, e.longest)),
        (r.power = Math.min(100, r.power + Math.max(0, e.kills - s - (r.kills - n)) * 1.35)),
        (e.power = Math.min(100, e.power + (r.kills - n) * 1.35))),
      Cd(e, i, r ?? void 0, w ? Zi(e) : void 0),
      (e.enemies = e.enemies.filter((l) => l.hp > 0)),
      q1(e),
      r && q1(r),
      (!e.hp && !r?.hp) || (e.quest && e.quest.protect <= 0))
    )
      e.end = 'lost';
    else if (e.quest) {
      let l = e.hp,
        c = e.quest.done,
        h = e.quest.seal,
        L = e.quest.wave;
      (Ir(e, i, r ?? void 0, w),
        l || (e.hp = 0),
        r &&
          r.hp &&
          (!h && e.quest.seal && ((r.hp = Math.min(r.spec.health, r.hp + 28)), (r.power = 100)),
          (e.quest.done > c || e.quest.wave > L) &&
            ((r.hp = Math.min(r.spec.health, r.hp + (w ? 4 : 9))),
            (r.power = Math.min(100, r.power + (w ? 8 : 17))))));
    } else e.mode !== 'endless' && e.now >= Xt && e.chiefs >= 2 && (e.end = 'won');
    if ((r && J2(r), e.end)) {
      e.draft = [];
      return;
    }
    (xr(e), Wr(e));
    let o = Math.floor(e.kills / 10) - Math.floor(s / 10);
    if (o > 0) for (let l of [e, r]) l?.hp && l.kit.gear.includes(1) && bt(l, 6 * o);
    e.draft.length && Kr(e);
  }
  var dd = '#ffd368',
    n0 = '#87eeff',
    d0 = (e) => (e.number === 1 ? dd : n0);
  function oi(e, t, a, i, r, n, d = 1) {
    (e.beginPath(),
      e.ellipse(t, a, i, i * 0.62, 0, -Math.PI / 2, -Math.PI / 2 + N * d),
      (e.strokeStyle = r),
      (e.lineWidth = n),
      e.stroke());
  }
  var br = class extends pr {
    zoom = 1;
    follow(t, a, i) {
      let r = t,
        n = r.hero,
        d = r.ally?.hero,
        s = a > 0 ? 1 - Math.exp(-a * 9) : 1,
        o = this.w,
        l = this.h,
        c = k(Math.min(o / 874, l / 546) * this.zoom, l / 751, Math.max(o / 871, l / 463)),
        h = d ? Math.min(c, o / (Math.abs(d.x - n.x) + 480), l / (Math.abs(d.y - n.y) * 1.12 + 432)) : c;
      ((this.scale += (Math.max(o / 1750, l / 1015, h) - this.scale) * Math.min(1, s * 1.35)),
        (this.focus = l * (d ? 0.529 : 0.556)),
        (this.depth = l * 1.42));
      let L = o / this.scale,
        m = l / this.scale,
        u = Math.min(915, Math.max(590, 1595 - L * 0.764)),
        f = (d ? (n.x + d.x) / 2 : n.x) + k((d ? (n.vx + d.vx) / 2 : n.vx) * 0.14, -44, 44),
        $ = (d ? (n.y + d.y) / 2 : n.y) + k((d ? (n.vy + d.vy) / 2 : n.vy) * 0.13, -36, 36);
      ((this.x += (k(f, -u, u) - this.x) * s),
        (this.y += (k($, -640 + m * 0.29, 640 - m * 0.245) - this.y) * s));
      let P = i ? 0 : Math.max(0, r.hit - 0.15, (r.ally?.hit ?? 0) - 0.15) * 21;
      ((this.shakeX = P * Math.sin(r.now * 88)), (this.shakeY = P * Math.cos(r.now * 74)));
    }
  };
  function g2(e, t, a) {
    if ((G1(e, t, a), !t.role || t.hp <= 0)) return;
    let i = e.locate(t),
      r = e.c,
      n = i.s;
    if (i.x < -110 || i.y < -44 || i.x > e.w + 110 || i.y > e.h + 151) return;
    let d = va[t.role].color;
    (r.save(), r.translate(i.x, i.y), r.scale(n * t.face, n));
    let s = -Pt[t.type].h * 0.47;
    r.translate(0, s);
    let o = Math.sin(a.now * 12);
    switch (t.role) {
      case 'shield': {
        let l = t.brace ?? 0;
        (r.translate(Math.cos(l) * 12 * t.face, Math.sin(l) * 8 + 3),
          M(r, H, 0, 0, 14.4, 17.3),
          M(r, '#e5bd71', 0, 0, 12.5, 15.1),
          M(r, '#314e5d', 0, 0, 10.8, 13.2),
          I(r, 'M-7 0L-2 -3L0 -10L2 -3L7 0L2 3L0 10L-2 3Z', d, H, 1),
          M(r, '#ffd480', 0, 0, 3.4, 3.8));
        break;
      }
      case 'doctor':
        (b(r, '#f3d794', 3, [-5, -14, 8, 11]),
          I(r, 'M-3 1L15 -1L17 13L-2 15Z', '#267157', H, 2.1),
          b(r, '#fff6d6', 2.7, [7, 3, 7, 11]),
          b(r, '#fff6d6', 2.7, [3, 7, 11, 7]));
        break;
      case 'sapper':
        (b(r, '#d6a578', 2, [5, -11, -9, 9]),
          M(r, H, -10, 4, 9, 10),
          M(r, '#627180', -14, 0, 2.4, 3.5),
          b(r, '#ffab67', 2, [-12, -6, -10, -12, -6, -14]),
          M(r, '#ffe486', -6, -14, 2 + o, 2 + o));
        break;
      case 'flanker':
        (I(r, 'M-6 -20L-20 -24L-22 -16L-36 -22L-23 -8L0 -15Z', '#ce9df0', H, 1.4),
          b(r, H, 3, [-3, 9, 29, -28]),
          I(r, 'M26 -26L38 -39L31 -20Z', '#ffdda6', H, 1.3));
        break;
      case 'drummer':
        (r.translate(11, 5),
          J(r, H, -11, -8, 24, 19),
          J(r, '#b83d25', -9, -5, 20, 14),
          b(r, '#ffe7a6', 2, [-8, -6, -4, 7, 1, -6, 5, 7, 10, -5]),
          M(r, '#fff3bf', 1, -7, 12, 4),
          b(r, H, 2.4, [-19, -14, -2, -10 + o * 4]),
          b(r, '#e1b679', 1.3, [-19, -15, -2, -11 + o * 4]));
        break;
      case 'marksman':
        (t.prepare && r.rotate(Math.sin(t.direction) * 0.31),
          b(r, H, 6, [-7, 2, 27, t.prepare ? 0 : -22]),
          b(r, '#e9c088', 2.8, [-7, 2, 26, t.prepare ? 0 : -22]),
          b(r, H, 7, [-9, 4, 6, t.prepare ? 1 : -8]),
          b(r, '#975238', 4, [-9, 4, 6, t.prepare ? 1 : -8]));
        break;
    }
    (r.restore(),
      r.save(),
      r.translate(i.x, i.y - (Pt[t.type].h + 10) * n),
      r.scale(n, n),
      I(r, 'M-5 -2L0 -8L5 -2L0 3Z', d, H, 1.9),
      r.restore());
  }
  function I2(e, t) {
    let { c: a } = e;
    for (let i of t.enemies) {
      if (!i.prepare) continue;
      let r = e.locate(i),
        n = i.direction,
        d = e.point(i.x + Math.cos(n) * 488, i.y + Math.sin(n) * 488),
        s = [r.x, r.y, d.x, d.y];
      (b(a, '#6b1616aa', 12 * r.s, s),
        b(a, '#f25932b8', 5 * r.s, s),
        a.setLineDash([7, 3]),
        b(a, '#ffefc5', 1.4 * r.s, s),
        a.setLineDash([]),
        ne(a, r.x, r.y - 23 * r.s, 32 * r.s, '#ffae60c2'));
    }
    for (let i of t.powder) {
      let r = e.locate(i),
        n = k((1.96 - i.left) * 1.43);
      (M(a, '#9b1a0a82', r.x, r.y, r.s * 79, r.s * 47),
        oi(a, r.x, r.y, 79 * r.s, '#ffbb58', 3 * r.s),
        oi(a, r.x, r.y, 73 * r.s, '#ffefe1', 4 * r.s, 1 - i.left / 1.96));
      let d = e.point(i.from.x + (i.x - i.from.x) * n, i.from.y + (i.y - i.from.y) * n),
        s = d.y - (Math.sin(Math.PI * n) * 104 + (1 - n) * 34 + 7) * d.s;
      (M(a, H, d.x, s, 8 * d.s, 8 * d.s),
        b(a, dd, 1.7 * d.s, [
          d.x,
          s - 7 * d.s,
          d.x + 2 * d.s,
          s - 12 * d.s,
          d.x + 7 * d.s,
          s - 14 * d.s,
        ]),
        ne(a, d.x + 7 * d.s, s - 14 * d.s, 16 * d.s, '#ff8821f3'));
    }
  }
  function E2(e, t) {
    let { c: a } = e;
    for (let i of t.rounds) {
      let r = e.locate(i),
        n = e.point(i.x - i.vx * 0.04, i.y - i.vy * 0.04),
        d = [r.x, r.y - 12 * r.s, n.x, n.y - 12 * n.s];
      (b(a, i.caster ? '#83611d88' : '#a32017cc', 6 * r.s, d),
        b(a, i.caster === 2 ? n0 : i.caster ? dd : '#ff6538', 3.4 * r.s, d),
        M(a, '#fff6cb', d[0], d[1], 3.4 * r.s, 3.4 * r.s));
    }
  }
  function S2(e, t, a) {
    let { x: i, y: r, s: n } = e.locate(t.hero),
      d = e.c,
      s = d0(t);
    if (!t.hp) {
      (M(d, '#65140bae', i, r, 39 * n, 22 * n),
        oi(d, i, r, nd * n, '#ffada391', 2 * n),
        oi(d, i, r, 39 * n, s, 5 * n, t.aid / Aa),
        d.save(),
        d.translate(i, r - 15 * n),
        d.scale(n, n),
        d.rotate(-1.3),
        I(d, 'M-15 10L-4 -24L-1 -34L10 -33L13 6Z', '#cc6643', H, 3),
        b(d, '#ffeeae', 6, [-7, -18, 6, -18]),
        b(d, '#ffeeae', 6, [0, -25, 0, -11]),
        d.restore(),
        J(d, '#fff7e2', i - 11 * n, r - 57 * n, 22 * n, 6 * n),
        J(d, '#fff7e2', i - 3 * n, r - 65 * n, 6 * n, 22 * n));
      return;
    }
    if (
      (t.number === 2 && (M(d, '#104f647d', i, r, 42 * n, 22 * n), oi(d, i, r, 40 * n, s, 3 * n)),
      t.kit.hero === 0 ? _n(e, t) : x1(e, t),
      t.weapon > 0)
    ) {
      let o = k(t.recoil / 0.22),
        l = o ? t.lastAim : t.hero.face > 0 ? -0.72 : -2.4,
        c = Math.cos(l),
        h = Math.sin(l);
      (d.save(),
        d.translate(i - 3 * o * c * n, r - 36 * n),
        d.scale(n, n),
        d.rotate(Math.atan2(h * 0.63, c)),
        c < 0 && d.scale(1, -1));
      let L = t.weapon === 2 ? 45 : 26;
      (b(d, H, 6, [-2, 1, L, 0]),
        b(d, '#ead1a2', 3, [0, 0, L - 1, 0]),
        b(d, H, 8, [-7, 6, 6, 0, 16, 0]),
        b(d, '#80462b', 5, [-7, 6, 6, 0, 16, 0]),
        M(d, s, 7, 0, 2.8, 2.8),
        o > 0.7 &&
          (ne(d, L + 4, 0, 29 * o, '#ffe687e5'),
          I(d, 'M28 0L34 -11L39 -3L57 -1L39 4L36 11Z', '#ffefa5')),
        d.restore());
    }
    a &&
      (d.save(),
      d.translate(i, r - (104 + Math.sin(t.now * 4) * 3) * n),
      d.scale(n, n),
      M(d, H, 0, 0, 11, 11),
      M(d, s, 0, 0, 9, 9),
      (d.fillStyle = H),
      (d.textAlign = 'center'),
      (d.font = '900 12px sans-serif'),
      d.fillText(String(t.number), 0, 4.3),
      d.restore());
  }
  function r0(e, t, a) {
    if (!t.hp || a.look === void 0) return;
    let i = e.c,
      r = Math.cos(a.look),
      n = Math.sin(a.look),
      d = e.point(t.hero.x + r * 112, t.hero.y + n * 112),
      s = e.locate(t.hero);
    (i.save(),
      i.translate(d.x, d.y),
      i.scale(d.s, d.s),
      i.rotate(Math.atan2(d.y - s.y, d.x - s.x)),
      I(i, 'M-10 -9L7 -1L-10 9L-4 0Z', d0(t), H, 2),
      i.restore());
  }
  function od(e, t, a, i, r) {
    let n = t.ally;
    (On(e, t, a, i, {
      partner: n ?? void 0,
      ground: (d, s, o) => {
        if ((K1(d, s, o), I2(d, t), n)) {
          let l = e.locate(t.hero),
            c = e.locate(n.hero);
          A(t.hero, n.hero) > 422 ** 2 &&
            (d.c.setLineDash([6, 7]), b(d.c, '#fff0b05a', 2, [l.x, l.y, c.x, c.y]), d.c.setLineDash([]));
        }
      },
      hero: (d, s) => S2(d, s, !!n),
      opponent: (d, s) => g2(d, s, t),
    }),
      E2(e, t),
      w1(e, t, i),
      r0(e, t, r[0]),
      n && r0(e, n, r[1]));
  }
  var ea = () => ({ x: 0, y: 0 }),
    si = (e, t) => !!(e.buttons[t]?.pressed || e.buttons[t]?.value > 0.55),
    sd = (e = 0, t = 0) => {
      let a = Math.hypot(e, t);
      if (a < 0.2) return ea();
      let i = Math.min(1, (a - 0.2) / 0.72) / a;
      return { x: e * i, y: t * i };
    };
  function li() {
    let e = document.querySelector('dialog[open],#j-curtain:not([hidden])'),
      a = [
        ...(
          document.querySelector('dialog[open]') ??
          e ??
          document.getElementById('app')
        ).querySelectorAll('button:not(:disabled), input[type=range],summary'),
      ].filter((n) => n.offsetWidth && n.offsetHeight),
      i = a.find((n) => n === document.activeElement),
      r =
        a.find((n) => n.hasAttribute('data-first')) ??
        a.find((n) => n.matches('.primary,.p-primary')) ??
        a[0];
    return { nodes: a, here: i, first: r };
  }
  function Jt() {
    li().first?.focus({ preventScroll: !0 });
  }
  function o0(e, t) {
    let { nodes: a, here: i, first: r } = li();
    if (!i) {
      r?.focus();
      return;
    }
    if (e && i instanceof HTMLInputElement) {
      e > 0 ? i.stepUp() : i.stepDown();
      for (let c of ['input', 'change']) i.dispatchEvent(new Event(c, { bubbles: !0 }));
      return;
    }
    let n = i.getBoundingClientRect(),
      d = n.x + n.width / 2,
      s = n.y + n.height / 2,
      o,
      l = 1 / 0;
    for (let c of a) {
      if (c === i) continue;
      let h = c.getBoundingClientRect(),
        L = h.x + h.width / 2 - d,
        m = h.y + h.height / 2 - s,
        u = L * e + m * t,
        f = Math.abs(L * t - m * e);
      if (u < 3) continue;
      let $ = u + f * 2.7 + Math.max(0, f - u) * 2;
      $ < l && ((o = c), (l = $));
    }
    if (!o) {
      let c = a.indexOf(i),
        h = a.length;
      o = a[(c + e + t + h) % h];
    }
    (o?.focus({ preventScroll: !0 }), o?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  }
  function V2(e) {
    let { nodes: t, here: a } = li();
    if (!t.length) return;
    let i = a ? t.indexOf(a) : -1;
    t[(i + e + t.length) % t.length]?.focus();
  }
  var Dr = class {
    hooks;
    keys = new Set();
    pads = [];
    last = new Map();
    tap = [ea(), ea()];
    previous = { dx: 0, dy: 0, repeat: 0 };
    manual = !1;
    cursor = { x: 0, y: 0 };
    constructor(t, a) {
      ((this.hooks = t),
        document.addEventListener(
          'pointermove',
          () => {
            document.documentElement.classList.remove('j-pad');
          },
          { passive: !0 },
        ),
        (a.onpointerdown = (i) => {
          if (!t.active()) return;
          let r = t.party(),
            n = t.stage(),
            d = a.getBoundingClientRect(),
            s = i.clientX - d.left,
            o = i.clientY - d.top;
          if (i.button === 0) {
            if (((this.manual = !0), (this.cursor = { x: s, y: o }), w)) {
              let l = n.pick(s, o);
              ((this.tap[0].look = Math.atan2(l.y - r.hero.y, l.x - r.hero.x)),
                (this.tap[0].action = 'cut'));
            }
            a.setPointerCapture(i.pointerId);
          } else if (i.button === 2 && r.quest) {
            let l = n.pick(s, o),
              c = at(r).find((h) => !h.lit && A(h, l) < 67 ** 2);
            (c && (r.quest.selected = c.index), oa(r, c ?? l));
          }
        }),
        (a.onpointermove = (i) => {
          let r = a.getBoundingClientRect();
          this.cursor = { x: i.clientX - r.left, y: i.clientY - r.top };
        }),
        (a.onpointercancel =
          a.onlostpointercapture =
          a.onpointerup =
            () => {
              this.manual = !1;
            }),
        (a.oncontextmenu = (i) => i.preventDefault()),
        (a.onwheel = (i) => {
          t.active() && (i.preventDefault(), t.dispatch(i.deltaY < 0 ? 'closer' : 'farther'));
        }),
        window.addEventListener('blur', () => this.clear()),
        window.addEventListener('keyup', (i) => {
          this.keys.delete(Ya(i.code));
        }),
        window.addEventListener('keydown', (i) => {
          if (
            i.defaultPrevented ||
            (i.ctrlKey && i.code !== 'ControlRight') ||
            i.metaKey ||
            i.altKey ||
            Se() ||
            i.code === 'F1'
          )
            return;
          let r = t.active() ? Ya(i.code) : i.code;
          if (r === 'Escape') {
            (i.preventDefault(), i.repeat || t.back());
            return;
          }
          if (t.active()) {
            let n = !!t.party()?.ally;
            if (
              [
                'KeyA',
                'KeyD',
                'KeyW',
                'KeyS',
                'ArrowLeft',
                'ArrowRight',
                'ArrowDown',
                'ArrowUp',
              ].includes(r)
            ) {
              (this.keys.add(r), i.preventDefault());
              return;
            }
            if (i.repeat) {
              i.preventDefault();
              return;
            }
            if (w) {
              let s = ['Comma', 'Period', 'Slash', 'Numpad1', 'Numpad2', 'Numpad3'].includes(r),
                o = ['KeyJ', 'Comma', 'Numpad1'].includes(r)
                  ? 'cut'
                  : ['KeyK', 'KeyF', 'Period', 'Numpad2'].includes(r)
                    ? 'guard'
                    : ['KeyL', 'KeyQ', 'Slash', 'Numpad3'].includes(r)
                      ? 'weapon'
                      : null;
              if (o) {
                ((this.tap[n && s ? 1 : 0].action = o), i.preventDefault());
                return;
              }
            }
            let d =
              n && (r === 'ShiftRight' || r === 'Enter' || r === 'NumpadEnter' || r === 'ControlRight')
                ? 1
                : 0;
            if (['Space', 'ShiftLeft', 'ShiftRight'].includes(r)) this.tap[d].dash = !0;
            else if (['KeyE', 'KeyQ', 'Enter', 'NumpadEnter', 'ControlRight'].includes(r))
              this.tap[d].call = !0;
            else {
              let s = {
                KeyM: 'orders',
                Tab: 'orders',
                KeyH: 'hide',
                KeyP: 'pause',
                Minus: 'farther',
                Equal: 'closer',
                Digit0: 'resetZoom',
              }[r];
              if (s) t.dispatch(s);
              else return;
            }
            i.preventDefault();
            return;
          }
          if (Ya(r) === 'KeyP' && document.querySelector('[data-pc="giftPause"]')) {
            (i.preventDefault(), i.repeat || t.pause());
            return;
          }
          if (Ya(r) === 'KeyR') {
            let n = document.querySelector('#j-curtain:not([hidden]) [data-pc="shuffle"]');
            if (n) {
              (i.preventDefault(), i.repeat || n.click());
              return;
            }
          }
          if (r !== 'Tab') {
            if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(r)) {
              (o0(
                r === 'ArrowRight' ? 1 : r === 'ArrowLeft' ? -1 : 0,
                r === 'ArrowDown' ? 1 : r === 'ArrowUp' ? -1 : 0,
              ),
                i.preventDefault());
              return;
            }
            if (r === 'Enter' && !i.target.closest('button')) {
              (i.preventDefault(), i.repeat || li().first?.click());
              return;
            }
            !i.repeat &&
              /^Digit[123]$/.test(r) &&
              document
                .querySelector(
                  '#j-curtain:not([hidden]) button[data-pc="card:' + (Number(r.at(-1)) - 1) + '"]',
                )
                ?.click();
          }
        }));
    }
    clear() {
      (this.keys.clear(), (this.manual = !1), (this.tap = [ea(), ea()]));
    }
    poll(t) {
      let a = this.hooks.active(),
        i = !!this.hooks.party()?.ally,
        r = (navigator.getGamepads?.() ?? []).filter((n) => !!n && n.connected);
      r.length < this.pads.length &&
        a &&
        (this.hooks.pause(), Ie(p('Kontroler je isključen.', 'Controller disconnected.')));
      for (let n of this.pads) r.some((d) => d.index === n.index) || this.last.delete(n.index);
      this.pads = r;
      for (let [n, d] of r.slice(0, 2).entries()) {
        let s = d.buttons.map(($, P) => si(d, P)),
          o = this.last.get(d.index) ?? [],
          l = ($) => s[$] && !o[$];
        if ((this.last.set(d.index, s), document.hidden)) continue;
        let c = sd(d.axes[0], d.axes[1]);
        if (
          ((s.some(($, P) => $ && !o[P]) || Math.abs(c.x) + Math.abs(c.y) > 0.4) &&
            document.documentElement.classList.add('j-pad'),
          a && this.hooks.active())
        ) {
          if (l(9)) {
            this.hooks.pause();
            continue;
          }
          if (l(3) || l(8)) {
            this.hooks.dispatch('orders');
            continue;
          }
          let $ = i ? (r.length === 1 ? 1 : n) : 0;
          if (w) {
            (l(0) && (this.tap[$].dash = !0),
              (l(2) || l(4)) && (this.tap[$].call = !0),
              l(7) && (this.tap[$].action = 'cut'),
              l(5) && (this.tap[$].action = 'weapon'),
              (l(6) || l(1)) && (this.tap[$].action = 'guard'));
            continue;
          }
          ((l(0) || l(5) || l(7)) && (this.tap[$].dash = !0),
            (l(2) || l(4) || l(6)) && (this.tap[$].call = !0));
          continue;
        }
        if (l(1) || l(9)) {
          Se() ? Ke() : this.hooks.back();
          continue;
        }
        if (l(0)) {
          let { first: $, here: P } = li();
          (P ?? $)?.click();
          continue;
        }
        if (l(4) || l(5)) {
          V2(l(5) ? 1 : -1);
          continue;
        }
        l(2) && !Se() && document.querySelector('#j-curtain:not([hidden]) [data-pc=shuffle]')?.click();
        let h = +si(d, 15) - Number(si(d, 14)) || c.x,
          L = +si(d, 13) - Number(si(d, 12)) || c.y,
          m = Math.abs(h) > 0.45 && Math.abs(h) > Math.abs(L) ? Math.sign(h) : 0,
          u = !m && Math.abs(L) > 0.45 ? Math.sign(L) : 0;
        if (!m && !u) {
          (r.length === 1 || !this.previous.repeat || t >= this.previous.repeat) &&
            (this.previous = { dx: 0, dy: 0, repeat: 0 });
          continue;
        }
        let f = m !== this.previous.dx || u !== this.previous.dy;
        (f || t >= this.previous.repeat) &&
          (o0(m, u), (this.previous = { dx: m, dy: u, repeat: t + (f ? 305 : 155) }));
      }
    }
    sample(t, a) {
      let i = (s) => Number(this.keys.has(s)),
        r = this.tap[0],
        n = this.tap[1];
      ((r.x = i('KeyD') - i('KeyA')), (r.y = i('KeyS') - i('KeyW')));
      let d = t.ally ? n : r;
      if (
        ((d.x += i('ArrowRight') - i('ArrowLeft')), (d.y += i('ArrowDown') - i('ArrowUp')), this.manual)
      ) {
        let s = a.pick(this.cursor.x, this.cursor.y);
        r.look = Math.atan2(s.y - t.hero.y, s.x - t.hero.x);
      }
      for (let [s, o] of this.pads.slice(0, 2).entries()) {
        let l = t.ally && (s === 1 || this.pads.length === 1) ? n : r,
          c = sd(o.axes[0], o.axes[1]),
          h = sd(o.axes[2], o.axes[3]);
        ((c.x || c.y) && ((l.x = c.x), (l.y = c.y)), (h.x || h.y) && (l.look = Math.atan2(h.y, h.x)));
      }
      return ((this.tap = [ea(), ea()]), [r, n]);
    }
  };
  var Z2 = {
    hawk: 'M16 14L9 7 2 4 7 11 2 9 9 17 13 18 10 26 16 23 22 26 19 18 23 17 30 9 25 11 30 4 22 8 18 13 19 10 23 10 20 8 16 9Z',
    circle:
      'M15 1L18 10 26 13 18 16 15 24 12 16 4 13 12 10ZM24 18L26 22 30 24 26 26 24 30 22 26 18 24 22 22Z',
    thunder: 'M16 2H26L16 13 25 12 8 31 14 18 6 19Z',
    trail: 'M15 1Q18 12 8 15L6 11Q-4 26 13 30Q10 25 17 18Q21 23 19 30Q34 24 26 9L23 14Q22 6 15 1Z',
    force: 'attack',
    tempo: 'clock',
    reach: 'target',
    wind: 'dash',
    pull: 'star',
    heart: 'heart',
    heal: 'leaf',
    cheer: 'flag',
    bread: 'heart',
  };
  function Lt(e) {
    let t = Z2[e],
      a = t.startsWith('M')
        ? '<svg class="icon" aria-hidden="true" viewBox="0 0 32 32"><path d="' +
          t +
          '" fill="currentColor"/></svg>'
        : v(t);
    return '<span class="medal ' + e + '">' + a + '</span>';
  }
  var ld = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 327 590" aria-hidden="true" fill="#16242a" stroke-linejoin="round" stroke-linecap="round">
  <!-- Ink, warm midtone, thread and highlights are separate plates. -->
  <defs>
    <pattern id="flax" width="7" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(33)">
      <path d="M0 0H2L1 9H0Z" opacity=".37"/>
    </pattern>
    <pattern id="wool" width="19" height="22" patternUnits="userSpaceOnUse">
      <path fill="#dfa053" d="M0 11L9 1L19 11L9 21ZM4 11L9 16L15 11L9 6Z" style="fill-rule:evenodd"/>
      <path d="M5 11L9 7L14 11L9 15Z" fill="#842919"/>
    </pattern>
    <linearGradient id="sunlit"><stop stop-color="#ffefa9"/><stop offset=".37" stop-color="#f4a14b"/><stop offset="1" stop-color="#a04728"/></linearGradient>
  </defs>
  <!-- The crook. -->
  <path d="M12 123Q5 75 40 71Q63 69 68 100L57 563L41 567L53 101Q54 82 38 84Q18 87 24 121Z"/>
  <path d="M17 117Q11 80 39 76Q60 74 63 100L52 557L46 560L58 100Q57 77 37 80Q16 83 20 117Z" fill="#ad5b2d"/>
  <path d="M56 90L62 101L54 346L56 118L52 158Z" fill="#ffc670"/>
  <path d="M55 317L51 500M54 179L63 173M55 184L62 179M10 105L22 100M13 113L22 109" stroke="#793623" stroke-width="2"/>
  <!-- Shoes and stockings. -->
  <path d="M117 442L175 461L145 535L148 561Q142 574 61 564Q57 544 82 544L100 526Z"/>
  <path fill="#d39550" d="M110 513L141 518L139 536L84 547L106 531Z"/>
  <path fill="#fcdf96" d="M69 555Q116 547 119 536L134 539L92 556Z"/>
  <path fill="#a34120" d="M75 552L89 545L108 528L137 535L121 549L142 546L144 558L105 562L65 558Z"/>
  <path d="M87 546L102 555L109 539L118 552L124 539M69 557L107 561L141 555" fill="none" stroke="#eaad5a" stroke-width="3"/>
  <path d="M188 448L237 458L252 535L256 566Q216 584 158 579L155 568L192 549L199 533Z"/>
  <path fill="#f3ce88" d="M201 505L233 505L242 537L204 540Z"/>
  <path fill="#724432" d="M208 515L235 515L241 534L226 532L223 522L211 532Z"/>
  <path fill="#ad4721" d="M166 568L194 555L205 536L239 541L250 562L209 572L164 575Z"/>
  <path d="M180 564L212 539L219 553L230 540M166 574L209 570L249 561" stroke="#fbb65e" stroke-width="4" fill="none"/>
  <!-- Rear arm. -->
  <path d="M152 138L182 173L151 239L109 249L61 232L72 197L115 199Z" stroke="#18222b" stroke-width="6"/>
  <path fill="#fff2c5" d="M158 143L173 179L147 229L113 240L70 227L75 201L117 203Z"/>
  <path fill="#be7540" d="M76 221L123 231L110 218L132 222L116 206L131 212L155 183L143 230L111 240Z"/>
  <path fill="#bf3120" d="M71 198L90 202L85 234L68 230Z"/>
  <path fill="url(#wool)" d="M74 198L90 202L85 234L69 230Z"/>
  <path d="M75 204L65 193L46 188L34 196L31 211L38 228L64 229L73 225Z" fill="url(#sunlit)" stroke="#18232b" stroke-width="4"/>
  <path d="M39 199L56 202L55 217L39 214M35 206L55 209M59 206L65 212L62 222" stroke="#772d1c" stroke-width="2.6" fill="none"/>
  <path fill="#fff0ad" d="M35 200L44 191L57 194L46 195L42 202Z"/>
  <!-- Long wool skirt and an overlaid linen apron. -->
  <path d="M141 245L210 233L231 263L285 493L273 504L212 518L193 516L159 512L93 500L75 490L107 336Z"/>
  <path fill="#596461" d="M155 253L214 251L240 312L278 486L216 501L151 495L82 484L120 338Z"/>
  <path fill="#35434b" d="M187 268L220 293L264 477L238 470L217 360L226 464L197 485Z"/>
  <path d="M204 266L213 358L218 349L228 475L211 480L193 313ZM249 351L272 484L249 468L245 406L237 423Z"/>
  <path fill="#d19b59" d="M206 271L239 329L245 390L228 336L220 337ZM262 415L277 484L265 479L265 459Z"/>
  <path fill="#c4361b" d="M85 470L158 476L208 479L276 466L280 488L208 505L85 485Z"/>
  <path d="M85 472L206 484L275 470M83 482L210 499L279 483" fill="none" stroke="#f2b963" stroke-width="3.4"/>
  <path fill="url(#wool)" d="M90 470L205 482L277 467L278 488L207 505L85 485Z"/>
  <path d="M131 242L185 254L205 467L154 483L76 464L87 417L116 264Z" stroke="#16242a" stroke-width="6" fill="#df9753"/>
  <path fill="#ffefbe" d="M132 248L153 259L113 430L135 412L150 334L163 353L168 449L193 453L174 473L82 455Z"/>
  <path fill="#b46838" d="M167 269L176 283L193 453L179 454L166 389L170 433L160 394ZM138 267L91 452L91 434Z"/>
  <path fill="url(#flax)" d="M135 281L97 449L130 463L140 391L132 405ZM164 312L184 453L168 454L151 337Z"/>
  <path fill="#922e1d" d="M84 434L139 447L200 443L203 465L150 475L79 458Z"/>
  <path fill="url(#wool)" d="M86 435L147 449L201 442L202 465L153 475L79 458Z"/>
  <path d="M87 458L83 471M95 459L92 471M104 461L102 475M113 463L112 476M123 465L121 478M135 467L135 481M147 469L147 482M159 468L160 480M174 467L174 477M190 466L190 477" stroke="#e5bd75" stroke-width="3"/>
  <!-- Blouse, waistcoat and woven belt. -->
  <path d="M147 115L206 102L241 126L235 199L217 253L122 247L117 196Z"/>
  <path fill="#fff1ba" d="M149 115L185 110L188 149L157 227L130 236L124 189Z"/>
  <path fill="#bc6f36" d="M159 137L140 163L151 159L135 199L153 184L136 215L161 194L176 131Z"/>
  <path fill="#a71f18" d="M189 110L225 118L214 231L151 222L177 146Z"/>
  <path fill="#d9421c" d="M185 127L198 126L165 203L169 222L151 221Z"/>
  <path d="M185 115L150 224M193 123L166 207L170 223" fill="none" stroke="#ffc657" stroke-width="3.8"/>
  <g fill="#ffcb63" stroke="#69311d" stroke-width="2">
    <circle cx="176" cy="153" r="4"/><circle cx="169" cy="169" r="4"/><circle cx="164" cy="185" r="4"/><circle cx="159" cy="201" r="4"/>
  </g>
  <path fill="#ce3619" stroke="#17202a" stroke-width="6" d="M118 217L171 230L226 219L211 262L170 272L111 256Z"/>
  <path d="M118 225L167 237L216 229L210 255L172 265L114 250Z" fill="url(#wool)"/>
  <path stroke="#ffce72" stroke-width="3" fill="none" d="M119 222L173 234L220 225M113 252L172 267L211 257"/>
  <path fill="#e4421d" stroke="#74221b" stroke-width="3" d="M201 259L247 287L297 278L282 289L307 292L263 305L227 292L247 320L214 298Z"/>
  <path d="M198 134L213 111L240 124L262 208L244 276L197 262L201 197L184 157Z" fill="#ffe5ab" stroke="#19252c" stroke-width="6"/>
  <path fill="#fff7d7" d="M195 132L216 118L234 130L230 190L245 203L215 217L206 254L213 192L193 159Z"/>
  <path fill="#b57042" d="M239 128L259 206L239 270L221 268L240 231L225 243L236 211L214 200L241 198L225 177L234 179L225 145Z"/>
  <path d="M227 137L247 178L235 165L243 193L224 188L235 181ZM205 206L215 222L201 244ZM221 212L247 205L223 222ZM238 241L249 225L241 251Z"/>
  <path fill="url(#flax)" d="M245 138L261 203L245 250L242 213L215 201L241 197Z"/>
  <path d="M212 252L237 259L231 295L214 298L207 289L200 289L202 272Z" fill="url(#sunlit)" stroke="#15252a" stroke-width="4"/>
  <path d="M205 245L247 256L243 273L200 263Z" fill="#ae2b1e" stroke="#22272a" stroke-width="4"/>
  <path d="M207 249L245 259L241 269L203 260Z" fill="url(#wool)"/>
  <!-- Handled milk pail. -->
  <path d="M170 341Q175 272 216 283Q249 282 253 344" stroke="#17232c" stroke-width="7" fill="none"/>
  <path d="M169 336L254 335L244 405Q203 421 176 404Z" fill="#9b4925" stroke="#13232b" stroke-width="6"/>
  <path fill="#e59b47" d="M174 337L207 344L203 408L183 403Z"/>
  <path d="M183 339L190 402M195 341L198 404M213 342L214 408M233 343L228 405M248 340L240 403" stroke="#582c21" stroke-width="3"/>
  <path d="M171 350Q211 365 253 350L251 359Q218 375 172 359ZM177 386Q205 397 247 385L246 394Q221 405 178 395Z"/>
  <ellipse cx="211" cy="337" rx="43" ry="9" fill="#ffdc8b" stroke="#18232b" stroke-width="5"/>
  <path d="M210 280L213 293L225 296L229 282" stroke="#84391e" stroke-width="3" fill="#ffc776"/>
  <!-- Profile and headscarf. -->
  <path d="M146 21Q193-5 218 40L225 98L207 115L179 116L140 150L147 120L128 119L124 107L115 102L119 95L111 89L125 69L123 49Z" stroke="#16242a" stroke-width="5"/>
  <path fill="url(#sunlit)" d="M132 44L169 48L187 94L170 110L148 135L151 108L131 115L122 104L125 96L117 88L129 68Z"/>
  <path fill="#fff3b3" d="M131 52L148 59L132 66L135 75L119 88L130 68ZM128 92L146 83L135 96ZM128 107L147 104L131 112Z"/>
  <path fill="#ae4926" d="M148 53L160 52L175 75L167 99L151 117L139 115L152 96L161 88L147 92L158 73Z"/>
  <path d="M127 61L143 61L155 67L139 65L128 67ZM128 69L147 72L139 77L132 75ZM116 88L129 88L127 93L137 94L120 97L123 92ZM122 99L138 97L130 102L124 102ZM132 116L151 106L145 117ZM150 52L164 79L164 101L180 80L170 48Z"/>
  <path d="M161 74Q181 68 168 88L163 90Z" fill="#f49646"/>
  <ellipse cx="168" cy="94" rx="5" ry="10" stroke="#ffbe43" stroke-width="3" fill="none"/>
  <path d="M128 54Q121 29 146 15Q192-15 222 29Q251 62 219 95L240 118L286 163L256 150L257 167L229 148L208 113L229 180L184 146L179 106L171 69Q162 33 128 54Z" fill="#b12519" stroke="#17232b" stroke-width="6"/>
  <path fill="#e2471b" d="M127 44Q138 1 189 10L218 30L179 23L200 34L156 26Z"/>
  <path fill="#ffd27a" d="M133 32L148 17L179 9L163 17ZM131 48Q167 24 176 61L187 101L178 88Q166 31 131 48Z"/>
  <path fill="#651e21" d="M170 30L202 41L223 33L229 60L204 95L214 73L197 77L194 112L214 156L189 137L177 81L188 90Z"/>
  <path fill="url(#flax)" d="M196 36L228 50L209 95L235 141L206 116L222 164L193 140L179 83Z"/>
  <path d="M139 34Q156 20 179 32M177 41L185 58M221 103L263 145M189 112L214 157" fill="none" stroke="#ffae4c" stroke-width="2.4" stroke-dasharray="3 4"/>
</svg>
`;
  var v2 = Ln.replace(
      '</svg>',
      `<path d="M292 307L311 321L348 323L392 285L407 235L432 240L427 323L390 387L334 424L336 399L303 413L307 378L291 359Z" fill="#9a9885" stroke="#14242b" stroke-width="10"/>
<path d="M295 309L328 334L373 318L407 277L378 349L347 378L359 349L322 382L320 350L313 371Z" fill="#ffdfaa"/>
<path d="M435 208L456 261L485 281L458 245L494 264L450 214L473 224Z" fill="#e4ba84"/>
<path d="M287 284Q328 263 355 290L397 298L346 308L310 289L267 306Z" fill="#f8dfac" stroke="#15242b" stroke-width="5"/>
<path d="M290 127Q361 109 546 160" stroke="#dcac60" stroke-width="8" fill="none"/></svg>`,
    ),
    X2 = ld
      .replaceAll('#b12519', '#215776')
      .replaceAll('#651e21', '#122e44')
      .replaceAll('#e2471b', '#377779')
      .replace(
        '</svg>',
        `<path d="M138 41L154 21L193 17L226 51L216 67L181 38L164 37L130 51Z" fill="#ffbe52" stroke="#2e252a" stroke-width="3"/>
 <path d="M190 43Q233 -20 249 -12L227 29L212 34L227 35L204 53Z" fill="#ffdfae" stroke="#17272b" stroke-width="4"/>
 <path d="M179 44l12 -10 10 10 -10 17Z" fill="#a8281a" stroke="#ffd580" stroke-width="4"/></svg>`,
      ),
    y2 = [Ln, ld, v2, X2].map((e, t) => {
      let a = t % 2 ? '50 -10 222 222' : '55 -35 575 575';
      return (
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(e.replace(/viewBox="[^"]+"/, 'viewBox="' + a + '"'))
      );
    }),
    s0 = (e, t) =>
      '<span class="hero-face face-' +
      e +
      '" style="--trim:' +
      t +
      '"><img alt="" src="' +
      y2[e] +
      '"></span>';
  var Qt = (e) => s0(e, ie[e].trim),
    We = (e) => Y(e.path ? be[e.weapon].paths[e.path - 1].name : be[e.weapon].name),
    Mr = (e) =>
      [1, 2, 3].map((t) => `<i class="j-star ${t <= e ? 'lit' : ''}">${v('star')}</i>`).join(''),
    ci = p('Jedan igrač', 'Solo'),
    Ne = p('Dva igrača', 'Local co-op');
  function ta(e) {
    return `<svg class="j-iron" aria-hidden="true" viewBox="-3 -3 142 95" stroke="#231f23" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${
      [
        `<path d="M37 57Q51 44 81 26Q110 8 122 8Q114 25 87 37L43 66Z" fill="#ffeec8"/>
    <path d="M44 59Q100 23 112 20Q104 30 81 38L45 64Z" fill="#93b1ab" stroke="none"/>
    <path d="M45 64L26 78Q20 85 10 81L5 69L13 67L17 70L38 54Z" fill="#d55c29"/>
    <path d="M26 55L35 48Q38 47 41 53L48 65L46 73L40 72L33 58Z" fill="#f5c053"/>
    <path d="M14 71L17 78M23 68L27 73M31 62L35 67" stroke="#ffdb87" stroke-width="2"/>`,
        `<g transform="rotate(-27 64 43)"><path d="M12 30H121V40H46L26 67L14 66L7 60Q23 42 12 30Z" fill="#bd5734"/>
    <path d="M26 28L34 20L36 31L46 31Q42 40 33 42L25 38Z" fill="#f1ae40"/>
    <path d="M45 28L116 26L120 33L46 37Z" fill="#8bb0b5"/>
    <path d="M17 32L34 39L26 55L10 62L23 44Z" fill="#ffce7d" stroke-width="1.4"/>
    <path d="M8 58L25 63L22 71L3 65Z" fill="#e7a73b"/><path d="M39 43Q43 63 57 42M46 40L46 46" stroke-width="3" fill="none"/>
    <path d="M57 29V39M86 28V38M106 28V37" stroke="#ffcf76" stroke-width="4"/></g>`,
        `<g transform="rotate(-29 65 42)"><path d="M1 40L31 34L41 41L126 36L129 43L54 49L36 49L11 60L3 56Z" fill="#a34525"/>
    <path d="M48 36L137 32L137 38L49 42Z" fill="#99c6c5"/>
    <path d="M4 40L9 38L15 58L8 61Z" fill="#f8c468"/>
    <path d="M32 37L30 28L36 28L38 39L52 39L48 45L34 46Z" fill="#ec9c36"/>
    <path d="M42 49C44 62 58 54 58 48M46 48L48 52" fill="none" stroke-width="3"/>
    <path d="M61 38L62 46M86 37L87 44M110 36L111 42" stroke="#ffda93"/>
    <path d="M16 46L23 41L28 47L22 51Z" fill="#fff6ca" stroke="none"/></g>`,
      ][e]
    }</svg>`;
  }
  var Ld = (e) => e + 1,
    hd = (e) => Y(Dt[e].title),
    hi = (e) => (e.quest ? Q[e.quest.id].place + '  ·  ' + hd(e.quest.id) : Da(e.mode)),
    Hr = p('Družina', 'Company'),
    c0 = p('Terenski vodič', 'Field guide'),
    gt = (e) => `<p class="p-sub">${e}</p>`,
    de = (e, t, a = !1, i = !1, r = '') => F(e, t, 'small' + (a ? ' brass' : ''), r, i),
    h0 = (e) =>
      `<div class="j-ledger">${e.map(([t, a]) => `<div><b>${a}</b><small>${t}</small></div>`).join('')}</div>`,
    ud = (e, t, a) =>
      `<div class="j-tabs">${e.map((i, r) => de(t + ':' + r, i, a === r)).join('')}</div>`,
    Y2 = (e) =>
      `<div class="j-cameos">${Qt(e.hero)}${e.joined ? Qt(e.second) : ''}<b>${ie[e.hero].name}${e.joined ? ' & ' + ie[e.second].name : ''}<small>${e.joined ? Ne : ci} · ${Y(be[e.weapon].name)}</small></b></div>`,
    F2 = p('Prikupi pečat', 'Recover seal'),
    cd = !1;
  function fd(e, t, a) {
    let i = Math.floor(t / 6),
      r = Q[t],
      n = Dt[t],
      d = $t(e),
      s = t > d,
      o = e.stars[t] > 0,
      l = hn(Ld(i), cd)
        .map(([m, u], f) => {
          let $ = f + i * 6,
            P = $ > d;
          return `<button type="button" data-pc="pin:${$}" class="j-pin ${$ === t ? 'selected' : ''} ${e.stars[$] ? 'won' : ''} ${P ? 'locked' : ''}" style="left:${m}%;top:${u}%"${Ue(hd($))}>
    <span>${P ? v('lock') : Je[$]}</span><b>${Q[$].place}</b><small>${Mr(e.stars[$])}</small></button>`;
        })
        .join(''),
      c = e.swift[t] || e.seals[t],
      h = e.times[t] ? p('Najbolje', 'Best') + ' ' + Xe(e.times[t]) : '',
      L = s
        ? gt(p('Prvo završi prethodno poglavlje.', 'Complete the previous chapter first.'))
        : `${a ? F('resume:campaign', ee('play', At + ' · ' + Q[a.quest.id].place), 'primary') : ''}
    ${F('play:' + t, ee('flag', o ? Xn : p('Kreni', 'Start mission')), a ? '' : 'primary')}
    ${o ? de('heroic:' + t, v('attack') + ai + (e.elite[t] ? ' ✦' : ''), e.elite[t]) : ''}`;
    return `<div class="j-board">
    <div class="j-header">${F('home', ee('prev', p('Meni', 'Menu')), 'p-text small')}
      <strong>${cd ? Y(Ca[0]) + ' · Demo' : Nt}</strong>
      <b>${v('star')} ${yr(e.stars)}/${Q.length * 3}</b>
      ${F('company:0', Y2(e), 'j-parade') + st('settings', 'sound', p('Podešavanja', 'Settings'))}</div>
    ${cd ? '' : `<div class="j-books">${Ca.map((m, u) => de('book:' + u, u + 1 + '  ·  ' + Y(m), i === u)).join('')}</div>`}
    <div class="j-paper"><canvas></canvas>${l}</div>
    <div class="j-summary">
      <span class="j-chapter">${Je[t]} · ${r.place}</span>
      <h2>${hd(t)}</h2>
      <p>${Y(n.story)}</p>
      <p class="j-orders">${Y(n.hint)}</p>
      <ul class="j-trophies">
        <li class="${o ? 'won' : ''}">${v('star')}${p('Završi zadatak', 'Complete the mission')}</li>
        <li class="${e.swift[t] ? 'won' : ''}">${v('clock')}${p('Vrijeme', 'Time')} ≤ ${Xe(r.par)} ${h ? ' · ' + h : ''}</li>
        <li class="${e.seals[t] ? 'won' : ''}">${v('seal')}${F2}${Mt.filter((m) => m.level === t)
          .map((m) => ' · ' + Y(m.name))
          .join('')}</li>
      </ul><div class="j-go">${L}</div>
    </div>
    <div class="j-bottom">${de('join', v('gamepad') + (e.joined ? Ne : ci), e.joined)}
      ${de('company:1', v('attack') + p('Oružje', 'Weapons'))}
      ${de('company:2', v('star') + sr + ' · ' + Yt(e))}
      ${de('company:3', v('seal') + lr + (c ? ' ✦' : ''))}
      ${de('records:0', v('book') + Ma)}
      ${st('help', 'gamepad', xn + ' · F1')}</div>
   </div>`;
  }
  var x2 = [j1, p('Oružje', 'Weapons'), sr, lr, p('Zavjeti', 'Vows')],
    l0 = (e, t) => p('Igrač', 'Player') + ' ' + (t + 1) + ' · ' + ie[t ? e.second : e.hero].name;
  function L0(e, t, a) {
    let i = !!(a && e.joined),
      r = ud(x2, 'company', t),
      n = `<div class="j-bar">${de('join', v('gamepad') + (e.joined ? Ne : ci), e.joined)}${de('person:0', l0(e, 0), !i)}
     ${e.joined ? de('person:1', l0(e, 1), i) : ''}</div>`;
    return t === 0
      ? r +
          n +
          ie
            .map((d, s) => {
              let o = s === (i ? e.second : e.hero),
                l = i ? di(e, s) && (s !== e.hero || xt(e, e.second)) : xt(e, s);
              return `<div class="j-item">${Qt(s)}<span><b>${d.name} · ${Y(d.lore)}</b><small>${Y(d.power)}</small></span>${Lt(d.gift)}
      ${de('hero:' + s, l ? (o ? v('check') : p('Izaberi', 'Choose')) : v('lock') + d.stars + ' ✦', o, !l)}</div>`;
            })
            .join('') +
          gt(
            p(
              'Uz jednog kontrolera, on upravlja drugim junakom. Dva kontrolera zamjenjuju tastaturu.',
              'One connected controller runs player two in co-op. With two controllers each player gets one.',
            ),
          )
      : t === 1
        ? r +
          n +
          be
            .map((d, s) => {
              let o = s === (i ? e.reserve : e.weapon);
              return `<div class="j-item arm">${ta(s)}
      <span><b>${Y(d.name)} · ${Y(d.title)}</b><small>${Y(d.desc)}</small><small class="j-honey">${d.paths.map((l) => Y(l.name)).join('  /  ')}</small></span>
      ${de(
        'weapon:' + s,
        o ? v('check') : p('Uzmi', 'Equip'),
        o,
        !1,
        d.paths.map((l) => Y(l.name) + ' · ' + Y(l.desc)).join(`
`),
      )}</div>`;
            })
            .join('') +
          gt(
            p(
              w
                ? 'Savladaj 12 protivnika i pogodi protivudarom ili završnim udarcem da razviješ oružje. Svaki igrač izvodi svoj potez.'
                : 'Poslije 12 poraženih protivnika biraj jedan od dva razvoja oružja. Svaki igrač bira za sebe.',
              w
                ? 'Defeat 12 foes and land a counter or finisher to evolve your weapon. In co-op, each player must perform the technique.'
                : 'Defeat ' +
                    jt +
                    ' foes to choose one of two weapon evolutions. Each player chooses separately.',
            ),
          )
        : t === 2
          ? r +
            `<div class="j-bar"><b>${v('star')} ${Yt(e)} ${p('slobodno', 'available')}</b>${de('respec', p('Vrati bodove', 'Refund points'))}</div>
    <div class="j-talents">${Ft.map((d, s) => {
      let o = e.talents[s];
      return `<div class="j-item">${Lt(d.mark)}<span><b>${Y(d.name)}  ${o}/3</b><small>${Y(d.desc)}</small></span>${de('learn:' + s, o >= 3 ? v('check') : o + 1 + ' ✦', !1, o >= 3 || Yt(e) <= o)}</div>`;
    }).join('')}</div>`
          : t === 3
            ? r +
              gt(A1) +
              Kd.map(
                (d, s) =>
                  `<h3>${Y(d)}</h3><div class="j-talents">${Mt.map((o, l) =>
                    Math.floor(l / 4) !== s || o.level >= Q.length
                      ? ''
                      : `<div class="j-item">${Lt(o.mark)}<span><b>${Y(o.name)}</b><small>${e.found[l] ? Y(o.desc) : Je[o.level] + '  ·  ' + Q[o.level].place}</small></span>
      ${de('equip:' + l, e.found[l] ? (e.gear[s] === l ? v('check') : '+') : v('lock'), e.gear[s] === l, !e.found[l], Y(o.desc))}</div>`,
                  ).join('')}</div>`,
              ).join('')
            : r +
              gt(
                p(
                  'Na početku zadatka cijela družina ima isti zavjet.',
                  'A vow applies to both players at the start of a mission.',
                ),
              ) +
              ['force', 'wind', 'heart']
                .map(
                  (d, s) =>
                    `<div class="j-item">${Lt(d)}<span><b>${M1(s)}</b><small>${H1(s)}</small></span>${de('vow:' + s, e.vow === s ? v('check') : p('Izaberi', 'Choose'), e.vow === s)}</div>`,
                )
                .join('');
  }
  var K2 = ['story', 'endless', 'daily'];
  function u0(e, t) {
    let a = [
      p('Preživi tri minuta i savladaj dvojicu paša.', 'Survive three minutes and defeat two chiefs.'),
      p(
        'Bez vremenskog ograničenja. Izdrži što više talasa.',
        'No time limit. Hold out for as many waves as you can.',
      ),
      p(
        'Isti junak i oprema za sve. Jedan igrač. Novi zadatak u ponoć po crnogorskom vremenu.',
        'A fixed hero and loadout for one player. Changes at midnight in Montenegro.',
      ),
    ];
    return (
      K2.map(
        (i, r) => `<div class="j-item"><span><b>${Da(i)} · ${Fn} ${e[i]}</b><small>${a[r]}</small></span>
    ${t(i) ? de('resume:' + i, At, !0) : ''}${F('mode:' + i, ee('play', p('Igraj', 'Play')), 'small primary')}</div>`,
      ).join('') +
      `<div class="j-bar">${de('company:0', Hr)}${de('join', e.joined ? Ne : ci, e.joined)}${de('records:0', Ma)}</div>`
    );
  }
  function f0(e, t) {
    let a = ud([Ma, T1, p('Oružje', 'Weapons')], 'records', t);
    return t === 1
      ? a +
          gt(
            p(
              'Za spoj su potrebna dva nivoa prvog dara i jedan drugog.',
              'Combine two ranks of the first gift with one of the second.',
            ),
          ) +
          it
            .map(
              (i, r) =>
                `<div class="j-item">${Lt(i.mark)}${Lt(i.pair)}<span><b>${Y(i.name)} · ${ti(i.mark)} + ${ti(i.pair)}</b><small>${Y(i.desc)}</small></span>✦ ${e.bonds[r]}</div>`,
            )
            .join('')
      : t === 2
        ? a +
          be
            .map(
              (i, r) =>
                `<div class="j-item arm">${ta(r)}<span><b>${Y(i.name)} · ${e.mastery[r]}</b>${i.paths.map((n, d) => `<small><strong>${Y(n.name)} · ${e.uses[r * 2 + d]}</strong> ${Y(n.desc)}</small>`).join('')}</span></div>`,
            )
            .join('')
        : a +
          h0([
            [Nt, e.clears + '/' + Q.length],
            [ai, Ji(e.elite)],
            [nr, Ji(e.seals)],
            [Fn, e.best],
            [p('Pobjede', 'Wins'), e.wins],
            [p('Protivnici', 'Foes'), e.slain],
            [p('Niz', 'Streak'), e.longest],
            [Ne, e.coWins],
            [p('Spasavanja', 'Revives'), e.rescues],
          ]) +
          Q.slice(0, Math.min($t(e) + 1, Q.length))
            .map(
              (i, r) =>
                `<div class="j-item"><span>${Je[r]} · ${i.place}</span><b>${e.times[r] ? Xe(e.times[r]) : '—'}</b><span>${Mr(e.stars[r])}</span>${e.scores[r]}</div>`,
            )
            .join('');
  }
  function p0(e) {
    let t = ud(
      [p('Komande', 'Controls'), p('Na terenu', 'In battle'), p('Protivnici', 'Enemies')],
      'manual',
      e,
    );
    if (e === 2)
      return (
        t +
        Object.values(va)
          .map(
            (i) =>
              `<div class="j-item"><b style="color:${i.color}">◆</b><span><b>${Y(i.name)}</b><small>${Y(i.desc)}</small></span></div>`,
          )
          .join('')
      );
    let a =
      e === 1
        ? [
            [
              p('Pisma i vatre', 'Letters and fires'),
              p(
                'Prati zlatnu strelicu. Pokupi pisma ili stani u krug dok se vatra ne razgori. Traži skriveni pečat mimo puta.',
                'Follow the gold arrow. Collect letters or stand in a ring until the fire catches. Look off the road for the hidden seal.',
              ),
            ],
            [p('Bojište', 'Terrain'), Kn],
            [
              p('Straža', 'Guard duty'),
              p(
                'Uz kola ostani blizu. Oko barjaka kruži i izmiči se. Poklič obnavlja i kola i barjak.',
                'Stay close to the cart. Circle a flag and dodge incoming fire. Rally repairs a cart or flag.',
              ),
            ],
            [
              p('Tabor', 'Camp'),
              p(
                'Savladaj oba zapovjednika, zatim pašu. Zadrži se ispod barjaka za pobjedu.',
                'Take both commanders, then the chief. Hold the flag to finish.',
              ),
            ],
            [
              Ne,
              p(
                'Dijelite iskustvo i darove. Pomozi palom saborcu stojeći u krugu dvije sekunde.',
                'Share experience and gifts. Stay beside a fallen partner for two seconds to revive them.',
              ),
            ],
          ]
        : [
            [
              'WASD · Space · E',
              p(
                'Kretanje, juriš, poklič. Lijevi klik drži za nišanjenje. Bez njega napad je automatski.',
                'Move, dash and rally. Hold left click to aim. Release to attack automatically.',
              ),
            ],
            [
              p('Desni klik · M', 'Right click · M'),
              p(
                'Zadaj put. Otvori kartu i odaberi cilj. Točkić miša približava.',
                'Set a route. Open the map to choose a destination. Use the wheel to zoom.',
              ),
            ],
            [
              '↑ ← ↓ → · R Shift · Enter',
              p(
                'Drugi igrač na istoj tastaturi.',
                'Player two moves, dashes and rallies on the same keyboard.',
              ),
            ],
            [
              p('Kontroler', 'Controller'),
              p(
                'Lijeva palica za kretanje, desna za nišanjenje. A juriš, X poklič, Y karta. U meniju A bira, B vraća. LB i RB za promjenu.',
                'Left stick moves, right stick aims. A dashes, X rallies, Y opens the map. In menus A selects, B goes back, LB and RB cycle.',
              ),
            ],
            [
              '1 · 2 · 3  /  R',
              p('Izaberi dar ili zamijeni ponudu.', 'Pick a gift or redraw the offer.'),
            ],
            [
              'Esc · H · F11',
              p('Pauza, sakrij trake, cijeli ekran.', 'Pause, hide the interface, fullscreen.'),
            ],
          ];
    return (
      w &&
        (e === 1
          ? ((a[0][1] = p(
              'Prvo raščisti krug oko pisma ili vatre. Dok se vatra razgorijeva, ostani u krugu. Potraži pečat izvan puta.',
              'Drive the guards out of the ring before taking a letter or lighting a fire. Hold your ground as the flame grows. Search off the road for the seal.',
            )),
            a.push([
              p('Darovi', 'Gifts'),
              p(
                'U pohodu biraš najviše dva dara po zadatku. Soko, grom i kolo reaguju na tvoje udarce. Da razviješ oružje, savladaj 12 protivnika i pogodi protivudarom ili završnim udarcem.',
                'Choose up to two gifts per mission. Strike to activate the falcon, lightning and orbiting stars. Defeat 12 foes and land a counter or a finisher to evolve your weapon.',
              ),
            ]))
          : (a.splice(
              0,
              1,
              [
                'WASD · Space · E',
                p(
                  'Kreći se, izmakni jurišem ili podigni borbeni poklič. Zeleni mjerač je izdržljivost. Napravi kratak predah da se obnovi.',
                  'Move, dash clear or rally. The green bar shows stamina. Pause between attacks to recover.',
                ),
              ],
              [
                p('J · Lijevi klik', 'J · Left click'),
                p(
                  'Jedan pritisak, jedan udarac. Miruj da se okreneš prema najbližem protivniku ili usmjeri udarac pokretom. Kad zasija sljedeći romb, udari ponovo. Treći udarac završava niz.',
                  'Press once per strike. Stand still to face a nearby foe or move to direct the blade. Strike again when the next diamond lights up. The third hit is a finisher.',
                ),
              ],
              [
                'K · F',
                p(
                  'Kad crveni znak iznad protivnika zasija zlatno, pariraj sprijeda. Odmah udari da uzvratiš. Možeš odbiti i metak.',
                  'Parry a frontal attack when the red warning turns gold. Strike immediately for a counter. You can also deflect bullets.',
                ),
              ],
              [
                'L · Q',
                p(
                  'Zamahni jataganom ili pucaj iz odabranog oružja. Drži lijevi taster miša da naciljaš sljedeći napad.',
                  'Sweep with the yatagan or fire your equipped weapon. Hold the left mouse button to aim your next action.',
                ),
              ],
            ),
            (a[5] = [
              '↑ ← ↓ → · R Shift · Enter',
              p(
                'Drugi igrač koristi strelice, desni Shift za juriš i Enter za poklič. Udarac, pariranje i oružje su na tasterima ',
                'Player two moves with the arrows, dashes with right Shift and rallies with Enter. Strike, parry and use your weapon with ',
              ) +
                ['Comma', 'Period', 'Slash'].map(Fe).join('  ·  ') +
                p(' ili na brojčanom dijelu 1, 2 i 3.', ' or numpad 1, 2 and 3.'),
            ]),
            (a[6][1] = p(
              'Lijeva palica za kretanje, desna za nišanjenje. RT udarac, LT pariranje, RB oružje, A juriš, X poklič, Y karta. U meniju A bira, B vraća.',
              'Move with the left stick and aim with the right. RT strikes, LT parries, RB uses your weapon, A dashes, X rallies and Y opens the map. A selects and B goes back in menus.',
            )))),
      t +
        a
          .map(([i, r]) => `<div class="j-item"><span><b>${ge(i)}</b><small>${r}</small></span></div>`)
          .join('')
    );
  }
  function m0(e) {
    return `<div class="j-pause"><span class="j-chapter">${hi(e)}</span>
   ${F('closeDesk', ee('play', At), 'primary')}
   ${F('orders', ee('map', p('Karta i darovi', 'Map and gifts')))}
   ${F('settings', ee('sound', p('Podešavanja', 'Settings')))}
   ${F('help', ee('book', xn))}
   ${F('home', ee('home', p('Sačuvaj i izađi', 'Save and return to menu')))}${ua()}</div>`;
  }
  function $0(e) {
    let t = e.quest,
      a = Object.keys(e.rank).map(
        (r) => `<div ${Ue(Cn(r, !1))}>${Lt(r)}<small>${e.rank[r]}</small>${ti(r)}</div>`,
      ),
      i = w
        ? [e, e.ally]
            .map((r) =>
              !r || r.path
                ? ''
                : `<p class="j-lesson">${e.ally ? ie[r.kit.hero].name + ' · ' : ''}${p('Razvoj oružja', 'Weapon upgrade')} · ${Math.min(jt, e.kills)}/${jt} · ${Xa(r) ? '✓' : '◇'} ${p('Protivudar ili završni udarac', 'Land a counter or finisher')}</p>`,
            )
            .join('')
        : '';
    return `<div class="j-scout"><div><canvas id="j-route"></canvas>
    <p>${t ? p('Izaberi mjesto na karti za kretanje.', 'Click any point on the map to move there.') : Da(e.mode)}</p></div>
    <section><h3>${t ? dr(e) : ii + ' ' + e.step}</h3><p>${t ? Y(Dt[t.id].hint) : Kn}</p>
      ${de('closeDesk', At, !0)}${t ? de('navigate', p('Prati cilj', 'Travel to objective')) : ''}
    </section></div>
    <div class="j-bar">${Qt(e.kit.hero)}<b>${We(e)}</b>${e.ally ? Qt(e.ally.kit.hero) + We(e.ally) : ''} · ${Sa(e)} ${Yn}</div><div class="j-gifts">${a.join('')}</div>${i}`;
  }
  function P0(e) {
    let t = kt(e),
      a = t ? Y(be[t.weapon].name) + ' · ' + ie[t.kit.hero].name : or + ' ' + e.level,
      i = t
        ? be[t.weapon].paths
            .map(
              (
                r,
                n,
              ) => `<button data-pc="card:${n}" class="j-pick" ${n === 0 ? 'data-first' : ''}>${Yi(String(n + 1))}${ta(t.weapon)}
    <strong>${Y(r.name)}</strong><span>${Y(r.desc)}</span></button>`,
            )
            .join('')
        : e.draft
            .map((r, n) => {
              let d = e.rank[r] ?? 0,
                s = it.find(
                  (o, l) =>
                    !e.learned[l] &&
                    ((o.mark === r && (e.rank[o.pair] ?? 0) > 0) ||
                      (o.pair === r && (e.rank[o.mark] ?? 0) >= 2)),
                );
              return `<button data-pc="card:${n}" class="j-pick" ${n === 0 ? 'data-first' : ''}>${Yi(String(n + 1))}${Lt(r)}<strong>${ti(r)}</strong>
        <small>${r === 'bread' ? '✦' : d + 1 + ' / ' + Ae[r][3]}</small>
        <span>${Cn(r, d > 0)}</span>${s ? `<em>✦ ${Y(s.name)}</em>` : ''}</button>`;
            })
            .join('');
    return `${st('giftPause', 'pause', p('Predah', 'Pause') + ' · Esc', 'j-pause')}<div class="j-gain"><span class="j-chapter">${a}</span><h2>${t ? p('Razvij oružje', 'Evolve your weapon') : p('Izaberi dar', 'Choose a gift')}</h2>
    <div class="j-picks">${i}</div>
    ${t ? '' : F('shuffle', ee('restart', p('Zamijeni', 'Redraw') + ' · ' + e.offers) + Yi('R'), '', '', !e.offers)}</div>`;
  }
  function b0(e, t, a) {
    let i = e.quest,
      r = e.end === 'won',
      n = i && i.id < Q.length - 1,
      d = !1,
      s = d
        ? p('Glasnik je stigao', 'The courier has arrived')
        : r
          ? i && i.id === Q.length - 1
            ? p('Povratak kući', 'Homecoming')
            : p('Pobjeda', 'Victory')
          : e.mode === 'endless'
            ? p('Kraj straže', 'Watch ended')
            : p('Poraz', 'Defeat'),
      o = i && r ? 1 + Number(i.seal) + Number(Ea(e.now, Q[i.id].par)) : 0,
      l =
        !r && e.mode !== 'endless'
          ? i && !i.protect
            ? p(
                'Odbrana je pala. Poklič obnavlja kola ili barjak.',
                'Your defence fell. Rally restores a cart or flag.',
              )
            : e.ally
              ? p(
                  'Oba junaka su pala. Priđi saborcu da ga spaseš.',
                  'Both heroes fell. Stand near your partner to revive them.',
                )
              : e.duel && !e.duel.parries
                ? p(
                    'Pariraj kad crveni znak zasija zlatno. Odmah uzvrati udarcem.',
                    'Parry as the red warning turns gold. Strike back immediately.',
                  )
                : p('Koristi juriš da izbjegneš udarac.', 'Dash to evade a hit.')
          : '';
    return `<section class="j-recap">
    <div class="j-chapter">${hi(e)}</div>
    <h2>${s}</h2>
    ${i && r ? `<div class="j-prizes">${Mr(o)}</div>` : ''}
    ${h0([
      [p('Vrijeme', 'Time'), Xe(e.now)],
      [p('Protivnici', 'Foes'), e.kills],
      [Yn, Sa(e)],
    ])}
    ${e.duel ? '<p class="j-technique">' + p('Pariranja', 'Parries') + ' ' + (e.duel.parries + (e.ally?.duel?.parries ?? 0)) + '  ·  ' + p('Protivudari', 'Counters') + ' ' + (e.duel.counters + (e.ally?.duel?.counters ?? 0)) + '  ·  ' + p('Završni udarci', 'Finishers') + ' ' + (e.duel.finishers + (e.ally?.duel?.finishers ?? 0)) + '</p>' : ''}
    ${d ? gt(p('Tri zadatka su završena. U punoj igri te čekaju četiri knjige i 24 nova poglavlja.', 'All three missions complete. The full game has four books with 24 different missions.')) : ''}
    ${l ? gt(l) : ''}
    ${i && r ? `<p class="j-honey">${a.length ? lr + ' · ' + a.join(', ') + '   ' : ''}✦ ${Yt(t)} · ${sr}</p>` : ''}
    <div class="j-bar">
     ${d ? zo() : ''}
     ${n && r ? F('continue', ee('next', k1), 'primary') : ''}
     ${F('retry', ee('restart', Xn), r ? '' : 'primary')}
     ${i ? F('campaign', ee('map', Nt)) : ''}${F('home', ee('home', p('Meni', 'Menu')))}</div>
  </section>`;
  }
  var k0 = (e, t) => ({ x: (e - 0.5) * 2 * W.x, y: (t - 0.5) * 2 * W.y });
  function pd(e, t, a, i, r = !1) {
    e.clearRect(0, 0, a, i);
    let n = a / (W.x * 2),
      d = i / (W.y * 2),
      s = r ? 1.63 : 1,
      o = (m) => [a / 2 + m.x * n, i / 2 + m.y * d],
      l = (m, u, f) => {
        let [$, P] = o(m);
        M(e, f, $, P, s * u, s * u);
      },
      c = (m, u, f) => {
        (l(m, u + 1, H), l(m, u, f));
      };
    (e.save(), (e.lineJoin = 'round'), (e.lineCap = 'round'));
    let h = t.quest,
      L = h ? Q[h.id] : null;
    if (L)
      for (let m of L.roads)
        b(
          e,
          '#dcc88c80',
          r ? 4 : 1.6,
          m.flatMap((u) => [...o(u)]),
        );
    if (r) {
      for (let m of ae(t)) l(m, Math.max(3, (m.r * n) / s), m.kind === 'pine' ? '#466a51' : '#7c7964');
      for (let m of t.zones)
        l(
          m,
          (m.r * n) / s,
          m.kind === 'spring' ? '#65def58c' : m.kind === 'bog' ? '#ac82c691' : '#e391607d',
        );
    }
    h?.path.length && b(e, '#bfefffad', r ? 2 : 1, [...o(t.hero), ...h.path.flatMap((m) => [...o(m)])]);
    for (let m of t.enemies)
      l(m, m.type === 'chief' ? 3.8 : r ? 1.85 : 1.3, m.sentry ? '#c67a47' : '#f36542');
    if (h) {
      let m = yt(t);
      for (let u of at(t)) {
        if (u.lit || u.kind === 'seal') continue;
        let [f, $] = o(u),
          P = u.index === m?.index;
        (c(u, r ? 8 : 3.7, P ? '#ffdd6d' : '#e2b85d'),
          P &&
            (e.beginPath(),
            e.arc(f, $, (r ? 11 : 6.4) * s, 0, Math.PI * 2),
            (e.strokeStyle = '#ffe5ae'),
            (e.lineWidth = 1.6),
            e.stroke()),
          r &&
            ((e.fillStyle = H),
            (e.textAlign = 'center'),
            (e.font = 'bold 15px sans-serif'),
            e.fillText(String(u.index + 1), f, $ + 5)));
      }
    }
    for (let m of [t, t.ally])
      m && c(m.hero, r ? 6 : 3.3, m.hp ? (m === t ? '#ffffed' : '#7fe7ff') : '#f46126');
    e.restore();
  }
  function D0(e) {
    return `<section class="j-player j-player${e.number}">${Qt(e.kit.hero)}<div class="j-vitals">
   <div class="j-id"><b>${ie[e.kit.hero].name}</b><span class="j-life"></span></div>
   <div class="j-meter"><i></i></div><div class="j-meter j-energy"><i></i></div></div>
   <div class="j-kit"${Ue(We(e))}>${ta(e.weapon)}<i></i></div></section>`;
  }
  var M0 = (e) => `<kbd>${e}</kbd>`,
    w2 =
      '<svg class="icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M16 3 28 8Q28 23 16 29 4 23 4 8ZM16 7V24M9 12L16 9 23 12"/></svg>';
  function W2(e) {
    let t = e.number,
      a = [
        [
          'cut',
          p('Udarac', 'Strike'),
          v('attack'),
          p('Tri povezana udarca završavaju snažnim zamahom.', 'Time three hits for a finishing blow.'),
        ],
        [
          'guard',
          p('Pariraj', 'Parry'),
          w2,
          p(
            'Pariraj kad zasija znak iznad napadača. Zatim uzvrati udarcem.',
            'Parry when the mark above a foe flashes, then strike to counter.',
          ),
        ],
        ['unleash', e.weapon ? p('Pucaj', 'Fire') : p('Zamah', 'Sweep'), ta(e.weapon), We(e)],
      ];
    return (
      '<div class="j-stamina" role="meter" aria-label="' +
      p('Izdržljivost', 'Stamina') +
      '" aria-valuemin="0" aria-valuemax="100"><i></i></div>' +
      a
        .map(
          ([i, r, n, d]) =>
            '<button class="j-ability" data-pc="' +
            i +
            ':' +
            t +
            '" data-move="' +
            i +
            '"' +
            Ue(d) +
            '><i></i><b>' +
            n +
            '</b><small></small><strong>' +
            r +
            '</strong></button>',
        )
        .join('')
    );
  }
  var H0 = (e, t = e.number) =>
    `<div class="j-skills j-skills${t}">${w ? W2(e) : ''}${[0, 1].map((a) => `<button data-pc="${a ? 'call' : 'dash'}:${t}" data-action-key="${a}" class="j-ability"><i></i><b>${v(a ? 'flag' : 'dash')}</b><small></small><strong>${a ? p('Poklič', 'Rally') : p('Juriš', 'Dash')}</strong></button>`).join('')}</div>`;
  function N2(e) {
    return `<div class="j-sky"></div>${D0(e)}${e.ally ? D0(e.ally) : ''}
   <button id="j-brief" data-pc="orders"${Ue(p('Karta i zadaci', 'Map and objectives') + ' · M')}><small></small><b></b><i></i></button>
   <button id="j-time" data-pc="orders">${v('clock')}<span></span> <b></b></button>
   ${st('pause', 'pause', p('Predah', 'Pause') + ' · Esc', 'j-pause')}
   <div id="j-growth"><b></b><div class="j-meter"><i></i></div><small></small></div>
   <div id="j-message"></div><div id="j-score"></div>
   <button id="j-radar" data-pc="orders"${Ue(p('Pregled', 'Overview') + ' · M')} aria-label="${p('Karta', 'Map')}"><canvas></canvas><kbd data-legend="M">${ge('M')}</kbd></button>
   ${H0(e)}${e.ally ? H0(e.ally) : ''}`;
  }
  var Ce = (e, t) => {
      e.textContent !== t && (e.textContent = t);
    },
    It = (e, t) => {
      let a = String(Math.round(k(t) * 1e3) / 10) + '%';
      e.style.width !== a && (e.style.width = a);
    };
  function j0(e, t) {
    let a = V('.j-player' + e.number),
      i = V('.j-life', a),
      r = V('.j-meter i', a),
      n = V('.j-energy i', a),
      d = V('.j-kit', a),
      s = V('.j-kit i', a),
      o = [0, 1].map((u) => {
        let f = V('.j-skills' + e.number + ' [data-action-key="' + u + '"]');
        return { b: f, m: V('i', f), clock: V('small', f) };
      }),
      l = V('.j-skills' + e.number),
      c = w ? V('.j-stamina', l) : null,
      h = w
        ? [...l.querySelectorAll('[data-move]')].map((u) => ({
            b: u,
            key: V('small', u),
            fill: V('i', u),
          }))
        : [],
      L = e.number === 1 ? ['KeyJ', 'KeyK', 'KeyL'] : ['Comma', 'Period', 'Slash'],
      m = e.number === 1 ? ['Space', 'E'] : ['R Shift', 'Enter'];
    return (u) => {
      if (
        (a.classList.toggle('fallen', !e.hp),
        Ce(
          i,
          e.hp
            ? Math.ceil(e.hp) + ' / ' + e.spec.health
            : p('Pomoć', 'Help') + ' ' + Math.floor((100 * e.aid) / Aa) + '%',
        ),
        It(r, e.hp ? e.hp / e.spec.health : e.aid / Aa),
        It(n, e.power / 100),
        typeof __DIORAMA__ < 'u' && __DIORAMA__)
      ) {
        let $ = String(Math.floor(e.power));
        n.parentElement.dataset.power !== $ && (n.parentElement.dataset.power = $);
      }
      It(s, 1 - e.reload / Ii(e));
      let f = e.duel;
      if (c && f) {
        (It(c.firstElementChild, f.stamina / 100),
          c.classList.toggle('low', f.tired > 0 || f.stamina < Tt.cut));
        let $ = String(Math.round(f.stamina));
        c.getAttribute('aria-valuenow') !== $ && c.setAttribute('aria-valuenow', $);
        for (let [P, D] of h.entries()) {
          let B = u ? ['RT', 'LT', 'RB'][P] : Fe(L[P]);
          D.key.dataset.label !== B && ((D.key.innerHTML = M0(B)), (D.key.dataset.label = B));
          let R =
              P === 0
                ? f.cooldown / Math.max(0.05, f.duration)
                : P === 1
                  ? f.guardWait / Vi
                  : e.reload / Ii(e),
            X = [f.counter ? 0 : Tt.cut, Tt.guard, Tt.weapon][P],
            E =
              R <= 0 &&
              f.stamina >= X &&
              !e.dash &&
              !f.contact &&
              (!f.cooldown || (P === 1 && !!f.surge));
          ((D.fill.style.height = Math.round(100 * k(1 - R)) + '%'),
            D.b.classList.toggle('ready', E),
            D.b.classList.toggle(
              'sweet',
              (P === 0 && (f.counter > 0 || $o(f))) || (P === 1 && !!f.guard),
            ),
            P === 1 && D.b.classList.toggle('danger', E && t.enemies.some((Z) => Ho(Z, e))),
            D.b.classList.toggle('spent', f.stamina < X),
            P === 2 && D.b.dataset.tip !== We(e) && (D.b.dataset.tip = We(e)));
        }
      }
      (d.dataset.tip !== We(e) && (d.dataset.tip = We(e)), d.classList.toggle('evolved', e.path > 0));
      for (let [$, P] of o.entries()) {
        let D = $ ? Math.min(e.power / 100, 1 - e.shoutDelay / 10) : 1 - e.nextDash / e.spec.cooldown,
          B = $ ? e.shoutDelay : e.nextDash;
        ((P.m.style.height = Math.round(k(D) * 100) + '%'),
          P.b.classList.toggle('ready', D >= 1 && (!f || $ === 1 || f.stamina >= Tt.dash)));
        let R =
          B > 0
            ? Math.ceil(B) + 's'
            : $ && D < 1
              ? Math.floor(D * 100) + '%'
              : M0(u ? ($ ? 'X' : 'A') : ge(m[$]));
        P.clock.dataset.label !== R && ((P.clock.dataset.label = R), (P.clock.innerHTML = R));
      }
    };
  }
  function T0(e) {
    let t = V('#j-hud');
    ((t.innerHTML = N2(e)), t.classList.toggle('duo', !!e.ally));
    let a = j0(e, e),
      i = e.ally ? j0(e.ally, e) : null,
      r = V('#j-time span'),
      n = V('#j-time b'),
      d = V('#j-brief b'),
      s = V('#j-brief small'),
      o = V('#j-brief i'),
      l = V('#j-growth i'),
      c = V('#j-growth b'),
      h = V('#j-growth small'),
      L = V('#j-score'),
      m = V('#j-message'),
      u = V('#j-radar canvas'),
      f = Ze(u, 178, 118, 2),
      $ = -1;
    return (P) => {
      if ($ >= 0 && e.now - $ < 0.042) return;
      $ = e.now;
      let D = e.quest,
        B = D ? Q[D.id] : null;
      (a(P >= 1 && (!e.ally || P > 1)), i?.(P > 0), Ce(r, Xe(e.now)), Ce(n, '✦ ' + e.kills));
      let R = w ? Zi(e) : bi(e.level),
        X = !Number.isFinite(R);
      (Ce(c, or + ' ' + e.level),
        Ce(h, X ? p('Puno', 'Full') : e.xp + ' / ' + R),
        It(l, X ? 1 : e.xp / R),
        Ce(L, D?.seal ? '✦ ' + nr : e.combo >= 5 && e.chain > 0 ? e.combo + p(' u nizu', ' combo') : ''),
        D && B
          ? (Ce(
              s,
              Je[D.id] +
                '  ·  ' +
                B.place +
                (e.elite ? '  ✦  ' + ai : '') +
                '  ·  ' +
                (B.mission === 'defend' ? ii + ' ' + Math.max(1, D.wave) + '/4' : Xe(B.par)),
            ),
            Ce(d, dr(e)),
            ['defend', 'caravan'].includes(B.mission) ? It(o, D.protect / 100) : It(o, D.done / 3))
          : (Ce(s, Da(e.mode) + (e.mode === 'endless' ? '' : ' · ' + Xe(Math.max(0, Xt - e.now)))),
            Ce(
              d,
              e.now >= Xt && e.mode !== 'endless'
                ? p('Savladaj paše', 'Defeat the chiefs') + ' ' + e.chiefs + '/2'
                : ii + ' ' + e.step + (e.mode === 'endless' ? '' : '/6'),
            ),
            It(o, e.mode === 'endless' ? (e.now % 30) / 30 : e.now / Xt)));
      let E = !e.hp || (e.ally && !e.ally.hp),
        Z =
          !e.ally && e.now < 5
            ? P
              ? p(
                  'Lijeva palica · Kretanje     A · Juriš     X · Poklič',
                  'Left stick · Move     A · Dash     X · Rally',
                )
              : ge(
                  p(
                    'WASD · Kretanje     Razmak · Juriš     E · Poklič',
                    'WASD · Move     Space · Dash     E · Rally',
                  ),
                )
            : '';
      if (
        (w &&
          !e.ally &&
          e.now < 6.6 &&
          (Z = P
            ? p(
                'RT · Udarac     LT · Pariraj     RB · Oružje',
                'RT · Strike     LT · Parry     RB · Weapon',
              )
            : ge(
                p(
                  'WASD · Kretanje     J · Udarac     K · Pariraj     L · Oružje',
                  'WASD · Move     J · Strike     K · Parry     L · Weapon',
                ),
              )),
        w && e.duel && !e.ally && e.now >= 6.6)
      ) {
        let g = e.duel,
          G = P ? 'RT' : Fe('KeyJ'),
          ue = P ? 'LT' : Fe('KeyK');
        e.now < 11 && !g.parries
          ? (Z =
              ue +
              p(' · Pariraj na zlatni znak', ' · Parry on gold') +
              '   ' +
              G +
              p(' · Uzvrati', ' · Counter'))
          : e.now < 15 && !g.finishers
            ? (Z =
                G +
                p(
                  ' · Udari kad zasija romb. Treći udarac je završni.',
                  ' · Strike as each diamond lights up. The third hit finishes the chain.',
                ))
            : !e.path &&
              e.kills >= jt &&
              !Xa(e) &&
              e.kills < jt + 7 &&
              (Z = p(
                'Razvoj oružja · Pogodi protivudarom ili završnim udarcem',
                'Weapon upgrade · Land a counter or finisher',
              ));
      }
      if ((D && D.until > e.now && (Z = yn(D.flash)), w && D)) {
        let g = yt(e);
        g &&
          ['letter', 'fire'].includes(g.kind) &&
          gr(e, g) &&
          [e, e.ally].some((G) => G && G.hp && A(G.hero, g) < 99 ** 2) &&
          (Z = p('Raščisti krug oko cilja', 'Clear the guards from the objective'));
      }
      (e.slowed && (Z = p('Blato usporava korak', 'Slowed by mud')),
        E && (Z = p('Pomozi saborcu. Ostani u krugu.', 'Revive your partner. Stay in the circle.')),
        w &&
          e.duel &&
          !e.ally &&
          (e.duel.tired > 0 &&
            (Z = p('Udahni · Izdržljivost se obnavlja', 'Catch your breath · Stamina is recovering')),
          e.duel.counter > 0 && (Z = (P ? 'RT' : Fe('KeyJ')) + p(' · Uzvrati!', ' · Counter!'))),
        Ce(m, Z),
        pd(f, e, 178, 118));
    };
  }
  var qe = typeof __DIORAMA__ < 'u' && __DIORAMA__,
    Rr = qe && !0,
    Tr = qe ? 'junak-3d-load' : 'junak-load',
    $i = 'practice',
    _e = !1,
    U0 = V('#app');
  un();
  U0.innerHTML = `<section id="cover">${_o('')}</section><div id="j-home"></div><section id="j-book" hidden></section>
  <section id="j-field" hidden><canvas id="j-world"></canvas><section id="j-hud"></section><div id="j-curtain" hidden></div></section>
  <div class="grain"></div>`;
  var md = V('#cover'),
    ra = V('#j-home'),
    fi = V('#j-book'),
    B0 = V('#j-field'),
    bd = V('#j-world'),
    ve = V('#j-curtain'),
    Ba = V('#j-hud'),
    Dd = Ro(md, new rr(md)),
    ut = new za(!0, b1),
    Zt = 'junak.pc.1.',
    A0 = ke(Zt + 'book', null),
    K = ad(A0) ? A0 : _1(),
    J0 = () => Re(Zt + 'book', K),
    z2 = () => Math.floor(Oe / 6),
    Oe = $t(K),
    U = null,
    Me = null,
    $d = () => {},
    Ja = performance.now(),
    ze = 0,
    q2 = 0,
    R0 = 0,
    Md = 0,
    na = 'menu',
    Ur = '',
    Hd = 0,
    Li = 0,
    kr = k(ke(Zt + 'zoom', 1), 0.79, 1.25),
    ia = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ],
    Q0 = () => !!(U && Me && !U.end && !_t(U) && !Se() && !document.hidden && ve.hidden),
    He = new Dr({ party: () => U, stage: () => Me, active: Q0, pause: Vt, dispatch: I0, back: O2 }, bd);
  document.documentElement.lang = De ? 'en' : 'cnr-Latn';
  var St = (e) => {
    let t = ke(Zt + e, null);
    return rd(t) && t.mode === e && Pr(K, e, t.quest?.id ?? 0, t.elite) ? t : null;
  };
  function et() {
    !U ||
      U.end ||
      (Re(Zt + (_e ? $i : U.mode), U) ||
        Ie(p('Nema mjesta za čuvanje.', 'Insufficient storage for save.')),
      (Md = U.now));
  }
  function jd(e) {
    ((na = e),
      (U0.dataset.page = e),
      He.clear(),
      Ke(),
      (Ja = performance.now()),
      (ze = 0),
      (Ur = ''),
      (fi.hidden = e !== 'atlas'),
      (md.hidden = ra.hidden = e !== 'menu'),
      (B0.hidden = e !== 'play'),
      ra.replaceChildren(),
      fi.replaceChildren(),
      ve.replaceChildren(),
      (ve.hidden = !0),
      Ba.replaceChildren(),
      (Ba.hidden = !1),
      e !== 'play' && ((_e = !1), (U = null), (Me = null), ut.set('menu')),
      e !== 'play' && Dd.resize(innerWidth, innerHeight));
  }
  function kd() {
    if (!Rr) return null;
    let e = ke(Zt + $i, null);
    return rd(e) && e.mode === 'campaign' && e.quest?.id === 1 && !e.elite ? e : null;
  }
  function Pd(e = !1) {
    if (!Rr) return;
    let t = structuredClone(K);
    t.stars[0] ||= 1;
    let a = e ? null : kd();
    ((_e = !0), mi(a ?? id(t, 'campaign', 1)), et());
  }
  function pi() {
    (et(), jd('menu'));
    let e = St('campaign'),
      t =
        (e ? F('campaign', ee('map', Nt), 'p-text') : '') +
        F('company:0', ee('attack', Hr), 'p-text') +
        F('challenges', ee('flag', vn), 'p-text');
    if (
      ((ra.innerHTML = Oo({
        brand: De ? 'The Last Hero' : 'Posljednji junak',
        logo: De ? $1 + P1 : ar + ir,
        demo: p('Glasnik', 'The Courier'),
        cta: e ? At : Nt,
        subtitle: e ? hi(e) : void 0,
        menu: t,
      })),
      Rr)
    ) {
      let a = kd() ? p('Nastavi vježbu', 'Resume practice') : p('Vježba', 'Practice');
      V('.p-launch', ra).insertAdjacentHTML(
        'beforeend',
        F('practice', ee('flag', a + ' · Crni kuk'), 'p-text practice'),
      );
    }
    (K.joined &&
      ra.insertAdjacentHTML(
        'beforeend',
        `<button class="j-joined" data-pc="company:0">${v('gamepad')} ${Ne}</button>`,
      ),
      document.documentElement.classList.contains('j-pad') && Jt());
  }
  function Et(e = Oe) {
    Q[e] &&
      (et(),
      jd('atlas'),
      (Oe = e),
      (fi.innerHTML = fd(K, Oe, St('campaign'))),
      a1(V('.j-paper canvas'), Ld(z2()), !1),
      document.documentElement.classList.contains('j-pad') && Jt());
  }
  function Ua() {
    (He.clear(), (Ja = performance.now()), (ze = 0), (Ur = ''));
  }
  function ui(e, t = 0, a = !1) {
    let i = a ? (document.querySelector('.p-inside')?.scrollTop ?? 0) : 0,
      r = a ? document.activeElement?.dataset.pc : '';
    if (
      ((Ur = e),
      (Hd = t),
      He.clear(),
      e === 'company' && Te(Hr, L0(K, t, Li), !1, Ua),
      e === 'records' && Te(Ma, f0(K, t), !1, Ua),
      e === 'manual' && Te(c0, p0(t), !1, Ua),
      e === 'challenges' && Te(vn, u0(K, St), !1, Ua),
      !!Se() && ((V('.p-inside').scrollTop = i), document.documentElement.classList.contains('j-pad')))
    ) {
      let n = r && document.querySelector('#p-modal [data-pc="' + r + '"]:enabled');
      n ? n.focus() : Jt();
    }
  }
  function aa() {
    if ((J0(), !Se())) {
      na === 'atlas' ? Et() : pi();
      return;
    }
    let e = Ur,
      t = Hd;
    if (na === 'atlas') {
      let a = V('.j-header', fi),
        i = V('.j-bottom', fi),
        r = document.createElement('div');
      ((r.innerHTML = fd(K, Oe, St('campaign'))),
        a.replaceWith(V('.j-header', r)),
        i.replaceWith(V('.j-bottom', r)));
    } else
      na === 'menu' &&
        (ra.querySelector('.j-joined')?.remove(),
        K.joined &&
          ra.insertAdjacentHTML(
            'beforeend',
            `<button class="j-joined" data-pc="company:0">${v('gamepad')} ${Ne}</button>`,
          ));
    ui(e, t, !0);
  }
  function _2() {
    if (!U || U.end) return;
    (He.clear(), et());
    let e = U;
    Te(hi(U), $0(U), !1, Ua);
    let t = V('#j-route');
    (pd(Ze(t, 480, 318, 2), U, 480, 318, !0),
      e.quest &&
        (t.onclick = (a) => {
          let i = t.getBoundingClientRect();
          (oa(e, k0((a.clientX - i.left) / i.width, (a.clientY - i.top) / i.height)), Ke());
        }),
      document.documentElement.classList.contains('j-pad') && Jt());
  }
  function Vt() {
    !U ||
      Se() ||
      U.end ||
      (et(),
      He.clear(),
      Te(p('Predah', 'Paused'), m0(U), !0, Ua),
      document.documentElement.classList.contains('j-pad') && Jt());
  }
  function O2() {
    if (Se()) {
      Ke();
      return;
    }
    if (na === 'play' && U) {
      U.end ? (U.quest ? Et() : pi()) : Ba.hidden && !_t(U) ? (Ba.hidden = !1) : Vt();
      return;
    }
    if (na === 'atlas') {
      pi();
      return;
    }
    window.highlands &&
      Te(p('Izađi iz igre?', 'Quit game?'), F('closeDesk', p('Nazad', 'Back')) + ua(), !0);
  }
  function g0() {
    U
      ? ((Me = new br(bd, innerWidth, innerHeight, U)), (Me.zoom = kr), od(Me, U, 0, Fi(), ia))
      : Dd.resize(innerWidth, innerHeight);
  }
  function Ar() {
    U &&
      (He.clear(),
      et(),
      (ze = 0),
      (Ja = performance.now()),
      _t(U)
        ? ((ve.hidden = !1),
          (ve.innerHTML = P0(U)),
          document.documentElement.classList.contains('j-pad') && Jt())
        : ((ve.hidden = !0), ve.replaceChildren(), bd.focus({ preventScroll: !0 })));
  }
  function mi(e) {
    (jd('play'),
      Do(e),
      (U = e),
      (Md = e.now),
      qe && B0.toggleAttribute('data-practice', _e),
      U.quest && (Oe = U.quest.id),
      ut.set('run'),
      (ia = [
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ]),
      g0(),
      ($d = T0(U)),
      $d(He.pads.length),
      Ar());
  }
  function jr(e, t, a, i = !1) {
    if (Pr(K, e, t, a)) {
      if (!i && St(e)) {
        Te(
          p('Započni iznova?', 'Start over?'),
          `<p>${p('Nova igra zamjenjuje sačuvani pokušaj u ovom režimu.', 'Starting again replaces your unfinished run in this mode.')}</p>
      <div class="p-strip">${F('resume:' + e, At, 'primary') + F('replace:' + e + ':' + t + ':' + Number(a), p('Počni iznova', 'Start over'))}</div>`,
          !0,
        );
        return;
      }
      mi(id(K, e, t, a));
    }
  }
  function e4(e) {
    let t = [...K.found],
      a = _e ? [] : t0(K, e);
    if (
      (_e || J0(),
      Re(Zt + (_e ? $i : e.mode), null),
      He.clear(),
      (ze = 0),
      (ve.hidden = !1),
      (ve.innerHTML = b0(
        e,
        K,
        Mt.flatMap((i, r) => (!t[r] && K.found[r] ? [Y(i.name)] : [])),
      )),
      _e)
    ) {
      for (let i of ve.querySelectorAll('[data-pc="continue"], .j-honey')) i.remove();
      V('.j-chapter', ve).textContent = p('Vježba', 'Practice') + ' · Crni kuk';
    }
    ut.finish(e.end === 'won');
    for (let i of a) Wo(i);
    document.documentElement.classList.contains('j-pad') && Jt();
  }
  function I0(e) {
    let [t, a, i, r] = e.split(':'),
      n = Number(a);
    switch (t) {
      case 'practice':
        Pd();
        return;
      case 'home':
        pi();
        return;
      case 'begin': {
        let d = St('campaign');
        d ? mi(d) : Et();
        return;
      }
      case 'campaign':
        Et();
        return;
      case 'pin':
        Et(n);
        return;
      case 'book':
        Et(Math.min(n * 6 + 5, Math.max(n * 6, $t(K))));
        return;
      case 'manual':
      case 'records':
      case 'company':
      case 'challenges':
        ui(t, n || 0);
        return;
      case 'help':
        ui('manual');
        return;
      case 'person':
        ((Li = n), ui('company', Hd));
        return;
      case 'hero': {
        if (Li && K.joined)
          if (n === K.hero) {
            let d = K.second;
            Yr(K, d) && (K.second = n);
          } else di(K, n) && (K.second = n);
        else {
          let d = K.hero;
          Yr(K, n) && n === K.second && (K.second = d);
        }
        aa();
        return;
      }
      case 'join':
        ((K.joined = !K.joined), (Li = 0), aa());
        return;
      case 'weapon':
        be[n] && (Li && K.joined ? (K.reserve = n) : (K.weapon = n), aa());
        return;
      case 'learn':
        wd(K, n) && aa();
        return;
      case 'respec':
        (Wd(K), aa());
        return;
      case 'equip':
        Gd(K, n) && aa();
        return;
      case 'vow':
        ((K.vow = n), aa());
        return;
      case 'play':
      case 'heroic':
        jr('campaign', n, t === 'heroic');
        return;
      case 'mode':
        jr(a, 0, !1);
        return;
      case 'replace':
        jr(a, Number(i), !!Number(r), !0);
        return;
      case 'resume': {
        let d = St(a);
        d && mi(d);
        return;
      }
    }
    if (U)
      switch (t) {
        case 'retry':
          if (_e) return Pd(!0);
          jr(U.mode, Oe, U.elite, !0);
          break;
        case 'continue':
          U.quest && U.end === 'won' && Q[Oe + 1] && Et(Oe + 1);
          break;
        case 'giftPause':
        case 'pause':
          Vt();
          break;
        case 'orders':
          _2();
          break;
        case 'navigate': {
          let d = U.quest ? yt(U) : null;
          (d && oa(U, d), Ke());
          break;
        }
        case 'hide':
          Ba.hidden = !Ba.hidden;
          break;
        case 'closer':
        case 'farther':
        case 'resetZoom':
          if (!Me) return;
          ((Me.zoom = kr =
            k(t === 'resetZoom' ? 1 : kr * (t === 'closer' ? 1.09 : 1 / 1.09), 0.79, 1.25)),
            Re(Zt + 'zoom', kr));
          break;
        case 'cut':
        case 'unleash':
        case 'guard':
          qe && (n === 1 || n === 2) && (He.tap[n - 1].action = t === 'unleash' ? 'weapon' : t);
          break;
        case 'dash':
        case 'call':
          He.tap[n - 1][t] = !0;
          break;
        case 'card': {
          if (kt(U)) {
            if (!Lo(U, n === 0 ? 1 : 2)) return;
          } else if (!O1(U, U.draft[n])) return;
          (U.herald && (Ie('✦ ' + Y(it[U.herald - 1].name)), (U.herald = 0)), Ar());
          break;
        }
        case 'shuffle':
          !kt(U) && e0(U) && Ar();
          break;
      }
  }
  function E0(e) {
    let t = k((e - Ja) / 1e3, 0, 0.102);
    if (((Ja = e), He.poll(e), !document.hidden && !Se())) {
      if (!U) !Fi() && (qe || e - R0 > 32) && (Dd.paint((q2 += t * (qe ? 1 : 1.65))), (R0 = e));
      else if (Me && Q0()) {
        let a = U.hero.travel,
          i = U.shots;
        for (ze += t, ze >= Ot && (ia = He.sample(U, Me)); ze >= Ot && !U.end && !_t(U);) {
          (qe && ze < 2 * Ot && Me.beforeStep?.(U), i0(U, ia[0], ia[1]), (ze -= Ot));
          for (let r of ia) ((r.dash = r.call = !1), qe && (r.action = void 0));
        }
        (m1(ut, U, a),
          (U.events.length = 0),
          U.shots !== i && ut.sample($n, 0.148, { gap: 0.14, rate: 1.13, jitter: 0.06 }),
          qe && Me.beforeStep && (Me.fraction = Math.min(1, ze / Ot)),
          od(Me, U, t, Fi(), ia),
          $d(He.pads.length),
          U.end ? e4(U) : _t(U) ? (ut.chime(), Ar()) : U.now - Md >= 6 && et());
      }
    }
    requestAnimationFrame(E0);
  }
  qo(ut, {
    command: I0,
    suspend: et,
    help: () => ui('manual'),
    language: () => {
      (et(),
        U && !U.end
          ? sessionStorage.setItem(Tr, _e ? $i : U.mode)
          : na === 'atlas' && sessionStorage.setItem(Tr, 'atlas.' + Oe),
        vi());
    },
  });
  window.addEventListener('resize', g0);
  window.addEventListener('blur', Vt);
  qe && window.addEventListener('diorama-lost', Vt);
  document.addEventListener('visibilitychange', () => {
    ((ut.suspended = document.hidden),
      ut.level(),
      document.hidden && (He.clear(), et(), Vt()),
      (Ja = performance.now()));
  });
  var Ra = sessionStorage.getItem(Tr);
  Ra && sessionStorage.removeItem(Tr);
  if (Rr && Ra === $i && kd()) (Pd(), Vt());
  else if (Ra?.startsWith('atlas.')) Et(Number(Ra.split('.')[1]));
  else {
    let e = Ra ? St(Ra) : null;
    e ? (mi(e), Vt()) : pi();
  }
  requestAnimationFrame(E0);
})();
