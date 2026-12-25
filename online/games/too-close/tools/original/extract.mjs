// Cuts the captured client into readable modules. Ran once to make src/view/original/. Kept so that the origin of every line stays traceable.
//   node tools/original/extract.mjs <captured too-close folder> <path to a typescript package> <out folder> [game.js ./names.mjs | simulation.js ./names-rules.mjs]
// What it does: keeps only what the picture and the sound need (reachable from ROOTS), splits by the line ranges in MODULES, gives
// three.js, TSL and rules symbols their real names (scope-safe, through the syntax tree), names the important parts (NAMES),
// turns asset addresses into './assets/x', and writes set_<name>() where the original assigned across the new borders.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const [from, tsPath, out, input = 'game.js', config = './names.mjs'] = process.argv.slice(2);
const { MODULES, NAMES, ROOTS, RULES, SHIM } = await import(config);
const ts = createRequire(import.meta.url)(tsPath);
const file = join(from, input);
const text = readFileSync(file, 'utf8');
const program = ts.createProgram([file], { allowJs: true, checkJs: false, noResolve: true, noLib: true, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext });
const checker = program.getTypeChecker();
const sf = program.getSourceFile(file);
const lineOf = (p) => sf.getLineAndCharacterOfPosition(p).line + 1;

// 1. Top-level units: one per declarator, function or statement.
const units = [], owner = new Map(), imports = new Map();
const bound = (n, list = []) => {
  if (ts.isIdentifier(n)) list.push(n.text);
  else for (const e of n.elements) if (!ts.isOmittedExpression(e)) bound(e.name, list);
  return list;
};
for (const st of sf.statements) {
  if (ts.isImportDeclaration(st)) {
    for (const e of st.importClause?.namedBindings?.elements ?? []) imports.set(e.name.text, { from: st.moduleSpecifier.text, name: (e.propertyName ?? e.name).text });
  } else if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) units.push({ kind: 'var', names: bound(d.name), node: d });
  else if (ts.isFunctionDeclaration(st)) units.push({ kind: 'function', names: [st.name.text], node: st });
  else units.push({ kind: 'stmt', names: [], node: st });
}
for (const u of units) {
  u.start = u.node.getStart(sf);
  u.end = u.node.end;
  u.line = lineOf(u.start);
  for (const n of u.names) owner.set(n, u);
}
const top = new Set([...owner.keys(), ...imports.keys()]);
const symbols = new Map(checker.getSymbolsInScope(sf, ts.SymbolFlags.Value | ts.SymbolFlags.Alias).filter((s) => top.has(s.name)).map((s) => [s.name, s]));
const propertyName = (id) => {
  const p = id.parent;
  return (ts.isPropertyAccessExpression(p) && p.name === id) || (ts.isPropertyAssignment(p) && p.name === id) || (ts.isMethodDeclaration(p) && p.name === id) ||
    (ts.isBindingElement(p) && p.propertyName === id) || ((ts.isGetAccessor(p) || ts.isSetAccessor(p) || ts.isPropertyDeclaration(p)) && p.name === id);
};
const isTop = (id) => {
  if (!top.has(id.text) || propertyName(id)) return false;
  const s = ts.isShorthandPropertyAssignment(id.parent) ? checker.getShorthandAssignmentValueSymbol(id.parent) : checker.getSymbolAtLocation(id);
  return s === symbols.get(id.text);
};
const every = new Set();
for (const u of units) {
  u.ids = [];
  const visit = (n) => {
    if (ts.isIdentifier(n)) {
      if (isTop(n)) u.ids.push(n);
      else if (!propertyName(n)) every.add(n.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(u.node);
}

// 2. What is needed.
const keep = new Set();
const add = (name) => {
  const u = owner.get(name);
  if (!u || keep.has(u)) return;
  keep.add(u);
  for (const id of u.ids) add(id.text);
};
ROOTS.forEach(add);
for (let more = true; more; ) {
  more = false;
  for (const u of units) if (u.kind === 'stmt' && !keep.has(u) && u.ids.some((id) => keep.has(owner.get(id.text)))) (keep.add(u), u.ids.forEach((id) => add(id.text)), (more = true));
}
const moduleOf = (u) => MODULES.findLast(([, line]) => u.line >= line)[0];

// 3. New names. A name that is already in use somewhere gets a trailing underscore.
const taken = new Set([...every, ...owner.keys()]);
const renamed = new Map();
const rename = (old, wanted) => {
  let name = wanted;
  while (taken.has(name) && name !== old) name += '_';
  taken.add(name);
  renamed.set(old, name);
};
for (const [old, name] of Object.entries(NAMES)) if (owner.has(old)) rename(old, name); else throw Error('NAMES: no ' + old);
const source = { three: 'three/webgpu' };
const outside = new Map(); // old local name -> { from, name }
const shared = new Map(); // three and three/webgpu export the same class: use one import
for (const [old, { from: module, name }] of imports) {
  if (module === './simulation.js') {
    const rule = RULES[name];
    if (rule) outside.set(old, { from: rule[0], name: rule[1] });
    else outside.set(old, { from: '?', name });
    rename(old, rule?.[1] ?? name);
    continue;
  }
  const real = source[module] ?? module;
  if (/spawnite|react/.test(module)) {
    outside.set(old, { from: SHIM, name });
    rename(old, name);
    continue;
  }
  const key = real + ' ' + name;
  if (shared.has(key)) renamed.set(old, renamed.get(shared.get(key)));
  else (rename(old, name), shared.set(key, old));
  outside.set(old, { from: real, name });
}

// 4. Text with edits.
const assignment = (id) => {
  const p = id.parent;
  return ts.isBinaryExpression(p) && p.left === id && p.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && p.operatorToken.kind <= ts.SyntaxKind.LastAssignment ? p : undefined;
};
const setters = new Map();
function print(u) {
  const edits = [];
  for (const id of u.ids) {
    const name = renamed.get(id.text) ?? id.text;
    const d = owner.get(id.text), a = assignment(id);
    if (d && a && moduleOf(d) !== moduleOf(u)) {
      const compound = a.operatorToken.kind === ts.SyntaxKind.EqualsToken ? '' : name + ' ' + a.operatorToken.getText(sf).slice(0, -1) + ' ';
      setters.set(id.text, moduleOf(d));
      edits.push([id.getStart(sf), a.right.getStart(sf), 'set_' + name + '(' + compound], [a.right.end, a.right.end, ')']);
      (u.sets ??= new Set()).add(id.text);
      continue;
    }
    if (ts.isPrefixUnaryExpression(id.parent) || ts.isPostfixUnaryExpression(id.parent)) if (d && moduleOf(d) !== moduleOf(u) && /\+\+|--/.test(id.parent.getText(sf))) {
      // x-- across modules: only used as a statement or loop step, the value is never read.
      setters.set(id.text, moduleOf(d));
      (u.sets ??= new Set()).add(id.text);
      const sign = /\+\+/.test(id.parent.getText(sf)) ? '+' : '-';
      edits.push([id.parent.getStart(sf), id.parent.end, 'set_' + name + '(' + name + ' ' + sign + ' 1)']);
      continue;
    }
    if (name === id.text) continue;
    edits.push([id.getStart(sf), id.end, ts.isShorthandPropertyAssignment(id.parent) ? id.text + ': ' + name : name]);
  }
  edits.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  let s = text.slice(u.start, u.end);
  for (const [a, b, t] of edits) s = s.slice(0, a - u.start) + t + s.slice(b - u.start);
  return s
    .replace(/new URL\(\s*new URL\(\s*`(\.\/assets\/[^`]+)`,\s*import\.meta\.url,?\s*\)\.href,\s*`` \+ import\.meta\.url,?\s*\)\.href/g, "'$1'")
    .replace(/new URL\(\s*`(\.\/assets\/[^`]+)`,\s*import\.meta\.url,?\s*\)\.href/g, "'$1'");
}

// 5. Write.
mkdirSync(out, { recursive: true });
const parts = new Map(MODULES.map(([name, , about]) => [name, { about, lines: [], exports: new Set(), imports: new Map() }]));
const kept = units.filter((u) => keep.has(u));
for (const u of kept) {
  const m = moduleOf(u), part = parts.get(m);
  const body = print(u);
  part.lines.push('// ' + u.line + '\n' + (u.kind === 'var' ? 'var ' + body + ';' : body + (u.kind === 'stmt' && !body.endsWith(';') ? ';' : '')));
  for (const { text: old } of u.ids) {
    const name = renamed.get(old) ?? old, d = owner.get(old);
    if (d) {
      if (moduleOf(d) === m) continue;
      if (u.sets?.has(old)) (part.imports.get('./' + moduleOf(d) + '.js') ?? part.imports.set('./' + moduleOf(d) + '.js', new Set()).get('./' + moduleOf(d) + '.js')).add('set_' + name);
      parts.get(moduleOf(d)).exports.add(name);
      (part.imports.get('./' + moduleOf(d) + '.js') ?? part.imports.set('./' + moduleOf(d) + '.js', new Set()).get('./' + moduleOf(d) + '.js')).add(name);
    } else {
      const { from: module, name: real } = outside.get(old);
      const list = part.imports.get(module) ?? part.imports.set(module, new Set()).get(module);
      list.add(real === name ? name : real + ' as ' + name);
    }
  }
}
for (const root of ROOTS) parts.get(moduleOf(owner.get(root))).exports.add(renamed.get(root) ?? root);
const unknown = [];
for (const [name, part] of parts) {
  const head = [...part.imports].map(([module, list]) => {
    if (module === '?') unknown.push(name + ': ' + [...list].join(' '));
    return 'import { ' + [...list].sort().join(', ') + " } from '" + module + "';";
  });
  const mine = [...setters].filter(([, m]) => m === name).map(([old]) => renamed.get(old) ?? old);
  const tail = mine.map((n) => 'export function set_' + n + '(value) {\n  return (' + n + ' = value);\n}');
  writeFileSync(join(out, name + '.js'), '// ' + part.about + '\n// Original code. The number above each piece is its line in the captured ' + input + '.\n' + head.join('\n') + '\n\n' + part.lines.join('\n') + '\n' + tail.join('\n') + (tail.length ? '\n' : '') + '\nexport { ' + [...part.exports].sort().join(', ') + ' };\n');
}
console.log(kept.length, 'pieces in', parts.size, 'modules,', renamed.size, 'names');
if (unknown.length) console.log('Rules symbols without a home:', unknown.join(' | '));
