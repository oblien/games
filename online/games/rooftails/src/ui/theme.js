// Turns the theme of a world into the look of the interface: skin of shared/stage.js, its variables, our own variables and typefaces.
// Pure data, runs in Node. A world changes all of it with one file (worlds/<id>/theme.js).

/** Fonts in art/package/fonts, all under the SIL Open Font License (OFL.txt beside them) */
const FONTS = {
  bagel: { family: 'Rooftails Bagel', src: './assets/fonts/bagel.woff2' },
  fredoka: { family: 'Rooftails Fredoka', src: './assets/fonts/fredoka.woff2' },
  vollkorn: { family: 'Rooftails Vollkorn', src: './assets/fonts/vollkorn.woff2' },
  source: { family: 'Rooftails Source', src: './assets/fonts/source.woff2' },
};
const SYSTEM = 'system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Helvetica Neue",Arial,sans-serif';

/** What a skin looks like in this game. Everything a theme does not say itself comes from here. */
const SKINS = {
  neon: {
    fonts: { display: FONTS.bagel, body: FONTS.fredoka },
    vars: {
      '--st-accent': '#ff8a3d', '--st-accent2': '#ff3f86', '--st-on': '#2b0a12', '--st-bg': '#170b1e', '--st-bg2': '#4a1236', '--st-ink': '#fff1e2', '--st-dim': '#dcb9bd', '--st-line': 'rgb(255 138 74/.42)', '--st-panel': 'rgb(29 15 36/.88)', '--st-panel2': 'rgb(255 176 110/.1)',
      '--st-hud': 'rgb(24 12 31/.78)', '--st-hud-ink': '#fff1e2', '--st-gold': '#ffc54a', '--st-dw': '400', '--st-ds': '.01em', '--st-dt': 'none', '--st-dk': '1', '--st-scrim': 'linear-gradient(90deg,rgb(20 8 26/.72),rgb(20 8 26/.2) 60%,rgb(20 8 26/.05))', '--st-good': '#5fe08a',
    },
    colors: { hider: '#ff6b4a', patrol: '#ffd426', ghost: '#bfe9ff', water: '#5ad1ff', panel: '#1f1424', text: '#fff1e2', line: '#ff8a4a', accent: '#ffb12f' },
  },
  parchment: {
    fonts: { display: FONTS.vollkorn, body: FONTS.source },
    vars: {
      '--st-accent': '#b42f1c', '--st-accent2': '#c99632', '--st-on': '#fff0ce', '--st-dw': '800', '--st-ds': '0', '--st-dt': 'none', '--st-dk': '1', '--st-hud': 'rgb(14 34 44/.82)', '--st-hud-ink': '#fff0ce',
      '--st-scrim': 'linear-gradient(90deg,rgb(18 30 26/.6),rgb(18 30 26/.12) 60%,rgb(18 30 26/0))',
    },
    colors: { hider: '#ff6b4a', patrol: '#ffd426', ghost: '#bfe9ff', water: '#5ad1ff', panel: '#0e222c', text: '#fff0ce', line: '#efbf72', accent: '#ffcf70' },
  },
};
const PLAIN = { ...SKINS.neon, fonts: { display: FONTS.bagel, body: FONTS.fredoka }, vars: { '--st-hud': 'rgb(16 22 30/.78)', '--st-accent': '#ffb12f', '--st-on': '#241500', '--st-panel': 'rgb(20 27 36/.9)' } };
/** Every variable any skin may set, so that a change of world leaves nothing behind */
const ALL = [...new Set(Object.values({ ...SKINS, plain: PLAIN }).flatMap((s) => Object.keys(s.vars)))];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) || 0);
/** '#ff8800' as '255 136 0', for rgb(var(--x)/.5) in CSS */
export const channels = (hex) => (/^#[0-9a-f]{6}$/i.test(hex) ? rgb(hex) : [255, 255, 255]).join(' ');
/** Dark or light text on a colour */
export const inkFor = (hex) => {
  const [r, g, b] = /^#[0-9a-f]{6}$/i.test(hex) ? rgb(hex) : [0, 0, 0];
  return 0.299 * r + 0.587 * g + 0.114 * b > 140 ? '#241019' : '#ffffff';
};

/**
 * @param {any} theme worlds/<id>/theme.js
 * @returns {{skin:string, vars:Record<string,string>, fonts:{display:any, body:any}, colors:Record<string,string>, strings:Record<string,string>, title:string, tagline:string}}
 */
export function lookOf(theme = {}) {
  const base = SKINS[theme.skin] ?? PLAIN, colors = { ...base.colors, ...theme.colors }, vars = Object.fromEntries(ALL.map((k) => [k, '']));
  Object.assign(vars, base.vars, theme.vars);
  for (const [name, value] of Object.entries(colors)) {
    vars['--rt-' + name] = value;
    vars['--rt-' + name + '-c'] = channels(value);
    vars['--rt-on-' + name] = inkFor(value);
  }
  // A theme may bring a font of its own as { family, src } or a CSS family. Generated typefaces would not match our lettering.
  const font = (slot) => (theme.fonts?.[slot]?.src || typeof theme.fonts?.[slot] === 'string' ? theme.fonts[slot] : base.fonts[slot]);
  return { skin: SKINS[theme.skin] ? theme.skin : (theme.skin ?? 'glass'), vars, fonts: { display: font('display'), body: font('body') }, colors, strings: { gate: 'the gate', bell: 'the bell', dark: 'Lights out', noise: 'Noise', herd: 'Traffic', wanderer: 'wanderer', ...theme.strings }, title: theme.title ?? '', tagline: theme.tagline ?? '' };
}
export const systemFont = SYSTEM;
