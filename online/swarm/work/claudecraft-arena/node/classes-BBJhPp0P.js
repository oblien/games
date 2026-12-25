import {
  i as e,
  n as t
} from './lang-D9csGyPz.js';
import {
  b as n,
  f as r,
  y as i
} from './abilities-BijQv1Pl.js';
var a = `tuskgard.innstillinger.v1`,
  o = 4,
  s = 48,
  c = [`orc-warrior`, `orc-shaman`, `undead-rogue`, `gnome-mage`, `human-paladin`],
  l = (e, n) =>
  Array.from({
    length: n - e + 1
  }, (n, r) => [
    `ability${e + r}`,
    t(`Plass ${e + r}`, `Slot ${e + r}`),
  ]),
  u = [{
      id: `linje1`,
      group: t(`Handlingslinje 1`, `Action bar 1`),
      keys: l(1, 12)
    },
    {
      id: `linje2`,
      group: t(`Handlingslinje 2`, `Action bar 2`),
      keys: l(13, 24)
    },
    {
      id: `mal`,
      group: t(`Mål`, `Targeting`),
      keys: [
        [`nextTarget`, t(`Neste fiende`, `Next enemy`)],
        [`prevTarget`, t(`Forrige fiende`, `Previous enemy`)],
        [`foe1`, t(`Velg fiende 1`, `Target enemy 1`)],
        [`foe2`, t(`Velg fiende 2`, `Target enemy 2`)],
        [`foe3`, t(`Velg fiende 3`, `Target enemy 3`)],
        [`targetSelf`, t(`Velg deg selv`, `Target yourself`)],
        [`ally1`, t(`Velg venn 1`, `Target ally 1`)],
        [`ally2`, t(`Velg venn 2`, `Target ally 2`)],
        [`focusSet`, t(`Sett målet som fokus`, `Set target as focus`)],
        [`focusTarget`, t(`Velg fokusmålet`, `Target your focus`)],
      ],
    },
    {
      id: `bevegelse`,
      group: t(`Bevegelse`, `Movement`),
      keys: [
        [`fwd`, t(`Fram`, `Forward`)],
        [`back`, t(`Bakover`, `Backward`)],
        [`left`, t(`Sving venstre`, `Turn left`)],
        [`right`, t(`Sving høyre`, `Turn right`)],
        [`strafeLeft`, t(`Sidelengs venstre`, `Strafe left`)],
        [`strafeRight`, t(`Sidelengs høyre`, `Strafe right`)],
        [`jump`, t(`Hopp`, `Jump`)],
        [`autorun`, t(`Løp av seg selv`, `Autorun`)],
        [`freeLook`, t(`Styr med pekeren av/på`, `Toggle pointer steering`)],
        [`dance`, t(`Dans`, `Dance`)],
        [`flex`, t(`Vis muskler`, `Flex`)],
        [`cheer`, t(`Juble`, `Cheer`)],
      ],
    },
    {
      id: `paneler`,
      group: t(`Paneler`, `Panels`),
      keys: [
        [`panelEvnebok`, t(`Evnebok`, `Spellbook`)],
        [`panelTalenter`, t(`Talenter`, `Talents`)],
        [`panelFigur`, t(`Statistikk`, `Statistics`)],
        [`panelRangering`, t(`Rangering`, `Ranked`)],
        [`panelBragder`, t(`Bragder`, `Feats`)],
        [`panelMakroer`, t(`Makroer`, `Macros`)],
        [`panelMaaler`, t(`Kampmåler`, `Damage meter`)],
        [`panelInnstillinger`, t(`Innstillinger`, `Settings`)],
      ],
    },
    {
      id: `side1`,
      group: t(`Sidelinje 1`, `Side bar 1`),
      keys: l(25, 36)
    },
    {
      id: `side2`,
      group: t(`Sidelinje 2`, `Side bar 2`),
      keys: l(37, s)
    },
  ],
  d = Object.fromEntries(u.flatMap((e) => e.keys)),
  f = [{
      path: `input`,
      name: t(`Styring`, `Controls`),
      type: `valg`,
      options: [
        [`auto`, t(`Automatisk`, `Automatic`)],
        [`mus`, t(`Mus`, `Mouse`)],
        [`flate`, t(`Styreflate`, `Trackpad`)],
      ],
      help: t(
        `Automatisk: opp og ned zoomer, to fingre sidelengs ser rundt, høyre knapp styrer. Mus: alt på hjulet zoomer. Styreflate: to fingre ser rundt i alle retninger og styrer, knip zoomer.`,
        `Automatic: up and down zooms, two fingers sideways looks around, the right button steers. Mouse: any scrolling zooms. Trackpad: two fingers look around in every direction and steer, pinch zooms.`,
      ),
    },
    {
      path: `mouse`,
      name: t(`Musefart`, `Mouse speed`),
      type: `skyv`,
      min: 0.3,
      max: 2.5,
      step: 0.05,
      unit: `×`,
      help: t(`1 er standardfarten.`, `1 is the default speed.`),
    },
    {
      path: `pad`,
      name: t(`Fart med to fingre`, `Two-finger speed`),
      type: `skyv`,
      min: 0.3,
      max: 2.5,
      step: 0.05,
      unit: `×`,
    },
    {
      path: `keyTurn`,
      name: t(`A og D`, `A and D`),
      type: `valg`,
      options: [
        [`sving`, t(`Svinger`, `Turn`)],
        [`side`, t(`Går sidelengs`, `Strafe`)],
      ],
      help: t(
        `Holder du høyre museknapp, går A og D alltid sidelengs.`,
        `While you hold the right mouse button, A and D always strafe.`,
      ),
    },
    {
      path: `follow`,
      name: t(`Kameraet følger når jeg løper`, `Camera follows when I run`),
      type: `av-paa`,
      help: t(`Av: kameraet blir stående der du la det.`, `Off: the camera stays where you left it.`),
    },
    {
      path: `pillars`,
      name: t(`Søyler i veien for kameraet`, `Pillars blocking the camera`),
      type: `valg`,
      options: [
        [`auto`, t(`Automatisk`, `Automatic`)],
        [`pa`, t(`Tones ut`, `Fade out`)],
        [`av`, t(`Stopper kameraet`, `Stop the camera`)],
      ],
      help: t(
        `Automatisk: tones ut med styreflate, stopper kameraet med mus.`,
        `Automatic: fade out with a trackpad, stop the camera with a mouse.`,
      ),
    },
    {
      path: `faceTarget`,
      name: t(`Snu mot målet når jeg bruker en evne`, `Face the target when I use an ability`),
      type: `valg`,
      options: [
        [`auto`, t(`Automatisk`, `Automatic`)],
        [`pa`, t(`Alltid`, `Always`)],
        [`av`, t(`Aldri`, `Never`)],
      ],
      help: t(`Automatisk: bare med styreflate.`, `Automatic: only with a trackpad.`),
    },
    {
      path: `invertY`,
      name: t(`Snu opp og ned`, `Invert up and down`),
      type: `av-paa`
    },
    {
      path: `invertX`,
      name: t(`Snu høyre og venstre`, `Invert left and right`),
      type: `av-paa`
    },
    {
      path: `rawMouse`,
      name: t(`Rå musebevegelse`, `Raw mouse input`),
      type: `av-paa`,
      help: t(`Uten akselerasjonen fra systemet.`, `Without system acceleration.`),
    },
  ],
  p = [{
      id: `mus`,
      name: t(`Mus og kamera`, `Mouse and camera`),
      options: f
    },
    {
      id: `linjer`,
      name: t(`Handlingslinjer`, `Action bars`),
      options: [{
          path: `barsOn.side1`,
          name: t(`Sidelinje 1`, `Side bar 1`),
          type: `av-paa`,
          help: t(
            `Tolv plasser til, ytterst til høyre. Dra evner hit fra evneboka.`,
            `Twelve more slots on the far right. Drag abilities here from the spellbook.`,
          ),
        },
        {
          path: `barsOn.side2`,
          name: t(`Sidelinje 2`, `Side bar 2`),
          type: `av-paa`
        },
        {
          path: `barsFew`,
          name: t(`Enkel start`, `Easy start`),
          type: `av-paa`,
          help: t(
            `Seks evner i de to første kampene med en klasse, så tolv, og alle etter den femte.`,
            `Six abilities in your first two matches with a class, then twelve, and all of them after the fifth.`,
          ),
        },
        {
          path: `barKeys`,
          name: t(`Vis tastene på linja`, `Show keys on the bar`),
          type: `av-paa`
        },
        {
          path: `barCd`,
          name: t(`Vis nedkjøling som tall`, `Show cooldowns as numbers`),
          type: `av-paa`,
        },
      ],
    },
    {
      id: `rammer`,
      name: t(`Rammer og navneskilt`, `Frames and nameplates`),
      options: [{
          path: `uiScale`,
          name: t(`Størrelse på kampskjermen`, `Combat HUD size`),
          type: `skyv`,
          min: 0.8,
          max: 1.25,
          step: 0.05,
          unit: `%`,
          late: !0,
        },
        {
          path: `frames.hp`,
          name: t(`Tekst på helsa`, `Health text`),
          type: `valg`,
          options: [
            [`prosent`, t(`Prosent`, `Percent`)],
            [`tall`, t(`Tall`, `Number`)],
            [`begge`, t(`Begge`, `Both`)],
            [`av`, t(`Av`, `Off`)],
          ],
        },
        {
          path: `plates.size`,
          name: t(`Størrelse på navneskilt`, `Nameplate size`),
          type: `skyv`,
          min: 0.7,
          max: 1.5,
          step: 0.05,
          unit: `%`,
        },
        {
          path: `plates.friends`,
          name: t(`Navneskilt på venner`, `Friendly nameplates`),
          type: `av-paa`,
        },
        {
          path: `plates.cast`,
          name: t(`Kastelinje under navneskiltet`, `Cast bar under nameplate`),
          type: `av-paa`,
        },
        {
          path: `nextKey`,
          name: t(`Vis neste knapp`, `Show the next button`),
          type: `valg`,
          options: [
            [`auto`, t(`Automatisk`, `Automatic`)],
            [`pa`, t(`Alltid`, `Always`)],
            [`av`, t(`Aldri`, `Never`)],
          ],
          help: t(
            `Knappen som passer best nå, lyser blått. Automatisk: på Lett.`,
            `The best button to press right now glows blue. Automatic: on Easy.`,
          ),
        },
        {
          path: `hint`,
          name: t(`Råd underveis`, `Combat hints`),
          type: `valg`,
          options: [
            [`auto`, t(`Automatisk`, `Automatic`)],
            [`pa`, t(`Alltid`, `Always`)],
            [`av`, t(`Aldri`, `Never`)],
          ],
          help: t(`Automatisk: på Lett og Normal.`, `Automatic: on Easy and Normal.`),
        },
        {
          path: `chat`,
          name: t(`Chat med motstanderen`, `Chat with your opponent`),
          type: `av-paa`,
          help: t(
            `Når du møter andre på nett. Enter åpner skrivelinja.`,
            `When you play other people online. Enter opens the chat line.`,
          ),
        },
      ],
    },
    {
      id: `tall`,
      name: t(`Kamptall`, `Combat numbers`),
      options: [{
          path: `numbers`,
          name: t(`Kamptall`, `Combat numbers`),
          type: `av-paa`
        },
        {
          path: `numbersSize`,
          name: t(`Størrelse`, `Size`),
          type: `skyv`,
          min: 0.7,
          max: 1.6,
          step: 0.05,
          unit: `%`,
        },
        {
          path: `numbersDots`,
          name: t(`Skade over tid`, `Damage over time`),
          type: `av-paa`,
          help: t(
            `Brann, gift og blødning, ett tall i sekundet.`,
            `Burns, poison and bleeds, one number per second.`,
          ),
        },
        {
          path: `numbersIn`,
          name: t(`Skade du tar`, `Damage you take`),
          type: `av-paa`
        },
        {
          path: `numbersHeal`,
          name: t(`Helbredelse`, `Healing`),
          type: `av-paa`
        },
      ],
    },
    {
      id: `grafikk`,
      name: t(`Grafikk`, `Graphics`),
      options: [{
          path: `quality`,
          name: t(`Kvalitet`, `Quality`),
          type: `valg`,
          options: [
            [`lav`, t(`Lav`, `Low`)],
            [`middels`, t(`Middels`, `Medium`)],
            [`hoy`, t(`Høy`, `High`)],
            [`ultra`, `Ultra`],
          ],
        },
        {
          path: `rate`,
          name: t(`Bilder i sekundet`, `Frame rate`),
          type: `valg`,
          options: [
            [`auto`, t(`Automatisk`, `Automatic`)],
            [`60`, `60`],
            [`120`, `120`],
          ],
          help: t(
            `Automatisk følger skjermen, og går jevnt i 60 hvis maskinen ikke holder 120.`,
            `Automatic follows your display, and runs a steady 60 if your computer can't hold 120.`,
          ),
        },
        {
          path: `light`,
          name: t(`Lysstyrke`, `Brightness`),
          type: `skyv`,
          min: 0.7,
          max: 1.4,
          step: 0.05,
          unit: `%`,
        },
        {
          path: `fps`,
          name: t(`Vis bilder i sekundet`, `Show frame rate`),
          type: `av-paa`
        },
        ...(globalThis.document && !document.documentElement.dataset.kamp ?
          [] :
          [{
            path: `clip`,
            name: t(`Klipp av slutten`, `Match clips`),
            type: `av-paa`,
            help: t(
              `De siste ti sekundene av kampen kan lagres som video når den er over. Gjelder fra neste kamp.`,
              `Lets you save the last ten seconds of a match as a video when it ends. Applies from the next match.`,
            ),
          }, ]),
      ],
    },
    {
      id: `lyd`,
      name: t(`Lyd`, `Sound`),
      options: [{
          path: `volumes.hoved`,
          name: t(`Alt`, `Master`),
          type: `skyv`,
          min: 0,
          max: 1,
          step: 0.01,
          unit: `%`,
        },
        {
          path: `volumes.musikk`,
          name: t(`Musikk`, `Music`),
          type: `skyv`,
          min: 0,
          max: 1,
          step: 0.01,
          unit: `%`,
        },
        {
          path: `volumes.effekter`,
          name: t(`Effekter`, `Effects`),
          type: `skyv`,
          min: 0,
          max: 1,
          step: 0.01,
          unit: `%`,
        },
        {
          path: `volumes.omgivelser`,
          name: t(`Omgivelser`, `Ambience`),
          type: `skyv`,
          min: 0,
          max: 1,
          step: 0.01,
          unit: `%`,
        },
      ],
    },
    {
      id: `tilgang`,
      name: t(`Tilgjengelighet`, `Accessibility`),
      options: [{
          path: `textSize`,
          name: t(`Tekst i panelene`, `Panel text`),
          type: `skyv`,
          min: 0.9,
          max: 1.3,
          step: 0.05,
          unit: `%`,
          late: !0,
        },
        {
          path: `colors`,
          name: t(`Farger for fargesyn`, `Colorblind colors`),
          type: `valg`,
          options: [
            [`vanlig`, t(`Vanlig`, `Normal`)],
            [`rodgronn`, t(`Rødgrønn`, `Red-green`)],
            [`blagul`, t(`Blågul`, `Blue-yellow`)],
          ],
          help: t(
            `Bytter fargene på helse, venn og fiende, så de skilles tydelig.`,
            `Changes the health, friend and enemy colors so they are easy to tell apart.`,
          ),
        },
        {
          path: `shake`,
          name: t(`Skjermristing`, `Screen shake`),
          type: `skyv`,
          min: 0,
          max: 1,
          step: 0.05,
          unit: `%`,
        },
        {
          path: `calm`,
          name: t(`Mindre bevegelse`, `Reduced motion`),
          type: `av-paa`,
          help: t(
            `Paneler åpnes uten bevegelse, og kameraet glir ikke etter kampen.`,
            `Panels open without motion, and the camera doesn't glide after a match.`,
          ),
        },
        {
          path: `panelPause`,
          name: t(`Stans kampen når et panel er åpent`, `Pause the match while a panel is open`),
          type: `av-paa`,
          help: t(`Spillmenyen stanser alltid kampen.`, `The game menu always pauses the match.`),
        },
      ],
    },
  ],
  ee = [
    `Digit1`,
    `Digit2`,
    `Digit3`,
    `Digit4`,
    `Digit5`,
    `KeyQ`,
    `KeyE`,
    `KeyR`,
    `KeyF`,
    `KeyG`,
    `Shift+KeyQ`,
    `Shift+KeyE`,
    `Shift+KeyR`,
    `Shift+KeyT`,
    `Shift+Digit1`,
    `Shift+Digit2`,
    `Shift+Digit3`,
    `Shift+Digit4`,
    `Shift+Digit5`,
    `KeyT`,
    `KeyZ`,
    `Shift+KeyD`,
    `KeyV`,
    `Shift+KeyF`,
  ],
  m = {
    quality: `hoy`,
    rate: `auto`,
    light: 1,
    fps: !1,
    clip: !0,
    volumes: {
      hoved: 0.8,
      musikk: 0.55,
      effekter: 0.9,
      omgivelser: 0.7
    },
    shake: 1,
    uiScale: 1,
    textSize: 1,
    colors: `vanlig`,
    calm: !1,
    panelPause: !1,
    chat: !0,
    hint: `auto`,
    nextKey: `auto`,
    numbers: !0,
    numbersSize: 1,
    numbersDots: !0,
    numbersIn: !0,
    numbersHeal: !0,
    frames: {
      hp: `prosent`
    },
    plates: {
      size: 1,
      friends: !0,
      cast: !0
    },
    barKeys: !0,
    barCd: !0,
    barsFew: !1,
    input: `auto`,
    mouse: 1,
    pad: 1,
    keyTurn: `sving`,
    follow: !1,
    faceTarget: `auto`,
    pillars: `auto`,
    invertY: !1,
    invertX: !1,
    rawMouse: !1,
    camera: {
      dist: 14,
      pitch: 15
    },
    lastDevice: null,
    barsOn: {
      side1: !1,
      side2: !1
    },
    bars: {},
    hud: {},
    hudSets: {},
    gear: {},
    gearSeen: {},
    paint: {},
    macros: {},
    panels: {},
    keysRev: o,
    keys: {
      fwd: `KeyW`,
      back: `KeyS`,
      left: `KeyA`,
      right: `KeyD`,
      strafeLeft: null,
      strafeRight: null,
      jump: `Space`,
      autorun: `Backslash`,
      freeLook: `KeyX`,
      dance: `KeyJ`,
      flex: `KeyL`,
      cheer: `KeyU`,
      nextTarget: `Tab`,
      prevTarget: `Shift+Tab`,
      foe1: `Digit6`,
      foe2: `Digit7`,
      foe3: `Digit8`,
      targetSelf: `F1`,
      ally1: `F2`,
      ally2: `F3`,
      focusSet: `Digit9`,
      focusTarget: `Digit0`,
      panelEvnebok: `KeyP`,
      panelTalenter: `KeyN`,
      panelFigur: `KeyC`,
      panelRangering: `KeyH`,
      panelBragder: `KeyY`,
      panelMakroer: `KeyM`,
      panelMaaler: `KeyK`,
      panelInnstillinger: `KeyO`,
      ...Object.fromEntries(Array.from({
        length: s
      }, (e, t) => [`ability${t + 1}`, ee[t] ?? null])),
    },
    keys2: {
      fwd: `ArrowUp`,
      back: `ArrowDown`,
      left: `ArrowLeft`,
      right: `ArrowRight`,
      ability6: `Mouse3`,
      ability10: `Mouse4`,
      ability7: `Mouse5`,
      ability22: `KeyB`,
    },
    keySets: {},
    seenIntro: !1,
    rankedSize: 1,
    training: {
      foe: `orc-shaman`,
      dummy: `staa`,
      count: 1,
      noCooldowns: !0,
      endless: !1
    },
    last: null,
  },
  h = (e) => JSON.parse(JSON.stringify(e)),
  g = (e) => !!e && typeof e == `object` && !Array.isArray(e),
  _ = (e, t, n, r) => (Number.isFinite(e) ? Math.min(n, Math.max(t, e)) : r),
  v = (e, t, n) => {
    let r = {};
    if (g(e)) {
      for (let i of Object.keys(e).slice(0, 60))
        if (t(i)) {
          let t = n(e[i], i);
          t !== void 0 && (r[i] = t);
        }
    }
    return r;
  },
  y = (e) => c.includes(e),
  b = (e) => e === null || (typeof e == `string` && e.length < 40),
  x = (e) => te(e, d, (e) => (b(e) ? e : void 0));

function te(e, t, n) {
  let r = {};
  if (g(e)) {
    for (let i in t)
      if (i in e) {
        let t = n(e[i]);
        t !== void 0 && (r[i] = t);
      }
  }
  return r;
}
var S = (e) =>
  v(
    e,
    (e) => /^[a-z0-9]{1,20}$/i.test(e),
    (e) =>
    g(e) ? {
      x: _(e.x, -1900, 1900, 0),
      y: _(e.y, -1060, 1060, 0),
      s: _(e.s, 0.5, 1.8, 1)
    } : void 0,
  ),
  C = {
    bars: (e) =>
      v(e, y, (e) =>
        Array.isArray(e) ?
        Array.from({
          length: s
        }, (t, n) => (typeof e[n] == `string` ? e[n] : null)) :
        void 0,
      ),
    hud: S,
    hudSets: (e) =>
      v(
        e,
        (e) => e.length > 0 && e.length <= 24,
        (e) => (g(e) ? S(e) : void 0),
      ),
    macros: (e) =>
      v(e, y, (e) =>
        Array.isArray(e) ?
        e
        .filter(
          (e) =>
          g(e) &&
          typeof e.id == `string` &&
          typeof e.ability == `string` &&
          typeof e.target == `string`,
        )
        .slice(0, 24)
        .map((e) => ({
          id: e.id,
          ability: e.ability,
          target: e.target,
          name: typeof e.name == `string` ? e.name.slice(0, 24) : ``,
        })) :
        void 0,
      ),
    panels: (e) =>
      v(
        e,
        (e) => e.length < 24,
        (e) => (g(e) ? {
          x: _(e.x, -1900, 1900, 0),
          y: _(e.y, -1060, 1060, 0)
        } : void 0),
      ),
    keySets: (e) =>
      v(e, y, (e) => (g(e) ? {
        keys: {
          ...m.keys,
          ...x(e.keys)
        },
        keys2: x(e.keys2)
      } : void 0)),
    keys: (e) => ({
      ...m.keys,
      ...x(e)
    }),
    keys2: (e) => ({
      ...m.keys2,
      ...x(e)
    }),
    last: (e) => (g(e) ? e : null),
    gear: (e) => v(e, y, (e) => (typeof e == `string` && e.length < 16 ? e : void 0)),
    gearSeen: (e) =>
      v(
        e,
        (e) => e.length < 16,
        (e) => (e === !0 ? e : void 0),
      ),
    paint: (e) =>
      Object.fromEntries(Object.entries(g(e) ? e : {}).filter(([, e]) => /^#[0-9a-f]{6}$/i.test(e))),
  },
  w = Object.fromEntries(p.flatMap((e) => e.options).map((e) => [e.path, e])),
  T = {
    rankedSize: [1, 2, 3],
    'training.foe': c,
    'training.dummy': [`staa`, `kast`, `slag`],
    'training.count': [1, 2, 3],
  };

function E(e, t, n) {
  if (T[e]) return T[e].includes(t) ? t : n;
  let r = w[e];
  return r?.type === `valg` ?
    r.options.some(([e]) => e === t) ?
    t :
    n :
    typeof n == `number` ?
    Number.isFinite(t) ?
    r?.type === `skyv` ?
    _(t, r.min, r.max, n) :
    t :
    n :
    n === null ?
    typeof t == `string` ?
    t :
    n :
    typeof t == typeof n ?
    t :
    n;
}

function D(e, t, n = ``) {
  if (!g(t)) return e;
  for (let r of Object.keys(e)) {
    let i = n + r;
    t[r] !== void 0 && (e[r] = C[i] ? C[i](t[r]) : g(e[r]) ? D(e[r], t[r], i + `.`) : E(i, t[r], e[r]));
  }
  return e;
}

function O(e) {
  if (!g(e)) return null;
  if ((typeof e.shake == `boolean` && (e.shake = +!!e.shake), (e.keysRev ?? 1) < 2)) {
    let t = {
      fwd: `KeyW`,
      back: `KeyS`,
      left: `KeyA`,
      right: `KeyD`,
      strafeLeft: `KeyQ`,
      strafeRight: `KeyE`,
      jump: `Space`,
      nextTarget: `Tab`,
      targetSelf: `F1`,
    };
    for (let e = 1; e <= 9; e++) t[`ability` + e] = `Digit` + e;
    for (let n in e.keys) e.keys[n] === t[n] && delete e.keys[n];
  }
  return ((e.keysRev ?? 1) < 4 && e.camera?.pitch === 21 && delete e.camera.pitch, delete e.keysRev, e);
}

function k(e) {
  let t = new Set(),
    n = [
      [e.keys, m.keys],
      [e.keys2, m.keys2],
    ];
  for (let e of [!0, !1])
    for (let [r, i] of n)
      for (let n in r) r[n] && (r[n] !== i[n]) === e && (t.has(r[n]) ? (r[n] = null) : t.add(r[n]));
}
var A = h(m),
  j = null;
try {
  ((j = localStorage.getItem(a)), (A = D(h(m), O(JSON.parse(j ?? `null`)))));
} catch {
  A = h(m);
  try {
    j && localStorage.setItem(a + `.odelagt`, j);
  } catch {}
}
var M = (e) => {
  ((e.keysRev = o), k(e));
  for (let t in e.keySets) k(e.keySets[t]);
  return e;
};
M(A);
var N = new Set(),
  P = () => {
    try {
      localStorage.setItem(a, JSON.stringify(A));
    } catch {}
  },
  F = (e, t) => {
    for (let n of [...N])
      try {
        n(e, t, A);
      } catch (t) {
        console.error(`Innstilling`, e, t);
      }
  },
  I = (e, t) => t.split(`.`).reduce((e, t) => e?.[t], e);
globalThis.addEventListener?.(`storage`, (e) => {
  if (e.key !== a || !e.newValue) return;
  let t = A,
    n = (e, t) => JSON.stringify(e) === JSON.stringify(t);
  try {
    A = M(D(h(m), O(JSON.parse(e.newValue))));
  } catch {
    return;
  }
  for (let e of [`last`, `camera`, `lastDevice`]) A[e] = t[e];
  [`keys`, `keys2`, `keySets`].some((e) => !n(t[e], A[e])) && F(`keys`, z().keys);
  for (let e in A)
    if (!e.startsWith(`key`) || e === `keyTurn`) {
      if (!g(A[e])) n(t[e], A[e]) || F(e, A[e]);
      else
        for (let r of new Set([...Object.keys(t[e] ?? {}), ...Object.keys(A[e])]))
          n(t[e]?.[r], A[e][r]) || F(`${e}.${r}`, A[e][r]);
    }
});
var L = {
    get all() {
      return A;
    },
    get(e) {
      return I(A, e);
    },
    set(e, t) {
      let n = e.split(`.`),
        r = n.pop(),
        i = n.reduce((e, t) => (e[t] ??= {}), A);
      i[r] !== t && ((i[r] = t), P(), F(e, t));
    },
    on(e) {
      return (N.add(e), () => N.delete(e));
    },
    defaultOf(e) {
      let t = I(m, e);
      return t === void 0 ? void 0 : h(t);
    },
    reset(e) {
      L.set(e, L.defaultOf(e));
    },
    resetKeys() {
      let e = z();
      ((e.keys = h(m.keys)), (e.keys2 = h(m.keys2)), P(), F(`keys`, e.keys));
    },
  },
  R = null,
  z = () => (R && A.keySets[R]) || A;

function ne(e) {
  let t = z();
  ((R = c.includes(e) ? e : null), t !== z() && F(`keys`, z().keys));
}
var B = (e) => !!A.keySets[e];

function re(e, t) {
  c.includes(e) &&
    B(e) !== t &&
    (t ? (A.keySets[e] = h({
        keys: A.keys,
        keys2: A.keys2
      })) : delete A.keySets[e],
      P(),
      F(`keys`, z().keys));
}
var V = (e) => z().keys[e] ?? null,
  H = (e) => z().keys2[e] ?? null,
  U = (e) => {
    if (!e) return null;
    let t = z();
    for (let n of [t.keys, t.keys2])
      for (let t in n)
        if (n[t] === e) return t;
    return null;
  };

function W(e, t, n, {
  swap: r = !1
} = {}) {
  let i = z(),
    a = t ? i.keys2 : i.keys,
    o = a[e] ?? null;
  if (o !== n) {
    if (n)
      for (let t of [i.keys, i.keys2])
        for (let i in t) t[i] === n && (t[i] = r && i !== e ? o : null);
    ((a[e] = n), P(), F(`keys`, i.keys));
  }
}
var G = /^(Shift|Control|Alt|Meta)(Left|Right)$/,
  K = {
    1: `Mouse3`,
    3: `Mouse4`,
    4: `Mouse5`
  };

function q(e, t = !1) {
  let n = e.code === void 0 ? K[e.button] : e.code;
  return !n || e.metaKey ?
    null :
    t || G.test(n) ?
    n :
    (e.ctrlKey ? `Ctrl+` : ``) + (e.altKey ? `Alt+` : ``) + (e.shiftKey ? `Shift+` : ``) + n;
}

function J(e) {
  let t = q(e);
  return t ? (U(t) ?? (e.shiftKey && !e.ctrlKey && !e.altKey ? U(q(e, !0)) : null)) : null;
}
var Y = null;
globalThis.navigator?.keyboard
  ?.getLayoutMap?.()
  .then((e) => {
    ((Y = e), F(`layout`, e), F(`keys`, A.keys));
  })
  .catch(() => {});
var X = {
    Space: t(`Mellomrom`, `Space`),
    Tab: `Tab`,
    Escape: `Esc`,
    Enter: `Enter`,
    Backspace: t(`Slett`, `Backspace`),
    CapsLock: `Caps`,
    ShiftLeft: `Shift`,
    ShiftRight: t(`Høyre shift`, `Right Shift`),
    ControlLeft: `Ctrl`,
    ControlRight: t(`Høyre ctrl`, `Right Ctrl`),
    AltLeft: `Alt`,
    AltRight: t(`Høyre alt`, `Right Alt`),
    MetaLeft: `Cmd`,
    MetaRight: t(`Høyre cmd`, `Right Cmd`),
    ArrowUp: t(`Pil opp`, `Up Arrow`),
    ArrowDown: t(`Pil ned`, `Down Arrow`),
    ArrowLeft: t(`Pil venstre`, `Left Arrow`),
    ArrowRight: t(`Pil høyre`, `Right Arrow`),
    Minus: t(`+`, `-`),
    Equal: t(`´`, `=`),
    BracketLeft: t(`Å`, `[`),
    BracketRight: t(`¨`, `]`),
    Semicolon: t(`Ø`, `;`),
    Quote: t(`Æ`, `'`),
    Backslash: t(`’`, `\\`),
    Comma: `,`,
    Period: `.`,
    Slash: t(`-`, `/`),
    Backquote: t(`|`, '`'),
    IntlBackslash: `<`,
  },
  Z = {
    [X.Space]: t(`Rom`, `Spc`),
    [X.ArrowUp]: `↑`,
    [X.ArrowDown]: `↓`,
    [X.ArrowLeft]: `←`,
    [X.ArrowRight]: `→`,
    [X.ShiftRight]: `⇧`,
    Shift: `⇧`,
    Ctrl: `⌃`,
    Alt: `⌥`,
  };

function Q(n, r = !1) {
  if (!n) return `–`;
  let i = /^(Shift|Ctrl|Alt)\+(.+)$/.exec(n);
  if (i) return (r ? Z[i[1]] : i[1] + `+`) + Q(i[2], r);
  if (n.startsWith(`Mouse`)) return (r ? `M` : t(`Mus `, `Mouse `)) + n.slice(5);
  let a = (function(t) {
    let n = Y?.get(t);
    return n && n.trim() ?
      n.length === 1 ?
      n.toLocaleUpperCase(e) :
      n :
      (X[t] ?? t.replace(/^Key|^Digit/, ``).replace(/^Numpad/, `Num `));
  })(n);
  return r ? (Z[a] ?? a) : a;
}
var ie = [{
      id: 0,
      key: `rod`,
      name: t(`Støttannklanen`, `Tusk Clan`),
      short: t(`Rød`, `Red`),
      color: `#c8281e`,
      gate: `south`,
    },
    {
      id: 1,
      key: `bla`,
      name: t(`Løvevakten`, `Lion Watch`),
      short: t(`Blå`, `Blue`),
      color: `#2f6fd0`,
      gate: `north`,
    },
  ],
  ae = {
    raseri: {
      name: t(`Raseri`, `Rage`),
      color: `#d0312d`
    },
    energi: {
      name: t(`Energi`, `Energy`),
      color: `#f2d43d`
    },
    mana: {
      name: t(`Mana`, `Mana`),
      color: `#2f7fe6`
    },
  },
  $ = {
    'orc-warrior': {
      id: `orc-warrior`,
      name: t(`Kriger`, `Warrior`),
      race: t(`Ork`, `Orc`),
      height: 2.3,
      radius: 0.62,
      color: `#b5532a`,
      role: `melee`,
      melee: !0,
      healer: !1,
      hp: 12200,
      resType: `raseri`,
      resMax: 100,
      resStart: 0,
      resRegen: 0,
      resDecay: 1.5,
      armor: 0.37,
      dodge: 0.02,
      parry: 0.07,
      block: 0,
      crit: 0.18,
      swing: {
        damage: 190,
        every: 2.4,
        windup: 0.3,
        rage: 42
      },
      rageOnHit: 2.9,
      desc: t(
        `Stormer inn, holder fast og hogger ned. Sterkest når målet ikke kommer seg unna.`,
        `Storms in, holds on and cuts down. Strongest when the target can't get away.`,
      ),
      win: [
        t(
          `Hold målet nær deg med Stormløp og Knekk, og tving fram Bryt fri med Skjelvslag.`,
          `Keep the target close with Charge and Hobble, and force out Break Free with Tremor Strike.`,
        ),
        t(
          `Når Bryt fri er brukt: Sprekk rustning, Krigsrus og så Hogg på Hogg.`,
          `Once Break Free is used: Crack Armor, War Frenzy, then Hew after Hew.`,
        ),
        t(
          `Bruk Steinhud når de slår tilbake, og Krigsbrøl når du trenger luft.`,
          `Use Stoneskin when they hit back, and War Roar when you need breathing room.`,
        ),
      ],
      difficulty: 1,
    },
    'orc-shaman': {
      id: `orc-shaman`,
      name: t(`Sjaman`, `Shaman`),
      race: t(`Ork`, `Orc`),
      height: 2.15,
      radius: 0.58,
      color: `#2f9c8a`,
      role: `hybrid`,
      melee: !1,
      healer: !0,
      hp: 10800,
      resType: `mana`,
      resMax: 5e3,
      resStart: 5e3,
      resRegen: 45,
      resDecay: 0,
      armor: 0.35,
      dodge: 0.03,
      parry: 0,
      block: 0.1,
      crit: 0.17,
      swing: {
        damage: 140,
        every: 2.6,
        windup: 0.28,
        rage: 0
      },
      desc: t(
        `Kaster lyn, helbreder venner og slår fiender unna med vind og torden.`,
        `Hurls lightning, heals allies and drives enemies back with wind and thunder.`,
      ),
      win: [
        t(
          `Lad opp med tre Lynbolter, så går Kjedelyn av med en gang.`,
          `Charge up with three Lightning Bolts for an instant Chain Lightning.`,
        ),
        t(
          `Forheks den som helbreder eller forstyrrer, slå på Stormånd og kast lyn mens du går.`,
          `Hex whoever is healing or harassing you, activate Storm Spirit and cast lightning on the move.`,
        ),
        t(
          `Skyv nærkjempere vekk med Tordenbrak, og bruk Jordskjold før skaden kommer.`,
          `Push melee fighters away with Thundercrack, and use Earthen Shield before the damage lands.`,
        ),
      ],
      difficulty: 2,
    },
    'undead-rogue': {
      id: `undead-rogue`,
      name: t(`Snikmorder`, `Rogue`),
      race: t(`Vandød`, `Undead`),
      height: 1.95,
      radius: 0.5,
      color: `#7a5bc4`,
      role: `melee`,
      melee: !0,
      healer: !1,
      hp: 9800,
      resType: `energi`,
      resMax: 100,
      resStart: 100,
      resRegen: 15,
      resDecay: 0,
      armor: 0.38,
      dodge: 0.08,
      parry: 0.03,
      block: 0,
      crit: 0.24,
      swing: {
        damage: 115,
        every: 1.3,
        windup: 0.18,
        rage: 0
      },
      desc: t(
        `Slår til fra skyggene, bygger kombopoeng og lammer. Dør fort hvis planen ryker.`,
        `Strikes from the shadows, builds combo points and stuns. Dies fast if the plan falls apart.`,
      ),
      win: [
        t(
          `Åpne med Bakhold fra skyggene og se om målet bruker Bryt fri.`,
          `Open with Ambush from the shadows and see if the target uses Break Free.`,
        ),
        t(
          `Slå på Nattens time når målet er fritt igjen: nytt Bakhold, raske kombopoeng og Innvollsstikk.`,
          `Activate Hour of Night once the target is free again: another Ambush, quick combo points and Gut Stab.`,
        ),
        t(
          `Øyestøv og Forsvinn kjøper tid til neste forsøk.`,
          `Eye Dust and Vanish buy time for the next attempt.`,
        ),
      ],
      difficulty: 3,
    },
    'gnome-mage': {
      id: `gnome-mage`,
      name: t(`Magiker`, `Mage`),
      race: t(`Gnom`, `Gnome`),
      height: 1.25,
      radius: 0.42,
      color: `#5fb8ee`,
      role: `caster`,
      melee: !1,
      healer: !1,
      hp: 7900,
      resType: `mana`,
      resMax: 5e3,
      resStart: 5e3,
      resRegen: 50,
      resDecay: 0,
      armor: 0.21,
      dodge: 0.03,
      parry: 0,
      block: 0,
      crit: 0.2,
      swing: null,
      desc: t(
        `Høy skade på avstand. Fryser, glimter unna og straffer den som står stille.`,
        `High damage from range. Freezes, blinks away and punishes anyone who stands still.`,
      ),
      win: [
        t(
          `Hold avstand med Isbolt og Glimt, og frys målet fast med Frostbølge.`,
          `Keep away with Ice Bolt and Blink, and freeze the target in place with Frost Wave.`,
        ),
        t(
          `Første bolt på et frosset mål er alltid kritisk: Arkan glød, Ildkule og Isbolt rett etter hverandre.`,
          `The first bolt on a frozen target always crits: Arcane Glow, Fire Orb and Ice Bolt back to back.`,
        ),
        t(
          `Isbarriere først, Dragepust når noen er på deg, og Isblokk når alt annet er brukt.`,
          `Ice Barrier first, Drakefire Breath when someone is on you, and Ice Block when all else is spent.`,
        ),
      ],
      difficulty: 3,
    },
    'human-paladin': {
      id: `human-paladin`,
      name: t(`Ridder`, `Paladin`),
      race: t(`Menneske`, `Human`),
      height: 2.05,
      radius: 0.58,
      color: `#e8b64a`,
      role: `hybrid`,
      melee: !0,
      healer: !0,
      hp: 15700,
      resType: `mana`,
      resMax: 5e3,
      resStart: 5e3,
      resRegen: 40,
      resDecay: 0,
      armor: 0.09,
      dodge: 0.02,
      parry: 0.05,
      block: 0.14,
      crit: 0.15,
      swing: {
        damage: 210,
        every: 2.3,
        windup: 0.26,
        rage: 0
      },
      desc: t(
        `Tåler mye, helbreder venner og har et skjold ingen kommer gjennom.`,
        `Takes a beating, heals allies and has a shield no one can break through.`,
      ),
      win: [
        t(
          `Lam målet med Rettferdshammer og se om det bruker Bryt fri.`,
          `Stun the target with Righteous Hammer and see if it uses Break Free.`,
        ),
        t(
          `Slå på Gyllen vrede: dommene slår hardere, og skaden helbreder laget ditt.`,
          `Activate Golden Wrath: your verdicts hit harder, and the damage heals your team.`,
        ),
        t(
          `Redd venner med Vernende hånd og Lysglimt, og deg selv med Gudeskjold.`,
          `Save allies with Guarding Hand and Glint of Light, and yourself with Divine Aegis.`,
        ),
      ],
      difficulty: 1,
    },
  };
for (let e of Object.values($))
  ((e.abilities = i(e.id)),
    (e.passives = Object.values(r)
      .filter((t) => t.klass === e.id)
      .map((e) => e.id)),
    e.swing && (e.swing.windup = n(e.swing.windup)));
var oe = Object.keys($),
  se = {
    lett: {
      name: t(`Lett`, `Easy`),
      level: 0
    },
    normal: {
      name: t(`Normal`, `Normal`),
      level: 1
    },
    vanskelig: {
      name: t(`Vanskelig`, `Hard`),
      level: 2
    },
    mester: {
      name: t(`Mester`, `Master`),
      level: 2.6
    },
    gladiator: {
      name: t(`Gladiator`, `Gladiator`),
      level: 3
    },
  };
export {
  re as _,
  ie as a,
  p as c,
  q as d,
  B as f,
  W as g,
  Q as h,
  ae as i,
  U as l,
  V as m,
  oe as n,
  d as o,
  H as p,
  se as r,
  u as s,
  $ as t,
  J as u,
  L as v,
  ne as y,
};