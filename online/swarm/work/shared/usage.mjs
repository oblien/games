// Read-only: which shared gfx/assets exports do the games use, and do they pass options that do not exist?
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const S = '/home/games/online/shared/', root = '/home/games/online/games/';
const parts = {};
for (const mod of ['gfx', 'assets']) {
  const code = readFileSync(S + mod + '.js', 'utf8');
  const heads = [...code.matchAll(/^export (?:async )?(?:function|const) (\w+)/gm)];
  heads.forEach((m, i) => { const doc = code.lastIndexOf('/**', m.index); parts[m[1]] = code.slice(Math.max(doc, i ? heads[i - 1].index : 0), heads[i + 1]?.index ?? code.length); });
}
parts.createWorld += parts.createRenderer + parts.createPost + parts.createQuality;
const used = {}, odd = [];
function files(dir) { return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (/^(node_modules|dist.*|art|assets|\..*)$/.test(e.name) ? [] : e.isDirectory() ? files(join(dir, e.name)) : /\.(js|mjs|ts)$/.test(e.name) ? [join(dir, e.name)] : [])); }
/** Top-level keys of the object literal that starts at `at`. */
function keysOf(text, at) {
  let depth = 0, keys = [], i = at, expect = false;
  for (; i < text.length && i < at + 4000; i++) {
    const c = text[i];
    if (c === "'" || c === '"' || c === '`') { const q = c; for (i++; i < text.length && text[i] !== q; i++) if (text[i] === '\\') i++; continue; }
    if (c === '/' && text[i + 1] === '/') { i = text.indexOf('\n', i); continue; }
    if ('{[('.includes(c)) { depth++; if (depth === 1) { expect = true; continue; } }
    if ('}])'.includes(c)) { depth--; if (!depth) break; }
    if (depth === 1 && c === ',') { expect = true; continue; }
    if (depth === 1 && expect && /[\w$]/.test(c)) { const m = /^[\w$]+/.exec(text.slice(i)); const next = /^\s*(.)/.exec(text.slice(i + m[0].length))?.[1]; if (next === ':' || next === ',' || next === '}' || next === '(') keys.push(m[0]); i += m[0].length - 1; expect = false; }
    else if (depth === 1 && expect && c === '.') expect = false;
  }
  return keys;
}
for (const file of files(root)) {
  const text = readFileSync(file, 'utf8');
  if (!/shared\/(gfx|assets)\.js/.test(text)) continue;
  const game = file.slice(root.length).split('/')[0];
  for (const m of text.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*shared\/(gfx|assets)\.js['"]/g))
    for (const name of m[1].split(',').map((n) => n.trim().split(/\s+as\s+/)[0]).filter(Boolean)) {
      (used[name] ??= new Set()).add(game);
      if (!parts[name]) odd.push(file.slice(root.length) + ': import ' + name + ' does not exist');
      for (const call of text.matchAll(new RegExp('\\b' + name + '\\(', 'g'))) {
        const open = text.indexOf('{', call.index), close = text.indexOf(')', call.index);
        if (open < 0 || open > close) continue;
        for (const key of keysOf(text, open)) if (parts[name] && !new RegExp('\\b' + key + '\\b').test(parts[name])) odd.push(file.slice(root.length) + ': ' + name + ' has no option "' + key + '"');
      }
    }
}
for (const [name, games] of Object.entries(used).sort()) console.log(name.padEnd(22), [...games].join(' '));
console.log('\nunknown options:\n  ' + ([...new Set(odd)].join('\n  ') || 'none'));
