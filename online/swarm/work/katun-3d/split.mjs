// Splits the art code of the captured Katun into readable ES modules. Output is checked by same.mjs against the original.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import * as acorn from '/home/onvo-new/node_modules/acorn/dist/acorn.mjs';
import { code, ast } from './names2.mjs';
const beautify = createRequire('/home/games/package.json')('js-beautify').js;
const out = process.argv[2];
const THREE = { w: 'Vector3', gt: 'Vector2', St: 'Matrix4', Gt: 'Mesh', $n: 'BufferGeometry', ti: 'BufferAttribute', Kt: 'Object3D', ur: 'Scene', ha: 'InstancedMesh', la: 'DataTexture', fi: 'ShaderMaterial', Ni: 'WebGLRenderTarget', pr: 'DepthTexture', Si: 'PerspectiveCamera', br: 'OrthographicCamera', hr: 'MeshBasicMaterial', mr: 'PlaneGeometry', il: 'WebGLRenderer', ii: 'LinearFilter', an: 'LinearMipmapLinearFilter', Ti: 'NearestFilter', Ca: 'RepeatWrapping', hs: 'RedFormat', zi: 'DoubleSide', ko: 'LessEqualCompare', Nu: 'DynamicDrawUsage' };
const N = {
  st: 'TAU', pi: 'PI', Ce: 'clamp', he: 'lerp', tt: 'smooth', _t: 'lcg', zt: 'pick', qt: 'mixColor', Ue: 'tint', gs: 'sub3', u0: 'cross3', ja: 'unit3', Cn: 'add3', x4: 'PALETTE', Be: 'PALETTE', ie: 'FINISH', Re: 'MeshBuilder', Hi: 'group', wn: 'disposeTree',
  al: 'MAP_SCALE', Mn: 'mapToX', vn: 'mapToZ', Ms: 'worldToMap', Pt: 'riverX', xt: 'BRIDGE_Z', Er: 'WATER_Y', f0: 'ROAD_X0', p0: 'BANK', s1: 'BANK_BLEND', Xa: 'BENDS', m0: 'roadBend', ma: 'roadZ', o1: 'ROAD_GLSL', g0: 'makeLand', Co: 'onBridge', wo: 'landFor',
  Fo: 'addFir', b0: 'addBroadleaf', bn: 'addRock', A4: 'buildMountains', bs: 'addFlower', vs: 'addTuft', rl: 'addFern', E4: 'scatterDetail', sl: 'buildValley', Ir: 'FLAG_COLOURS',
  Nn: 'IRON', Y1: 'BRASS', R0: 'STAVE', K1: 'SIDES', I0: 'addLantern', _0: 'addBarrel', G1: 'addBridge', ri: 'SIDES', Za: 'DARK', gi: 'BEAM', Qn: 'SHADOW', $0: 'LIGHT', O1: 'SOOT', kl: 'HOUSE_KINDS', Ko: 'STONES', zn: 'addFence', B0: 'addRoof', U0: 'addWindow', Go: 'addHouse', W1: 'addHaystack', i3: 'addFountain', k0: 'addPaving', Bl: 'plotMesh', q1: 'buildVillageBackdrop',
  _r: 'SKIN', di: 'HAIR', on: 'RED', ga: 'NAVY', ei: 'GOLD', Gi: 'CRIMSON', ci: 'CREAM', Ur: 'LINEN', ba: 'STRAW', eg: 'addHead', Oo: 'SIDES', H0: 'addTrim', tg: 'addBasket', ig: 'addTorso', ng: 'addScarf', ag: 'addCrook', rg: 'addLimbs', sg: 'addSkirt',
  Hl: 'strideFor', Cl: 'footCycle', Wo: 'twoBoneIK', n3: 'DOWN', C0: 'span', Ma: 'stretchBetween', Is: 'Gait', wl: 'SIDES', Ya: 'makeAnimal', $r: 'makePerson', Sn: 'dist', og: 'turn', Oi: 'damp', Ka: 'lerpAngle', a3: 'inRiver', dg: 'hits',
  Ql: 'makeBirds', Nl: 'Weather', lg: 'reliefTexture', zl: 'MASK_SPAN', Zl: 'GroundMask', hg: 'SUNLIGHT_GLSL', ug: 'PAINT_GLSL', fg: 'SCATTER_FRAG', pg: 'FOG_RANGE', mg: 'GRAIN_GLSL', s3: 'WORLD_VERT', o3: 'WORLD_FRAG', d3: 'SCREEN_VERT', c3: 'SKY_FRAG', l3: 'PRINT_FRAG', h3: 'MATERIALS', F0: 'depthTarget', u3: 'paperTexture', V0: 'screenQuad', Kl: 'OriginalRenderer',
};
const FILES = {
  'engine/kit.js': ['Palette, seeded helpers and the MeshBuilder: every model of the game is written with it. Vertex colours only, no textures.', 'st pi Ce he tt _t zt qt Ue gs u0 ja Cn x4 ie Re Hi wn'],
  'engine/nature.js': ['Firs, broadleaf trees, rocks, mountains, flowers, grass tufts and ferns.', 'Fo b0 bn A4 bs vs rl'],
  'engine/buildings.js': ['Houses, roofs, windows, fences, bridge, haystack, fountain, paving and yard props of the original village.', 'Ir Nn Y1 R0 K1 I0 _0 G1 ri Za gi Qn $0 O1 kl Ko zn B0 U0 Go W1 i3 k0 Bl q1'],
  'engine/gait.js': ['Walking for two and four legs: stride length, foot path, two-bone IK. Feet stay planted because the cycle follows the distance walked.', 'Hl Cl Wo n3 C0 Ma Is'],
  'engine/person.js': ['The original villagers: head, scarf, torso, limbs, skirt, basket, crook and the walking pose.', '_r di on ga ei Gi ci Ur ba eg Oo H0 tg ig ng ag rg sg $r'],
  'engine/animal.js': ['The original sheep and dog with their walking pose.', 'wl Ya'],
  'engine/weather.js': ['Birds and falling or drifting particles.', 'Ql Nl'],
  'engine/textures.js': ['Two generated textures: brush relief and paper grain. Built once at start-up.', 'lg u3'],
  'engine/mask.js': ['Ground mask painted on the CPU: r contact shade, g worn dirt, b flickering glow, a lamp glow.', 'zl Zl'],
  'engine/shaders.js': ['All GLSL of the painted look.', 'hg ug fg pg mg s3 o3 d3 c3 l3 h3 o1 f0 p0 s1 Xa Pt xt'],
  'engine/original-valley.js': ['STARTING MATERIAL for src/world: how the original composed its valley (ground mesh, stream, forest, detail). It uses the original geography.\n// Take what you need into src/world, then delete this file.', 'al Mn vn Ms Er m0 ma g0 Co wo E4 sl'],
  'engine/original-renderer.js': ['REFERENCE: the renderer of the original, already replaced by engine/ink.js. Not part of the build.', 'F0 V0 Kl'],
};
// ---- scopes: which identifiers mean a top-level name
const top = new Set(); const pat = (p, add) => { if (!p) return; if (p.type === 'Identifier') add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach((q) => pat(q.type === 'RestElement' ? q.argument : q.value, add)); else if (p.type === 'ArrayPattern') p.elements.forEach((q) => pat(q, add)); else if (p.type === 'AssignmentPattern') pat(p.left, add); else if (p.type === 'RestElement') pat(p.argument, add); };
const isFn = (n) => /Function/.test(n.type);
function hoist(node, set) { (function go(n, first) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach((x) => go(x)); if (!n.type) return; if (n.type === 'FunctionDeclaration') { set.add(n.id.name); if (!first) return; } if (n.type === 'ClassDeclaration') set.add(n.id.name); if (n.type === 'VariableDeclarator') pat(n.id, (x) => set.add(x)); if (n.type === 'CatchClause') pat(n.param, (x) => set.add(x)); if (isFn(n) && !first) return; for (const k in n) if (k !== 'type' && k !== 'loc') go(n[k]); })(node, true); }
hoist(ast, top);
const outer = new Map(); // node -> name for identifiers that resolve to the top level or to three
(function walk(n, scopes) {
  if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach((x) => walk(x, scopes)); if (!n.type) return;
  if (isFn(n)) { const s = new Set(['arguments']); n.params.forEach((p) => pat(p, (x) => s.add(x))); if (n.id && n.type === 'FunctionExpression') s.add(n.id.name); hoist(n.body, s); const sc = [...scopes, s]; if (n.type === 'FunctionDeclaration' && n.id && !scopes.some((q) => q.has(n.id.name))) outer.set(n.id, n.id.name); n.params.forEach((p) => walk(p, sc)); return walk(n.body, sc); }
  if (n.type === 'Identifier') { if (!scopes.some((s) => s.has(n.name))) outer.set(n, n.name); return; }
  if (n.type === 'MemberExpression') { walk(n.object, scopes); if (n.computed) walk(n.property, scopes); return; }
  if (n.type === 'Property') { if (n.computed) walk(n.key, scopes); if (n.shorthand) n.value.shorthandOf = n.key.name; return walk(n.value, scopes); }
  if (n.type === 'MethodDefinition' || n.type === 'PropertyDefinition') { if (n.computed) walk(n.key, scopes); return walk(n.value, scopes); }
  if (n.type === 'LabeledStatement') return walk(n.body, scopes); if (n.type === 'BreakStatement' || n.type === 'ContinueStatement') return;
  for (const k in n) if (k !== 'type' && k !== 'loc') walk(n[k], scopes); })(ast, []);
// ---- printing with statements instead of comma chains
let used;
const kids = (n) => { const list = []; for (const k in n) { if (k === 'type' || k === 'loc' || k === 'start' || k === 'end') continue; const v = n[k]; if (Array.isArray(v)) v.forEach((x) => x?.type && list.push(x)); else if (v?.type) list.push(v); } return list.filter((k) => k.start !== undefined).sort((a, b) => a.start - b.start || b.end - a.end); };
function text(n, parent) {
  if (n.type === 'Identifier') { const name = outer.get(n); let s = n.name; if (name !== undefined) { if (THREE[name] && !top.has(name)) { s = THREE[name]; used.three.add(s); } else if (top.has(name)) { s = N[name] ?? name; used.names.add(name); } } return n.shorthandOf && s !== n.shorthandOf ? n.shorthandOf + ': ' + s : s; }
  if (n.type === 'UnaryExpression' && n.operator === '!' && n.argument.type === 'Literal') return n.argument.value === 0 ? 'true' : n.argument.value === 1 ? 'false' : slice(n);
  if (n.type === 'ExpressionStatement') { const s = statements(n.expression); return parent === 'block' ? s.join('\n') : s.length === 1 && !/^if/.test(s[0]) ? s[0] : '{\n' + s.join('\n') + '\n}'; }
  if (n.type === 'ReturnStatement' && n.argument?.type === 'SequenceExpression') { const e = n.argument.expressions, s = [...e.slice(0, -1).flatMap(statements), 'return ' + text(e.at(-1)) + ';']; return parent === 'block' ? s.join('\n') : '{\n' + s.join('\n') + '\n}'; }
  return slice(n);
}
function slice(n) { let s = '', at = n.start; const block = n.type === 'BlockStatement' || n.type === 'Program' || n.type === 'SwitchCase' || n.type === 'StaticBlock'; for (const k of kids(n)) { if (k.start < at) continue; s += code.slice(at, k.start) + text(k, block ? 'block' : null); at = k.end; } return s + code.slice(at, n.end); }
function statements(e) {
  if (e.type === 'SequenceExpression') return e.expressions.flatMap(statements);
  if (e.type === 'LogicalExpression' && e.operator !== '??') return [`if (${e.operator === '&&' ? text(e.left) : '!(' + text(e.left) + ')'}) {\n${statements(e.right).join('\n')}\n}`];
  if (e.type === 'ConditionalExpression') return [`if (${text(e.test)}) {\n${statements(e.consequent).join('\n')}\n} else {\n${statements(e.alternate).join('\n')}\n}`];
  return [text(e) + ';'];
}
const decls = new Map();
for (const n of ast.body) { if (n.type === 'VariableDeclaration') for (const d of n.declarations) decls.set(d.id.name, { node: d }); else decls.set(n.id.name, { node: n, fn: true }); }
const fileOf = new Map(); for (const [f, [, names]] of Object.entries(FILES)) for (const n of names.split(' ')) fileOf.set(n, f);
for (const n of decls.keys()) if (!fileOf.has(n) && n !== 'Be') console.log('left out:', n, N[n]);
let total = 0;
for (const [file, [title, names]] of Object.entries(FILES)) {
  used = { three: new Set(), names: new Set() }; const parts = [], done = new Set(), exported = [];
  for (const [name, d] of decls) { if (fileOf.get(name) !== file || name === 'Be') continue; const nice = N[name] ?? name; if (done.has(nice)) continue; done.add(nice); exported.push(nice);
    const body = d.fn ? 'export ' + text(d.node) : d.node.init.type === 'ClassExpression' ? 'export class ' + nice + slice(d.node.init).replace(/^class/, '') : 'export const ' + nice + ' = ' + text(d.node.init) + ';'; parts.push(body); }
  const from = new Map(); for (const u of used.names) { const f = fileOf.get(u === 'Be' ? 'x4' : u); if (!f) { console.log(file, 'needs unknown', u, N[u]); continue; } if (f !== file) { if (!from.has(f)) from.set(f, new Set()); from.get(f).add(N[u] ?? u); } }
  const rel = (f) => { const r = path.relative(path.dirname(file), f); return r.startsWith('.') ? r : './' + r; };
  let head = `// ${title}\n// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.\n`;
  if (used.three.size) head += `import { ${[...used.three].sort().join(', ')} } from 'three';\n`;
  for (const [f, set] of [...from].sort()) head += `import { ${[...set].sort().join(', ')} } from '${rel(f)}';\n`;
  let js = beautify(parts.join('\n\n'), { indent_size: 2, wrap_line_length: 0, max_preserve_newlines: 2, brace_style: 'collapse,preserve-inline', space_in_empty_paren: false });
  js = js.replace(/^(\s*)\n(\s*\n)+/gm, '\n');
  fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true }); fs.writeFileSync(path.join(out, file), head + '\n' + js + '\n'); total += js.length;
  console.log(file, js.split('\n').length, 'lines', exported.length, 'exports');
}
console.log('total', total);
