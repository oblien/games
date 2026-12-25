// Cuts the original's world, corals, fish and clams out of its bundle into readable modules. Ran once, the result in src/original/ is checked in and edited by hand since.
// Kept as documentation of where every line comes from. node tools/extract.mjs <capture>/assets/moteur-DhIiCw-h.js <acorn.mjs> <out folder> <reference folder>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [source, parser, out, reference] = process.argv.slice(2);
const { parse } = await import(pathToFileURL(resolve(parser)).href);
const all = readFileSync(source, 'utf8').split('\n'), FIRST = 30606 - 1, LAST = 38053;
const code = all.slice(FIRST + 4, LAST).join('\n').replace(/^\s*so = `/, 'const so = `');
const lineShift = FIRST + 4;

// Mangled classes and constants of the bundled three.js r180, found by their declarations in the bundle.
const THREE = { it: 'Vector2', ce: 'Quaternion', R: 'Vector3', Kt: 'Vector4', Rn: 'WebGLRenderTarget', we: 'Sphere', It: 'Matrix4', Re: 'Euler', ne: 'BufferAttribute', yt: 'Float32BufferAttribute', qt: 'BufferGeometry', Se: 'Mesh', cn: 'ShaderMaterial', Io: 'Camera', He: 'PerspectiveCamera', bs: 'Scene', bi: 'InstancedBufferAttribute', ol: 'Points', _o: 'DepthTexture', du: 'CatmullRomCurve3', wr: 'SphereGeometry', zo: 'OrthographicCamera', Er: 'InstancedBufferGeometry', G0: 'WebGLRenderer', Ms: 'GLSL3', mn: 'DoubleSide', Es: 'HalfFloatType', xn: 'UnsignedByteType', qe: 'RGBAFormat', Fe: 'NearestFilter', Ne: 'LinearFilter', qn: 'UnsignedIntType', Bi: 'LinearSRGBColorSpace', ti: 'NoToneMapping', Gc: 'CustomBlending', co: 'OneFactor', lo: 'OneMinusSrcAlphaFactor', Po: 'DynamicDrawUsage', _s: 'RepeatWrapping', Gn: 'LinearMipmapLinearFilter' };
// Already ported by hand: same functions in the simulation.
const MATHS = { te: 'clamp', Yt: 'lerp', ue: 'smooth', Gt: 'damp', se: 'TAU', Md: 'fbm2', or: 'noise3' };
const NAMES = {
  so: 'NOISE', Du: 'OCTA', Wa: 'WATER', Bb: 'SWELL', Vb: 'TURN', be: 'uniforms', Rs: 'surface', Xn: 'place', hn: 'createRng',
  Gr: 'sub', Xe: 'add', Xa: 'cross', rn: 'unit', Pn: 'MeshBuilder', ms: 'bend', Jb: 'branchCoral', jb: 'tableCoral', Kb: 'brainCoral', Qb: 'seaFan', t2: 'sponge', e2: 'fingerCoral', n2: 'plumeCoral', i2: 'lettuceCoral', qh: 'anemone', s2: 'seaGrass', r2: 'starfish', o2: 'urchin', a2: 'pebble',
  c2: 'CORAL_VERTEX', l2: 'CORAL_DECL', h2: 'CORAL_FDECL', u2: 'coralFragment', wd: 'GRAIN', vi: 'KINDS', f2: 'materials', d2: 'coralMaterial', Ed: 'CoralBed', p2: 'ORIGINAL_SPOTS', Ge: 'vec', m2: 'sandMaterial', g2: 'rockMaterial', Ya: 'HOME', Eh: 'PALETTE',
  _e: 'PART', Nu: 'MIDDLE', Za: 'along', Sl: 'curve', v2: 'FishBuilder', ro: 'minus', $r: 'times', Li: 'norm', Cd: 'power', x2: 'fishBody', Bo: 'fishGeometry', y2: 'FISH_DECL', _2: 'FISH_VERTEX', M2: 'FISH_FDECL', b2: 'FISH_FRAGMENT', Th: 'fishMaterials', Vo: 'fishMaterial', Rd: 'FISH_ATTRIBUTES', ko: 'Shoal',
  Vc: 'fromNose', kc: 'mix', On: 'fin', wl: 'tailFin', yr: 'pairedFins', Un: 'COATS', us: 'CLOWNFISH', Ja: 'dress', Ps: 'finPaint', Is: 'bodyPaint', El: 'SMALL_FISH', Tl: 'smallFins', Pd: 'CHROMIS', Id: 'ANTHIAS', Ld: 'SURGEON', Dd: 'BUTTERFLY', S2: 'none', w2: 'BARRACUDA', E2: 'SHARK', Ud: 'MORAY',
  C2: 'createTurtle', Kn: 'v3', R2: 'heading', Nd: 'Schools', er: 'p3', L2: 'clamGeometry', D2: 'CLAM_DECL', U2: 'clamMade', N2: 'pearlMade', F2: 'clamMaterial', O2: 'pearlMaterial', z2: 'PEARL_COLORS', Bd: 'Clams', Ui: 'GRAIN_KIND', B2: 'Particles', T2: 'Swimmer', $0: 'UP', We: 'nv', Va: 'wrapAngle',
};
/** name: [file, first line, last line, note] in lines of the bundle */
const MODULES = {
  tubes: [31823, 31909, 'Mesh helper for corals: tubes and sheets.'],
  corals: [31910, 32541, 'Twelve kinds of corals, sea grass and stones: geometry in two detail levels, material, instanced beds.'],
  ground: [32737, 32848, 'Materials of sand and rock, colours of the corals.'],
  fish: [33175, 33534, 'One parametric fish: geometry, swimming vertex shader, skin, instances (Shoal).'],
  species: [33535, 34229, 'The clownfish with its coats, four reef fish, barracuda, shark, moray.'],
  turtle: [34432, 34589, 'The sea turtle.'],
  clams: [35179, 35361, 'Giant clams and pearls.'],
};
const REFERENCE = { renderer: [30610, 31509], reef: [31510, 31822], planting: [32849, 33174], player: [34230, 34431], life: [34590, 35178], particles: [35362, 35502], input: [35503, 35811], sound: [35812, 36015], rules: [36016, 36976], quality: [36977, 37041], friends: [37042, 37460], boot: [37461, 38053] };

const ast = parse(code, { ecmaVersion: 2023, sourceType: 'module', locations: true });
const NODE = Symbol('scope');
const names = (p, list = []) => {
  if (!p) return list;
  if (p.type === 'Identifier') list.push(p.name);
  else if (p.type === 'ObjectPattern') p.properties.forEach((q) => names(q.value ?? q.argument, list));
  else if (p.type === 'ArrayPattern') p.elements.forEach((q) => names(q, list));
  else if (p.type === 'AssignmentPattern') names(p.left, list);
  else if (p.type === 'RestElement') names(p.argument, list);
  return list;
};
const isFunction = (n) => /Function/.test(n.type);
const children = (n) => Object.entries(n).flatMap(([k, v]) => (k === 'loc' || k === 'type' ? [] : Array.isArray(v) ? v.filter((x) => x && x.type).map((x) => [k, x]) : v && v.type ? [[k, v]] : []));
/** Names a node declares in its own block, var included for functions */
function declared(node, set = new Set(), top = true) {
  for (const [, c] of children(node)) {
    if (c.type === 'VariableDeclaration') for (const d of c.declarations) if (top || c.kind === 'var') names(d.id, []).forEach((n) => set.add(n));
    if ((c.type === 'FunctionDeclaration' || c.type === 'ClassDeclaration') && top) set.add(c.id.name);
    if (!isFunction(c) && c.type !== 'ClassDeclaration' && c.type !== 'ClassExpression') declared(c, set, false);
  }
  return set;
}
const refs = []; // { name, start, end, line, short }
function walk(n, scopes, parent, key) {
  if (n.type === 'Identifier') {
    if (parent?.type === 'MemberExpression' && key === 'property' && !parent.computed) return;
    if ((parent?.type === 'Property' || parent?.type === 'MethodDefinition' || parent?.type === 'PropertyDefinition') && key === 'key' && !parent.computed) return;
    if (!scopes.some((s) => s.has(n.name))) refs.push({ name: n.name, start: n.start, end: n.end, line: n.loc.start.line + lineShift, short: parent?.type === 'Property' && parent.shorthand });
    return;
  }
  let inner = scopes;
  if (isFunction(n)) {
    const own = new Set(n.params.flatMap((p) => names(p)));
    if (n.type === 'FunctionExpression' && n.id) own.add(n.id.name);
    if (n.body.type === 'BlockStatement') declared(n.body, own);
    inner = [own, ...scopes];
  } else if (n.type === 'BlockStatement' || /^For/.test(n.type) || n.type === 'SwitchStatement') {
    const own = new Set();
    for (const [, c] of children(n)) if (c.type === 'VariableDeclaration' && c.kind !== 'var') c.declarations.forEach((d) => names(d.id).forEach((x) => own.add(x)));
      else if (c.type === 'FunctionDeclaration' || c.type === 'ClassDeclaration') own.add(c.id.name);
    inner = [own, ...scopes];
  } else if (n.type === 'CatchClause') inner = [new Set(names(n.param)), ...scopes];
  for (const [k, c] of children(n)) if (!(n.type === 'Property' && n.shorthand && k === 'key')) walk(c, inner, n, k);
}
walk(ast, [], null, '');
const top = declared(ast);

function cut(first, last, { bare = false } = {}) {
  const from = offset(first), to = offset(last + 1);
  const edits = refs.filter((r) => r.start >= from && r.end <= to && (NAMES[r.name] || THREE[r.name] || MATHS[r.name])).sort((a, b) => b.start - a.start);
  let text = code.slice(from, to);
  for (const r of edits) {
    const name = NAMES[r.name] ?? MATHS[r.name] ?? THREE[r.name];
    text = text.slice(0, r.start - from) + (r.short ? r.name + ': ' + name : name) + text.slice(r.end - from);
  }
  const used = new Set(refs.filter((r) => r.start >= from && r.end <= to).map((r) => r.name));
  return { text, used };
}
function offset(line) {
  let at = 0;
  for (let i = lineShift + 1; i < line; i++) at = code.indexOf('\n', at) + 1;
  return at;
}
const owner = new Map(); // top-level name -> module
const spans = ast.body.flatMap((s) => (s.type === 'VariableDeclaration' ? s.declarations.map((d) => [names(d.id), s, d]) : s.id ? [[[s.id.name], s, s]] : []));
const inside = (line, [a, b]) => line >= a && line <= b;
for (const [ids, , d] of spans) for (const [m, r] of Object.entries(MODULES)) if (inside(d.loc.start.line + lineShift, r)) ids.forEach((n) => owner.set(n, m));
const HAND = { so: 'glsl', Du: 'glsl', Wa: 'glsl', Bb: 'glsl', Vb: 'glsl', be: 'surface', Rs: 'surface', Xn: 'surface' };

mkdirSync(out, { recursive: true });
const problems = [];
for (const [file, [first, last, note]] of Object.entries(MODULES)) {
  let { text, used } = cut(first, last);
  const three = [], maths = [], from = {}, rest = [];
  for (const n of used) {
    if (owner.get(n) === file) continue;
    if (HAND[n]) (from[HAND[n]] ??= []).push(NAMES[n]);
    else if (owner.has(n)) (from[owner.get(n)] ??= []).push(NAMES[n]);
    else if (n === 'hn') (from['../../../../shared/rng.js'] ??= []).push('createRng');
    else if (MATHS[n]) maths.push(MATHS[n]);
    else if (THREE[n]) three.push(THREE[n]);
    else if (n === 'je') rest.push('detail');
    else if (top.has(n) || !(n in globalThis)) problems.push(file + ': ' + n);
  }
  text = text.replace(/\bje\(/g, 'detail(').trim().replace(/,$/, ';');
  if (!/^(const|let|function|class|\/\/)/.test(text)) text = 'const ' + text;
  const lines = [`// ${note} From the original (moteur ${first} to ${last}), names translated, code unchanged.`];
  if (three.length) lines.push(`import { ${three.sort().join(', ')} } from 'three';`);
  if (maths.length) lines.push(`import { ${maths.sort().join(', ')} } from '../sim/reef.js';`);
  for (const [m, list] of Object.entries(from)) lines.push(`import { ${list.sort().join(', ')} } from '${m.startsWith('.') ? '../../../../shared/rng.js' : './' + m + '.js'}';`);
  if (rest.length) lines.push(`import { detail } from './surface.js';`);
  const own = [...owner].filter(([, m]) => m === file).map(([n]) => NAMES[n] ?? n);
  writeFileSync(join(out, file + '.js'), lines.join('\n') + '\n\n' + text.trim() + '\n\nexport { ' + own.join(', ') + ' };\n');
}
// The shader library: the five strings as they are.
const strings = {};
for (const [ids, , d] of spans) for (const n of ids) if (['so', 'Du', 'Wa', 'Bb', 'Vb'].includes(n)) strings[NAMES[n]] = code.slice(d.init.start, d.init.end);
writeFileSync(join(out, 'glsl.js'), '// The shader library of the original (moteur 30610 to 30713): noise, normals in two numbers, water and light, swell, rotations. Unchanged.\n' + Object.entries(strings).map(([k, v]) => 'export const ' + k + ' = ' + v + ';').join('\n') + '\n');
if (reference) {
  mkdirSync(reference, { recursive: true });
  for (const [file, [first, last]] of Object.entries(REFERENCE)) writeFileSync(join(reference, file + '.js'), `// Reference only, never imported. Original moteur ${first} to ${last}, three.js and helper names translated.\n` + cut(first, last).text.trim() + '\n');
}
console.log(Object.keys(MODULES).length + ' modules, ' + problems.length + ' open names', problems.join(', '));
if (process.env.LIST) for (const s of ast.body) console.log(s.loc.start.line + lineShift, s.loc.end.line + lineShift, s.type === 'VariableDeclaration' ? s.declarations.map((d) => names(d.id).join('+') + '@' + (d.loc.start.line + lineShift)).join(' ') : (s.id?.name ?? s.type));
