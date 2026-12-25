// node --test shared/test/stage.test.mjs   No browser: what can be proven about stage.js without a document.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStage, SKINS, PALETTE, STRINGS, ICONS, icon, face, inkOn, clockText } from '../stage.js';
import { css, cssOf, skins, loadTypeface, drawTypeface } from '../stage-css.js';

const source = readFileSync(new URL('../stage.js', import.meta.url), 'utf8');

test('importing touches nothing, although there is no document here', () => {
  assert.equal(typeof document, 'undefined');
  assert.equal(typeof createStage, 'function');
});

test('nothing the sandbox forbids is used', () => {
  const code = (source + readFileSync(new URL('../stage-css.js', import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
  for (const word of ['localStorage', 'sessionStorage', 'indexedDB', 'document.cookie', 'eval(', 'new Function', 'XMLHttpRequest', 'WebSocket', '@import', 'alert(', 'confirm(', 'prompt(']) assert.ok(!code.includes(word), word);
  // SVG namespaces are names, not addresses.
  assert.deepEqual([...code.matchAll(/https?:\/\/[^\s'"`)]+/g)].map((m) => m[0]).filter((u) => !u.startsWith('http://www.w3.org/')), []);
  // Style sheets may only contain data: images. %23 is a reference inside such an image.
  assert.deepEqual([...css.matchAll(/url\(\s*["']?([^"')]{0,12})/g)].map((m) => m[1]).filter((u) => !/^(data:image|%23)/.test(u)), []);
});

test('clockText', () => {
  assert.equal(clockText(84), '1:24');
  assert.equal(clockText(83.2), '1:24'); // a clock that runs down shows 0:00 only at the end
  assert.equal(clockText(0), '0:00');
  assert.equal(clockText(-5), '0:00');
  assert.equal(clockText(3600), '60:00');
  assert.equal(clockText(9.96, true), '0:09.9');
  assert.equal(clockText(61.25, true), '1:01.2');
  assert.equal(clockText(NaN), '0:00');
  assert.equal(clockText(undefined), '0:00');
});

/** WCAG contrast, written down a second time on purpose. */
const lum = (hex) => {
  const x = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [x, y] = [lum(a) + 0.05, lum(b) + 0.05];
  return Math.max(x, y) / Math.min(x, y);
};

test('inkOn picks readable text', () => {
  const dark = '#15131f';
  assert.equal(inkOn('#ffffff'), dark);
  assert.equal(inkOn('#fff'), dark);
  assert.equal(inkOn('#ffd54a'), dark);
  assert.equal(inkOn('rgb(255, 240, 120)'), dark);
  assert.equal(inkOn('#17c8c4'), dark); // a brightness formula calls cyan dark, the eye does not
  assert.equal(inkOn('#ff8426'), dark);
  assert.equal(inkOn('#000'), '#fff');
  assert.equal(inkOn('#2f6bff'), '#fff');
  assert.equal(inkOn('#ff4b5c'), '#fff');
  assert.equal(inkOn('var(--x)'), '#fff');
  assert.equal(inkOn(undefined), '#fff');
  assert.equal(inkOn('#ffd54a', '#fff6dc', '#2a1608'), '#2a1608');
  assert.equal(inkOn('#7c2417', '#fff6dc', '#2a1608'), '#fff6dc');
});

test('text on every player colour is readable in every skin', () => {
  const colours = [...PALETTE, '#ff4b5c', '#2f8dff', '#ffd368', '#ff7a2e', '#e0b25a', '#dcb97e', '#e66442', '#ffffff', '#808080', '#101010'];
  for (const skin of SKINS) {
    const { light = '#fff', dark } = skins[skin];
    assert.match(dark, /^#[0-9a-f]{6}$/, skin);
    for (const c of colours) assert.ok(contrast(c, inkOn(c, light, dark)) >= 2.79, skin + ': ' + c + ' ' + contrast(c, inkOn(c, light, dark)).toFixed(2));
  }
  // The colours a skin brings along fit together as they are.
  for (const skin of SKINS) {
    const own = css.slice(css.indexOf('.st[data-skin=' + skin + ']{'));
    const v = (name, fallback) => new RegExp('--st-' + name + ':(#[0-9a-f]{3,6})').exec(own.slice(0, 2400))?.[1] ?? fallback;
    assert.ok(contrast(v('accent', '#7cf5d2'), v('on', '#08131f')) >= 3, skin + ': text on the accent');
  }
});

test('player colours differ from each other', () => {
  assert.ok(PALETTE.length >= 8);
  const rgb = PALETTE.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  for (let i = 0; i < 8; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(...rgb[i].map((v, k) => v - rgb[j][k])) > 55, PALETTE[i] + ' and ' + PALETTE[j]);
});

test('icons are complete SVG and unknown names stay harmless', () => {
  assert.ok(Object.keys(ICONS).length > 60);
  for (const name of Object.keys(ICONS)) {
    const text = icon(name);
    assert.match(text, /^<svg[^>]*viewBox/, name);
    assert.match(text, /<\/svg>$/, name);
    assert.ok(!/NaN|undefined/.test(text), name);
  }
  assert.doesNotThrow(() => icon('no-such-icon'));
  // Every icon the stage itself asks for exists.
  const asked = [...source.matchAll(/pic\('([a-z]+)'\)|btn\([^,]+, '([a-z]+)'|icon: '([a-z]+)'/g)].map((m) => m[1] || m[2] || m[3]);
  assert.ok(asked.length > 20);
  for (const name of asked) assert.ok(Object.hasOwn(ICONS, name), name);
});

test('faces are the same on every client', () => {
  assert.equal(face('seat-1'), face('seat-1'));
  assert.ok(new Set(Array.from({ length: 40 }, (_, i) => face('seat-' + i))).size > 12);
  assert.notEqual(face('a', { bot: true }), face('a'));
  for (const mood of ['laugh', 'love', 'wow', 'cool', 'angry', 'sad', 'wink', 'dead', 'happy']) assert.ok(!/NaN|undefined/.test(face('x', { mood })), mood);
  assert.match(face(''), /^<svg/);
});

test('texts: every key in use exists and placeholders match', () => {
  for (const [, key] of source.matchAll(/\bS\.([a-zA-Z]+)/g)) assert.ok(key in STRINGS, key);
  for (const text of Object.values(STRINGS)) assert.equal(typeof text, 'string');
  for (const [, key, values] of source.matchAll(/fmt\(S\.([a-zA-Z]+), \{([^}]*)\}/g))
    for (const [, name] of STRINGS[key].matchAll(/\{(\w+)\}/g)) assert.ok(new RegExp('\\b' + name + '\\b').test(values), key + ' needs ' + name);
});

test('every skin has its own style sheet', () => {
  assert.deepEqual([...SKINS].sort(), Object.keys(skins).sort());
  const sheets = SKINS.map((s) => cssOf(s));
  assert.equal(new Set(sheets).size, SKINS.length);
  SKINS.forEach((skin, i) => {
    assert.ok(css.includes('[data-skin=' + skin + ']'));
    assert.ok(sheets[i].includes('[data-skin=' + skin + ']'));
    for (const other of SKINS) if (other !== skin) assert.ok(!sheets[i].includes('[data-skin=' + other + '] .st-btn{'), skin + ' carries ' + other);
  });
});

test('style sheets are well formed', () => {
  for (const [name, text] of [['all', css], ...SKINS.map((s) => [s, cssOf(s)])]) {
    const plain = text.replace(/"[^"]*"|'[^']*'/g, '');
    assert.equal((plain.match(/{/g) || []).length, (plain.match(/}/g) || []).length, name + ': braces');
    assert.equal((plain.match(/\(/g) || []).length, (plain.match(/\)/g) || []).length, name + ': brackets');
    assert.ok(!/undefined|NaN|\[object/.test(text), name + ': a value is missing');
    const known = new Set([...text.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]));
    for (const [, used] of plain.matchAll(/animation(?:-name)?:\s*(st-[\w-]+)/g)) assert.ok(known.has(used), name + ': no keyframes ' + used);
  }
});

/** Minimal reader for the generated files. */
function readFont(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tables = {};
  for (let i = 0; i < v.getUint16(4); i++) {
    const at = 12 + i * 16;
    tables[String.fromCharCode(...bytes.slice(at, at + 4))] = { sum: v.getUint32(at + 4), offset: v.getUint32(at + 8), length: v.getUint32(at + 12) };
  }
  const cmap = tables.cmap.offset + 12, n = v.getUint16(cmap + 6) / 2;
  const glyphOf = (ch) => {
    const code = ch.codePointAt(0);
    for (let i = 0; i < n; i++) {
      const end = v.getUint16(cmap + 14 + i * 2), start = v.getUint16(cmap + 16 + n * 2 + i * 2), delta = v.getUint16(cmap + 16 + n * 4 + i * 2);
      if (code <= end) return code >= start ? (code + delta) & 0xffff : 0;
    }
    return 0;
  };
  const glyphs = v.getUint16(tables.maxp.offset + 4);
  const place = (g) => [0, 4].map((d) => tables.glyf.offset + v.getUint32(tables.loca.offset + (g * 4) + d));
  return { v, tables, glyphs, glyphOf, place, advance: (g) => v.getUint16(tables.hmtx.offset + g * 4) };
}

test('generated typefaces are valid TrueType files', () => {
  for (const make of ['sans', 'sport', 'round', 'comic', 'nib', 'tech', 'pixel']) {
    const bytes = drawTypeface(make);
    const f = readFont(bytes);
    assert.equal(f.v.getUint32(0), 65536, make);
    assert.deepEqual(Object.keys(f.tables), ['OS/2', 'cmap', 'glyf', 'head', 'hhea', 'hmtx', 'loca', 'maxp', 'name', 'post'], make);
    for (const [tag, t] of Object.entries(f.tables)) {
      assert.equal(t.offset % 4, 0, make + ' ' + tag);
      assert.ok(t.offset + t.length <= bytes.length, make + ' ' + tag);
      if (tag === 'head') continue;
      let sum = 0;
      for (let i = 0; i < t.length; i += 4) sum = (sum + (((bytes[t.offset + i] << 24) | (bytes[t.offset + i + 1] << 16) | (bytes[t.offset + i + 2] << 8) | bytes[t.offset + i + 3]) >>> 0)) >>> 0;
      assert.equal(sum, t.sum, make + ' ' + tag + ' checksum');
    }
    let whole = 0;
    for (let i = 0; i < bytes.length; i += 4) whole = (whole + f.v.getUint32(i)) >>> 0;
    assert.equal(whole, 0xb1b0afba, make + ' file checksum');
    for (const ch of 'ABCXYZabcxyz0123456789!?.,:+-×/%&\'"ČĆŽŠĐčćžšđÄÖÜäöüÉéÑñŁłØø') {
      const g = f.glyphOf(ch);
      assert.ok(g > 0 && g < f.glyphs, make + ' lacks ' + ch);
      const [from, to] = f.place(g);
      assert.ok(to > from, make + ' draws nothing for ' + ch);
      assert.ok(f.v.getInt16(from) > 0, make + ' ' + ch);
      const [x0, y0, x1, y1] = [2, 4, 6, 8].map((d) => f.v.getInt16(from + d));
      assert.ok(x1 > x0 && y1 > y0 && x0 > -400 && x1 < 1900 && y0 > -400 && y1 < 1300, make + ' ' + ch + ' ' + [x0, y0, x1, y1]);
    }
    assert.equal(f.glyphOf('漢'), 0);
    const widths = new Set([...'0123456789'].map((c) => f.advance(f.glyphOf(c))));
    assert.equal(widths.size, 1, make + ': figures must be equally wide, a clock would wobble');
  }
});

test('typeface options change the drawing', () => {
  const size = (o) => {
    const f = readFont(drawTypeface('round', o));
    const [at] = f.place(f.glyphOf('H'));
    return { wide: f.advance(f.glyphOf('H')), box: f.v.getInt16(at + 6) - f.v.getInt16(at + 2) };
  };
  assert.ok(size({ width: 1.3 }).wide > size({}).wide);
  assert.ok(size({ slant: 0.2 }).box > size({}).box);
  assert.notDeepEqual(drawTypeface('round', { weight: 0.7 }), drawTypeface('round'));
  assert.deepEqual(drawTypeface('tech'), drawTypeface('tech'));
});

test('without a browser loadTypeface gives up quietly', async () => {
  assert.equal(await loadTypeface({ make: 'round' }), '');
  assert.equal(await loadTypeface(null), '');
});
