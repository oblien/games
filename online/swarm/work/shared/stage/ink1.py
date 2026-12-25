# JS part of the readable-text change, applied to next/stage.js
p='/tmp/claude-0/s/473610495019/scratchpad/work/shared/stage/next/stage.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:110])
    s=s.replace(a,b)

# 1. inkOn by contrast
old=s[s.index("/** Black or white, whichever reads better on the colour."):s.index("/** Format seconds as m:ss, or with tenths. */")]
new='''let dot = null; // one pixel that turns hsl(), oklch() or 'tomato' into numbers
/** [r, g, b] of a CSS colour, or null when it is none. */
function rgbOf(color) {
  color = String(color ?? '').trim();
  let m = /^#([\\da-f]{3,8})$/i.exec(color);
  if (m) {
    const x = m[1].length < 6 ? [...m[1]].map((c) => c + c).join('') : m[1];
    return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16));
  }
  if ((m = /^rgba?\\(\\s*([\\d.]+)[\\s,]+([\\d.]+)[\\s,]+([\\d.]+)/i.exec(color))) return m.slice(1).map(Number);
  if (!color || typeof document === 'undefined') return null;
  dot ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!dot) return null;
  const nothing = '#010203';
  dot.fillStyle = nothing;
  dot.fillStyle = color;
  if (dot.fillStyle === nothing) return null;
  if (/^(#|rgb)/.test(dot.fillStyle)) return rgbOf(dot.fillStyle);
  dot.fillRect(0, 0, 1, 1);
  return [...dot.getImageData(0, 0, 1, 1).data].slice(0, 3);
}
/** Contrast of two colours after WCAG, 1 to 21. Unknown colours count as black. */
function contrast(a, b) {
  const [x, y] = [a, b].map((c) => {
    const [r, g, b] = (rgbOf(c) || [0, 0, 0]).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
  });
  return x > y ? x / y : y / x;
}
const READABLE = 2.8; // for the short, bold texts and icons of a game. White on a clear red or blue still passes
/**
 * Text colour for a coloured surface: light, or dark where light would be hard to read (yellow, lime, cyan, orange).
 * @param {string} color any CSS colour. Unknown values count as dark
 * @param {string} [light='#fff']
 * @param {string} [dark='#15131f']
 * @returns {string} light or dark
 */
export function inkOn(color, light = '#fff', dark = '#15131f') {
  return contrast(color, light) >= READABLE ? light : dark;
}

'''
s=s.replace(old,new)

# 2. the stage's own ink, with skin tinted light and dark, also for var(--st-good)
rep('''  for (const [name, value] of Object.entries({ ...skins[skin]?.vars, ...options.vars })) box.style.setProperty(name, value);
''','''  const given = { ...skins[skin]?.vars, ...options.vars };
  for (const [name, value] of Object.entries(given)) box.style.setProperty(name, value);

  /* Text on colours. Games change the accent and forget the text on it, players pick yellow: work it out here. */
  const inks = new Map();
  const varOf = (name) => getComputedStyle(box).getPropertyValue(name).trim();
  /** Readable text on a colour, also on one such as 'var(--st-good)'. */
  const ink = (color) => {
    let found = inks.get(color);
    if (!found) {
      const name = /^var\\(\\s*(--[\\w-]+)/.exec(color || '')?.[1];
      found = inkOn(name ? varOf(name) : color, skins[skin].light, skins[skin].dark);
      if (inks.size > 200) inks.clear();
      inks.set(color, found);
    }
    return found;
  };
  /** A surface in a colour and the text on it, as style. */
  const paint = (color, more) => ({ '--c': color, '--k': ink(color), ...more });
  function matchInk() {
    inks.clear();
    for (const [on, surface] of [['--st-on', '--st-accent'], ['--st-on2', '--st-accent2'], ['--st-on-good', '--st-good']]) {
      if (given[on]) continue;
      box.style.removeProperty(on);
      const [text, color] = [varOf(on), varOf(surface)];
      if (color && !(text && contrast(text, color) >= READABLE)) box.style.setProperty(on, inkOn(color, skins[skin].light, skins[skin].dark));
    }
  }
  matchInk();
''')
rep('''    vars(values) {
      for (const [k, v] of Object.entries(values)) css1(box, k, v);
    },''','''    vars(values) {
      const news = Object.entries(values).filter(([k, v]) => given[k] !== v);
      if (!news.length) return;
      for (const [k, v] of news) v == null ? box.style.removeProperty(k) : box.style.setProperty(k, v);
      Object.assign(given, values);
      matchInk();
    },''')
rep("    /** Change CSS variables later, e.g. to tint the UI with the team colour. */","    /** Change CSS variables later, e.g. to tint the UI with the team colour. null brings back the value of the skin. */")

# 3. surfaces
rep("{ class: 'st-team', key: 't' + t.id, style: { '--c': t.color }, 'data-mine'","{ class: 'st-team', key: 't' + t.id, style: paint(t.color), 'data-mine'")
rep("disabled: taken, style: { '--c': c }, onclick: () => (play('pick'), send('color'","disabled: taken, style: paint(c), onclick: () => (play('pick'), send('color'")
rep("            css1(c, '--k', inkOn(t.color));","            css1(c, '--k', ink(t.color));")
rep("          css1(n, '--c', r.color || '#888');\n          css1(n, '--k', inkOn(r.color));","          css1(n, '--c', r.color || '#888');\n          css1(n, '--k', ink(r.color || '#888'));")
rep("        css1(p.node, '--k', inkOn(o.color));","        css1(p.node, '--k', ink(o.color || 'var(--st-accent)'));")
rep("{ class: 'st-step', 'data-place': place, key: 'p' + place, style: { '--c': list[0].color } }","{ class: 'st-step', 'data-place': place, key: 'p' + place, style: paint(list[0].color) }")
rep("key: 'mvp', style: { '--c': mvp.color || 'var(--st-accent)', '--i': 0 } }","key: 'mvp', style: paint(mvp.color || 'var(--st-accent)', { '--i': 0 }) }")
rep("key: a.title + i, style: { '--c': a.color || who?.color || 'var(--st-accent)', '--i': i + 1 } }","key: a.title + i, style: paint(a.color || who?.color || 'var(--st-accent)', { '--i': i + 1 }) }")
rep("      if (o.color) b.node.style.setProperty('--c', o.color);","      if (o.color) for (const [k, v] of Object.entries(paint(o.color))) css1(b.node, k, v);")
open(p,'w',encoding='utf8').write(s)
print('ok, inkOn left:',s.count('inkOn('))
