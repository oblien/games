// Cuts line ranges out of the beautified original and renames top-level identifiers with a real parser.
// lift({ out, parts: [[file, from, to]], rename: { je: 'clamp' }, head, foot, patch: [[find, replace]] })
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import * as acorn from '/home/onvo-new/node_modules/acorn/dist/acorn.mjs';
export const W = '/tmp/claude-0/s/473610495019/scratchpad/work/wave2/tramontane/';
export const FILES = { m: 'moteur-CbFMVrrj.js', j: 'jeu-B6rSYFbL.js', o: 'ouvrier-B4CtEMos.js', r: 'rivaux-DeZ5BKNe.js', e: 'equipes-8FemkrXT.js', c: 'carnet-Cfrc9XBI.js' };
const cache = {};
export const lines = (f) => (cache[f] ??= readFileSync(W + FILES[f], 'utf8').split('\n'));
export const cut = (f, a, b) => lines(f).slice(a - 1, b).join('\n');
const GLOBALS = new Set('Math Float64Array Float32Array Uint8Array Uint16Array Uint32Array Int32Array Int16Array Int8Array Uint8ClampedArray ArrayBuffer DataView Map Set WeakMap Array Object Number String JSON Promise Infinity NaN undefined console performance document window innerWidth innerHeight devicePixelRatio matchMedia location requestAnimationFrame setTimeout clearTimeout setInterval clearInterval Error Symbol MessageChannel postMessage onmessage structuredClone Worker Blob URL fetch Response DecompressionStream createImageBitmap ImageData AudioContext webkitAudioContext OffscreenCanvas TextDecoder TextEncoder AbortController navigator globalThis self Image URLSearchParams import arguments isNaN parseInt parseFloat addEventListener removeEventListener Date WebAssembly atob btoa Int16Array BigInt Boolean RegExp Uint8Array Event Element HTMLElement AudioWorkletNode OfflineAudioContext'.split(' '));
export function idents(code) {
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module' });
  const refs = [], decl = new Set();
  const pat = (n) => { if (!n) return; if (n.type === 'Identifier') { decl.add(n.name); refs.push([n.start, n.end, n.name]); } else if (n.type === 'ObjectPattern') n.properties.forEach((p) => { if (p.type === 'RestElement') return pat(p.argument); if (p.computed) walk(p.key); if (p.shorthand) { const id = p.value.type === 'AssignmentPattern' ? p.value.left : p.value; decl.add(id.name); refs.push([id.start, id.end, id.name, 'short']); if (p.value.type === 'AssignmentPattern') walk(p.value.right); } else pat(p.value); }); else if (n.type === 'ArrayPattern') n.elements.forEach(pat); else if (n.type === 'AssignmentPattern') { pat(n.left); walk(n.right); } else if (n.type === 'RestElement') pat(n.argument); else walk(n); };
  function walk(n) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(walk);
    switch (n.type) {
      case 'Identifier': refs.push([n.start, n.end, n.name]); return;
      case 'MemberExpression': walk(n.object); if (n.computed) walk(n.property); return;
      case 'Property': if (n.computed) walk(n.key); if (n.shorthand) { refs.push([n.value.start, n.value.end, n.value.name, 'short']); return; } walk(n.value); return;
      case 'MethodDefinition': case 'PropertyDefinition': if (n.computed) walk(n.key); walk(n.value); return;
      case 'VariableDeclarator': pat(n.id); walk(n.init); return;
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': if (n.id) { decl.add(n.id.name); refs.push([n.id.start, n.id.end, n.id.name]); } n.params.forEach(pat); walk(n.body); return;
      case 'ClassDeclaration': case 'ClassExpression': if (n.id) { decl.add(n.id.name); refs.push([n.id.start, n.id.end, n.id.name]); } walk(n.superClass); walk(n.body); return;
      case 'CatchClause': pat(n.param); walk(n.body); return;
      case 'LabeledStatement': walk(n.body); return;
      case 'BreakStatement': case 'ContinueStatement': case 'PrivateIdentifier': case 'Literal': case 'TemplateElement': case 'MetaProperty': return;
      case 'ImportDeclaration': n.specifiers.forEach((s) => { decl.add(s.local.name); refs.push([s.local.start, s.local.end, s.local.name, s.type === 'ImportSpecifier' && s.imported.start === s.local.start ? 'import' : undefined]); }); return;
      case 'ExportNamedDeclaration': if (n.declaration) walk(n.declaration); else n.specifiers.forEach((s) => refs.push([s.local.start, s.local.end, s.local.name, 'export'])); return;
    }
    for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end') { const v = n[k]; if (v && typeof v === 'object') walk(v); }
  }
  walk(ast.body);
  return { refs, decl, free: [...new Set(refs.map((r) => r[2]))].filter((x) => !decl.has(x) && !GLOBALS.has(x)) };
}
export function rename(code, table) {
  const { refs, decl } = idents(code), used = new Set(refs.map((r) => r[2]));
  for (const [a, b] of Object.entries(table)) if (used.has(b) && a !== b && used.has(a)) throw Error('rename ' + a + ' -> ' + b + ': the new name is already used');
  let out = '', at = 0; const seen = new Set();
  for (const [s, e, name, kind] of refs.sort((x, y) => x[0] - y[0])) { if (!(name in table) || !Object.hasOwn(table, name) || seen.has(s)) continue; seen.add(s); out += code.slice(at, s) + (kind === 'short' ? name + ': ' + table[name] : table[name]); at = e; }
  return out + code.slice(at);
}
export function lift({ out, parts, table = {}, head = '', foot = '', patch = [], dedent = 0, allow = [] }) {
  let code = parts.map((p) => (typeof p === 'string' ? p : cut(...p))).join('\n\n');
  if (dedent) code = code.split('\n').map((l) => l.replace(new RegExp('^ {0,' + dedent + '}'), '')).join('\n');
  for (const [a, b, n = 1] of patch.filter((p) => p.before)) code = code.split(a).join(b);
  code = rename(code, table);
  for (const [a, b, n = 1] of patch) { const c = code.split(a).length - 1; if (c !== n) throw Error(out + ': patch expected ' + n + ' found ' + c + ': ' + a.slice(0, 80)); code = code.split(a).join(b); }
  const full = head + code + '\n' + foot;
  const info = idents(full);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, full);
  const free = info.free.filter((x) => !allow.includes(x));
  console.log(out.split('/').slice(-2).join('/'), full.split('\n').length + ' lines', free.length ? 'UNDECLARED: ' + free.join(' ') : 'ok');
  return { free, info };
}
