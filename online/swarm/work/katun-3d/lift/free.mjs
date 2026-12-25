// exact free-identifier report using acorn scope walk
import * as acorn from '/home/onvo-new/node_modules/acorn/dist/acorn.mjs'; import fs from 'node:fs';
const f = process.argv[2]; const code = fs.readFileSync(f, 'utf8');
const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
const free = new Map();
const pat = (p, add) => { if (!p) return; if (p.type === 'Identifier') add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach((q) => pat(q.type === 'RestElement' ? q.argument : q.value, add)); else if (p.type === 'ArrayPattern') p.elements.forEach((q) => pat(q, add)); else if (p.type === 'AssignmentPattern') pat(p.left, add); else if (p.type === 'RestElement') pat(p.argument, add); };
const isFn = (n) => /Function/.test(n.type);
function hoist(node, set) { // collects declarations of this function scope (blocks merged: fine for a report)
  (function go(n, top) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach((x) => go(x)); if (!n.type) return;
    if (n.type === 'ImportDeclaration') return n.specifiers.forEach((s) => set.add(s.local.name));
    if (n.type === 'FunctionDeclaration') { set.add(n.id.name); if (!top) return; }
    if (n.type === 'ClassDeclaration') set.add(n.id.name);
    if (n.type === 'VariableDeclarator') pat(n.id, (x) => set.add(x));
    if (n.type === 'CatchClause') pat(n.param, (x) => set.add(x));
    if (isFn(n) && !top) return;
    for (const k in n) if (k !== 'type' && k !== 'loc') go(n[k]); })(node, true); }
function walk(n, scopes) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach((x) => walk(x, scopes)); if (!n.type) return;
  if (isFn(n)) { const s = new Set(['arguments']); n.params.forEach((p) => pat(p, (x) => s.add(x))); if (n.id && n.type === 'FunctionExpression') s.add(n.id.name); hoist(n.body, s); const sc = [...scopes, s]; n.params.forEach((p) => walk(p, sc)); return walk(n.body, sc); }
  if (n.type === 'ClassExpression' && n.id) { const sc = [...scopes, new Set([n.id.name])]; walk(n.superClass, sc); return walk(n.body, sc); }
  if (n.type === 'Identifier') { if (!scopes.some((s) => s.has(n.name))) { if (!free.has(n.name)) free.set(n.name, []); free.get(n.name).push(n.loc.start.line); } return; }
  if (n.type === 'MemberExpression') { walk(n.object, scopes); if (n.computed) walk(n.property, scopes); return; }
  if (n.type === 'Property') { if (n.computed) walk(n.key, scopes); return walk(n.value, scopes); }
  if (n.type === 'MethodDefinition' || n.type === 'PropertyDefinition') { if (n.computed) walk(n.key, scopes); return walk(n.value, scopes); }
  if (n.type === 'LabeledStatement') return walk(n.body, scopes); if (n.type === 'BreakStatement' || n.type === 'ContinueStatement') return;
  if (n.type === 'ImportDeclaration' || n.type === 'MetaProperty') return;
  if (n.type === 'ExportNamedDeclaration') return walk(n.declaration, scopes);
  for (const k in n) if (k !== 'type' && k !== 'loc') walk(n[k], scopes); }
const top = new Set(); hoist(ast, top); walk(ast, [top]);
const std = new Set(Object.getOwnPropertyNames(globalThis).concat(['undefined', 'NaN', 'Infinity']));
const rep = [...free].filter(([n]) => !std.has(n)); console.log(f, 'free identifiers:', rep.map(([n, l]) => `${n}@${l.slice(0, 3)}${l.length > 3 ? '+' + (l.length - 3) : ''}`).join('  ') || 'none');
