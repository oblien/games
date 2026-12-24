/**
 * Remappable keyboard controls + built-in Arrows & 60%-keyboard WASD presets.
 * Persists safely to localStorage under "lof_keybinds_v1".
 */

export const STORAGE_KEY = 'lof_keybinds_v1';

export const KEYBIND_PRESETS = Object.freeze({
  arrows: Object.freeze({
    moveUp: 'ArrowUp',
    moveDown: 'ArrowDown',
    moveLeft: 'ArrowLeft',
    moveRight: 'ArrowRight',
    shoot: 'KeyD',
    pass: 'KeyS',
    through: 'KeyW',
    lobSlide: 'KeyA',
    jump: 'Space',
    fluxToggle: 'KeyE',
    skill1: 'KeyF',
    skill2: 'KeyR',
    ult: 'KeyQ',
    camera: 'KeyC',
    switchPlayer: 'Tab',
  }),
  wasd: Object.freeze({
    moveUp: 'KeyW',
    moveDown: 'KeyS',
    moveLeft: 'KeyA',
    moveRight: 'KeyD',
    shoot: 'KeyJ',
    pass: 'KeyK',
    through: 'KeyI',
    lobSlide: 'KeyL',
    jump: 'Space',
    fluxToggle: 'KeyE',
    skill1: 'KeyF',
    skill2: 'KeyR',
    ult: 'KeyQ',
    camera: 'KeyC',
    switchPlayer: 'Tab',
  }),
});

export const ACTION_DEFS = Object.freeze([
  { id: 'moveUp', label: 'Move Up', note: 'Forward / North' },
  { id: 'moveDown', label: 'Move Down', note: 'Back / South' },
  { id: 'moveLeft', label: 'Move Left', note: 'Left / Steer Left' },
  { id: 'moveRight', label: 'Move Right', note: 'Right / Steer Right' },
  { id: 'shoot', label: 'Shoot at Goal / Tackle', note: 'Aims at the goal · Hold power · L-Click' },
  { id: 'pass', label: 'Pass / Shield / Chase', note: 'Tap pass · Hold shield/chase · R-Click' },
  { id: 'through', label: 'Through Pass', note: 'Lead pass ahead of teammate' },
  { id: 'lobSlide', label: 'Aimed Shot / Slide', note: 'Shoots where you point · Hold power · Slide tackle' },
  { id: 'jump', label: 'Jump / Hyper-Jump', note: 'Pair with Flux for high leap' },
  { id: 'fluxToggle', label: 'Flux Surge', note: 'Toggle speed boost (Shift also holds)' },
  { id: 'skill1', label: 'Hero Skill 1', note: 'Unique Flux tactical skill (Lv 1)' },
  { id: 'skill2', label: 'Hero Skill 2', note: 'Unique Flux signature skill (Unlocks Lv 2)' },
  { id: 'ult', label: 'Hero Ultimate', note: 'Hero superpower at 100%' },
  { id: 'camera', label: 'Switch View', note: '3P Chase · POV · Broadcast · Sky' },
  { id: 'switchPlayer', label: 'Switch Player', note: 'Take nearest teammate (offline)' },
]);

const ACTION_IDS = ACTION_DEFS.map((a) => a.id);
const MOVE_ACTION_IDS = ['moveUp', 'moveDown', 'moveLeft', 'moveRight'];

const SPECIAL_LABELS = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Space: 'Space',
  Tab: 'Tab',
  Enter: 'Enter',
  NumpadEnter: 'NumEnter',
  Backspace: 'Bksp',
  Delete: 'Del',
  Escape: 'Esc',
  ShiftLeft: 'L-Shift',
  ShiftRight: 'R-Shift',
  ControlLeft: 'L-Ctrl',
  ControlRight: 'R-Ctrl',
  AltLeft: 'L-Alt',
  AltRight: 'R-Alt',
  MetaLeft: 'L-Meta',
  MetaRight: 'R-Meta',
  BracketLeft: '[',
  BracketRight: ']',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  Backslash: '\\',
  Minus: '-',
  Equal: '=',
  Backquote: '`',
  CapsLock: 'Caps',
};

export function formatKeyCode(code) {
  if (!code || typeof code !== 'string') return '?';
  if (SPECIAL_LABELS[code]) return SPECIAL_LABELS[code];
  if (code.startsWith('Key') && code.length === 4) return code.slice(3).toUpperCase();
  if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
  if (code.startsWith('Numpad')) return `Num${code.slice(6)}`;
  return code;
}

function getDefaultStorage() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export class KeybindStore {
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
      if (!parsed || typeof parsed !== 'object') return;
      const candidate = { ...KEYBIND_PRESETS.arrows };
      const used = new Set();
      let valid = true;
      for (const id of ACTION_IDS) {
        const code = parsed[id];
        if (typeof code === 'string' && code.length > 0 && code !== 'Escape') {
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
      // Corrupt or blocked storage: keep default arrows preset cleanly.
    }
  }

  _save() {
    if (!this._storage) return;
    try {
      this._storage.setItem(STORAGE_KEY, JSON.stringify(this._map));
    } catch {
      // Ignore quota / privacy mode failures gracefully.
    }
  }

  get(action) {
    return this._map[action] || KEYBIND_PRESETS.arrows[action] || '';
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
    if (!ACTION_IDS.includes(action)) return { ok: false, reason: 'unknown_action' };
    if (typeof newCode !== 'string' || !newCode || newCode === 'Escape') {
      return { ok: false, reason: 'rejected_code' };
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
    return this.applyPreset('arrows');
  }

  presetName() {
    for (const name of ['arrows', 'wasd']) {
      const p = KEYBIND_PRESETS[name];
      if (ACTION_IDS.every((id) => this._map[id] === p[id])) return name;
    }
    return 'custom';
  }
}

export function createKeybinds(storage = getDefaultStorage()) {
  return new KeybindStore(storage);
}
