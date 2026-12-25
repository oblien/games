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
  var ko = Object.defineProperty;
  var Bo = (e, a) => {
    for (var d in a) ko(e, d, { get: a[d], enumerable: !0 });
  };
  var aa = window.highlands,
    Td = (typeof __DIORAMA__ < 'u' && __DIORAMA__ ? 'pc1876.3d.' : 'pc1876.') + 'katun.full.',
    ar = aa?.boot(),
    va = ar?.mirror ?? Object.create(null);
  try {
    if (!aa)
      for (let e = 0; e < localStorage.length; e++) {
        let a = localStorage.key(e);
        a?.startsWith(Td) && (va[a.slice(Td.length)] = localStorage.getItem(a));
      }
  } catch {}
  va['1876.language'] ||
    (va['1876.language'] = JSON.stringify(
      /^(cnr|sr|bs|hr)(-|$)/.test(navigator.language) ? 'cnr' : 'en',
    ));
  window.game1876 = { mirror: va, namespace: Td };
  window.Native1876 = {
    postMessage(e) {
      let { key: a, value: d, type: t } = JSON.parse(e);
      t === 'save'
        ? aa
          ? aa.put(a, d)
          : localStorage.setItem(Td + a, d)
        : t === 'exit'
          ? aa?.setWindow('quit')
          : t === 'reload' && (aa ? aa.setWindow('reload') : location.reload());
    },
  };
  document.documentElement.classList.add('pc', 'katun', 'edition');
  aa?.notice((e) => window.dispatchEvent(new CustomEvent('pc-alert', { detail: e })));
  var ca = ar ?? { connected: !1, cloud: !1, workshop: !1, store: !1, mirror: va };
  function dr(e, a) {
    let d = 0,
      t = () => {
        d ||
          (d = requestAnimationFrame(() => {
            ((d = 0), a.resize(innerWidth, innerHeight));
          }));
      };
    for (let i of e.querySelectorAll('canvas.panorama, canvas.wind'))
      i.addEventListener('contextrestored', t);
    return a;
  }
  function To() {
    try {
      return JSON.parse(window.Native1876?.initialState?.() ?? '{}');
    } catch {
      return {};
    }
  }
  var Ge = window.game1876 ?? To(),
    gt = Ge.mirror,
    Ga = new Map(),
    Ud = window.Native1876 ?? window.webkit?.messageHandlers?.native1876;
  function He(e, a) {
    try {
      return (
        JSON.parse(Ga.get(e) ?? gt?.[e] ?? (Ge.namespace ? null : localStorage.getItem(e)) ?? 'null') ??
        a
      );
    } catch {
      return a;
    }
  }
  var tr = !0;
  function Be(e, a) {
    let d = JSON.stringify(a);
    if (d === void 0) return !1;
    let t = !1;
    if (Ud && gt)
      try {
        (Ud.postMessage(JSON.stringify({ type: 'save', value: d, key: e })), (gt[e] = d), (t = !0));
      } catch {}
    if (t && Ge.namespace) return (Ga.delete(e), !0);
    try {
      return (localStorage.setItem((Ge.namespace ?? '') + e, d), Ga.delete(e), !0);
    } catch {
      return t
        ? (Ga.delete(e), !0)
        : (Ga.set(e, d),
          tr && ((tr = !1), window.dispatchEvent(new Event('mountain-storage-error'))),
          !1);
    }
  }
  var Uo = He('1876.language', 'cnr'),
    Xe = Uo === 'en',
    $ = (e, a) => (Xe ? a : e);
  function Jo(e) {
    return (
      Array.isArray(e) &&
      e.length === 4 &&
      e.every((a) => typeof a == 'number' && Number.isFinite(a) && a >= 0)
    );
  }
  var cs = Jo(Ge.safeArea) ? Ge.safeArea : void 0;
  var $s = He('1876.cameraSpace', !1) === !0;
  var F = (e) => e[Xe ? 1 : 0],
    W = (e) =>
      e
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;'),
    ms = new Set(Ge.owned ?? []);
  var Mo = Ge.store === !0,
    us = Ge.service?.replace(/\/$/, '') ?? '';
  var Ls = He('1876.haptic', !0);
  function jo(e, a = '') {
    Ud?.postMessage(JSON.stringify({ type: e, value: a }));
  }
  var ir = !1;
  var Io = () => '1876.view:' + rr,
    Na = (e = 'menu') => {
      if (ir) return;
      let a = Xe ? 'cnr' : 'en';
      Be('1876.language', a) &&
        ((ir = !0),
        window.dispatchEvent(new Event('mountain-suspend')),
        rr && Be(Io(), { target: a, view: e, at: Date.now() }),
        Ud ? jo('reload') : location.reload());
    };
  var rr;
  var So = [
      ['KeyW', 'Gore', 'Up'],
      ['KeyA', 'Lijevo', 'Left'],
      ['KeyS', 'Dolje', 'Down'],
      ['KeyD', 'Desno', 'Right'],
    ],
    Ao = ['KeyH', 'Sakrij trake', 'Hide interface'],
    Ro = ['KeyF', 'Brzina', 'Game speed'],
    Yt = [
      ...So,
      ['KeyB', 'Gradnja', 'Build'],
      ['KeyM', 'Premjesti', 'Relocate'],
      ['KeyI', 'Zalihe', 'Pantry'],
      ['Space', 'Zaustavi vrijeme', 'Pause time'],
      Ro,
      Ao,
    ],
    nr = typeof __DIORAMA__ < 'u' && __DIORAMA__ && !1;
  if (nr)
    for (let [e, a] of [
      ['KeyJ', 'KeyK', 'KeyL'],
      ['Comma', 'Period', 'Slash'],
    ].entries()) {
      let d = e + 1 + ' · ';
      Yt.push(
        [a[0], d + 'Udarac', d + 'Strike'],
        [a[1], d + 'Pariranje', d + 'Parry'],
        [a[2], d + 'Oružje', d + 'Weapon'],
      );
    }
  var Ne = Yt.map(([e]) => e),
    Qo = Object.fromEntries(Ne.map((e) => [e, e])),
    Vt = {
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
    Jd = (e) => /^(Key[A-Z]|Space)$/.test(e) || Ne.includes(e),
    or = () => ({ ...Qo }),
    sr = 'pc.shortcuts';
  function Xo() {
    let e = He(sr, {});
    if (nr) {
      let d = new Set(Object.values(e));
      for (let t of Ne.slice(-6))
        if (!(t in e)) {
          let i = [t, ...'UIOTYGBNZXCV'.split('').map((r) => 'Key' + r)].find((r) => !d.has(r));
          i && ((e[t] = i), d.add(i));
        }
    }
    let a = Ne.map((d) => e[d]);
    return a.some((d) => typeof d != 'string' || !Jd(d)) || new Set(a).size !== Ne.length
      ? or()
      : Object.fromEntries(Ne.map((d) => [d, e[d]]));
  }
  var Ee = Xo(),
    lr = () => new Map(Object.entries(Ee).map(([e, a]) => [a, e])),
    Kt = lr(),
    cr = (e) => Kt.get(e) ?? (Ne.includes(e) ? '' : e),
    Ct = (e) => Vt[Ee[e] ?? e] ?? (Ee[e] ?? e).replace(/^Key/, ''),
    Md = (e) =>
      e.replace(/\b(WASD|Space|Razmak|R Shift|Enter|[A-Z])\b|[↑←↓→]/gu, (a) => {
        if (a === 'WASD') {
          let t = [...a].map((i) => Ct('Key' + i));
          return t.join(t.some((i) => i.length > 1) ? ' ' : '');
        }
        let d = a === 'Razmak' ? 'Space' : (Object.keys(Vt).find((t) => Vt[t] === a) ?? 'Key' + a);
        return Ne.includes(d) && Ee[d] !== d ? Ct(d) : a;
      }),
    $r = () => Yt.map(([e, a, d]) => ({ code: e, name: $(a, d), cap: Ct(e), changed: Ee[e] !== e }));
  function mr() {
    ((Kt = lr()), Be(sr, Ee));
    for (let e of document.querySelectorAll('kbd[data-legend]')) e.textContent = Md(e.dataset.legend);
  }
  function ur(e, a) {
    if (!Ne.includes(e) || !Jd(a)) return !1;
    let d = Kt.get(a);
    return (d === e || (d && (Ee[d] = Ee[e]), (Ee[e] = a), mr()), !0);
  }
  function Lr() {
    ((Ee = or()), mr());
  }
  var hr = {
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
  var Pr = {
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
  function fr(e, a) {
    let [d, t, i, r, n, o] = a
      ? ['#531f13', '#f9ce7d', '#9e381b', '#ce5d27', '#b47834', '#fff0bc']
      : ['#0c1821', '#83918c', '#1b303b', '#263f48', '#455c61', '#a6b6b0'];
    return `<svg class="p-die" viewBox="0 0 96 96" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <circle cx="48" cy="48" r="46" fill="${d}" stroke="${t}" stroke-width="2"/>
 <circle cx="48" cy="48" r="42" fill="${n}" stroke="${t}" stroke-width="3" stroke-dasharray="2.3 3.2"/>
 <circle cx="48" cy="48" r="38" fill="${i}" stroke="${d}" stroke-width="2"/>
 <path d="M12 48 A36 36 0 0 1 84 48 Q54 26 12 48" fill="${r}"/>
 <circle cx="48" cy="48" r="35" fill="none" stroke="${t}"/>
 <g transform="translate(16 16)" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="${Pr[e]}" stroke-width="6.4" stroke="${d}" transform="translate(0 1.25)"/>
 <path d="${Pr[e]}" stroke-width="3.5" stroke="${o}"/></g>
 </svg>`;
  }
  var Te = Math.PI * 2,
    S = (e, a = 0, d = 1) => Math.min(d, Math.max(a, e)),
    O = (e, a, d) => e + (a - e) * d;
  var ee = (e, a) => ((e % a) + a) % a;
  function A(e) {
    let a = () => {
      e = (e + 1831565813) | 0;
      let d = Math.imul(e ^ (e >>> 15), e | 1);
      return ((d ^= d + Math.imul(d ^ (d >>> 7), d | 61)), ((d ^ (d >>> 14)) >>> 0) / 4294967296);
    };
    return ((a.state = () => e), a);
  }
  var Eo = {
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
  function E(e) {
    return `<svg class="icon" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">${Eo[e]}</svg>`;
  }
  function Ft() {
    let e = A(1876),
      a = (t, i) => Math.round(t + e() * i),
      d = '';
    for (let t = 0; t < 37; t++) {
      let i = a(8, 78),
        r = a(1, 9),
        n = a(4, 46),
        o = a(321, 47);
      d += `M${n} ${i}l${a(3, 25)} ${-r / 2}L${o} ${i - 3}l-${a(6, 35)} ${r}L${n + 8} ${i + r / 2}Z`;
    }
    return `<svg viewBox="0 0 370 100" preserveAspectRatio="none" class="ink" aria-hidden="true">
    <path d="M21 8L307 4L350 12L330 38L352 48L319 85L35 90L14 82L34 53L20 44L39 22Z${d}" fill="currentColor" fill-rule="nonzero"/>
    <path d="M13 10L132 5L263 6L315 2L337 6L144 7ZM8 89L122 91L327 86L293 91L77 95ZM48 97L202 94L159 97Z" fill="currentColor"/>
    <path d="M48 14L327 11M31 83L296 79L327 80" fill="none" stroke="#ffcc79" opacity=".5" stroke-width="1.1"/>
    <path d="M38 47l6-4 5 4-5 4ZM316 46l6-4 5 4-5 4Z" fill="#fada97"/>
  </svg>`;
  }
  function Wa(e, a, d = 'play') {
    return `<button class="primary" data-action="${e}">${Ft()}<span>${E(d)}${a}</span></button>`;
  }
  function vt(e, a, d) {
    return `<button class="tool" data-action="${e}" aria-label="${a}" title="${a}">${E(d)}</button>`;
  }
  var K = (e, a = document) => a.querySelector(e),
    br = (e) => String(e).padStart(2, '0');
  var da = (e) => `<kbd data-legend="${W(e)}">${W(Md(e))}</kbd>`,
    ze = (e) => (e ? ` data-tip="${W(e)}"` : '');
  function J(e, a, d = '', t = '', i = !1) {
    return `<button type="button" data-pc="${W(e)}" class="p-btn ${d.replace('primary', 'p-primary')}"${ze(t)}${i ? ' disabled' : ''}>${a}</button>`;
  }
  function pa(e, a, d, t = '') {
    return `<button type="button" data-pc="${e}" class="p-tool ${t}" aria-label="${W(d)}"${ze(d)}>${E(a)}</button>`;
  }
  var ae = (e, a) => E(e) + '<span>' + a + '</span>',
    qt = () =>
      J(
        'language',
        Xe ? 'Crnogorski' : 'English',
        'small p-text',
        $('Promijeni jezik', 'Change language'),
      );
  var wt = () => (ca.connected ? (ca.cloud ? 'Steam Cloud' : 'Steam') : $('Na računaru', 'Local save')),
    wa = hr.katun,
    Ha = He('pc.medals', {}),
    Ue = {
      music: 70,
      effects: 85,
      motion: !matchMedia('(prefers-reduced-motion:reduce)').matches,
      ...He('pc.prefs', {}),
    },
    Id = () => !Ue.motion,
    kr = () => Be('pc.prefs', Ue),
    yt = () => wa.filter((e) => Ha[e[0]]).length + '/' + wa.length,
    jd = 0,
    Ze,
    z,
    We,
    Gt = null,
    ya = '',
    Nt = () => {},
    Wt = () => {},
    Br = () => Na('menu'),
    Dr = () => {},
    za = [];
  function Tr() {
    if (!za.length) {
      jd = 0;
      return;
    }
    let e = K('#p-notice');
    ((e.textContent = za.shift()),
      e.classList.add('alive'),
      (jd = window.setTimeout(() => {
        (e.classList.remove('alive'), (jd = window.setTimeout(Tr, 200)));
      }, 2450)));
  }
  function Le(e) {
    !e || za.at(-1) === e || (za.length < 5 && za.push(e), jd || Tr());
  }
  function Ur(e) {
    if (Ha[e]) return;
    let a = wa.find((d) => d[0] === e);
    if (!a) throw Error('Unknown medal ' + e);
    ((Ha[e] = Date.now()),
      Be('pc.medals', Ha),
      window.highlands?.unlock(e),
      Le('✦ ' + $('Odlikovanje', 'Achievement') + '  ·  ' + a[Xe ? 2 : 1]));
  }
  var Sd = () => !!z?.open;
  function Je() {
    if (!z.open) return;
    ((ya = ''),
      Ze && ((Ze.hidden = !0), document.body.append(Ze)),
      document.body.append(K('#p-notice')),
      z.close(),
      (z.innerHTML = ''));
    let e = Nt;
    ((Nt = () => {}), e(), Gt?.focus({ preventScroll: !0 }), (Gt = null));
  }
  function se(e, a, d = !1, t) {
    (z.open || (Gt = document.activeElement),
      (ya = ''),
      t && (Nt = t),
      (z.className = 'p-pane' + (d ? ' compact' : '')));
    let i = K('#p-notice');
    (Ze && (Ze.hidden = !0),
      (z.innerHTML = `<header class="p-title"><h2 id="p-heading">${e}</h2>${pa('closeDesk', 'close', $('Zatvori', 'Close') + ' · Esc')}</header><div class="p-inside">${a}</div>`),
      z.append(i),
      Ze && z.append(Ze),
      z.open || z.showModal(),
      Ze && (Ze.hidden = !0),
      (z.scrollTop = 0));
  }
  function zt() {
    ((We.effectsVolume = Ue.effects / 100),
      (We.musicVolume = Ue.music / 100),
      We.level(),
      document.documentElement.classList.toggle('p-still', !Ue.motion));
  }
  function Zo() {
    se(
      $('Odlikovanja', 'Achievements') + '   ·   ' + yt(),
      `<div class="p-medals">${wa
        .map(([e, a, d, t, i]) => {
          let r = Ha[e];
          return `<article class="p-medal ${r ? 'won' : ''}">${fr(e, !!r)}<div><b>${$(a, d)}</b><span>${$(t, i)}</span></div></article>`;
        })
        .join('')}</div>`,
    );
  }
  function Hr(e, a) {
    return `<label class="p-slider"><b>${a}</b><input aria-label="${a}" type="range" min="0" max="100" step="5" value="${Ue[e]}" data-level="${e}"><output>${Ue[e]}%</output></label>`;
  }
  function qa(e = '', a = '') {
    let d = z.querySelector('.p-bindings')?.parentElement?.scrollTop ?? 0,
      t = $('Pritisni taster', 'Press a key'),
      i = $(
        'Izaberi komandu i pritisni slovo ili razmak. Zauzeti tasteri mijenjaju mjesta. Esc prekida izmjenu.',
        'Select an action, then press a letter or Space. Assigned keys swap places. Esc cancels an edit.',
      ),
      r = $r()
        .map(
          ({ code: s, name: l, cap: m, changed: c }) =>
            `<div><span>${l}</span>${J('remap:' + s, s === e ? t : m, 'small ' + (s === e ? 'brass' : c ? 'chosen' : ''))}</div>`,
        )
        .join('');
    (se(
      $('Tastatura', 'Keyboard controls'),
      `<p class="p-sub">${i}</p><section class="p-bindings">${r}</section>
  <div class="p-strip p-bindnav">${J('defaults', $('Početne komande', 'Restore defaults'), 'small')}${J('settings', $('Nazad', 'Back'), 'primary small')}</div>`,
    ),
      (ya = e));
    let n = a || e,
      o = K('.p-inside', z);
    ((o.scrollTop = d),
      n && z.querySelector('[data-pc="remap:' + n + '"]')?.focus({ preventScroll: !0 }));
  }
  function pr() {
    let e = (a, d) => `<div class="p-choice"><b>${a}</b>${d}</div>`;
    se(
      $('Podešavanja', 'Settings'),
      e($('Jezik', 'Language'), qt()) +
        e($('Tastatura', 'Keyboard'), J('bindings', $('Podesi', 'Remap keys'), 'small')) +
        Hr('music', $('Muzika', 'Music')) +
        Hr('effects', $('Zvučni efekti', 'Sound effects')) +
        e($('Cijeli ekran', 'Fullscreen'), J('screen', E('fullscreen') + ' F11', 'small')) +
        e(
          $('Animacije menija', 'Menu animations'),
          J('motion', Ue.motion ? $('Da', 'On') : $('Ne', 'Off'), 'small'),
        ) +
        e(
          $('Zasluge i licence', 'Credits and licenses'),
          J('legal', E('book') + ' ' + $('Otvori', 'Open'), 'small'),
        ) +
        `<p class="p-sub">${wt()}  ·  ${$('Napredak se čuva automatski.', 'Progress saves automatically.')}  ·  v1.1.0</p>`,
      !0,
    );
  }
  function go() {
    se(
      $('Zasluge', 'Credits'),
      `<p class="p-gold">Crna Gora · Montenegro 1876</p>
    <p>© 2026 Stevan Bogosavljević</p>
    <p>${$('Izmišljene priče i junaci nadahnuti istorijom Crne Gore. Muzika i efekti su nastali uz pomoć alata Google Lyria.', 'Fictional stories and characters inspired by Montenegrin history. Music and sound effects created with Google Lyria.')}</p>
    <p>${$('Igra radi bez mreže. Sačuvane igre ostaju na računaru. Kada je Steam povezan i sinhronizacija dozvoljena, sačuvane igre koristi i Steam Cloud.', 'Play is available offline. Saves stay on your PC. When Steam is connected and syncing is enabled, Steam Cloud also stores saves.')}</p>
    <details><summary>${$('Licence', 'Licenses')}</summary><pre>${W(
      K('#game-license').textContent +
        `
` +
        K('#font-licenses').textContent,
    )}</pre></details>
    ${J('settings', $('Nazad', 'Back'), 'small')}`,
    );
  }
  function Jr() {
    let e = window.highlands;
    e
      ? e.setWindow('toggle')
      : document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement
            .requestFullscreen()
            .catch(() => Le($('Cijeli ekran nije dostupan.', 'Fullscreen unavailable.')));
  }
  function Vo(e) {
    switch (e) {
      case 'language':
        Br();
        break;
      case 'settings':
        pr();
        break;
      case 'bindings':
        qa();
        break;
      case 'defaults':
        (Lr(), qa());
        break;
      case 'motion':
        ((Ue.motion = !Ue.motion), kr(), zt(), pr());
        break;
      case 'screen':
        Jr();
        break;
      case 'legal':
        go();
        break;
      case 'achievements':
        Zo();
        break;
      case 'closeDesk':
        Je();
        break;
      case 'wishlist':
        ca.store && window.highlands?.setWindow('store');
        break;
      case 'quit':
        window.highlands && (Wt(), window.highlands.setWindow('quit'));
        break;
      default:
        if (e.startsWith('remap:')) {
          qa(e.slice(6));
          break;
        }
        return !1;
    }
    return !0;
  }
  var xa = () => (window.highlands ? J('quit', ae('exit', $('Izađi', 'Quit')), 'p-text small') : ''),
    Mr = () =>
      ca.store
        ? J('wishlist', ae('star', $('Dodaj na Steam listu želja', 'Wishlist on Steam')), 'primary')
        : '';
  function Co() {
    let e = (Ze = document.createElement('div'));
    ((e.id = 'p-hint'), (e.hidden = !0), document.body.append(e));
    let a = null;
    function d(r, n) {
      if (e.hidden) return;
      let o = a?.closest('[data-hints-left]'),
        s = o ? o.getBoundingClientRect().left - e.offsetWidth - 14 : r + 15;
      ((e.style.left = Math.max(8, Math.min(innerWidth - e.offsetWidth - 12, s)) + 'px'),
        (e.style.top =
          Math.max(8, n + e.offsetHeight + 28 > innerHeight ? n - e.offsetHeight - 13 : n + 21) + 'px'));
    }
    function t(r) {
      if (
        ((a = r.target?.closest?.('[data-tip]')), !a || (z.open && !z.contains(a)) || !a.dataset.tip)
      ) {
        e.hidden = !0;
        return;
      }
      ((e.textContent = a.dataset.tip.replace(/(^| · )([FM])(?= · |$)/, (o, s, l) => s + Md(l))),
        (e.hidden = !1));
      let n = a.getBoundingClientRect();
      r instanceof MouseEvent ? d(r.clientX, r.clientY) : d(n.left, n.bottom);
    }
    (document.addEventListener('pointerover', t),
      document.addEventListener('focusin', t),
      document.addEventListener('pointermove', (r) => {
        e.hidden || d(r.clientX, r.clientY);
      }));
    let i = () => {
      e.hidden = !0;
    };
    for (let r of ['pointerdown', 'pointerleave', 'wheel', 'keydown', 'focusout'])
      document.addEventListener(r, i, !0);
    new MutationObserver(() => {
      !e.hidden && !a?.isConnected && i();
    }).observe(document.body, { childList: !0, subtree: !0 });
  }
  function jr(e, a) {
    if (
      ((We = e),
      (Wt = a.suspend),
      a.language && (Br = a.language),
      a.help && (Dr = a.help),
      document.body.insertAdjacentHTML(
        'beforeend',
        '<dialog id="p-modal" aria-labelledby="p-heading"></dialog><div id="p-notice" role="status"></div>',
      ),
      (z = K('#p-modal')),
      zt(),
      ca.connected)
    )
      for (let [d] of wa) Ha[d] && window.highlands?.unlock(d);
    ((z.oncancel = (d) => {
      (d.preventDefault(), Je());
    }),
      z.addEventListener('input', (d) => {
        let t = d.target,
          i = t.dataset.level;
        (i === 'music' || i === 'effects') &&
          ((Ue[i] = t.valueAsNumber), (t.nextElementSibling.textContent = t.value + '%'), zt(), kr());
      }),
      z.addEventListener('change', () => We.tap()),
      document.addEventListener('click', (d) => {
        let t = d.target?.closest('button[data-pc]');
        if (!t || t.disabled) return;
        let i = t.dataset.pc;
        (We.unlock(), We.tap(), Vo(i) || a.command(i, t));
      }),
      window.addEventListener(
        'keydown',
        (d) => {
          if (z.open && ya) {
            if ((d.preventDefault(), d.stopImmediatePropagation(), d.repeat)) return;
            let t = ya;
            if (d.code === 'Escape') {
              qa('', t);
              return;
            }
            if (d.ctrlKey || d.metaKey || d.altKey || !Jd(d.code)) {
              Le($('Upotrijebi slovo ili razmak.', 'Use a letter or Space.'));
              return;
            }
            ur(t, d.code) && (qa('', t), We.tap());
            return;
          }
          if (d.code === 'F11' || (d.altKey && d.code === 'Enter')) {
            (d.preventDefault(), d.repeat || Jr());
            return;
          }
          if (z.open) {
            (d.key === 'Escape' && (d.preventDefault(), Je()), d.stopImmediatePropagation());
            return;
          }
          d.code === 'F1' && (d.preventDefault(), d.repeat || Dr());
        },
        !0,
      ),
      window.addEventListener('pointerdown', () => We.unlock(), { passive: !0 }),
      window.addEventListener('beforeunload', Wt),
      window.addEventListener('pc-alert', (d) => {
        let { detail: t } = d;
        if (t === 'overlay')
          return Le($('Steam prikaz nije dostupan.', 'The Steam overlay is unavailable.'));
        Le(
          t === 'cloud'
            ? $(
                'Napredak je sačuvan samo na ovom računaru.',
                'Progress was saved on this computer only.',
              )
            : $('Provjeri slobodan prostor za čuvanje.', 'Could not save. Check available disk space.'),
        );
      }),
      ca.recovery && Le($('Obnovljena je rezervna kopija.', 'Recovered a backup save.')),
      Co());
  }
  var Ad = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 0 160 120" xmlns:xlink="http://www.w3.org/1999/xlink" fill="#18272c" aria-hidden="true">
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
  var Ko =
      '<svg viewBox="0 0 32 32" class="icon" stroke="currentColor" fill="none" stroke-width="2.5"><circle cx="16" cy="16" r="5"/><circle cx="16" cy="16" r="11"/><path d="M16 1V6M16 26V31M1 16H6M26 16H31M5 5L9 9M23 23L27 27M5 27L9 23M23 9L27 5" stroke-width="4"/></svg>',
    Ir = (e) =>
      `<canvas class="panorama"></canvas><div class="portrait">${e}</div><canvas class="wind"></canvas>`;
  function Sr(e) {
    return `<div class="p-tint"></div>
    <div class="p-imprint"><div class="p-emblem">${Ad}</div>
    <h1 aria-label="${W(e.brand)}">${e.logo}</h1>
    <div class="p-year">${$('Crna Gora', 'Montenegro')} <em>✦</em> 1876</div>
    </div>
    <div class="p-launch">
      <button class="primary" data-pc="begin">${Ft()}<span>${E('play')} ${e.cta}</span></button>
      ${e.subtitle ? `<div class="p-byline">${e.subtitle}</div>` : ''}
      <div class="p-deck">${e.menu}${J('help', ae('book', $('Vodič', 'Guide')), 'p-text', 'F1')}</div>
    </div>
    <div class="p-utils">${qt()}${pa('screen', 'fullscreen', $('Cijeli ekran', 'Fullscreen') + ' · F11')}
      <button class="p-tool" data-pc="settings" aria-label="${$('Podešavanja', 'Settings')}"${ze($('Podešavanja', 'Settings'))}>${Ko}</button></div>
    <div class="p-homefoot"><div class="p-strip">${J('achievements', ae('seal', $('Odlikovanja', 'Achievements') + '  ' + yt()), 'p-text small')}${xa()}</div><small>${wt()}   ·   v1.1.0</small></div>`;
  }
  function Ar(e, a, d, t, i, r, n = !1) {
    let o = ee(r * 2.2, Math.PI * 2),
      s = Math.abs(t);
    (e.save(), e.translate(a, d), t < 0 && e.scale(-1, 1));
    let l = (P, D) => {
      let H = P * 7.6 - o + D * 1.5,
        T = Math.sin(H) * 0.095 + Math.cos(H * 2 - 0.65) * 0.037;
      return [
        s * (P + P * (0.065 * Math.sin(H - 0.9) + 0.077 * (1 - D))),
        i * (D + P * (T + (n ? -0.67 : -0.14)) + (0.48 - D) * Math.sin(H + 1) * P * 0.13),
      ];
    };
    function m(P, D, H = 5) {
      ((e.fillStyle = P), e.beginPath());
      for (let T = 0; T < D.length; T++) {
        let M = D[T],
          j = D[(T + 1) % D.length];
        for (let Q = 0; Q < H; Q++) {
          let y = Q / H,
            Y = 1 - y,
            [G, ie] = l(M[0] * Y + j[0] * y, M[1] * Y + j[1] * y);
          !Q && !T ? e.moveTo(G, ie) : e.lineTo(G, ie);
        }
      }
      (e.closePath(), e.fill());
    }
    let c = (P, D, H, T, M, j = 12) =>
        m(
          M,
          [
            [P, D],
            [H, D],
            [H, T],
            [P, T],
          ],
          j,
        ),
      L = '#c22418',
      h = '#ffebbf';
    (c(0, 0, 1, 1, L, 26),
      c(0.014, 0.018, 0.98, 0.98, h, 26),
      c(0.072, 0.085, 0.921, 0.913, L, 26),
      m('#ed4220', [
        [0.074, 0.092],
        [0.91, 0.092],
        [0.66, 0.12],
        [0.43, 0.13],
        [0.56, 0.14],
        [0.074, 0.19],
      ]),
      m('#a61b18', [
        [0.065, 0.86],
        [0.41, 0.82],
        [0.21, 0.81],
        [0.86, 0.76],
        [0.93, 0.83],
        [0.93, 0.91],
        [0.08, 0.92],
      ]),
      m(h, [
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
    for (let P of [0.459, 0.486, 0.53]) c(P, 0.46, P + 0.012, 0.54, '#a02a1f', 2);
    (c(0.459, 0.49, 0.487, 0.505, '#a02a1f', 2),
      c(0.513, 0.526, 0.524, 0.54, '#a02a1f', 1),
      c(0.523, 0.46, 0.55, 0.47, '#a02a1f', 2),
      c(0.523, 0.53, 0.55, 0.54, '#a02a1f', 2));
    let u = n ? 64 : 14;
    for (let P = 0; P < u; P++) {
      let D = P / u,
        H = Math.sin(D * 7.6 - o + 0.3);
      e.globalAlpha = 0.02 + 0.44 * H * H;
      let T = D + 0.052 * Math.cos(o);
      m(
        H > 0 ? '#541423' : '#ff7930',
        [
          [Math.min(1, Math.max(0, T)), 0],
          [Math.min(1, Math.max(0, T + 1.06 / u)), 0],
          [Math.min(1, D + 1.06 / u), 1],
          [D, 1],
        ],
        3,
      );
    }
    ((e.globalAlpha = 0.42),
      m('#6d1320', [
        [0, 0],
        [0.27, 0.33],
        [0.08, 0.08],
        [0.29, 0.2],
        [0.02, 0.04],
      ]),
      m('#68121c', [
        [0, 1],
        [0.44, 0.59],
        [0.15, 0.761],
        [0.59, 0.38],
        [0.09, 0.65],
        [0, 0.73],
      ]),
      m('#741920', [
        [0.15, 0.99],
        [0.43, 0.79],
        [0.6, 0.77],
        [0.37, 0.84],
      ]),
      e.restore());
  }
  function ba(e, a, d = 1) {
    let t = document.createElement('canvas');
    ((t.width = Math.ceil(e * d)), (t.height = Math.ceil(a * d)));
    let i = t.getContext('2d');
    return (i.scale(d, d), i);
  }
  function B(e, a, d, t = !0) {
    (e.beginPath(), e.moveTo(d[0], d[1]));
    for (let i = 2; i < d.length; i += 2) e.lineTo(d[i], d[i + 1]);
    t ? ((e.fillStyle = a), e.fill()) : ((e.strokeStyle = a), e.stroke());
  }
  function k(e, a, d, t, i, r, n = 0) {
    ((e.fillStyle = a),
      e.beginPath(),
      e.ellipse(d, t, Math.max(0, i), Math.max(0, r), n, 0, Te),
      e.fill());
  }
  function ta(e, a, d, t) {
    let i = e.createLinearGradient(0, a, 0, d);
    return (t.forEach((r, n) => i.addColorStop(n / (t.length - 1), r)), i);
  }
  function $a(e, a, d, t, i, r = 0.3) {
    let n = A(i);
    ((e.fillStyle = ta(e, 0, d, t)), e.fillRect(0, 0, a, d), e.save());
    for (let o = 0; o < 25; o++) {
      let s = (n() * 1.2 - 0.1) * a,
        l = (n() * 0.64 - 0.04) * d,
        m = (0.08 + n() * 0.24) * a,
        c = m * (0.025 + 0.13 * n()),
        L = n() < 0.35 ? '#9c6951' : '#fff6d0';
      for (let h = 0; h < 22; h++) {
        let u = n() * 2 - 1,
          P = s + u * m,
          D = l - c * (1 - u * u) * n() - 6 * u,
          H = (0.15 + n() * 0.8) * m;
        ((e.globalAlpha = r * (0.02 + 0.21 * n())),
          B(e, L, [
            P - H,
            D + 6,
            P - H * 0.45,
            D,
            P,
            D - n() * c * 0.7,
            P + H,
            D - 4,
            P + H * 0.1,
            D + n() * 5,
          ]));
      }
    }
    e.restore();
  }
  function ma(e, a, d, t, i, r) {
    let n = e.createRadialGradient(a, d, 0, a, d, 2.25 * t);
    (n.addColorStop(0, r),
      n.addColorStop(1, r.slice(0, 7) + '00'),
      (e.fillStyle = n),
      e.fillRect(a - 2.25 * t, d - 2.25 * t, t * 4.5, t * 4.5),
      k(e, i, a, d, t, t));
  }
  function re(e, a, d, t, i, r, n) {
    let o = t * (r() - 0.5) * 0.17;
    B(e, i, [a - 0.024 * t, d, a + o, d - t, a + 0.03 * t, d]);
    for (let s = 0; s < 8; s++) {
      let l = s / 10,
        m = a + o * (1 - l),
        c = d - t + t * l,
        L = (0.07 + 0.23 * l) * t * (0.66 + r() * 0.45),
        h = L * (0.69 + 0.52 * r());
      (B(e, i, [
        m,
        c,
        m - L * 0.65,
        c + t * 0.14,
        m - L * 0.46,
        c + t * 0.13,
        m - L,
        c + t * 0.2,
        m - L * 0.45,
        c + t * 0.18,
        m - L * 0.64,
        c + t * 0.23,
        m,
        c + t * 0.19,
        m + h,
        c + t * 0.215,
        m + h * 0.75,
        c + t * 0.156,
        m + h * 0.88,
        c + t * 0.174,
      ]),
        n &&
          B(e, n, [
            m,
            c + 0.025 * t,
            m - L,
            c + 0.2 * t,
            m - L * 0.4,
            c + 0.14 * t,
            m - L * 0.5,
            c + 0.174 * t,
            m - L * 0.02,
            c + 0.136 * t,
          ]));
    }
  }
  function ge(e, a, d, t, i, r, n) {
    let o = a + t * (0.12 + n() * 0.3),
      s = a + t * (0.46 + n() * 0.35);
    (B(e, r[0], [
      a,
      d,
      o,
      d - i * 0.86,
      s,
      d - i,
      a + t * 0.93,
      d - i * 0.61,
      a + t,
      d,
      a + t * 0.52,
      d + i * 0.1,
    ]),
      B(e, r[1], [
        a,
        d,
        o,
        d - i * 0.87,
        s,
        d - i,
        a + t * 0.35,
        d - i * 0.4,
        a + t * 0.4,
        d - i * 0.42,
        a + t * 0.24,
        d - i * 0.15,
        a + t * 0.13,
        d - i * 0.19,
      ]),
      B(e, r[2], [
        o,
        d - i * 0.86,
        s,
        d - i,
        a + t * 0.93,
        d - i * 0.61,
        s - t * 0.07,
        d - i * 0.76,
        a + t * 0.27,
        d - i * 0.65,
      ]),
      B(e, r[2], [a + t * 0.39, d - i * 0.19, s, d - i * 0.72, a + t * 0.51, d - i * 0.38]));
  }
  function pe(e, a, d) {
    let t = A(d),
      i = [e[0]],
      r = ([n, o], [s, l], m) => {
        if (s - n < 4) {
          i.push([s, l]);
          return;
        }
        let c = 0.4 + t() * 0.2,
          L = [O(n, s, c), O(o, l, c) + (t() - 0.5) * m];
        (r([n, o], L, m * 0.61), r(L, [s, l], m * 0.61));
      };
    for (let n = 1; n < e.length; n++) r(e[n - 1], e[n], a);
    return i;
  }
  function ua(e, a) {
    let d = 0,
      t = e.length - 1;
    for (; t - d > 1;) {
      let s = (d + t) >> 1;
      e[s][0] <= a ? (d = s) : (t = s);
    }
    let [i, r] = e[d],
      [n, o] = e[t];
    return O(r, o, S((a - i) / (n - i)));
  }
  function La(e, a, d, t, i, r = 1) {
    let [n, o, s, l] = t,
      m = A(i),
      c = a.at(-1)[0];
    (e.save(), e.beginPath(), e.moveTo(a[0][0], d));
    for (let [L, h] of a) e.lineTo(L, h);
    (e.lineTo(c, d), e.closePath(), (e.fillStyle = n), e.fill(), e.clip());
    for (let L = 0; L < a.length - 2; L += 3) {
      let [h, u] = a[L],
        P = Math.min(a.length - 1, L + 3 + ((m() * 22) | 0)),
        D = (a[P][0] - h) * (0.68 + m() * 2) * r,
        H = a[P][1] > u ? 1 : -1,
        T = h + D * H,
        M = a.slice(L, P + 1).flat(),
        j = [
          T + 6,
          u + D * 0.51,
          T + D * 0.25,
          u + D * 0.81,
          T,
          u + D,
          h + D * H * 0.48,
          u + D * 0.5,
          h + D * H * 0.32,
          u + D * 0.45,
        ];
      ((e.globalAlpha = 0.17 + m() * 0.58), B(e, H > 0 ? s : o, [...M, ...j]));
      let Q = H > 0 && m() < 0.78 ? n : l;
      for (let y = 0; y < 5; y++) {
        let Y = O(h, a[P][0], m()),
          G = ua(a, Y) + m() * D * 0.33,
          ie = D * (0.15 + m() * 0.49),
          ve = ie * (H * 0.68 + (m() - 0.5) * 0.82);
        B(e, Q, [
          Y,
          G,
          Y + 1.6 + m() * ie * 0.18,
          G + ie * 0.1,
          Y + ve * 0.48,
          G + ie * 0.54,
          Y + ve * 0.6,
          G + ie * 0.56,
          Y + ve,
          G + ie,
          Y + ve * 0.22,
          G + ie * 0.42,
          Y + ve * 0.27,
          G + ie * 0.39,
        ]);
      }
    }
    e.globalAlpha = 0.7;
    for (let L = 1; L < a.length; L += 2) {
      let [h, u] = a[L],
        [P, D] = a[L - 1];
      D > u && B(e, l, [P, D, h, u, h - 2, u + 2, h - 2 - m() * 8, u + m() * 9]);
    }
    e.restore();
  }
  function Rd(e, a, d, t, i) {
    let r = i ? '#75645b' : '#ffe1aa',
      n = i ? '#323941' : '#ac7962',
      o = i ? '#4a363c' : '#a14228',
      s = i ? '#15202c' : '#343944';
    (e.save(), e.translate(a, d), e.scale(t, t));
    let l = 27;
    (B(e, n, [0, 0, 0, -l, 22, -l + 1, 22, 0]),
      B(e, r, [-20, -1, -20, -l, -10, -l - 14, 1, -l, 1, 0]),
      B(e, o, [-11, -l - 15, 12, -l - 14, 26, -l + 2, 2, -l + 2]),
      B(e, s, [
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
      (e.fillStyle = s),
      e.fillRect(-14, -14, 7, 14),
      e.fillRect(-13, -l + 3, 5, 6),
      e.fillRect(5, -l + 6, 4, 7),
      e.fillRect(14, -l + 6, 4, 7),
      i && ((e.fillStyle = '#ffae4d'), e.fillRect(5, -l + 6, 3, 5), e.fillRect(-12, -l + 4, 3, 4)),
      e.restore());
  }
  function Rr(e, a, d) {
    let t = '#ffdfa3',
      i = '#be885a',
      r = '#493a38',
      n = '#e7b778';
    (e.save(),
      e.translate(a, d),
      k(e, i, 49, -12, 11, 15),
      B(e, r, [40, -20, 51, -29, 61, -20]),
      B(e, i, [0, 0, 0, -33, 48, -36, 49, -6]),
      B(e, t, [-33, 0, -33, -34, -16, -51, 2, -34, 2, 0]),
      B(e, r, [-36, -31, -16, -55, 35, -54, 52, -34, 1, -32, -16, -49]),
      B(e, '#9c4931', [-13, -52, 34, -53, 50, -35, 3, -35]),
      B(e, t, [-25, -46, -25, -66, -16, -75, -7, -66, -7, -46]),
      B(e, r, [-28, -65, -16, -78, -4, -65, -9, -65, -16, -73, -24, -65]),
      (e.fillStyle = r),
      e.fillRect(-17, -85, 2, 10),
      e.fillRect(-20, -82, 8, 1.7),
      e.fillRect(-21, -61, 10, 11),
      k(e, r, -16, -61, 5, 6),
      B(e, n, [-20, -52, -18, -60, -14, -60, -12, -52]),
      (e.fillStyle = i),
      e.fillRect(-27, -48, 22, 2),
      (e.fillStyle = r),
      e.fillRect(-21, -14, 10, 14),
      e.fillRect(20, -28, 3.5, 13),
      e.fillRect(53, -17, 2, 6),
      k(e, i, -16, -32, 5.8, 5.8),
      k(e, t, -16, -32, 3.9, 3.9),
      k(e, i, -16, -32, 2.5, 2.5),
      (e.fillStyle = n));
    for (let o = 0; o < 6; o++) e.fillRect(o % 2 === 0 ? -33 : -5, -8 - o * 4, 6, 1.6);
    e.restore();
  }
  function ka(e, a, d, t, i) {
    let r = A(424);
    (e.save(), e.translate(a, d), e.scale(t, t));
    let n = i ? '#1a2a33' : '#364541',
      o = i ? '#2a3b43' : '#757047';
    for (let s = 0; s < 16; s++) {
      let l = r() * 262 - 131;
      re(e, l, 0.28 * Math.abs(l), 28 + r() * 38, n, r, o);
    }
    i ? Rd(e, 20, -17, 1.12, !0) : Rr(e, 23, -11);
    for (let s = 0; s < 8; s++) {
      let l = s * 29 - 93;
      Rd(e, l, Math.abs(l) * 0.27 + 3, 0.57 + r() * 0.35, i);
    }
    for (let s = 0; s < 44; s++) {
      let l = r() * 255 - 122;
      k(e, n, l, Math.abs(l) * 0.22 + 10, 8 + r() * 17, 4 + r() * 13);
    }
    for (let s = 0; s < 6; s++) {
      let l = s * 39 - 134;
      Rd(e, l, Math.abs(l) * 0.16 + 31, 0.66 + r() * 0.38, i);
    }
    for (let s = 0; s < 38; s++) {
      let l = r() * 288 - 133;
      k(e, n, l, Math.abs(l) * 0.14 + 29, 9 + r() * 17, 5 + r() * 12);
    }
    e.restore();
  }
  function Ba(e, a, d, t, i, r) {
    let n = A(55);
    for (let o = 0; o < 7; o++) {
      let s = o * 0.14,
        l = i * (1.5 + n() * 0.85) + o * 3.1,
        m = Math.sin(l) * 0.48 - 0.22;
      (e.save(),
        e.translate(a - s * t * 145, d + t * (s * 40 + n() * 18 + 3 * Math.sin(l * 0.61))),
        e.scale(t * (1 - s * 0.42), t * (1 - s * 0.42)),
        (e.fillStyle = r),
        e.beginPath(),
        e.moveTo(-12, 6 * m),
        e.quadraticCurveTo(-4, 8 * m - 3, 0, 0),
        e.quadraticCurveTo(4, 8 * m - 4, 13, 8 * m - 1),
        e.quadraticCurveTo(5, 7 * m - 1, 0, 3),
        e.quadraticCurveTo(-5, 7 * m, -12, 6 * m),
        e.fill(),
        e.restore());
    }
  }
  function xt() {
    let e = A(980);
    for (let a of [!1, !0]) {
      let d = a ? 364 : 400,
        t = document.createElement('canvas');
      t.width = t.height = d;
      let i = t.getContext('2d', { willReadFrequently: !0 });
      if (!i) continue;
      let r = i.createImageData(d, d);
      for (let o = 0; o < r.data.length; o += 4) {
        let s = (e() + e() + e()) / 3;
        ((r.data[o] = r.data[o + 1] = r.data[o + 2] = a ? 0 : 255 * s),
          (r.data[o + 3] = a ? 255 - 60 * s ** 4 : 255));
      }
      (i.putImageData(r, 0, 0), a && (i.globalCompositeOperation = 'destination-out'));
      for (let o = 0; o < 4400; o++) {
        i.globalAlpha = e() * 0.74;
        let s = e() ** 7,
          l = e() * d,
          m = e() * d,
          c = e() < 0.5 ? '#3c2919' : '#fcf5db';
        o % 9
          ? k(i, c, l, m, 0.4 + 1.2 * s, 0.3 + 0.9 * e(), e() * 6)
          : B(i, c, [l, m, l + s * 17, m - s * 7, l + s * 8, m + 1 - s * 3]);
      }
      let n = t.toDataURL();
      n === 'data:,' ||
        i.isContextLost?.() ||
        !i.getImageData(0, 0, 1, 1).data[3] ||
        document.documentElement.style.setProperty(a ? '--worn' : '--paper', `url(${n})`);
    }
  }
  function ha(e, a, d, t = 2) {
    let i = Math.min(t, window.devicePixelRatio || 1, Math.sqrt(36e5 / (a * d))),
      r = e.getContext('2d');
    return (
      (e.width = Math.max(1, Math.ceil(a * i))),
      (e.height = Math.max(1, Math.ceil(d * i))),
      r.scale(i, i),
      r
    );
  }
  function Fo(e, a, d, t, i, r, n) {
    let o = A(1876);
    ($a(e, a, d, ['#e7b979', '#f7dfae', '#ffe7b4', '#ec9951'], 35, 0.4),
      ma(e, i + n * 0.39, r + n * 0.273, n * 0.226, '#ffedbc', '#ffdb86a0'),
      e.save());
    let s = Math.max(a / 1600, d / 1100),
      l = t ? 220 - (a / s) * 0.097 : 0;
    (e.scale(s, d / 900), e.translate(-l, 0));
    let m = t ? -78 : 0,
      c = (u) => u.map((P, D) => [(1600 * D) / (u.length - 1), P + m]),
      L = [
        pe(
          c([490, 545, 574, 607, 593, 547, 565, 517, 536, 491, 455, 530, 608, 599, 553, 453, 436]),
          52,
          98,
        ),
        pe(
          c([538, 561, 620, 619, 659, 597, 614, 586, 507, 535, 610, 665, 660, 591, 549, 594, 518]),
          49,
          181,
        ),
        pe(
          c([573, 626, 661, 659, 690, 689, 637, 651, 601, 623, 704, 680, 632, 589, 598, 577, 582]),
          38,
          287,
        ),
        pe(
          c([726, 681, 680, 706, 725, 742, 743, 687, 672, 687, 692, 686, 679, 632, 653, 626, 632]),
          31,
          32,
        ),
        pe(
          c([720, 744, 770, 754, 778, 764, 740, 733, 667, 680, 678, 660, 692, 693, 725, 715, 642]),
          18,
          42,
        ),
      ],
      h = [
        ['#bdaca0', '#efcea0', '#988d81', '#ffe1af'],
        ['#879492', '#d8bc90', '#667583', '#f7deb0'],
        ['#536e73', '#a9a283', '#395767', '#eed39e'],
        ['#435756', '#727454', '#304752', '#e6b06b'],
        ['#213740', '#324540', '#192c34', '#6b704d'],
      ];
    for (let u = 0; u < L.length; u++) {
      if ((La(e, L[u], 902, h[u], 333 + u, u === 3 ? 0.62 : 1), u >= 2))
        for (let P = 0; P < 155; P++) {
          let D = o() * 1600,
            H = ua(L[u], D) + 9 * o() + 3;
          re(e, D, H, 5 + o() * u ** 2, h[u][2], o);
        }
      u === 3 && ka(e, 220, ua(L[3], 220) + 4, t ? 0.66 : 0.88, !1);
    }
    for (let u of [-1, 1]) {
      (e.save(), u === 1 && (e.translate(1600, 0), e.scale(-1, 1)));
      for (let P = 0; P < 23; P++) {
        let D = o() * 170;
        re(e, D, 807, 40 + o() * (168 - D * 0.83), '#142931', o, '#354238');
      }
      e.restore();
    }
    ((e.fillStyle = ta(e, 680, 900, ['#10222c00', '#101c26e1', '#101821'])),
      e.fillRect(0, 678, 1600, 222));
    for (let u = 0; u < 85; u++) {
      let P = o() * 1710 - 55;
      ge(
        e,
        P,
        897 + o() * 15,
        25 + o() * 135,
        10 + ((95 * Math.abs(800 - P)) / 800) * o(),
        ['#091824', '#192932', '#544b37'],
        o,
      );
    }
    e.restore();
  }
  var Oa = class {
    el;
    wind;
    width = 0;
    height = 0;
    hh = 0;
    hx = 0;
    hy = 0;
    small = !1;
    constructor(a) {
      this.el = a;
      let d = document.createElement('div');
      d.className = 'motes';
      let t = A(113);
      ((d.innerHTML = Array.from(
        { length: 35 },
        () =>
          `<i style="left:${(t() * 105).toFixed(2)}%;--n:${(2 + 5 * t()).toFixed(1)}px;animation-delay:-${t() * 10}s;animation-duration:${5 + 5 * t()}s"></i>`,
      ).join('')),
        this.el.appendChild(d));
    }
    resize(a, d) {
      ((this.width = a), (this.height = d));
      let t = (this.small = a / d <= 1.03),
        i = (this.hh = t ? d * 0.724 : S(a * 0.61, d * 1.02, d * 1.24)),
        r = (this.hx = (t ? 0.611 : 0.755) * a - i * 0.424),
        n = (this.hy = t ? d * 0.276 : -0.013 * d),
        o = this.el.querySelector('.portrait');
      o.style.cssText = `left:${r}px;top:${n}px;height:${i}px;width:${(i * 820) / 920}px`;
      let s = ha(this.el.querySelector('.panorama'), a, d);
      ((this.wind = ha(this.el.querySelector('.wind'), a, d, 1.4)),
        Fo(s, a, d, t, r, n, i),
        this.paint(0));
    }
    paint(a) {
      let { wind: d, width: t, height: i, hx: r, hy: n, hh: o, small: s } = this;
      d.clearRect(0, 0, t, i);
      let l = Math.max(0.52 * o, t - r - 0.32 * o),
        m = r + 0.517 * o,
        c = n + 0.202 * o;
      (B(d, '#573528', [
        m,
        c,
        m - 2,
        c - 38,
        m + 4,
        c - 32,
        m + o * 0.126,
        c + o * 0.48,
        m + o * 0.11,
        c + o * 0.5,
      ]),
        Ar(d, m, c, l, o * 0.377, a, !0));
      let L = s ? 0.9 * t : 0.65 * t,
        h = ((a * 16 + 0.146 * t) % (L + 180)) - 30,
        u = (s ? 0.53 : 0.556) * i - Math.sin(a * 0.32) * 6;
      Ba(d, h, u, S(i / 1060, 0.4, 0.93), a, '#273239');
    }
  };
  var _a = localSoundEffects[0];
  var Ot = localSoundEffects[1];
  var Qd = localSoundEffects[2];
  var ed = localSoundEffects[3];
  var ad = localSoundEffects[4];
  var ia = localSoundEffects[5];
  var Ta = localSoundEffects[6];
  var dd = localSoundEffects[7];
  var _t = localSoundEffects[8];
  var td = localSoundEffects[9];
  var ei = localSoundEffects[10];
  var ai = localSoundEffects[11];
  var Xd = localSoundEffects[12];
  var id = localSoundEffects[13];
  var di = localSoundEffects[14];
  var ti = localSoundEffects[15];
  var ii = localSoundEffects[16];
  var n0 = 12;
  function o0(e, a) {
    let d = atob(a.slice(a.indexOf(',') + 1)),
      t = e.createBuffer(1, (d.length - 44) / 2, 24e3),
      i = t.getChannelData(0);
    for (let r = 0, n = 44; r < i.length; r++, n += 2) {
      let o = d.charCodeAt(n) | (d.charCodeAt(n + 1) << 8);
      i[r] = ((o << 16) >> 16) / 32768;
    }
    return t;
  }
  var Ed = class {
    ctx;
    bus;
    buffers = new Map();
    voices = new Set();
    next = new Map();
    previous = new Map();
    vary = A(2304);
    constructor(a, d) {
      ((this.ctx = a), (this.bus = d));
    }
    release(a, d) {
      (a.gain.gain.setTargetAtTime(0, d, 0.003), a.source.stop(d + 0.016), this.voices.delete(a));
    }
    stop() {
      for (let a of this.voices) this.release(a, this.ctx.currentTime);
      this.next.clear();
    }
    play(a, d, { rate: t = 1, jitter: i = 0, wait: r = 0, pan: n = 0, gap: o = 0 } = {}) {
      let s = this.ctx,
        l = s.currentTime,
        m = typeof a == 'string' ? a : a[0];
      if (!m || d <= 0 || (o && l < (this.next.get(m) ?? 0))) return;
      if (this.voices.size >= n0) {
        let T,
          M = d;
        for (let j of this.voices) {
          let Q = j.level * S((j.until - l) / 0.12);
          Q <= M && ((T = j), (M = Q));
        }
        if (!T) return;
        this.release(T, l);
      }
      let c = m;
      if (typeof a != 'string' && a.length > 1) {
        let T = ((this.previous.get(m) ?? -1) + 1 + Math.floor(this.vary() * (a.length - 1))) % a.length;
        (this.previous.set(m, T), (c = a[T]));
      }
      let L = this.buffers.get(c);
      (L || ((L = o0(s, c)), this.buffers.set(c, L)), o && this.next.set(m, l + o));
      let h = s.createBufferSource(),
        u = s.createGain();
      h.buffer = L;
      let P = S(t * (1 + i * (2 * this.vary() - 1)), 0.42, 2.7);
      if (((h.playbackRate.value = P), (u.gain.value = d), h.connect(u), n && s.createStereoPanner)) {
        let T = s.createStereoPanner();
        ((T.pan.value = S(n, -1, 1)), u.connect(T).connect(this.bus));
      } else u.connect(this.bus);
      let D = l + Math.max(0, r),
        H = { source: h, gain: u, level: d, until: D + L.duration / P };
      return (
        this.voices.add(H),
        (h.onended = () => {
          (this.voices.delete(H), h.disconnect(), u.disconnect());
        }),
        h.start(D),
        !0
      );
    }
  };
  var Zd = class {
    ctx;
    url;
    gain;
    bus;
    track;
    pauseTimer;
    volume = 0;
    constructor(a, d, t) {
      ((this.ctx = a),
        (this.url = t),
        (this.bus = a.createGain()),
        (this.gain = this.bus.gain),
        (this.gain.value = 0),
        this.bus.connect(d));
    }
    play() {
      if (!(!this.volume || (this.track && !this.track.paused)))
        try {
          if (!this.track) {
            let a = new Audio();
            ((a.loop = !0),
              this.ctx.createMediaElementSource(a).connect(this.bus),
              (a.src = this.url),
              (this.track = a));
          }
          this.track.play().catch(() => {});
        } catch {}
    }
    level(a, d) {
      this.volume = a;
      let t = this.ctx.currentTime;
      (this.gain.cancelScheduledValues(t),
        this.gain.setTargetAtTime(a, t, a ? 0.08 : 0.018),
        window.clearTimeout(this.pauseTimer),
        a
          ? this.play()
          : this.track &&
            !this.track.paused &&
            (d
              ? this.track.pause()
              : (this.pauseTimer = window.setTimeout(() => this.track?.pause(), 115))));
    }
    accent() {
      if (!this.volume) return;
      let a = this.ctx.currentTime;
      (this.gain.cancelScheduledValues(a),
        this.gain.setTargetAtTime(this.volume * 0.38, a, 0.012),
        this.gain.setTargetAtTime(this.volume, a + 0.16, 0.14));
    }
  };
  var Xr = '1876-melody';
  function s0() {
    try {
      return localStorage.getItem(Xr) !== 'false';
    } catch {
      return !0;
    }
  }
  var rd = class {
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
    score = s0();
    suspended = !1;
    constructor(a, d) {
      ((this.song = d), (this.enabled = a));
    }
    unlock() {
      if (!(!this.enabled || this.suspended)) {
        if (this.ctx?.state === 'running') {
          this.soundtrack?.play();
          return;
        }
        try {
          if (!this.ctx) {
            let a = new AudioContext({ latencyHint: 'interactive' });
            ((this.ctx = a), (this.master = a.createGain()), (this.master.gain.value = 0.78));
            let d = a.createDynamicsCompressor();
            ((d.threshold.value = -12),
              (d.knee.value = 9),
              (d.attack.value = 0.003),
              (d.release.value = 0.125),
              (d.ratio.value = 6),
              this.master.connect(d).connect(a.destination),
              (this.foley = new Ed(a, this.master)),
              (this.soundtrack = new Zd(a, this.master, this.song)));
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
      let a = this.ctx.currentTime,
        d = this.enabled && !this.suspended;
      (d || this.foley?.stop(),
        this.master.gain.setTargetAtTime(d ? 0.78 : 0, a, 0.007),
        this.soundtrack?.level(d ? this.bed() : 0, this.suspended));
    }
    toggleScore() {
      this.score = !this.score;
      try {
        localStorage.setItem(Xr, JSON.stringify(this.score));
      } catch {}
      this.level();
    }
    set(a) {
      ((a === 'quiet' || a === 'menu' || (this.scene === 'end' && a !== 'end')) &&
        (this.foley?.stop(), (this.lastCue = -1)),
        (this.scene = a),
        this.level());
    }
    sample(a, d, t) {
      this.enabled &&
        !this.suspended &&
        this.ctx &&
        this.effectsVolume > 0 &&
        this.foley?.play(a, d * this.effectsVolume, t) &&
        (this.lastCue = this.ctx.currentTime);
    }
    accent() {
      this.soundtrack?.accent();
    }
    tap() {
      this.ctx &&
        this.ctx.currentTime - this.lastCue > 0.035 &&
        this.sample(di, 0.138, { jitter: 0.063 });
    }
    chime(a = 1, d = 0.21, t = 0) {
      this.sample(id, d, { rate: a, wait: t });
    }
    flourish(a = !0) {
      (this.accent(),
        this.sample(dd, 0.35, { rate: a ? 0.89 : 1 }),
        (a ? [1, 1.5, 2] : [1.19, 1, 0.75]).forEach((t, i) =>
          this.chime(t, 0.33 - i * 0.035, 0.04 + i * (a ? 0.103 : 0.153)),
        ));
    }
    finish(a) {
      (this.foley?.stop(),
        this.set('end'),
        this.sample(ei, 0.41, { rate: a ? 1.02 : 0.79 }),
        this.sample(dd, 0.4, { rate: a ? 0.89 : 1, wait: 0.015 }),
        (a ? [1, 1.5, 2, 2.24, 2.52, 2] : [1.19, 1, 0.89, 0.75]).forEach((t, i) =>
          this.chime(t, 0.38 - 0.022 * i, 0.05 + i * (a ? 0.126 : 0.212)),
        ),
        this.sample(dd, 0.28, { rate: a ? 1.333 : 0.667, wait: a ? 0.685 : 0.72 }));
    }
  };
  var f = '#15242d',
    Me = '#ffdfa1';
  function b(e, a, d, t) {
    ((e.lineWidth = d), B(e, a, t, !1));
  }
  function I(e, a, d, t = '', i = 1.2) {
    let r = new Path2D(a);
    ((e.fillStyle = d), e.fill(r), t && ((e.strokeStyle = t), (e.lineWidth = i), e.stroke(r)));
  }
  function U(e, a, d, t, i, r) {
    ((e.fillStyle = a), e.fillRect(d, t, i, r));
  }
  function ra(e, a, d, t, i) {
    let r = e.createRadialGradient(a, d, 0, a, d, t);
    (r.addColorStop(0, i),
      r.addColorStop(1, i.slice(0, 7) + '00'),
      (e.fillStyle = r),
      e.fillRect(a - t, d - t, t * 2, t * 2));
  }
  function Pa(e, a, d, t, i, r = !1, n = !1) {
    let o = r
      ? ['#63584d', '#70624e', '#524e48', '#444647', '#373e41', '#474948', '#9b784d']
      : ['#fed68e', '#f5ca80', '#eeb673', '#de9e5b', '#ffdfa0', '#ffdfa0', '#e3a666'];
    (U(e, r ? '#222d32' : '#a36440', 0, -d, a, d),
      e.save(),
      e.beginPath(),
      e.rect(0, -d, a, d),
      e.clip());
    let l = 0;
    for (let m = -d; m < 0;) {
      let c = t * (0.8 + i() * 0.48);
      for (let L = -t * i(); L < a;) {
        let h = t * (1.1 + i() * 2.2),
          u = 0.16 * t * i(),
          P = t * (n ? 0.047 : 0.095),
          D = L + h - P,
          H = m + c - P,
          T = o[Math.floor(i() * (o.length - 0.6))];
        if (
          (B(e, T, [
            L + u,
            m + u * 0.3,
            D - u,
            m,
            D,
            m + u,
            D - 0.2 * u,
            H - u,
            D - u * 1.2,
            H,
            L + u * 0.4,
            H - u * 0.35,
            L,
            H - u,
            L,
            m + u,
          ]),
          i() < 0.62 &&
            B(e, r ? '#c7996250' : '#ffeabaaf', [
              L + u,
              m + u * 0.3,
              D - u,
              m,
              L + u * 0.6,
              m + 0.06 * t,
              L + 0.06 * t,
              m + c * 0.6,
            ]),
          n)
        ) {
          for (let M = 0; M < 3; M++) {
            let j = L + i() * h,
              Q = m + c * i(),
              y = 0.7 + i() * 2.5;
            B(e, i() < 0.5 ? '#15242d48' : '#ffe8aa66', [
              j,
              Q,
              j + y,
              Q - 0.8,
              j + y * 0.56,
              Q + 0.19,
              j - 0.7,
              Q + 0.62,
            ]);
          }
          if (i() < 0.26)
            for (let M = 0; M < 6; M++) {
              let j = L + 2 + M * 1.9;
              B(e, r ? '#18232a8d' : '#77473277', [j, H, j + c * 0.46, H - i() * c * 0.75, j + 1, H]);
            }
        }
        L += h;
      }
      (n && U(e, r ? '#d69a6066' : '#fff3b58c', l++ % 2 ? 0 : a - t * 1.2, m, t * 1.2, c * 0.94),
        (m += c));
    }
    e.restore();
  }
  function gd(e, a, d, t, i, r = !1) {
    (e.save(), e.translate(a, d), e.scale(t / 24, i / 48));
    let n = r ? '#9b734d' : '#ffecaf';
    I(e, 'M-16 2V-35C-15-59 15-58 16-35V2Z', r ? '#242e32' : '#8b5536', f, 1.1);
    for (let o = 0; o < 7; o++) {
      let s = (o - 3) * 0.45;
      (e.save(),
        e.translate(0, -35),
        e.rotate(s),
        B(e, o === 3 ? n : r ? '#765d45' : '#dfa258', [-2.7, -12, -3.4, -18, 2.8, -18, 2.4, -11]),
        e.restore());
    }
    (I(e, 'M-12 0V-35C-11-52 11-52 12-35V0Z', f),
      I(e, 'M-12 0V-33Q-10-43-5-43L-6-5H11L12 0Z', r ? '#a65a29' : '#5d4030'),
      B(e, r ? '#4d4640' : '#af713e', [-14, 1, 15, 1, 17, 6, -14, 8]),
      U(e, n, -17, -2, 34, 4),
      b(e, f, 2.25, [-17, 2, 17, 2, 16, 5]),
      e.restore());
  }
  function l0(e) {
    B(e, f, [-120, -251, -20, -332, 19, -333, 117, -260, 102, -249, 25, -266, -98, -242]);
    let a = [
      [-118, -256, 24, -273, -10, -331, 18, -332],
      [24, -273, 118, -257, 18, -332, 20, -332],
    ];
    for (let [d, [t, i, r, n, o, s, l, m]] of a.entries()) {
      let c = (L, h) => [O(O(t, r, L), O(o, l, L), h), O(O(i, n, L), O(s, m, L), h)];
      B(e, d ? '#6e281f' : '#c63b1b', [t, i, r, n, l, m, o, s]);
      for (let L = 0; L < 8; L++) {
        let h = L / 8,
          u = h + 0.125,
          P = 18 - L * 2;
        for (let D = 0; D < P; D++) {
          let H = D / P,
            T = (D + 1) / P;
          (B(e, d ? (D % 3 ? '#291f24' : '#472126') : D % 2 ? '#8a2d19' : '#a82e17', [
            ...c(H, h),
            ...c(T, h),
            ...c(H + 0.36 / P, u),
          ]),
            B(e, d ? '#b13c1c' : '#f4792a', [...c(H, h), ...c(H + 0.08 / P, h), ...c(H + 0.8 / P, u)]));
        }
        b(e, d ? '#231f26' : '#6d2c22', 1, [...c(0, h), ...c(1, h)]);
      }
    }
    (b(e, f, 4, [-120, -252, -12, -334, 19, -334, 119, -257]),
      b(e, '#ffc66f', 3, [-118, -254, -10, -331, 16, -331, 24, -274]),
      b(e, '#ff802f', 2, [-117, -255, 26, -272]));
  }
  function Er(e) {
    let a = A(553);
    (e.save(), (e.lineJoin = 'round'), B(e, f, [-109, 22, -103, -254, 27, -273, 105, -254, 111, 20]));
    for (let d of [!1, !0]) {
      let t = d ? 76 : 125;
      (e.save(),
        d ? e.transform(1, 0.2, 0.012, 1, 26, -9) : e.transform(1, -0.14, -0.011, 1, -101, 9),
        Pa(e, t, 256, 10.4, a, d, !0),
        d
          ? B(e, '#101f2be5', [17, 0, 51, -120, 43, -117, 74, -238, 80, -230, 80, 0])
          : B(e, '#862e1740', [0, -35, 117, -151, 94, -99, 125, -136, 126, 0, 0, 0]));
      for (let i = 0; i < 2; i++) {
        let r = -154 - i * 70;
        (B(e, f, [0, r - 4, t, r - 3, t, r + 3, 5, r + 4]),
          U(e, d ? '#86684b' : Me, -2, r - 5, t + 4, 4),
          B(e, d ? '#12212c70' : '#62342188', [0, r + 2, t, r + 1, t, r + 5, 0, r + 9]));
      }
      U(e, f, 0, -252, t, 16);
      for (let i = 2; i < t; i += 15)
        (B(e, f, [i, -244, i + 12, -243, i + 11, -228, i + 5, -226]),
          B(e, d ? '#795134' : '#c5662b', [i, -242, i + 9, -243, i + 3, -229]),
          U(e, d ? '#deb064' : '#fbd578', i, -242, 3, 8));
      if (d) {
        gd(e, 37, -172, 21, 41, !0);
        for (let i of [14, 49]) U(e, f, i, -119, 7, 24);
        for (let i = 0; i < 68; i++) {
          let r = 8 + a() * 55,
            n = -201 + a() * 187;
          B(e, '#15242d96', [r, n, r + 14, n - 22, r + 1.55, n]);
        }
      } else {
        (gd(e, 34, -170, 24, 43), gd(e, 90, -170, 24, 43));
        for (let i of [19, 98]) (U(e, '#fff2b6', i, -109, 9, 25), U(e, f, i, -110, 7, 24));
        gd(e, 62, 1, 33, 69);
        for (let i = 0; i < 7; i++)
          U(
            e,
            i % 2 ? '#50352a' : '#71452a',
            51 + i * 3,
            -44 + Math.abs(i - 3) * 2,
            2,
            44 - Math.abs(i - 3) * 2,
          );
        (U(e, f, 47, -14, 30, 3), U(e, f, 47, -32, 30, 3));
        for (let i = 0; i < 21; i++) U(e, i % 2 ? Me : '#ffe5a1', 0, -233 + i * 10.2, 2 + a() * 6, 8.7);
        b(
          e,
          '#6f4832',
          1.5,
          [4, -136, 14, -128, 13, -122, 32, -115, 30, -95, 39, -88, 31, -83, 39, -69],
        );
      }
      e.restore();
    }
    (l0(e), e.restore());
  }
  function Zr(e, a, d, t) {
    return (
      '<canvas class="panorama" aria-hidden="true"></canvas><canvas class="wind" aria-hidden="true"></canvas><div class="portrait" aria-hidden="true">' +
      d +
      '</div><div class="footshade"></div><div class="mast"><div class="crest">' +
      Ad +
      '</div><h1 aria-label="' +
      e +
      ' · Crna Gora 1876">' +
      a +
      '<span class="date">CRNA GORA <b>✦</b> 1876</span></h1></div><div class="start">' +
      Wa('play', 'Igraj') +
      '</div><nav aria-label="Glavni meni">' +
      t
        .map(
          ([i, r, n]) => '<button data-action="' + i + '">' + E(n) + '<span>' + r + '</span></button>',
        )
        .join('<i></i>') +
      '</nav><div class="tools">' +
      vt('sound', 'Zvuk', 'sound') +
      vt('screen', 'Cijeli ekran', 'fullscreen') +
      '</div>'
    );
  }
  var Ma = (e, a) => ({ x: e, y: a }),
    Ua = (e, a) => Math.hypot(e.x - a.x, e.y - a.y),
    Ja = (e, a, d) => Ma(O(e.x, a.x, d), O(e.y, a.y, d));
  var ni = class {
    dots = [];
    length = 0;
    constructor(a) {
      let d = a.map(([i, r]) => Ma(i, r)),
        t = (i) => {
          let r = this.dots.at(-1);
          if (r) {
            let n = Ua(i, r);
            if (n < 0.001) return;
            this.length += n;
          }
          this.dots.push({ ...i, d: this.length });
        };
      t(d[0]);
      for (let i = 1; i < d.length - 1; i++) {
        let r = d[i],
          n = d[i - 1],
          o = d[i + 1],
          s = Math.min(94, 0.48 * Ua(r, n), 0.48 * Ua(r, o)),
          l = Ja(r, n, s / Ua(r, n)),
          m = Ja(r, o, s / Ua(r, o));
        for (let c = 0; c <= 12; c++) {
          let L = c / 12;
          t(Ja(Ja(l, r, L), Ja(r, m, L), L));
        }
      }
      t(d.at(-1));
    }
    at(a, d = 0) {
      let t = 0,
        i = this.dots.length - 1;
      for (; i - t > 1;) {
        let m = (i + t) >> 1;
        this.dots[m].d <= a ? (t = m) : (i = m);
      }
      let r = this.dots[t],
        n = this.dots[i],
        o = n.d - r.d,
        s = S((a - r.d) / o),
        l = d / o;
      return Ma(O(r.x, n.x, s) - (n.y - r.y) * l, O(r.y, n.y, s) + (n.x - r.x) * l);
    }
    closest(a) {
      let d = 1 / 0,
        t = 0;
      for (let i = 1; i < this.dots.length; i++) {
        let r = this.dots[i - 1],
          n = this.dots[i],
          o = n.x - r.x,
          s = n.y - r.y,
          l = S(((a.x - r.x) * o + (a.y - r.y) * s) / (o * o + s * s)),
          m = (a.x - r.x - l * o) ** 2 + (a.y - r.y - l * s) ** 2;
        m < d && ((d = m), (t = O(r.d, n.d, l)));
      }
      return { ...this.at(t), d: t };
    }
  };
  var v = (e, ...a) => ({ title: e, groups: a });
  function Vd(e, a, d, t, i, r, n, o, s, l) {
    return {
      name: e,
      roman: a,
      when: d,
      aim: t,
      after: i,
      money: r,
      roads: n.map((m) => new ni(m)),
      sites: o.map(([m, c]) => Ma(m, c)),
      start: Ma(...s),
      waves: l,
    };
  }
  var c0 = [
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
    gr = [
      [480, 318],
      [620, 318],
      [698, 470],
      [836, 425],
      [832, 280],
      [973, 248],
    ],
    Vr = [
      [676, 300],
      [782, 320],
      [854, 169],
      [969, 171],
    ],
    ri = [
      [710, 325],
      [778, 198],
      [861, 312],
      [976, 313],
    ],
    $0 = [
      Vd(
        'Grahovo',
        'I',
        'Početak jula 1876.',
        'Sačuvaj prilaz selu.',
        'S Grahova su crnogorski bataljoni krenuli prema Hercegovini. Na putu su im se pridružili hercegovački ustanici.',
        225,
        [c0],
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
          v('Izvidnica', [0, 'line', 7, 1.18]),
          v('U trku', [0, 'line', 4], [0, 'scout', 6, 0.68]),
          v('Zbijeni redovi', [0, 'line', 9, 0.57], [0, 'guard', 2, 1.1], [0, 'scout', 4]),
          v('Garda', [0, 'guard', 3], [0, 'line', 6, 0.63], [0, 'guard', 2], [0, 'scout', 5, 0.51]),
          v(
            'Pod barjakom',
            [0, 'standard', 1],
            [0, 'guard', 4, 0.84],
            [0, 'line', 10, 0.48],
            [0, 'scout', 7, 0.58],
            [0, 'guard', 2],
          ),
        ],
      ),
      Vd(
        'Bišina',
        'II',
        'Jul 1876.',
        'Zadrži oba prilaza mostu.',
        'Poslije neuspjeha kod Bišine, nedaleko od Nevesinja, Sjeverni odred povukao se prema crnogorskoj granici.',
        285,
        [
          [[0, 146], [167, 134], [293, 269], [322, 107], [441, 125], ...gr],
          [[0, 469], [148, 467], [230, 330], [324, 505], [455, 465], ...gr],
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
          v('Dvije staze', [0, 'line', 7, 1.08], [1, 'line', 7, 1, 1.5]),
          v('Brza smjena', [1, 'scout', 8, 0.75], [0, 'guard', 3, 1.6, 0.8], [0, 'line', 5]),
          v('Prvi konjanici', [0, 'horse', 3, 1.9], [1, 'line', 10, 0.76, 0.8], [0, 'scout', 6, 0.68]),
          v(
            'Prolaz kroz šumu',
            [1, 'standard', 1],
            [0, 'guard', 5, 1.25],
            [1, 'line', 11, 0.64],
            [0, 'horse', 3, 1.15],
          ),
          v(
            'S obje strane',
            [0, 'horse', 5, 1.05],
            [1, 'guard', 5, 1.15],
            [1, 'scout', 9, 0.48],
            [0, 'line', 8, 0.6],
          ),
          v(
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
      Vd(
        'Vrbica',
        'III',
        '27. jul 1876. · Predveče',
        'Odbrani logor prije svitanja.',
        'Uoči bitke crnogorski borci i hercegovački ustanici okupili su se kod sela Vrbice. Osmanska vojska stigla je u Bileću.',
        315,
        [
          [[0, 184], [178, 162], [267, 366], [466, 382], [421, 129], [595, 126], ...Vr],
          [[0, 460], [201, 481], [295, 272], [394, 205], [521, 493], [702, 482], ...Vr],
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
          v('U sumrak', [0, 'line', 7, 0.76], [1, 'scout', 7, 0.84, 0.85], [0, 'guard', 2]),
          v(
            'Noćna straža',
            [1, 'guard', 5, 1.2],
            [0, 'horse', 4, 1.55],
            [1, 'line', 6, 0.75],
            [0, 'scout', 5, 0.6],
          ),
          v(
            'Osmanski barjaci',
            [0, 'standard', 1],
            [1, 'standard', 1, 1, 2],
            [0, 'line', 10, 0.62],
            [1, 'line', 11, 0.58],
            [0, 'horse', 3],
          ),
          v(
            'Konjica',
            [1, 'horse', 6, 1.18],
            [0, 'guard', 6, 1.12],
            [0, 'scout', 8, 0.48],
            [1, 'horse', 3, 0.92],
          ),
          v(
            'Među borovima',
            [0, 'line', 14, 0.53],
            [1, 'guard', 6, 1.07, 1],
            [0, 'standard', 2, 1.3],
            [1, 'horse', 5, 1.08],
            [0, 'guard', 4],
          ),
          v(
            'Pred zoru',
            [0, 'guard', 6, 0.84],
            [1, 'horse', 6, 1.4],
            [1, 'scout', 10, 0.48],
            [0, 'horse', 4, 0.87],
            [0, 'guard', 4],
          ),
          v(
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
      Vd(
        'Vučji do',
        'IV',
        '28. jul 1876. · Jutro',
        'Izdrži osam talasa i sačuvaj barjak.',
        'Na Vučjem dolu crnogorska vojska i hercegovački ustanici pod vođstvom knjaza Nikole odnijeli su pobjedu. Velji rat trajao je do 1878. godine.',
        365,
        [
          [[0, 112], [170, 105], [310, 247], [363, 99], [609, 122], ...ri],
          [[0, 306], [168, 309], [327, 432], [479, 238], [569, 308], ...ri],
          [[0, 499], [179, 503], [284, 392], [452, 496], [621, 482], ...ri],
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
          v(
            'Tri pravca',
            [0, 'line', 7, 1.09],
            [1, 'line', 6, 0.97, 2.1],
            [2, 'scout', 7, 0.83, 1],
            [1, 'guard', 2],
          ),
          v(
            'Prvi pritisak',
            [0, 'scout', 6, 0.8],
            [1, 'guard', 5, 1.3],
            [2, 'horse', 5, 1.28, 0.92],
            [0, 'line', 6, 0.7],
            [1, 'scout', 5, 0.68],
          ),
          v(
            'Na visoravni',
            [0, 'guard', 6, 1.23],
            [1, 'standard', 2, 1.8],
            [1, 'line', 9, 0.69],
            [2, 'line', 10, 0.83],
            [0, 'horse', 3],
          ),
          v(
            'Konjanici iz doline',
            [0, 'horse', 6, 1.27],
            [1, 'horse', 5, 1.06, 1.65],
            [2, 'horse', 6, 1.06, 3.2],
            [1, 'guard', 5],
          ),
          v(
            'Zastave u dimu',
            [2, 'standard', 2, 1.25],
            [2, 'line', 12, 0.58],
            [1, 'guard', 7, 1.05],
            [0, 'line', 10, 0.67],
            [1, 'horse', 4],
            [0, 'guard', 4],
          ),
          v(
            'Juriš garde',
            [0, 'guard', 7, 1.03],
            [1, 'guard', 6, 1.12, 0.7],
            [2, 'guard', 6, 1.08, 1],
            [0, 'scout', 8, 0.51],
            [1, 'horse', 6, 0.8],
            [2, 'line', 6, 0.59],
          ),
          v(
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
          v(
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
  function m0(e, a, d, t, i) {
    (k(e, '#0a1a2388', a, d, t, i), k(e, '#111d2345', a + t * 0.14, d, t * 1.2, i * 1.2));
  }
  function Cd(e, a, d, t, i = !1) {
    (e.save(),
      e.translate(a, d),
      e.scale(t, t),
      (e.lineJoin = 'round'),
      m0(e, 0, -1, 29, 7),
      I(e, 'M-29 0L-10-36L13-37L30-6L6 2Z', i ? '#ad311c' : '#c7a475', f, 2),
      B(e, i ? '#e85a22' : '#ffe1a0', [-27, -1, -10, -34, 6, 0]),
      B(e, '#563429', [-7, -34, 12, -35, 28, -6, 19, -5]),
      B(e, f, [-20, -1, -10, -23, -4, 1]),
      b(e, f, 1.4, [-35, 2, -8, -37, 14, -37, 36, -2]),
      B(e, '#fff9d1', [-26, -1, -12, -32, -20, -2, -10, -22, -19, 0]),
      i && (b(e, '#fee390', 2, [-3, -27, 17, -29]), b(e, '#fee390', 2, [3, -31, 14, -7])),
      e.restore());
  }
  var Cr = new Map();
  function Yr(e, a, d, t, i) {
    let r = A(125),
      n = d ? 55 : 33;
    if (
      (e.save(),
      (e.lineJoin = 'round'),
      I(e, 'M-39-20L-18-28L81-17L48 1L7 6Z', '#261f2252'),
      e.save(),
      e.translate(-35, -8),
      e.transform(1, 0.29, 0, 1, 0, 0),
      U(e, f, -2, -n - 2, 44, n + 4),
      t)
    )
      for (let s = 0; s < n; s += 5) U(e, s % 2 ? '#bb7034' : '#9f5426', 0, -n + s, 40, 4.2);
    else Pa(e, 40, n, 5.4, r);
    (U(e, f, 11, -25, 17, 25), U(e, '#733d21', 13, -22, 10, 22), U(e, '#f5c27d', 9, -27, 21, 3));
    for (let s = 0; s < 3; s++) U(e, '#412723', 15 + s * 3, -22, 1, 22);
    if (
      (b(e, '#cc843e', 1.8, [13, -20, 23, -20, 23, -19, 13, -5, 23, -5]),
      d && (U(e, f, 13, -48, 14, 13), U(e, '#ffd57a', 14, -47, 5, 7), U(e, Me, 10, -35, 20, 2)),
      e.restore(),
      e.save(),
      e.translate(5, 3),
      e.transform(1, -0.39, 0, 1, 0, 0),
      U(e, f, -1, -n - 1, 37, n + 3),
      t)
    )
      for (let s = 0; s < n; s += 5) U(e, '#553320', 0, -n + s, 34, 4);
    else Pa(e, 34, n, 5, r, !0);
    for (let s of d ? [0, 1] : [0])
      for (let l of [4, 21])
        (U(e, f, l, -23 - 22 * s, 9, 12),
          U(e, '#cc8752', l + 1, -22 - 22 * s, 3, 8),
          U(e, '#cca067', l - 2, -12 - 22 * s, 13, 1.8));
    (U(e, '#10191f80', 0, -n, 35, 8),
      e.restore(),
      e.translate(0, -n),
      I(e, 'M-38-8L-17-36L7 5Z', t ? '#c6793d' : '#ffe1a0', f, 2.8),
      I(e, 'M-10-12L-21-15L-21-23L-11-19Z', f),
      I(
        e,
        'M-44-7L-18-42L18-54L46-11L5 7L-18-33L-39-4Z',
        i ? '#fff2d6' : a ? '#bd3a1a' : '#384548',
        f,
        3,
      ));
    let o = i ? '#b6ced4' : a ? '#75241c' : '#12202a';
    for (let s = 0; s < 8; s++) b(e, o, 1.05, [-16 + s * 4.9, -39 - s * 1.63, 6 + s * 5, 3 - s * 2.04]);
    for (let s = 0; s < 6; s++) b(e, o, 1.3, [-11 + 4 * s, -30 + 6.6 * s, 26 + 3.9 * s, -43 + 6.4 * s]);
    (B(e, i ? '#fff9ea' : a ? '#f78332' : '#748581', [-40, -9, -18, -42, 18, -54, 20, -50, -17, -36]),
      b(e, Me, 2, [-42, -7, -18, -40, 5, 5]),
      t ||
        (I(e, 'M7-39V-59L14-62L19-59V-43Z', '#bc7244', f, 2.2),
        U(e, Me, 8, -59, 5, 17),
        U(e, f, 5, -63, 16, 5)),
      e.restore());
  }
  function x(e, a, d, t, i, r, n = !1) {
    (e.save(), (e.lineCap = 'round'));
    for (let o = 0; o < r; o++) {
      let s = a + (o * t) / r,
        l = d + (o * i) / r,
        m = a + ((o + 1) * t) / r,
        c = d + ((o + 1) * i) / r;
      n
        ? (b(e, f, 10, [s, l - 4, m, c - 4]),
          b(e, o % 2 ? '#bf9263' : '#a28665', 7, [s, l - 5, m, c - 5]),
          b(e, '#ffe4a6', 3, [s, l - 8, m - 1, c - 8]))
        : (b(e, f, 4, [s, l - 7, m, c - 7]), b(e, '#e7a65b', 1.8, [s, l - 8, m, c - 8]));
    }
    if (!n)
      for (let o = 0; o <= r; o++) {
        let s = a + (o * t) / r,
          l = d + (o * i) / r;
        (b(e, f, 4, [s, l, s - 1, l - 11]), b(e, '#e7a65b', 1.7, [s - 1, l - 2, s - 2, l - 12]));
      }
    e.restore();
  }
  function u0(e, a, d) {
    (e.save(), (e.lineJoin = 'round'), (e.lineCap = 'round'));
    let t = A(918);
    switch ((k(e, '#30211e68', 2, -2, 48, 12), a)) {
      case 'tower':
      case 'keep':
        (e.save(),
          e.scale(0.3, 0.3),
          Er(e),
          e.restore(),
          a === 'keep' && (e.translate(-26, 4), e.scale(0.71, 0.71), Yr(e, !0, !1, !1, d)));
        break;
      case 'pit':
        for (let i = 0; i < 7; i++)
          ge(
            e,
            -47 + t() * 54,
            -17 + i * 3,
            21 + t() * 34,
            (7 - i) * 8,
            ['#323c3c', '#838173', '#f8d399'],
            t,
          );
        for (let i = 0; i < 8; i++) {
          let r = -22 + (i % 4) * 15,
            n = -Math.floor(i / 4) * 9;
          (U(e, f, r, n - 9, 15, 10),
            U(e, '#d2a46b', r + 1, n - 8, 12, 7),
            U(e, Me, r + 1, n - 8, 12, 2));
        }
        break;
      case 'camp':
      case 'den':
        (Cd(e, -14, -13, 1.15, a === 'camp'), Cd(e, 19, -1, 0.92), Cd(e, -30, 3, 0.66));
        break;
      case 'fair':
        for (let i = 0; i < 2; i++) {
          (e.save(),
            e.translate(i ? 18 : -19, i ? 3 : -8),
            U(e, f, -23, -35, 46, 33),
            U(e, '#824623', -20, -14, 40, 10));
          for (let r = 0; r < 7; r++) k(e, r % 2 ? '#ee9a28' : '#de3c1d', r * 5 - 15, -15, 3, 3);
          for (let r = 0; r < 6; r++) {
            let n = -20 + r * 7;
            (B(e, r % 2 ? '#bd2618' : Me, [n - 2, -24, n + 5, -22, n + 11, -41, n + 4, -42]),
              k(e, r % 2 ? '#922213' : '#eed797', n + 1.5, -23, 3.8, 3));
          }
          (b(e, f, 2.3, [-22, -24, -16, -42, 26, -41, 19, -23]), e.restore());
        }
        break;
      case 'well':
        (k(e, f, 0, -4, 26, 11),
          U(e, '#b58555', -24, -19, 48, 14),
          k(e, Me, 0, -19, 26, 10),
          k(e, f, 0, -19, 19, 6),
          b(e, f, 4, [-20, -21, -20, -50, 20, -50, 20, -18]),
          I(e, 'M-29-45L-19-64L21-64L31-45Z', '#ac311c', f, 3));
        break;
      default: {
        let i = a === 'pen',
          r = a === 'saw';
        if (
          (e.save(),
          (i || r) && (e.translate(-16, -13), e.scale(0.78, 0.78)),
          Yr(e, a !== 'hut' && a !== 'saw', a === 'barn' || a === 'mill', r || i || a === 'barn', d),
          e.restore(),
          i && (x(e, -49, -8, 47, 17, 4), x(e, 0, 9, 44, -14, 4)),
          r)
        )
          for (let n = 0; n < 6; n++) {
            let o = 2 + 11 * (n % 3) + Math.floor(n / 3) * 5,
              s = -3 - Math.floor(n / 3) * 9;
            (b(e, f, 11, [o, s, o + 25, s - 9]),
              b(e, '#8a3f1d', 8, [o, s, o + 25, s - 9]),
              k(e, f, o, s, 6, 6),
              k(e, Me, o, s, 4.8, 4.8),
              k(e, '#ae5225', o, s, 2, 2));
          }
        if (a === 'mill') {
          (e.translate(28, -20),
            e.scale(0.75, 1),
            k(e, f, 0, 0, 25, 25),
            k(e, '#bc672c', 0, 0, 23, 23),
            k(e, f, 0, 0, 19, 19));
          for (let n = 0; n < 12; n++) (e.rotate(Te / 12), b(e, '#e49547', 3, [0, 0, 24, 0]));
          k(e, f, 0, 0, 6, 6);
        }
      }
    }
    e.restore();
  }
  function qe(e, a, d, t, i, r = !1) {
    let n = a + Number(r),
      o = Cr.get(n);
    if (!o) {
      let s = ba(172, 151, 2);
      (s.translate(79, 132), u0(s, a, r), (o = s.canvas), Cr.set(n, o));
    }
    e.drawImage(o, d - 79 * i, t - 132 * i, 172 * i, 151 * i);
  }
  function Yd(e, a, d, t, i, r = 1) {
    e.save();
    let n = e.globalAlpha;
    for (let o = 0; o < 8; o++) {
      let s = ee(o / 8 + i * 0.34, 1),
        l = Math.sin(o * 7 + s * 5);
      ((e.globalAlpha = n * 0.45 * (1 - s) ** 1.6),
        k(
          e,
          '#fff5e5',
          a + (s * s * r * 34 + s * l * 9) * t,
          d - s * 59 * t,
          (3 + 9 * s) * t,
          (5 + 6 * s) * t,
        ));
    }
    e.restore();
  }
  function oi(e, a, d, t, i) {
    (ra(e, a, d, t * (1 + 0.09 * Math.sin(13 * i)), '#ff9a2fc9'),
      k(e, '#fff4a4', a, d, t * 0.09, t * 0.12));
  }
  function Kd(e, a, d, t, i, r = 1, n = !1, o = !1) {
    (e.save(), e.translate(a, d), e.scale(r * t, t), (e.lineCap = 'round'));
    let s = n ? 1 : 0,
      l = s * Math.sin(2 * i) * 0.92,
      m = n ? 0.05 : Math.min(1, Math.max(0, Math.sin(i * 0.45) * 2));
    k(e, '#221d1c65', 0, 0, 16, 4);
    for (let c = 0; c < 4; c++) {
      let L = i + (c === 0 || c === 3 ? 0 : Math.PI) + 0.45 * (c % 2),
        h = (c < 2 ? -9 : 6) + (c % 2) * 3;
      b(e, f, 2.72, [h, -8, h + s * Math.cos(L) * 3, -1 - s * Math.max(0, Math.sin(L)) * 3]);
    }
    (e.translate(0, l - 11), k(e, f, -1, 0, 15, 10), k(e, o ? '#81614a' : '#ceaa75', -1, 0, 13.6, 8.5));
    for (let c = 0; c < 5; c++) {
      let L = c * 5 - 12,
        h = (c % 2) - 3;
      k(e, o ? '#ad8158' : '#fff3cf', L, h, 5.4, 5.7);
    }
    (e.translate(11, -3),
      e.rotate(m * 1.18 - 0.15),
      k(e, f, 5, 2, 5, 7, -0.65),
      k(e, '#6a4a34', 6, 2, 4, 5, -0.7),
      k(e, f, 2, -1, 5, 2, 0.12),
      k(e, '#fff4d5', 6, 1, 0.95, 0.95),
      k(e, o ? '#966443' : Me, 4, -3, 4, 2.8),
      e.restore());
  }
  var Fd = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 327 590" aria-hidden="true" fill="#16242a" stroke-linejoin="round" stroke-linecap="round">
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
  var vd = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 623 151" fill="currentColor" fill-rule="evenodd" aria-hidden="true">
  <path transform="translate(0 0)" d="M0 4H63V12L50 16V72L89 16L75 12V4H120V12L108 16L77 58L116 134L126 138V146H76V138L79 136L54 84L50 90V134L62 138V146H0V138L13 134V16L0 12Z"/>
  <path transform="translate(132 0)" d="M0 146V138L10 134L44 4H77L111 134L121 138V146H55V138L69 134L63 110H31L25 134L38 138V146ZM34 97H60L47 43Z"/>
  <path transform="translate(259 0)" d="M1 4H111V53H102L94 26Q91 16 79 16H75V134L91 138V146H21V138L37 134V16H33Q21 16 18 26L10 53H1Z"/>
  <path transform="translate(263 -31)" d="M114 35H181V43L167 47V134Q167 162 185 162Q205 162 205 132L204 48L189 43V35H234V43L222 48L221 137Q219 180 178 180Q133 180 130 140L129 47L114 43Z"/>
  <path transform="translate(503 0)" d="M0 4H50L92 93V16L76 12V4H120V12L108 16V146H80L28 38V133L44 138V146H0V138L13 133V16L0 12Z"/>
</svg>
`;
  var c2 = Zr('Katun', vd, Fd, [
    ['creative', 'Po volji', 'leaf'],
    ['journal', 'Zapisi', 'book'],
    ['help', 'Kako igrati', 'gamepad'],
  ]);
  function Nd(e, a, d, t, i = !1) {
    let r = A(1885);
    (e.save(),
      e.translate(a, d),
      e.scale(t, t),
      (e.lineJoin = 'round'),
      (e.lineCap = 'round'),
      k(e, '#34241751', 26, 0, 181, 27),
      e.save(),
      e.translate(-115, -14),
      e.transform(1, 0.235, 0, 1, 0, 0),
      U(e, f, -5, -90, 119, 95),
      Pa(e, 109, 88, 11, r, !1, !0),
      I(e, 'M28 0V-70H80V0Z', '#543322', f, 4));
    for (let n = 0; n < 6; n++) U(e, n === 0 ? '#a86938' : '#734527', 32 + n * 7.6, -67, 6, 65);
    (b(e, f, 6, [31, -58, 76, -58, 33, -11, 76, -11]),
      U(e, f, 18, -79, 71, 11),
      U(e, '#ffe29d', 18, -81, 70, 4),
      e.restore(),
      e.save(),
      e.translate(-4, 12),
      e.transform(1, -0.195, 0, 1, 0, 0),
      U(e, f, -3, -94, 161, 99),
      Pa(e, 154, 89, 11, r, !0),
      U(e, '#0f1b2796', 0, -91, 155, 29));
    for (let n of [22, 83])
      (U(e, f, n, -55, 35, 31), U(e, '#c37837', n + 7, -50, 9, 20), U(e, '#fee3a0', n - 5, -24, 43, 4));
    (e.restore(), I(e, 'M-118-98L-76-212L-1-75Z', '#ffe0a8', f, 5));
    for (let n = 0; n < 7; n++) {
      let o = n * 5.6;
      b(e, '#ba8045', 1.9, [-111 + o, -105 - n * 12, -22 - 7 * n, -83 - n * 14]);
    }
    (I(e, 'M-87-126L-87-148L-66-144L-66-122Z', f),
      I(e, 'M-139-94L-82-233L78-252L173-110L-2-65L-78-203L-127-92Z', f));
    for (let n = 0; n < 17; n++) {
      let o = n / 17,
        s = o + 1 / 17,
        l = [
          -79 + o * 153,
          -225 - o * 19,
          -79 + s * 153,
          -225 - s * 19,
          -3 + s * 165,
          -78 - s * 35,
          -3 + o * 165,
          -74 - o * 35,
        ];
      (B(
        e,
        i
          ? ['#fffef6', '#efede0', '#cae0e2'][n % 3]
          : ['#824128', '#b5672e', '#86412b', '#5c3324'][n % 4],
        l,
      ),
        b(e, i ? '#aac1c6' : '#281e21', 1.3, l.slice(0, 6)),
        n % 2 === 0 && b(e, i ? '#e8f4ef' : '#e89644', 1.4, [l[0] + 6, l[1] + 8, l[6] - 7, l[7] - 18]));
    }
    for (let n = 0; n < 3; n++) {
      let o = n * 40;
      (b(e, f, 6, [-65 + o * 0.56, -188 + o, 104 + o * 0.62, -214 + o * 0.87]),
        b(e, i ? '#e5eff0' : '#f79b49', 2.6, [
          -66 + o * 0.56,
          -191 + o,
          104 + o * 0.62,
          -217 + o * 0.87,
        ]));
    }
    (b(e, i ? '#fffae4' : '#dda65e', 7, [-139, -101, -81, -231, 81, -250]),
      b(e, f, 2.4, [-132, -101, -78, -221, -5, -75]),
      I(e, 'M30-195V-263L59-269L76-262V-208L58-199Z', '#c58651', f, 4),
      B(e, '#554740', [58, -263, 74, -260, 74, -211, 55, -201]),
      U(e, f, 26, -268, 54, 10),
      U(e, '#ffdc94', 27, -271, 53, 4),
      b(e, '#f5b866', 5, [-117, -90, -78, -200, -7, -71]),
      e.restore());
  }
  function si(e, a, d, t, i, r) {
    (e.save(),
      e.translate(a, d),
      e.scale(t * r, t),
      (e.lineJoin = 'round'),
      k(e, '#1e211ad9', 12, 0, 115, 15));
    for (let o of [-48, 57])
      I(e, 'M' + o + '-62l16 4 -4 40 4 8 1 8h-18l5-9-2-17-6-15Z', '#623c2a', f, 4);
    for (let o of [-75, 32])
      (I(e, 'M' + o + '-64l28 4 -8 50 6 12 -25 1 5-15-4-27Z', '#f3bd74', f, 4),
        B(e, f, [
          o + 8,
          -45,
          o + 23,
          -47,
          o + 13,
          -21,
          o + 19,
          -26,
          o + 18,
          -10,
          o + 24,
          4,
          o + 1,
          4,
          o + 6,
          -3,
          o + 8,
          -15,
        ]));
    I(
      e,
      'M-92-57Q-115-71-99-92Q-94-125-55-123Q-26-144 13-130Q43-143 68-119Q92-122 94-90Q100-56 79-48Q63-28 34-38Q5-27-16-40Q-43-31-52-44Q-84-30-92-57Z',
      '#cd8953',
      f,
      6,
    );
    let n = A(15);
    for (let o = 0; o < 26; o++) {
      let s = (Te * o) / 26;
      k(
        e,
        o < 14 ? '#e7b66e' : '#fff0bc',
        Math.cos(s) * 76,
        -87 + 26 * Math.sin(s),
        16 + n() * 6,
        15 + n() * 8,
      );
    }
    (k(e, '#fff2c7', -9, -96, 80, 30),
      I(
        e,
        'M-97-77Q-68-50-48-66Q-33-47-20-65Q-1-52 17-66Q47-54 55-83L63-53L41-42L15-42L-15-51L-36-44L-61-56L-77-47Z',
        '#d49a5c',
      ),
      I(
        e,
        'M-97-78L-80-68L-90-68L-73-58L-86-60L-76-49M-63-60L-46-51L-42-61L-39-50L-30-48L-41-45M-27-52Q-11-49-6-55Q6-42 19-48L9-44L18-40L-3-44L-16-51Z',
        '#8e5132',
      ));
    for (let o = 0; o < 15; o++) {
      let s = n() * 112 - 71,
        l = -n() * 41 - 73;
      B(e, o % 2 ? '#f5d08e' : '#fffae8', [
        s - 6,
        l,
        s + 4,
        l - 5,
        s + 10,
        l - 3,
        s + 3,
        l - 2,
        s + 7,
        l + 3,
      ]);
    }
    (e.save(),
      e.translate(61, -102),
      e.rotate(0.15 + 0.41 * Math.sin(i * 0.61)),
      I(e, 'M-11 5L-19 26L7 45L19 42L35 24L54 18L49-14L29-32L6-29L-13-17Z', '#ffe2a2', f, 4),
      I(e, 'M12-23L24 9L26 37L66 62Q88 56 81 34L58-5L42-26Z', '#332b2b', f, 5),
      I(e, 'M51-4L76 32L66 40L55 21L46 19L34 2Z', '#a56942'),
      I(e, 'M8-11L-15-4L-28 10L-7 9L25-4Z', '#72432c', f, 4),
      I(e, 'M4-20Q-6-37 16-38Q37-51 49-33Q70-31 60-11L43-4L25-9L11-5Z', '#ffefbe', f, 4),
      I(e, 'M6-22L18-16L22-22L30-13L46-14L54-20L59-13L47-8L24-12L11-8Z', '#d8a05f'),
      k(e, f, 46, 11, 8, 6),
      k(e, '#ffedb9', 49, 9, 2, 2),
      I(e, 'M71 31L85 33L82 47L75 51L63 42Z', f),
      b(e, '#da995e', 2, [56, 43, 70, 49, 74, 46]),
      e.restore(),
      e.restore());
  }
  var Gd = class extends Oa {
    resize(a, d, t) {
      ((this.width = a), (this.height = d));
      let i = (this.small = a / d <= 1.03),
        r = (this.hh = i ? Math.min(0.438 * d, 0.94 * a) : Math.min(0.72 * d, 0.526 * a)),
        n = (this.hy = d * (i ? 0.684 : 0.826)),
        o = (this.hx = a * (t ?? (i ? 0.59 : 0.676)));
      this.el.querySelector('.portrait').style.cssText =
        'width:' +
        (r * 327) / 590 +
        'px;height:' +
        r +
        'px;left:' +
        (o - r * 0.294) +
        'px;top:' +
        (n - r) +
        'px';
      let s = ha(this.el.querySelector('.panorama'), a, d);
      this.wind = ha(this.el.querySelector('.wind'), a, d, 1.55);
      let l = A(879);
      ($a(s, a, d, ['#e6b371', '#ffe4a5', '#ffeab7', '#d6ae69'], 330, 0.38),
        ma(s, o + r * 0.07, n - r * 0.715, r * 0.413, '#fff7cd', '#ffd476bb'));
      let m = [
        ['#988477', '#efe5bb', '#937b6c', '#fff1d2'],
        ['#586f76', '#b9ac82', '#3e5564', '#ffe8ba'],
        ['#2a4854', '#92a381', '#162f3b', '#d3cd8e'],
      ];
      for (let u = 0; u < 3; u++) {
        let D = i
            ? [0.54, 0.49, 0.4, 0.52, 0.48, 0.54, 0.41, 0.48, 0.39, 0.46, 0.52]
            : [
                0.49, 0.57, 0.51, 0.57, 0.63, 0.55, 0.57, 0.42, 0.36, 0.49, 0.42, 0.29, 0.39, 0.36, 0.52,
                0.34, 0.43, 0.4,
              ],
          H = D.map((T, M) => [(a * M) / (D.length - 1), d * (T + u * 0.061 + l() * 0.069)]);
        La(s, pe(H, 0.11 * d, 263 + u), d, m[u], 17 + u, d / 759);
      }
      s.save();
      let c = n - r * 0.21,
        L = [
          -10,
          d,
          -10,
          d * 0.7,
          a * 0.26,
          d * 0.734,
          a * 0.52,
          c,
          a * 0.73,
          c + r * 0.07,
          a * 1.01,
          c - r * 0.17,
          a + 10,
          d,
        ];
      s.beginPath();
      for (let u = 0; u < L.length; u += 2) s.lineTo(L[u], L[u + 1]);
      (s.closePath(),
        (s.fillStyle = ta(s, c - r * 0.12, d, ['#a8ad54', '#dfbe50', '#70903b', '#1f4332', '#121f29'])),
        s.fill(),
        s.clip());
      for (let u = 0; u < 1800; u++) {
        let P = l() * a,
          D = l() * d,
          H = r * 0.011;
        B(s, l() > 0.43 ? '#ffe67b8c' : '#283f2857', [
          P - H * 4,
          D,
          P + H,
          D - H * 0.35,
          P + H * 5,
          D - H,
          P + H * 3,
          D,
        ]);
      }
      s.restore();
      for (let u = 0; u < 88; u++) {
        let P = l() * a,
          D = d * (0.73 - (0.13 * P) / a);
        P > a * 0.5
          ? re(s, P, D, (l() * 0.19 + 0.02) * d, '#233c32', l, '#5c712e')
          : re(s, P, D, r * l() * 0.2, '#1b3540', l, '#485938');
      }
      if ((ka(s, a * 0.218, d * 0.76, S(a / 1460, 0.34, 1.23), !1), !i))
        for (let u = 0; u < 11; u++)
          Kd(s, a * 0.37 + r * l() * 0.41, n + r * (l() * 0.05 - 0.11), r / 1130, l() * 6, 1);
      (Nd(s, o + r * (i ? 0.389 : 0.437), n - r * 0.111, r * 0.00182),
        s.save(),
        s.translate(o + r * 0.4, n - r * 0.053),
        s.scale(r / 390, r / 390),
        x(s, -48, 0, 172, -30, 9, !0),
        s.restore());
      for (let u = 0; u < 28; u++)
        re(s, l() * a * 0.114, d, d * (0.16 + l() * 0.33), '#152b33', l, '#294637');
      for (let u = 0; u < 124; u++) {
        let P = l() * a,
          D = d * (0.88 + l() * 0.15);
        ge(s, P, D, r * (0.04 + l() * 0.23), r * l() * 0.113, ['#101f27', '#273935', '#6f6d3b'], l);
      }
      let h = d * (i ? 0.85 : 0.929);
      for (let u = 0; u < 690; u++) {
        let P = l() * a,
          D = h + (l() - 0.15) * r * 0.275,
          H = r * (0.013 + l() * 0.069),
          T = l() > 0.48 ? '#324427' : '#1f342a';
        (B(s, T, [
          P - H * 0.4,
          D,
          P - H * 0.68,
          D - H,
          P - H * 0.23,
          D - H * 0.37,
          P + H * 0.4,
          D - H * 1.4,
          P + H * 0.19,
          D,
        ]),
          l() < 0.26 && k(s, u % 2 ? '#f4b838' : '#fbddb0', P - H * 0.6, D - H, H * 0.16, H * 0.15));
      }
      this.paint(0);
    }
    paint(a) {
      let { width: d, height: t, wind: i, hx: r, hy: n, hh: o, small: s } = this;
      (i.clearRect(0, 0, d, t),
        Ba(i, ee(d * 0.16 + a * 16, d + 140) - 41, t * (s ? 0.347 : 0.526), o / 625, a, '#47372a'),
        Yd(i, r + o * (s ? 0.48 : 0.52), n - o * 0.6, o / 420, a, 1.3),
        si(i, r - o * 0.354, n - o * 0.014, o * 0.00213, a * 0.64 + 0.86, -1),
        si(i, r + o * 0.259, n + o * 0.068, o * 0.00198, a * 0.67 - 0.5, 1),
        si(i, r + o * 0.429, n + o * 0.138, o * 0.00129, a * 0.46 + 2, -1));
    }
  };
  var Kr = './audio/track.mp3';
  var he = ['wood', 'stone', 'hay', 'milk', 'cheese'];
  var w = {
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
    na = Object.keys(w),
    me = {
      forest: { title: 'Šuma', good: 'wood', n: 5, time: 8 },
      stone: { title: 'Krš', good: 'stone', n: 4, time: 9 },
      grass: { title: 'Livada', good: 'hay', n: 5, time: 7 },
      pasture: { title: 'Pašnjak', good: 'milk', n: 3, time: 13 },
    };
  function N(e) {
    return e in me;
  }
  var sd = (e) => ({
      x: 91 + (e % 6) * 155 + (Math.floor(e / 6) % 2) * 43,
      y: 94 + Math.floor(e / 6) * 149,
    }),
    $e = (e, a) => e.layout?.[e.season === 1 ? 1 : 0]?.[a] ?? sd(a),
    R = (e) => e.maps[e.season === 1 ? 1 : 0],
    oa = (e) => ({ kind: e, level: 1, wait: 0, build: 0, active: 0 });
  function Fr(e) {
    let a = Array.from({ length: 24 }, () => null);
    for (let [d, t] of e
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
      a[d] = oa(t);
    return a;
  }
  var le = (e, a) => R(e).findIndex((d) => d?.kind === a && !d.build),
    ne = (e, a) => le(e, a) >= 0,
    nd = (e, a) => e.reduce((d, t) => (t?.kind === a && !t.build ? d + t.level : d), 0);
  function Pe(e) {
    return Math.min(28, 4 + 6 * nd(e.maps[0], 'pen') + 6 * nd(e.maps[1], 'pen'));
  }
  var ld = (e) => 6 + Math.ceil(e.sheep.length * 0.8),
    cd = (e) => 4 + Math.min(6, e.year - 1876),
    zd = (e, a, d) => ({ x: e, y: a, vx: 0, vy: 0, walk: 0, face: 1, offset: d });
  function li(e, a) {
    let d = A(e.year + a + e.sheep.length);
    for (let t = 0; t < a && e.sheep.length < Pe(e); t++) {
      let i = e.destination < 0 ? e.dog : $e(e, e.destination),
        r = t * 2.39996,
        n = 24 + Math.sqrt(t) * 25;
      e.sheep.push(
        zd(S(i.x + Math.cos(r) * n, 26, 969), S(i.y + Math.sin(r) * n * 0.9, 26, 608), d() * Te),
      );
    }
  }
  function vr(e = !1, a = 0) {
    let d = {
      year: 1876,
      season: a,
      time: 0,
      since: 0,
      creative: e,
      maps: [Fr(!1), Fr(!0)],
      sheep: [],
      dog: zd(386, 434, 2),
      guide: zd(191, 447, 0),
      hand: zd(494, 312, 1),
      stock: e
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
    return (li(d, 5), d);
  }
  var f0 = (e, a) => e.creative || he.every((d) => e.stock[d] >= (a[d] ?? 0));
  function od(e, a) {
    if (!f0(e, a)) return !1;
    if (!e.creative) for (let d of he) e.stock[d] -= a[d] ?? 0;
    return !0;
  }
  function $d(e, a, d, t) {
    ((e.stock[d] += t),
      e.events.push({ i: a, good: d, value: t }),
      d === 'cheese' && ((e.earned += t), e.season === 1 && (e.made += t)));
  }
  function Gr(e, a, d) {
    let t = R(e);
    return !Number.isInteger(d) || d < 0 || d >= t.length || t[d] || !od(e, w[a].cost)
      ? !1
      : ((t[d] = oa(a)), (t[d].build = e.creative ? 0.36 : w[a].decor ? 1.15 : 3.7), (e.last = d), !0);
  }
  function wd(e, a) {
    let d = R(e)[a];
    return !(
      !d ||
      N(d.kind) ||
      d.build ||
      (d.kind === 'home' && nd(R(e), 'home') === 1) ||
      (d.kind === 'pen' && e.sheep.length > 4 + 6 * (nd(e.maps[0], 'pen') + nd(e.maps[1], 'pen') - 1))
    );
  }
  function Nr(e, a) {
    let d = R(e),
      t = d[a];
    if (!wd(e, a) || !t || N(t.kind)) return !1;
    for (let i of he) {
      let r = w[t.kind].cost[i] ?? 0;
      r && !e.creative && $d(e, a, i, Math.ceil(r * 0.6) * t.level);
    }
    return ((d[a] = null), !0);
  }
  function Wr(e, a) {
    let d = R(e)[a];
    return !d || N(d.kind) || !w[d.kind].goods || d.build || d.level === 3 || !od(e, w[d.kind].cost)
      ? !1
      : (d.level++, (d.build = e.creative ? 0.35 : 2.85), (e.last = a), !0);
  }
  function ci(e, a) {
    let d = R(e)[a];
    if (!d || !N(d.kind) || d.wait > 0) return !1;
    let t = me[d.kind];
    return d.kind === 'pasture'
      ? e.season === 3
        ? !1
        : (e.destination !== a && (e.graze = 0), (e.destination = a), !0)
      : d.kind === 'grass' && e.season === 3
        ? !1
        : ((d.wait = t.time), (d.active = 0.83), (e.last = a), $d(e, a, t.good, t.n), !0);
  }
  var yd = [
    { cost: { cheese: 1 }, get: { wood: 7 }, title: 'Sedam drva' },
    { cost: { cheese: 1 }, get: { stone: 6 }, title: 'Šest kamena' },
    { cost: { cheese: 1 }, get: { hay: 7 }, title: 'Sedam snopova sijena' },
    { cost: { milk: 4 }, get: { cheese: 1 }, title: 'Kolut sira' },
    { cost: { wood: 5, stone: 3 }, get: { hay: 5 }, title: 'Pet snopova sijena' },
    { cost: { cheese: 2 }, get: {}, title: 'Dvije ovce' },
  ];
  function zr(e, a) {
    let d = yd[a];
    if (!d || (a === 5 && Pe(e) < e.sheep.length + 2) || !od(e, d.cost)) return !1;
    a === 5 && (li(e, 2), e.events.push({ i: le(e, 'pen'), value: 2, good: 'sheep' }));
    for (let t of he) d.get[t] && $d(e, le(e, e.season === 1 ? 'hut' : 'home'), t, d.get[t]);
    return (e.trades++, !0);
  }
  function qr(e, a) {
    if (e.season !== 3) return !1;
    let d = R(e)[a];
    return !d || d.build
      ? !1
      : d.kind === 'home' && !e.heat && od(e, { wood: cd(e) })
        ? ((e.heat = !0), e.events.push({ i: a, value: 0, good: 'fire' }), !0)
        : d.kind === 'barn' && !e.food && od(e, { hay: ld(e) })
          ? ((e.food = !0), e.events.push({ i: a, value: 0, good: 'sheep' }), !0)
          : !1;
  }
  function xd(e) {
    let a = Math.min(8, 3 + e.year - 1876),
      d = ld(e),
      t = cd(e),
      i = (n) => ({ label: w[n].title, done: ne(e, n), action: 'make-' + n }),
      r = (n, o, s, l) => ({ label: n + ' · ' + Math.min(o, s) + '/' + s, done: o >= s, action: l });
    switch (e.season) {
      case 0:
        return [
          r('Napasi stado', e.milked, Math.min(4, e.year - 1875), 'herd'),
          i('haystack'),
          r('Snopovi sijena', e.stock.hay, 6, 'grass'),
        ];
      case 1:
        return [i('hut'), i('dairy'), r('Kolutovi sira', e.made, a, 'dairy')];
      case 2:
        return [
          r('Trampa', e.trades, 1, 'market'),
          i('barn'),
          r('Sijeno za zimu', e.stock.hay, d, 'grass'),
          r('Drva za zimu', e.stock.wood, t, 'forest'),
        ];
      case 3:
        return [
          { label: 'Nahrani stado u staji', done: e.food, action: 'feed' },
          { label: 'Naloži vatru u kući', done: e.heat, action: 'heat' },
        ];
    }
  }
  var Od = (e) => e.creative || xd(e).every((a) => a.done);
  function wr(e, a) {
    if (!Od(e) || (!e.creative && a !== void 0)) return !1;
    let d = a ?? (e.season + 1) % 4;
    if (
      (d === 0 && e.season === 3 && !e.creative && (e.year++, li(e, 2)),
      d !== e.season && (e.food = e.heat = !1),
      (e.season = d),
      (e.since = 0),
      (e.graze = 0),
      (e.destination = -1),
      (e.trades = 0),
      (e.milked = 0),
      (e.made = 0),
      (e.events = []),
      (e.last = le(e, d === 1 ? 'hut' : 'home')),
      e.last < 0 && (e.last = 8),
      d === 3 && (e.destination = le(e, 'barn')),
      d === 1 || d === 2)
    ) {
      let t = e.layout ? { x: 72, y: 486 } : sd(18);
      for (let [i, r] of [e.guide, e.dog, e.hand, ...e.sheep].entries())
        ((r.x = t.x + (i % 4) * 22), (r.y = t.y + Math.floor(i / 4) * 13), (r.vx = 0), (r.vy = 0));
    }
    return !0;
  }
  var qd = (e, a) => (e <= a + 1e-9 ? 0 : e - a);
  function D0(e, a, d, t) {
    if (N(a.kind)) {
      let r = a.kind === 'pasture' && ne(e, 'spring');
      a.wait = qd(a.wait, t * (r ? 2 : 1));
      return;
    }
    let i = w[a.kind];
    if (
      !(
        !i.goods ||
        (a.kind === 'haystack' && e.season === 3) ||
        (a.kind === 'orchard' && e.season !== 2)
      ) &&
      !(a.kind === 'dairy' && e.stock.milk < 2) &&
      ((a.wait = qd(a.wait, t)), !(a.wait > 0))
    ) {
      a.kind === 'dairy' && (e.stock.milk -= 2);
      for (let r of he) i.goods[r] && $d(e, d, r, i.goods[r]);
      ((a.wait = i.time / (1 + (a.level - 1) * 0.55)), (a.active = 1.05));
    }
  }
  function yr(e, a) {
    ((e.time += a),
      (e.since += a),
      R(e).forEach((d, t) => {
        d &&
          ((d.active = qd(d.active, a)),
          d.build > 0
            ? ((d.build = qd(d.build, a)),
              d.build ||
                (e.events.push({ i: t, value: 0, good: 'done' }),
                (d.active = 0.83),
                (d.wait = 3),
                e.built++))
            : D0(e, d, t, a));
      }),
      p0(e, a));
  }
  function Wd(e, a, d, t, i) {
    let r = a - e.x,
      n = d - e.y,
      o = Math.hypot(r, n) || 1,
      s = Math.min(o * 3.8, t) / o,
      l = 1 - Math.exp(-6 * i);
    ((e.vx += (r * s - e.vx) * l),
      (e.vy += (n * s - e.vy) * l),
      (e.x += e.vx * i),
      (e.y += e.vy * i),
      (e.walk += Math.hypot(e.vx, e.vy) * i),
      Math.abs(e.vx) > 6 && (e.face = Math.sign(e.vx)));
  }
  function H0(e) {
    return R(e).findIndex((a) => a?.kind === 'pasture' && !a.wait);
  }
  function p0(e, a) {
    let d = R(e),
      t = e.season === 1;
    (e.season === 3 && (e.destination = le(e, 'barn')),
      e.destination < 0 && e.season !== 3 && (e.since > 12 || e.milked > 0) && (e.destination = H0(e)));
    let i = e.destination >= 0 && d[e.destination]?.kind === 'pasture' && !d[e.destination].wait,
      r = le(e, 'pen'),
      n = e.destination >= 0 ? $e(e, e.destination) : r < 0 ? sd(t ? 14 : 13) : $e(e, r),
      o = e.layout ? 0.67 : 1,
      s = n.x,
      l = n.y + (i ? 8 : 42) * o;
    Wd(e.guide, S(s - 82, 30, 960), S(l + 24, 35, 611), 118, a);
    let m = $e(e, e.last);
    Wd(e.hand, S(m.x + 63, 32, 967), S(m.y + 64, 26, 610), 126, a);
    let c = 0,
      L = 0,
      h = 0;
    for (let D = 0; D < e.sheep.length; D++) {
      let H = e.sheep[D],
        T = Math.min(92, 22 + Math.sqrt(D) * 21) * o,
        M = e.time * 0.4 + H.offset,
        j = D * 2.39996,
        Q = s + Math.cos(j) * T + Math.cos(M * 1.5) * 12,
        y = l + Math.sin(j) * T * 0.87 + Math.sin(M) * 16;
      for (let Y of e.sheep) {
        if (Y === H) continue;
        let G = Math.hypot(Y.x - H.x, Y.y - H.y);
        G > 0 &&
          G < 45 * o &&
          ((Q += ((H.x - Y.x) * (45 * o - G)) / G), (y += ((H.y - Y.y) * (45 * o - G)) / G));
      }
      for (let Y = 0; Y < d.length; Y++) {
        let G = d[Y];
        if (!G || N(G.kind) || G.kind === 'garden' || Y === e.destination) continue;
        let ie = $e(e, Y),
          ve = ie.x - H.x,
          Zt = ie.y - H.y;
        if (Math.abs(ve) > 81 || Math.abs(Zt) > 81) continue;
        let kd = Q - H.x,
          Bd = y - H.y,
          Fa = Math.hypot(kd, Bd) || 1,
          Oi = (kd * ve + Bd * Zt) / Fa,
          _i = (Bd * ve - kd * Zt) / Fa;
        if (Oi > 0 && Oi < Fa && Math.abs(_i) < 46 * o) {
          let er = _i < 0 ? -1 : 1;
          ((Q = ie.x - ((er * Bd) / Fa) * 56 * o), (y = ie.y + ((er * kd) / Fa) * 56 * o));
          break;
        }
      }
      (Wd(H, S(Q, 30, 975), S(y, 22, 610), 104 + 11 * Math.cos(M), a),
        (L += H.x),
        (h += H.y),
        Math.hypot(H.x - s, H.y - l) < 125 && c++);
    }
    ((L /= e.sheep.length), (h /= e.sheep.length));
    let u = Math.atan2(h - l, L - s),
      P = Math.hypot(h - l, L - s) > 85;
    if (
      (Wd(
        e.dog,
        S(L + (P ? Math.cos(u) * 43 : 79 * Math.cos(e.time * 0.82)), 35, 962),
        S(h + (P ? Math.sin(u) * 43 : 51 * Math.sin(e.time * 0.82)), 24, 605),
        245,
        a,
      ),
      i && c >= Math.ceil(e.sheep.length * 0.52) && ((e.graze += a), e.graze >= 3.2 - 1e-9))
    ) {
      let D = d[e.destination];
      (e.milked++,
        $d(e, e.destination, 'milk', Math.ceil(e.sheep.length * 0.61)),
        (D.wait = me.pasture.time),
        (D.active = 0.9),
        (e.graze = 0),
        (e.destination = -1));
    }
  }
  var b0 = {
    sheep:
      '<path fill="#e3ba7b" d="M12 25v8h4l2-8m7 0v8h4l2-11"/><path fill="#fff4cf" d="M7 20q-2-10 6-10Q16 2 23 7q9-3 10 5 8 5 2 11 0 6-9 5-7 5-12-1-10 1-7-7Z"/><path stroke="none" fill="#c59360" d="M30 12q2 12-15 12l2 2 6 3 5-3 5-1 3-10-3-1Z"/><path fill="#43403a" d="M5 17l-4-4 9 1q5-6 9 0l5-1-4 5-4 1-3 8q-9 3-10-4Z"/><path d="M8 19h2" stroke="white"/>',
    wood: '<path fill="#954322" d="M3 24l21-13 11 9-1 7-15 7Z"/><path fill="#bc662e" d="M3 17L22 5q6-1 8 6L12 26Z"/><path stroke="#ffb34f" d="M13 15l13-8M20 25l12-8"/><g fill="#ffda82"><ellipse cx="9" cy="23" rx="6" ry="8" transform="rotate(-26 9 23)"/><ellipse cx="20" cy="28" rx="5.8" ry="6.7" transform="rotate(-26 20 28)"/></g><path stroke="#b35b26" d="M8 21l2 4m9 1 2 4"/>',
    stone:
      '<path fill="#a19784" d="M2 26l9-17 12-4 12 10 3 14-21 5Z"/><path fill="#fff1c8" stroke="none" d="M4 25l8-15 10-3-7 13 3 12Z"/><path fill="#51585c" stroke="none" d="M15 20l18-5 4 13-19 4Z"/><path stroke="#938878" d="M11 28l4-9 8-13M15 20l19-5"/>',
    gold: '<path fill="#dc8721" d="M4 20a12 9 0 0 1 24 0v8a12 7 0 0 1-24 0Z"/><ellipse cx="16" cy="19" rx="12" ry="7" fill="#ffca3c"/><circle cx="25" cy="15" r="12" fill="#ffdf57"/><circle cx="25" cy="15" r="8" stroke="#cd7616" fill="#efad16"/><path fill="#fff2a9" stroke="none" d="M24 8l2 5 5 2-5 2-2 5-2-5-4-2 4-2Z"/>',
    house:
      '<path fill="#e1ab63" d="M5 18l13-12 16 9v14L21 35 5 29Z"/><path fill="#ffdf99" d="M6 15l14 3v16L6 29Z"/><path fill="#af381b" d="M2 16l9-12 17 3 10 11-17 4-10-14-8 10Z"/><path fill="#283139" d="M10 31v-9l6 2v8Zm16-8 4-2v5l-4 2Z"/>',
    tent: '<path fill="#b6371d" d="M3 31L15 8h11l11 19-13 6Z"/><path fill="#ffe4a8" d="M3 31L15 8l9 25Z"/><path fill="#17232b" d="M8 31l7-12 3 13Z"/><path stroke="#ffcc73" d="M23 14l6 13m-6-6 7-1"/>',
    wall: '<path fill="#ffe0a2" d="M4 9h7v5h5V9h8v5h5V9h7v9l-3 2v13H7V20l-3-2Z"/><path fill="#c47b47" d="M7 20h26v13H7Z"/><path d="M7 26h26M15 20v6m10-6v6m-5 0v7"/>',
    call: '<path fill="#e9a643" d="M5 29l2-7q13 0 22-16l6 7Q21 30 5 29Z"/><path fill="#ffda76" d="M24 6l5-4 9 13-5 5Z"/><path stroke="#ffe9b0" d="M9 25l12-6"/>',
    flag: '<path fill="#c63619" d="M9 6q8-4 15 0 5 3 13-1v18q-8 3-14 0-7-3-14 0Z"/><path stroke-width="3" stroke="#ffdf9f" d="M19 7v13m-8-7 17 1"/><path stroke="#ffd782" stroke-width="3" d="M7 3v33"/>',
  };
  function xr(e) {
    return (
      '<svg class="good" aria-hidden="true" viewBox="0 0 40 40" stroke="#242027" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">' +
      b0[e] +
      '</svg>'
    );
  }
  var k0 = {
    milk: '<path fill="#bb7345" d="M12 5H28L27 11L34 19V32Q20 40 6 32V19L13 11Z"/><path fill="#fff6d2" d="M12 12Q20 15 28 12L34 20V32Q20 39 6 32V20Z"/><path fill="#bc5a2a" d="M7 20Q20 24 33 20V26Q20 30 7 26Z"/><ellipse cx="20" cy="6" rx="10" ry="3" fill="#fffceb"/>',
    hay: '<path fill="#d78522" d="M4 31L14 18L6 8 12 3 16 8 19 2 24 7 28 3 35 9 26 19 38 31Q19 38 4 31Z"/><path stroke="#ffdb67" d="M11 9l7 9-7 12m8-21 1 9-1 14M30 9l-7 9 7 12"/><path fill="#c43a1d" d="M12 17H28V22H12Z"/>',
    cheese:
      '<path fill="#e58419" d="M3 16a17 9 0 0 1 34 0v12Q22 40 3 28Z"/><path fill="#ffe777" d="M19 17l17 2q8-11-15-14Q0 5 3 18Q6 25 20 26Z"/><path d="M20 17v11m0-11 15 4m-16 4v11"/><path stroke="#cf7823" stroke-width="4.5" d="M11 15h1M21 10h1M11 28h1"/>',
    fire: '<path fill="#fb6514" d="M16 2Q34 14 24 18L33 11Q42 31 20 37Q3 36 3 17L12 22Z"/><path fill="#ffe867" stroke="none" d="M12 32Q11 24 19 16L24 23 28 18Q32 36 12 32Z"/>',
    snow: '<path stroke="#c8eeff" stroke-width="4" d="M4 20H36M12 5L28 35M28 5L12 35M30 14L25 20 30 26M10 14L15 20 10 26"/>',
    sun: '<path stroke="#ffde76" stroke-width="3" d="M2 20H38M20 2V38M6 6L34 34M6 34L34 6"/><circle cx="20" cy="20" r="11" fill="#ffbb23"/>',
    leaf: '<path fill="#90bb43" d="M33 4Q-3 3 8 28Q34 38 33 4Z"/><path stroke="#fff4ad" d="M6 33L24 13M15 23V14M15 23H25"/>',
    fall: '<path fill="#e0741e" d="M20 4l5 9 8-3-1 11 5-1-8 11-9-4-10 4-7-11 4-1-1-9 9 3Z"/><path stroke="#ffe597" d="M20 36V12M20 23L12 17M20 23L27 17"/>',
  };
  function Ve(e) {
    return e === 'wood' || e === 'stone' || e === 'house' || e === 'sheep'
      ? xr(e)
      : '<svg class="good" aria-hidden="true" viewBox="0 0 40 40" stroke="#272229" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">' +
          k0[e] +
          '</svg>';
  }
  var _d = ['leaf', 'sun', 'fall', 'snow'];
  var Ye = [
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
    ja = [
      ['Stočarstvo', 'Shepherding'],
      ['Sirarstvo', 'Dairy'],
      ['Tkanje', 'Weaving'],
      ['Ratarstvo', 'Farming'],
    ],
    mi = [
      ['Više mlijeka po ispaši', 'More milk per grazing'],
      ['Brže zrenje i prerada', 'Faster dairy work'],
      ['Više vune i brže tkanje', 'Extra wool and faster weaving'],
      ['Brže rastu usjevi', 'Crops grow faster'],
    ],
    at = [
      ['Mliječna', 'Milk'],
      ['Runasta', 'Fleece'],
      ['Otporna', 'Hardy'],
    ],
    dt = [
      ['Raž', 'Rye'],
      ['Lan', 'Flax'],
      ['Kupus', 'Cabbage'],
    ],
    ui = ['rye', 'flax', 'cabbage'],
    Ia = ['wool', 'rye', 'flax', 'cabbage', 'aged', 'cream', 'bread', 'cloth', 'rug', 'coins'],
    Sa = {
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
    Or = [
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
    et = [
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
    md = (e, a, d, t, i, r) => ({ id: e, name: a, born: d, parent: t, partner: i, job: r, years: 0 });
  function _r(e = 0, a = !1) {
    let d = vr(a),
      t = [
        md(0, 'Stana', 1844, -1, 1, 0),
        md(1, 'Petar', 1842, -1, 0, 1),
        md(2, 'Jovana', 1866, 0, -1, 2),
        md(3, 'Vasilije', 1871, 0, -1, 3),
      ],
      i = { ...d.stock, ...Object.fromEntries(Ia.map((n) => [n, a ? 99 : 0])) };
    a || ((i.coins = 5), (i.wool = 2), (i.rye = 1));
    let r = {
      ...d,
      stock: i,
      version: 1,
      trip: null,
      trips: 0,
      region: e,
      kin: t,
      leader: 0,
      heir: 2,
      house: 1,
      founded: 1876,
      serial: 4,
      lineage: [{ name: t[0].name, year: 1876 }],
      breeding: [],
      pair: null,
      sheared: !1,
      fields: {},
      climate: 'clear',
      cloudIn: 19,
      weatherStep: 0,
      weatherSeed: 1876 + e * 533,
      work: [],
      friendship: [0, 0, 0],
      favours: [!1, !1, !1],
      choice: -1,
      theme: e === 0 ? 0 : e + 3,
      unlocked: [0, ...(e > 0 ? [e + 3] : [])],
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
    if (e === 1) {
      r.stock.stone += 6;
      for (let n of r.maps) n.reverse();
    } else if (e === 2) {
      r.stock.hay += 6;
      for (let n of r.maps) n.push(...n.splice(0, 5));
    }
    return ((r.last = le(r, 'home')), hi(r), r);
  }
  var g = (e, a) => e.year - a.born,
    fe = (e) => e.kin.find((a) => a.id === e.leader),
    Aa = (e) => e.kin.filter((a) => a.parent === e.leader),
    ud = (e, a) =>
      Math.min(
        4,
        e.kin.reduce(
          (d, t) =>
            d +
            (t.job === a && t.id !== e.trip?.member && g(e, t) >= 10 && g(e, t) < 68
              ? 1 + Math.floor(t.years / 6)
              : 0),
          0,
        ),
      );
  function en(e, a, d) {
    let t = e.kin.find((i) => i.id === a);
    return !t || g(e, t) < 10 || g(e, t) >= 68 || !ja[d] || t.job === d
      ? !1
      : ((t.job = d), (t.years = 0), !0);
  }
  function an(e, a) {
    return Aa(e).some((d) => d.id === a) ? ((e.heir = a), !0) : !1;
  }
  function Li(e) {
    let a = e.kin.find((d) => d.id === e.heir);
    return a && a.parent === e.leader && g(e, a) >= 18 && e.year - e.founded >= 12 ? a : null;
  }
  function $i(e, a, d = 0) {
    let t = e.serial++,
      i = A(t * 341 + 52),
      r = md(t, Or[t % Or.length], e.year - d, a, -1, Math.floor(i() * 4));
    return (e.kin.push(r), r);
  }
  function B0(e) {
    let a = Li(e);
    if (!a || e.creative) return !1;
    ((e.leader = a.id), e.house++, (e.founded = e.year), e.lineage.push({ name: a.name, year: e.year }));
    let d = $i(e, -1, Math.max(19, g(e, a) - 2));
    return ((d.partner = a.id), (a.partner = d.id), (e.heir = $i(e, a.id).id), (e.reputation += 10), !0);
  }
  function T0(e, a) {
    for (let r of e.kin) g(e, r) > 10 && g(e, r) <= 68 && r.years++;
    ((e.kin = e.kin.filter((r) => g(e, r) < 76 || r.id === e.leader)),
      !e.layout &&
        (e.year - e.founded === 4 ||
          (e.year - e.founded === 9 &&
            e.maps[0].filter((r) => r?.kind === 'home' && !r.build).length > 1)) &&
        $i(e, e.leader),
      !e.layout && (e.year - e.founded >= 20 || g(e, fe(e)) >= 60) && Li(e) && B0(e));
    let d = e.pair,
      t = d ? 1 + +(d[1] === 2) : 0;
    e.sheep.splice(a + t);
    let i = d ? e.breeding[d[0]].trait : 0;
    ((e.lambs += e.sheep.length - a), hi(e, d ? [i, d[1]] : void 0));
    for (let [r, n] of e.breeding.entries())
      e.year - n.born < 10 + (r % 3) ||
        (e.breeding[r] = {
          name: et[(r + e.year) % et.length] + (r >= 14 ? ' II' : ''),
          born: e.year - 1,
          trait: n.trait,
        });
    ((e.pair = null), (e.sheared = !1));
  }
  function hi(e, a) {
    for (; e.breeding.length < e.sheep.length;) {
      let d = e.breeding.length,
        t = a ? a[(d + e.year) % 2] : d % 3;
      (e.breeding.push({
        name: et[d % et.length] + (d >= 14 ? ' II' : ''),
        trait: t,
        born: a ? e.year : e.year - 3,
      }),
        t === 2 && (e.sheep[d].offset = 5.9));
    }
  }
  function dn(e, a, d) {
    return e.pair ||
      e.season === 3 ||
      d < 0 ||
      d > 2 ||
      !e.breeding[a] ||
      Pe(e) <= e.sheep.length ||
      e.breeding[a].born === e.year ||
      !fa(e, { hay: 2 })
      ? !1
      : ((e.pair = [a, d]), !0);
  }
  var tn = (e, a) => e.breeding.filter((d) => d.trait === a).length;
  function rn(e) {
    return e.sheared || e.season > 1
      ? !1
      : ((e.sheared = !0),
        (e.stock.wool += e.sheep.length + tn(e, 1) + ud(e, 2) + (e.region === 1 ? 2 : 0)),
        !0);
  }
  function V(e, a) {
    return e.creative || Object.entries(a).every(([d, t]) => e.stock[d] >= t);
  }
  function ce(e, a, d = 1) {
    for (let [t, i] of Object.entries(a)) e.stock[t] += i * d;
  }
  function fa(e, a) {
    return V(e, a) ? (e.creative || ce(e, a, -1), !0) : !1;
  }
  var tt = (e, a) => (e.season === 1 ? 'u' : 'v') + a,
    we = (e, a) => e.fields[tt(e, a)];
  function nn(e, a, d) {
    let t = R(e)[a];
    return !ui[d] || e.season === 3 || t?.kind !== 'garden' || t.build || we(e, a) || !fa(e, { hay: 1 })
      ? !1
      : ((e.fields[tt(e, a)] = { seed: d, age: 0, watered: ne(e, 'spring') || e.climate === 'rain' }),
        !0);
  }
  function on(e, a) {
    let d = we(e, a);
    if (!d) return !1;
    if (d.age >= 1) {
      let t = 3 + +d.watered;
      ((e.stock[ui[d.seed]] += t), (e.picked += t), delete e.fields[tt(e, a)]);
    } else if (!d.watered) d.watered = !0;
    else return !1;
    return !0;
  }
  var Ce = [
    { key: 'cream', cost: { milk: 2 }, seconds: 7, job: 1 },
    { key: 'aged', cost: { cheese: 2 }, seconds: 14, station: 'dairy', job: 1 },
    { key: 'rug', cost: { wool: 3 }, seconds: 11, job: 2 },
    { key: 'cloth', cost: { flax: 2, wool: 1 }, seconds: 8, job: 2 },
    { key: 'bread', cost: { rye: 1 }, seconds: 6, job: 3 },
    { key: 'cheese', cost: { milk: 2 }, seconds: 6, job: 1 },
  ];
  function it(e, a) {
    let d = Ce[a];
    return d && e.work.length < 3 && (!d.station || ne(e, d.station)) && V(e, d.cost);
  }
  function sn(e, a) {
    return !it(e, a) || !fa(e, Ce[a].cost) ? !1 : (e.work.push({ recipe: a, left: Ce[a].seconds }), !0);
  }
  function ln(e, a) {
    if (!e.work[a]) return !1;
    let d = e.work.splice(a, 1)[0];
    return (e.creative || ce(e, Ce[d.recipe].cost), !0);
  }
  var be = [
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
    U0 = [
      [{ rye: 1 }, { bread: 1 }, { cheese: 2 }, { cream: 1 }, { aged: 1 }, { cabbage: 3 }],
      [{ wool: 2 }, { rug: 1 }, { cloth: 1 }, { cheese: 1 }, { rye: 2 }, { bread: 2 }],
      [{ hay: 3 }, { cream: 1 }, { cabbage: 2 }, { cheese: 2 }, { rug: 1 }, { aged: 1 }],
    ],
    J0 = [
      { stone: 2, coins: 4 },
      { wood: 3, coins: 5 },
      { hay: 4, coins: 4 },
    ];
  function rt(e, a) {
    let d = U0[a][(e.season + (e.year - 1876) * 3) % 6],
      t = J0[a];
    return { wanted: d, gift: { ...t, coins: t.coins + Math.min(4, e.friendship[a]) } };
  }
  function cn(e, a) {
    if (e.favours[a] || !be[a]) return !1;
    let { wanted: d, gift: t } = rt(e, a);
    return fa(e, d)
      ? (ce(e, t),
        e.friendship[a]++,
        e.deliveries++,
        (e.favours[a] = !0),
        e.trades++,
        (e.reputation += 3),
        e.friendship[a] === 3 && !e.unlocked.includes(a + 1) && e.unlocked.push(a + 1),
        !0)
      : !1;
  }
  function $n(e, a) {
    return zr(e, a) ? (hi(e), !0) : !1;
  }
  var nt = [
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
    ot = (e) => 2 * e.season + ((e.year + e.region) % 2);
  function mn(e, a) {
    if (e.choice >= 0) return !1;
    let d = ot(e),
      t = nt[d];
    return a && !fa(e, t.ask)
      ? !1
      : ((e.choice = +a),
        ce(e, a ? t.reward : t.other),
        (e.reputation += a ? 3 : 1),
        e.letters.includes(d) || e.letters.push(d),
        !0);
  }
  var st = [
    { name: ['Prva ispaša', 'First grazing'], check: (e) => e.activities, total: 1, act: 'herd' },
    {
      name: ['Ruke od vune', 'First shearing'],
      check: (e) => +e.sheared + e.sewn,
      total: 1,
      act: 'flock',
    },
    { name: ['Dar iz njive', 'First harvest'], check: (e) => e.picked, total: 3, act: 'field' },
    { name: ['Razboj', 'A working loom'], check: (e) => e.sewn, total: 1, act: 'make' },
    { name: ['Susjedi', 'Neighbours'], check: (e) => e.deliveries, total: 3, act: 'pazar' },
    { name: ['Jaganjci', 'Spring lambs'], check: (e) => e.lambs, total: 2, act: 'flock' },
    { name: ['Dobri domaćini', 'Good hosts'], check: (e) => e.letters.length, total: 6, act: 'letter' },
    {
      name: ['Tri prijatelja', 'Three friends'],
      check: (e) => Math.min(...e.friendship),
      total: 3,
      act: 'pazar',
    },
    { name: ['Majstor zanata', 'Master artisan'], check: (e) => e.recipes, total: 15, act: 'make' },
    { name: ['Novo koljeno', 'A new generation'], check: (e) => e.house, total: 2, act: 'family' },
    { name: ['Porodični ugled', 'A good name'], check: (e) => e.reputation, total: 180, act: 'pazar' },
    { name: ['Tri koljena', 'Three generations'], check: (e) => e.house, total: 3, act: 'family' },
  ];
  function un(e) {
    let a = st[e.goal];
    return !a || a.check(e) < a.total
      ? !1
      : (e.goal++, (e.stock.coins += 2 + e.goal), (e.reputation += 4), !0);
  }
  function Ln(e, a) {
    return e.unlocked.includes(a) ? ((e.theme = a), !0) : !1;
  }
  function hn(e, a) {
    return Nr(e, a) ? (delete e.fields[tt(e, a)], !0) : !1;
  }
  function Pn(e, a) {
    let d = e.year,
      t = e.sheep.length;
    return wr(e, a)
      ? (e.year !== d && T0(e, t),
        (e.choice = -1),
        (e.feast = -1),
        (e.favours = [!1, !1, !1]),
        (e.climate = e.season === 3 ? 'snow' : 'clear'),
        (e.cloudIn = 15),
        (e.weatherStep = 0),
        (e.weatherSeed = (e.year * 11 + e.season * 127 + e.region) * 317),
        !0)
      : !1;
  }
  function M0(e) {
    let a = [
        ['rain', 'wind', 'clear', 'mist'],
        ['hot', 'rain', 'wind', 'clear'],
        ['mist', 'rain', 'clear', 'wind'],
        ['snow', 'clear', 'wind', 'mist'],
      ],
      d = A(e.weatherSeed + ++e.weatherStep),
      t = a[e.season].filter((i) => i !== e.climate);
    ((e.climate = t[Math.floor(d() * t.length)]), (e.cloudIn = 16 + Math.floor(d() * 25)));
  }
  function j0(e, a) {
    let d = e.work[0];
    if (!d) return;
    let t = Ce[d.recipe],
      i =
        (e.climate === 'wind' && t.job === 2) ||
        (e.climate === 'mist' && t.job === 1) ||
        (e.season === 3 && e.heat);
    ((d.left -= a * (1 + ud(e, t.job) * 0.13 + (i ? 0.35 : 0))),
      d.left <= 0 &&
        (e.recipes++,
        t.job === 2 && e.sewn++,
        t.key === 'cheese' && (e.earned++, e.season === 1 && e.made++),
        e.stock[t.key]++,
        e.work.shift()));
  }
  function I0(e, a) {
    if (e.season === 3) return;
    let d = ne(e, 'spring') || e.climate === 'rain';
    for (let [t, i] of Object.entries(e.fields)) {
      if (!t.startsWith(e.season === 1 ? 'u' : 'v') || i.age >= 1) continue;
      d && (i.watered = !0);
      let r = e.climate === 'hot' && !i.watered ? 0.34 : 1;
      i.age = Math.min(
        1,
        i.age + (a / 20) * r * (1 + Number(i.watered) * 0.5 + ud(e, 3) * 0.14 + +(e.region === 2) * 0.4),
      );
    }
  }
  function fn(e, a) {
    ((e.cloudIn -= a), e.cloudIn <= 0 && M0(e));
    let d = e.milked;
    if ((yr(e, a), e.milked > d)) {
      let t = Math.floor((ud(e, 0) + tn(e, 0)) / 2);
      ((e.stock.milk += t), e.activities++);
      let i = [...e.events].reverse().find((r) => r.good === 'milk');
      i && (i.value += t);
    }
    (I0(e, a), j0(e, a), S0(e, a));
  }
  function Dn(e, a = 24) {
    return (
      !!e &&
      e.version === 1 &&
      Array.isArray(e.kin) &&
      e.kin.every((d) => d && ja[d.job]) &&
      e.kin.some((d) => d.id === e.leader) &&
      e.maps?.length === 2 &&
      e.maps.every((d) => Array.isArray(d) && d.length === a) &&
      e.sheep?.length > 0 &&
      e.breeding?.length === e.sheep.length &&
      !!Ye[e.region] &&
      Array.isArray(e.work) &&
      e.work.every((d) => d && Ce[d.recipe]) &&
      Array.isArray(e.unlocked) &&
      (!e.trip || (!!Ra[e.trip.i] && Number.isFinite(e.trip.left))) &&
      !!e.fields &&
      !!e.stock &&
      Object.values(e.stock).every((d) => Number.isFinite(d) && d >= 0)
    );
  }
  var lt = [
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
  function Hn(e, a) {
    let d = lt[a];
    if (!d || e.season !== 3 || !e.heat || e.feast >= 0 || !fa(e, d.fee)) return !1;
    if (
      ((e.feast = a),
      ce(e, d.reward),
      (e.reputation += a === 0 ? 12 : 5),
      a === 1 &&
        (e.friendship = e.friendship.map(
          (t, i) => (t === 2 && !e.unlocked.includes(i + 1) && e.unlocked.push(i + 1), t + 1),
        )),
      a === 2)
    )
      for (let t of e.kin) g(e, t) >= 10 && g(e, t) < 68 && (t.years += 2);
    return !0;
  }
  var Ra = [
      { load: { cheese: 2 }, gifts: { rye: 3, coins: 6 }, duration: 22 },
      { load: { rug: 1, bread: 1 }, gifts: { wool: 5, coins: 12 }, duration: 34 },
      { load: { aged: 1, cloth: 1 }, gifts: { cream: 2, hay: 9, coins: 19 }, duration: 50 },
    ],
    ct = (e) => e.kin.find((a) => a.id !== e.leader && g(e, a) >= 18 && g(e, a) < 67);
  function pn(e, a) {
    let d = Ra[a],
      t = ct(e);
    return !d || !t || e.trip || !fa(e, d.load)
      ? !1
      : ((e.trip = { i: a, member: t.id, left: d.duration }), !0);
  }
  function S0(e, a) {
    if (!e.trip || ((e.trip.left -= a * (e.climate === 'snow' ? 0.78 : 1)), e.trip.left > 0)) return;
    let d = e.trip.i;
    (ce(e, Ra[d].gifts), e.trades++, e.trips++, (e.reputation += 3 + d), (e.trip = null));
  }
  var Da = [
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
  function bn(e, a, d, t, i, r = !0) {
    let n = A(i);
    ($a(e, a, d + 1, t.sky, i, 0.4),
      r && ma(e, a * 0.716, d * 0.47, Math.min(a * 0.075, d * 0.27), '#fff6be', '#ffcc7b94'));
    let o = Math.max(6, Math.ceil((a / d) * 1.6));
    for (let s = 0; s < 3; s++) {
      let l = Array.from({ length: o + 1 }, (c, L) => [
          (a * L) / o,
          (0.36 + s * 0.158 + n() * 0.34) * d,
        ]),
        m = pe(l, d * 0.27, i + s);
      La(
        e,
        m,
        d + 4,
        s === 0
          ? [t.peak[1], t.peak[3], t.peak[0], t.peak[3]]
          : s === 1
            ? t.peak
            : [t.peak[2], t.peak[0], t.tree[0], t.peak[1]],
        i + 230 + s,
        d / 146,
      );
    }
    for (let s = 0; s < 3; s++) {
      let l = Array.from({ length: o + 1 }, (c, L) => [(a * L) / o, (0.74 + s * 0.08 + n() * 0.16) * d]),
        m = pe(l, d * 0.087, i + s);
      B(e, t.tree[s], [-1, d + 3, ...m.flat(), a + 1, d + 3]);
      for (let c = 0; c < a; c += 1 + n() * 3)
        re(e, c, ua(m, c) + 2, d * (0.02 + n() * 0.117), t.tree[s], n);
    }
  }
  function kn(e, a, d, t, i, r, n = 1) {
    (e.save(),
      (e.fillStyle = ta(e, d, t, i.field)),
      e.fillRect(0, d, a, t - d),
      e.beginPath(),
      e.rect(0, d, a, t - d),
      e.clip());
    let o = (a * (t - d)) / n ** 2;
    for (let s = 0; s < S(o / 1600, 220, 1350); s++) {
      let l = r() * a,
        m = d + r() * (t - d),
        c = (15 + 100 * r() ** 2) * n,
        L = (r() - 0.54) * c * 0.61,
        h = c * (0.08 + r() * 0.35);
      ((e.globalAlpha = 0.02 + r() * 0.125),
        B(e, i.grass[Math.floor(r() * 5)], [
          l - c,
          m + L,
          l - 0.3 * c,
          m - h,
          l + 0.6 * c,
          m - h * 0.42,
          l + c,
          m - L,
          l + 0.34 * c,
          m + h * 0.45,
          l - c * 0.5,
          m + h,
        ]));
    }
    for (let s = 0; s < S(o / 185, 950, 14e3); s++) {
      let l = r() * a,
        m = d + r() * (t - d),
        c = n * (0.3 + r() * 0.83),
        L = r(),
        h = i.grass[Math.floor(r() * 5)];
      ((e.globalAlpha = 0.18 + r() * 0.55),
        L < 0.25
          ? B(e, h, [
              l - 3 * c,
              m,
              l - 7 * c,
              m - 6 * c,
              l - 2 * c,
              m - 2 * c,
              l,
              m - 8 * c,
              l + 1 * c,
              m - 3 * c,
              l + 5 * c,
              m - 5 * c,
              l + 2 * c,
              m,
            ])
          : L < 0.94
            ? B(e, h, [l - 5 * c, m, l + 8 * c, m - 1.8 * c, l + 2 * c, m + 0.4 * c])
            : (k(e, i.grass[4], l, m, 2.6 * c, 0.95 * c),
              k(e, i.grass[1], l - c, m - 0.95 * c, 1.8 * c, 1.1 * c)));
    }
    e.restore();
  }
  function Qa(e, a, d, t, i, r, n = !1) {
    if ((k(e, '#14282536', a + t * 0.19, d, t * 0.45, t * 0.104, -0.16), n)) {
      re(e, a, d, t, i.tree[r() > 0.6 ? 1 : 0], r, i === Da[4] ? i.tree[3] : i.tree[2]);
      return;
    }
    (b(e, i.tree[0], 0.082 * t, [a - 1, d, a + 1, d - t * 0.74]),
      b(e, '#be7837', 0.028 * t, [a - 1 - t * 0.016, d, a - t * 0.03, d - t * 0.54]));
    let o = 0.35 * t;
    for (let s = 0; s < 8; s++) {
      let l = s * 2.4,
        m = Math.sin(l) * o * 0.69,
        c = Math.cos(l) * o * 0.71,
        L = a + m,
        h = d - 0.65 * t + c,
        u = (0.43 + r() * 0.26) * o;
      (k(e, i.tree[0], L, h, u, u * 0.96),
        k(e, i.tree[1], L - u * 0.22, h - u * 0.26, u * 0.86, u * 0.83));
    }
    for (let s = 0; s < 22; s++) {
      let l = r() * 6,
        m = r() * 0.97,
        c = (Math.sin(l) * m - 0.19) * o,
        L = (Math.cos(l) * m - 0.31) * o,
        h = a + c,
        u = d - 0.65 * t + L,
        P = (0.12 + r() * 0.29) * o;
      (k(e, i.tree[s < 17 ? 2 : 3], h, u, P, P * 0.75),
        B(e, i.tree[3], [
          h - P,
          u,
          h - P * 0.2,
          u - P * 0.86,
          h + P * 0.32,
          u - P * 0.69,
          h - P * 0.25,
          u - P * 0.33,
        ]));
    }
  }
  function je(e, a, d, t, i, r) {
    (k(e, '#22282643', a + t * 0.21, d, t * 0.58, t * 0.13),
      ge(e, a - t * 0.5, d, t, t * (0.42 + 0.53 * r()), i.rock, r));
    for (let n = 0; n < 5; n++)
      ge(
        e,
        a + t * (r() - 0.63),
        d + t * r() * 0.15,
        t * (0.15 + r() * 0.3),
        t * (0.08 + r() * 0.23),
        i.rock,
        r,
      );
  }
  function Bn(e, a, d, t, i) {
    (e.save(), (e.lineCap = 'round'), (e.strokeStyle = i ? '#ffffffcc' : '#def7ff73'));
    let r = S(Math.floor((a * d) / 3700), 84, 430),
      n = A(879);
    for (let o = 0; o < r; o++) {
      let s = n() + 0.7,
        l = ((((n() * a + a * 2 - t * (i ? 29 : 155) * s) % (a + 30)) + (a + 30)) % (a + 30)) - 15,
        m = ((n() * d + t * (i ? 63 : 525) * s) % (d + 30)) - 15;
      i
        ? k(e, '#ffffffcd', l + Math.sin(t * 2 + o) * 7, m, 1.25 * s, 1.4 * s)
        : b(e, '#bce6ee6b', 0.8 * s, [l, m, l - 3 * s, m + 10 * s]);
    }
    e.restore();
  }
  var R0 = {
      sky: ['#81b7bb', '#f5d895', '#ffe4a6'],
      peak: ['#536a76', '#cfc4a0', '#324d62', '#fff4d6'],
      tree: ['#122e32', '#26563b', '#5f8638', '#a6b84a'],
      rock: ['#33453d', '#85855d', '#f5d28c'],
      grass: ['#bddd63', '#fff9a4', '#797333', '#426631', '#344e28'],
      field: ['#729347', '#98b54d', '#abc75d', '#98ad47', '#476539'],
    },
    Q0 = [R0, Da[0], Da[3], Da[4]],
    $t = class {
      w;
      h;
      left;
      span;
      top;
      floor;
      sky;
      scale;
      small;
      c;
      surface;
      p;
      sites;
      paths = [];
      constructor(a, d, t, i, r) {
        ((this.w = d),
          (this.h = t),
          (this.left = r.left),
          (this.span = d - r.left - r.right),
          (this.small = d / t <= 1.03),
          (this.top = r.top + (t - r.top - r.bottom) * (this.small ? 0.136 : 0.198)),
          (this.sky = this.top - (this.small ? 0.014 : 0.029) * t),
          (this.floor = t - r.bottom),
          (this.scale = S(
            Math.min(
              this.span / (this.small ? 530 : 920),
              (this.floor - this.top) / (this.small ? 717 : 471),
            ),
            0.39,
            1.48,
          )),
          i.layout &&
            ((this.small = !1),
            (this.scale =
              Math.min((this.span * 0.856) / 1e3, ((this.floor - this.top) * 0.98) / 640) * 0.79)),
          (this.c = ha(a, d, t)),
          (this.p = Q0[i.season]),
          (this.sites = R(i).map((o, s) => this.map($e(i, s)))),
          i.layout &&
            (this.paths = this.sites.map((o, s) => {
              let l = 331 * this.scale,
                m = -1;
              for (let c = 0; c < s; c++) {
                let L = R(i)[c];
                if (!L || N(L.kind) || ['pine', 'wall', 'garden'].includes(L.kind)) continue;
                let h = this.sites[c],
                  u = Math.hypot(o.x - h.x, o.y - h.y);
                u < l && ((m = c), (l = u));
              }
              return m;
            })));
        let n = ba(d, t, Math.min(this.c.canvas.width / d, 1.7));
        ((this.surface = n.canvas), this.render(n, i));
      }
      map(a) {
        let d = this.small ? a.y / 640 : a.x / 1e3,
          t = this.small ? a.x / 1e3 : a.y / 640;
        return {
          x: this.left + this.span * (0.042 + d * 0.856),
          y: this.top + (this.floor - this.top) * (0.009 + 0.98 * t),
        };
      }
      brook(a) {
        let d = (a - this.sky) / this.scale;
        return (
          this.left + this.span * (0.945 + 0.026 * Math.sin(d * 0.016) - 0.019 * Math.cos(0.026 * d))
        );
      }
      river(a, d) {
        let { scale: t, h: i, sky: r, p: n } = this,
          o = [],
          s = A(212);
        for (let c = r; c < i + 10; c += 3) o.push(this.brook(c), c);
        (a.save(),
          a.beginPath(),
          a.rect(0, r, this.w, i - r),
          a.clip(),
          (a.lineCap = 'round'),
          (a.lineJoin = 'round'));
        let l = d
          ? ['#799499', '#b2d2d4', '#afdbec', '#cae4ec', '#ebf8ff']
          : ['#594b33', '#c29756', '#1a5868', '#258595', '#51aea4'];
        for (let c = 0; c < l.length; c++) b(a, l[c], t * (59 - c * 8), o);
        for (let c = r; c < i + 12; c += s() * 5 + 1) {
          let L = this.brook(c);
          if (s() < 0.28) {
            let h = s() < 0.55 ? -1 : 1;
            je(a, L + h * t * (25 + s() * 8), c, t * (6 + 16 * s()), n, s);
          } else {
            let h = L + (s() - 0.5) * 27 * t;
            b(a, d ? '#ffffffab' : '#adf3e696', 1.5 * t, [
              h - 4 * t,
              c,
              h + 3 * t,
              c + 2 * t,
              h + 6 * t,
              c,
            ]);
          }
        }
        (a.restore(), a.save());
        let m = this.sky + (this.floor - this.sky) * 0.58;
        (a.translate(this.brook(m), m),
          a.scale(t, t),
          a.rotate(-0.26),
          U(a, '#28302b82', -50, -13, 109, 53));
        for (let c = -50; c < 49; c += 9)
          (U(a, '#452a1a', c, -20, 10, 42),
            U(a, d ? '#e0e8e5' : c % 2 ? '#c67b36' : '#df9847', c + 1, -20, 7.6, 41));
        for (let c of [-1, 1]) x(a, -49, 22 * c, 99, 0, 5);
        a.restore();
      }
      render(a, d) {
        let { p: t, w: i, h: r, scale: n, sky: o, sites: s } = this,
          l = A(19297 + (d.season === 1 ? 144 : 0)),
          m = d.season === 3;
        (bn(a, i, o, t, d.season === 1 ? 944 : 211, !0),
          kn(a, i, o, r, t, l, n),
          a.save(),
          (a.lineJoin = 'round'),
          (a.lineCap = 'round'));
        let c = (T, M) => {
            (b(a, m ? '#537b9170' : '#81512850', M * n, T),
              b(a, m ? '#acc6cc' : '#c48e48a1', M * n * 0.86, T),
              b(a, m ? '#d2e2e4' : '#eece7ec4', M * n * 0.61, T));
          },
          L = this.sky + (this.floor - this.sky) * 0.58,
          h = this.brook(L),
          u = s[8],
          P = s[14],
          D = [
            -11,
            this.floor - 20 * n,
            P.x - 65 * n,
            P.y + 65 * n,
            P.x,
            P.y + 46 * n,
            u.x,
            u.y + 37 * n,
            i * 0.63,
            L + 22 * n,
            h + 36 * n,
            L,
          ];
        c(D, 23);
        for (let T of [0, 5, 13, 16]) {
          let M = s[T];
          (d.season !== 1 || T !== 0) &&
            c([u.x, u.y + 28 * n, (M.x + u.x) * 0.5 + 36 * n, (M.y + u.y) * 0.5 + 20 * n, M.x, M.y], 11);
        }
        for (let T = 0; T < 76; T++) {
          let M = l() * i,
            j = o + l() * (r - o),
            Q = n * (13 + 51 * l());
          B(a, m ? '#ffffff4a' : '#f1cd631e', [
            M - Q,
            j,
            M - Q * 0.38,
            j - Q * 0.41,
            M + Q * 0.71,
            j - Q * 0.19,
            M + Q,
            j + Q * 0.25,
            M,
            j + Q * 0.34,
          ]);
        }
        for (let [T, M] of s.entries())
          if (!((d.layout && T >= 24) || R(d)[T] || T % 3 !== 1)) {
            (a.save(), a.translate(M.x, M.y), a.scale(n, n), a.rotate(-0.22));
            for (let j = 0; j < 12; j++)
              b(a, m ? '#7098b338' : '#79602e3d', 2.8, [-52 + j * 6, -19, -30 + j * 6, 22]);
            a.restore();
          }
        for (let T = 0; T < 420; T++) {
          let M = l() * i,
            j = o + l() * (r - o);
          if (m) continue;
          let Q =
            d.season === 2 ? '#ffb340' : l() < 0.5 ? '#ffefac' : l() < 0.55 ? '#ffe43e' : '#cb6a3e';
          for (let y = 0; y < 5; y++) {
            let Y = M + n * (l() - 0.5) * 27,
              G = j + n * (l() - 0.5) * 18;
            (b(a, '#52642e', 0.9 * n, [Y, G, Y + n, G - 4 * n]),
              k(a, Q, Y + n, G - 5 * n, (1 + l()) * n, n * 1.4));
          }
        }
        this.river(a, m);
        let H = this.brook(o);
        for (let T = 0; T < 8; T++)
          je(a, H + (l() - 0.5) * 95 * n, o + (l() - 0.28) * 24 * n, (26 + l() * 40) * n, t, l);
        for (let T = 0; T < 9; T++) {
          let M = H + (T - 4) * n * 2,
            j = o + (T % 3) * 5 * n;
          (b(a, m ? '#e7f5ff' : '#5ab2b2', 5 * n, [
            M + 2 * n,
            j - n * 6,
            M,
            j + 6 * n,
            M + 4 * n,
            j + 21 * n,
          ]),
            k(a, '#f2fffea9', M + 5 * n, j + 22 * n, n * (3 + l() * 4), n * (1 + l() * 2)));
        }
        if (!m && d.season !== 1) ka(a, i * 0.238, o + n * 10, Math.min(i / 1710, n * 0.67), !1);
        else
          for (let T = 0; T < 4; T++)
            qe(
              a,
              T % 2 ? 'hut' : 'home',
              i * (0.15 + 0.04 * T),
              o + n * (7 + l() * 7),
              n * (0.23 + 0.14 * l()),
              m,
            );
        for (let T = 0; T < 83; T++) {
          let M = l() * i;
          (M > i * 0.13 && M < i * 0.355) ||
            Math.abs(M - this.brook(o)) < 28 * n ||
            re(
              a,
              M,
              o + n * (3 + l() * 12),
              n * (11 + l() * 49),
              t.tree[l() < 0.6 ? 0 : 1],
              l,
              m ? t.tree[3] : t.tree[2],
            );
        }
        for (let T = 0; T < 148; T++) {
          let M = T % 2,
            j = o + l() * (r - o),
            Q = M ? i - 9 * n + l() * 54 * n : (l() * 60 - 29) * n;
          l() < 0.27
            ? je(a, Q, j, (24 + l() * 37) * n, t, l)
            : Qa(a, Q, j, (34 + l() * 82) * n, t, l, l() < 0.65);
        }
        for (let T = 0; T < 80; T++) {
          let M = l() * i,
            j = this.floor + n * (24 + l() * 45);
          l() < 0.34
            ? je(a, M, j, n * (24 + 75 * l()), t, l)
            : Qa(a, M, j, n * (42 + l() * 39), t, l, !0);
        }
        a.restore();
      }
      paint(a, d, t) {
        let { w: i, h: r, c: n, sky: o, scale: s } = this;
        n.drawImage(this.surface, 0, 0, i, r);
        let l = R(a);
        for (let m = 0; m < l.length; m++) {
          let c = l[m];
          if (!c || N(c.kind) || c.build > 0 || c.kind === 'garden' || c.kind === 'pine') continue;
          let L = this.sites[m],
            h = a.layout ? this.paths[m] : m - 6;
          if (h >= 0 && l[h]) {
            let u = this.sites[h];
            (b(n, a.season === 3 ? '#acc5c978' : '#d99c50aa', s * 11, [L.x, L.y, u.x, u.y]),
              b(n, a.season === 3 ? '#e1f5ff94' : '#edd8a48a', s * 7, [L.x, L.y, u.x, u.y]));
          }
        }
        if (
          !t &&
          (Ba(n, ee(d * 12 + i * 0.19, i + 150) - 24, o * 0.63, 0.58 * s, d, '#223840'), a.season !== 3)
        )
          for (let m = 0; m < 36; m++) {
            let c = o + ee(49 * m + 47 * d, r - o),
              L = this.brook(c) + (Math.sin(m * 12) * 14 + Math.cos(c * 0.1) * 3) * s;
            b(n, '#f1ffe3ac', s * 1.37, [L - 3 * s, c, L + 4 * s, c + s]);
          }
      }
      shade(a, d) {
        let { w: t, h: i, c: r } = this,
          n = a.time,
          o = S((Math.sin(n / 14 - 1.9) - 0.15) * 1.19);
        if (
          (o > 0.03 && U(r, 'rgba(26,40,83,' + o * 0.414 + ')', 0, 0, t, i),
          !d && a.season === 3 && Bn(r, t, i, n, !0),
          !d && a.season !== 3)
        )
          for (let s = 0; s < (a.season === 2 ? 41 : 17); s++) {
            let l = a.season === 2,
              m = ee(s * 711 + (l ? 37 : 19) * n, t),
              c = ee(s * 287 + (l ? 59 : 6) * n, i) + 9 * Math.sin(s * n * 0.061);
            k(
              r,
              l ? '#ff9a35c5' : o > 0.2 ? '#ffef7eda' : '#fff68d7f',
              m,
              c,
              l ? 4 : 2,
              1.9,
              n * 2 + (s * Te) / 9,
            );
          }
        return o;
      }
    };
  function X0(e) {
    for (let a = 0; a < 3; a++) {
      let d = a * 13 - 6,
        t = (a % 2) * 3;
      (U(e, f, d - 6, t - 10, 14, 11),
        U(e, '#cd7320', d - 5, t - 8, 12, 8),
        k(e, '#ffe599', d + 1, t - 8, 7, 4));
    }
  }
  function Ld(e, a, d, t, i = !1) {
    (e.save(), e.translate(a, d), e.scale(t, t), (e.lineJoin = 'round'));
    let r = A(559);
    (k(e, '#543b1b6b', 10, -2, 49, 14),
      b(e, f, 6, [0, 0, -3, -94]),
      I(e, 'M-47-10Q-33-75-2-80Q30-78 45-8Q21 12-14 5Z', '#d88121', '#64321d', 3),
      B(e, '#fcb634', [-44, -10, -25, -60, 0, -81, 16, -69, 17, -30, 12, -14, 2, 4]));
    for (let n = 0; n < 98; n++) {
      let o = r() * 1.84 - 0.94,
        s = r(),
        l = -s * 61 - 5,
        m = o * (43 - s * 24);
      B(e, o > 0 ? (r() > 0.5 ? '#8d3f1d' : '#c56722') : r() > 0.5 ? '#f7ca4e' : '#ffea93', [
        m,
        l,
        m - o * 6,
        l - 13 * r(),
        m + 2,
        l - 4,
      ]);
    }
    (i && I(e, 'M-38-37Q-19-90 3-82Q25-80 30-47L18-42L5-57L-8-50L-23-52Z', '#fff6dc'), e.restore());
  }
  function E0(e, a, d, t) {
    let i = A(125);
    switch (
      (a !== 'pine' &&
        a !== 'garden' &&
        a !== 'wall' &&
        (k(e, t ? '#35476768' : '#62502d75', 0, 0, 63, 19),
        k(e, t ? '#ededde' : '#d9aa60', 0, -4, 63, 19),
        a !== 'fire' && a !== 'pen' && x(e, -48, 1, 41, 17, 4, !0)),
      a)
    ) {
      case 'hut':
        Nd(e, -6, -2, 0.395, t);
        break;
      case 'home':
        qe(e, 'home', 1, -1, 1.21, t);
        break;
      case 'barn':
        (qe(e, 'barn', -1, 0, 1.07, t), Ld(e, 39, 6, 0.46, t));
        break;
      case 'pen':
        (x(e, -63, -4, 61, -28, 5, !0),
          x(e, -2, -32, 65, 20, 5, !0),
          qe(e, 'pen', 0, 0, 0.9, t),
          x(e, -61, -4, 51, 21, 5, !0),
          x(e, 8, 18, 54, -29, 5, !0));
        break;
      case 'dairy':
        (Nd(e, 3, -5, 0.344, t), X0(e));
        break;
      case 'sawmill':
        qe(e, 'saw', 0, 0, 1.13, t);
        break;
      case 'quarry':
        qe(e, 'pit', 0, 0, 1.12, t);
        break;
      case 'spring':
        qe(e, 'well', 0, 0, 1.32, t);
        break;
      case 'haystack':
        (x(e, 5, -21, 53, 11, 5),
          Ld(e, 17, -8, 0.84, t),
          Ld(e, -24, 1, 0.63, t),
          Ld(e, 42, 4, 0.49, t),
          x(e, 13, 15, 42, -10, 4));
        break;
      case 'orchard':
        for (let r = 0; r < 3; r++) {
          let n = r * 39 - 38,
            o = r % 2 ? 1 : -16;
          if ((Qa(e, n, o, 70 + (r % 2) * 18, d, i), !t))
            for (let s = 0; s < 9; s++)
              k(e, '#b52718', n + (i() - 0.5) * 43, o - 55 + (i() - 0.5) * 31, 3.6, 4.1);
        }
        break;
      case 'pine':
        for (let r = 0; r < 3; r++)
          re(e, r * 29 - 30, -6, 88 + i() * 40, d.tree[0], i, t ? d.tree[3] : d.tree[2]);
        break;
      case 'garden':
        x(e, -38, -5, 77, 18, 6);
        for (let r = 0; r < 47; r++) {
          let n = (i() - 0.5) * 66,
            o = n * 0.2 - i() * 27;
          (b(e, '#446738', 2, [n, o, n + 3, o - 19]),
            k(e, t ? '#fff8e3' : ['#b9211c', '#ffd249', '#ffecc0'][r % 3], n + 3, o - 20, 4.8, 4.7));
        }
        break;
      case 'wall':
        for (let r = 0; r < 3; r++) x(e, -47, -13 - r * 8, 97, 24, 9, !0);
        break;
      case 'fire':
        for (let r = 0; r < 9; r++) je(e, Math.cos(r * 0.71) * 25, Math.sin(r * 0.71) * 10, 14, d, i);
        (b(e, '#693721', 7, [29, 8, 57, -5]), b(e, f, 4, [34, 8, 35, 13]), b(e, f, 4, [53, -2, 54, 6]));
        break;
    }
  }
  function hd(e, a, d, t) {
    let i = A(567);
    if (((e.lineCap = 'round'), (e.lineJoin = 'round'), N(d.kind)))
      switch (d.kind) {
        case 'forest':
          for (let r = 0; r < 7; r++)
            Qa(
              e,
              (r % 4) * 29 - 46,
              -24 + Math.floor(r / 4) * 22,
              47 + i() * 84,
              a,
              i,
              r === 0 || r > 2 || t,
            );
          break;
        case 'stone':
          (je(e, 3, -21, 81, a, i), je(e, -25, 4, 65, a, i), je(e, 41, 2, 42, a, i));
          break;
        case 'grass':
        case 'pasture': {
          let r = d.kind === 'grass';
          (k(e, t ? '#d1d9d5' : r ? '#bca243' : '#609339', 1, 0, 68, 33),
            k(e, t ? '#efebe4' : r ? '#ddbb58' : '#a8c84b', 1, -3, 67, 33));
          for (let n = 0; n < 197; n++) {
            let o = (i() - 0.5) * 133,
              s = (i() - 0.5) * 59 * Math.sqrt(1 - (o / 67) ** 2),
              l = r ? 17 : 9;
            B(e, t ? '#acbec6' : n % 3 ? a.grass[1] : a.grass[3], [
              o - 2,
              s,
              o - 3,
              s - l * 0.91,
              o,
              s - 2,
              o + 6,
              s - l * 0.8,
              o + 3,
              s,
            ]);
          }
          r ? Ld(e, -12, -12, 0.66, t) : (x(e, -53, -21, 44, -15, 4), x(e, -9, -36, 69, 17, 5));
          break;
        }
      }
    else E0(e, d.kind, a, t);
  }
  var Pi = new Map();
  function Z0(e, a, d, t, i) {
    let { x: r, y: n } = e.sites[a],
      o = e.c,
      s = t.time,
      l = d.kind,
      m = e.scale,
      c = t.season === 3,
      L = t.season + l + e.p.sky[0];
    if (!Pi.has(L)) {
      let h = ba(186, 192, 1.75);
      (h.translate(91, 140), hd(h, e.p, d, c), Pi.set(L, h.canvas));
    }
    if (
      (o.save(),
      o.translate(r, n),
      o.scale(m, m),
      i &&
        (k(o, '#fff4a841', 0, -4, 73, 39),
        o.beginPath(),
        o.ellipse(0, -4, 70, 39, 0, 0, Math.PI * 2),
        (o.lineWidth = 3),
        (o.strokeStyle = '#fff7ba'),
        o.stroke()),
      d.build > 0)
    ) {
      let h = A(a);
      (x(o, -57, -12, 71, 24, 6), x(o, 14, 12, 51, -26, 4));
      for (let u = 0; u < 5; u++) je(o, h() * 75 - 45, -h() * 24, 22, e.p, h);
      for (let u of [-32, 0, 32]) (U(o, f, u, -60, 6, 57), U(o, '#e9ac5e', u + 1, -60, 2, 56));
      b(o, '#61351f', 7, [-35, -52, 34, -42]);
      for (let u = 0; u < 6; u++) {
        let P = ee(s * 1.3 + u * 0.166, 1);
        k(o, '#ffe0a7a9', u * 13 - 34, -P * 44, 5 + 5 * P, 5 + 4 * P);
      }
      (U(o, f, -41, -22, 82, 10), U(o, '#ffd03f', -39, -20, 78 * (1 - d.build / 3.7), 6));
    } else {
      if (d.active > 0) {
        let h = Math.sin(d.active * Math.PI * 2);
        o.scale(1 - h * 0.032, 1 + h * 0.04);
      }
      if (
        (o.drawImage(Pi.get(L), -91, -140, 186, 192),
        (l === 'hut' || l === 'home' || l === 'dairy') &&
          Yd(o, l === 'home' ? 15 : 14, l === 'home' ? -112 : l === 'hut' ? -109 : -96, 1, s + a, 1.52),
        d.level > 1)
      )
        for (let h = 0; h < d.level; h++) k(o, '#ffce5a', 18 + h * 8, -26, 3, 3);
      if (l === 'fire') {
        ra(o, 0, -16, 62, '#ffb7338e');
        for (let h = 0; h < 6; h++) {
          let u = ee(s * 2 + h * 0.38, 1);
          B(o, h % 2 ? '#fc561a' : '#ffd94d', [
            -17 + h * 4,
            0,
            -17 + h * 6,
            -14 - u * 26,
            -1 + h * 4,
            0,
          ]);
        }
      }
      l === 'pasture' &&
        t.destination === a &&
        ((o.strokeStyle = '#fff6a2'),
        (o.lineWidth = 5),
        o.beginPath(),
        o.ellipse(0, 1, 70, 35, 0, 0, (Math.PI * 2 * t.graze) / 3.2),
        o.stroke());
    }
    o.restore();
  }
  function g0(e, a, d, t, i, r, n, o, s) {
    (e.save(), e.translate(d, t), e.scale(r * i, i), (e.lineCap = 'round'), (e.lineJoin = 'round'));
    let l = Math.min(1, Math.hypot(a.vx, a.vy) / 60),
      m = a.walk / 7.7,
      c = -Math.cos(m * 2) * l * 1.35 + 0.46 * Math.sin(n * 3 + a.offset),
      L = l * Math.sin(m);
    k(e, '#2d281e65', 2, 0, 17, 5);
    for (let H = 0; H < 2; H++) {
      let T = m + H * Math.PI,
        M = l * Math.sin(T),
        j = (H ? 1 : -1) * 3.5 + 10 * M,
        Q = -2 - l * 6 * Math.max(0, Math.cos(T)),
        y = j * 0.49 + 1 + Math.max(0, -Q - 2) * 0.85;
      (b(e, f, 6.6, [-2, -21 + c, y, -12 + c * 0.45, j, Q - 1, j + 3.5, Q]),
        b(e, H ? '#efc683' : '#ba854a', 3.2, [y, -13 + c * 0.45, j, Q - 2]),
        b(e, '#964916', 2.6, [j - 1, Q - 1, j + 3.5, Q]));
    }
    e.translate(0, c);
    let h = o ? 14 : 8 - 9 * L;
    (b(e, f, 7, [5, -41, 8, -32, h, -26]),
      b(e, '#d1a96b', 4, [5, -41, 8, -32, h, -26]),
      o
        ? I(e, 'M-9-28L7-26L15-6L-15-5Z', '#31515b', f, 2)
        : I(e, 'M-8-26L8-24Q14-16 7-10L1-12L-6-11Q-15-15-8-26Z', '#2f4d66', f, 2),
      o &&
        (B(e, '#ffe6b1', [-5, -27, 6, -26, 11, -8, -5, -8]), b(e, '#b14529', 1.5, [-5, -11, 10, -11])),
      I(e, 'M-9-28L-12-41Q-6-48 4-46L10-39L9-25L0-21Z', o ? '#922c20' : '#bc341b', f, 2.4),
      B(e, '#ffefc3', [1, -45, 6, -44, 8, -33, 5, -29]),
      b(e, '#ffcd62', 1.8, [0, -44, 4, -28, -6, -26]));
    for (let H = 0; H < 3; H++) k(e, '#ffda74', -2 + H, -40 + H * 4, 1.25, 1.25);
    (b(e, '#3d211c', 4, [-8, -25, 8, -26]),
      b(e, '#cd8737', 1.8, [-8, -25, 8, -26]),
      I(e, 'M-7-47L-8-57Q-6-63 6-59L8-54L11-51L9-50L8-46L2-44Z', '#efab61', f, 1.8),
      B(e, '#62301a', [-9, -57, 1, -58, -3, -54, -4, -49, -8, -49]),
      k(e, f, 6, -54, 1.1, 1.3),
      o
        ? (I(e, 'M-10-49Q-15-64-2-65Q6-66 10-59L2-58L-5-48L-4-43L-18-39Z', '#cd311b', f, 2),
          b(e, '#ff8652', 1.6, [-10, -52, -8, -59, -2, -62]))
        : (I(e, 'M-10-54L-10-63L8-64L10-57Z', '#232126', f, 2.1),
          I(e, 'M-10-63Q-5-67 7-65L9-61L-10-59Z', '#c82c1e', f, 1.6),
          b(e, '#562914', 2.7, [2, -48, 6, -50, 10, -49])));
    let u = o ? 12 + L * 3 : 2 + L * 9 + 11 * Number(s),
      P = s ? -38 + Math.cos(n * 17) * 8 : o ? -29 : -24 + Math.abs(L) * 3,
      D = o ? -6 : -7 + L * 4;
    if ((b(e, f, 8, [-7, -40, D, -32, u, P]), b(e, '#ffe7b8', 4.8, [-7, -40, D, -32, u, P]), o)) {
      let H = Math.max(0, L) * 6;
      (b(e, f, 3.3, [u + 1, -1 - H, u + 5, -53, u + 2, -56, u - 1, -54]),
        b(e, '#bc7a37', 1.2, [u + 1, -2 - H, u + 5, -53, u + 2, -56]));
    } else
      s &&
        (b(e, '#713817', 3, [u, P, u + 8, P - 19]), b(e, '#262227', 5, [u + 4, P - 20, u + 13, P - 17]));
    (k(e, f, u, P, 3.9, 3.7), k(e, '#f0ad67', u, P, 2.55, 2.45), e.restore());
  }
  function V0(e, a, d, t, i, r) {
    (e.save(),
      e.translate(a, d),
      e.scale(t * r, t),
      (e.lineCap = 'round'),
      k(e, '#211d196e', 0, 0, 20, 4));
    for (let n = 0; n < 4; n++) {
      let o = (n < 2 ? -1 : 1) * 9 + (n % 2) * 3,
        s = i.walk / 7 + (n === 0 || n === 3 ? 0 : Math.PI);
      b(e, f, 3.4, [o, -12, o + 4 * Math.sin(s), -1 - Math.max(0, 4 * Math.cos(s))]);
    }
    (b(e, f, 5, [-11, -13, -22, -18 + 2 * Math.sin(i.walk / 8), -25, -26]),
      I(e, 'M-19-15L-9-21L5-19L14-27L18-21L26-19L21-15L15-15L11-7L-13-7Z', '#513324', f, 2.2),
      B(e, '#fff3cd', [1, -19, 13, -26, 9, -16, 12, -9, 5, -7]),
      B(e, f, [11, -25, 13, -34, 18, -26, 22, -28, 20, -20]),
      e.restore());
  }
  function C0(e, a) {
    return e.small && Math.abs(a.vy) > 3 ? Math.sign(a.vy) : a.face;
  }
  function Tn(e, a, d, t) {
    let { c: i, scale: r } = e,
      n = R(a),
      o = a.time;
    (i.save(), (i.lineJoin = 'round'), (i.lineCap = 'round'), e.paint(a, o, t));
    let s = [];
    n.forEach((c, L) => {
      c && s.push({ y: e.sites[L].y, draw: () => Z0(e, L, c, a, L === d) });
    });
    let l = n.some((c) => c?.build);
    for (let c of [a.hand, a.guide, a.dog, ...a.sheep]) {
      let { x: L, y: h } = e.map(c),
        u = C0(e, c),
        P;
      (c === a.hand || c === a.guide
        ? (P = () => g0(i, c, L, h, r * 1.1, u, o, c === a.guide, l && c === a.hand))
        : c === a.dog
          ? (P = () => V0(i, L, h, r, c, u))
          : (P = () =>
              Kd(
                i,
                L,
                h,
                r * (c.offset < 0.86 ? 0.9 : 1.12),
                Math.hypot(c.vx, c.vy) > 29 ? c.walk / 5 : o * 2.5 + c.offset,
                u,
                Math.hypot(c.vx, c.vy) > 29,
                c.offset > 5.71,
              )),
        s.push({ y: h, draw: P }));
    }
    s.sort((c, L) => c.y - L.y);
    for (let c of s) c.draw();
    let m = e.shade(a, t);
    (n.forEach((c, L) => {
      if (
        !c ||
        c.build ||
        !['home', 'hut', 'dairy', 'barn'].includes(c.kind) ||
        (m < 0.15 && !(c.kind === 'home' && a.heat))
      )
        return;
      let { x: h, y: u } = e.sites[L];
      ((i.globalAlpha = c.kind === 'home' && a.heat ? 1 : m),
        oi(i, h - r * 18, u - r * 20, r * 56, o),
        oi(i, h + r * 17, u - r * 21, r * 38, o));
    }),
      i.restore());
  }
  var Un = {
    wool: '<path fill="#f7edd3" d="M8 32Q-2 29 6 19Q2 10 13 10Q16-1 24 7Q35 5 33 16Q43 22 33 28Q32 39 20 34Q12 40 8 32Z"/><path d="M13 26Q3 17 18 15Q29 9 30 21Q30 32 19 28Q12 22 21 20" fill="none" stroke="#9a7257"/>',
    rug: '<path fill="#a72817" d="M6 4L35 6L32 36L4 33Z"/><path fill="#ffcd65" d="M22 9L30 21L18 31L8 18Z"/><path stroke="#fbc360" d="M10 4V1M17 4V1M24 4V1M30 4V1M8 39V34M15 39V35M22 39V35M28 39V35"/><path fill="#1a4947" d="M20 15L24 20L19 24L15 19Z"/>',
    rye: '<path stroke="#7e5118" d="M12 39L23 4M17 37L29 10"/><path fill="#ffd568" d="M16 30L8 19L16 22L10 11L19 16L22 2L26 15L34 12L27 21L33 23Z"/>',
    flax: '<path stroke="#146643" d="M9 39L20 9L31 33M19 39L24 17"/><path fill="#9299ef" d="M17 3L23 11L32 7L31 16L37 23L25 24L19 32L14 24L4 22L11 15L7 8L15 11Z"/><circle cx="20" cy="17" r="5" fill="#ffcd5a"/>',
    cabbage:
      '<circle fill="#6b913b" cx="20" cy="21" r="15"/><path fill="#cddd64" d="M19 36Q3 37 3 17Q15 14 21 29Q19 12 35 10Q41 28 19 36Z"/><path fill="none" d="M14 10Q27 7 21 14L14 20L26 22"/>',
    bread:
      '<path fill="#bc5e1b" d="M4 22Q12-2 30 9Q40 15 36 29Q12 39 4 28Z"/><path fill="#ffd57a" d="M3 23L10 13L14 21L12 10L17 8L23 18L22 6L28 8L34 22L29 24Z"/>',
    cream:
      '<path fill="#b4622d" d="M5 16L12 32L27 33L35 15Z"/><ellipse fill="#fff4c4" cx="20" cy="15" rx="16" ry="7"/><path stroke="#dd9c30" d="M13 15Q19 8 25 14"/>',
    aged: '<path fill="#ba731d" d="M4 14L34 13L35 25Q23 37 4 27Z"/><ellipse fill="#ffd955" cx="19" cy="14" rx="15" ry="7"/><path stroke="#ae3312" fill="none" stroke-width="4" d="M5 22Q15 29 35 20"/>',
    cloth:
      '<path fill="#fce2ad" d="M4 13L26 5L36 14V29L14 36L4 30Z"/><path fill="#367888" d="M4 18L14 23L36 16V23L14 30L4 25Z"/><path stroke="#d14427" d="M14 13L26 10"/>',
    coins:
      '<ellipse cx="20" cy="27" rx="17" ry="9" fill="#d4881d"/><path fill="#ffc34a" d="M3 16H36V23Q20 35 3 23Z"/><ellipse cx="19" cy="15" rx="16" ry="9" fill="#ffdc70"/><path fill="#b7651f" d="M11 15L20 10L29 15L20 20Z"/>',
  };
  function de(e) {
    return e in Un
      ? `<svg class="good" aria-hidden="true" viewBox="0 0 40 40" stroke="${f}" stroke-width="2" stroke-linejoin="round">${Un[e]}</svg>`
      : Ve(e);
  }
  var Xa = ['#ac3923', '#096650', '#495582', '#df8931', '#704748', '#3e6e88'];
  function Ea(e, a) {
    let d = g(e, a) < 14,
      t = g(e, a) > 53,
      i = Xa[a.job + 1],
      r = t ? '#eadbbb' : a.id % 3 === 1 ? '#45291e' : '#1e2528',
      n =
        a.id % 2
          ? '<path fill="#b8361a" d="M13 21L14 9Q28 1 45 11L47 23Z"/><path fill="#283038" d="M13 15Q28 11 46 18V23L13 21Z"/>'
          : `<path fill="${i}" d="M9 44L11 22Q15 1 33 5Q49 9 49 29L53 48L44 39L36 18L18 21L16 42Z"/><path stroke="#ffc662" fill="none" d="M13 32Q26 0 44 19"/>`;
    return `<svg class="kin-face" aria-hidden="true" viewBox="0 0 60 60" stroke="${f}" stroke-width="2" stroke-linejoin="round">
 <circle fill="#f6c573" cx="30" cy="30" r="29"/><g transform="${d ? 'translate(4 9) scale(.86)' : ''}"><path fill="${i}" d="M7 54L10 46L24 39L36 39L50 46L54 54Q32 64 7 54Z"/><path fill="${r}" d="M16 36L13 18L25 9L41 12L47 30L39 39L20 39Z"/><path fill="#fac081" d="M17 20L36 14L43 25L41 37L33 45L24 42L17 33Z"/><path fill="#c87143" stroke="none" d="M35 18L42 23L40 36L32 44L34 36L31 32L35 27Z"/>${n}
 <path fill="none" stroke-linecap="round" d="M20 26L26 25M34 25L39 26M24 28V29M36 28V29M30 29L28 34H31M27 38Q31 40 35 37"/>
 ${!d && a.id % 2 ? `<path fill="${r}" stroke-width=".9" d="M30 34L36 35L42 39L34 38L30 36L24 39L18 38Z"/>` : ''}
 <path stroke="#eaa047" stroke-width="2" fill="none" d="M16 47L29 55L42 46M18 50L28 57L41 50"/></g></svg>`;
  }
  var mt = class extends $t {
    shade(a, d) {
      return super.shade(a, d || (a.season === 3 && a.climate !== 'snow'));
    }
    render(a, d) {
      let t = d.season === 3;
      (d.region === 1 &&
        (this.p = {
          ...this.p,
          sky: ['#7098c6', '#ffc78a', '#ffe2ae'],
          peak: ['#283e5b', '#889cab', '#31415b', '#fff5de'],
          ...(t ? {} : { field: ['#8c8d58', '#c3b05b', '#98a24f', '#99a759', '#5c713c'] }),
        }),
        d.region === 2 &&
          (this.p = {
            ...this.p,
            sky: ['#3c8994', '#ffcd92', '#ffebba'],
            ...(t ? {} : { field: ['#417754', '#539454', '#b5c254', '#5da362', '#2e5545'] }),
          }),
        super.render(a, d));
    }
  };
  function Y0(e, a, d, t, i, r, n, o) {
    (e.save(),
      e.translate(a, d),
      e.scale(n * t * (o ? 0.68 : 1), t * (o ? 0.68 : 1)),
      k(e, '#171e1b4c', 0, 0, 11, 3));
    for (let s of [-1, 1]) {
      let l = s * 5 * Math.sin(r * 6);
      b(e, f, 4, [s * 2, -10, l + s * 3, -1, l + s * 3 + 2, -1]);
    }
    (e.translate(0, Math.abs(Math.sin(r * 6)) * 1.5 - 1),
      I(e, 'M-5 -26L5 -26L8 -11L-7 -11Z', i, f, 2),
      b(e, '#ffc770', 2, [-6, -16, 6, -16]),
      b(e, f, 4, [-4, -24, Math.sin(r * 6) * 7, -17]),
      k(e, f, 1, -30, 6, 7),
      k(e, '#ffcb81', 3, -30, 4, 5),
      I(e, 'M-5 -34Q1 -39 8 -34V-32H-6Z', '#c73219', f, 1.5),
      e.restore());
  }
  function K0(e, a, d, t) {
    (B(e, f, [-56, -25, 25, -29, 59, 0, 30, 23, -29, 24, -56, 9]),
      B(e, '#855136', [-53, -23, 24, -26, 55, 0, 28, 21, -28, 21, -53, 8]));
    for (let i = 0; i < 3; i++) {
      b(e, '#55362b', 5, [-44, 4 + 8 * i, 27, -20 + 12 * i, 37, -18 + 12 * i]);
      for (let r = 0; r < 5; r++) {
        let n = r * 15 - 37 + i * 6,
          o = 3 + 8 * i - r * 5,
          s = Math.max(3, d * (a === 2 ? 10 : 28)),
          l = n + Math.sin(t * 2 + r + i) * 3 * d;
        (b(e, d >= 1 ? '#f3b331' : '#b5ca5a', 2, [n, o, l, o - s]),
          a === 2
            ? (k(e, '#203d25', n, o - s, s + 1, s * 0.8),
              k(e, '#67a73e', n, o - s - 1, s, s * 0.7),
              b(e, '#c9e852', 2, [n - 4, o - s, n, o - s / 2, n + 6, o - s - 3]))
            : d > 0.4 &&
              (B(e, '#99c537', [n, o, n - 5, o - 12, n, o - 6, n + 5, o - 8]),
              k(e, a === 0 ? '#ffdb69' : '#8d90fd', l, o - s, 3, a === 1 ? 3 : 6)));
      }
    }
  }
  function Jn(e, a, d, t) {
    Tn(e, a, d, t);
    let { w: i, h: r, c: n, scale: o } = e,
      s = t ? 0 : a.time;
    (n.save(), (n.lineJoin = 'round'), (n.lineCap = 'round'));
    let l = le(a, a.season === 1 ? 'hut' : 'home'),
      m = R(a);
    for (let [L, h] of m.entries()) {
      if (!h || h.build) continue;
      let { x: u, y: P } = e.sites[L],
        D = we(a, L);
      if (!(!D && h.kind !== 'home' && h.kind !== 'hut')) {
        if ((n.save(), n.translate(u, P), n.scale(o, o), D)) K0(n, D.seed, D.age, s);
        else if (a.theme) {
          let H = Math.sin(s * 3) * 4;
          (b(n, f, 3, [35, -10, 35, -97]),
            k(n, '#ffe884', 35, -99, 3, 3),
            I(n, `M36 -95l${28 + H} 3v25l${-28 - H} -4Z`, Xa[a.theme], f, 2),
            b(n, '#ffe397', 3, [40, -84, 48, -91, 57, -81, 48, -76, 40, -84]));
        }
        n.restore();
      }
    }
    let c = $e(a, l >= 0 ? l : 8);
    for (let L of a.kin
      .filter(
        (h) =>
          h.id !== a.leader &&
          h.id !== a.trip?.member &&
          h.partner !== a.leader &&
          g(a, h) > 3 &&
          g(a, h) < 68,
      )
      .slice(0, 6)) {
      let h = s * 0.47 + L.id * 1.72,
        u = 48 + 10 * (L.id % 6),
        P = e.map({ x: c.x + Math.cos(h) * u, y: c.y + Math.sin(h * 1.8) * 51 + 48 }),
        D = e.small ? Math.cos(h * 1.8) : -Math.sin(h);
      Y0(n, P.x, P.y, o, Xa[L.job + 1], s + L.id, D > 0 ? 1 : -1, g(a, L) < 14);
    }
    if (a.climate === 'rain' || a.climate === 'mist') {
      if ((U(n, '#38486422', 0, 0, i, r), !t && a.climate === 'rain'))
        for (let L = 0; L < 100; L++) {
          let h = (L * 37 + s * 69) % (i + 10),
            u = (L * 53 + s * 378) % (r + 10);
          b(n, '#cdf0fb91', 1.2, [h, u, h + 2.1, u + 11]);
        }
      if (a.climate === 'mist')
        for (let L = 0; L < 9; L++)
          ra(n, ((L * 134 + s * 15) % (i + 400)) - 200, (L * 199) % r, 190, '#fffcf6a8');
    } else if (a.climate === 'hot') ra(n, i * 0.23, 14, r * 0.72, '#ffc04a77');
    else if (!t && a.climate === 'wind')
      for (let L = 0; L < 29; L++) {
        let h = ((L * 71 + s * 112) % (i + 40)) - 20,
          u = ((L * 85) % r) + 19 * Math.sin(s * 0.8 + L);
        k(n, '#ffe089bd', h, u, 4 * o, 1.8 * o, Math.sin(s + L));
      }
    n.restore();
  }
  var F0 = {
      milk: ['Mlijeko', 'Milk'],
      hay: ['Sijeno', 'Hay'],
      cheese: ['Sir', 'Cheese'],
      wood: ['Drvo', 'Wood'],
      stone: ['Kamen', 'Stone'],
      wool: ['Vuna', 'Wool'],
      rye: dt[0],
      flax: dt[1],
      cabbage: dt[2],
      cream: ['Skorup', 'Clotted cream'],
      aged: ['Zreli sir', 'Aged cheese'],
      cloth: ['Platno', 'Cloth'],
      rug: ['Ćilim', 'Rug'],
      bread: ['Hljeb', 'Bread'],
      coins: ['Novac', 'Coins'],
    },
    _ = (e) => F(F0[e]);
  var v0 = {
      home: 'Home',
      hut: 'Summer hut',
      dairy: 'Dairy',
      pen: 'Fold',
      barn: 'Barn',
      haystack: 'Hay shed',
      sawmill: 'Woodshed',
      quarry: 'Quarry',
      spring: 'Fountain',
      orchard: 'Orchard',
      pine: 'Firs',
      garden: 'Field',
      wall: 'Stone wall',
      fire: 'Campfire',
      pasture: 'Pasture',
      grass: 'Meadow',
      stone: 'Rocks',
      forest: 'Forest',
    },
    ue = (e) => $(e === 'garden' ? 'Njiva' : N(e) ? me[e].title : w[e].title, v0[e]),
    G0 = {
      home: 'Light the fire here in winter. An extra house makes room for a larger family.',
      hut: 'Mountain shelter for the summer move.',
      dairy: 'Turns two milk into one cheese every five seconds.',
      pen: 'Shelters six more sheep.',
      barn: 'Feed the flock here in winter.',
      haystack: 'Two hay every 12 seconds outside winter.',
      sawmill: 'Two wood every 12 seconds.',
      quarry: 'Two stone every 14 seconds.',
      spring: 'Refills pastures twice as fast and waters your fields.',
      orchard: 'Trades autumn fruit for a cheese every 16 seconds.',
      pine: 'Plant three firs.',
      garden: 'Plant rye, flax or cabbage. Water your field for an extra harvest bonus.',
      wall: 'A low dry-stone wall.',
      fire: 'A campfire with benches.',
    },
    ut = (e) =>
      $(
        {
          garden: 'Sij raž, lan ili kupus. Zalivena njiva daje bogatiji rod.',
          home: 'Zimi naloži vatru. Još jedna kuća ostavlja mjesta za veću porodicu.',
          spring: 'Zaliva njive. Pašnjaci se oporavljaju dvostruko brže.',
        }[e] ?? w[e].desc,
        G0[e],
      ),
    Pd = [$('Proljeće', 'Spring'), $('Ljeto', 'Summer'), $('Jesen', 'Autumn'), $('Zima', 'Winter')],
    Mn = [$('Izdig', 'Ascent'), $('Povratak', 'Return'), Pd[3], Pd[0]],
    Ke = (e) => (e.season === 1 ? Ye[e.region].summit : Ye[e.region].name),
    ye = (e) => Pd[e.season] + ' · ' + e.year,
    jn = (e) => F(Sa[e.climate][0]);
  var Lt = (e) =>
    xd(e).map((a, d) => {
      let [t, i] = a.label.split(' · '),
        r = [
          ['Graze the flock', 'Hay shed', 'Bundles of hay'],
          ['Summer hut', 'Dairy', 'Make cheese'],
          ['Trade', 'Barn', 'Winter feed', 'Firewood'],
          ['Feed the flock in the barn', 'Light the fire at home'],
        ][e.season][d];
      return { ...a, label: $(t, r) + (i ? ' · ' + i : '') };
    });
  var Pt = [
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
    In = (e) => e.year * 4 + e.season;
  function fi(e, a, d) {
    return {
      name: Pt[(d * 3 + a * 5) % Pt.length],
      village: a,
      born: e - 19 - ((d + a * 3) % 8),
      job: (d + a) % 4,
      familiarity: 0,
      met: -1,
    };
  }
  function Sn(e) {
    return (
      (e.kin[0].born = 1835),
      (e.kin[1].born = 1833),
      (e.kin[2].born = 1857),
      (e.kin[3].born = 1863),
      {
        visitors: be.map((a, d) => fi(e.year, d, 0)),
        weddings: 0,
        gifts: 0,
        births: 0,
        ties: { 0: 3, 1: 3, 2: 2, 3: 2 },
        lastBirth: 1875,
        seen: [],
      }
    );
  }
  var sa = (e) => Aa(e).find((a) => a.id === e.heir),
    fd = (e) => (e.familiarity === 0 ? {} : e.familiarity === 1 ? { wool: 1 } : { cheese: 1 }),
    ft = (e, a) => a.met === In(e);
  function An(e, a) {
    let d = e.visitors[a];
    return !d || d.familiarity >= 3 || ft(e, d) || !V(e, fd(d))
      ? !1
      : (e.creative || ce(e, fd(d), -1),
        d.familiarity++,
        (d.met = In(e)),
        d.familiarity === 2 && e.friendship[a]++,
        !0);
  }
  var Dt = { cheese: 2, coins: 6 };
  function Di(e, a) {
    let d = sa(e),
      t = e.visitors[a];
    return !!(
      d &&
      t &&
      t.familiarity === 3 &&
      d.partner === -1 &&
      g(e, d) >= 18 &&
      e.year - t.born >= 18 &&
      e.trip?.member !== d.id &&
      V(e, Dt)
    );
  }
  function Rn(e, a) {
    if (!Di(e, a)) return !1;
    let d = sa(e),
      t = e.visitors[a];
    e.creative || ce(e, Dt, -1);
    let i = {
      id: e.serial++,
      name: t.name,
      born: t.born,
      parent: -1,
      partner: d.id,
      job: t.job,
      years: 0,
    };
    return (
      (d.partner = i.id),
      e.kin.push(i),
      (e.ties[i.id] = 2),
      (e.friendship[a] += 2),
      e.friendship[a] >= 3 && !e.unlocked.includes(a + 1) && e.unlocked.push(a + 1),
      e.weddings++,
      (e.reputation += 12),
      (e.visitors[a] = fi(e.year, a, e.weddings + 1)),
      !0
    );
  }
  var Dd = { wool: 1 };
  function Qn(e, a) {
    let d = e.kin.find((t) => t.id === a);
    return !d ||
      d.id === e.leader ||
      d.id === e.trip?.member ||
      e.seen.includes(a) ||
      (e.ties[a] ?? 0) >= 5 ||
      !V(e, Dd)
      ? !1
      : (e.creative || ce(e, Dd, -1),
        e.gifts++,
        e.seen.push(a),
        (e.ties[a] = (e.ties[a] ?? 0) + 1),
        e.reputation++,
        e.ties[a] === 5 && (d.years += 6),
        !0);
  }
  function ht(e, a, d = 0) {
    let t = e.serial++,
      i = {
        id: t,
        born: e.year - d,
        parent: a,
        name: Pt[(t + 5 * e.house) % Pt.length],
        partner: -1,
        job: t % 4,
        years: 0,
      };
    return (e.kin.push(i), e.births++, (e.ties[t] = 1), (e.lastBirth = e.year), i);
  }
  var Ht = (e) => {
    let a = sa(e);
    return !!(a && g(e, a) >= 18 && e.year - e.founded >= 4 && a.id !== e.trip?.member);
  };
  function Hi(e) {
    let a = sa(e);
    if (!a || !Ht(e) || e.creative) return !1;
    ((e.leader = a.id),
      e.house++,
      (e.founded = e.year),
      (e.reputation += 15),
      e.lineage.push({ name: a.name, year: e.year }));
    let d = Aa(e)[0] ?? ht(e, a.id);
    return ((e.heir = d.id), !0);
  }
  function Xn(e) {
    if (((e.seen = []), e.season !== 0 || e.creative)) return;
    let a = new Set(e.kin.map((t) => t.id));
    for (let t of e.kin) a.has(t.partner) || (t.partner = -1);
    sa(e) || (e.heir = (Aa(e)[0] ?? ht(e, e.leader, Math.max(0, Math.min(17, g(e, fe(e)) - 21)))).id);
    let d = sa(e);
    d.partner !== -1 &&
    g(e, d) >= 19 &&
    e.year - e.lastBirth >= 2 &&
    e.kin.filter((t) => t.parent === d.id).length < 2
      ? ht(e, d.id)
      : e.year - e.founded === 5 && Aa(e).length < 3 && g(e, fe(e)) < 54 && ht(e, e.leader);
    for (let [t, i] of e.visitors.entries())
      e.year - i.born >= 55 && (e.visitors[t] = fi(e.year, t, e.year - 1876));
    g(e, fe(e)) >= 68 && Ht(e) && Hi(e);
  }
  var Ie = [...he, ...Ia.filter((e) => e !== 'coins')],
    N0 = {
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
    bt = [
      ['rye', 'hay', 'flax', 'bread'],
      ['wood', 'stone', 'cabbage', 'cloth'],
      ['wool', 'milk', 'cheese', 'aged'],
    ],
    pt = [
      ['wool', 'aged', 'rug'],
      ['hay', 'cream', 'cheese'],
      ['flax', 'bread', 'rye'],
    ],
    pi = (e, a) => bt[e].includes(a),
    bi = ['bread', 'cabbage', 'rye', 'cheese'];
  function En() {
    return {
      towns: be.map((e, a) => {
        let d = A(1876 + a * 41);
        return {
          stock: Object.fromEntries(Ie.map((i) => [i, Math.floor(5 + d() * 6 + (pi(a, i) ? 8 : 0))])),
          cash: 45 + a * 9,
          people: 17 + a * 5,
          flows: 0,
          tax: 0,
          export: bt[a][0],
          demand: pt[a][0],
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
  var ki = (e) => e.maps[0].filter((a) => a?.kind === 'home' && !a.build).length,
    kt = (e) => Math.max(0, ki(e) - 1),
    Bi = (e) => bi.reduce((a, d) => a + e.stock[d], 0);
  function Zn(e) {
    return e.creative || e.families >= kt(e) || !V(e, { coins: 6, hay: 3 })
      ? !1
      : (ce(e, { coins: 6, hay: 3 }, -1), e.families++, (e.reputation += 3), !0);
  }
  function Hd(e, a, d, t) {
    let i = e.towns[a],
      r =
        (d === 'hay' && e.season === 3) ||
        (d === 'wood' && e.season > 1) ||
        (d === 'cheese' && e.season === 2)
          ? 1.24
          : 1,
      n = d === i.demand ? 1.34 : d === i.export ? 0.74 : 1,
      o = Math.min(0.16, e.friendship[a] * 0.018 + i.road * 0.04),
      s = S((13 - i.stock[d]) / 18 + 0.92, 0.65, 1.65),
      l = Math.max(1, N0[d] * r * n * s);
    return t ? Math.max(2, Math.ceil(l * (1.16 - o))) : Math.max(1, Math.floor(l * (0.73 + o)));
  }
  function Bt(e, a, d, t) {
    let i = e.towns[a];
    if (!i || !Ie.includes(d)) return !1;
    let r = Hd(e, a, d, t);
    return t ? i.stock[d] > 0 && e.stock.coins >= r : e.stock[d] > 0 && i.cash >= r;
  }
  function gn(e, a, d, t) {
    if (!Bt(e, a, d, t)) return !1;
    let i = e.towns[a],
      r = Hd(e, a, d, t),
      n = t ? 1 : -1;
    return (
      (i.stock[d] -= n),
      (i.cash += n * r),
      i.flows++,
      (e.stock[d] += n),
      (e.stock.coins -= n * r),
      e.barter++,
      e.trades++,
      !t && i.demand === d && i.tax < 3 && (i.tax++, e.reputation++),
      !t && i.flows % 8 === 0 && e.friendship[a]++,
      e.friendship[a] >= 3 && !e.unlocked.includes(a + 1) && e.unlocked.push(a + 1),
      !0
    );
  }
  function Vn(e, a) {
    let d = e.towns[a];
    if (!d) return !1;
    let t = Ti(e, a);
    return d.road >= 2 || !V(e, t) || e.friendship[a] < 2 + d.road
      ? !1
      : (e.creative || ce(e, t, -1), d.road++, (e.reputation += 6), !0);
  }
  var Ti = (e, a) => ({ wood: 5, stone: 6, coins: 8 + (e.towns[a]?.road ?? 0) * 6 });
  function Cn(e, a) {
    if (!cn(e, a)) return !1;
    e.friendship[a] >= 3 && !e.unlocked.includes(a + 1) && e.unlocked.push(a + 1);
    let d = e.towns[a];
    return (d.people++, (d.cash += 8), d.flows++, !0);
  }
  function Yn(e, a) {
    for (e.period += a; e.period >= 14;) {
      e.period -= 14;
      for (let [d, t] of e.towns.entries()) {
        for (let i of Ie) {
          let r = i === t.demand ? 1 : 0,
            n = pi(d, i) ? 2 + t.road : t.stock[i] < 3 ? 1 : 0;
          t.stock[i] = S(t.stock[i] + n - r, 0, 32 + t.road * 8);
        }
        t.cash = Math.min(82 + t.people * 2, t.cash + 5 + t.road * 2);
      }
      !e.creative &&
        e.families > e.hunger &&
        ((e.stock.wood += e.families - e.hunger),
        e.season !== 3 && (e.stock.hay += Math.ceil((e.families - e.hunger) / 2)),
        (e.milled += e.families - e.hunger));
    }
  }
  function Kn(e) {
    let a = (e.year - 1876) * 4 + e.season;
    for (let [d, t] of e.towns.entries()) {
      ((t.export = bt[d][(a + d) % bt[d].length]),
        (t.demand = pt[d][(a + d) % pt[d].length]),
        (t.tax = 0),
        (t.cash += 6 + t.road * 4));
      for (let i of Ie)
        t.stock[i] = S(t.stock[i] + (pi(d, i) ? 5 : 1) - (pt[d].includes(i) ? 3 : 2), 0, 44);
    }
    ((e.paid = 0), (e.hunger = 0));
    for (let d = 0; d < e.families; d++) {
      let t = bi.find((i) => e.stock[i] > 0);
      if (!t) {
        e.hunger++;
        continue;
      }
      (e.stock[t]--, (e.paid += 3), (e.stock.coins += 3), e.reputation++);
    }
    (e.accounts.push(e.stock.coins), e.accounts.length > 12 && e.accounts.shift());
  }
  function Fn(e) {
    let a = bi.find((d) => e.stock[d] > 0);
    return !e.hunger || !a
      ? !1
      : (e.stock[a]--, e.hunger--, (e.paid += 3), (e.stock.coins += 3), e.reputation++, !0);
  }
  var Tt = 96,
    W0 = [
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
    z0 = (e) => e.layout[+(e.season === 1)];
  var Gn = (e) =>
      Number.isFinite(e.x) && Number.isFinite(e.y) && e.x >= 37 && e.x <= 944 && e.y >= 61 && e.y <= 599,
    vn = (e) =>
      e === 'wall'
        ? [34, 21]
        : e === 'fire' || e === 'garden'
          ? [39, 27]
          : e === 'pine'
            ? [35, 30]
            : e === 'pasture'
              ? [62, 48]
              : N(e)
                ? [54, 38]
                : [45, 38];
  function Ut(e, a, d, t = -1) {
    if (!Gn(d)) return !1;
    let [i, r] = vn(a);
    return R(e).every((n, o) => {
      if (!n || o === t) return !0;
      let s = $e(e, o),
        [l, m] = vn(n.kind);
      return ((s.x - d.x) / (l + i)) ** 2 + ((s.y - d.y) / (m + r)) ** 2 >= 1;
    });
  }
  function Ui(e, a, d = { x: 510, y: 365 }, t = -1) {
    for (let i = 0; i < 1750; i++) {
      let r = 17 * Math.sqrt(i),
        n = i * 2.399963,
        o = { x: Math.round(d.x + Math.cos(n) * r), y: Math.round(d.y + 0.82 * Math.sin(n) * r) };
      if (Ut(e, a, o, t)) return o;
    }
    return null;
  }
  function Nn(e, a, d, t = -1) {
    if (!na.includes(a) || !Ut(e, a, d, t) || e.finished) return !1;
    let i = R(e),
      r = t === -1 ? i.indexOf(null) : t;
    if (r < 0) return !1;
    if (t >= 0) {
      if (i[t]?.kind !== a || i[t]?.build) return !1;
      e.last = r;
    } else if ((a === 'home' && e.season === 1) || (a === 'hut' && e.season !== 1) || !Gr(e, a, r))
      return !1;
    return ((z0(e)[r] = { x: d.x, y: d.y }), !0);
  }
  var Ji = (e, a) => wd(e, a) && !(R(e)[a]?.kind === 'home' && ki(e) <= e.families + 1),
    Wn = (e, a) => Ji(e, a) && hn(e, a);
  function zn(e = 0, a = !1) {
    if (![0, 1, 2].includes(e)) throw Error('Unavailable land');
    let d = _r(e, a),
      t = () => Array.from({ length: Tt }, (r, n) => sd(n % 24)),
      i = {
        ...d,
        ...Sn(d),
        ...En(),
        pc: 1,
        layout: [t(), t()],
        threat: null,
        losses: 0,
        protected: 0,
        tour: 0,
        achieved: !1,
        finished: !1,
        seasonRecord: [],
        tasks: 0,
      };
    for (let [r, n] of i.maps.entries()) {
      ((n.length = Tt), n.fill(null, 24));
      let o = A(4600 + e * 241 + r * 7);
      for (let [m, c] of i.layout[r].slice(0, 24).entries())
        n[m] &&
          ((c.x += Math.round((o() - 0.5) * 26)),
          (c.y += Math.round((o() - 0.5) * 25)),
          (c.x = S(c.x, 65, 912)));
      let s = r ? ['grass', 'pasture', 'stone'] : ['stone', 'grass', 'pasture'],
        l = i.season;
      i.season = r;
      for (let [m, c] of s.entries()) {
        let L = Ui(i, c, { x: 190 + 300 * m, y: 220 + ((m + r) % 2) * 183 });
        L && ((i.layout[r][24 + m] = L), (n[24 + m] = oa(c)));
      }
      i.season = l;
    }
    return (
      a && (i.unlocked = [0, 1, 2, 3, 4, 5]),
      a || ((i.stock.wood += 4), (i.stock.stone += 3), (i.stock.coins += 4)),
      (i.accounts = [i.stock.coins]),
      i
    );
  }
  function qn(e) {
    try {
      return (
        Dn(e, Tt) &&
        e.pc === 1 &&
        Number.isInteger(e.year) &&
        e.year >= 1876 &&
        e.year <= 9e4 &&
        Number.isInteger(e.season) &&
        e.season >= 0 &&
        e.season <= 3 &&
        !0 &&
        e.layout.length === 2 &&
        e.layout.every((a) => a.length === Tt && a.every(Gn)) &&
        e.maps.every((a) =>
          a.every((d) => !d || [...na, 'stone', 'grass', 'forest', 'pasture'].includes(d.kind)),
        ) &&
        e.kin.length <= 140 &&
        e.sheep.length <= 28 &&
        e.towns.length === 3 &&
        e.visitors.length === 3 &&
        Ie.every((a) => Number.isFinite(e.stock[a])) &&
        e.towns.every((a) => Ie.every((d) => Number.isFinite(a.stock[d]) && a.stock[d] >= 0)) &&
        Array.isArray(e.seen) &&
        Array.isArray(e.seasonRecord) &&
        Number.isFinite(e.period) &&
        e.period >= 0 &&
        e.period < 15
      );
    } catch {
      return !1;
    }
  }
  var q0 = (e) => 4 * (e.year - 1876) + e.season,
    Fe = (e) => (e.threat && e.threat.result === null ? W0[e.season] : null);
  function Mi(e, a) {
    let d = Fe(e);
    if (!d || !e.threat) return !1;
    let t = ne(e, d.protection);
    if (a && !t && !V(e, d.payment)) return !1;
    if (t || a)
      (t || ce(e, d.payment, -1),
        (e.threat.result = t ? 'safe' : 'repair'),
        (e.reputation += t ? 5 : 2),
        e.protected++);
    else {
      for (let [i, r] of Object.entries(d.loss)) {
        let n = i;
        e.stock[n] = Math.max(0, e.stock[n] - r);
      }
      ((e.threat.result = 'loss'), e.losses++);
    }
    return !0;
  }
  function wn(e, a) {
    e.finished ||
      a < 0 ||
      !Number.isFinite(a) ||
      (fn(e, a),
      e.creative || Yn(e, a),
      e.threat && !e.threat.result && ((e.threat.left -= a), e.threat.left <= 0 && Mi(e, !1)));
  }
  var ji = (e, a) => qr(e, le(e, a === 'heat' ? 'home' : 'barn'));
  var pd = (e) => !e.finished && Od(e) && !Fe(e);
  function yn(e, a) {
    if (!pd(e)) return !1;
    let d = e.season,
      t = e.reputation;
    if (!Pn(e, a)) return !1;
    if (
      (e.creative ||
        (e.seasonRecord.push(t),
        e.seasonRecord.length > 16 && e.seasonRecord.shift(),
        Kn(e),
        Xn(e),
        e.tour++,
        (e.tasks += d === 0 || d === 1 ? 3 : d === 2 ? 4 : 2)),
      !e.creative)
    ) {
      let i = q0(e);
      ((e.threat =
        i >= 2 && (i === 2 || i % 3 !== 0)
          ? { stamp: i, left: 46 + ((i * 79) % 19), result: null }
          : null),
        Ii(e).every((r) => r.done) && (e.achieved = !0));
    }
    return !0;
  }
  function Ii(e) {
    let a = (d, t, i) => ({ words: d, n: t, total: i, done: t >= i });
    return [
      a(['Prezimi', 'Winters survived'], e.year - 1876, [4, 5, 5][e.region]),
      a(['Domaćinstva', 'Households'], e.families + 1, 3),
      [
        a(['Susjedske narudžbe', 'Neighbour orders'], e.deliveries, 8),
        a(['Stado', 'Flock'], e.sheep.length, 14),
        a(['Žetva', 'Harvest'], e.picked, 60),
      ][e.region],
      a(['Svadbe', 'Weddings'], e.weddings, 1),
      a(['Zaštićeno selo', 'Disasters averted'], e.protected, 3),
      a(['Koljeno', 'Generation'], e.house, 2),
    ];
  }
  function xn(e) {
    return e.creative
      ? []
      : [
          e.activities > 0 && 'FLOCK',
          e.tour >= 1 && 'ASCENT',
          e.earned > 0 && 'DAIRY',
          e.year > 1876 && 'HEARTH',
          e.built >= 6 && 'PLANNER',
          e.deliveries >= 3 && 'TRADER',
          e.friendship.some((a) => a >= 3) && 'FRIEND',
          e.weddings > 0 && 'WEDDING',
          e.protected >= 1 && 'SHELTER',
          e.house >= 2 && 'LEGACY',
        ].filter(Boolean);
  }
  var On = (e) => w[e].cost;
  var Jt = class {
    main;
    stage;
    canvas;
    hints;
    f;
    hooks;
    s;
    factor = 1;
    x = 0;
    y = 0;
    hover = -1;
    mouse = null;
    raft = null;
    last = '';
    stamp = 0;
    clean = !1;
    select = -1;
    placing = null;
    constructor(a, d, t) {
      ((this.main = a),
        (this.s = d),
        (this.hooks = t),
        (a.innerHTML = `<div class="k-plane"><canvas id="k-world"></canvas><div class="k-fields"></div><div class="k-bursts"></div></div>
    <div class="k-zoom">${J('out', '−', 'small') + J('fit', '100%', 'small', $('Cijelo imanje', 'Entire farm') + ' · 0') + J('in', '+', 'small') + J('hide', E('fullscreen'), 'small', $('Sakrij trake', 'Hide interface') + ' · H')}</div><div class="k-cue" hidden></div>`),
        (this.stage = K('.k-plane', a)),
        (this.canvas = K('#k-world', a)),
        (this.hints = K('.k-fields', a)),
        this.bind(),
        this.resize());
    }
    resize() {
      let a = this.main.clientWidth,
        d = this.main.clientHeight;
      !a ||
        !d ||
        ((this.f = new mt(this.canvas, a, d, this.s, {
          top: 0,
          left: 0,
          bottom: Math.min(52, d * 0.074),
          right: 0,
        })),
        this.shift(),
        (this.hints.innerHTML = R(this.s)
          .map((t, i) => {
            if (!t) return '';
            let r = t.kind,
              n = this.f.sites[i],
              o = N(r),
              s = Math.max(this.f.scale * 118, 38),
              l = ue(r) + (o ? ' · ' + _(me[r].good) + ' +' + me[r].n : '');
            return `<button type="button" class="k-plot ${o ? 'wild' : ''}" data-plot="${i}" aria-label="${ue(r)}"${ze(l)} style="left:${n.x}px;top:${n.y}px;width:${s}px;height:${s * 0.88}px">
        <span>${o ? de(me[r].good) : E('check')}<small></small></span>
        </button>`;
          })
          .join('')),
        (this.last = ''),
        this.paint(!0));
    }
    from(a) {
      let d = this.f,
        t = this.stage.getBoundingClientRect(),
        i = (a.clientX - t.left) / this.factor,
        r = (a.clientY - t.top) / this.factor;
      return {
        x: Math.round((((i - d.left) / d.span - 0.042) * 1e3) / 0.856),
        y: Math.round((((r - d.top) / (d.floor - d.top) - 0.009) * 640) / 0.98),
      };
    }
    bind() {
      let a = this.main,
        d = this.stage,
        t;
      ((a.onwheel = (i) => {
        if (i.target.closest('.k-zoom')) return;
        i.preventDefault();
        let r = a.getBoundingClientRect();
        this.zoom(i.deltaY < 0 ? 1.16 : 1 / 1.16, i.clientX - r.left, i.clientY - r.top);
      }),
        (a.oncontextmenu = (i) => {
          (i.preventDefault(), (t = void 0), this.hooks.cancel());
        }),
        (d.onpointerdown = (i) => {
          if (i.button === 2 || t) return;
          let r = i.target.closest('[data-plot]')?.dataset.plot;
          ((t = {
            id: i.pointerId,
            index: i.button === 1 ? -2 : r === void 0 ? -1 : +r,
            x: i.clientX,
            y: i.clientY,
            startX: this.x,
            startY: this.y,
            moving: !1,
          }),
            i.preventDefault(),
            d.setPointerCapture(i.pointerId));
        }),
        (d.onpointermove = (i) => {
          let r = i.target.closest('[data-plot]');
          if (
            ((this.hover = r ? Number(r.dataset.plot) : -1),
            (this.mouse = this.from(i)),
            !t || t.id !== i.pointerId)
          )
            return;
          let n = i.clientX - t.x,
            o = i.clientY - t.y;
          if (Math.hypot(n, o) > 6 && !t.moving) {
            t.moving = !0;
            let s = R(this.s)[t.index];
            !this.clean &&
              s &&
              !N(s.kind) &&
              !s.build &&
              !this.placing &&
              this.order({ k: s.kind, from: t.index });
          }
          t.moving &&
            (!this.placing || t.index === -2) &&
            ((this.x = t.startX + n), (this.y = t.startY + o), this.shift(), d.classList.add('moving'));
        }),
        (d.onpointerup = (i) => {
          if (!t || t.id !== i.pointerId) return;
          let { index: r, moving: n } = t;
          if (((t = void 0), d.classList.remove('moving'), r === -2)) return;
          let o = this.from(i);
          this.clean ||
            (this.placing
              ? this.hooks.drop(this.placing.k, o, this.placing.from)
              : !n && r >= 0
                ? this.hooks.pick(r)
                : n || this.hooks.empty(o));
        }),
        (d.onpointercancel = () => {
          ((t = void 0), d.classList.remove('moving'));
        }),
        (d.onpointerleave = () => {
          ((this.hover = -1), (this.mouse = null));
        }),
        (d.onclick = (i) => {
          let r = i.target.closest('[data-plot]');
          i.detail === 0 && r && !this.placing && !this.clean && this.hooks.pick(Number(r.dataset.plot));
        }));
    }
    shift() {
      ((this.x = S(this.x, this.main.clientWidth * (1 - this.factor), 0)),
        (this.y = S(this.y, this.main.clientHeight * (1 - this.factor), 0)),
        (this.stage.style.transform = `translate(${this.x}px,${this.y}px) scale(${this.factor})`),
        (K('[data-pc=fit]', this.main).textContent = Math.round(this.factor * 100) + '%'));
    }
    zoom(a, d = this.main.clientWidth / 2, t = this.main.clientHeight / 2) {
      let i = this.factor;
      ((this.factor = S(i * a, 1, 2.65)),
        (this.x = d - ((d - this.x) * this.factor) / i),
        (this.y = t - ((t - this.y) * this.factor) / i),
        this.shift());
    }
    pan(a, d) {
      ((this.x += a), (this.y += d), this.shift());
    }
    locate(a) {
      let d = this.f.sites[a];
      d &&
        ((this.x = this.main.clientWidth / 2 - d.x * this.factor),
        (this.y = this.main.clientHeight / 2 - d.y * this.factor),
        this.shift(),
        (this.select = a));
    }
    hide(a) {
      ((this.clean = a), (this.hover = -1), this.resize());
    }
    nearest(a, d = -1) {
      let t = this.f,
        i = S(
          (((this.main.clientWidth / 2 - this.x) / this.factor / t.span - 0.042) * 1e3) / 0.856,
          62,
          935,
        ),
        r = S(
          ((((this.main.clientHeight / 2 - this.y) / this.factor - t.top) / (t.floor - t.top) - 0.009) *
            640) /
            0.98,
          88,
          585,
        );
      return Ui(this.s, a, { x: i, y: r }, d);
    }
    order(a) {
      let d = K('.k-cue', this.main);
      if (
        ((this.placing = a),
        (this.raft = null),
        this.main.classList.toggle('placing', !!a),
        (d.hidden = !a),
        !a)
      )
        return;
      d.innerHTML = `<b>${ue(a.k)}</b>  ·  ${$('Klikni na čistinu', 'Click a clearing')}    <kbd>Esc</kbd>`;
      let t = (this.raft = document.createElement('canvas'));
      ((t.width = 190), (t.height = 186));
      let i = t.getContext('2d');
      (i.translate(95, 140),
        (i.lineCap = 'round'),
        (i.lineJoin = 'round'),
        hd(i, this.f.p, oa(a.k), this.s.season === 3));
      let r = this.nearest(a.k, a.from);
      r && (this.mouse = r);
    }
    ghost() {
      if (!this.placing || !this.mouse || !this.raft) return;
      let { k: a, from: d } = this.placing,
        t = Ut(this.s, a, this.mouse, d),
        { x: i, y: r } = this.f.map(this.mouse),
        n = this.f.scale,
        o = this.f.c;
      (o.save(),
        o.translate(i, r),
        o.scale(n, n),
        (o.fillStyle = t ? '#12c28377' : '#d6382877'),
        o.beginPath(),
        o.ellipse(0, 0, 76, 41, 0, 0, Math.PI * 2),
        o.fill(),
        o.setLineDash([9, 4]),
        (o.strokeStyle = t ? '#edffac' : '#ffe0b4'),
        (o.lineWidth = 3.6),
        o.stroke(),
        (o.globalAlpha = t ? 0.84 : 0.57),
        o.drawImage(this.raft, -95, -140),
        o.restore());
    }
    float(a) {
      if (a.i < 0 || this.clean) return;
      let d = this.f.sites[a.i];
      if (!d) return;
      let t = document.createElement('span');
      ((t.innerHTML =
        (a.value ? '+' + a.value : '') +
        (['sheep', 'done', 'fire'].includes(a.good) ? E('check') : de(a.good))),
        (t.style.left = d.x + 'px'),
        (t.style.top = d.y + 'px'),
        K('.k-bursts', this.main).append(t),
        window.setTimeout(() => t.remove(), 1290));
    }
    animateTown() {
      if (!this.s.families) return;
      let a = this.f,
        { c: d, scale: t } = a,
        i = this.s.time,
        r = R(this.s),
        n = r.flatMap((l, m) =>
          l?.kind === (this.s.season === 1 ? 'hut' : 'home') && !l.build ? [m] : [],
        ),
        o = r.flatMap((l, m) =>
          l && ['sawmill', 'quarry', 'garden', 'dairy', 'haystack', 'forest'].includes(l.kind)
            ? [m]
            : [],
        ),
        s = ['#b72d16', '#38608a', '#245946', '#cb7429'];
      if (!(!n.length || !o.length))
        for (let l = 0; l < Math.min(this.s.families * 2, 18); l++) {
          let m = $e(this.s, n[(1 + Math.floor(l / 2)) % n.length]),
            c = $e(this.s, o[(l + this.s.year) % o.length]),
            L = Math.hypot(m.x - c.x, m.y - c.y),
            h = ee((i * 53) / (L + 100) + l * 0.27, 2),
            u = S((1 - Math.abs(1 - h)) * 1.32 - 0.14),
            P = a.map({
              x: m.x + (c.x - m.x) * u + Math.sin(l) * 25,
              y: m.y + (c.y - m.y) * u + 21 + 23 * Math.sin(u * Math.PI + l),
            }),
            D = Math.sin(i * 10 + l) * +(u > 0 && u < 1);
          (d.save(),
            d.translate(P.x, P.y),
            d.scale(t * (m.x < c.x == h < 1 ? 1 : -1), t),
            k(d, '#29221954', 0, 1, 13, 3.6));
          for (let H of [-1, 1]) b(d, f, 4, [H * 2, -15, H * (2 + 4 * D), -8, H * (3 + 8 * D), -1]);
          (I(d, 'M-6 -28L5 -28L9 -12L-9 -12Z', s[l % 4], f, 2),
            U(d, '#ffca75', -7, -19, 14, 3),
            k(d, f, 0, -34, 8, 8),
            k(d, '#efbe77', 2, -33, 6.4, 6.1),
            b(d, f, 4, [-5, -26, 6 * D, -18]),
            I(d, 'M-8-34L-6-41L6-42L8-37Z', '#c9341b', f, 2),
            h > 1 && U(d, '#a87339', -14, -27, 8, 11),
            d.restore());
        }
    }
    paint(a = !1) {
      let d = this.s;
      if (
        (Jn(this.f, d, this.clean ? -1 : this.hover === -1 ? this.select : this.hover, Id()),
        this.animateTown(),
        this.ghost(),
        !(!a && d.time - this.stamp < 0.175 && this.last === d.climate))
      ) {
        ((this.stamp = d.time), (this.last = d.climate));
        for (let t of this.hints.querySelectorAll('.k-plot')) {
          let i = Number(t.dataset.plot),
            r = R(d)[i];
          if (!r) continue;
          let n = we(d, i),
            o = t.firstElementChild,
            s = n?.age >= 1,
            l = r.wait > 0 && N(r.kind) && r.kind !== 'pasture' && r.wait,
            m = d.season === 3 && ['pasture', 'grass'].includes(r.kind);
          ((o.hidden = (!N(r.kind) && !s) || m),
            t.classList.toggle('waiting', !!l),
            t.classList.toggle('ripe', s),
            (o.querySelector('small').textContent = l ? br(Math.ceil(l)) : ''));
        }
      }
    }
  };
  var w0 = {
      tools:
        'M5 3L12 6 10 10 19 19 16 22 7 13 3 15 1 9ZM13 4L19 3 22 6 21 12 18 12 17 8 13 7ZM5 17L2 20 4 22 8 18',
      fair: 'M2 10L5 3H19L22 10Q19 15 15 11Q12 15 9 11Q5 15 2 10ZM4 13V21H20V13M9 5L8 10M15 5L16 10M10 21V16H14V21',
      flock:
        'M4 14Q0 12 4 9Q2 5 7 6Q11 2 14 6Q17 5 18 9Q22 8 22 12L20 15 17 14Q15 18 9 16Q6 18 4 14M6 16V20M14 16V20M19 12H19.2',
      spindle: 'M4 4H20M4 20H20M6 4Q11 12 6 20M18 4Q13 12 18 20M9 9H15M9 12H15M9 15H15M12 2V4M12 20V22',
      pantry: 'M3 7L12 2 21 7V20L12 23 3 20ZM3 7L12 11 21 7M12 11V22M7 5L16 9M16 14L18 13',
      people:
        'M8 12A4 4 0 1 0 7.99 12ZM1.8 21V19Q2 14 8 14Q14 14 14 19V21ZM15 4Q21 4 20 9Q19 12 16 12M17 14Q22 15 22 20H17',
      mail: 'M2 6H22V19H2ZM3 7L12 14 21 7M3 18L8 13M21 18L16 13',
      snow: 'M12 1V23M3 6L21 18M3 18L21 6M8 4L12 7 16 4M8 20L12 17 16 20M4 11V7L8 5M20 13V17L16 19',
      cloud: 'M4 15Q-1 11 5 8Q7 2 14 5Q17 6 17 9Q24 8 22 14L20 15ZM7 18L6 21M13 18L12 21M19 18L18 21',
      warning: 'M12 2L1 21H23ZM12 8V14M12 17.2V17.4',
      arrow: 'M3 12H21M15 6L21 12 15 18',
      wind: 'M2 9H14Q19 9 18 5Q17 2 14 5M1 13H19Q24 13 22 8M4 17H13Q17 17 16 20Q14 23 12 20',
      sun: 'M12 17A5 5 0 1 0 11.99 17ZM12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
    },
    q = (e) =>
      `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${w0[e]}"/></svg>`;
  var Mt = (e) => `<canvas width="186" height="167" data-sketch="${e}"></canvas>`;
  function _n(e) {
    for (let a of e.querySelectorAll('canvas[data-sketch]')) {
      let d = a.getContext('2d');
      (d.save(),
        d.translate(93, 132),
        (d.lineJoin = 'round'),
        (d.lineCap = 'round'),
        hd(d, Da[0], oa(a.dataset.sketch), !1),
        d.restore());
    }
  }
  var C = (e, a) =>
      `<span class="k-bill">${Object.entries(e)
        .map(
          ([d, t]) =>
            `<span class="${a && !a.creative && a.stock[d] < t ? 'lacks' : ''}" aria-label="${_(d)} ${t}">${de(d)}${t}</span>`,
        )
        .join('')}</span>`,
    Z = (e, a, d = !1, t = !1, i = '') => J(e, a, 'small' + (t ? ' chosen' : ''), i, d),
    bd = (e) => `<div class="k-caption"><h3>${e}</h3>${pa('tasks', 'close', 'Esc')}</div>`,
    oe = (e, a) => `<div><b>${a}</b><small>${e}</small></div>`,
    y0 = [
      [
        'Napasi stado pa prikupi sijeno. Sjenik će čuvati zalihe za zimu.',
        'Graze the flock, then cut hay in a meadow. A hay shed will keep the winter stores dry.',
      ],
      [
        'Na planini je mlijeko obilno. Podigni kolibu i mljekar, pa povedi stado na ispašu.',
        'Raise a hut and a dairy in the highlands. Graze the flock so the dairy can turn milk into cheese.',
      ],
      [
        'Porodica se vratila u selo. Razmijeni sir i podigni staju prije prvog mraza.',
        'Back in the village, trade your cheese and build a barn before the first frost.',
      ],
      [
        'Dani su kratki. Nahrani stado i ugrij dom.',
        'Days are short. Feed the flock in its barn and warm the house.',
      ],
    ],
    hc = [$('Prva ispaša', 'First grazing'), $('Izdig', 'Ascent'), $('Jesenji pazar', 'Autumn market')],
    eo = () => [
      ['tasks', E('home'), $('Imanje', 'Estate')],
      ['build', q('tools'), $('Gradnja', 'Build')],
      ['craft', q('spindle'), $('Zanati', 'Craft')],
      ['market', q('fair'), $('Pazar', 'Market')],
      ['flock', q('flock'), $('Stado', 'Flock')],
      ['family', q('people'), $('Porodica', 'Family')],
      ['journal', E('book'), $('Ljetopis', 'Journal')],
    ],
    ao = () => eo().map((e) => e[0]);
  function to(e) {
    return `<header class="k-top">
    ${pa('pause', 'book', $('Meni', 'Menu') + ' · Esc')}
    <div class="k-town"><b>${Ke(e)}</b><small id="k-date">${ye(e)}</small></div>
    <div class="k-stock">
      ${[...he, 'sheep', 'coins'].map((a, d) => `<button data-pc="${a === 'sheep' ? 'flock' : 'pantry'}"${ze(a === 'sheep' ? $('Stado', 'Flock') : _(a))}>${a === 'sheep' ? Ve('sheep') : de(a)}<b data-stock="${a}">0</b>${d === 5 ? `<small>/${Pe(e)}</small>` : ''}</button>`).join('')}
    </div>
    <div class="k-speeds">${Z('clock', E('pause'), !1, !1, 'Space')}${[1, 2, 4].map((a) => Z('pace:' + a, a + '×', !1, a === 1, 'F')).join('')}</div>
  </header>
  <section class="k-view"></section>
  <aside class="k-side" data-hints-left><div class="k-sky"></div><div class="k-contents"></div><div class="k-footer"></div></aside>
  <div class="k-dock">${eo()
    .map(([a, d, t], i) => J(a, d + '<span>' + t + '</span>' + da(String(i + 1)), 'p-text'))
    .join('')}
   ${J('pantry', q('pantry') + da('I'), 'p-text', $('Zalihe', 'Pantry'))}</div>`;
  }
  function io(e) {
    let a =
        e.climate === 'rain' || e.climate === 'mist'
          ? 'cloud'
          : e.climate === 'snow'
            ? 'snow'
            : e.climate === 'wind'
              ? 'wind'
              : 'sun',
      d = Fe(e);
    return `<button class="k-weather" data-pc="weather">${q(a)}<span><strong>${jn(e)}</strong><small>${F(Sa[e.climate][1])}</small></span>${E('next')}</button>
    ${d ? J('weather', q('warning') + F(d.label) + ' <output id="k-storm"></output>', 'k-warning') : ''}`;
  }
  function Si(e) {
    let a = Lt(e),
      d = Ke(e),
      t = e.creative
        ? $('Po volji', 'Creative')
        : $('Koljeno', 'Generation') + ' ' + e.house + ' · ' + fe(e).name;
    return `<div class="k-season">${Ve(_d[e.season])}<div><div class="p-kicker">${t}</div><h2>${d}</h2></div></div>
    ${
      e.creative
        ? `<p class="p-sub">${$('Neograničena gradnja. Biraj godišnje doba i preuredi imanje.', 'Build freely, choose the season and rearrange your farm.')}</p><div class="k-tiles">${Pd.map((i, r) => Z('season:' + r, Ve(_d[r]) + i, !1, r === e.season)).join('')}</div>`
        : `<p class="k-story">${F(y0[e.season])}</p>
      <div class="k-goals">${a.map((i, r) => J('goal:' + r, `<i>${i.done ? E('check') : r + 1}</i><b>${i.label}</b>${i.done ? '' : E('next')}`, 'k-goal' + (i.done ? ' complete' : ''))).join('')}</div>`
    }
    <div class="k-chieftain">${J('family', Ea(e, fe(e)) + `<div>${fe(e).name}<small>${$('Ukućani', 'Family')} ${e.kin.length} · ${$('Kuće', 'Homes')} ${e.families + 1}</small></div>`, 'p-text')}
     ${e.creative ? Z('theme', E('flag')) : J('letter', q('mail') + (e.choice < 0 ? '<em></em>' : ''), 'k-letter', $('Pismo', 'Letter'))}</div>`;
  }
  function ro(e) {
    let a = na.filter((d) => (d !== 'home' || e.season !== 1) && (d !== 'hut' || e.season === 1));
    return `${bd($('Gradnja', 'Build'))}
    <div class="k-buildlist">${a.map((d) => `<div ${ze(ut(d))}>${J('plan:' + d, Mt(d) + '<b>' + ue(d) + '</b>' + (e.creative ? '' : C(w[d].cost, e)), 'k-unit', '', !V(e, w[d].cost))}</div>`).join('')}</div>`;
  }
  function no(e, a, d) {
    return `${bd(d < 0 ? $('Gradnja', 'Build') : $('Premjesti', 'Move'))}
    <div class="k-sample">${Mt(a)}<h2>${ue(a)}</h2>${d < 0 && !e.creative ? C(w[a].cost, e) : ''}</div>
    <p>${ut(a)}</p><p class="p-sub">${$('Postavi na zeleno mjesto ili pritisni Enter da prihvatiš prijedlog. Desni klik odustaje.', 'Place on a green footprint or press Enter to accept the suggested site. Right-click cancels.')}</p>
    ${J('suggest', da('↵') + $('Predloženo mjesto', 'Suggested site'), 'primary')}${Z('cancel', $('Odustani', 'Cancel'))}`;
  }
  function oo(e, a) {
    let d = R(e)[a];
    if (!d) return Si(e);
    let t = d.kind;
    if (N(t))
      return `${bd(ue(t))}<div class="k-sample">${de(me[t].good)}${_(me[t].good)} +${me[t].n}</div>
    <p class="p-sub">${t === 'pasture' ? $('Kad stado stigne, skupiće mlijeko. Nakon toga samo mijenja pašnjake.', 'The flock gives milk when it arrives, then rotates between rested pastures.') : $('Obnavlja se', 'Recovers in') + ' ' + me[t].time + 's'}</p>
    ${J('work:' + a, $('Sakupi', 'Gather'), 'primary', '', d.wait > 0 || (e.season === 3 && ['pasture', 'grass'].includes(t)))}`;
    let i = w[t],
      r = we(e, a),
      n = e.season === 3,
      o =
        t === 'garden' && !n
          ? r
            ? `<b>${_(['rye', 'flax', 'cabbage'][r.seed])} · ${Math.floor(r.age * 100)}%</b>
    ${J('tend:' + a, r.age >= 1 ? $('Žetva', 'Harvest') : r.watered ? $('Zaliveno', 'Watered') : $('Zalij', 'Water'), 'primary', '', r.watered && r.age < 1)}`
            : `<div class="p-kicker">${$('Sjetva', 'Plant')} · ${C({ hay: 1 }, e)}</div>${['rye', 'flax', 'cabbage'].map((s, l) => Z('plant:' + l, de(s) + _(s), !V(e, { hay: 1 }))).join('')}`
          : t === 'barn' && n
            ? Z('feed', $('Nahrani', 'Feed') + C({ hay: ld(e) }, e), e.food)
            : t === 'home' && n
              ? Z('heat', $('Naloži', 'Light fire') + C({ wood: cd(e) }, e), e.heat)
              : t === 'pen'
                ? Z('flock', q('flock') + $('Stado', 'Flock'))
                : t === 'dairy'
                  ? Z('craft', q('spindle') + $('Zanati', 'Craft'))
                  : t === 'home'
                    ? Z('family', q('people') + $('Porodica', 'Family'))
                    : '';
    return `${bd($('Imanje', 'Estate'))}
    <div class="k-sample">${Mt(t)}<h2>${ue(t)} ${i.goods ? 'I'.repeat(d.level) : ''}</h2></div>
    <p>${ut(t)}</p>
    ${
      d.build > 0
        ? `<div class="p-sub">${$('Gradnja', 'Building')} · ${Math.ceil(d.build)}s</div>`
        : `${o}
      ${i.goods && d.level < 3 ? J('improve', E('star') + $('Poboljšaj', 'Upgrade') + (e.creative ? '' : C(i.cost, e)), 'small', '', !V(e, i.cost)) : ''}
      <div class="k-split">${Z('move', $('Premjesti', 'Move') + da('M'))}${Z('remove', $('Ukloni', 'Remove'), !Ji(e, a))}</div>`
    }`;
  }
  function so(e) {
    return `${bd($('Zanati', 'Craft'))}
    <div class="p-kicker">${$('Na radu', 'Work queue')} · ${e.work.length}/3</div>
    <div class="k-queue">${e.work.map((a, d) => Z('undo:' + d, de(Ce[a.recipe].key) + Math.ceil(a.left) + 's ×', !1, !1, $('Otkaži posao', 'Cancel job'))).join('') || '<small>' + $('Odaberi proizvod', 'Choose a product') + '</small>'}</div>
    <div class="k-recipes">${Ce.map((a, d) => J('make:' + d, de(a.key) + `<span><b>${_(a.key)}</b>${C(a.cost, e)}</span><small>${a.station && !ne(e, a.station) ? ue(a.station) : '+' + a.seconds + 's'}</small>`, 'k-recipe', '', !it(e, d))).join('')}</div>`;
  }
  function lo(e) {
    let d = Mn[e.season];
    return `${
      e.creative
        ? J('pantry', q('pantry') + $('Zalihe', 'Pantry'), 'small')
        : `<div class="k-tally">${$('Ugled', 'Reputation')} <b>${E('star')} ${e.reputation}</b><span>${q('people')} ${e.kin.length + e.families * 3}</span></div>
    ${J('next', ae('next', d) + da('↵'), 'primary', '', !pd(e))}`
    }`;
  }
  var co = (e) =>
      `<div class="k-pantry">${[...he, ...Ia].map((a) => `<b>${de(a)}${_(a)} <strong>${e.stock[a]}</strong></b>`).join('')}</div>`,
    $o = (e) => `<div class="p-kicker">${ye(e)}</div><h2>${W(Ke(e))}</h2>`,
    mo = (e) => [...he.map((a) => e.stock[a]), e.sheep.length, e.stock.coins];
  var Vi = {};
  Bo(Vi, {
    family: () => Xi,
    flock: () => Ei,
    heading: () => Ai,
    help: () => gi,
    journal: () => Zi,
    letter: () => es,
    market: () => Qi,
    theme: () => as,
    weather: () => _0,
  });
  var Ai = {
      market: $('Pazar', 'Market'),
      family: $('Porodica', 'Household'),
      flock: $('Stado', 'Flock'),
      journal: $('Ljetopis', 'Chronicle'),
      letter: $('Pismo', 'Letter'),
      weather: $('Vrijeme', 'Weather'),
      theme: $('Barjak', 'House colours'),
      pantry: $('Zalihe', 'Pantry'),
    },
    Ri = (e, a) =>
      `<div class="k-tabs">${e.map((d, t) => Z('tab:' + t, d, !1, t === a)).join('')}</div>`,
    Se = (e) => `<p class="p-sub">${e}</p>`;
  function Qi(e, a) {
    let d = Ri([$('Trampa', 'Barter'), ...be.map((s) => s.place), $('Karavani', 'Caravans')], a);
    if (a === 0)
      return (
        d +
        `<p>${$('Lokalna trampa. Za trgovinu novcem odaberi susjedno mjesto.', 'Trade goods here, or visit a neighbouring market to buy and sell for coins.')}</p>
     <div class="k-pairs">${yd.map(({ cost: s, get: l }, m) => J('trade:' + m, C(s, e) + q('arrow') + (m === 5 ? Ve('sheep') + ' 2' : C(l)), 'k-trade', '', !V(e, s) || (m === 5 && Pe(e) < e.sheep.length + 2))).join('')}</div>
     <div class="k-statline">${oe(_('cheese'), String(e.stock.cheese))}${oe(_('milk'), String(e.stock.milk))}${oe(_('coins'), String(e.stock.coins))}${oe($('Razmjene', 'Trades'), String(e.trades))}</div>`
      );
    if (a === 4)
      return (
        d +
        `${Se($('Putnik ne pomaže na imanju dok je na putu.', 'A traveller is away from farm work for the duration of a journey.'))}
   ${Ra.map((s, l) => `<div class="k-bookrow"><span><b>${be[l].place}</b><small>${e.trip?.i === l ? Math.ceil(e.trip.left) : s.duration}s</small></span>${C(s.load, e)}${q('arrow')}${C(s.gifts)}${Z('depart:' + l, e.trip?.i === l ? $('Na putu', 'Travelling') : $('Pošalji', 'Send'), !!e.trip || !ct(e) || !V(e, s.load))}</div>`).join('')}`
      );
    let t = a - 1,
      i = be[t],
      r = e.towns[t],
      n = rt(e, t),
      o = Ti(e, t);
    return (
      d +
      `<div class="k-merchant">
    <div><h3>${i.name}  ·  ${i.place}</h3><span class="p-sub">${F(i.greeting)}</span></div>
    <b>${E('heart')} ${e.friendship[t]}  ${q('people')} ${r.people}</b>
    </div>
    <div class="k-bookrow">${C(n.wanted, e)}${q('arrow')}${C(n.gift)}${Z('deliver:' + t, e.favours[t] ? $('Dostavljeno', 'Delivered') : $('Izvrši narudžbu', 'Fill order'), e.favours[t] || !V(e, n.wanted))}</div>
    <div class="k-market-key">${$('Traži', 'In demand')} · ${de(r.demand)} ${_(r.demand)} <span>${$('U ponudi', 'Surplus')} · ${de(r.export)} ${_(r.export)}</span></div>
    <div class="k-quotes">
      <div class="k-quote head"><b>${de('coins')} ${e.stock.coins} / ${r.cash}</b><span>${$('Tvoje', 'Yours')}</span><span>${$('Pazar', 'Market')}</span><b>${$('Kupi', 'Buy')}</b><b>${$('Prodaj', 'Sell')}</b></div>
      ${Ie.map(
        (
          s,
          l,
        ) => `<div class="k-quote"><b>${de(s)}${_(s)}</b><span>${e.stock[s]}</span><span>${r.stock[s]}</span>
        ${Z('buy:' + l, C({ coins: Hd(e, t, s, !0) }), !Bt(e, t, s, !0))}${Z('sell:' + l, C({ coins: Hd(e, t, s, !1) }), !Bt(e, t, s, !1))}</div>`,
      ).join('')}
    </div>
    <div class="k-bookrow"><span><b>${$('Trgovački put', 'Trade route')} ${r.road}/2</b><small>${$('Bolje cijene i brža obnova robe. Potrebno prijateljstvo', 'Better prices and restocking. Friendship needed')} ${r.road + 2}</small></span>
      ${r.road < 2 ? Z('route:' + t, $('Proširi', 'Expand') + C(o, e), !V(e, o) || e.friendship[t] < 2 + r.road) : E('check')}</div>`
    );
  }
  function O0(e, a) {
    let d = e.kin.find((i) => i.id === a.partner),
      t =
        a.id === e.leader
          ? $('Starješina', 'Head of house')
          : a.id === e.heir
            ? $('Nasljednik', 'Chosen heir')
            : a.parent === e.leader
              ? $('Potomak', 'Child')
              : a.partner === e.leader
                ? $('Supružnik', 'Spouse')
                : '';
    return `<div class="k-person">${Ea(e, a)}<span><strong>${W(a.name)} · ${g(e, a)}</strong><small>${t} ${d ? '  ♥  ' + W(d.name) : ''}</small>
      <small>${$('Bliskost', 'Bond')} ${e.ties[a.id] ?? 0}/5 · ${a.years} ${$('god. iskustva', 'years of experience')}</small></span>
      ${a.id !== e.leader ? Z('gift:' + a.id, E('heart') + C(Dd, e), e.seen.includes(a.id) || !V(e, Dd) || e.ties[a.id] >= 5 || e.trip?.member === a.id) : E('seal')}
      ${a.parent === e.leader ? Z('heir:' + a.id, $('Nasljednik', 'Heir'), e.heir === a.id, e.heir === a.id) : ''}
      ${g(e, a) >= 10 && g(e, a) < 68 ? `<div class="k-roles">${ja.map((i, r) => Z('job:' + a.id + ':' + r, F(i), !1, a.job === r, F(mi[r]))).join('')}</div>` : ''}</div>`;
  }
  function Xi(e, a) {
    let d = sa(e),
      t = Ri(
        [$('Ukućani', 'Family'), $('Posjete', 'Visits'), $('Selo', 'Village'), $('Nasljeđe', 'Legacy')],
        a,
      );
    return a === 0
      ? t +
          Se(
            $(
              'Svaki zanat daje drugu korist. Promjenom posla iskustvo kreće od početka. Daruj vunu za jače veze i iskustvo na petom srcu.',
              'Specialists boost their trade. Changing jobs resets experience. Give wool to grow a bond and gain experience at five hearts.',
            ),
          ) +
          e.kin.map((i) => O0(e, i)).join('') +
          J('theme', ae('flag', $('Barjak', 'House colours')), 'small')
      : a === 1
        ? t +
          `<h3>${W(d?.name ?? '—')} · ${d ? g(e, d) : ''}</h3>
    ${Se($('Tri posjete kroz tri godišnja doba. Punoljetni nasljednik poslije toga može sklopiti brak.', 'Make three visits in different seasons. An unmarried heir aged 18 or older can then hold a wedding.'))}
    ${e.visitors
      .map(
        (
          i,
          r,
        ) => `<div class="k-bookrow"><span><b>${i.name} · ${e.year - i.born} · ${be[r].place}</b><small>${F(ja[i.job])}   ${'♥'.repeat(i.familiarity)}${'♡'.repeat(3 - i.familiarity)}</small></span>
     ${i.familiarity === 3 ? J('wedding:' + r, $('Svadba', 'Wedding') + C(Dt, e), 'primary', '', !Di(e, r)) : Z('visit:' + r, (ft(e, i) ? $('Posjeta obavljena', 'Visited') : $('Posjeti', 'Visit')) + C(fd(i), e), ft(e, i) || !V(e, fd(i)))}</div>`,
      )
      .join('')}`
        : a === 2
          ? t +
            `<div class="k-statline">${oe($('Doseljene porodice', 'Settled families'), e.families + '/' + kt(e))}${oe($('Obroci', 'Meals'), String(Bi(e)))}${oe($('Prihod', 'Revenue'), String(e.paid))}${oe($('Gladni', 'Hungry'), String(e.hunger))}</div>
    <p>${$('Podigni još jednu kuću u donjem selu za svaku porodicu. Svaka daje drvo i sijeno, a pri smjeni doba plaća tri novčića za obrok od hljeba, kupusa, raži ili sira.', 'Build an extra home in the lower village for each arriving family. They gather wood and hay, then pay three coins each season for a meal of bread, cabbage, rye or cheese.')}</p>
    ${e.hunger ? Z('provision', $('Nahrani porodicu', 'Serve a meal'), !Bi(e)) : ''}
    ${J('settle', $('Pozovi porodicu', 'Invite settlers') + C({ coins: 6, hay: 3 }, e), 'primary', '', e.creative || e.families >= kt(e) || !V(e, { coins: 6, hay: 3 }))}
    ${Se($('Proizvedeno drvo', 'Wood gathered') + ' · ' + e.milled)}`
          : t +
            `<div class="k-lineage">${e.lineage.map((i, r) => `<span>${E('seal')}<strong>${W(i.name)}</strong><small>${i.year} · ${r + 1}</small></span>`).join('')}</div>
    <p>${$('Za predaju imanja nasljednik mora biti punoljetan, a starješina voditi kuću četiri godine. Ako nema potomaka, novi starješina prima dijete u porodicu.', 'After four years the household can pass to an adult heir. If there are no children, the new head welcomes an adopted child.')}</p>
    <div class="k-bookrow">${Ea(e, fe(e))}<span>${W(fe(e).name)} · ${e.founded}</span>${q('arrow')}<b>${W(d?.name ?? '—')}</b>
    ${J('succession', $('Predaj imanje', 'Pass on the farm'), 'primary', '', !Ht(e) || e.creative)}</div>`;
  }
  function Ei(e, a, d) {
    let t = e.breeding[a],
      i = [
        $('Daje više mlijeka.', 'Increases milk yield.'),
        $('Daje više vune.', 'Gives extra wool.'),
        $('Može dobiti dva jagnjeta.', 'Can give birth to twins.'),
      ];
    return `<div class="k-statline">${oe($('Grla', 'Sheep'), e.sheep.length + '/' + Pe(e))}${oe($('Jagnjad', 'Lambs'), String(e.lambs))}${oe(_('wool'), String(e.stock.wool))}
    ${J('shear', $('Ošišaj', 'Shear'), 'primary', '', e.sheared || e.season > 1)}</div>
    <div class="k-ewes">${e.breeding.map((r, n) => Z('ewe:' + n, Ve('sheep') + W(r.name), !1, a === n)).join('')}</div>
    <h3>${W(t.name)} · ${F(at[t.trait])}</h3>${Se(i[t.trait])}
    ${
      e.pair
        ? `<p>${$('Na proljeće čekamo jagnje', 'Lamb expected in spring')} · ${W(e.breeding[e.pair[0]].name)}</p>`
        : `<p>${$('Odaberi ovna za naredno proljeće. Potreban je slobodan prostor u toru.', 'Choose a ram for spring. The fold must have room for a lamb.')}</p>
      <div class="p-strip">${at.map((r, n) => Z('ram:' + n, F(r), !1, n === d, i[n])).join('')}
      ${J('mate', $('Upari', 'Pair') + C({ hay: 2 }, e), 'primary', '', e.season === 3 || Pe(e) <= e.sheep.length || e.year <= t.born || !V(e, { hay: 2 }))}</div>`
    }`;
  }
  function _0(e) {
    let a = Fe(e),
      d = Sa[e.climate];
    return `<h3>${F(d[0])}</h3><p>${F(d[1])}</p>${
      a
        ? `<h3>${F(a.label)} · ${Math.ceil(e.threat.left)}s</h3>
      <p>${F(a.summary)}</p>${Se($('Mogući gubitak', 'At risk') + ' ' + C(a.loss))}
      <div class="p-strip">${J('protect', ne(e, a.protection) ? $('Zaštiti', 'Protect') : $('Popravi', 'Repair') + C(a.payment, e), 'primary', '', !ne(e, a.protection) && !V(e, a.payment))}
      ${Z('bunker', $('Izgradi', 'Build') + ' ' + ue(a.protection), ne(e, a.protection) || !V(e, On(a.protection)))}
      ${Z('endure', $('Prihvati gubitak', 'Accept loss'), ne(e, a.protection))}</div>`
        : Se(
            $(
              'Nepogode mogu stići od prve jeseni.',
              'Seasonal hazards can arrive from the first autumn.',
            ),
          )
    }`;
  }
  function es(e) {
    let a = nt[ot(e)];
    return `<div class="k-note"><small>${Ke(e)}  ·  ${ye(e)}</small><h3>${F(a.name)}</h3><p>${F(a.note)}</p></div>
    ${
      e.choice < 0
        ? `<div class="k-bookrow">${C(a.ask, e)}${q('arrow')}${C(a.reward)}${Z('answer:1', $('Pomozi', 'Help'), !V(e, a.ask))}</div>
      <div class="k-bookrow">${C(a.other)}${Z('answer:0', $('Pozdravi', 'Send regards'))}</div>`
        : Se($('Odgovor poslat.', 'Letter answered.'))
    }`;
  }
  function Zi(e, a) {
    let d = Ri([Ye[e.region].name, $('Ciljevi', 'Milestones'), $('Sijelo', 'Gatherings')], a);
    return a === 0
      ? d +
          `<div class="k-statline">${oe($('Godina', 'Year'), String(e.year))}${oe($('Zaštite', 'Storms averted'), String(e.protected))}${oe($('Putovanja', 'Journeys'), String(e.trips))}${oe($('Pisma', 'Letters'), String(e.letters.length))}</div>
    ${`<h3>${$('Nasljeđe kraja', 'A regional legacy')}</h3>${Ii(e)
      .map(
        (t) =>
          `<div class="k-bookrow"><span>${F(t.words)}</span><progress max="${t.total}" value="${t.n}"></progress><b>${t.n}/${t.total}</b></div>`,
      )
      .join('')}`}
    <p>${$('Novac na početku doba', 'Opening balance by season')}</p><div class="k-history">${e.accounts.map((t) => `<b style="height:${Math.max(7, (t / Math.max(1, ...e.accounts)) * 100)}%"><small>${t}</small></b>`).join('')}</div>`
      : a === 1
        ? d +
          st
            .map(
              (t, i) =>
                `<div class="k-bookrow"><span>${F(t.name)}</span><b>${i < e.goal ? '✓' : t.check(e) + ' / ' + t.total}</b>${i === e.goal ? Z('claim', $('Preuzmi', 'Claim'), t.check(e) < t.total) : ''}</div>`,
            )
            .join('')
        : d +
          Se(
            $(
              'Zimi uz vatru odaberi jedno sijelo.',
              'After lighting the winter fire, host a gathering.',
            ),
          ) +
          lt
            .map(
              (
                t,
                i,
              ) => `<div class="k-bookrow"><span><b>${F(t.title)}</b><small>${F(t.detail)}</small></span>${C(t.fee, e)}${q('arrow')}${C(t.reward)}
    ${Z('gather:' + i, $('Počni', 'Host'), e.season !== 3 || !e.heat || e.feast >= 0 || !V(e, t.fee))}</div>`,
            )
            .join('');
  }
  function as(e) {
    return (
      Se(
        $(
          'Treći put pomozi susjedu za novu boju.',
          'Fill three orders for a neighbour to earn their colours.',
        ),
      ) +
      `<div class="p-strip">${Xa.map((a, d) => Z('colour:' + d, `<b style="color:${a}">${E('flag')}</b>` + (d > 3 ? Ye[d - 3].name : d ? be[d - 1].place : $('Bez barjaka', 'None')), !e.unlocked.includes(d), e.theme === d)).join('')}</div>`
    );
  }
  function gi() {
    return `<h3>${$('Prva ispaša', 'Your first pasture')}</h3>
    <p>${$('Klikni pašnjak da povedeš stado. Za drvo, kamen i sijeno klikni na šumu, krš ili livadu. Na desnoj strani klikni zadatak da ga pokreneš.', 'Click a pasture to lead the flock. Click a forest, rock or meadow for wood, stone or hay. Select a task on the right to get started.')}</p>
    <p>${$('U gradnji izaberi objekat i klikni gdje je otisak zelen. Povuci gotovu zgradu da je premjestiš.', 'Pick a building, then click where its footprint turns green. Drag a finished building to relocate it.')}</p>
    ${[
      [$('Strane', 'Panels'), '1–7 · I'],
      [$('Vrijeme i brzina', 'Pause time and speed'), 'Space · F'],
      [$('Godišnje doba', 'Change season'), 'Enter'],
      [$('Uvećaj i pomjeri', 'Zoom and pan'), '+ − · WASD'],
      [$('Sakrij trake', 'Hide interface'), 'H'],
      [$('Otkaži ili pauziraj', 'Cancel or pause'), 'Esc'],
    ]
      .map(([e, a]) => `<div class="k-bookrow"><span>${e}</span>${da(a)}</div>`)
      .join('')}
    ${Se($('Napredak se čuva na računaru. Vrijeme staje dok čitaš knjige.', 'Progress saves locally. Time stops while a book is open.'))}`;
  }
  var Gi = K('#app');
  xt();
  Gi.innerHTML = `<section id="cover">${Ir(Fd)}</section><div id="k-home"></div><section id="k-game" hidden></section><div class="grain"></div>`;
  var St = K('#cover'),
    At = K('#k-home'),
    Ae = K('#k-game'),
    Rt = dr(St, new Gd(St)),
    _e = new rd(!0, Kr),
    ds = { wood: Ta, stone: ai, hay: Xd, milk: _t, cheese: id, sheep: ia, done: td, fire: ad },
    ho = (e) => 'katun.pc.2.' + e,
    ts = () => He('katun.recent', 0),
    Ni = (e) => {
      let a = He(ho(e), null);
      return qn(a) && a.creative === (e === 3) && a.region === (e === 3 ? 0 : e) ? a : null;
    };
  document.documentElement.lang = Xe ? 'en' : 'cnr-Latn';
  var p,
    X = null,
    Ka = ts(),
    Oe = 'tasks',
    ke = -1,
    xe = 'pantry',
    Za = 0,
    Qt = 0,
    Xt = 0,
    Va = !1,
    Ca = 1,
    la = !1,
    Ya = performance.now(),
    Po = 0,
    fo = 0,
    Wi = 0,
    Ci = '',
    Yi = '',
    Ki = '',
    Fi = '',
    uo = 0;
  function Qe() {
    X && (Be(ho(Ka), p), (fo = p.time));
  }
  function zi() {
    (Qe(),
      (X = null),
      Je(),
      Ae.replaceChildren(),
      (Ae.hidden = !0),
      (St.hidden = At.hidden = !1),
      (Gi.dataset.page = 'home'),
      Rt.resize(innerWidth, innerHeight),
      Rt.paint(Po));
    let e = Ni(Ka);
    ((At.innerHTML = Sr({
      brand: 'Katun 1876',
      logo: vd,
      demo: $('Prvo ljeto', 'First Summer'),
      cta: e && !e.finished ? $('Nastavi', 'Continue') : $('Novo imanje', 'Start farm'),
      subtitle: e && !e.finished ? Ke(e) + ' · ' + ye(e) : void 0,
      menu:
        J('regions', ae('map', $('Imanja', 'Farms')), 'p-text') +
        J('slot:3', ae('leaf', $('Po volji', 'Creative')), 'p-text'),
    })),
      _e.set('menu'));
  }
  function is() {
    se(
      $('Moja imanja', 'My farms'),
      `<div class="k-estates">${[...Ye.map((e) => e.name), $('Po volji', 'Creative')]
        .map((e, a) => {
          let d = Ni(a),
            t = d
              ? ye(d) + ' · ' + d.sheep.length + ' ' + $('ovaca', 'sheep')
              : a === 3
                ? $('Gradi bez troškova.', 'Build without costs.')
                : F(Ye[a].info);
          return `<div class="k-bookrow"><span><h3>${e}</h3><small>${t}</small></span>${d ? Z('ask:' + a, E('restart'), !1, !1, $('Počni iznova', 'Start over')) : ''}${J('slot:' + a, ae('play', d ? $('Nastavi', 'Continue') : $('Počni', 'Start')), Ka === a ? 'primary' : '')}</div>`;
        })
        .join('')}</div>`,
    );
  }
  function rs(e) {
    se(
      $('Počni iznova?', 'Start over?'),
      `<p>${$('Staro imanje će biti zamijenjeno.', 'This will replace the current farm in this valley.')}</p><div class="p-strip">${J('closeDesk', $('Odustani', 'Cancel'))}${J('new:' + e, $('Novo imanje', 'Start over'), 'primary')}</div>`,
      !0,
    );
  }
  function jt(e, a = !1) {
    if (!Number.isInteger(e) || e < 0 || e > 3) return;
    let d = a ? null : Ni(e);
    ((p = d && !d.finished ? d : zn(e === 3 ? 0 : e, e === 3)),
      (Ka = e),
      Be('katun.recent', e),
      (St.hidden = At.hidden = !0),
      (Ae.hidden = !1),
      At.replaceChildren(),
      (Gi.dataset.page = 'farm'),
      Je(),
      (Va = !1),
      (Ca = 1),
      (la = !1),
      (Qt = Xt = 0),
      (Fi = ''),
      (Ya = performance.now()),
      Do(),
      Qe(),
      _e.set('run'));
  }
  function Do() {
    ((Oe = 'tasks'),
      (ke = -1),
      (Ci = Yi = Ki = ''),
      (Wi = -1),
      (Ae.className = ''),
      (Ae.innerHTML = to(p)),
      (X = new Jt(K('.k-view', Ae), p, { pick: yi, empty: () => Re('build'), drop: Ho, cancel: wi })),
      ea(),
      Qe());
  }
  function qi() {
    for (let e of p.events) (X.float(e), _e.sample(ds[e.good], 0.26, { gap: 0.24 }));
    (p.events.some((e) => e.good === 'done') && X.resize(), (p.events.length = 0));
  }
  function De(e, a = td) {
    return e ? (_e.sample(a, 0.23, { gap: 0.18 }), qi(), ea(), Qe(), !0) : !1;
  }
  function ea() {
    if (!X) return;
    let e = K('.k-contents'),
      a = K('.k-sky'),
      d = K('.k-footer'),
      t = mo(p);
    for (let [m, c] of Ae.querySelectorAll('[data-stock]').entries())
      c.textContent !== String(t[m]) && (c.textContent = String(t[m]));
    K('.k-stock small').textContent = '/' + Pe(p);
    let i = X.placing,
      r = i
        ? no(p, i.k, i.from)
        : Oe === 'build'
          ? ro(p)
          : Oe === 'craft'
            ? so(p)
            : Oe === 'inspect'
              ? oo(p, ke)
              : Si(p);
    if (r !== Ci) {
      let m = e.scrollTop;
      ((e.innerHTML = Ci = r), _n(e), (e.scrollTop = m));
    }
    let n = io(p);
    (n !== Yi && (a.innerHTML = Yi = n),
      Fe(p) && (K('#k-storm').textContent = Math.ceil(p.threat.left) + 's'));
    let o = lo(p);
    Ki !== o && (d.innerHTML = Ki = o);
    let s = i ? 'build' : Oe === 'inspect' ? 'tasks' : Oe;
    for (let m of Ae.querySelectorAll('.k-dock button'))
      m.classList.toggle('chosen', m.dataset.pc === s);
    for (let m of Ae.querySelectorAll('.k-speeds button'))
      m.classList.toggle('chosen', m.dataset.pc === (Va ? 'clock' : 'pace:' + Ca));
    let l = String([
      p.activities > 0,
      p.tour,
      p.house,
      p.built,
      p.deliveries,
      p.weddings,
      p.protected,
      p.earned > 0,
      p.friendship,
    ]);
    if (l !== Fi) {
      Fi = l;
      for (let m of xn(p)) Ur(m);
    }
    Wi = p.time;
  }
  function Re(e, a = -1) {
    X && (X.order(null), (X.select = ke = a), (Oe = e), (K('.k-contents').scrollTop = 0), ea());
  }
  function wi() {
    if (X) {
      if (la) {
        xi();
        return;
      }
      X.placing || Oe !== 'tasks' ? Re(X.placing ? 'build' : 'tasks') : Et();
    }
  }
  function It(e, a = -1) {
    !na.includes(e) ||
      (a >= 0 && R(p)[a]?.build) ||
      (a < 0 && !V(p, w[e].cost)) ||
      (Je(), X.order({ k: e, from: a }), ea());
  }
  function Ho(e, a, d) {
    Nn(p, e, a, d)
      ? (X.order(null), X.resize(), Re('tasks'), De(!0, Ot))
      : Le($('Izaberi čistinu dalje od zgrada i puta.', 'Choose a clearing away from occupied ground.'));
  }
  function yi(e) {
    let a = R(p)[e];
    if (a) {
      if (N(a.kind)) {
        ci(p, e)
          ? (a.kind === 'pasture' &&
              (_e.sample(ia, 0.27, { gap: 0.8 }),
              Le($('Stado je na putu.', 'The flock is on its way.'))),
            Re('tasks', e),
            qi(),
            ea(),
            Qe())
          : Re('inspect', e);
        return;
      }
      Re('inspect', e);
    }
  }
  function ns(e) {
    let a = Lt(p)[e];
    if (!a) return;
    let d = a.action;
    if (d.startsWith('make-')) {
      let t = d.slice(5),
        i = R(p).findIndex((r) => r?.kind === t);
      if (i >= 0) {
        (X.locate(i), Re('inspect', i));
        return;
      }
      V(p, w[t].cost)
        ? It(t)
        : (Re('build'),
          Le(
            $(
              'Prikupi drvo i kamen klikom na šumu ili krš.',
              'Click forests and rocks to gather wood and stone.',
            ),
          ));
    } else if (d === 'market') ga('market');
    else if (d === 'heat' || d === 'feed') {
      if (!De(ji(p, d), d === 'heat' ? ad : ia)) {
        let t = le(p, d === 'heat' ? 'home' : 'barn');
        t >= 0 && (X.locate(t), Re('inspect', t));
      }
    } else {
      let t = d === 'herd' || d === 'dairy' ? 'pasture' : d,
        i = R(p).findIndex((r) => r?.kind === t && !r.wait);
      i >= 0 ? (X.locate(i), yi(i)) : Le($('Pričekaj obnovu zaliha.', 'Let this resource recover.'));
    }
  }
  function Lo(e) {
    if (!pd(p)) return;
    let a = p.achieved;
    if (!yn(p, e)) return;
    if ((Qe(), _e.sample(_a, 0.38), p.finished)) {
      se(
        $('Prvo ljeto je završeno', 'First Summer complete'),
        `<div class="k-won">${E('seal')}
      <p>${$('Tri poglavlja su iza tebe. Stado ima dovoljno sijena za zimu. Nastavi porodičnu priču u tri kraja u punoj igri.', 'Three chapters complete. The flock has enough hay for winter. The full game continues the family story across three regions.')}</p>
      <div class="p-strip">${Mr()}${J('home', $('Meni', 'Menu'), 'primary')}${J('new:0', $('Ponovo', 'Replay'))}</div></div>`,
        !0,
        () =>
          queueMicrotask(() => {
            X && p.finished && zi();
          }),
      );
      return;
    }
    ((la = !1), Do());
    let d = document.createElement('div');
    ((d.className = 'k-changing'),
      (d.innerHTML = $o(p)),
      Ae.append(d),
      window.setTimeout(() => d.remove(), 1950),
      !a &&
        p.achieved &&
        se(
          $('Nasljeđe kraja', 'A regional legacy'),
          `<p>${W(Ke(p))} · ${$('Ostvareni su svi ciljevi. Imanje ostaje tvoje kroz naredna pokoljenja.', 'You reached every goal. Your family can keep farming for generations.')}</p>${J('closeDesk', $('Nastavi', 'Continue'), 'primary')}`,
          !0,
        ));
  }
  function ga(e, a = 0, d = !1) {
    if (!X) return;
    let t = d ? (document.querySelector('.k-quotes')?.scrollTop ?? 0) : 0;
    ((xe = e), (Za = a));
    let i = d ? (document.querySelector('.p-inside')?.scrollTop ?? 0) : 0,
      r =
        xe === 'market'
          ? Qi(p, Za)
          : xe === 'family'
            ? Xi(p, Za)
            : xe === 'flock'
              ? Ei(p, Qt, Xt)
              : xe === 'journal'
                ? Zi(p, Za)
                : xe === 'pantry'
                  ? co(p)
                  : Vi[xe](p);
    (se(Ai[e], `<div class="k-book">${r}</div>`, ['weather', 'letter', 'theme'].includes(e), () => {
      ((Ya = performance.now()), ea());
    }),
      (K('.p-inside').scrollTop = i));
    let n = document.querySelector('.k-quotes');
    n && (n.scrollTop = t);
  }
  function te(e, a = td) {
    De(e, a) && ga(xe, Za, !0);
  }
  function po() {
    se($('Vodič kroz katun', 'Mountain farm guide'), gi());
  }
  function Et() {
    !X ||
      Sd() ||
      (Qe(),
      se(
        $('Predah', 'Paused'),
        `<div class="k-pause"><p>${Ke(p)} · ${ye(p)}</p>
   ${J('closeDesk', ae('play', $('Nastavi', 'Resume')), 'primary')}
   ${J('settings', ae('sound', $('Podešavanja', 'Settings')))}
   ${J('help', ae('book', $('Vodič', 'Guide')))}
   ${J('home', ae('home', $('Sačuvaj i izađi', 'Save and return to menu')))}${xa()}</div>`,
        !0,
        () => {
          Ya = performance.now();
        },
      ));
  }
  function xi() {
    ((la = !la), Ae.classList.toggle('quiet', la), X.hide(la));
  }
  function vi(e) {
    let [a, d, t] = e.split(':'),
      i = Number(d),
      r = Number(t);
    switch (a) {
      case 'begin':
        jt(Ka);
        return;
      case 'regions':
        is();
        return;
      case 'slot':
        jt(i);
        return;
      case 'ask':
        rs(i);
        return;
      case 'new':
        jt(i, !0);
        return;
      case 'home':
        zi();
        return;
      case 'help':
        po();
        return;
    }
    if (!(!X || p.finished))
      switch (a) {
        case 'pause':
          Et();
          break;
        case 'clock':
          ((Va = !Va), ea());
          break;
        case 'pace':
          ((Ca = i), (Va = !1), ea());
          break;
        case 'hide':
          xi();
          break;
        case 'fit':
          X.zoom(0);
          break;
        case 'in':
          X.zoom(1.24);
          break;
        case 'out':
          X.zoom(1 / 1.24);
          break;
        case 'tasks':
        case 'craft':
        case 'build':
          Re(a);
          break;
        case 'market':
        case 'flock':
        case 'family':
        case 'weather':
        case 'letter':
        case 'journal':
        case 'pantry':
        case 'theme':
          ga(a);
          break;
        case 'goal':
          ns(i);
          break;
        case 'next':
          Lo();
          break;
        case 'season':
          p.creative && Lo(i);
          break;
        case 'plan':
          It(d);
          break;
        case 'suggest':
          if (X.placing) {
            let { k: n, from: o } = X.placing,
              s = X.nearest(n, o);
            s ? Ho(n, s, o) : Le($('Nema slobodnog mjesta.', 'No free space.'));
          }
          break;
        case 'cancel':
          wi();
          break;
        case 'work':
          yi(i);
          break;
        case 'improve':
          De(Wr(p, ke), Ta);
          break;
        case 'plant':
          De(nn(p, ke, i), Xd);
          break;
        case 'tend':
          De(on(p, ke), ti);
          break;
        case 'feed':
        case 'heat':
          De(ji(p, a), a === 'feed' ? ia : ad);
          break;
        case 'move':
          ke >= 0 && Oe === 'inspect' && R(p)[ke] && It(R(p)[ke].kind, ke);
          break;
        case 'remove':
          se(
            $('Ukloni objekat?', 'Dismantle structure?'),
            `<p>${ue(R(p)[ke].kind)}</p><div class="p-strip">${J('closeDesk', $('Odustani', 'Cancel'))}${J('confirm', $('Ukloni', 'Remove'), 'primary')}</div>`,
            !0,
          );
          break;
        case 'confirm':
          (Je(), Wn(p, ke) && (X.resize(), Re('tasks'), De(!0, Ta)));
          break;
        case 'make':
          De(sn(p, i), Qd);
          break;
        case 'undo':
          De(ln(p, i));
          break;
        case 'tab':
          ga(xe, i);
          break;
        case 'trade':
          te($n(p, i), ed);
          break;
        case 'depart':
          te(pn(p, i), ia);
          break;
        case 'deliver':
          te(Cn(p, i), ed);
          break;
        case 'buy':
        case 'sell':
          te(gn(p, Za - 1, Ie[i], a === 'buy'), ed);
          break;
        case 'route':
          te(Vn(p, i), Ta);
          break;
        case 'job':
          te(en(p, i, r));
          break;
        case 'heir':
          te(an(p, i));
          break;
        case 'wedding':
          te(Rn(p, i), _a);
          break;
        case 'gift':
          te(Qn(p, i));
          break;
        case 'visit':
          te(An(p, i));
          break;
        case 'settle':
          te(Zn(p));
          break;
        case 'provision':
          te(Fn(p));
          break;
        case 'succession':
          se(
            $('Predaj imanje?', 'Hand over the farm?'),
            `<div class="p-strip">${J('family', $('Nazad', 'Back'))}${J('pass', $('Potvrdi', 'Confirm'), 'primary')}</div>`,
            !0,
          );
          break;
        case 'pass':
          te(Hi(p), _a);
          break;
        case 'shear':
          te(rn(p), Qd);
          break;
        case 'mate':
          te(dn(p, Qt, Xt), ia);
          break;
        case 'ram':
          ((Xt = i), ga('flock', 0, !0));
          break;
        case 'ewe':
          ((Qt = i), ga('flock', 0, !0));
          break;
        case 'bunker':
          Fe(p) && It(Fe(p).protection);
          break;
        case 'protect':
        case 'endure':
          De(Mi(p, a === 'protect'), ii) && Je();
          break;
        case 'answer':
          De(mn(p, i === 1)) && Je();
          break;
        case 'claim':
          te(un(p));
          break;
        case 'gather':
          te(Hn(p, i));
          break;
        case 'colour':
          De(Ln(p, i)) && Je();
          break;
      }
  }
  jr(_e, {
    suspend: Qe,
    command: vi,
    help: po,
    language: () => {
      (Qe(), X && sessionStorage.setItem('farm-load', '1'), Na());
    },
  });
  window.addEventListener('keydown', (e) => {
    if (Sd() || e.altKey || e.metaKey || e.ctrlKey) return;
    if (!X) {
      (e.code === 'Enter' && !e.target.closest('button') && vi('begin'),
        e.code === 'Escape' &&
          window.highlands &&
          se($('Izađi iz igre?', 'Quit game?'), J('closeDesk', $('Nazad', 'Back')) + xa(), !0));
      return;
    }
    if (e.code === 'Escape') {
      wi();
      return;
    }
    let a = cr(e.code);
    if (a === 'KeyH') {
      xi();
      return;
    }
    if (la) return;
    let d = { KeyW: [0, 44], KeyA: [44, 0], KeyD: [-44, 0], KeyS: [0, -44] }[a];
    if (d) {
      (X.pan(...d), e.preventDefault());
      return;
    }
    let t = /^Digit[1-7]$/.test(a)
      ? ao()[Number(a.at(-1)) - 1]
      : {
          KeyI: 'pantry',
          KeyB: 'build',
          KeyM: 'move',
          KeyF: 'pace:' + (Ca === 4 ? 1 : Ca * 2),
          Digit0: 'fit',
          Equal: 'in',
          Minus: 'out',
          Space: 'clock',
          Enter: X.placing ? 'suggest' : 'next',
        }[a];
    t &&
      ((a === 'Enter' && !X.placing && e.target.closest('button:focus-visible')) ||
        (e.preventDefault(), e.repeat || vi(t)));
  });
  window.addEventListener('blur', () => {
    document.hidden || Et();
  });
  window.addEventListener('resize', () => {
    X ? X.resize() : Rt.resize(innerWidth, innerHeight);
  });
  document.addEventListener('visibilitychange', () => {
    ((_e.suspended = document.hidden),
      _e.level(),
      document.hidden && (Qe(), Et()),
      (Ya = performance.now()));
  });
  function bo(e) {
    let a = Math.min(0.1, (e - Ya) / 1e3);
    if (((Ya = e), !document.hidden && !Sd()))
      if (!X) !Id() && e - uo > 28 && (Rt.paint((Po += Math.max(a, 0) * 1.8)), (uo = e));
      else {
        if (!Va && !p.finished) {
          let d = p.threat?.result,
            t = a * Ca;
          for (; t > 1e-6;) {
            let i = Math.min(0.03333333333333333, t);
            (wn(p, i), (t -= i));
          }
          (p.events.length && qi(),
            p.threat?.result &&
              p.threat.result !== d &&
              Le(
                p.threat.result === 'loss'
                  ? $('Nevrijeme je odnijelo dio zaliha.', 'The storm damaged some stores.')
                  : $('Selo je zaštićeno.', 'The village is safe.'),
              ),
            p.time - Wi > 0.45 && ea(),
            p.time - fo >= 7 && Qe());
        }
        X.paint();
      }
    requestAnimationFrame(bo);
  }
  zi();
  sessionStorage.getItem('farm-load') && (sessionStorage.removeItem('farm-load'), jt(Ka));
  requestAnimationFrame(bo);
})();
