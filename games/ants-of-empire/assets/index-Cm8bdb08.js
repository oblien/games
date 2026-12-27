import {
  _e, rt, ze, Fe, z, A, H, we, w, Lt, Kr, tn, An, qn, In, Cn, Tn, Vr, Ur, nearestSpot, spacing, restore,
} from './rules.js';
import { near, friends, inTeams, PAIRS, ME, playAs } from './field.js';
import { arabic, names, maps, ages } from './arabic.js';
import { read, write, listen } from './save.js';
import { file } from './files.js';
import { stage } from './stage.js';
import { onPhone } from './screen.js';
import { Room } from './room.js';
import { safe, lobby, lobbyTitle, invitation, crew, cancelling, reason } from './lobby.js';
const Zt = {
  xmlns: 'http://www.w3.org/2000/svg',
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
};
const xt = ([e, r, t]) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', e);
    return (
      Object.keys(r).forEach((a) => {
        n.setAttribute(a, String(r[a]));
      }),
      t?.length &&
        t.forEach((a) => {
          const o = xt(a);
          n.appendChild(o);
        }),
      n
    );
  },
  _t = (e, r = {}) => {
    const n = { ...Zt, ...r };
    return xt(['svg', n, e]);
  };
const Jt = [
  ['path', { d: 'M12 7v14' }],
  [
    'path',
    {
      d: 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z',
    },
  ],
];
const Xt = [['path', { d: 'M20 6 9 17l-5-5' }]];
const er = [
  ['path', { d: 'm17 11-5-5-5 5' }],
  ['path', { d: 'm17 18-5-5-5 5' }],
];
const tr = [
  ['circle', { cx: '12', cy: '12', r: '10' }],
  ['rect', { x: '9', y: '9', width: '6', height: '6', rx: '1' }],
];
const rr = [
  [
    'path',
    {
      d: 'M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528',
    },
  ],
];
const nr = [
  ['path', { d: 'M5 22h14' }],
  ['path', { d: 'M5 2h14' }],
  ['path', { d: 'M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22' }],
  ['path', { d: 'M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2' }],
];
const ar = [
  ['path', { d: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8' }],
  [
    'path',
    {
      d: 'M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    },
  ],
];
const or = [
  ['rect', { width: '18', height: '11', x: '3', y: '11', rx: '2', ry: '2' }],
  ['path', { d: 'M7 11V7a5 5 0 0 1 10 0v4' }],
];
const ir = [
  ['path', { d: 'M8 3H5a2 2 0 0 0-2 2v3' }],
  ['path', { d: 'M21 8V5a2 2 0 0 0-2-2h-3' }],
  ['path', { d: 'M3 16v3a2 2 0 0 0 2 2h3' }],
  ['path', { d: 'M16 21h3a2 2 0 0 0 2-2v-3' }],
];
const sr = [
  ['path', { d: 'M8 3v3a2 2 0 0 1-2 2H3' }],
  ['path', { d: 'M21 8h-3a2 2 0 0 1-2-2V3' }],
  ['path', { d: 'M3 16h3a2 2 0 0 1 2 2v3' }],
  ['path', { d: 'M16 21v-3a2 2 0 0 1 2-2h3' }],
];
const lr = [['path', { d: 'M5 12h14' }]];
const cr = [
  ['path', { d: 'M12 2v20' }],
  ['path', { d: 'm15 19-3 3-3-3' }],
  ['path', { d: 'm19 9 3 3-3 3' }],
  ['path', { d: 'M2 12h20' }],
  ['path', { d: 'm5 9-3 3 3 3' }],
  ['path', { d: 'm9 5 3-3 3 3' }],
];
const ur = [
  ['rect', { x: '14', y: '3', width: '5', height: '18', rx: '1' }],
  ['rect', { x: '5', y: '3', width: '5', height: '18', rx: '1' }],
];
const dr = [
  ['path', { d: 'm14 13-8.381 8.38a1 1 0 0 1-3.001-3L11 9.999' }],
  [
    'path',
    {
      d: 'M15.973 4.027A13 13 0 0 0 5.902 2.373c-1.398.342-1.092 2.158.277 2.601a19.9 19.9 0 0 1 5.822 3.024',
    },
  ],
  [
    'path',
    {
      d: 'M16.001 11.999a19.9 19.9 0 0 1 3.024 5.824c.444 1.369 2.26 1.676 2.603.278A13 13 0 0 0 20 8.069',
    },
  ],
  [
    'path',
    {
      d: 'M18.352 3.352a1.205 1.205 0 0 0-1.704 0l-5.296 5.296a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l5.296-5.296a1.205 1.205 0 0 0 0-1.704z',
    },
  ],
];
const fr = [
  ['path', { d: 'M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z' }],
];
const mr = [
  ['path', { d: 'M5 12h14' }],
  ['path', { d: 'M12 5v14' }],
];
const pr = [
  ['path', { d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' }],
  ['path', { d: 'M3 3v5h5' }],
];
const hr = [
  [
    'path',
    {
      d: 'M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
    },
  ],
  ['path', { d: 'M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7' }],
  ['path', { d: 'M7 3v4a1 1 0 0 0 1 1h7' }],
];
const gr = [
  [
    'path',
    {
      d: 'M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915',
    },
  ],
  ['circle', { cx: '12', cy: '12', r: '3' }],
];
const br = [
  ['circle', { cx: '12', cy: '12', r: '4' }],
  ['path', { d: 'M12 2v2' }],
  ['path', { d: 'M12 20v2' }],
  ['path', { d: 'm4.93 4.93 1.41 1.41' }],
  ['path', { d: 'm17.66 17.66 1.41 1.41' }],
  ['path', { d: 'M2 12h2' }],
  ['path', { d: 'M20 12h2' }],
  ['path', { d: 'm6.34 17.66-1.41 1.41' }],
  ['path', { d: 'm19.07 4.93-1.41 1.41' }],
];
const vr = [
  ['polyline', { points: '14.5 17.5 3 6 3 3 6 3 17.5 14.5' }],
  ['line', { x1: '13', x2: '19', y1: '19', y2: '13' }],
  ['line', { x1: '16', x2: '20', y1: '16', y2: '20' }],
  ['line', { x1: '19', x2: '21', y1: '21', y2: '19' }],
  ['polyline', { points: '14.5 6.5 18 3 21 3 21 6 17.5 9.5' }],
  ['line', { x1: '5', x2: '9', y1: '14', y2: '18' }],
  ['line', { x1: '7', x2: '4', y1: '17', y2: '20' }],
  ['line', { x1: '3', x2: '5', y1: '19', y2: '21' }],
];
const yr = [
  ['circle', { cx: '12', cy: '12', r: '10' }],
  ['circle', { cx: '12', cy: '12', r: '6' }],
  ['circle', { cx: '12', cy: '12', r: '2' }],
];
const kr = [
  [
    'path',
    {
      d: 'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z',
    },
  ],
  ['path', { d: 'M16 9a5 5 0 0 1 0 6' }],
  ['path', { d: 'M19.364 18.364a9 9 0 0 0 0-12.728' }],
];
const wr = [
  [
    'path',
    {
      d: 'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z',
    },
  ],
  ['line', { x1: '22', x2: '16', y1: '9', y2: '15' }],
  ['line', { x1: '16', x2: '22', y1: '9', y2: '15' }],
];
const xr = [
    ['path', { d: 'M18 6 6 18' }],
    ['path', { d: 'm6 6 12 12' }],
  ];
const people = [
  ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }],
  ['circle', { cx: '9', cy: '7', r: '4' }],
  ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }],
  ['path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }],
];
let Q = 'en';
function Mr(e) {
  Q = ['fr', 'ar'].includes(e) ? e : 'en';
  // Arabic shows ages and levels as 1, 2, 3. The game file shares this list.
  mt.splice(0, 4, ...(Q === 'ar' ? ['', '1', '2', '3'] : ['', 'I', 'II', 'III']));
}
// Text in the chosen language. Arabic comes from arabic.js unless it is given here.
function l(e, r, a) {
  return Q === 'fr' ? r : Q === 'ar' ? (a ?? arabic(e)) : e;
}
// Keeps signs such as + in front of a number inside Arabic text.
function signed(e) {
  return Q === 'ar' ? '\u2066' + e + '\u2069' : e;
}
const $r = {
    en: ['Sunfall Glade', 'Moonveil Grove', 'Emberwood'],
    fr: ['Clairière du soir', 'Bois de la lune', 'Forêt de braise'],
    ar: maps,
  },
  Sr = {
    en: ['', 'Founding Age', 'Bloom Age', 'Imperial Age'],
    fr: ['', 'Âge fondateur', 'Âge de floraison', 'Âge impérial'],
    ar: ages,
  },
  Ar = { Easy: 'Facile', Normal: 'Normal', Hard: 'Difficile', Brutal: 'Brutal' },
  je = () => $r[Q],
  $n = (e) => Sr[Q][e],
  zt = (e) => l(e, Ar[e]),
  qr = {
    BookOpen: Jt,
    Settings: gr,
    Swords: vr,
    Maximize: ir,
    Minimize: sr,
    Volume2: kr,
    VolumeX: wr,
    X: xr,
    Pause: ur,
    Play: fr,
    RotateCcw: pr,
    Home: ar,
    Target: yr,
    Flag: rr,
    Move: cr,
    Lock: or,
    Hourglass: nr,
    Check: Xt,
    Save: hr,
    Pickaxe: dr,
    CircleStop: tr,
    Plus: mr,
    Minus: lr,
    Sun: br,
    ChevronsUp: er,
    Users: people,
  },
  Ee = (e, r = 20) =>
    _t(qr[e], { width: r, height: r, 'stroke-width': 1.7, 'aria-hidden': 'true' }).outerHTML,
  B = (e) => document.querySelector(e),
  Mt = (e, r) => {
    e.onclick = (t) => {
      const n = t.target.closest('[data-act]');
      n && !n.hasAttribute('disabled') && (r(n.dataset.act), n.blur());
    };
  },
  Ir = {
    lodge: 'lodge',
    worker: 'worker',
    soldier: 'soldier',
    spitter: 'spitter',
    guardian: 'guardian',
    beetle: 'beetle',
    wasp: 'wasp',
    nest: 'nest',
    nursery: 'nursery',
    barracks: 'barracks',
    farm: 'farm',
    tower: 'tower',
    shrine: 'shrine',
    fence: 'fence',
    gate: 'gate',
    relic: 'relic',
    food: 'food',
    leaf: 'leaf',
    amber: 'amber',
    age: 'crown',
    harvest: 'harvest',
    attack: 'attack',
    armor: 'armor',
    summon: 'summon',
    surge: 'surge',
  },
  Me = (e) => `<img draggable="false" alt="" src="${file(`art/${Ir[e]}.webp`)}">`,
  Cr = (e, r) =>
    ze
      .map((t) => (e[t] ? `<span class="${r && r[t] < e[t] ? 'red' : ''}">${Me(t)} ${e[t]}</span>` : ''))
      .join(''),
  We = ['Easy', 'Normal', 'Hard', 'Brutal'],
  mt = ['', 'I', 'II', 'III'],
  $t = (e) => [Math.floor(e / 60), Math.floor(e % 60)].map((r) => String(r).padStart(2, '0')).join(':'),
  Ke = (e, r, t, n = 21) =>
    `<button class="round" data-act="${e}" aria-label="${t}" data-hint="${t}">${Ee(r, n)}</button>`,
  M = (e, r, t, n = '') =>
    `<button class="action ${n}" data-act="${e}"><i></i><span>${t ? Ee(t, 22) : ''}${r}</span><i></i></button>`,
  nt = '<div class="divider"><b></b></div>',
  St = `<img class="ant" src="${file('mark.svg')}" draggable="false" alt="">`,
  Sn = (e) => `<kbd>${e}</kbd>`,
  Tr = (e, r, t) => Math.max(r, Math.min(t, e)),
  he = read,
  ee = write;
let pt = 0;
function At(e, r = 2400) {
  const t = B('#notice');
  ((t.textContent = e),
    (t.hidden = !1),
    clearTimeout(pt),
    (pt = window.setTimeout(() => (t.hidden = !0), r)));
}
function Lr(e, r) {
  const t = B('#tip');
  ((t.hidden = !1), (t.innerHTML = r));
  const n = e.getBoundingClientRect(),
    a = t.offsetWidth,
    o = t.offsetHeight;
  ((t.style.left = Tr(n.x + (n.width - a) / 2, 8, innerWidth - a - 8) + 'px'),
    (t.style.top = (n.top > o + 14 ? n.top - o - 9 : n.bottom + 9) + 'px'));
}
const $e = () => (B('#tip').hidden = !0),
  Er = () => (document.fullscreenElement ? 'Minimize' : 'Maximize');
async function Pr() {
  try {
    document.fullscreenElement
      ? await document.exitFullscreen()
      : await document.documentElement.requestFullscreen();
  } catch {
    At(l('Use your browser’s full screen command.', 'Activez le plein écran dans votre navigateur.'));
  }
}
const Rr = ['effects', 'horn', 'swords', 'gong', 'wood', 'realm'],
  Br = {
    click: ['effects', 0.81, 0.36, 0.33, 1.1],
    select: ['effects', 8.62, 0.49, 0.42, 1.35],
    order: ['effects', 10.87, 0.42, 0.45, 0.84],
    build: ['effects', 3.08, 0.44, 0.74, 0.5],
    fail: ['effects', 6.43, 0.46, 0.4, 0.45],
    hit: ['swords', 0, 0.35, 0.15, 1.2],
    break: ['swords', 0.47, 0.85, 0.4, 0.64],
    start: ['horn', 0, 3.8, 0.7, 1],
    warn: ['horn', 0, 3.8, 0.9, 1.25],
    win: ['gong', 0, 3, 0.68, 0.85],
    ready: ['gong', 0, 2, 0.26, 1.25],
    magic: ['gong', 0, 3.5, 0.9, 0.65],
  },
  I = {
    music: 48,
    sounds: 72,
    muted: !1,
    scroll: 50,
    edges: !1,
    health: !1,
    quality: 3,
    tips: !0, // ideas for the next step, on a phone
    ...he('prefs', {}),
  },
  qt = () => ee('prefs', { ...I, version: 2 });
// Before version 2 every player had High saved, even if they never chose it.
I.version !== 2 && (I.quality = 3);
let R, ve, ue;
let hush = !1; // the sound is switched off in ONVO's own settings
const It = new Map(),
  ht = new Map();
function Ze() {
  if (!R) return;
  const e = I.muted || hush || document.hidden;
  (ve.gain.setTargetAtTime(e ? 0 : I.music * 0.006, R.currentTime, 0.08),
    ue.gain.setTargetAtTime(e ? 0 : I.sounds * 0.01, R.currentTime, 0.08));
}
async function Hr(e) {
  const r = R;
  try {
    const t = await fetch('audio/' + e + '.mp3').then((a) => a.arrayBuffer()),
      n = await r.decodeAudioData(t);
    if ((It.set(e, n), e === 'wood' || e === 'realm')) {
      const a = r.createBufferSource(),
        o = r.createGain();
      ((a.buffer = n),
        (a.loop = !0),
        (o.gain.value = e === 'wood' ? 5 : 1),
        a.connect(o),
        o.connect(e === 'wood' ? ue : ve),
        a.start());
    }
  } catch (t) {
    console.warn('Audio unavailable', e, t);
  }
}
function Ct() {
  if (!R && window.AudioContext)
    try {
      ((R = new AudioContext()),
        (ve = R.createGain()),
        (ve.gain.value = 0),
        ve.connect(R.destination),
        (ue = R.createGain()),
        (ue.gain.value = 0),
        ue.connect(R.destination),
        Ze(),
        Rr.forEach(Hr),
        document.addEventListener('visibilitychange', Ze));
    } catch {
      return;
    }
  R?.state === 'suspended' && R.resume();
}
function Tt() {
  (qt(), Ze());
}
// The sound of a wasp is made here, without a file.
function buzz(e) {
  const r = R.currentTime;
  if (r - (ht.get('buzz') ?? -9) < 0.7) return;
  ht.set('buzz', r);
  const t = R.createOscillator(),
    n = R.createOscillator(),
    a = R.createGain(),
    o = R.createBiquadFilter(),
    i = R.createGain();
  ((t.type = 'sawtooth'),
    (t.frequency.value = 150 + Math.random() * 25),
    (n.frequency.value = 11),
    (a.gain.value = 13),
    (o.type = 'lowpass'),
    (o.frequency.value = 850),
    i.gain.setValueAtTime(0, r),
    i.gain.linearRampToValueAtTime(0.1 * e, r + 0.09),
    i.gain.setValueAtTime(0.1 * e, r + 0.35),
    i.gain.linearRampToValueAtTime(0, r + 0.62),
    n.connect(a).connect(t.frequency),
    t.connect(o).connect(i).connect(ue));
  for (const u of [t, n]) (u.start(r), u.stop(r + 0.65));
}
// `always` also sounds while the person looks at another page, to call them back.
function ke(e, r = 1, always = !1) {
  if (!R || I.muted || hush || (document.hidden && !always)) return;
  if (e === 'buzz') return buzz(r);
  const t = R,
    [n, a, o, i, u] = Br[e],
    s = It.get(n);
  if (!s) return;
  const f = e === 'hit' ? 0.16 : e === 'warn' ? 12 : e === 'ready' ? 1.5 : e === 'break' ? 0.45 : 0.06;
  if (t.currentTime - (ht.get(e) ?? -30) < f) return;
  ht.set(e, t.currentTime);
  const c = t.createBufferSource(),
    d = t.createGain();
  ((c.buffer = s), (c.playbackRate.value = u * (0.965 + Math.random() * 0.07)));
  const m = t.currentTime,
    h = m + o / c.playbackRate.value;
  // The sounds of a hidden page are turned down, so this one goes around that.
  const loud = document.hidden ? I.sounds * 0.01 : 1;
  (d.gain.setValueAtTime(i * r * loud, m),
    d.gain.setValueAtTime(i * r * loud, h - 0.04),
    d.gain.linearRampToValueAtTime(0, h),
    c.connect(d),
    d.connect(document.hidden ? R.destination : ue),
    c.start(m, a, o));
}
const Re = {
    worker: {
      name: 'Ouvrière',
      desc: 'Récolte de la nourriture, des feuilles et de l’ambre. Construit et répare les bâtiments de la colonie.',
    },
    soldier: {
      name: 'Soldat',
      desc: 'Rapide au corps à corps. Encerclez les cracheuses ennemies et protégez vos ouvrières.',
    },
    spitter: {
      name: 'Cracheuse d’acide',
      desc: 'Projette de l’acide depuis la deuxième ligne. Vulnérable au corps à corps.',
    },
    guardian: {
      name: 'Gardienne',
      desc: 'Sa carapace la protège et ses mandibules frappent plusieurs ennemis à la fois.',
    },
    beetle: {
      name: 'Scarabée de siège',
      desc: 'Un véritable bélier vivant. Inflige le triple de dégâts aux bâtiments.',
    },
    wasp: {
      name: 'Guêpe',
      desc: 'Survole clôtures, arbres et eau pour piquer ce qu’elles protègent. En l’air, seules les tours, les cracheuses et les guêpes l’atteignent. 6 au maximum.',
    },
    nest: {
      name: 'Nid de la reine',
      desc: 'Le cœur de votre colonie. Il forme les ouvrières, stocke les ressources et tire des épines. Protégez-le à tout prix.',
    },
    nursery: {
      name: 'Nurserie',
      desc: 'Abrite 12 fourmis de plus et reçoit les récoltes des ouvrières. La colonie peut compter jusqu’à 84 unités.',
    },
    barracks: {
      name: 'Caserne',
      desc: 'Formez des soldats, des cracheuses d’acide et des gardiennes pour défendre la colonie ou passer à l’attaque. Les guêpes arrivent à l’Âge III.',
    },
    farm: {
      name: 'Ferme à champignons',
      desc: 'La culture des champignons fournit 2,4 unités de nourriture par seconde.',
    },
    tower: {
      name: 'Tour d’épines',
      desc: 'Tire automatiquement des épines sur les ennemis à proximité.',
    },
    shrine: {
      name: 'Sanctuaire',
      desc: 'Débloque les pouvoirs royaux et les améliorations militaires. À l’âge III, formez-y des scarabées de siège.',
    },
    lodge: {
      name: 'Refuge arboricole',
      desc: 'À construire sur un arbre ou une souche. Produit 1,6 feuille par seconde, reçoit les récoltes et révèle les alentours.',
    },
    fence: {
      name: 'Clôture',
      desc: 'Ralentit l’ennemi devant votre colonie jusqu’à ce qu’il la brise. Vos fourmis passent par la porte. Trois niveaux.',
    },
    gate: {
      name: 'Porte',
      desc: 'S’ouvre pour vos fourmis et reste fermée aux ennemis.',
    },
    food: {
      name: 'Nourriture',
      desc: 'Envoyez des ouvrières récolter de quoi former des unités et passer à l’âge suivant.',
    },
    leaf: {
      name: 'Feuilles',
      desc: 'Récoltez des feuilles pour construire des bâtiments et renforcer votre armée.',
    },
    amber: {
      name: 'Ambre',
      desc: 'Récoltez de l’ambre pour utiliser les pouvoirs royaux, former des troupes et financer la recherche.',
    },
    relic: {
      name: 'Relique solaire',
      desc: 'Gardez vos troupes à proximité pendant 8 secondes sans ennemi dans la zone. La relique révèle les alentours et fournit 1,5 unité d’ambre par seconde.',
    },
    harvest: {
      name: 'Coupe-feuilles',
      desc: 'Les ouvrières transportent 50 % de ressources en plus à chaque trajet.',
    },
    attack: {
      name: 'Mandibules dentelées',
      desc: 'Vos fourmis et vos scarabées infligent 25 % de dégâts supplémentaires.',
    },
    armor: {
      name: 'Carapaces renforcées',
      desc: 'Vos fourmis et vos scarabées subissent 20 % de dégâts en moins.',
    },
    age: {
      name: 'Passer à l’âge II',
      desc: 'Débloque les gardiennes, le sanctuaire, les pouvoirs royaux et les améliorations militaires.',
    },
    imperial: {
      name: 'Passer à l’âge III',
      desc: 'Vous pouvez désormais former des guêpes à la caserne et des scarabées de siège permanents au sanctuaire.',
    },
    surge: {
      name: 'Élan royal',
      desc: 'Les unités alliées proches récupèrent 50 % de leurs points de vie maximum. Leur vitesse et leurs dégâts augmentent pendant 18 secondes.',
    },
    summon: {
      name: 'Invocation du scarabée',
      desc: 'Invoquez un scarabée de siège pendant 50 secondes à un endroit visible.',
    },
  },
  yt = new Map();
function Oe(e, r = 1) {
  const t = w(e, r);
  if (Q === 'en') return t;
  let o = yt.get(t);
  o || yt.set(t, (o = {}));
  let n = o[Q];
  if (!n) {
    const a = e === 'age' && r >= 2 ? 'imperial' : e;
    n = o[Q] = { ...t, ...(Q === 'ar' ? { name: names[a][0], desc: names[a][1] } : Re[a]) };
  }
  return n;
}
const oe = new Map([
  ['Not enough food', 'Pas assez de nourriture'],
  ['Not enough leaves', 'Pas assez de feuilles'],
  ['Not enough amber', 'Pas assez d’ambre'],
  ['You already have a nest', 'Vous avez déjà un nid'],
  ['Choose a tree or stump', 'Choisissez un arbre ou une souche'],
  ['Explore this area first', 'Explorez d’abord cette zone'],
  ['This trunk already has a lodge', 'Ce tronc abrite déjà un refuge'],
  ['Too close to the map edge', 'Trop près du bord de la carte'],
  ['Terrain in the way', 'Le terrain bloque la construction'],
  ['Leave more space between buildings and resources', 'Éloignez-vous des bâtiments et des ressources'],
  ['Enemy in the way', 'Un ennemi bloque le passage'],
  ['Finish construction first', 'Terminez d’abord la construction'],
  ['Cannot train this here', 'Formation impossible ici'],
  ['Queue full', 'File d’attente pleine'],
  ['Colony limit reached', 'Population maximale atteinte'],
  [
    'Build another nursery for more population',
    'Construisez une autre nurserie pour agrandir la colonie',
  ],
  ['Already researched', 'Recherche déjà effectuée'],
  ['Already queued', 'Déjà dans la file d’attente'],
  ['Build a shrine first', 'Construisez d’abord un sanctuaire'],
  ['This building cannot be upgraded', 'Ce bâtiment ne peut pas être amélioré'],
  ['Maximum level reached', 'Niveau maximal atteint'],
  ['Upgrade already in progress', 'Amélioration déjà en cours'],
  ['No upgrade in progress', 'Aucune amélioration en cours'],
  ['Choose a visible location', 'Choisissez un endroit visible'],
  ['Target your own troops', 'Ciblez vos propres troupes'],
  ['Choose open ground', 'Choisissez un terrain dégagé'],
  ['Battle is over', 'La bataille est terminée'],
  ['Outside the battlefield', 'Hors du champ de bataille'],
  ['Select your own building', 'Sélectionnez un de vos bâtiments'],
  ['Only unfinished buildings can be cancelled', 'Vous ne pouvez annuler qu’une construction en cours'],
  ['Queue item is no longer available', 'Cet élément a quitté la file d’attente'],
  ['Select a worker first', 'Sélectionnez d’abord une ouvrière'],
  ['Select a unit or training building', 'Sélectionnez une unité ou un bâtiment de formation'],
  ['Build a barracks first', 'Construisez d’abord une caserne'],
  ['Train soldiers at your barracks', 'Formez des soldats à la caserne'],
  ['Your nest is under attack!', 'Votre nid est attaqué !'],
  ['Your colony is under attack!', 'Votre colonie est attaquée !'],
  ['Wasps are flying to your colony!', 'Des guêpes volent vers votre colonie !'],
  ['Your ally is sending help!', 'Votre alliée envoie de l’aide !'],
  ['Your ally is joining your attack!', 'Votre alliée se joint à votre attaque !'],
  ['The nest of your ally is under attack!', 'Le nid de votre alliée est attaqué !'],
  ['Your ally captured the Sun Relic. +1.5 amber per second', 'Votre alliée a pris la relique solaire. +1,5 unité d’ambre par seconde'],
  ['Your ally has fallen!', 'Votre alliée est tombée !'],
  ['Your nest has fallen. Your ally fights on!', 'Votre nid est tombé. Votre alliée continue le combat !'],
  ['Your nest has fallen', 'Votre nid est tombé'],
  ['Only 6 wasps per colony', '6 guêpes au maximum par colonie'],
  ['Scouts report a fence around the rival nest!', 'Vos éclaireuses signalent une clôture autour du nid ennemi !'],
  ['The enemy is at your fence!', 'L’ennemi attaque votre clôture !'],
  ['The enemy broke your fence!', 'L’ennemi a percé votre clôture !'],
  ['The fence is in good shape', 'La clôture est en bon état'],
  ['Draw a line on free ground', 'Tracez une ligne sur un sol libre'],
  ['Select your fence first', 'Sélectionnez d’abord votre clôture'],
  ['Train workers at your nest', 'Formez des ouvrières au nid'],
  ['Too close to the enemy', 'Trop près de l’ennemi'],
  [
    'Sun Relic captured. +1.5 amber per second',
    'Relique solaire capturée. +1,5 unité d’ambre par seconde',
  ],
  ['The rival colony seized the Sun Relic', 'La colonie rivale a pris la relique solaire'],
  [
    'Scouts report a rival war party approaching!',
    'Vos éclaireuses signalent l’approche de troupes ennemies !',
  ],
]);
for (const e of ['II', 'III'])
  (oe.set('Requires Age ' + e, 'Nécessite l’âge ' + e),
    oe.set('Your colony reached Age ' + e, 'Votre colonie passe à l’âge ' + e),
    oe.set('Your ally reached Age ' + e, 'Votre alliée passe à l’âge ' + e),
    oe.set('The rival colony reached Age ' + e, 'La colonie rivale passe à l’âge ' + e));
for (const [e, r] of [['red', 'rouge'], ['violet', 'violette'], ['white', 'blanche']]) {
  const t = 'The ' + e + ' colony',
    n = 'La colonie ' + r;
  (oe.set(t + ' seized the Sun Relic', n + ' a pris la relique solaire'),
    oe.set(t + ' has fallen!', n + ' est tombée !'),
    oe.set(t + ' has fallen. Well done!', n + ' est tombée. Bravo !'));
  for (const a of ['II', 'III']) oe.set(t + ' reached Age ' + a, n + ' passe à l’âge ' + a);
}
for (const e of rt) {
  if (e === 'gate') continue;
  const r = e === 'nest' || e === 'shrine' || e === 'lodge';
  oe.set(w(e).name + ' complete', Re[e].name + (r ? ' terminé' : ' terminée'));
  for (const t of ['II', 'III'])
    oe.set(w(e).name + ' reached level ' + t, Re[e].name + ' · Niveau ' + t + ' atteint');
}
for (const e of ['harvest', 'attack', 'armor'])
  oe.set(w(e).name + ' researched', 'Recherche terminée · ' + Re[e].name);
function Ln(e) {
  if (Q === 'en') return e;
  if (Q === 'ar') return e && arabic(e);
  const r = /^Ready in (\d+)s$/.exec(e);
  return r ? 'Disponible dans ' + r[1] + ' s' : (oe.get(e) ?? e);
}
function gn(e, r, t = 0) {
  const phone = onPhone(),
    n = [
      l('The colony', 'La colonie'),
      l('War & powers', 'Combat et pouvoirs'),
      l('Controls', 'Commandes'),
      l('Upgrades', 'Améliorations'),
    ],
    a = (s, f, c) => `<div class="guideItem">${Me(s)}<p><b>${f}</b> ${c}</p></div>`,
    o =
      a(
        'nest',
        l('Defend your queen.', 'Défendez votre reine.'),
        l(
          'Your teal colony starts in the southwest. Destroy the red Queen’s Nest to win. With four colonies you fight alone against everyone, or two against two with the white colony as your ally. Select your nest to train more workers.',
          'Votre colonie turquoise se trouve au sud-ouest. Détruisez le Nid de la reine rouge pour gagner. À quatre colonies, vous jouez seul contre toutes, ou à deux contre deux avec la colonie blanche pour alliée. Sélectionnez votre nid pour former des ouvrières.',
        ),
      ) +
      // Rooms are there on ONVO only.
      (room
        ? a(
            'age',
            l('Play with friends.', 'Jouez entre amis.'),
            l(
              'Open a room from the main menu and invite up to three friends. Everyone chooses a colony and the host starts the battle. The host keeps the game open, because the battle runs through that device.',
              'Ouvrez une salle depuis le menu principal et invitez un à trois amis. Chacun choisit une colonie et l’hôte lance la bataille. L’hôte garde le jeu ouvert, car la bataille passe par son appareil.',
            ),
          )
        : '') +
      a(
        'worker',
        l('Grow your colony.', 'Développez votre colonie.'),
        phone ? l(
          'Six workers start gathering. Tap Workers and send one more to food, leaves or amber. Food trains ants, leaves make buildings, and amber is for powers and research.',
          'Six ouvrières récoltent déjà. Touchez Ouvrières et envoyez-en une de plus vers la nourriture, les feuilles ou l’ambre. La nourriture forme des fourmis, les feuilles servent à bâtir, l’ambre aux pouvoirs et à la recherche.',
        ) : l(
          'Six workers start gathering. Select a worker and right-click strawberries for food, leaves for buildings or amber for powers and research.',
          'Six ouvrières récoltent déjà des ressources. Sélectionnez-en une et faites un clic droit sur les fraises pour la nourriture, les feuilles pour les bâtiments ou l’ambre pour les pouvoirs et la recherche.',
        ),
      ) +
      a(
        'nursery',
        l('Build a nursery.', 'Construisez une nurserie.'),
        phone ? l(
          'Tap Build and choose the nursery. Drag it to a green place and press Build here. A nursery houses 12 ants and takes deliveries. Tap a damaged or unfinished building to send a worker there.',
          'Touchez Construire et choisissez la nurserie. Faites-la glisser sur le sol vert, puis touchez Construire ici. Elle abrite 12 fourmis et reçoit les récoltes. Touchez un bâtiment abîmé ou inachevé pour y envoyer une ouvrière.',
        ) : l(
          'Select workers, choose a building, then click open ground. A nursery houses 12 ants and takes deliveries. Right-click a damaged or unfinished building to repair or help.',
          'Sélectionnez des ouvrières, choisissez un bâtiment et cliquez sur un terrain libre. La nurserie abrite 12 fourmis et reçoit les récoltes. Un clic droit sur un bâtiment permet de le réparer ou de le terminer.',
        ),
      ) +
      a(
        'lodge',
        l('Build up the trees.', 'Installez-vous dans les arbres.'),
        phone ? l(
          'Tap Build and choose the lodge. It stands on a glowing trunk, makes leaves, sees far and takes deliveries.',
          'Touchez Construire et choisissez le refuge. Il se place sur un tronc lumineux, produit des feuilles, voit loin et reçoit les récoltes.',
        ) : l(
          'Pick a worker and choose Lodge. Build on a highlighted trunk to gain leaves, vision and another drop-off point. Hold Shift to queue more buildings.',
          'Sélectionnez une ouvrière, puis Refuge. Sur un tronc en surbrillance, le refuge arboricole produit des feuilles, étend votre champ de vision et reçoit les récoltes. Maintenez Maj pour enchaîner les constructions.',
        ),
      ) +
      a(
        'farm',
        l('Secure your income.', 'Assurez vos réserves.'),
        l(
          'Fungus farms grow food automatically. Research Leafcutters at the nest to carry more. Use several workers to build faster.',
          'Les fermes à champignons produisent de la nourriture en continu. Au nid, lancez la recherche Coupe-feuilles pour transporter plus. Affectez plusieurs ouvrières à un chantier pour le terminer plus vite.',
        ),
      ),
    i =
      a(
        'soldier',
        l('Raise an army.', 'Levez une armée.'),
        phone ? l(
          'Tap Train for soldiers and acid spitters, which shoot from far away. Tap Army and then Attack the enemy, or tap any place on the map to send them there. Come home calls them back. Thorn towers guard your base.',
          'Touchez Former pour des soldats et des cracheuses d’acide, qui tirent de loin. Touchez Armée puis Attaquer l’ennemi, ou un endroit de la carte pour les y envoyer. Au nid les rappelle. Les tours d’épines gardent votre base.',
        ) : l(
          'Train soldiers and ranged acid spitters at your barracks. Right-click the ground with a barracks selected to set a rally point. Add thorn towers to guard your base.',
          'Formez des soldats et des cracheuses d’acide à la caserne. Ces dernières attaquent à distance. Sélectionnez la caserne et faites un clic droit au sol pour fixer un point de ralliement. Protégez votre base avec des tours d’épines.',
        ),
      ) +
      a(
        'fence',
        l('Build a fence.', 'Construisez une clôture.'),
        phone ? l(
          'Tap Build and choose the fence. The game offers a line that closes the way to your colony, or drag on the ground to draw your own. Your ants walk through the gate. Enemies must break it, so keep fighters behind it. Tap a section to repair or upgrade the whole fence.',
          'Touchez Construire et choisissez la clôture. Le jeu propose un tracé qui ferme l’accès à votre colonie, ou faites glisser sur le sol pour tracer le vôtre. Vos fourmis passent par la porte. L’ennemi doit la briser : gardez des soldats derrière. Touchez une section pour réparer ou améliorer toute la clôture.',
        ) : l(
          'Select a worker and choose Fence. The game offers a line that closes the way to your colony, or drag on the ground to draw your own. Your ants walk through the gate. Enemies must break it, so keep fighters behind it. Select a section to repair or upgrade the whole fence. The rival builds one too.',
          'Sélectionnez une ouvrière puis Clôture. Le jeu propose un tracé qui ferme l’accès à votre colonie, ou faites glisser sur le sol pour tracer le vôtre. Vos fourmis passent par la porte. L’ennemi doit la briser : gardez des soldats derrière. Sélectionnez une section pour réparer ou améliorer toute la clôture. L’ennemi en construit une aussi.',
        ),
      ) +
      a(
        'relic',
        l('Claim the Sun Relic.', 'Emparez-vous de la Relique solaire.'),
        l(
          'Hold the center with soldiers for eight uncontested seconds. You gain vision and a steady supply of amber. The enemy can take it back.',
          'Tenez le centre avec vos soldats pendant huit secondes sans présence ennemie. La relique étend votre champ de vision et fournit de l’ambre en continu. L’ennemi peut la reprendre.',
        ),
      ) +
      a(
        'shrine',
        l('Advance through three ages.', 'Traversez trois âges.'),
        l(
          'Advance at your nest. Age II unlocks guardians and the shrine. Build one to research armor and attack upgrades, heal your ants with Royal Surge or summon a beetle.',
          'Passez à l’âge suivant au nid. L’Âge II débloque les gardiennes et le sanctuaire. Construisez-en un pour améliorer l’armure et l’attaque, soigner vos fourmis avec l’Élan royal ou invoquer un scarabée.',
        ),
      ) +
      a(
        'beetle',
        l('Break their defenses.', 'Percez les défenses adverses.'),
        l(
          'In Age III you can train permanent siege beetles at the shrine. Escort them with soldiers to the red nest.',
          'À l’Âge III, formez des scarabées de siège permanents au sanctuaire. Faites-les escorter par des soldats jusqu’au nid rouge.',
        ),
      ) +
      a(
        'wasp',
        l('Attack from the air.', 'Attaquez par les airs.'),
        l(
          'In Age III your barracks trains wasps, real friends of some ants. They fly over fences, trees and water. Towers, spitters and other wasps hit them in the air. Soldiers can only bite them while they sting. The rival sends wasps too, so keep a tower near your farms.',
          'À l’Âge III, la caserne forme des guêpes, de vraies alliées de certaines fourmis. Elles survolent clôtures, arbres et eau. Les tours, les cracheuses et les autres guêpes les touchent en l’air. Les soldats ne les mordent que lorsqu’elles piquent. L’ennemi en envoie aussi : gardez une tour près de vos fermes.',
        ),
      ),
    u = phone ? [
      [l('Drag', 'Glisser'), l('Move the map', 'Déplacer la carte')],
      [l('Two fingers', 'Deux doigts'), l('Zoom in and out', 'Zoomer')],
      [l('Tap', 'Toucher'), l('Select an ant or a building', 'Sélectionner une fourmi ou un bâtiment')],
      [l('Tap the map', 'Toucher la carte'), l('Send the selected ants there. Fighters attack on the way.', 'Y envoyer les fourmis choisies. Les combattantes attaquent en chemin.')],
      [l('Tap twice', 'Toucher deux fois'), l('Select all ants of this kind on the screen', 'Sélectionner toutes les fourmis de ce type à l’écran')],
      [l('Hold, then drag', 'Appui long puis glisser'), l('Draw a box to select part of your army', 'Encadrez une partie de votre armée')],
      [l('Small map', 'Mini-carte'), l('Tap it to look at another place', 'Touchez-la pour voir un autre endroit')],
      [l('Build', 'Construire'), l('All buildings. A worker goes there by itself.', 'Tous les bâtiments. Une ouvrière s’y rend seule.')],
      [l('Train', 'Former'), l('All ants and improvements', 'Toutes les fourmis et les améliorations')],
      [l('Workers', 'Ouvrières'), l('Who gathers what', 'Qui récolte quoi')],
      [l('Army', 'Armée'), l('Select all fighters. Tap again to see where they are.', 'Sélectionner toutes les combattantes. Touchez encore pour les voir.')],
    ] : [
      [
        l('Left click', 'Clic gauche'),
        l('Select an ant or a building', 'Sélectionner une fourmi ou un bâtiment'),
      ],
      [
        l('Hold left and drag', 'Clic gauche maintenu puis glisser'),
        l('Move the map', 'Déplacer la carte'),
      ],
      [
        l('Hold right and drag', 'Clic droit maintenu puis glisser'),
        l('Draw a box to select part of your army', 'Encadrez une partie de votre armée'),
      ],
      [
        l('Shift + click', 'Maj + clic'),
        l('Add to selection or remove', 'Ajouter ou retirer une unité'),
      ],
      [
        l('Double click', 'Double-clic'),
        l('Select visible units of that type', 'Sélectionner les unités visibles du même type'),
      ],
      [
        l('Right click', 'Clic droit'),
        l(
          'Move, attack, harvest, repair or set rally',
          'Se déplacer, attaquer, récolter, réparer ou fixer le ralliement',
        ),
      ],
      [
        l('Tap A, then click', 'A puis clic'),
        l(
          'Send selected troops to fight along the way.',
          'Appuyez brièvement pour attaquer en chemin avec vos troupes (Q sur AZERTY).',
        ),
      ],
      [
        l('W A S D / arrows', 'WASD / flèches'),
        l(
          'Pan the camera. With troops selected, hold A to pan left.',
          'Déplacer la caméra (ZQSD sur AZERTY). Avec l’armée, maintenez A ou Q pour aller à gauche.',
        ),
      ],
      [
        l('Scroll / middle drag', 'Molette / clic molette maintenu'),
        l('Zoom / pan', 'Zoomer / déplacer la caméra'),
      ],
      [l('Space / H', 'Espace / H'), l('Go to your nest', 'Revenir au nid')],
      [
        'Z / B',
        l(
          'Select worker / go to barracks',
          'Sélectionner une ouvrière (W sur AZERTY) / rejoindre la caserne',
        ),
      ],
      [
        '. / F',
        l('Find idle worker / select army', 'Trouver une ouvrière libre / sélectionner l’armée'),
      ],
      ['U', l('Upgrade selected building', 'Améliorer le bâtiment sélectionné')],
      [
        l('Ctrl or ⌘ + 1–9', 'Ctrl ou ⌘ + 1–9'),
        l('Assign a control group', 'Attribuer un numéro au groupe'),
      ],
      [
        l('1–9 / double tap', '1–9 / double appui'),
        l('Recall group / jump to group', 'Sélectionner le groupe / le rejoindre'),
      ],
      [
        l('Esc / P', 'Échap / P'),
        l('Cancel order or open pause menu', 'Annuler un ordre ou ouvrir le menu de pause'),
      ],
      [
        l('Touch', 'Écran tactile'),
        l(
          'Tap to select, then tap a target or empty ground. Drag to pan and pinch to zoom.',
          'Touchez une unité, puis une cible ou le sol. Faites glisser le doigt pour déplacer la caméra et pincez pour zoomer.',
        ),
      ],
      [
        l('Hold, then drag', 'Appui long puis glisser'),
        l('Draw a box to select part of your army', 'Encadrez une partie de votre armée'),
      ],
      [
        l('Half / Squad buttons', 'Boutons Moitié / Escouade'),
        l(
          'Split the selected ants in two, or save them as a squad with its own button.',
          'Coupez la sélection en deux ou enregistrez-la comme escouade avec son propre bouton.',
        ),
      ],
    ];
  return `<div class="choices">${n.map((s, f) => `<button data-act="tab-${f}" aria-pressed="${f === e}">${s}</button>`).join('')}</div>
 <div class="guideContent">${e === 0 ? o : e === 1 ? i : e === 3 ? bn(t) : u.map(([s, f]) => `<p class="binding"><b>${s}</b><span>${f}</span></p>`).join('')}</div>
 ${M('back', r ? l('Back', 'Retour') : l('Got it', 'Compris'), void 0, 'primary')}`;
}
const kt = ['tower', 'fence', 'nursery', 'barracks', 'farm', 'lodge', 'shrine'];
function bn(e) {
  const r = kt[e] ?? 'tower',
    t = Oe(r),
    n = l('Level ', 'Niveau '),
    a = kt
      .map(
        (s, f) =>
          `<button data-act="compare-${f}" aria-pressed="${s === r}" aria-label="${Oe(s).name}" data-hint="${Oe(s).name}">${Me(s)}</button>`,
      )
      .join(''),
    o = {
      fence: l(
        'Prices are for one section. The whole fence is upgraded together, and it stands during the work.',
        'Les prix sont pour une section. Toute la clôture est améliorée d’un coup et reste debout pendant les travaux.',
      ),
      tower: l(
        'Towers keep firing during upgrades. Fortify the approach the enemy uses most.',
        'Les tours continuent à tirer pendant les travaux. Renforcez le chemin le plus emprunté par l’ennemi.',
      ),
      barracks: l(
        'Training pauses during the upgrade. Queued soldiers benefit from the new speed.',
        'La formation est suspendue pendant les travaux. Les soldats en attente profitent ensuite du gain de vitesse.',
      ),
      nursery: l(
        'Expand your colony without using more ground. The colony limit stays at 84, or 60 in a battle of four.',
        'Gagnez des places sans occuper de terrain supplémentaire. La limite reste de 84 fourmis, ou 60 à quatre colonies.',
      ),
      farm: l(
        'The farm keeps producing food while you upgrade it.',
        'La ferme continue de produire de la nourriture pendant les travaux.',
      ),
      lodge: l(
        'Each lodge produces leaves, reveals the area and accepts deliveries.',
        'Chaque refuge produit des feuilles, révèle les environs et reçoit les récoltes.',
      ),
      shrine: l(
        'Upgraded shrines heal nearby allies. Only the strongest effect applies. Research and training pause during upgrades.',
        'Les sanctuaires améliorés soignent les alliés proches. Seul le plus puissant agit. Recherche et formation sont suspendues pendant les travaux.',
      ),
    },
    i = (s) => String(s).replace('.', l('.', ',')),
    u = [t, ..._e[r]]
      .map(({ cost: s, time: f, age: c }, d) => {
        const m = z(r, d + 1),
          h = {
            fence: l('Gate: ', 'Porte : ') + z('gate', d + 1).hp + ' ' + l('HP', 'PV'),
            tower: l(
              m.damage + ' damage · ' + i(m.range) + ' range',
              m.damage + ' dégâts · Portée ' + i(m.range),
            ),
            barracks: l('Training speed ', 'Formation ') + i(m.training) + '×',
            nursery: m.capacity + l(' places', ' places', ' مكانًا'),
            farm: signed('+' + i(m.food)) + l(' food/s', ' nourriture/s'),
            lodge: signed('+' + i(m.leaf)) + l(' leaves/s · Vision ', ' feuille/s · Vision ') + m.vision,
            shrine: l('Healing ', 'Soins ') + m.healing + l(' HP/s', ' PV/s'),
          }[r];
        return `<div><b>${n}${mt[d + 1]}</b><strong>${h}</strong><span>${m.hp} ${l('HP', 'PV')} · ${l('Age ', 'Âge ')}${mt[c]} · ${f}${l('s', 's', ' ث')}</span><div class="costs">${Cr(s)}</div></div>`;
      })
      .join('');
  return `<section class="atlas">
  <p>${l('Advance at the nest to unlock each level. Select a finished building and choose <b>Upgrade</b> or press <b>U</b>. Cancel to recover unused resources.', 'Changez d’âge au nid pour débloquer chaque niveau. Sélectionnez un bâtiment terminé et choisissez <b>Améliorer</b> ou appuyez sur <b>U</b>. Annulez pour récupérer les ressources non utilisées.')}</p>
  <div class="blueprints">${a}</div>
  <div aria-live="polite">
    <h3>${t.name}</h3>
    <img class="level-art" width="1152" height="368" src="${file(`art/tiers-${r}.webp`)}" alt="${t.name} · I, II, III">
    <div class="tier-stats">${u}</div>
    <p>${o[r]}</p>
  </div></section>`;
}
function vn(e, r) {
  const t = matchMedia('(pointer: coarse)').matches,
    // On a phone this card only says what the battle is about. The rest is learned by doing
    // it: phone.js then points at one button after the other.
    n = onPhone() ? [
      {
        topic: 'nest',
        title: l('Protect your queen', 'Protégez votre reine'),
        text: inTeams(e.state)
          ? l('This is your <b>nest</b>. The white colony is your <b>ally</b>. Destroy the <strong>red and violet nests</strong> to win. The four big buttons are all you need.', 'Voici votre <b>nid</b>. La colonie blanche est votre <b>alliée</b>. Détruisez les <strong>nids rouge et violet</strong> pour gagner. Les quatre grands boutons suffisent.')
          : e.state.sides.length > 2
            ? l('This is your <b>nest</b>. Three colonies fight you and each other. The <strong>last nest standing</strong> wins. The four big buttons are all you need.', 'Voici votre <b>nid</b>. Trois colonies vous combattent et se battent entre elles. Le <strong>dernier nid debout</strong> gagne. Les quatre grands boutons suffisent.')
            : l('This is your <b>nest</b>. Destroy the <strong>red nest</strong> to win. The four big buttons are all you need.', 'Voici votre <b>nid</b>. Détruisez le <strong>nid rouge</strong> pour gagner. Les quatre grands boutons suffisent.'),
      },
    ] : [
      {
        topic: 'nest',
        title: l('Protect your queen', 'Protégez votre reine'),
        text: inTeams(e.state) ? l(
          'Defend your <b>teal nest</b>. The white colony is your <b>ally</b>. Destroy the <strong>red and violet nests</strong> together to win. Select your nest to train workers or advance to the next age.',
          'Défendez votre <b>nid turquoise</b>. La colonie blanche est votre <b>alliée</b>. Détruisez ensemble les <strong>nids rouge et violet</strong> pour gagner. Sélectionnez votre nid pour former des ouvrières ou changer d’âge.',
        ) : e.state.sides.length > 2 ? l(
          'Defend your <b>teal nest</b>. Three rival colonies fight you and each other, and the <strong>last nest standing</strong> wins. Select your nest to train workers or advance to the next age.',
          'Défendez votre <b>nid turquoise</b>. Trois colonies rivales vous combattent et se battent entre elles : le <strong>dernier nid debout</strong> gagne. Sélectionnez votre nid pour former des ouvrières ou changer d’âge.',
        ) : l(
          'Defend your <b>teal nest</b> and destroy the <strong>red nest</strong> to win. Select your nest to train workers or advance to the next age.',
          'Sélectionnez votre <b>nid turquoise</b> pour former des ouvrières ou changer d’âge. Défendez-le et détruisez le <strong>nid rouge</strong> pour gagner.',
        ),
        select: e.nest,
      },
      {
        topic: 'worker',
        title: l('Gather supplies', 'Les ressources'),
        text: l(
          'Six workers start gathering. ' +
            (t
              ? 'Tap a worker, then tap a resource.'
              : 'Select a worker, then right-click a resource.') +
            ' <b>Food</b> trains ants, <b>leaves</b> fund buildings, and <b>amber</b> fuels powers.',
          (t
            ? 'Touchez une ouvrière, puis une ressource.'
            : 'Sélectionnez une ouvrière et faites un clic droit sur une ressource.') +
            ' La <b>nourriture</b> sert à former des unités, les <b>feuilles</b> à bâtir et l’<b>ambre</b> à lancer des pouvoirs.',
        ),
        select: e.workers[0],
      },
      {
        topic: 'farm',
        title: l('Grow your colony', 'Bâtir la colonie'),
        text: l(
          'Select a worker, choose <b>Farm</b>, then ' +
            (t ? 'tap' : 'click') +
            ' open ground for food. A <b>Nursery</b> adds 12 places. From Age II, select a building to <b>upgrade</b> it.',
          'Sélectionnez une ouvrière, puis <b>Ferme</b>. ' +
            (t ? 'Touchez' : 'Cliquez sur') +
            ' un terrain libre. Une <b>Nurserie</b> ajoute 12 places. Dès l’âge II, sélectionnez un bâtiment pour l’<b>améliorer</b>.',
        ),
        select: e.workers[0],
      },
      {
        topic: 'soldier',
        title: l('Lead the attack', 'Menez l’attaque'),
        text: l(
          'Train soldiers at the <b>Barracks</b>. ' +
            (t
              ? 'The soldier shortcut above the toolbar selects your army. Tap <b>Attack</b>, then the <strong>red diamond</strong> on the map.'
              : 'Press <b>F</b> to select your army. Tap <b>A</b>, then click the <strong>red diamond</strong> on the minimap to fight your way there.'),
          'Formez des soldats à la <b>Caserne</b>. ' +
            (t
              ? 'Touchez le raccourci du soldat pour choisir l’armée, puis <b>Attaque</b> et le <strong>losange rouge</strong> de la carte.'
              : 'Sélectionnez l’armée avec <b>F</b>. Appuyez brièvement sur <b>A</b> (Q sur AZERTY), puis cliquez sur le <strong>losange rouge</strong> de la mini-carte pour attaquer en chemin.'),
        ),
        select: e.state.entities.find((m) => m.team === ME && m.kind === 'barracks'),
      },
    ];
  e.suspend();
  const a = e.selected,
    o = document.createElement('dialog');
  o.className = 'tutorial';
  const i = l('Quick tutorial', 'Tutoriel');
  (o.setAttribute('aria-label', i),
    (o.innerHTML = `<div class="trim lesson">
    <div class="lesson-top"><span>${i} <span id="lesson-index"></span></span>
      <button id="skip" aria-label="${l('Skip tutorial', 'Passer le tutoriel')}">${l('Skip', 'Passer')} ${Ee('X', 17)}</button>
    </div>
    <div id="lesson-body" aria-live="polite" aria-atomic="true"></div>
    <div class="lesson-nav">
      <span id="frozen">${Ee('Pause', 14)} ${l('Battle paused', 'Jeu en pause')}</span>
      <button id="previous">${l('Back', 'Retour')}</button>
      ${M('next', l('Next', 'Suivant'), void 0, 'primary')}
    </div>
  </div>`),
    document.body.append(o));
  const u = o.querySelector('[data-act="next"]'),
    s = o.querySelector('#previous'),
    f = o.querySelector('#skip');
  let c = 0,
    learn = !1;
  function d(m) {
    if (m >= n.length) {
      ((learn = !0), o.close());
      return;
    }
    if (m < 0) return;
    c = m;
    const { topic: h, title: g, text: y, select: k } = n[c];
    ((o.querySelector('#lesson-index').textContent = n.length > 1 ? `${c + 1} / ${n.length}` : ''),
      (o.querySelector('#lesson-body').innerHTML =
        `<div class="lesson-heading">${Me(h)}<h2>${g}</h2></div><p>${y}</p>`),
      (s.hidden = c === 0),
      (o.querySelector('#frozen').hidden = !s.hidden),
      (u.querySelector('span').textContent =
        n.length === 1 ? l('Show me', 'Montrez-moi') : c === n.length - 1 ? l('Play', 'Jouer') : l('Next', 'Suivant')),
      (e.selected = k ? [k] : []),
      (e.preview = {
        highlight: h === 'worker' ? e.world.visible.find((E) => E.kind === 'food') : void 0,
        placement: h === 'farm' && k ? e.world.place('farm', near(e.state, 0, 32, 71)) : void 0,
      }),
      e.hud.refresh(!0),
      (e.hud.root.dataset.lesson = h),
      u.focus({ preventScroll: !0 }));
  }
  ((f.onclick = () => o.close()),
    (u.onclick = () => d(c + 1)),
    (s.onclick = () => d(c - 1)),
    (o.onkeydown = (m) => {
      (m.key === 'ArrowRight' || m.key === 'ArrowLeft') &&
        (m.preventDefault(), m.repeat || d(c + (m.key === 'ArrowRight' ? 1 : -1)));
    }),
    (o.onclick = () => ke('click')),
    (o.onclose = () => {
      (o.remove(),
        delete e.hud.root.dataset.lesson,
        (e.preview = void 0),
        (e.selected = a),
        (e.paused = !1),
        e.resume(),
        r(),
        learn && e.hud.teach?.());
    }),
    (u.autofocus = !0),
    d(0),
    o.showModal());
}
const et = B('#title'),
  lt = B('.menu'),
  tt = B('#world'),
  j = B('#modal'),
  ct = 'match1';
let Ve = !he('tutorialSeen', !1),
  b,
  room, // the room with friends, on ONVO only
  $ = '',
  de = he('map', 1),
  X = he('difficulty', 'Normal'),
  Y = he(ct, null),
  // A new battle: 2 is you against one, 4 is all against all, 22 is two against two.
  players = [4, 22].find((e) => e === he('players', 2)) ?? 2,
  ae = !1,
  Be = 0;
const yn = () => [
  l(
    'A slower rival gives you time to expand and fortify.',
    'Vous avez le temps de bâtir et de fortifier votre colonie.',
  ),
  l(
    'A steady rival balances growth, raids and defense.',
    'L’adversaire alterne expansion, raids et défense.',
  ),
  l(
    'An aggressive rival builds quickly and strikes early.',
    'L’adversaire se développe vite et attaque tôt.',
  ),
  l(
    'Relentless attacks and a powerful enemy economy.',
    'L’ennemi dispose de vastes ressources et attaque sans relâche.',
  ),
];
function Dt(e) {
  (Mr(e),
    (document.documentElement.lang = Q),
    (document.documentElement.dir = Q === 'ar' ? 'rtl' : 'ltr'),
    (B('meta[name="description"]').content = l(
      'A miniature world at war. Build a forest kingdom, command your colony and defend the queen in this 3D real-time strategy game.',
      'Bâtissez un royaume dans la forêt, commandez votre colonie et défendez la reine dans ce jeu de stratégie en temps réel en 3D.',
    )),
    B('#field').setAttribute('aria-label', l('Battlefield', 'Champ de bataille')));
}
function Ot() {
  return `<div class="languages" role="group" aria-label="${l('Language', 'Langue')}">
    <button lang="en" data-act="language-en" aria-pressed="${Q === 'en'}">English</button>
    <button lang="fr" data-act="language-fr" aria-pressed="${Q === 'fr'}">Français</button>
    <button lang="ar" data-act="language-ar" aria-pressed="${Q === 'ar'}">العربية</button>
  </div>`;
}
const kn =
    '<h1 lang="en" aria-label="Ants of Empire"><span class="logo-top">Ants</span><em><b></b>of<b></b></em><span class="logo-bottom">Empire</span></h1>',
  wt =
    '<svg viewBox="0 0 135 38" class="branch" fill="currentColor"><path d="M1 22Q43 24 68 19Q104 13 134 32Q102 15 71 20Q41 26 1 22M103 20Q92 20 85 6Q96 17 103 20M111 22Q95 9 86 0Q105 6 111 22M123 26Q113 11 104 8Q119 9 123 26M98 21Q87 20 79 31Q92 31 98 21M113 25Q101 23 95 35Q108 32 113 25M123 29Q115 29 111 37Q120 37 123 29M73 19Q61 10 54 11Q58 22 73 19M60 22Q48 23 44 31Q57 29 60 22M83 19Q80 13 70 11Q72 20 83 19"/></svg>',
  wn = `<div class="crest">${wt}${St}${wt}</div>`,
  xn = '<u></u>'.repeat(4);
function me(e = !0) {
  ((tt.hidden = !0),
    (et.hidden = !1),
    ($ = ''),
    (j.hidden = !0),
    j.replaceChildren(),
    $e(),
    (lt.innerHTML = `<aside class="tools">${Ot()}${Ke('mute', I.muted ? 'VolumeX' : 'Volume2', I.muted ? l('Enable sound', 'Activer le son') : l('Mute sound', 'Couper le son'))}${Ke('full', Er(), l('Full screen', 'Plein écran'))}</aside>
 <div class="mast${e ? '' : ' ready'}">${wn}${kn}${Q === 'ar' ? '<p class="subtitle">إمبراطورية النمل</p>' : ''}
 <nav>${room?.inside ? '' : `${Y ? M('continue', l('Continue', 'Continuer'), 'Play', 'primary') : ''}${M('new', l('New Skirmish', 'Nouvelle partie'), 'Swords', Y ? '' : 'primary')}`}
 ${room ? M('friends', room.inside ? l('Back to the Room', 'Retour à la salle') : l('Play with Friends', 'Jouer entre amis'), 'Users', room.inside ? 'primary' : '') : ''}
 ${M('guide', l('How to Play', 'Comment jouer'), 'BookOpen')}${M('prefs', l('Settings', 'Paramètres'), 'Settings')}</nav>
 ${nt}</div>`));
}
B('.pollen').innerHTML = Array.from(
  { length: 48 },
  () =>
    `<i style="left:${Math.random() * 100}%;top:${Math.random() * 120}%;--t:${Math.random() * 15 + 8}s;--d:-${Math.random() * 20}s;--s:${Math.random() * 2 + 1}px"></i>`,
).join('');
function Ut(e) {
  return `<div class="choices">${We.map((r, t) => `<button data-act="diff-${t}" aria-pressed="${e === r}">${zt(r)}</button>`).join('')}</div>
  <p class="diffnote">${yn()[We.indexOf(e)]}</p>`;
}
function te(e, r, t, n = '') {
  ($e(),
    b && (b.paused = !0),
    ($ = e),
    (j.hidden = !1),
    (j.innerHTML = `<div class="panel ${n}" role="dialog" aria-modal="true" aria-label="${r}">${xn}${e === 'over' || e === 'loading' || e === 'clash' || e === 'alone' ? '' : Ke('back', 'X', l('Close', 'Fermer'), 18)}
 <div class="panelInner"><h2>${r}</h2>${nt}${t}</div></div>`));
}
function Ue() {
  te(
    'new',
    l('New Skirmish', 'Nouvelle partie'),
    `<h3>${l('Battlefield', 'Champ de bataille')}</h3>
 <div class="maps">${je()
   .map(
     (e, r) =>
       `<button data-act="map-${r + 1}" aria-pressed="${de === r + 1}"><img alt="" src="${file(`art/map-${r + 1}.webp`)}"><span>${e}</span></button>`,
   )
   .join('')}</div>
 <h3>${l('Colonies', 'Colonies')}</h3><div class="choices players">${[2, 22, 4].map((e) => `<button data-act="players-${e}" aria-pressed="${players === e}">${e === 2 ? l('You against one', 'Un contre un') : e === 4 ? l('All against all', 'Chacune pour soi') : l('Two against two', 'Deux contre deux')}</button>`).join('')}</div>
 <p class="diffnote">${players === 2 ? l('A small map with one rival.', 'Une petite carte et une seule rivale.') : players === 22 ? l('A big map. You and the white colony against red and violet.', 'Une grande carte. Vous et la colonie blanche contre la rouge et la violette.') : l('A big map with three rivals. Everyone fights everyone.', 'Une grande carte et trois rivales. Chacune pour soi.')}</p>
 <h3>${l('Enemy difficulty', 'Niveau de l’adversaire')}</h3>${Ut(X)}
 <label class="tutorial-toggle"><input type="checkbox" id="tutorial-toggle" ${Ve ? 'checked' : ''}> ${l('Show quick tutorial', 'Afficher le tutoriel rapide')}</label>
 ${Y ? `<p class="dim">${l('Starting a new battle replaces your saved game.', 'Une nouvelle partie remplacera votre sauvegarde.')}</p>` : ''}
 <div class="stay">${M('start', l('Start Battle', 'Au combat'), 'Swords', 'primary')}</div>`,
    'setup',
  );
}
function fe() {
  if (!b) return;
  b.suspend();
  if (b.net) return together();
  const e = b.state;
  (te(
    'pause',
    l('Game Paused', 'Jeu en pause'),
    `<p>${je()[e.seed - 1]} &nbsp; ◆ &nbsp; ${$t(e.time)}</p>
 <h3>${l('Enemy difficulty', 'Niveau de l’adversaire')}</h3>${Ut(e.difficulty)}
 <nav>${M('back', l('Resume', 'Reprendre'), 'Play', 'primary')}
 <div class="pair">${M('guide', l('How to Play', 'Comment jouer'), 'BookOpen')}${M('prefs', l('Settings', 'Paramètres'), 'Settings')}</div>
 <div class="pair">${M('restart', l('Restart', 'Recommencer'), 'RotateCcw')}${M('home', l('Save & Exit', 'Sauver et quitter'), 'Save')}</div></nav>`,
    'pause',
  ),
    pe());
}
function Le(e = 0) {
  te('guide', l('How to Play', 'Comment jouer'), gn(Be, !!b, e), 'guide');
}
function Ge() {
  const e = (t, n) =>
      `<label class="pref">${n}<input type="range" min="0" max="100" step="1" value="${I[t]}" data-range="${t}"><output>${I[t]}</output></label>`,
    r = (t, n) =>
      `<label class="pref">${n}<input type="checkbox" data-toggle="${t}" ${I[t] ? 'checked' : ''}></label>`;
  te(
    'prefs',
    l('Settings', 'Paramètres'),
    `<div class="pref">${l('Language', 'Langue')}${Ot()}</div>
 ${e('music', l('Music', 'Musique'))}${e('sounds', l('Sound effects', 'Effets sonores'))}${r('muted', l('Mute audio', 'Couper le son'))}${nt}
 ${e('scroll', l('Pan speed', 'Vitesse de la caméra'))}${onPhone() ? r('tips', l('Show ideas for the next step', 'Proposer la prochaine étape')) : r('edges', l('Pan at screen edges', 'Défilement en bord d’écran'))}${r('health', l('Always show health bars', 'Toujours afficher les barres de vie'))}
 <h3>${l('Picture quality', 'Qualité d’image')}</h3><div class="choices">${[l('Auto', 'Auto'), l('Low', 'Basse'), l('Standard', 'Standard'), l('High', 'Haute')].map((t, n) => `<button data-act="quality-${[3, 0, 1, 2][n]}" aria-pressed="${I.quality === [3, 0, 1, 2][n]}">${t}</button>`).join('')}</div>
 ${M('back', l('Done', 'Valider'), 'Check', 'primary')}`,
    'prefs',
  );
}
j.oninput = (e) => {
  const r = e.target;
  if (r.id === 'tutorial-toggle') {
    Ve = r.checked;
    return;
  }
  const t = r.dataset.range,
    n = r.dataset.toggle;
  (t && ((I[t] = +r.value), (r.nextElementSibling.textContent = r.value)),
    n && (I[n] = r.checked),
    Tt());
};
function zn(e) {
  if (b?.net) return togetherOver(e);
  const won = friends(e, e.winner, ME);
  ((Y = null),
    ee(ct, null),
    ke(won ? 'win' : 'warn'),
    te(
      'over',
      won ? l('Victory', 'Victoire') : l('Defeat', 'Défaite'),
      `<div class="finalicon">${Me(won ? 'age' : 'soldier')}</div>
 <p>${inTeams(e) ? (won ? l('Both enemy nests have fallen. You and your ally win!', 'Les deux nids ennemis sont tombés. Vous gagnez avec votre alliée !') : l('Your nest and the nest of your ally have fallen.', 'Votre nid et celui de votre alliée sont tombés.')) : e.sides.length > 2 ? (won ? l('Yours is the last colony standing. The forest is yours.', 'Votre colonie est la dernière debout. La forêt est à vous.') : l('Your queen has fallen. The other colonies fight on.', 'Votre reine est tombée. Les autres colonies continuent le combat.')) : won ? (ME ? l('Yours is the last colony standing. The forest is yours.', 'Votre colonie est la dernière debout. La forêt est à vous.') : l('The red nest has fallen. The forest is yours.', 'Le nid rouge est tombé. La forêt est à vous.')) : ME ? winner(e) : l('Your queen has fallen. The red colony prevails.', 'Votre reine est tombée. La colonie rouge l’emporte.')}</p>
 <p class="gold">${je()[e.seed - 1]} &nbsp; ◆ &nbsp; ${zt(e.difficulty)}</p><p>${$t(e.time)} &nbsp; ◆ &nbsp; ${e.sides[ME].kills} ${e.sides[ME].kills === 1 ? l('enemy defeated', 'ennemi vaincu') : l('enemies defeated', 'ennemis vaincus')}</p>
 ${M('again', l('Play Again', 'Rejouer'), 'RotateCcw', 'primary')}${M('home', l('Main Menu', 'Menu principal'), 'Home')}`,
    ));
}
function pe(routine) {
  return !b || b.net || b.state.winner !== void 0 || ae || $ === 'tutorial'
    ? !0
    : ((Y = b.snapshot()), ee(ct, Y, routine === !0));
}
// ONVO found a battle from another device. The player chooses, nobody else.
let settle;
async function twoBattles(other) {
  for (;;) {
    while (ae || $ === 'tutorial' || b?.net || room?.inside) await new Promise((ok) => setTimeout(ok, 500));
    b?.suspend();
    te(
      'clash',
      l('Two saved battles', 'Deux parties sauvegardées'),
      `<p>${l('Another device saved this battle. Keep yours or take the other one?', 'Un autre appareil a sauvegardé cette partie. Garder la vôtre ou prendre l’autre ?')}</p>
 <p class="gold">${je()[other.state.seed - 1]} &nbsp; ◆ &nbsp; ${zt(other.state.difficulty)} &nbsp; ◆ &nbsp; ${$t(other.state.time)}</p>
 ${M('keep-0', l('Keep mine', 'Garder la mienne'), 'Check', 'primary')}${M('keep-1', l('Take the other', 'Prendre l’autre'), 'Save')}`,
    );
    // There is no answer when a room opens now. Then the question comes again after the room.
    const answer = await new Promise((ok) => (settle = ok));
    if (answer) return answer;
  }
}
listen(twoBattles, (what) => {
  if (what === 'other') {
    Y = he(ct, null);
    b?.net || (b?.destroy(), (b = void 0), me(!1));
  } else if (what === 'late') {
    // ONVO answered after the menu was already on the screen.
    if (b || ae) return;
    (Object.assign(I, he('prefs', {})), Dt(he('language', Q)), (Y = he(ct, null)), (Ve = !he('tutorialSeen', !1)));
    ((de = he('map', de)), (X = he('difficulty', X)), (players = [4, 22].find((e) => e === he('players', players)) ?? 2));
    ((myName = he('name', myName)), room?.rename(myName));
    $ || me(!1);
  } else At(l('This battle could not be saved.', 'Cette partie n’a pas pu être sauvegardée.'), 6e3);
});
function ut() {
  if (!($ === 'over' || $ === 'loading' || $ === 'clash' || $ === 'alone')) {
    if (!b) {
      // From every other page of the menu a person in a room comes back to the room.
      room?.inside && $ !== 'room' ? friendsPage() : me();
      return;
    }
    $ === 'pause'
      ? ((j.hidden = !0), j.replaceChildren(), ($ = ''), (b.paused = !1), b.resume(), $e())
      : fe();
  }
}
// `e` is a saved battle, `r` shows the tutorial, `net` is a battle with friends.
async function Ye(e, r = !1, net) {
  if (ae) return;
  ae = !0;
  playAs(net ? net.me : (e?.me ?? 0));
  const t = net ? net.state : e ? restore(e.state) : tn(de, X, Math.min(players, 4), players === 22 ? PAIRS : void 0);
  // Fetch the map picture while the battle is still being prepared.
  new Image().src = 'art/radar-' + t.seed + (t.sides.length > 2 ? '-4' : '') + '.webp';
  te(
    'loading',
    je()[t.seed - 1],
    `${net ? crew(room, l) : ''}<div class="loading">${St}</div><p>${l('Gathering the colony…', 'Rassemblement de la colonie…')}</p>`,
  );
  try {
    const late = new Promise((a, o) => setTimeout(() => o(new Error('The battle screen did not load')), 6e4)),
      n = await Promise.race([stage, late]);
    (await new Promise((a) => requestAnimationFrame(() => requestAnimationFrame(a))),
      b?.destroy(),
      (b = void 0),
      (tt.hidden = !1),
      (b = new n(
        t,
        {
          pause: fe,
          finish: zn,
          guide: () => {
            ((Be = 0), b?.suspend(), Le());
          },
          difficulty: fe,
          speed: () => (room.host ? room.nextSpeed() : At(l('Only the host changes the speed.', 'Seul l’hôte change la vitesse.'))),
          autosave: pe,
          who: whoPlays,
        },
        e,
        net,
      )),
      await b.prepare());
    // The room may have closed in the meantime.
    if (net && room.battle !== net) return togetherGone();
    (b.start(),
      (et.hidden = !0),
      (j.hidden = !0),
      j.replaceChildren(),
      ($ = ''));
    if (net) return (net.show(), ke('start'));
    ((de = t.seed),
      (X = t.difficulty),
      ee('map', de),
      ee('difficulty', X),
      (ae = !1),
      pe(),
      r
        ? (($ = 'tutorial'),
          vn(b, () => {
            (($ = ''), document.hidden ? fe() : ke('start'));
          }))
        : ke('start'),
      e || ((Ve = !1), ee('tutorialSeen', !0)));
  } catch (n) {
    (console.error(n),
      (tt.hidden = !0),
      (et.hidden = !1),
      (b = void 0),
      net && room.leave(),
      te(
        'error',
        l('Battlefield unavailable', 'Champ de bataille indisponible'),
        `<p>${l('Enable WebGL 2 and hardware acceleration in your browser, then reload the game.', 'Activez WebGL 2 et l’accélération matérielle dans votre navigateur, puis rechargez le jeu.')}</p>${M('back', l('Back', 'Retour'))}`,
      ));
  } finally {
    ae = !1;
  }
}
function Mn() {
  ((I.muted = !I.muted), Tt(), b || me(!1));
}
function He(e) {
  if (ae) return;
  $e();
  const [r, t] = e.split('-'),
    n = Number(t);
  // The friends are waiting, so nobody starts a battle alone in a room.
  if (room?.inside && ['new', 'start', 'continue', 'again'].includes(r)) return friendsPage();
  switch (r) {
    case 'language': {
      if (Q === t) break;
      const a = $ === 'prefs';
      (Dt(t),
        ee('language', Q),
        (B('#notice').hidden = !0),
        b ? b.hud.relocalize() : me(!1),
        a && Ge(),
        (a ? j : lt).querySelector('.languages [aria-pressed="true"]')?.focus({ preventScroll: !0 }));
      break;
    }
    case 'new':
      Ue();
      break;
    case 'map':
      ((de = n), Ue());
      break;
    case 'players':
      ((players = n), ee('players', n), Ue());
      break;
    case 'diff':
      ((X = We[n]), ee('difficulty', X), b ? ((b.state.difficulty = X), fe()) : Ue());
      break;
    case 'start':
      Ye(void 0, Ve);
      break;
    case 'continue':
      Y && Ye(Y);
      break;
    case 'guide':
      ((Be = 0), Le());
      break;
    case 'prefs':
      Ge();
      break;
    case 'quality':
      ((I.quality = n), qt(), b?.resize(), Ge());
      break;
    case 'tab':
      ((Be = n), Le());
      break;
    case 'compare': {
      const a = B('.panelInner').scrollTop;
      (Le(n),
        (B('.panelInner').scrollTop = a),
        B('.blueprints [aria-pressed="true"]').focus({ preventScroll: !0 }));
      break;
    }
    case 'mute':
      Mn();
      break;
    case 'full':
      Pr();
      break;
    case 'back':
      ut();
      break;
    case 'friends':
      friendsPage();
      break;
    case 'invite':
      openRoom();
      break;
    case 'cancelroom':
      (cancelPage(), openRoom());
      break;
    case 'sit':
      room.sit(n);
      break;
    case 'roommap':
      room.set({ map: n });
      break;
    case 'roommode':
      room.set({ players: n });
      break;
    case 'swap':
      room.swap(n);
      break;
    case 'roomdiff':
      room.set({ difficulty: We[n] });
      break;
    case 'roomstart':
      room.start();
      break;
    case 'quit':
      quitPage();
      break;
    case 'roomback':
      leaveBattle();
      break;
    case 'alone':
      (b.goAlone(), ($ = ''), (j.hidden = !0), j.replaceChildren(), (b.paused = !1), b.resume(), pe());
      break;
    case 'keep':
      (settle?.(n ? 'other' : 'mine'), (settle = void 0), n || (b ? fe() : me(!1)));
      break;
    case 'restart':
      te(
        'restart',
        l('Restart Battle?', 'Recommencer la partie ?'),
        `<p>${l('Your current progress will be lost.', 'Vous perdrez votre progression dans cette partie.')}</p>${M('again', l('Restart', 'Recommencer'), 'RotateCcw', 'primary')}${M('back', l('Cancel', 'Annuler'))}`,
      );
      break;
    case 'again':
      (b && ((X = b.state.difficulty), (de = b.state.seed), (players = inTeams(b.state) ? 22 : b.state.sides.length)), Ye());
      break;
    case 'home':
      (pe() ||
        At(l('Save available in this tab only', 'Sauvegarde disponible uniquement dans cet onglet')),
        b?.destroy(),
        (b = void 0),
        me());
      break;
  }
}
Mt(lt, He);
Mt(j, He);
j.addEventListener('click', (e) => {
  e.target === j && ut();
});
document.addEventListener('fullscreenchange', () => {
  !b && !$ && me();
});
document.addEventListener(
  'keydown',
  (e) => {
    $ === 'tutorial' ||
      e.repeat ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      (Ct(),
      e.key === 'Escape' || (e.code === 'KeyP' && $ === 'pause')
        ? $ && (ut(), e.stopImmediatePropagation())
        : e.key === 'Enter' &&
          !(e.target instanceof HTMLButtonElement) &&
          ($ === 'new' ? He('start') : !$ && !b && He(room?.inside ? 'friends' : Y ? 'continue' : 'new')));
  },
  !0,
);
document.addEventListener('pointerdown', Ct, { once: !0 });
document.addEventListener(
  'click',
  (e) => {
    e.target.closest('button') && !b && ke('click');
  },
  !0,
);
document.addEventListener('pointerover', (e) => {
  const r = e.target.closest('[data-hint]');
  r && e.pointerType !== 'touch' && Lr(r, r.dataset.hint);
});
document.addEventListener('pointerout', (e) => {
  e.target.closest('[data-hint],[data-tip],[data-upgrade]') && $e();
});
document.addEventListener('visibilitychange', () => {
  document.hidden && b && !b.net && !$ && !ae && fe();
});
// In a frame, focus moves away when the player opens an ONVO panel.
window.parent !== window && window.addEventListener('blur', () => b && !b.net && !$ && !ae && fe());
window.addEventListener('pagehide', pe);
setInterval(() => pe(!0), 1e4);
// The first visit follows the browser when it is set to Arabic.
Dt(he('language', navigator.language.startsWith('ar') ? 'ar' : 'en'));
// The browser refuses full screen inside ONVO, which has a button of its own.
document.fullscreenEnabled || document.documentElement.classList.add('noFull');
me();

/* ---- Friends ---- */

// Without this ONVO does not pass on what the others send. See index.html.
const deaf = () => !window.onvoMail?.mounted;
const tools = () => ({ l, button: M, maps: je(), level: zt, deaf: deaf() });
// What the others call this person. ONVO gives only a label such as "Player F296" for
// somebody with an account, so the page of the room has a field for a name.
let myName = he('name', ''),
  nameTimer = 0;
document.addEventListener('input', (e) => {
  if (e.target.id !== 'myname') return;
  myName = e.target.value.slice(0, 24);
  clearTimeout(nameTimer);
  nameTimer = setTimeout(() => (room.rename(myName), ee('name', myName)), 500);
});
document.addEventListener('keydown', (e) => e.target.id === 'myname' && e.key === 'Enter' && e.target.blur());
// Who plays a colony, for the names in the battle. `last` stays when somebody leaves.
const lastNames = [];
function whoPlays(team) {
  const p = room?.inside && room.people[team];
  if (!p) return { bot: !0 };
  p.bot || (lastNames[team] = p.name);
  return { name: p.name, last: lastNames[team], bot: p.bot };
}
// The room, or how to get one. Drawn again whenever something in the room changes.
let drawn = '';
function friendsPage() {
  const title = room.inside ? lobbyTitle(room, l) : l('Play with Friends', 'Jouer entre amis'),
    page = room.inside ? lobby(room, tools()) : invitation(tools());
  if ($ === 'room' && title + page === drawn) return;
  const top = $ === 'room' ? B('.panelInner').scrollTop : 0,
    field = document.activeElement?.id === 'myname' && document.activeElement,
    at = field && [field.selectionStart, field.selectionEnd];
  (te('room', title, page, 'setup room'), (drawn = title + page), (B('.panelInner').scrollTop = top));
  const next = B('#myname');
  if (!next) return;
  next.value = myName;
  // Somebody is typing a name while the page changes.
  field && (next.focus({ preventScroll: !0 }), next.setSelectionRange(...at));
}
// A game cannot close a room by itself. ONVO's panel has the button for it.
function cancelPage() {
  te('cancel', room.host ? l('Cancel the Game?', 'Annuler la partie ?') : l('Leave the Game?', 'Quitter la partie ?'), cancelling(room, tools()));
}
// ONVO has the page where people make a room, invite others and leave again.
function openRoom() {
  if (room.game.openRoom) room.game.openRoom();
  else At(l('Open a room with the ONVO buttons around the game.', 'Ouvrez une salle avec les boutons ONVO autour du jeu.'), 5e3);
}
// The menu of a battle with friends. It cannot stop the battle for the others.
function together() {
  te(
    'pause',
    l('Battle Menu', 'Menu de la bataille'),
    `${crew(room, l)}<p>${l('The battle goes on while this menu is open.', 'La bataille continue pendant que ce menu est ouvert.')}</p>
 <nav>${M('back', l('Resume', 'Reprendre'), 'Play', 'primary')}
 <div class="pair">${M('guide', l('How to Play', 'Comment jouer'), 'BookOpen')}${M('prefs', l('Settings', 'Paramètres'), 'Settings')}</div>
 <div class="pair">${M('invite', l('Invite Friends', 'Inviter des amis'), 'Users')}${M('quit', room.host ? l('End Battle', 'Terminer') : l('Leave Battle', 'Quitter'), 'X')}</div></nav>`,
    'pause',
  );
}
function quitPage() {
  te(
    'quit',
    room.host ? l('End the Battle?', 'Terminer la bataille ?') : l('Leave the Battle?', 'Quitter la bataille ?'),
    `<p>${room.host ? l('You are the host, so the battle ends for everyone.', 'Vous êtes l’hôte : la bataille se termine pour tout le monde.') : l('A bot takes over your colony. You can come back while the battle is running.', 'Un robot prend votre colonie. Vous pouvez revenir tant que la bataille dure.')}</p>
 ${M('roomback', room.host ? l('End Battle', 'Terminer') : l('Leave Battle', 'Quitter'), 'X', 'primary')}${M('back', l('Cancel', 'Annuler'))}`,
  );
}
const winner = (e) =>
  [l('The teal colony wins.', 'La colonie turquoise gagne.'), l('The red colony wins.', 'La colonie rouge gagne.'), l('The violet colony wins.', 'La colonie violette gagne.'), l('The white colony wins.', 'La colonie blanche gagne.')][e.winner];
function togetherOver(e) {
  const won = friends(e, e.winner, ME);
  ke(won ? 'win' : 'warn');
  // One against one: who was it?
  const rival = whoPlays(ME ? 0 : 1).last,
    text =
      e.sides.length === 2 && rival
        ? (won ? l('You defeated {}. The forest is yours.', 'Vous avez vaincu {}. La forêt est à vous.') : l('{} has won this battle.', '{} a gagné cette bataille.')).replace('{}', () => `<bdi>${safe(rival)}</bdi>`)
        : '';
  te(
    'over',
    won ? l('Victory', 'Victoire') : l('Defeat', 'Défaite'),
    `<div class="finalicon">${Me(won ? 'age' : 'soldier')}</div>
 <p>${text || (inTeams(e) ? (won ? l('Both enemy nests have fallen. You and your ally win!', 'Les deux nids ennemis sont tombés. Vous gagnez avec votre alliée !') : l('Your nest and the nest of your ally have fallen.', 'Votre nid et celui de votre alliée sont tombés.')) : won ? l('Yours is the last colony standing. The forest is yours.', 'Votre colonie est la dernière debout. La forêt est à vous.') : winner(e))}</p>
 <p class="gold">${je()[e.seed - 1]} &nbsp; ◆ &nbsp; ${$t(e.time)} &nbsp; ◆ &nbsp; ${e.sides[ME].kills} ${e.sides[ME].kills === 1 ? l('enemy defeated', 'ennemi vaincu') : l('enemies defeated', 'ennemis vaincus')}</p>
 ${M('roomback', l('Back to the Room', 'Retour à la salle'), 'Users', 'primary')}`,
  );
}
// Closes the battle on this device and shows the room again.
function togetherGone() {
  (b?.destroy(), (b = void 0), (ae = !1), playAs(0), me(!1), room.inside && friendsPage());
}
let quiet = !1; // this person has closed the battle, so there is nothing to tell
function leaveBattle() {
  ((quiet = !0), room.leave(), (quiet = !1), togetherGone());
}
async function showBattle(net) {
  const now = () => room.battle === net;
  // Another battle may just be loading, and a single one is saved first.
  while (ae) await new Promise((ok) => setTimeout(ok, 100));
  if (!now()) return;
  (pe(), b?.destroy(), (b = void 0));
  // The host without a colony keeps the battle for the others and sees the room.
  if (net.me === void 0) return (net.show(), togetherGone());
  (me(!1), te('loading', je()[room.table.map - 1], `${crew(room, l)}<div class="loading">${St}</div><p>${l('Gathering the colony…', 'Rassemblement de la colonie…')}</p>`));
  await net.arrived;
  if (now()) await Ye(void 0, !1, net);
}
// The line at the top that tells why the battle waits.
function say(text) {
  const link = B('#link');
  if (link.textContent !== text) ((link.textContent = text), (link.hidden = !text));
}
let beatAt = 0;
const friendsView = {
  // A person can come into a room at any moment, also with ONVO's own buttons. A single battle
  // is saved and closed. It can go on after the room.
  enter() {
    if (ae) return; // the battle is just loading, and beat() closes it then
    (pe(), document.querySelector('dialog.tutorial')?.remove(), settle?.(), (settle = void 0), togetherGone());
  },
  draw() {
    if ($ === 'room') friendsPage();
    else if (($ === 'pause' || $ === 'loading') && B('#modal .crew')) B('#modal .crew').outerHTML = crew(room, l);
  },
  // Somebody has come into the room, or has gone.
  came(name) {
    const who = '\u2068' + (name ?? l('Player', 'Joueur')) + '\u2069',
      text = (room.host && room.table.phase === 'lobby' ? l('{} joined! You can start the game now.', '{} est là ! Vous pouvez lancer la partie.') : l('{} joined the game.', '{} a rejoint la partie.')).replace('{}', () => who);
    // The page of the room says it to the host in big letters already.
    ($ === 'room' && room.host) || At(text, 6e3);
    ke('ready', 2, !0);
    // Whoever has left the page of the room finds it again.
    room.table.phase === 'lobby' && !$ && !b && !ae && friendsPage();
  },
  went(name) {
    At(l('{} left the game.', '{} a quitté la partie.').replace('{}', () => '\u2068' + (name ?? l('Player', 'Joueur')) + '\u2069'), 5e3);
  },
  battle: showBattle,
  closed(net) {
    // The result stays until this person closes it. Ye() looks after a battle that is loading.
    if (ae || $ === 'over' || quiet) return;
    togetherGone();
    net.over || At(l('The host has ended the battle.', 'L’hôte a terminé la bataille.'), 5e3);
  },
  left(net, why) {
    say('');
    // ONVO keeps the place of somebody who is away for 15 seconds. The room is still open then.
    const lost = why === 'reservation_lost',
      text = lost
        ? l('Your device was away for too long. Open the invitation again to come back.', 'Votre appareil est resté absent trop longtemps. Rouvrez l’invitation pour revenir.')
        : why === 'host_timeout'
          ? l('The host did not come back, so the room has closed.', 'L’hôte n’est pas revenu, la salle est donc fermée.')
          : why === 'room_expired'
            ? l('The time of this room is over.', 'Le temps de cette salle est écoulé.')
            : $ === 'cancel'
              ? l('The game is cancelled.', 'La partie est annulée.')
              : l('You are not in the room any more.', 'Vous n’êtes plus dans la salle.');
    if (net && b?.net === net && !ae)
      return te(
        'alone',
        lost ? l('You Lost Your Place', 'Votre place est perdue') : l('The Room Is Closed', 'La salle est fermée'),
        `<p>${text}</p><p>${l('You can finish this battle alone. Bots play the other colonies.', 'Vous pouvez finir cette bataille seul. Des robots jouent les autres colonies.')}</p>
 ${M('alone', l('Continue Alone', 'Continuer seul'), 'Play', 'primary')}${M('home', l('Main Menu', 'Menu principal'), 'Home')}`,
      );
    if (ae || $ === 'over' || (b && !b.net)) return;
    togetherGone();
    if (why !== 'never') return At(text, 8e3);
    (friendsPage(), At(l('The room did not open. Please try again.', 'La salle ne s’est pas ouverte. Réessayez.'), 5e3));
  },
  wrong: (text) => b?.fail(text),
  swapped: () => b?.net && b.swapped(),
  // Twenty times in a second, also while the page is hidden.
  beat() {
    const t = performance.now(),
      s = Math.min((t - beatAt) / 1e3, 1),
      net = room.battle;
    beatAt = t;
    if (b && !b.net && !ae) this.enter();
    if (net && !ae && b?.net !== net) net.play(s) && (net.state.events.length = 0);
    else if (net && !ae && document.hidden) b.background(s);
    say(b?.net && !ae && $ !== 'over' ? reason(room.trouble, l) : '');
  },
};
// A player can let ONVO's bar float above the game. ONVO says how much of it is covered, and
// the pages begin below that: see the end of additions.css.
function uncover(view) {
  for (const side of ['top', 'right', 'bottom', 'left'])
    document.documentElement.style.setProperty('--onvo-' + side, (Number(view?.insets?.[side]) || 0) + 'px');
}
// ONVO gives the rooms. On an ordinary page there are none, and no button for them either.
function meet(onvo) {
  if (room || !onvo?.emit || !onvo.onConnectionChanged) return;
  room = new Room(onvo, friendsView);
  room.rename(myName);
  // Messages come through the function in index.html that ONVO calls.
  const post = window.onvoMail ?? { mail: [] };
  post.hear = (what, ...args) => {
    if (what === 'event') room.event(...args);
    else if (what === 'viewport') uncover(args[0]);
    else if (what === 'sound') ((hush = args[0] === !1), Ze());
    else room.look();
  };
  for (const [what, ...args] of post.mail.splice(0)) post.hear(what, ...args);
  (room.look(), b || ae || $ || me(!1));
}
window.onvo ? meet(window.onvo) : window.addEventListener('onvo:ready', (e) => meet(e.detail ?? window.onvo), { once: !0 });
export {
  Lr as A,
  St as B,
  Ke as C,
  Er as D,
  je as E,
  $n as F,
  Lt as G,
  zt as H,
  $t as I,
  $e as J,
  Tn as K,
  At as L,
  Cn as M,
  Pr as N,
  A as a,
  I as b,
  Tr as c,
  Kr as d,
  B as e,
  An as f,
  H as g,
  qn as h,
  we as i,
  ke as j,
  Vr as k,
  Oe as l,
  z as m,
  mt as n,
  w as o,
  Ln as p,
  Fe as q,
  In as r,
  Ur as s,
  l as t,
  signed,
  Cr as u,
  Ee as v,
  ze as w,
  Me as x,
  Sn as y,
  Mt as z,
};
