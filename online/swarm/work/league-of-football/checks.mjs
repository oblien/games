var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../../ref/games/games/league-of-football/src/characters.js
var characters_exports = {};
__export(characters_exports, {
  CHARACTERS_BY_ID: () => CHARACTERS_BY_ID,
  LEGACY_TUTORIAL_STORAGE_KEY: () => LEGACY_TUTORIAL_STORAGE_KEY,
  LEVEL_THRESHOLDS: () => LEVEL_THRESHOLDS,
  MAX_PLAYER_LEVEL: () => MAX_PLAYER_LEVEL,
  PLAYABLE_CHARACTERS: () => PLAYABLE_CHARACTERS,
  TUTORIAL_STEPS: () => TUTORIAL_STEPS,
  TUTORIAL_STORAGE_KEY: () => TUTORIAL_STORAGE_KEY,
  XP_REWARDS: () => XP_REWARDS,
  XP_STORAGE_KEY: () => XP_STORAGE_KEY,
  advanceTutorialState: () => advanceTutorialState,
  createTutorialState: () => createTutorialState,
  getCharacterById: () => getCharacterById,
  getLevelFromXp: () => getLevelFromXp,
  getXpProgress: () => getXpProgress,
  readPlayerXp: () => readPlayerXp,
  readTutorialCompleted: () => readTutorialCompleted,
  writePlayerXp: () => writePlayerXp,
  writeTutorialCompleted: () => writeTutorialCompleted
});
function getLevelFromXp(xp = 0) {
  const v = Math.max(0, Math.floor(xp || 0));
  if (v >= LEVEL_THRESHOLDS[2]) return 3;
  if (v >= LEVEL_THRESHOLDS[1]) return 2;
  return 1;
}
function getXpProgress(xp = 0) {
  const totalXp = Math.max(0, Math.floor(xp || 0));
  const level = getLevelFromXp(totalXp);
  if (level >= MAX_PLAYER_LEVEL) {
    return { level, totalXp, curInLevel: totalXp - LEVEL_THRESHOLDS[2], nextSpan: 0, pct: 100, maxLevel: true };
  }
  const floorXp = LEVEL_THRESHOLDS[level - 1];
  const ceilXp = LEVEL_THRESHOLDS[level];
  const span = Math.max(1, ceilXp - floorXp);
  const cur = Math.max(0, totalXp - floorXp);
  return {
    level,
    totalXp,
    curInLevel: cur,
    nextSpan: span,
    pct: Math.min(100, Math.round(cur / span * 100)),
    maxLevel: false
  };
}
function readPlayerXp(storage = typeof localStorage !== "undefined" ? localStorage : null) {
  try {
    const raw = storage?.getItem?.(XP_STORAGE_KEY);
    if (raw == null) return 0;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}
function writePlayerXp(xp, storage = typeof localStorage !== "undefined" ? localStorage : null) {
  try {
    const v = Math.max(0, Math.floor(xp || 0));
    storage?.setItem?.(XP_STORAGE_KEY, String(v));
    return true;
  } catch {
    return false;
  }
}
function getCharacterById(id) {
  if (id === "vex") return CHARACTERS_BY_ID.get("nova");
  return CHARACTERS_BY_ID.get(id) || PLAYABLE_CHARACTERS[0];
}
function readTutorialCompleted(storage = typeof localStorage !== "undefined" ? localStorage : null) {
  try {
    if (storage?.getItem?.(TUTORIAL_STORAGE_KEY) === "1") return true;
    if (storage?.getItem?.(LEGACY_TUTORIAL_STORAGE_KEY) === "1") {
      try {
        storage.setItem(TUTORIAL_STORAGE_KEY, "1");
      } catch {
      }
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
function writeTutorialCompleted(done = true, storage = typeof localStorage !== "undefined" ? localStorage : null) {
  try {
    if (done) {
      storage?.setItem?.(TUTORIAL_STORAGE_KEY, "1");
    } else {
      storage?.removeItem?.(TUTORIAL_STORAGE_KEY);
      storage?.removeItem?.(LEGACY_TUTORIAL_STORAGE_KEY);
    }
    return true;
  } catch {
    return false;
  }
}
function createTutorialState() {
  return {
    active: false,
    stepIndex: 0,
    // 0..4 (4 = complete)
    dribbleDistanceM: 0,
    fluxBoostSeconds: 0,
    fluxJumpDone: false,
    shotFired: false,
    goalScored: false,
    cameraChanged: false,
    stepsDone: [false, false, false, false],
    completed: false,
    ballRespawnTimer: 0,
    autoMatchCountdown: 0
  };
}
function advanceTutorialState(tut, {
  dt = 0,
  dribbleStepDistM = 0,
  powerBoosting = false,
  fluxJumping = false,
  shotEvent = false,
  goalEvent = false,
  cameraEvent = false
} = {}) {
  if (!tut.active || tut.completed) {
    return { advanced: false, completedNow: false, stepId: TUTORIAL_STEPS[tut.stepIndex]?.id ?? "complete" };
  }
  let advanced = false;
  let completedNow = false;
  if (tut.stepIndex === 0) {
    if (dribbleStepDistM > 0) tut.dribbleDistanceM += dribbleStepDistM;
    if (tut.dribbleDistanceM >= 4) {
      tut.stepsDone[0] = true;
      tut.stepIndex = 1;
      advanced = true;
    }
  } else if (tut.stepIndex === 1) {
    if (powerBoosting) tut.fluxBoostSeconds += dt;
    if (fluxJumping) tut.fluxJumpDone = true;
    if (tut.fluxBoostSeconds >= 0.45 || tut.fluxJumpDone) {
      tut.stepsDone[1] = true;
      tut.stepIndex = 2;
      advanced = true;
    }
  } else if (tut.stepIndex === 2) {
    if (shotEvent) tut.shotFired = true;
    if (goalEvent) tut.goalScored = true;
    if (tut.shotFired || tut.goalScored) {
      tut.stepsDone[2] = true;
      tut.stepIndex = 3;
      advanced = true;
    }
  } else if (tut.stepIndex === 3) {
    if (cameraEvent) tut.cameraChanged = true;
    if (tut.cameraChanged) {
      tut.stepsDone[3] = true;
      tut.stepIndex = 4;
      tut.completed = true;
      advanced = true;
      completedNow = true;
    }
  }
  return {
    advanced,
    completedNow,
    stepId: TUTORIAL_STEPS[tut.stepIndex]?.id ?? "complete"
  };
}
var TUTORIAL_STORAGE_KEY, LEGACY_TUTORIAL_STORAGE_KEY, XP_STORAGE_KEY, XP_REWARDS, LEVEL_THRESHOLDS, MAX_PLAYER_LEVEL, PLAYABLE_CHARACTERS, CHARACTERS_BY_ID, TUTORIAL_STEPS;
var init_characters = __esm({
  "../../ref/games/games/league-of-football/src/characters.js"() {
    TUTORIAL_STORAGE_KEY = "lof_tutorial_done";
    LEGACY_TUTORIAL_STORAGE_KEY = "gf_tutorial_done";
    XP_STORAGE_KEY = "lof_player_xp_v1";
    XP_REWARDS = Object.freeze({
      pass: 15,
      tackle: 20,
      shot: 20,
      goal: 60,
      matchFinish: 50
    });
    LEVEL_THRESHOLDS = Object.freeze([0, 100, 250]);
    MAX_PLAYER_LEVEL = 3;
    PLAYABLE_CHARACTERS = [
      {
        id: "kira",
        name: "KIRA",
        gender: "Female",
        number: 9,
        badge: "#9",
        displayName: "KIRA #9",
        role: "Cryo Striker",
        fluxName: "Glacial Pulse",
        tagline: "Balanced precision striker with ice-cyan Cryo Flux control.",
        skills: [
          {
            slot: 1,
            id: "frost_dash",
            name: "Frost Dash",
            shortLabel: "FROST",
            cooldownSec: 7,
            unlockLevel: 1,
            colorA: "#38ebff",
            colorB: "#1b64ff",
            desc: "Cryo dash burst + chill aura slowing nearby rivals"
          },
          {
            slot: 2,
            id: "cryo_wave",
            name: "Cryo Wave",
            shortLabel: "GLACIER",
            cooldownSec: 10,
            unlockLevel: 2,
            colorA: "#70f8ff",
            colorB: "#166cff",
            desc: "Frost shockwave pushes rivals & empowers next curved shot"
          }
        ],
        modelUrl: "./assets/hero_kira.glb",
        posterUrl: "./assets/poster_kira.jpg",
        posterFocus: "62% 16%",
        kitVariant: "hero_native",
        accentColor: "#38ebff",
        ringColor: "#38ebff",
        ribbonCore: "#88f8ff",
        ribbonEdge: "#1b64ff",
        explosionColors: {
          inner: "#ffffff",
          mid: "#38ebff",
          outer: "#1b64ff",
          bolt: "#64f6ff"
        },
        fallbackColors: {
          jerseyColor: "#e8eef5",
          trimColor: "#1d7bff",
          hairColor: "#dce8f6",
          accentColor: "#38ebff"
        },
        cardGradient: "linear-gradient(155deg, rgba(24, 62, 118, 0.94), rgba(11, 24, 48, 0.96))",
        swatchColors: ["#f2f7ff", "#1d7bff", "#38ebff"],
        stats: { speed: 84, power: 84, flux: 90 },
        multipliers: {
          runSpeedMul: 1,
          sprintSpeedMul: 1,
          turnAgilityMul: 1,
          shotPowerMul: 1,
          headerPowerMul: 1,
          explosionScaleMul: 1
        }
      },
      {
        id: "nova",
        name: "NOVA",
        gender: "Female",
        number: 7,
        badge: "#7",
        displayName: "NOVA #7",
        role: "Nova Enforcer",
        fluxName: "Void Surge",
        tagline: "+14% shot/header power & +20% Shift+Hit electric blast radius.",
        skills: [
          {
            slot: 1,
            id: "void_blink",
            name: "Void Blink",
            shortLabel: "BLINK",
            cooldownSec: 7.5,
            unlockLevel: 1,
            colorA: "#d93bff",
            colorB: "#ff3878",
            desc: "Short-range phase warp toward aim or ball"
          },
          {
            slot: 2,
            id: "rift_pull",
            name: "Rift Pull",
            shortLabel: "RIFT",
            cooldownSec: 10.5,
            unlockLevel: 2,
            colorA: "#ff3878",
            colorB: "#9b3bff",
            desc: "Gravity rift pulse tugs ball & slows nearby rivals"
          }
        ],
        modelUrl: "./assets/hero_nova.glb",
        posterUrl: "./assets/poster_nova.jpg",
        posterFocus: "50% 14%",
        kitVariant: "hero_native",
        accentColor: "#ff3878",
        ringColor: "#ff3878",
        ribbonCore: "#ff70a6",
        ribbonEdge: "#a83bff",
        explosionColors: {
          inner: "#ffffff",
          mid: "#ff3878",
          outer: "#a83bff",
          bolt: "#ff8ad4"
        },
        fallbackColors: {
          jerseyColor: "#26182c",
          trimColor: "#ff3878",
          hairColor: "#e62e4c",
          accentColor: "#ff3878"
        },
        cardGradient: "linear-gradient(155deg, rgba(84, 22, 62, 0.94), rgba(20, 14, 38, 0.96))",
        swatchColors: ["#26182c", "#ff3878", "#a83bff"],
        stats: { speed: 82, power: 98, flux: 94 },
        multipliers: {
          runSpeedMul: 1,
          sprintSpeedMul: 1.02,
          turnAgilityMul: 0.98,
          shotPowerMul: 1.14,
          headerPowerMul: 1.14,
          explosionScaleMul: 1.2
        }
      },
      {
        id: "zane",
        name: "ZANE",
        gender: "Male",
        number: 11,
        badge: "#11",
        displayName: "ZANE #11",
        role: "Volt Speedster",
        fluxName: "Storm Volt",
        tagline: "+12% sprint burst & razor-snappy dribble turn agility.",
        skills: [
          {
            slot: 1,
            id: "volt_surge",
            name: "Volt Surge",
            shortLabel: "SURGE",
            cooldownSec: 6.5,
            unlockLevel: 1,
            colorA: "#ffd84d",
            colorB: "#2de6ff",
            desc: "Electric speed dash burst + crackling gold arcs"
          },
          {
            slot: 2,
            id: "arc_jolt",
            name: "Arc Jolt",
            shortLabel: "JOLT",
            cooldownSec: 9.5,
            unlockLevel: 2,
            colorA: "#ffbe32",
            colorB: "#38e8ff",
            desc: "Lightning jolt strips rival carrier & supercharges next kick"
          }
        ],
        modelUrl: "./assets/hero_zane.glb",
        posterUrl: "./assets/poster_zane.jpg",
        posterFocus: "42% 16%",
        kitVariant: "hero_native",
        accentColor: "#ffd84d",
        ringColor: "#ffd84d",
        ribbonCore: "#ffe678",
        ribbonEdge: "#2de6ff",
        explosionColors: {
          inner: "#ffffff",
          mid: "#ffd84d",
          outer: "#2de6ff",
          bolt: "#fff07c"
        },
        fallbackColors: {
          jerseyColor: "#16284d",
          trimColor: "#ffd84d",
          hairColor: "#f4d062",
          accentColor: "#ffd84d"
        },
        cardGradient: "linear-gradient(155deg, rgba(66, 52, 22, 0.94), rgba(14, 24, 48, 0.96))",
        swatchColors: ["#16284d", "#ffd84d", "#2de6ff"],
        stats: { speed: 98, power: 78, flux: 88 },
        multipliers: {
          runSpeedMul: 1.05,
          sprintSpeedMul: 1.12,
          turnAgilityMul: 1.24,
          shotPowerMul: 0.98,
          headerPowerMul: 1,
          explosionScaleMul: 1.06
        }
      }
    ];
    CHARACTERS_BY_ID = new Map(PLAYABLE_CHARACTERS.map((c) => [c.id, c]));
    TUTORIAL_STEPS = [
      {
        id: "dribble",
        index: 0,
        title: "Dribble the Ball",
        desktopHint: "Use Arrow keys to touch the ball and dribble 4m up the pitch.",
        mobileHint: "Use the joystick to touch the ball and dribble 4m up the pitch.",
        shortLabel: "1. Dribble (4m)"
      },
      {
        id: "flux_jump",
        index: 1,
        title: "Flux Boost & Jump",
        desktopHint: "Hold Shift while running to ignite Flux, or press Shift + Space to Flux Jump!",
        mobileHint: "Tap Flux while moving to ignite Flux, or tap Flux + Jump!",
        shortLabel: "2. Flux Boost / Jump"
      },
      {
        id: "shoot",
        index: 2,
        title: "Shoot at the Open Goal",
        desktopHint: "Press D to shoot at the North Goal, or A to shoot where you point. Hold for power!",
        mobileHint: "Tap Shoot to shoot at the North Goal, or Aim to shoot where you point!",
        shortLabel: "3. Shoot at Goal"
      },
      {
        id: "camera",
        index: 3,
        title: "Change Camera View",
        desktopHint: "Press C to switch camera view (3P Chase, First-Person POV, Broadcast, Sky)!",
        mobileHint: "Tap CAM to switch camera view!",
        shortLabel: "4. Camera [C]"
      },
      {
        id: "complete",
        index: 4,
        title: "Training Complete!",
        desktopHint: "You are ready for the League of Football 3v3 Arena!",
        mobileHint: "You are ready for the League of Football 3v3 Arena!",
        shortLabel: "5. Ready for 3v3!"
      }
    ];
  }
});

// ../../ref/games/games/league-of-football/src/keybinds.js
var keybinds_exports = {};
__export(keybinds_exports, {
  ACTION_DEFS: () => ACTION_DEFS,
  KEYBIND_PRESETS: () => KEYBIND_PRESETS,
  KeybindStore: () => KeybindStore,
  STORAGE_KEY: () => STORAGE_KEY,
  createKeybinds: () => createKeybinds,
  formatKeyCode: () => formatKeyCode
});
function formatKeyCode(code) {
  if (!code || typeof code !== "string") return "?";
  if (SPECIAL_LABELS[code]) return SPECIAL_LABELS[code];
  if (code.startsWith("Key") && code.length === 4) return code.slice(3).toUpperCase();
  if (code.startsWith("Digit") && code.length === 6) return code.slice(5);
  if (code.startsWith("Numpad")) return `Num${code.slice(6)}`;
  return code;
}
function getDefaultStorage() {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch {
    return null;
  }
}
function createKeybinds(storage = getDefaultStorage()) {
  return new KeybindStore(storage);
}
var STORAGE_KEY, KEYBIND_PRESETS, ACTION_DEFS, ACTION_IDS, MOVE_ACTION_IDS, SPECIAL_LABELS, KeybindStore;
var init_keybinds = __esm({
  "../../ref/games/games/league-of-football/src/keybinds.js"() {
    STORAGE_KEY = "lof_keybinds_v1";
    KEYBIND_PRESETS = Object.freeze({
      arrows: Object.freeze({
        moveUp: "ArrowUp",
        moveDown: "ArrowDown",
        moveLeft: "ArrowLeft",
        moveRight: "ArrowRight",
        shoot: "KeyD",
        pass: "KeyS",
        through: "KeyW",
        lobSlide: "KeyA",
        jump: "Space",
        fluxToggle: "KeyE",
        skill1: "KeyF",
        skill2: "KeyR",
        ult: "KeyQ",
        camera: "KeyC",
        switchPlayer: "Tab"
      }),
      wasd: Object.freeze({
        moveUp: "KeyW",
        moveDown: "KeyS",
        moveLeft: "KeyA",
        moveRight: "KeyD",
        shoot: "KeyJ",
        pass: "KeyK",
        through: "KeyI",
        lobSlide: "KeyL",
        jump: "Space",
        fluxToggle: "KeyE",
        skill1: "KeyF",
        skill2: "KeyR",
        ult: "KeyQ",
        camera: "KeyC",
        switchPlayer: "Tab"
      })
    });
    ACTION_DEFS = Object.freeze([
      { id: "moveUp", label: "Move Up", note: "Forward / North" },
      { id: "moveDown", label: "Move Down", note: "Back / South" },
      { id: "moveLeft", label: "Move Left", note: "Left / Steer Left" },
      { id: "moveRight", label: "Move Right", note: "Right / Steer Right" },
      { id: "shoot", label: "Shoot at Goal / Tackle", note: "Aims at the goal \xB7 Hold power \xB7 L-Click" },
      { id: "pass", label: "Pass / Shield / Chase", note: "Tap pass \xB7 Hold shield/chase \xB7 R-Click" },
      { id: "through", label: "Through Pass", note: "Lead pass ahead of teammate" },
      { id: "lobSlide", label: "Aimed Shot / Slide", note: "Shoots where you point \xB7 Hold power \xB7 Slide tackle" },
      { id: "jump", label: "Jump / Hyper-Jump", note: "Pair with Flux for high leap" },
      { id: "fluxToggle", label: "Flux Surge", note: "Toggle speed boost (Shift also holds)" },
      { id: "skill1", label: "Hero Skill 1", note: "Unique Flux tactical skill (Lv 1)" },
      { id: "skill2", label: "Hero Skill 2", note: "Unique Flux signature skill (Unlocks Lv 2)" },
      { id: "ult", label: "Hero Ultimate", note: "Hero superpower at 100%" },
      { id: "camera", label: "Switch View", note: "3P Chase \xB7 POV \xB7 Broadcast \xB7 Sky" },
      { id: "switchPlayer", label: "Switch Player", note: "Take nearest teammate (offline)" }
    ]);
    ACTION_IDS = ACTION_DEFS.map((a) => a.id);
    MOVE_ACTION_IDS = ["moveUp", "moveDown", "moveLeft", "moveRight"];
    SPECIAL_LABELS = {
      ArrowUp: "\u2191",
      ArrowDown: "\u2193",
      ArrowLeft: "\u2190",
      ArrowRight: "\u2192",
      Space: "Space",
      Tab: "Tab",
      Enter: "Enter",
      NumpadEnter: "NumEnter",
      Backspace: "Bksp",
      Delete: "Del",
      Escape: "Esc",
      ShiftLeft: "L-Shift",
      ShiftRight: "R-Shift",
      ControlLeft: "L-Ctrl",
      ControlRight: "R-Ctrl",
      AltLeft: "L-Alt",
      AltRight: "R-Alt",
      MetaLeft: "L-Meta",
      MetaRight: "R-Meta",
      BracketLeft: "[",
      BracketRight: "]",
      Semicolon: ";",
      Quote: "'",
      Comma: ",",
      Period: ".",
      Slash: "/",
      Backslash: "\\",
      Minus: "-",
      Equal: "=",
      Backquote: "`",
      CapsLock: "Caps"
    };
    KeybindStore = class {
      constructor(storage = getDefaultStorage()) {
        this._storage = storage;
        this._map = { ...KEYBIND_PRESETS.arrows };
        this._load();
      }
      _load() {
        if (!this._storage) return;
        try {
          const raw = this._storage.getItem(STORAGE_KEY);
          if (!raw) return;
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== "object") return;
          const candidate = { ...KEYBIND_PRESETS.arrows };
          const used = /* @__PURE__ */ new Set();
          let valid = true;
          for (const id of ACTION_IDS) {
            const code = parsed[id];
            if (typeof code === "string" && code.length > 0 && code !== "Escape") {
              candidate[id] = code;
            }
          }
          for (const id of ACTION_IDS) {
            if (used.has(candidate[id])) {
              valid = false;
              break;
            }
            used.add(candidate[id]);
          }
          if (valid) this._map = candidate;
        } catch {
        }
      }
      _save() {
        if (!this._storage) return;
        try {
          this._storage.setItem(STORAGE_KEY, JSON.stringify(this._map));
        } catch {
        }
      }
      get(action) {
        return this._map[action] || KEYBIND_PRESETS.arrows[action] || "";
      }
      getAll() {
        return { ...this._map };
      }
      matches(action, code) {
        return Boolean(code) && this._map[action] === code;
      }
      isMoveKey(code) {
        if (!code) return false;
        for (const id of MOVE_ACTION_IDS) {
          if (this._map[id] === code) return true;
        }
        return false;
      }
      rebind(action, newCode) {
        if (!ACTION_IDS.includes(action)) return { ok: false, reason: "unknown_action" };
        if (typeof newCode !== "string" || !newCode || newCode === "Escape") {
          return { ok: false, reason: "rejected_code" };
        }
        const prevCode = this._map[action];
        if (prevCode === newCode) {
          return { ok: true, swappedAction: null, code: newCode };
        }
        let swappedAction = null;
        for (const id of ACTION_IDS) {
          if (id !== action && this._map[id] === newCode) {
            this._map[id] = prevCode;
            swappedAction = id;
            break;
          }
        }
        this._map[action] = newCode;
        this._save();
        return { ok: true, swappedAction, code: newCode };
      }
      applyPreset(name) {
        const preset = KEYBIND_PRESETS[name];
        if (!preset) return false;
        this._map = { ...preset };
        this._save();
        return true;
      }
      reset() {
        return this.applyPreset("arrows");
      }
      presetName() {
        for (const name of ["arrows", "wasd"]) {
          const p = KEYBIND_PRESETS[name];
          if (ACTION_IDS.every((id) => this._map[id] === p[id])) return name;
        }
        return "custom";
      }
    };
  }
});

// ../../ref/games/games/league-of-football/src/music.js
var music_exports = {};
__export(music_exports, {
  MUSIC_STING: () => MUSIC_STING,
  MUSIC_TRACKS: () => MUSIC_TRACKS,
  MusicDirector: () => MusicDirector
});
function storedVolume() {
  try {
    const raw = localStorage.getItem(VOLUME_KEY);
    if (raw === null) return DEFAULT_VOLUME;
    const v = Number(raw);
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}
var PAD, MUSIC_TRACKS, MUSIC_STING, VOLUME_KEY, DEFAULT_VOLUME, CROSSFADE_S, PAUSED_FACTOR, GOAL_DUCK, GOAL_DUCK_HOLD_S, MusicDirector;
var init_music = __esm({
  "../../ref/games/games/league-of-football/src/music.js"() {
    PAD = 0.5;
    MUSIC_TRACKS = {
      menu: { url: "./assets/music/gf_menu.mp3", loopSeconds: 44.35634920634921, startAt: 25.45, level: 0.42 },
      match: { url: "./assets/music/gf_match.mp3", loopSeconds: 39.37680272108844, startAt: 0, level: 0.34 }
    };
    MUSIC_STING = { url: "./assets/music/gf_sting.mp3", level: 0.62 };
    VOLUME_KEY = "gf.music.volume";
    DEFAULT_VOLUME = 0.7;
    CROSSFADE_S = 1.4;
    PAUSED_FACTOR = 0.55;
    GOAL_DUCK = 0.2;
    GOAL_DUCK_HOLD_S = 3.2;
    MusicDirector = class {
      constructor(audio) {
        this.audio = audio;
        this.volume = storedVolume();
        this.bus = null;
        this.buffers = /* @__PURE__ */ new Map();
        this._pending = /* @__PURE__ */ new Map();
        this.scene = "off";
        this.paused = false;
        this.playing = null;
        this._sceneOf = null;
        this._timer = null;
        this.stingCount = 0;
      }
      get ctx() {
        return this.audio.ctx;
      }
      start() {
        const ctx = this.ctx;
        if (!ctx || this.bus) return;
        this.bus = ctx.createGain();
        this.bus.gain.value = this.volume;
        this.duck = ctx.createGain();
        this.bus.connect(this.duck).connect(this.audio._busOut);
        this._load("menu");
        this._load("sting");
        this._apply();
      }
      follow(sceneOf) {
        this._sceneOf = sceneOf;
        if (this._timer || typeof setInterval === "undefined") return;
        this._timer = setInterval(() => this._poll(), 250);
        if (typeof document !== "undefined") {
          document.addEventListener("visibilitychange", () => this._poll());
        }
      }
      setVolume(v) {
        this.volume = Math.max(0, Math.min(1, Number(v) || 0));
        try {
          localStorage.setItem(VOLUME_KEY, String(this.volume));
        } catch {
        }
        if (this.bus) this.bus.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
        return this.volume;
      }
      goal() {
        const ctx = this.ctx;
        if (!ctx || !this.bus) return;
        const now = ctx.currentTime;
        const g = this.duck.gain;
        g.cancelScheduledValues(now);
        g.setTargetAtTime(GOAL_DUCK, now, 0.05);
        g.setTargetAtTime(1, now + GOAL_DUCK_HOLD_S, 0.6);
        const buf = this.buffers.get("sting");
        if (!buf) return;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const gain = ctx.createGain();
        gain.gain.value = MUSIC_STING.level;
        src.connect(gain).connect(this.bus);
        src.start(now);
        this.stingCount += 1;
      }
      _poll() {
        if (!this._sceneOf) return;
        const hidden = typeof document !== "undefined" && document.hidden;
        let want;
        try {
          want = hidden ? { scene: "off", paused: false } : this._sceneOf();
        } catch {
          return;
        }
        if (want.scene === this.scene && !!want.paused === this.paused) return;
        this.scene = want.scene;
        this.paused = !!want.paused;
        this._apply();
      }
      _apply() {
        const ctx = this.ctx;
        if (!ctx || !this.bus) return;
        const name = this.scene in MUSIC_TRACKS ? this.scene : null;
        if (this.playing && this.playing.name !== name) this._fadeOut(this.playing);
        if (this.playing && this.playing.name === name) {
          this._level(this.playing);
          return;
        }
        this.playing = null;
        if (!name) return;
        const buf = this.buffers.get(name);
        if (!buf) {
          this._load(name).then((loaded) => {
            if (loaded) this._apply();
          });
          return;
        }
        const track = MUSIC_TRACKS[name];
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.loopStart = PAD;
        src.loopEnd = Math.min(buf.duration, PAD + track.loopSeconds);
        const gain = ctx.createGain();
        gain.gain.value = 1e-4;
        src.connect(gain).connect(this.bus);
        src.start(ctx.currentTime, PAD + track.startAt);
        this.playing = { name, src, gain };
        this._level(this.playing);
        if (name === "menu") this._load("match");
      }
      _level(p) {
        const target = MUSIC_TRACKS[p.name].level * (this.paused ? PAUSED_FACTOR : 1);
        const now = this.ctx.currentTime;
        p.gain.gain.cancelScheduledValues(now);
        p.gain.gain.setTargetAtTime(target, now, CROSSFADE_S / 4);
      }
      _fadeOut(p) {
        const now = this.ctx.currentTime;
        p.gain.gain.cancelScheduledValues(now);
        p.gain.gain.setTargetAtTime(1e-4, now, CROSSFADE_S / 5);
        try {
          p.src.stop(now + CROSSFADE_S + 0.2);
        } catch {
        }
      }
      _load(name) {
        if (this.buffers.has(name)) return Promise.resolve(this.buffers.get(name));
        if (this._pending.has(name)) return this._pending.get(name);
        const url = name === "sting" ? MUSIC_STING.url : MUSIC_TRACKS[name].url;
        const job = fetch(url).then((r) => {
          if (!r.ok) throw new Error(`${r.status} ${url}`);
          return r.arrayBuffer();
        }).then((bytes) => new Promise((resolve, reject) => this.ctx.decodeAudioData(bytes, resolve, reject))).then((buf) => {
          this.buffers.set(name, buf);
          return buf;
        }).catch((err) => {
          console.warn("[music] not loaded:", name, err && err.message ? err.message : err);
          this._pending.delete(name);
          return null;
        });
        this._pending.set(name, job);
        return job;
      }
      get debug() {
        return {
          scene: this.scene,
          paused: this.paused,
          playing: this.playing ? this.playing.name : null,
          volume: this.volume,
          loaded: [...this.buffers.keys()],
          stings: this.stingCount,
          ctxState: this.ctx ? this.ctx.state : "none"
        };
      }
    };
  }
});

// ../../ref/games/games/league-of-football/src/fifaControls.js
var fifaControls_exports = {};
__export(fifaControls_exports, {
  ACTION_PRIORITY: () => ACTION_PRIORITY,
  ActionInputBuffer: () => ActionInputBuffer,
  FIFA_CONTROL_CONFIG: () => FIFA_CONTROL_CONFIG,
  canAcquireBallByTouch: () => canAcquireBallByTouch,
  computeChaseSteerTarget: () => computeChaseSteerTarget,
  computeDeterministicShotPlan: () => computeDeterministicShotPlan,
  computeHeaderStrike: () => computeHeaderStrike,
  computeLocomotionGaitAndScale: () => computeLocomotionGaitAndScale,
  computeLoftedShotPlan: () => computeLoftedShotPlan,
  evaluateAttackInjury: () => evaluateAttackInjury,
  evaluatePhysicalBootContact: () => evaluatePhysicalBootContact,
  selectDeterministicPassTarget: () => selectDeterministicPassTarget,
  stepBehindPlayerSteering: () => stepBehindPlayerSteering,
  stepCameraRelativeMovement: () => stepCameraRelativeMovement,
  stepFifaGroundVelocity: () => stepFifaGroundVelocity,
  stepFirstPersonSteering: () => stepFirstPersonSteering,
  stepGravitationalOwnedBall: () => stepGravitationalOwnedBall,
  stepRobloxFirstPersonMovement: () => stepRobloxFirstPersonMovement
});
function wrapAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}
function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
function computeLocomotionGaitAndScale(speedMps) {
  const cfg = FIFA_CONTROL_CONFIG;
  const spd = Math.max(0, Number.isFinite(speedMps) ? speedMps : 0);
  if (spd < cfg.idleSpeedMax) {
    return { gait: "idle", timeScale: 1 };
  }
  if (spd < cfg.walkSpeedMax) {
    return {
      gait: "walk",
      timeScale: clamp(spd / cfg.somaWalkNativeSpeed, 0.5, 2)
    };
  }
  return {
    gait: "run",
    timeScale: clamp(spd / cfg.somaRunNativeSpeed, 0.72, 2.35)
  };
}
function integrateMomentumVelocity({
  vx,
  vz,
  dirX,
  dirZ,
  hasInput,
  targetSpd,
  powerActive,
  turnAgilityMul,
  airborne,
  dt
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  let nvx = vx;
  let nvz = vz;
  if (airborne) {
    const airDrag = Math.exp(-dt * cfg.airHorizDrag);
    nvx *= airDrag;
    nvz *= airDrag;
    if (hasInput && targetSpd > 0.05) {
      const airRate = cfg.airControlAccel * Math.max(0.85, turnAgilityMul);
      const tvx = dirX * targetSpd;
      const tvz = dirZ * targetSpd;
      const maxDelta = airRate * dt;
      const dvx = tvx - nvx;
      const dvz = tvz - nvz;
      const dMag = Math.hypot(dvx, dvz);
      if (dMag > 1e-5) {
        const step = Math.min(dMag, maxDelta);
        nvx += dvx / dMag * step;
        nvz += dvz / dMag * step;
      }
    }
    return { vx: nvx, vz: nvz };
  }
  if (hasInput) {
    const curSpd = Math.hypot(vx, vz);
    const tvx = dirX * targetSpd;
    const tvz = dirZ * targetSpd;
    let rate = powerActive ? cfg.accelDash : cfg.accelNormal;
    if (curSpd > 0.8) {
      const align = (vx * dirX + vz * dirZ) / curSpd;
      if (align < -0.15) {
        rate = cfg.reverseBrake;
      } else if (align < 0.72) {
        const cutT = (0.72 - align) / 0.87;
        rate = rate * (1 - cutT) + cfg.lateralGrip * cutT;
      }
    }
    rate *= Math.max(0.88, Math.min(1.35, turnAgilityMul));
    const blend = 1 - Math.exp(-dt * rate);
    nvx = vx + (tvx - vx) * blend;
    nvz = vz + (tvz - vz) * blend;
  } else {
    const decel = Math.exp(-dt * cfg.stopDecel);
    nvx = vx * decel;
    nvz = vz * decel;
    if (Math.hypot(nvx, nvz) < cfg.stopSnapSpeed) {
      nvx = 0;
      nvz = 0;
    }
  }
  return { vx: nvx, vz: nvz };
}
function stepCameraRelativeMovement({
  vx,
  vz,
  facingX,
  facingZ,
  camYaw,
  // live camera forward yaw: forward = (sin(camYaw), cos(camYaw))
  forwardIn = 0,
  // [-1, +1] ArrowUp=+1, ArrowDown=-1, touchJoy.y
  rightIn = 0,
  // [-1, +1] ArrowRight=+1, ArrowLeft=-1, touchJoy.x
  powerActive = false,
  speedMul = 1,
  turnAgilityMul = 1,
  airborne = false,
  dt = 1 / 120
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  const fi = clamp(forwardIn, -1, 1);
  const ri = clamp(rightIn, -1, 1);
  const mag = Math.hypot(fi, ri);
  let nfx = facingX;
  let nfz = facingZ;
  let yawRate = 0;
  let dirX = 0;
  let dirZ = 0;
  let targetSpd = 0;
  const hasInput = mag > 0.04;
  if (hasInput) {
    const camFwdX = Math.sin(camYaw);
    const camFwdZ = Math.cos(camYaw);
    const camRightX = -Math.cos(camYaw);
    const camRightZ = Math.sin(camYaw);
    dirX = camFwdX * fi + camRightX * ri;
    dirZ = camFwdZ * fi + camRightZ * ri;
    const dLen = Math.hypot(dirX, dirZ) || 1;
    dirX /= dLen;
    dirZ /= dLen;
    const throttle = Math.min(1, mag);
    targetSpd = (powerActive ? cfg.phaseDashSpeed : cfg.normalRunSpeed) * speedMul * throttle;
    const curYaw = Math.atan2(facingX, facingZ);
    const wantYaw = Math.atan2(dirX, dirZ);
    let yawDiff = wrapAngle(wantYaw - curYaw);
    if (Math.abs(Math.abs(yawDiff) - Math.PI) < 0.01) yawDiff = Math.PI - 0.01;
    const turnAlpha = 1 - Math.exp(-dt * (airborne ? 6 : 14.5) * turnAgilityMul);
    const stepYaw = yawDiff * turnAlpha;
    const nextYaw = wrapAngle(curYaw + stepYaw);
    yawRate = dt > 1e-5 ? stepYaw / dt : 0;
    nfx = Math.sin(nextYaw);
    nfz = Math.cos(nextYaw);
  }
  const velNext = integrateMomentumVelocity({
    vx,
    vz,
    dirX,
    dirZ,
    hasInput,
    targetSpd,
    powerActive,
    turnAgilityMul,
    airborne,
    dt
  });
  const nextSpd = Math.hypot(velNext.vx, velNext.vz);
  const bodyLeanRoll = airborne ? 0 : clamp(-nextSpd * yawRate * 85e-4, -0.32, 0.32);
  return {
    vx: velNext.vx,
    vz: velNext.vz,
    facingX: nfx,
    facingZ: nfz,
    yaw: Math.atan2(nfx, nfz),
    bodyLeanRoll,
    runningStraightBack: fi < -0.5 && Math.abs(ri) < 0.2,
    turning: Math.abs(ri) > 0.05
  };
}
function stepRobloxFirstPersonMovement({
  vx,
  vz,
  camYaw,
  forwardIn = 0,
  // [-1, +1] W/ArrowUp=+1, S/ArrowDown=-1
  rightIn = 0,
  // [-1, +1] D/ArrowRight=+1, A/ArrowLeft=-1
  powerActive = false,
  speedMul = 1,
  turnAgilityMul = 1,
  airborne = false,
  dt = 1 / 120
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  const fi = clamp(forwardIn, -1, 1);
  const ri = clamp(rightIn, -1, 1);
  const mag = Math.hypot(fi, ri);
  const camFwdX = Math.sin(camYaw);
  const camFwdZ = Math.cos(camYaw);
  const camRightX = -Math.cos(camYaw);
  const camRightZ = Math.sin(camYaw);
  let dirX = 0;
  let dirZ = 0;
  let targetSpd = 0;
  const hasInput = mag > 0.04;
  if (hasInput) {
    dirX = camFwdX * fi + camRightX * ri;
    dirZ = camFwdZ * fi + camRightZ * ri;
    const dLen = Math.hypot(dirX, dirZ) || 1;
    dirX /= dLen;
    dirZ /= dLen;
    const throttle = Math.min(1, mag);
    const baseMax = powerActive ? cfg.phaseDashSpeed : cfg.normalRunSpeed;
    const backPenalty = fi < -0.25 && Math.abs(ri) < 0.35 ? 0.68 : 1;
    targetSpd = baseMax * speedMul * throttle * backPenalty;
  }
  const velNext = integrateMomentumVelocity({
    vx,
    vz,
    dirX,
    dirZ,
    hasInput,
    targetSpd,
    powerActive,
    turnAgilityMul,
    airborne,
    dt
  });
  return {
    vx: velNext.vx,
    vz: velNext.vz,
    facingX: camFwdX,
    facingZ: camFwdZ,
    yaw: camYaw,
    bodyLeanRoll: airborne ? 0 : clamp(-ri * 0.14, -0.2, 0.2),
    backpedaling: fi < -0.25,
    turning: Math.abs(ri) > 0.04
  };
}
function stepFirstPersonSteering({
  vx,
  vz,
  facingX,
  facingZ,
  throttle = 0,
  // [-1, +1]
  turn = 0,
  // [-1, +1], +1 = right, -1 = left
  powerActive = false,
  speedMul = 1,
  turnAgilityMul = 1,
  dt = 1 / 120
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  const th = clamp(throttle, -1, 1);
  const tr = clamp(turn, -1, 1);
  const curYaw = Math.atan2(facingX, facingZ);
  const fpTurnRate = 2.05 * turnAgilityMul;
  const nextYaw = Math.abs(tr) > 0.02 ? wrapAngle(curYaw - tr * fpTurnRate * dt) : curYaw;
  const nfx = Math.sin(nextYaw);
  const nfz = Math.cos(nextYaw);
  const rgtX = -nfz;
  const rgtZ = nfx;
  let nvx = vx;
  let nvz = vz;
  if (th > 0.04) {
    const targetSpd = (powerActive ? cfg.phaseDashSpeed : cfg.normalRunSpeed) * speedMul * th;
    const tvx = nfx * targetSpd;
    const tvz = nfz * targetSpd;
    const blend = 1 - Math.exp(-dt * (powerActive ? cfg.accelDash : cfg.accelNormal));
    nvx = vx + (tvx - vx) * blend;
    nvz = vz + (tvz - vz) * blend;
  } else if (th < -0.04) {
    const targetSpd = cfg.backpedalSpeed * -th;
    const tvx = -nfx * targetSpd;
    const tvz = -nfz * targetSpd;
    const blend = 1 - Math.exp(-dt * cfg.accelNormal);
    nvx = vx + (tvx - vx) * blend;
    nvz = vz + (tvz - vz) * blend;
  } else if (Math.abs(tr) > 0.04) {
    const turnMoveSpd = (powerActive ? 6.4 : 3.6) * Math.min(1, Math.abs(tr));
    let dirX = nfx * 0.72 + rgtX * Math.sign(tr) * 0.69;
    let dirZ = nfz * 0.72 + rgtZ * Math.sign(tr) * 0.69;
    const dLen = Math.hypot(dirX, dirZ) || 1;
    dirX /= dLen;
    dirZ /= dLen;
    const blend = 1 - Math.exp(-dt * cfg.accelNormal);
    nvx = vx + (dirX * turnMoveSpd - vx) * blend;
    nvz = vz + (dirZ * turnMoveSpd - vz) * blend;
  } else {
    const decel = Math.exp(-dt * cfg.stopDecel);
    nvx = vx * decel;
    nvz = vz * decel;
    if (Math.hypot(nvx, nvz) < cfg.stopSnapSpeed) {
      nvx = 0;
      nvz = 0;
    }
  }
  return {
    vx: nvx,
    vz: nvz,
    facingX: nfx,
    facingZ: nfz,
    yaw: nextYaw,
    backpedaling: th < -0.04,
    turning: Math.abs(tr) > 0.02
  };
}
function stepBehindPlayerSteering(opts) {
  return stepFirstPersonSteering(opts);
}
function stepFifaGroundVelocity({
  vx,
  vz,
  facingX,
  facingZ,
  inputDir,
  powerActive = false,
  dt = 1 / 120
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  let nvx = vx;
  let nvz = vz;
  let nfx = facingX;
  let nfz = facingZ;
  if (inputDir && (inputDir.x !== 0 || inputDir.z !== 0)) {
    const iLen = Math.hypot(inputDir.x, inputDir.z) || 1;
    const ix = inputDir.x / iLen;
    const iz = inputDir.z / iLen;
    const targetSpd = powerActive ? cfg.phaseDashSpeed : cfg.normalRunSpeed;
    const tvx = ix * targetSpd;
    const tvz = iz * targetSpd;
    const accelRate = powerActive ? cfg.accelDash : cfg.accelNormal;
    const blend = 1 - Math.exp(-dt * accelRate);
    nvx = vx + (tvx - vx) * blend;
    nvz = vz + (tvz - vz) * blend;
    const curYaw = Math.atan2(facingX, facingZ);
    const wantYaw = Math.atan2(ix, iz);
    let yawDiff = wrapAngle(wantYaw - curYaw);
    if (Math.abs(Math.abs(yawDiff) - Math.PI) < 0.01) yawDiff = Math.PI - 0.01;
    const nextYaw = wrapAngle(curYaw + yawDiff * (1 - Math.exp(-dt * 18)));
    nfx = Math.sin(nextYaw);
    nfz = Math.cos(nextYaw);
  } else {
    const decel = Math.exp(-dt * cfg.stopDecel);
    nvx = vx * decel;
    nvz = vz * decel;
    if (Math.hypot(nvx, nvz) < cfg.stopSnapSpeed) {
      nvx = 0;
      nvz = 0;
    }
  }
  return { vx: nvx, vz: nvz, facingX: nfx, facingZ: nfz };
}
function canAcquireBallByTouch({
  playerPos,
  ballPos,
  ballVel = { x: 0, z: 0 },
  possessionLockTimer = 0,
  stunCooldown = 0
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  if (possessionLockTimer > 0 || stunCooldown > 0) return false;
  const ballY = ballPos.y ?? 0.165;
  if (ballY > cfg.acquireTouchMaxBallY) return false;
  const dist = Math.hypot(ballPos.x - playerPos.x, ballPos.z - playerPos.z);
  if (dist > cfg.acquireTouchMaxDist) return false;
  const bSpd = Math.hypot(ballVel.x || 0, ballVel.z || 0);
  if (bSpd > 16.5) return false;
  return true;
}
function stepGravitationalOwnedBall({
  carrierPos,
  carrierVel,
  carrierFacing,
  carrierJumpY = 0,
  ballPos,
  ballVel,
  ballRadius = 0.165,
  powerActive = false,
  firstPersonCarrier = false,
  pitch = { halfW: 19, halfL: 26 },
  dt = 1 / 60
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  const fLen = Math.hypot(carrierFacing.x, carrierFacing.z) || 1;
  const fx = carrierFacing.x / fLen;
  const fz = carrierFacing.z / fLen;
  const carrierSpd = Math.hypot(carrierVel?.x || 0, carrierVel?.z || 0);
  const sprintFrac = clamp(carrierSpd / 9.5, 0, 1);
  const lead = firstPersonCarrier ? cfg.dribbleLeadFirstPerson : cfg.dribbleLeadNormal + sprintFrac * (cfg.dribbleLeadPower - cfg.dribbleLeadNormal);
  const maxPitchX = (pitch?.halfW ?? 19) - ballRadius;
  const maxPitchZ = (pitch?.halfL ?? 26) - ballRadius;
  const targetX = clamp(carrierPos.x + fx * lead, -maxPitchX, maxPitchX);
  const targetZ = clamp(carrierPos.z + fz * lead, -maxPitchZ, maxPitchZ);
  const isAirborne = carrierJumpY > 0.08;
  const targetY = isAirborne ? Math.max(ballRadius + 0.35, carrierJumpY + 0.65) : ballRadius;
  const errX = targetX - ballPos.x;
  const errZ = targetZ - ballPos.z;
  const errY = targetY - (ballPos.y ?? ballRadius);
  const alphaH = 1 - Math.exp(-dt * 18);
  let stepX = errX * alphaH;
  let stepZ = errZ * alphaH;
  const stepLen = Math.hypot(stepX, stepZ);
  const maxStep = Math.min(0.52, Math.max(0.18, carrierSpd * dt + 0.14));
  if (stepLen > maxStep) {
    const sc = maxStep / stepLen;
    stepX *= sc;
    stepZ *= sc;
  }
  let outX = ballPos.x + stepX;
  let outZ = ballPos.z + stepZ;
  let nvx = carrierVel.x || 0;
  let nvz = carrierVel.z || 0;
  let nvy = 0;
  let outY = ballPos.y ?? ballRadius;
  if (isAirborne || outY > ballRadius + 0.04) {
    const alphaY = 1 - Math.exp(-dt * 18);
    const prevY = outY;
    outY = Math.max(ballRadius, outY + errY * alphaY);
    nvy = dt > 1e-5 ? clamp((outY - prevY) / dt, -14, 16) : 0;
  } else {
    outY = ballRadius;
  }
  const maxTether = firstPersonCarrier ? Math.max(1.18, lead + 0.14) : Math.max(cfg.ownedMaxCarrierDist ?? 0.96, lead + 0.12);
  const cDx = outX - carrierPos.x;
  const cDz = outZ - carrierPos.z;
  const cDist = Math.hypot(cDx, cDz);
  if (cDist > maxTether) {
    const sc = maxTether / cDist;
    outX = carrierPos.x + cDx * sc;
    outZ = carrierPos.z + cDz * sc;
  }
  const sepDx = outX - carrierPos.x;
  const sepDz = outZ - carrierPos.z;
  const sepD = Math.hypot(sepDx, sepDz);
  const minSep = Math.max(cfg.bootContactMinSep, 0.3 + ballRadius);
  if (sepD < minSep) {
    const nx = sepD > 1e-4 ? sepDx / sepD : fx;
    const nz = sepD > 1e-4 ? sepDz / sepD : fz;
    outX = carrierPos.x + nx * minSep;
    outZ = carrierPos.z + nz * minSep;
  }
  outX = clamp(outX, -maxPitchX, maxPitchX);
  outZ = clamp(outZ, -maxPitchZ, maxPitchZ);
  if (Math.hypot(nvx, nvz) < Math.hypot(carrierVel.x || 0, carrierVel.z || 0) * 0.65) {
    nvx = carrierVel.x || 0;
    nvz = carrierVel.z || 0;
  }
  return {
    x: outX,
    y: outY,
    z: outZ,
    vx: nvx,
    vy: nvy,
    vz: nvz,
    airborneAura: isAirborne
  };
}
function computeLoftedShotPlan({
  ballPos,
  aimDir,
  charge = 0.55,
  powerActive = false,
  energy = 0,
  pitch = { halfW: 19, halfL: 26, goalHalfW: 3.2, northGoalZ: -26 }
}) {
  const c = clamp(charge, 0.15, 1);
  const flux = powerActive && energy >= 12;
  const goalZ = pitch?.northGoalZ ?? -26;
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const aLen = Math.hypot(aimDir?.x || 0, aimDir?.z || 0);
  const ax = aLen > 1e-4 ? aimDir.x / aLen : 0;
  const az = aLen > 1e-4 ? aimDir.z / aLen : -1;
  let targetX;
  let targetZ;
  if (az < 0.25) {
    targetX = clamp(ax * (goalHalfW * 0.85) + ballPos.x * 0.14, -(goalHalfW - 0.55), goalHalfW - 0.55);
    targetZ = goalZ - 0.6;
  } else {
    targetX = clamp(ballPos.x + ax * 16, -(pitch.halfW - 1.2), pitch.halfW - 1.2);
    targetZ = clamp(ballPos.z + az * 16, -(pitch.halfL - 1.2), pitch.halfL - 1.2);
  }
  const speed = (14 + c * 7) * (flux ? 1.08 : 1);
  const lift = 8.5 + c * 4;
  return {
    targetX,
    targetZ,
    speed: clamp(speed, 14, 22.5),
    lift: clamp(lift, 8.5, 12.5),
    power: 1.55 + c * 0.55,
    flux
  };
}
function evaluateAttackInjury({
  impactSpeed = 0,
  attackerPowerActive = false,
  attackerFacing = { x: 0, z: -1 },
  victimFacing = { x: 0, z: -1 },
  isSlideAttack = true
}) {
  const afLen = Math.hypot(attackerFacing.x || 0, attackerFacing.z || 0) || 1;
  const vfLen = Math.hypot(victimFacing.x || 0, victimFacing.z || 0) || 1;
  const fromBehindDot = (attackerFacing.x || 0) / afLen * ((victimFacing.x || 0) / vfLen) + (attackerFacing.z || 0) / afLen * ((victimFacing.z || 0) / vfLen);
  const injured = isSlideAttack && (impactSpeed >= 6.2 || attackerPowerActive || fromBehindDot > 0.35);
  return {
    injured,
    injuredDurationSec: injured ? 3.2 : 0,
    stunDurationSec: injured ? 3.2 : 1.15,
    fromBehindDot
  };
}
function computeChaseSteerTarget({
  activePos,
  carrier = null,
  ballPos
}) {
  const tx = carrier ? carrier.x : ballPos.x;
  const tz = carrier ? carrier.z : ballPos.z;
  const dx = tx - activePos.x;
  const dz = tz - activePos.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-4) return { dirX: 0, dirZ: -1, dist: 0, targetX: tx, targetZ: tz };
  return { dirX: dx / dist, dirZ: dz / dist, dist, targetX: tx, targetZ: tz };
}
function computeHeaderStrike({
  playerPos,
  playerFacing = { x: 0, z: -1 },
  ballPos,
  team = "blue",
  keeperX = 0,
  powerActive = false,
  jumpHeight = 0,
  pitch = { halfL: 26, goalHalfW: 3.2, northGoalZ: -26, southGoalZ: 26 }
}) {
  const goalZ = team === "blue" ? pitch?.northGoalZ ?? -26 : pitch?.southGoalZ ?? 26;
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const headY = jumpHeight + 1.52;
  const dist3D = Math.hypot(ballPos.x - playerPos.x, (ballPos.y - headY) * 0.72, ballPos.z - playerPos.z);
  const horizDist = Math.hypot(ballPos.x - playerPos.x, ballPos.z - playerPos.z);
  const eligible = ballPos.y >= 1.1 && (jumpHeight >= 0.2 || ballPos.y >= 1.35) && horizDist <= 1.55 && dist3D <= 1.85;
  if (!eligible) return { eligible: false };
  const aimCornerX = keeperX >= 0 ? -(goalHalfW - 0.65) : goalHalfW - 0.65;
  const targetX = clamp(aimCornerX + (playerFacing.x || 0) * 0.45, -(goalHalfW - 0.5), goalHalfW - 0.5);
  const targetY = powerActive ? 1.85 : 1.55;
  const dx = targetX - ballPos.x;
  const dz = goalZ - ballPos.z;
  const horizRange = Math.max(2, Math.hypot(dx, dz));
  const dirX = dx / horizRange;
  const dirZ = dz / horizRange;
  const speed = powerActive ? clamp(21.5 + horizRange * 0.16, 19, 25.5) : clamp(14.5 + horizRange * 0.14, 13.5, 18);
  const flightT = horizRange / speed;
  const g = FIFA_CONTROL_CONFIG.ballGravity;
  const lift = clamp((targetY - ballPos.y + 0.5 * g * flightT * flightT) / Math.max(0.18, flightT), -3.5, 6.2);
  return {
    eligible: true,
    flux: !!powerActive,
    targetX,
    targetY,
    targetZ: goalZ,
    vx: dirX * speed,
    vy: lift,
    vz: dirZ * speed,
    speed,
    lift
  };
}
function evaluatePhysicalBootContact({
  playerPos,
  ballPos,
  ballVel
}) {
  const ok = canAcquireBallByTouch({ playerPos, ballPos, ballVel });
  return {
    touched: ok,
    impulseApplied: false,
    x: ballPos.x,
    z: ballPos.z,
    vx: ballVel.x,
    vz: ballVel.z
  };
}
function selectDeterministicPassTarget({
  passerPos,
  aimDir,
  teammates = []
}) {
  if (!teammates.length) return null;
  const ax = aimDir.x;
  const az = aimDir.z;
  const aLen = Math.hypot(ax, az) || 1;
  const ux = ax / aLen;
  const uz = az / aLen;
  let best = null;
  let bestScore = -1e9;
  for (const mate of teammates) {
    const dx = mate.x - passerPos.x;
    const dz = mate.z - passerPos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.6) continue;
    const align = (dx * ux + dz * uz) / dist;
    const roleBonus = mate.role === "keeper" ? -0.55 : 0.25;
    const distScore = -Math.abs(dist - 9.5) * 0.035;
    const score = align * 3.4 + roleBonus + distScore;
    if (score > bestScore) {
      bestScore = score;
      best = { mate, align, dist };
    }
  }
  if (!best || best.align < 0.15) return null;
  return best.mate;
}
function computeDeterministicShotPlan({
  ballPos,
  aimDir,
  charge = 0.5,
  mode = "shoot",
  powerActive = false,
  energy = 100,
  pitch = { goalHalfW: 3.2, northGoalZ: -26, halfW: 19, halfL: 26 }
}) {
  const goalHalfW = pitch.goalHalfW ?? 3.2;
  const northGoalZ = pitch.northGoalZ ?? -26;
  const c = clamp(charge, 0, 1);
  const ux = aimDir?.x ?? 0;
  const uz = aimDir?.z ?? -1;
  const toGoalX = 0 - ballPos.x;
  const toGoalZ = northGoalZ - ballPos.z;
  const toGoalDist = Math.hypot(toGoalX, toGoalZ) || 1;
  const gx = toGoalX / toGoalDist;
  const gz = toGoalZ / toGoalDist;
  const goalAlign = ux * gx + uz * gz;
  let targetX;
  let targetZ;
  if (mode === "aerial" || goalAlign >= 0.3) {
    const lateralBias = clamp(ux * 1.15, -1, 1);
    targetX = lateralBias * (goalHalfW * 0.84);
    targetZ = northGoalZ;
  } else {
    targetX = ballPos.x + ux * 16;
    targetZ = ballPos.z + uz * 16;
  }
  const distToTarget = Math.hypot(targetX - ballPos.x, targetZ - ballPos.z);
  const fluxBoost = powerActive && energy >= 12 && mode !== "chip";
  let speed;
  let lift;
  let power;
  if (mode === "chip") {
    const flightT = clamp(distToTarget / 10.5, 1.2, 1.85);
    speed = clamp(distToTarget / flightT, 8.8, 14.5);
    lift = 7.4 + Math.min(1.4, distToTarget * 0.04);
    power = 1.25;
  } else if (mode === "aerial") {
    speed = powerActive || energy >= 18 ? 26 + c * 4.5 : 20 + c * 3.5;
    const flightT = Math.max(0.32, distToTarget / speed);
    const targetY = 1.05 + c * 0.65;
    lift = clamp((targetY - ballPos.y + 0.5 * FIFA_CONTROL_CONFIG.ballGravity * flightT * flightT) / flightT, -8.5, 5);
    power = 1.85;
  } else if (fluxBoost) {
    speed = 23.5 + c * 6;
    lift = 1.8 + c * 2.1;
    power = 1.85;
  } else {
    speed = 16.5 + c * 9;
    lift = 0.95 + c * 2.65;
    power = 1.3 + c * 0.6;
  }
  return {
    targetX: Number(targetX.toFixed(3)),
    targetZ: Number(targetZ.toFixed(3)),
    speed: Number(speed.toFixed(2)),
    lift: Number(lift.toFixed(2)),
    power: Number(power.toFixed(2)),
    flux: fluxBoost
  };
}
var FIFA_CONTROL_CONFIG, ACTION_PRIORITY, ActionInputBuffer;
var init_fifaControls = __esm({
  "../../ref/games/games/league-of-football/src/fifaControls.js"() {
    FIFA_CONTROL_CONFIG = {
      // Grounded speeds matched cleanly to SOMA-77 gait cycles (zero ice-skating!)
      normalRunSpeed: 5.6,
      phaseDashSpeed: 10.8,
      backpedalSpeed: 2.35,
      turnRateNormal: 2.95,
      // rad/s (~169 deg/s continuous smooth turning)
      turnRatePower: 2.65,
      // rad/s while power-sprinting
      accelNormal: 18.5,
      // snappy Rocket-League initial burst
      accelDash: 21,
      lateralGrip: 11.5,
      // weighty momentum-conserving lateral cut transfer
      reverseBrake: 14.5,
      // smooth athletic braking on 180-deg cuts
      airControlAccel: 4.2,
      // subtle mid-air directional nudge while preserving launch momentum!
      airHorizDrag: 0.22,
      // true horizontal momentum conservation through jumps & aerial headers
      stopDecel: 16.5,
      // natural turf deceleration (not stiff instant-halt)
      stopSnapSpeed: 0.12,
      // SOMA-77 gait synchronization thresholds & native speeds
      idleSpeedMax: 0.2,
      walkSpeedMax: 2.5,
      somaWalkNativeSpeed: 1.13,
      somaRunNativeSpeed: 3.43,
      // Two-phase Gravitational Ball Ownership (V15):
      // (a) Acquire ONLY by real physical touch (<= 0.74 m, ball.y <= 0.62 m). NEVER pull loose ball from afar!
      // (b) Once owned by carrierId, rock-solid leading-boot tracking keeps ball clearly ahead of feet
      //     (0.68m in 3P FIFA Pro Chase so legs never block it; 1.04m in 1P so looking straight ahead
      //     shows BOTH the ball AND the North Goal!).
      acquireTouchMaxDist: 1.22,
      acquireTouchMaxBallY: 1.18,
      magnetPullRadius: 2.15,
      magnetPullMaxBallY: 1.3,
      magnetPullAccel: 11.5,
      magnetPullChaseAccel: 16,
      autoChaseStealDist: 1.18,
      dribbleLeadNormal: 0.56,
      dribbleLeadPower: 0.56,
      dribbleLeadFirstPerson: 1.04,
      ownedMaxCarrierDist: 0.96,
      bootContactMinSep: 0.44,
      opponentStealDist: 0.58,
      stealGraceSec: 0.85,
      // Strict physical kick reach (no remote telekinetic strikes!)
      immediateKickHorizMax: 1.25,
      immediateKickVertMax: 1.25,
      aerialCarryTakeoffMaxDist: 1.85,
      ballGravity: 7.2,
      // Short bounded input buffer
      bufferMaxAgeSec: 0.18
    };
    ACTION_PRIORITY = {
      reset: 100,
      switch: 95,
      aerial_strike: 85,
      tackle_block: 75,
      jump: 70,
      shoot: 65,
      chip: 60,
      pass_through: 55,
      pass_lob: 52,
      pass_short: 50
    };
    ActionInputBuffer = class {
      constructor({ maxAgeSec = FIFA_CONTROL_CONFIG.bufferMaxAgeSec } = {}) {
        this.maxAgeSec = maxAgeSec;
        this._heldCodes = /* @__PURE__ */ new Set();
        this._pending = null;
      }
      registerKeyDown(code, isRepeat = false) {
        if (isRepeat || this._heldCodes.has(code)) return false;
        this._heldCodes.add(code);
        return true;
      }
      registerKeyUp(code) {
        this._heldCodes.delete(code);
      }
      queue(kind, payload, nowSec, epoch = 0) {
        const priority = ACTION_PRIORITY[kind] ?? 40;
        if (this._pending && nowSec - this._pending.queuedAt <= this.maxAgeSec && this._pending.epoch === epoch && this._pending.priority > priority) {
          return false;
        }
        this._pending = { kind, payload: payload || {}, queuedAt: nowSec, priority, epoch };
        return true;
      }
      peek(nowSec, currentEpoch = 0) {
        if (!this._pending) return null;
        if (this._pending.epoch !== currentEpoch || nowSec - this._pending.queuedAt > this.maxAgeSec) {
          this._pending = null;
          return null;
        }
        return this._pending;
      }
      consume() {
        const p = this._pending;
        this._pending = null;
        return p;
      }
      clearBuffer() {
        this._pending = null;
      }
      clearAll() {
        this._heldCodes.clear();
        this._pending = null;
      }
    };
  }
});

// ../../ref/games/games/league-of-football/src/ultAndClash.js
var ultAndClash_exports = {};
__export(ultAndClash_exports, {
  CLASH_CONFIG: () => CLASH_CONFIG,
  HERO_ULT_META: () => HERO_ULT_META,
  ULT_CONFIG: () => ULT_CONFIG,
  addUltCharge: () => addUltCharge,
  computeHeroSkillPlan: () => computeHeroSkillPlan,
  computeHeroUltimatePlan: () => computeHeroUltimatePlan,
  evaluateContestedClash: () => evaluateContestedClash,
  getHeroUltMeta: () => getHeroUltMeta
});
function getHeroUltMeta(heroId) {
  return HERO_ULT_META[heroId] || HERO_ULT_META.kira;
}
function addUltCharge(current, delta) {
  return Math.max(0, Math.min(ULT_CONFIG.maxCharge, (current || 0) + (delta || 0)));
}
function computeHeroUltimatePlan({
  heroId = "kira",
  playerPos = { x: 0, y: 0, z: 0 },
  playerFacing = { x: 0, z: -1 },
  ballPos = { x: 0, y: 0.165, z: 0 },
  hasBall = false,
  targetGoalZ = -26
}) {
  const dxBall = ballPos.x - playerPos.x;
  const dzBall = ballPos.z - playerPos.z;
  const ballDist = Math.hypot(dxBall, dzBall);
  const goalAimX = playerPos.x >= 0 ? -1.45 : 1.45;
  const gx = goalAimX - playerPos.x;
  const gz = targetGoalZ - playerPos.z;
  const gLen = Math.hypot(gx, gz) || 1;
  const goalDirX = gx / gLen;
  const goalDirZ = gz / gLen;
  if (heroId === "nova") {
    const canFireMeteor = hasBall || ballDist <= 3.6;
    return {
      heroId: "nova",
      title: "VOID SINGULARITY!",
      mode: "void_singularity",
      colorA: "#d93bff",
      colorB: "#ff2a55",
      singularity: {
        durationSec: 1.1,
        pullRadius: 8,
        blastRadius: 8,
        knockbackSpeed: 12.5,
        stunSec: 1.6,
        inflictKnockdown: true,
        stripBallRadius: 4.8,
        canFireMeteor
      },
      shot: {
        vx: goalDirX * 42,
        vy: 4.2,
        vz: goalDirZ * 42,
        speed: 42,
        spinY: 0,
        ultTag: "nova_supernova",
        detonateOnImpact: true,
        blastRadius: 7.2,
        knockbackSpeed: 12.5,
        inflictKnockdown: true
      }
    };
  }
  if (heroId === "zane") {
    let dashDirX = goalDirX;
    let dashDirZ = goalDirZ;
    if (!hasBall && ballDist > 0.6 && ballDist < 14) {
      dashDirX = dxBall / ballDist;
      dashDirZ = dzBall / ballDist;
    } else if (Math.hypot(playerFacing.x, playerFacing.z) > 0.2) {
      const fLen = Math.hypot(playerFacing.x, playerFacing.z);
      dashDirX = playerFacing.x / fLen;
      dashDirZ = playerFacing.z / fLen;
    }
    return {
      heroId: "zane",
      title: "THUNDERSTRIKE TEMPEST!",
      mode: "overdrive",
      colorA: "#ffd84d",
      colorB: "#2de6ff",
      tempest: {
        shockRadius: 6.8,
        stunSec: 1.6,
        pillarCount: 3
      },
      overdrive: {
        durationSec: 5,
        sprintMul: 1.45,
        turnMul: 1.45,
        blinkDashSpeed: 13.5,
        dashVx: dashDirX * 13.5,
        dashVz: dashDirZ * 13.5,
        thunderStrikeSpeed: 40,
        thunderStrikeArmed: true
      }
    };
  }
  const magneticPull = hasBall || ballDist <= 4.5;
  const pullLooseRadius = 7.5;
  const curveSign = playerPos.x >= 0 ? -1 : 1;
  return {
    heroId: "kira",
    title: "CRYO-VORTEX!",
    mode: "cryo_cannon",
    colorA: "#38ebff",
    colorB: "#1b64ff",
    cryo: {
      slowRadius: 7.5,
      slowMul: 0.28,
      slowSec: 2.8,
      magneticPull,
      magneticPullRadius: pullLooseRadius
    },
    shot: magneticPull ? {
      vx: goalDirX * 39,
      vy: 4.4,
      vz: goalDirZ * 39,
      speed: 39,
      spinY: curveSign * 16,
      ultTag: "kira_cryo_cannon",
      detonateOnImpact: true,
      blastRadius: 6.2
    } : null
  };
}
function computeHeroSkillPlan({
  heroId = "kira",
  slot = 1,
  level = 1,
  playerPos = { x: 0, y: 0, z: 0 },
  playerFacing = { x: 0, z: -1 },
  ballPos = { x: 0, y: 0.165, z: 0 }
} = {}) {
  const fLen = Math.hypot(playerFacing.x || 0, playerFacing.z || 0) || 1;
  const fx = (playerFacing.x || 0) / fLen;
  const fz = (playerFacing.z || -1) / fLen;
  const lv3 = (level || 1) >= 3;
  const cdMul = lv3 ? 0.85 : 1;
  const powMul = lv3 ? 1.2 : 1;
  if (heroId === "nova") {
    if (slot === 2) {
      return {
        heroId: "nova",
        slot: 2,
        id: "rift_pull",
        title: "RIFT PULL!",
        cooldownSec: 10.5 * cdMul,
        colorA: "#ff3878",
        colorB: "#9b3bff",
        centerX: playerPos.x + fx * 3.4,
        centerZ: playerPos.z + fz * 3.4,
        radius: 6.8 * powMul,
        ballPullSpeed: 11.5 * powMul,
        rivalPullSpeed: 4.8 * powMul,
        slowSec: 2 * powMul,
        slowMul: 0.45
      };
    }
    const bdx = ballPos.x - playerPos.x;
    const bdz = ballPos.z - playerPos.z;
    const bDist = Math.hypot(bdx, bdz);
    let dirX = fx;
    let dirZ = fz;
    if (bDist > 1.2 && bDist <= 8.5 && (bdx * fx + bdz * fz) / bDist > 0.35) {
      dirX = bdx / bDist;
      dirZ = bdz / bDist;
    }
    const warpDist = Math.min(bDist > 1.2 && bDist < 5 ? bDist - 0.5 : 4.6 * powMul, 5.6);
    return {
      heroId: "nova",
      slot: 1,
      id: "void_blink",
      title: "VOID BLINK!",
      cooldownSec: 7.5 * cdMul,
      colorA: "#d93bff",
      colorB: "#ff3878",
      dirX,
      dirZ,
      warpDist,
      dashSpeed: 10.2 * powMul
    };
  }
  if (heroId === "zane") {
    if (slot === 2) {
      return {
        heroId: "zane",
        slot: 2,
        id: "arc_jolt",
        title: "ARC JOLT!",
        cooldownSec: 9.5 * cdMul,
        colorA: "#ffbe32",
        colorB: "#38e8ff",
        radius: 5.4 * powMul,
        stunSec: 1.15 * powMul,
        knockbackSpeed: 5.6 * powMul,
        armShotKind: "volt_jolt",
        armShotPowerMul: 1.22 * (lv3 ? 1.08 : 1)
      };
    }
    return {
      heroId: "zane",
      slot: 1,
      id: "volt_surge",
      title: "VOLT SURGE!",
      cooldownSec: 6.5 * cdMul,
      colorA: "#ffd84d",
      colorB: "#2de6ff",
      dirX: fx,
      dirZ: fz,
      dashSpeed: 13.8 * powMul,
      fluxGain: Math.round(28 * powMul),
      boostSec: 2.2 * powMul
    };
  }
  if (slot === 2) {
    return {
      heroId: "kira",
      slot: 2,
      id: "cryo_wave",
      title: "CRYO WAVE!",
      cooldownSec: 10 * cdMul,
      colorA: "#70f8ff",
      colorB: "#166cff",
      radius: 6 * powMul,
      pushSpeed: 5.4 * powMul,
      slowSec: 2.4 * powMul,
      slowMul: 0.42,
      armShotKind: "cryo_curve",
      armShotPowerMul: 1.18 * (lv3 ? 1.06 : 1),
      armShotSpinY: 16.5 * powMul
    };
  }
  return {
    heroId: "kira",
    slot: 1,
    id: "frost_dash",
    title: "FROST DASH!",
    cooldownSec: 7 * cdMul,
    colorA: "#38ebff",
    colorB: "#1b64ff",
    dirX: fx,
    dirZ: fz,
    dashSpeed: 12.2 * powMul,
    chillRadius: 4.8 * powMul,
    slowSec: 2.2 * powMul,
    slowMul: 0.48
  };
}
function evaluateContestedClash({
  players = [],
  ball = { x: 0, y: 0.165, z: 0, vx: 0, vy: 0, vz: 0 },
  carrierId = null,
  clashCooldown = 0,
  contestDistM = CLASH_CONFIG.contestDistM,
  minClosingSpeedMps = CLASH_CONFIG.minClosingSpeedMps
}) {
  if (clashCooldown > 0 || carrierId) return { triggered: false };
  const eligible = [];
  for (const p of players) {
    if (!p || p.role === "keeper" || p.injured) continue;
    const dx = ball.x - p.x;
    const dz = ball.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d > contestDistM || Math.abs((p.y || 0) - Math.max(0, ball.y - 0.9)) > 1.5) continue;
    const closingSpd = d > 1e-4 ? ((p.vx || 0) * dx + (p.vz || 0) * dz) / d : Math.hypot(p.vx || 0, p.vz || 0);
    eligible.push({ p, d, closingSpd });
  }
  if (eligible.length < 2) return { triggered: false };
  let bestPair = null;
  let bestSum = Infinity;
  for (let i = 0; i < eligible.length; i++) {
    for (let j = i + 1; j < eligible.length; j++) {
      const a2 = eligible[i];
      const b2 = eligible[j];
      if (a2.p.team === b2.p.team) continue;
      const bothClosing = a2.closingSpd >= minClosingSpeedMps && b2.closingSpd >= minClosingSpeedMps;
      const bothLunging = !!(a2.p.lunging && b2.p.lunging);
      if (!bothClosing && !bothLunging) continue;
      const sum = a2.d + b2.d;
      if (sum < bestSum) {
        bestSum = sum;
        bestPair = [a2.p, b2.p];
      }
    }
  }
  if (!bestPair) return { triggered: false };
  const [a, b] = bestPair;
  let nx = a.x - b.x;
  let nz = a.z - b.z;
  const sep = Math.hypot(nx, nz);
  if (sep > 1e-4) {
    nx /= sep;
    nz /= sep;
  } else {
    nx = 1;
    nz = 0;
  }
  const recoilSpd = CLASH_CONFIG.recoilSpeedMps;
  const perpX = -nz;
  const perpZ = nx;
  const popSign = a.x + b.x >= 0 ? -1 : 1;
  const aerialDuel = !!(a.aerial || b.aerial || ball.y > 0.95);
  return {
    triggered: true,
    playerAId: a.id,
    playerBId: b.id,
    clashPos: { x: ball.x, y: Math.max(0.35, ball.y), z: ball.z },
    recoilA: { vx: nx * recoilSpd, vz: nz * recoilSpd },
    recoilB: { vx: -nx * recoilSpd, vz: -nz * recoilSpd },
    ballImpulse: {
      vx: perpX * popSign * (aerialDuel ? 7.5 : 10.5),
      vy: aerialDuel ? 9.2 : 6.4,
      vz: perpZ * popSign * (aerialDuel ? 7.5 : 10.5)
    },
    hitstopSec: CLASH_CONFIG.hitstopSec,
    cooldownSec: CLASH_CONFIG.cooldownSec,
    boltCount: CLASH_CONFIG.boltCount
  };
}
var ULT_CONFIG, HERO_ULT_META, CLASH_CONFIG;
var init_ultAndClash = __esm({
  "../../ref/games/games/league-of-football/src/ultAndClash.js"() {
    ULT_CONFIG = {
      initialCharge: 85,
      maxCharge: 100,
      passivePerSec: 6,
      dribblePerSec: 12,
      passGain: 20,
      stealGain: 20,
      clashGain: 24,
      shotGain: 20
    };
    HERO_ULT_META = {
      kira: {
        heroId: "kira",
        hudLabel: "CRYO VORTEX",
        title: "CRYO-VORTEX!",
        colorA: "#38ebff",
        colorB: "#1b64ff"
      },
      nova: {
        heroId: "nova",
        hudLabel: "SINGULARITY",
        title: "VOID SINGULARITY!",
        colorA: "#d93bff",
        colorB: "#ff2a55"
      },
      zane: {
        heroId: "zane",
        hudLabel: "THUNDERSTRIKE",
        title: "THUNDERSTRIKE TEMPEST!",
        colorA: "#ffd84d",
        colorB: "#2de6ff"
      }
    };
    CLASH_CONFIG = {
      contestDistM: 0.95,
      minClosingSpeedMps: 2.2,
      cooldownSec: 1.6,
      hitstopSec: 0.045,
      recoilSpeedMps: 8.5,
      boltCount: 10
    };
  }
});

// ../../ref/games/games/league-of-football/src/physicsControls.js
var physicsControls_exports = {};
__export(physicsControls_exports, {
  BALL_GRAVITY: () => BALL_GRAVITY,
  clampBallToPlayablePitch: () => clampBallToPlayablePitch,
  clampGoalkeeperSolidBounds: () => clampGoalkeeperSolidBounds,
  computeJumpLift: () => computeJumpLift,
  computeKickSpinAndPopup: () => computeKickSpinAndPopup,
  computeKnockbackImpulse: () => computeKnockbackImpulse,
  computeSmoothInjuryBlend: () => computeSmoothInjuryBlend,
  enforceSolidPlayerBounds: () => enforceSolidPlayerBounds,
  getJumpDuration: () => getJumpDuration,
  resolvePlayerToPlayerCollisions: () => resolvePlayerToPlayerCollisions,
  stepBallBounceSpin: () => stepBallBounceSpin,
  stepBallSpinAndMagnus: () => stepBallSpinAndMagnus,
  stepKnockbackSlide: () => stepKnockbackSlide,
  stepPhysicalBallCarry: () => stepPhysicalBallCarry,
  stepSweptPlayerDash: () => stepSweptPlayerDash
});
function clampGoalkeeperSolidBounds({
  x,
  y = 0,
  z,
  vx = 0,
  vy = 0,
  vz = 0,
  isNorth = true,
  diveRollRad = 0,
  diveDir = 0,
  sweeping = false,
  pitch = DEFAULT_PITCH
}) {
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const goalHeight = pitch?.goalHeight ?? 2.45;
  const halfW = pitch?.halfW ?? 19;
  const halfL = pitch?.halfL ?? 26;
  const goalZ = isNorth ? pitch?.northGoalZ ?? -halfL : pitch?.southGoalZ ?? halfL;
  const rollSin = Math.abs(Math.sin(diveRollRad || 0));
  const diveExtend = Math.min(0.68, rollSin * 0.68);
  const baseMargin = 0.52;
  const minX = sweeping ? -Math.min(halfW - 1.2, 10.5) : -goalHalfW + baseMargin + (diveDir < 0 ? diveExtend : rollSin * 0.18);
  const maxX = sweeping ? Math.min(halfW - 1.2, 10.5) : goalHalfW - baseMargin - (diveDir > 0 ? diveExtend : rollSin * 0.18);
  let nx = x;
  let ny = y;
  let nz = z;
  let nvx = vx;
  let nvy = vy;
  let nvz = vz;
  let clamped = false;
  if (nx < minX) {
    nx = minX;
    if (nvx < 0) nvx = 0;
    clamped = true;
  } else if (nx > maxX) {
    nx = maxX;
    if (nvx > 0) nvx = 0;
    clamped = true;
  }
  const maxBoxDepth = sweeping ? 12.2 : 3.2;
  if (isNorth) {
    const minZ = goalZ + 0.55;
    const maxZ = goalZ + maxBoxDepth;
    if (nz < minZ) {
      nz = minZ;
      if (nvz < 0) nvz = 0;
      clamped = true;
    } else if (nz > maxZ) {
      nz = maxZ;
      if (nvz > 0) nvz = 0;
      clamped = true;
    }
  } else {
    const minZ = goalZ - maxBoxDepth;
    const maxZ = goalZ - 0.55;
    if (nz > maxZ) {
      nz = maxZ;
      if (nvz > 0) nvz = 0;
      clamped = true;
    } else if (nz < minZ) {
      nz = minZ;
      if (nvz < 0) nvz = 0;
      clamped = true;
    }
  }
  const maxY = Math.max(0.5, goalHeight - 0.95);
  if (ny < 0) {
    ny = 0;
    if (nvy < 0) nvy = 0;
    clamped = true;
  } else if (ny > maxY) {
    ny = maxY;
    if (nvy > 0) nvy = 0;
    clamped = true;
  }
  return { x: nx, y: ny, z: nz, vx: nvx, vy: nvy, vz: nvz, clamped, minX, maxX };
}
function enforceSolidPlayerBounds({
  pos,
  prevPos = null,
  vel = { x: 0, z: 0 },
  playerRadius = 0.42,
  pitch = DEFAULT_PITCH,
  playerY = 0
}) {
  const halfW = pitch?.halfW ?? 19;
  const halfL = pitch?.halfL ?? 26;
  const wallX = pitch?.wallX ?? halfW + 0.35 + playerRadius;
  const wallZ = pitch?.wallZ ?? halfL + 0.35 + playerRadius;
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const goalDepth = pitch?.goalDepth ?? 1.9;
  const goalHeight = pitch?.goalHeight ?? 2.45;
  const postRadius = 0.088;
  const prevX = prevPos ? prevPos.x : pos.x;
  const prevZ = prevPos ? prevPos.z : pos.z;
  let px = pos.x;
  let pz = pos.z;
  let py = playerY;
  let vx = vel.x ?? 0;
  let vz = vel.z ?? 0;
  let hitWall = false;
  let hitPost = false;
  let hitNet = false;
  const maxX = wallX - playerRadius;
  const maxZ = wallZ - playerRadius;
  if (px > maxX) {
    px = maxX;
    if (vx > 0) vx = 0;
    hitWall = true;
  } else if (px < -maxX) {
    px = -maxX;
    if (vx < 0) vx = 0;
    hitWall = true;
  }
  if (pz > maxZ) {
    pz = maxZ;
    if (vz > 0) vz = 0;
    hitWall = true;
  } else if (pz < -maxZ) {
    pz = -maxZ;
    if (vz < 0) vz = 0;
    hitWall = true;
  }
  const netWallRadius = playerRadius + 0.08;
  for (const zSign of [-1, 1]) {
    const gz = zSign * halfL;
    const bz = gz + zSign * goalDepth;
    const segs = [
      { ax: -goalHalfW, az: gz, bx: -goalHalfW, bz },
      { ax: goalHalfW, az: gz, bx: goalHalfW, bz },
      { ax: -goalHalfW, az: bz, bx: goalHalfW, bz }
    ];
    for (const seg of segs) {
      const abx = seg.bx - seg.ax;
      const abz = seg.bz - seg.az;
      const abLenSq = abx * abx + abz * abz;
      const t = abLenSq > 1e-8 ? Math.max(0, Math.min(1, ((px - seg.ax) * abx + (pz - seg.az) * abz) / abLenSq)) : 0;
      const cx = seg.ax + abx * t;
      const cz = seg.az + abz * t;
      let dx = px - cx;
      let dz = pz - cz;
      let d = Math.hypot(dx, dz);
      if (d < netWallRadius) {
        if (d < 1e-6) {
          const pt = abLenSq > 1e-8 ? Math.max(0, Math.min(1, ((prevX - seg.ax) * abx + (prevZ - seg.az) * abz) / abLenSq)) : 0;
          dx = prevX - (seg.ax + abx * pt);
          dz = prevZ - (seg.az + abz * pt);
          d = Math.hypot(dx, dz);
        }
        const nx = d > 1e-6 ? dx / d : Math.abs(abx) < 1e-4 ? prevX >= seg.ax ? 1 : -1 : 0;
        const nz = d > 1e-6 ? dz / d : Math.abs(abz) < 1e-4 ? -zSign : 0;
        px = cx + nx * netWallRadius;
        pz = cz + nz * netWallRadius;
        const vn = vx * nx + vz * nz;
        if (vn < 0) {
          vx -= vn * nx;
          vz -= vn * nz;
        }
        hitNet = true;
        hitWall = true;
      }
    }
  }
  const posts = [
    { x: -goalHalfW, z: -halfL },
    { x: goalHalfW, z: -halfL },
    { x: -goalHalfW, z: halfL },
    { x: goalHalfW, z: halfL }
  ];
  const minPostDist = playerRadius + postRadius + 0.04;
  for (const post of posts) {
    const dx = px - post.x;
    const dz = pz - post.z;
    const d = Math.hypot(dx, dz);
    if (d < minPostDist) {
      const nx = d > 1e-6 ? dx / d : 0;
      const nz = d > 1e-6 ? dz / d : post.z < 0 ? 1 : -1;
      px = post.x + nx * minPostDist;
      pz = post.z + nz * minPostDist;
      const vn = vx * nx + vz * nz;
      if (vn < 0) {
        vx -= vn * nx;
        vz -= vn * nz;
      }
      hitPost = true;
    }
  }
  if (px > maxX) {
    px = maxX;
    if (vx > 0) vx = 0;
    hitWall = true;
  } else if (px < -maxX) {
    px = -maxX;
    if (vx < 0) vx = 0;
    hitWall = true;
  }
  if (pz > maxZ) {
    pz = maxZ;
    if (vz > 0) vz = 0;
    hitWall = true;
  } else if (pz < -maxZ) {
    pz = -maxZ;
    if (vz < 0) vz = 0;
    hitWall = true;
  }
  if (Math.abs(px) <= goalHalfW + playerRadius && Math.abs(Math.abs(pz) - halfL) <= playerRadius + 0.1) {
    const maxUnderCrossbarY = Math.max(0, goalHeight - 1.72);
    if (py > maxUnderCrossbarY && py < goalHeight + 0.15) {
      py = maxUnderCrossbarY;
      hitPost = true;
    }
  }
  return { pos: { x: px, z: pz }, vel: { x: vx, z: vz }, playerY: py, hitWall, hitPost, hitNet };
}
function stepSweptPlayerDash({
  pos,
  vel,
  dt,
  playerRadius = 0.42,
  pitch = DEFAULT_PITCH,
  ball = null,
  playerY = 0,
  ignoreBall = false
} = {}) {
  const wallX = pitch.wallX ?? pitch.halfW + 0.35 + playerRadius;
  const wallZ = pitch.wallZ ?? pitch.halfL + 0.35 + playerRadius;
  const goalHalfW = pitch.goalHalfW ?? 3.2;
  const goalDepth = pitch.goalDepth ?? 1.9;
  const halfL = pitch.halfL ?? 26;
  const postRadius = 0.088;
  const posts = [
    { x: -goalHalfW, z: -halfL },
    { x: goalHalfW, z: -halfL },
    { x: -goalHalfW, z: halfL },
    { x: goalHalfW, z: halfL }
  ];
  const goalNetSegments = [];
  for (const zSign of [-1, 1]) {
    const gz = zSign * halfL;
    const bz = gz + zSign * goalDepth;
    goalNetSegments.push(
      { ax: -goalHalfW, az: gz, bx: -goalHalfW, bz },
      // Left side net
      { ax: goalHalfW, az: gz, bx: goalHalfW, bz },
      // Right side net
      { ax: -goalHalfW, az: bz, bx: goalHalfW, bz }
      // Back net
    );
  }
  const netWallRadius = playerRadius + 0.08;
  let px = pos.x;
  let pz = pos.z;
  let vx = vel.x;
  let vz = vel.z;
  const rawDist = Math.hypot(vx * dt, vz * dt);
  const maxStepDist = 0.14;
  const steps = Math.max(1, Math.min(64, Math.ceil(rawDist / maxStepDist)));
  const subDt = dt / steps;
  let hitWall = false;
  let hitPost = false;
  let hitBall = false;
  let ballImpulse = null;
  for (let s = 0; s < steps; s++) {
    const prevX = px;
    const prevZ = pz;
    px += vx * subDt;
    pz += vz * subDt;
    const maxX = wallX - playerRadius;
    if (px > maxX) {
      px = maxX;
      if (vx > 0) vx = 0;
      hitWall = true;
    } else if (px < -maxX) {
      px = -maxX;
      if (vx < 0) vx = 0;
      hitWall = true;
    }
    const maxZ = wallZ - playerRadius;
    if (pz > maxZ) {
      pz = maxZ;
      if (vz > 0) vz = 0;
      hitWall = true;
    } else if (pz < -maxZ) {
      pz = -maxZ;
      if (vz < 0) vz = 0;
      hitWall = true;
    }
    for (const seg of goalNetSegments) {
      const abx = seg.bx - seg.ax;
      const abz = seg.bz - seg.az;
      const abLenSq = abx * abx + abz * abz;
      const t = abLenSq > 1e-8 ? Math.max(0, Math.min(1, ((px - seg.ax) * abx + (pz - seg.az) * abz) / abLenSq)) : 0;
      const cx = seg.ax + abx * t;
      const cz = seg.az + abz * t;
      let dx = px - cx;
      let dz = pz - cz;
      let d = Math.hypot(dx, dz);
      if (d < netWallRadius) {
        if (d < 1e-6) {
          const pt = abLenSq > 1e-8 ? Math.max(0, Math.min(1, ((prevX - seg.ax) * abx + (prevZ - seg.az) * abz) / abLenSq)) : 0;
          dx = prevX - (seg.ax + abx * pt);
          dz = prevZ - (seg.az + abz * pt);
          d = Math.hypot(dx, dz);
        }
        const nx = d > 1e-6 ? dx / d : 0;
        const nz = d > 1e-6 ? dz / d : 1;
        px = cx + nx * netWallRadius;
        pz = cz + nz * netWallRadius;
        const vn = vx * nx + vz * nz;
        if (vn < 0) {
          vx -= vn * nx;
          vz -= vn * nz;
        }
        hitWall = true;
      }
    }
    if (px > maxX) {
      px = maxX;
      if (vx > 0) vx = 0;
      hitWall = true;
    } else if (px < -maxX) {
      px = -maxX;
      if (vx < 0) vx = 0;
      hitWall = true;
    }
    if (pz > maxZ) {
      pz = maxZ;
      if (vz > 0) vz = 0;
      hitWall = true;
    } else if (pz < -maxZ) {
      pz = -maxZ;
      if (vz < 0) vz = 0;
      hitWall = true;
    }
    const minPostDist = playerRadius + postRadius;
    for (const post of posts) {
      const dx = px - post.x;
      const dz = pz - post.z;
      const d = Math.hypot(dx, dz);
      if (d < minPostDist) {
        const nx = d > 1e-6 ? dx / d : 0;
        const nz = d > 1e-6 ? dz / d : 1;
        px = post.x + nx * minPostDist;
        pz = post.z + nz * minPostDist;
        const vn = vx * nx + vz * nz;
        if (vn < 0) {
          vx -= vn * nx;
          vz -= vn * nz;
        }
        hitPost = true;
      }
    }
    if (ball && !ignoreBall && !hitBall) {
      const ballR = ball.r ?? 0.165;
      const verticalClear = ball.y >= playerY - 0.15 && ball.y <= playerY + 1.85;
      if (verticalClear) {
        const dx = ball.x - px;
        const dz = ball.z - pz;
        const d = Math.hypot(dx, dz);
        const touchDist = playerRadius + ballR + 0.12;
        if (d < touchDist) {
          hitBall = true;
          const spd = Math.hypot(vx, vz);
          const nx = spd > 0.5 ? vx / spd : d > 1e-5 ? dx / d : 0;
          const nz = spd > 0.5 ? vz / spd : d > 1e-5 ? dz / d : -1;
          const pushSpd = Math.min(18.5, Math.max(5.5, spd * 0.72));
          ballImpulse = {
            vx: nx * pushSpd,
            vy: Math.max(ball.vy ?? 0, spd > 12 ? 1.45 : 0.45),
            vz: nz * pushSpd,
            contactX: px + nx * (playerRadius + ballR),
            contactZ: pz + nz * (playerRadius + ballR)
          };
        }
      }
    }
  }
  return {
    pos: { x: px, z: pz },
    vel: { x: vx, z: vz },
    hitWall,
    hitPost,
    hitBall,
    ballImpulse,
    substeps: steps
  };
}
function clampBallToPlayablePitch({
  pos,
  vel,
  ballRadius = 0.165,
  pitch = DEFAULT_PITCH,
  restitution = 0.74,
  friction = 0.9,
  cornerCut = 4.2
}) {
  const halfW = pitch?.halfW ?? 19;
  const halfL = pitch?.halfL ?? 26;
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const goalHeight = pitch?.goalHeight ?? 2.45;
  const goalDepth = pitch?.goalDepth ?? 1.9;
  const maxBallX = halfW - ballRadius;
  const maxBallZ = halfL - ballRadius;
  const maxGoalZ = halfL + goalDepth - ballRadius;
  let hitBorder = false;
  let hitCorner = false;
  let impactSpeed = 0;
  let normalX = 0;
  let normalZ = 0;
  if (Math.abs(pos.x) > maxBallX) {
    const s = Math.sign(pos.x) || 1;
    impactSpeed = Math.max(impactSpeed, Math.abs(vel.x || 0));
    pos.x = s * maxBallX;
    if ((vel.x || 0) * s > 0) {
      vel.x = -(vel.x || 0) * restitution;
      vel.z = (vel.z || 0) * friction;
    }
    hitBorder = true;
    normalX = -s;
  }
  const inGoalMouth = Math.abs(pos.x) < goalHalfW - ballRadius && (pos.y ?? ballRadius) < goalHeight;
  if (!inGoalMouth) {
    if (Math.abs(pos.z) > maxBallZ) {
      const s = Math.sign(pos.z) || 1;
      impactSpeed = Math.max(impactSpeed, Math.abs(vel.z || 0));
      pos.z = s * maxBallZ;
      if ((vel.z || 0) * s > 0) {
        vel.z = -(vel.z || 0) * restitution;
        vel.x = (vel.x || 0) * friction;
      }
      hitBorder = true;
      normalZ = -s;
    }
    if (cornerCut > 0.1) {
      const cornerLimit = maxBallX + maxBallZ - cornerCut;
      const sumAbs = Math.abs(pos.x) + Math.abs(pos.z);
      if (sumAbs > cornerLimit) {
        const sx = Math.sign(pos.x) || 1;
        const sz = Math.sign(pos.z) || 1;
        const invSqrt2 = 0.70710678;
        const cnx = -sx * invSqrt2;
        const cnz = -sz * invSqrt2;
        const pen = (sumAbs - cornerLimit) * invSqrt2;
        pos.x += cnx * pen;
        pos.z += cnz * pen;
        const vn = (vel.x || 0) * cnx + (vel.z || 0) * cnz;
        if (vn < 0) {
          impactSpeed = Math.max(impactSpeed, -vn);
          const cornerRestitution = Math.min(0.84, restitution + 0.06);
          const cornerTangential = 0.94;
          const vtX = (vel.x || 0) - vn * cnx;
          const vtZ = (vel.z || 0) - vn * cnz;
          vel.x = vtX * cornerTangential - vn * cornerRestitution * cnx;
          vel.z = vtZ * cornerTangential - vn * cornerRestitution * cnz;
        }
        hitBorder = true;
        hitCorner = true;
        normalX = cnx;
        normalZ = cnz;
      }
    }
  } else {
    const maxInGoalX = Math.max(0.2, goalHalfW - ballRadius - 0.04);
    if (Math.abs(pos.z) > halfL && Math.abs(pos.x) > maxInGoalX) {
      const s = Math.sign(pos.x) || 1;
      pos.x = s * maxInGoalX;
      if ((vel.x || 0) * s > 0) vel.x = -(vel.x || 0) * 0.25;
    }
    if (Math.abs(pos.z) > maxGoalZ) {
      const s = Math.sign(pos.z) || 1;
      pos.z = s * maxGoalZ;
      if ((vel.z || 0) * s > 0) vel.z = -(vel.z || 0) * 0.2;
    }
  }
  return { hitBorder, hitCorner, impactSpeed, normalX, normalZ, inGoalMouth };
}
function stepBallSpinAndMagnus({
  vel,
  angularVel,
  posY,
  ballRadius = 0.165,
  dt = 1 / 120,
  magnusCoeff = 0.019,
  out = null
} = {}) {
  const r = Math.max(0.05, ballRadius);
  const grounded = posY <= r + 0.028;
  let magnusX = 0;
  let magnusY = 0;
  let magnusZ = 0;
  if (grounded) {
    const targetWx = (vel.z || 0) / r;
    const targetWz = -(vel.x || 0) / r;
    const grip = 1 - Math.exp(-dt * 18);
    angularVel.x += (targetWx - angularVel.x) * grip;
    angularVel.z += (targetWz - angularVel.z) * grip;
    angularVel.y *= Math.exp(-dt * 4.5);
  } else {
    const wx = angularVel.x || 0;
    const wy = angularVel.y || 0;
    const wz = angularVel.z || 0;
    const vx = vel.x || 0;
    const vy = vel.y || 0;
    const vz = vel.z || 0;
    const cx = wy * vz - wz * vy;
    const cy = wz * vx - wx * vz;
    const cz = wx * vy - wy * vx;
    const maxHorizA = 6.2;
    const rawHoriz = Math.hypot(cx, cz) * magnusCoeff;
    const hScale = rawHoriz > maxHorizA ? magnusCoeff * maxHorizA / rawHoriz : magnusCoeff;
    magnusX = cx * hScale;
    magnusZ = cz * hScale;
    const rawVert = cy * magnusCoeff * 0.78;
    magnusY = Math.max(-4.8, Math.min(4.8, rawVert));
    vel.x += magnusX * dt;
    vel.y += magnusY * dt;
    vel.z += magnusZ * dt;
    const spinDecay = Math.exp(-dt * 0.38);
    angularVel.x *= spinDecay;
    angularVel.y *= spinDecay;
    angularVel.z *= spinDecay;
  }
  const spinSpeed = Math.hypot(angularVel.x, angularVel.y, angularVel.z);
  const ax = spinSpeed > 1e-4 ? angularVel.x / spinSpeed : 1;
  const ay = spinSpeed > 1e-4 ? angularVel.y / spinSpeed : 0;
  const az = spinSpeed > 1e-4 ? angularVel.z / spinSpeed : 0;
  if (out) {
    out.grounded = grounded;
    out.spinSpeed = spinSpeed;
    out.spinAxis.x = ax;
    out.spinAxis.y = ay;
    out.spinAxis.z = az;
    out.spinAngleRad = spinSpeed * dt;
    out.magnusAccel.x = magnusX;
    out.magnusAccel.y = magnusY;
    out.magnusAccel.z = magnusZ;
    return out;
  }
  return {
    grounded,
    spinSpeed,
    spinAxis: { x: ax, y: ay, z: az },
    spinAngleRad: spinSpeed * dt,
    magnusAccel: { x: magnusX, y: magnusY, z: magnusZ }
  };
}
function stepBallBounceSpin(vel, angularVel, ballRadius = 0.165, restitution = 0.72) {
  const r = Math.max(0.05, ballRadius);
  const impactVy = Math.abs(vel.y || 0);
  if (impactVy < 0.55) {
    vel.y = 0;
    return false;
  }
  const slipX = (vel.x || 0) + (angularVel.z || 0) * r;
  const slipZ = (vel.z || 0) - (angularVel.x || 0) * r;
  const gripLin = Math.min(0.36, 0.18 + impactVy * 0.025);
  const dvx = -slipX * gripLin;
  const dvz = -slipZ * gripLin;
  vel.x += dvx;
  vel.z += dvz;
  const hSpd = Math.hypot(vel.x, vel.z);
  if (hSpd > 0.6 && Math.abs(angularVel.y || 0) > 0.5) {
    const sideKick = Math.max(-2.2, Math.min(2.2, (angularVel.y || 0) * 0.065 * Math.min(1.5, impactVy * 0.25)));
    vel.x += -vel.z / hSpd * sideKick;
    vel.z += vel.x / hSpd * sideKick;
  }
  const torqueGain = 0.52;
  angularVel.x += slipZ / r * torqueGain;
  angularVel.z -= slipX / r * torqueGain;
  angularVel.y *= 0.72;
  const forwardDot = hSpd > 0.3 ? (dvx * vel.x + dvz * vel.z) / hSpd : 0;
  const bounceRest = Math.max(0.58, Math.min(0.78, restitution - forwardDot * 0.022));
  vel.y = impactVy * bounceRest;
  return true;
}
function computeKickSpinAndPopup({
  ballVel,
  ballPosY = 0.165,
  ballRadius = 0.165,
  kickerVel = { x: 0, z: 0 },
  isLoft = false,
  isChip = false
} = {}) {
  const vx = ballVel.x || 0;
  const vz = ballVel.z || 0;
  const spd = Math.hypot(vx, vz) || 1;
  const dx = vx / spd;
  const dz = vz / spd;
  const r = Math.max(0.05, ballRadius);
  const rightX = -dz;
  const rightZ = dx;
  const cutVel = (kickerVel.x || 0) * rightX + (kickerVel.z || 0) * rightZ;
  const cutSign = Math.abs(cutVel) > 0.2 ? Math.sign(cutVel) : 1;
  const sideSpinY = Math.max(-20, Math.min(20, -cutVel * 2.6 + (isLoft ? -cutSign * 5 : 0)));
  const rollFactor = isChip ? -0.68 : isLoft ? -0.42 : 0.96;
  const clampedSpd = Math.min(26, spd);
  const wx = dz * clampedSpd / r * rollFactor;
  const wz = -(dx * clampedSpd / r) * rollFactor;
  const bounceHeight = Math.max(0, ballPosY - ballRadius);
  const popupVyBonus = bounceHeight > 0.08 ? Math.min(2.4, 0.85 + bounceHeight * 2.2) : 0;
  return {
    angularVel: { x: wx, y: sideSpinY, z: wz },
    popupVyBonus
  };
}
function resolvePlayerToPlayerCollisions(entities, { minCenterDist = 0.9, softFactor = 0.28, iterations = 3, pitch = DEFAULT_PITCH } = {}) {
  let pairContacts = 0;
  const n = entities.length;
  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < n; i++) {
      const a = entities[i];
      for (let j = i + 1; j < n; j++) {
        const b = entities[j];
        if (Math.abs((a.y || 0) - (b.y || 0)) > 1.55) continue;
        let dx = b.x - a.x;
        let dz = b.z - a.z;
        let dist = Math.hypot(dx, dz);
        if (dist >= minCenterDist) continue;
        pairContacts += 1;
        let nx;
        let nz;
        if (dist > 1e-5) {
          nx = dx / dist;
          nz = dz / dist;
        } else {
          const ang = (i * 7 + j * 13) % 12 * (Math.PI / 6);
          nx = Math.cos(ang);
          nz = Math.sin(ang);
          dist = 0;
        }
        const overlap = minCenterDist - dist;
        const aWeight = a.isKeeper ? softFactor * 0.5 : b.isKeeper ? softFactor * 1.5 : softFactor;
        const bWeight = a.isKeeper ? softFactor * 1.5 : b.isKeeper ? softFactor * 0.5 : softFactor;
        a.x -= nx * overlap * aWeight;
        a.z -= nz * overlap * aWeight;
        b.x += nx * overlap * bWeight;
        b.z += nz * overlap * bWeight;
        const rvx = (b.vx || 0) - (a.vx || 0);
        const rvz = (b.vz || 0) - (a.vz || 0);
        const vn = rvx * nx + rvz * nz;
        if (vn < 0) {
          const imp = -vn;
          const vAW = a.isKeeper ? 0.25 : b.isKeeper ? 0.75 : 0.5;
          const vBW = 1 - vAW;
          a.vx = (a.vx || 0) - nx * imp * vAW;
          a.vz = (a.vz || 0) - nz * imp * vAW;
          b.vx = (b.vx || 0) + nx * imp * vBW;
          b.vz = (b.vz || 0) + nz * imp * vBW;
        }
      }
    }
    for (let i = 0; i < n; i++) {
      const e = entities[i];
      if (e.isKeeper) {
        const bnd = clampGoalkeeperSolidBounds({
          x: e.x,
          y: e.y || 0,
          z: e.z,
          vx: e.vx || 0,
          vy: e.vy || 0,
          vz: e.vz || 0,
          isNorth: !!e.isNorth,
          diveRollRad: e.diveRollRad || 0,
          diveDir: e.diveDir || 0,
          pitch
        });
        e.x = bnd.x;
        e.z = bnd.z;
        e.vx = bnd.vx;
        e.vz = bnd.vz;
      } else {
        const bnd = enforceSolidPlayerBounds({
          pos: { x: e.x, z: e.z },
          vel: { x: e.vx || 0, z: e.vz || 0 },
          playerRadius: 0.42,
          pitch,
          playerY: e.y || 0
        });
        e.x = bnd.pos.x;
        e.z = bnd.pos.z;
        e.vx = bnd.vel.x;
        e.vz = bnd.vel.z;
      }
    }
  }
  return { pairContacts };
}
function computeJumpLift(t, powered = false) {
  const duration = powered ? 1.32 : 0.68;
  const peakLift = powered ? 2.35 : 0.78;
  if (t <= 0 || t >= duration) return 0;
  const u = t / duration;
  const shaped = powered ? Math.pow(Math.sin(Math.PI * Math.pow(u, 0.82)), 1.15) : Math.sin(Math.PI * Math.pow(u, 0.88));
  return Math.max(0, shaped * peakLift);
}
function getJumpDuration(powered = false) {
  return powered ? 1.32 : 0.68;
}
function computeKnockbackImpulse({
  attackerVel = { x: 0, z: 0 },
  attackerFacing = { x: 0, z: -1 },
  powerActive = false,
  isSlideAttack = true
} = {}) {
  const avSpd = Math.hypot(attackerVel.x || 0, attackerVel.z || 0);
  const fLen = Math.hypot(attackerFacing.x || 0, attackerFacing.z || 0) || 1;
  let dirX = (attackerFacing.x || 0) / fLen;
  let dirZ = (attackerFacing.z || 0) / fLen;
  if (avSpd > 1.2) {
    dirX = (attackerVel.x || 0) / avSpd;
    dirZ = (attackerVel.z || 0) / avSpd;
  }
  const baseSpd = isSlideAttack ? 4.8 : 3.6;
  const speedBonus = Math.min(2.2, avSpd * 0.24) + (powerActive ? 1.15 : 0);
  const impulseSpeed = Math.max(4.5, Math.min(7.5, baseSpd + speedBonus));
  return {
    vx: dirX * impulseSpeed,
    vz: dirZ * impulseSpeed,
    dirX,
    dirZ,
    speed: impulseSpeed
  };
}
function stepKnockbackSlide({
  pos,
  vel,
  dt = 1 / 60,
  pitch = DEFAULT_PITCH,
  friction = 4.2,
  playerRadius = 0.42
} = {}) {
  const prevX = pos.x;
  const prevZ = pos.z;
  const nextX = pos.x + (vel.x || 0) * dt;
  const nextZ = pos.z + (vel.z || 0) * dt;
  const decay = Math.exp(-dt * friction);
  let nvx = (vel.x || 0) * decay;
  let nvz = (vel.z || 0) * decay;
  if (Math.hypot(nvx, nvz) < 0.14) {
    nvx = 0;
    nvz = 0;
  }
  const clamped = enforceSolidPlayerBounds({
    pos: { x: nextX, z: nextZ },
    prevPos: { x: prevX, z: prevZ },
    vel: { x: nvx, z: nvz },
    playerRadius,
    pitch,
    playerY: 0
  });
  return {
    x: clamped.pos.x,
    z: clamped.pos.z,
    vx: clamped.vel.x,
    vz: clamped.vel.z,
    speed: Math.hypot(clamped.vel.x, clamped.vel.z),
    hitWall: clamped.hitWall
  };
}
function computeSmoothInjuryBlend({
  elapsedSinceHit = 0,
  totalDuration = 3.2,
  fallEaseSec = 0.45,
  standEaseSec = 0.55
} = {}) {
  if (elapsedSinceHit <= 0 || elapsedSinceHit >= totalDuration) return 0;
  const smoothstep01 = (u) => {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  };
  if (elapsedSinceHit < fallEaseSec) {
    return smoothstep01(elapsedSinceHit / fallEaseSec);
  }
  const rem = totalDuration - elapsedSinceHit;
  if (rem < standEaseSec) {
    return smoothstep01(rem / standEaseSec);
  }
  return 1;
}
function stepPhysicalBallCarry({
  ball,
  playerPos,
  playerFacing,
  fieldStrength = 1,
  dt = 1 / 60,
  pitch = DEFAULT_PITCH
}) {
  const f = Math.max(0, Math.min(1, fieldStrength));
  const wallX = pitch.halfW ?? 19;
  const wallZ = pitch.halfL ?? 26;
  const ballR = ball.r ?? 0.165;
  let ax = 0;
  let ay = -BALL_GRAVITY;
  let az = 0;
  if (f > 0.01) {
    ay += BALL_GRAVITY * f;
    const rawPocketX = playerPos.x + playerFacing.x * 0.92;
    const rawPocketZ = playerPos.z + playerFacing.z * 0.92;
    const pocketX = Math.max(-(wallX - ballR - 0.12), Math.min(wallX - ballR - 0.12, rawPocketX));
    const pocketZ = Math.max(-(wallZ - ballR - 0.12), Math.min(wallZ - ballR - 0.12, rawPocketZ));
    const pocketY = Math.max(1.35, Math.min(4.6, (playerPos.y ?? 1) + 0.42));
    const kSpring = 54 * f;
    const cDamp = 10.8 * f;
    let fx = (pocketX - ball.x) * kSpring - ball.vx * cDamp;
    let fy = (pocketY - ball.y) * (kSpring * 1.25) - ball.vy * cDamp;
    let fz = (pocketZ - ball.z) * kSpring - ball.vz * cDamp;
    const maxAccel = 82;
    const mag = Math.hypot(fx, fy, fz);
    if (mag > maxAccel) {
      const s = maxAccel / mag;
      fx *= s;
      fy *= s;
      fz *= s;
    }
    ax += fx;
    ay += fy;
    az += fz;
  }
  ball.vx += ax * dt;
  ball.vy += ay * dt;
  ball.vz += az * dt;
  const spd = Math.hypot(ball.vx, ball.vy, ball.vz);
  if (spd > 28) {
    const s = 28 / spd;
    ball.vx *= s;
    ball.vy *= s;
    ball.vz *= s;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  if (ball.y < ballR) {
    ball.y = ballR;
    if (ball.vy < -0.5) ball.vy *= -0.58;
    else ball.vy = 0;
  }
  if (Math.abs(ball.x) > wallX - ballR) {
    ball.x = Math.sign(ball.x) * (wallX - ballR);
    ball.vx *= -0.65;
  }
  if (Math.abs(ball.z) > wallZ - ballR) {
    ball.z = Math.sign(ball.z) * (wallZ - ballR);
    ball.vz *= -0.65;
  }
  return ball;
}
var DEFAULT_PITCH, BALL_GRAVITY;
var init_physicsControls = __esm({
  "../../ref/games/games/league-of-football/src/physicsControls.js"() {
    DEFAULT_PITCH = {
      halfW: 19,
      halfL: 26,
      // Player center reaches up to halfW + 0.35 (19.35m) / halfL + 0.35 (26.35m), strictly clear of
      // fence/nets/posts yet 0.51m PAST every touchline/corner ball rebound so ZERO unreachable outside exists!
      wallX: 19.77,
      // halfW + 0.35 + playerRadius(0.42)
      wallZ: 26.77,
      // halfL + 0.35 + playerRadius(0.42)
      goalHalfW: 3.2,
      goalHeight: 2.45,
      goalDepth: 1.9,
      northGoalZ: -26,
      southGoalZ: 26
    };
    BALL_GRAVITY = 7.2;
  }
});

// checks.src.mjs
Object.defineProperty(globalThis, "localStorage", { configurable: true, get() {
  throw new DOMException("Access is denied for this document.", "SecurityError");
} });
var ch = await Promise.resolve().then(() => (init_characters(), characters_exports));
try {
  console.log("readPlayerXp() default arg with throwing localStorage ->", ch.readPlayerXp());
} catch (e) {
  console.log("readPlayerXp() THROWS:", e.name, "(main.js:914 calls it while the module evaluates => black screen)");
}
try {
  console.log("readPlayerXp(null) ->", ch.readPlayerXp(null));
} catch (e) {
  console.log("readPlayerXp(null) throws", e.message);
}
var kb = await Promise.resolve().then(() => (init_keybinds(), keybinds_exports));
try {
  kb.createKeybinds();
  console.log("createKeybinds() default -> ok");
} catch (e) {
  console.log("createKeybinds() THROWS", e.name);
}
var mu = await Promise.resolve().then(() => (init_music(), music_exports));
try {
  new mu.MusicDirector({});
  console.log("MusicDirector() -> ok");
} catch (e) {
  console.log("MusicDirector() THROWS", e.name);
}
var FC = await Promise.resolve().then(() => (init_fifaControls(), fifaControls_exports));
var UC = await Promise.resolve().then(() => (init_ultAndClash(), ultAndClash_exports));
var PC = await Promise.resolve().then(() => (init_physicsControls(), physicsControls_exports));
for (const heroId of ["kira", "nova", "zane"]) {
  for (const slot of [1, 2]) console.log(heroId, "skill", slot, JSON.stringify(UC.computeHeroSkillPlan({ heroId, slot, level: 3, playerPos: { x: 0, y: 0, z: 0 }, playerFacing: { x: 0, z: -1 }, ballPos: { x: 2, y: 0.165, z: -3 } })).slice(0, 420));
  console.log(heroId, "ult", JSON.stringify(UC.computeHeroUltimatePlan({ heroId, playerPos: { x: 0, y: 0, z: 0 }, playerFacing: { x: 0, z: -1 }, ballPos: { x: 0.4, y: 0.165, z: -0.6 }, hasBall: true, targetGoalZ: -26 })).slice(0, 420));
}
for (const v0 of [12, 16.5, 20]) for (const hold of [0, 1]) {
  let vx = 0, vz = -v0, z = 0, base = 0, bv = -5.6;
  const dt = 1 / 120;
  let t25 = null;
  for (let i = 0; i < 60; i++) {
    const r = FC.stepCameraRelativeMovement({ vx, vz, facingX: 0, facingZ: -1, camYaw: Math.PI, forwardIn: hold, rightIn: 0, dt });
    vx = r.vx;
    vz = r.vz;
    z += vz * dt;
    base += (hold ? bv : 0) * dt;
    if (t25 === null && Math.abs(vz) < (hold ? 5.6 + (v0 - 5.6) * 0.25 : v0 * 0.25)) t25 = i * dt;
  }
  console.log(`dash ${v0} m/s, stick ${hold ? "held" : "released"}: 0.5 s covers ${(-z).toFixed(2)} m, extra over plain run ${(-(z - base)).toFixed(2)} m, 75% of the burst gone after ${(t25 * 1e3).toFixed(0)} ms`);
}
console.log("ult ready: start", UC.ULT_CONFIG.initialCharge, "passive only", ((100 - UC.ULT_CONFIG.initialCharge) / UC.ULT_CONFIG.passivePerSec).toFixed(1), "s; from 0 passive", (100 / UC.ULT_CONFIG.passivePerSec).toFixed(1), "s; dribbling from 0", (100 / (UC.ULT_CONFIG.passivePerSec + UC.ULT_CONFIG.dribblePerSec)).toFixed(1), "s");
console.log("jump", PC.computeJumpLift(PC.getJumpDuration(false) / 2, false), PC.getJumpDuration(false), "powered", PC.computeJumpLift(PC.getJumpDuration(true) / 2, true), PC.getJumpDuration(true));
var pl = FC.computeLoftedShotPlan({ ballPos: { x: 0, z: 0 }, aimDir: { x: 0, z: 1 }, charge: 0.6 });
console.log("lofted plan aimed at +Z (rival direction):", JSON.stringify(pl));
var sp = FC.computeDeterministicShotPlan({ ballPos: { x: 0, y: 0.165, z: 10 }, aimDir: { x: 0, z: 1 }, charge: 0.6 });
console.log("shot plan aimed at +Z with default pitch:", JSON.stringify(sp), "(speed is range based, goal is hard-wired to northGoalZ)");
