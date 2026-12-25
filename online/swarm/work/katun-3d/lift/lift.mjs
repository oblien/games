// Lifts verbatim line ranges of the captured Katun 3D bundle into importable ES modules.
// usage: node lift.mjs <path to katun/3d/game.js> <outDir>
import fs from 'node:fs'; import path from 'node:path'; import * as N from './names.mjs';
const exp = (m) => `export { ${Object.entries(m).map(([a, b]) => `${a} as ${b}, ${a}`).join(', ')} };\n`;
const [,, src, out] = process.argv;
const L = fs.readFileSync(src, 'utf8').split('\n');
const cut = (a, b) => L.slice(a - 1, b).join('\n');
// guard: every range must start and end where this map says it does
const expect = (n, re) => { if (!re.test(L[n - 1])) throw Error(`anchor moved at ${n}: ${L[n - 1]}`); };
expect(435, /^  var qn = Math\.PI \* 2/); expect(438, /^  function Lt\(t\)/); expect(22014, /^  var st = Math\.PI \* 2/);
expect(23070, /^  var Zi = \['wood'/); expect(23523, /^  }$/); expect(24707, /^  var Pl = \['leaf'/); expect(25346, /^  }$/);
expect(25369, /^  var Ir = /); expect(25385, /^  var Nn = 4276292/); expect(28160, /^`;$/); expect(28475, /^  var pg = 0\.76/);
expect(29110, /^    };$/); expect(29339, /^  var th = \[/); expect(29919, /^  var Qg = /); expect(29920, /^  var tf = -0\.57/); expect(30084, /^    };$/);

const names = (code) => { // IIFE-level names declared in a chunk
  const s = new Set();
  for (const l of code.split('\n')) {
    let m;
    if ((m = l.match(/^  (?:async )?(?:function\*?|class) ([\w$]+)/))) s.add(m[1]);
    else if ((m = l.match(/^  (?:var|let|const) ([\w$]+)/))) s.add(m[1]);
    else if ((m = l.match(/^    ([\w$]+)(?: =(?!=)|,$|;$)/))) s.add(m[1]);
  }
  return s;
};
const prelude = cut(435, 445);                         // qn, Et (clamp), $i (lerp), Lt (mulberry-style rng)
const math = cut(22014, 22053);                        // st, Ce, he, tt, _t, zt, qt, ... palette
const rules = [cut(23070, 23523), cut(24707, 25346), cut(29339, 29919)].join('\n');
const decl = (l) => new RegExp(`^    ${l}`);
// --- rules.mjs : pure simulation, no three, no DOM
const D = `const Ln=true, D=(t,e)=>e, kt=(t)=>t[1];\n`;
const rulesCode = `// GENERATED from katun/3d/game.js, lines 435-445, 23070-23523, 24707-25346, 29339-29919\n${prelude}\n${D}${rules}\n`;
const rn = [...names(prelude), ...names(rules)];
fs.mkdirSync(out, { recursive: true });
const real = (code, list) => list.filter((n) => new RegExp(`(?:function|var|let|const|class) ${n.replace(/\$/g, '\\$')}\\b|^    ${n.replace(/\$/g, '\\$')}(?: =|,$|;$)`, 'm').test(code));
fs.writeFileSync(path.join(out, 'rules.mjs'), rulesCode + exp(N.rules));
// --- world.mjs : geometry builder, land, buildings, rigs, animals, walker, path, plots, cast, weather, shaders, renderer, camera
const three = `import { Vector3 as w, Vector2 as gt, Matrix4 as St, Mesh as Gt, BufferGeometry as $n, BufferAttribute as ti, Object3D as Kt, Scene as ur, InstancedMesh as ha, DataTexture as la, ShaderMaterial as fi, WebGLRenderTarget as Ni, DepthTexture as pr, PerspectiveCamera as Si, OrthographicCamera as br, MeshBasicMaterial as hr, PlaneGeometry as mr, Raycaster as yo, Frustum as fr, WebGLRenderer as il, LinearFilter as ii, LinearMipmapLinearFilter as an, NearestFilter as Ti, RepeatWrapping as Ca, RedFormat as hs, DoubleSide as zi, LessEqualCompare as ko, DynamicDrawUsage as Nu } from 'three';\n`;
const world = [cut(22014, 23031), cut(25369, 25369), cut(25385, 28160), cut(28475, 29110), cut(29920, 30084)].join('\n');
const need = ['nt', 'Ci', 'Dt', 'Xn', 'ft'];
const worldCode = `// GENERATED from katun/3d/game.js, lines 22014-23031, 25369, 25385-28160, 28475-29110, 29920-30084\n${three}import { ${need.join(', ')} } from './rules.mjs';\nconst Yl = class { constructor(){ throw Error('software renderer dropped'); } };\n${world}\n`;
fs.writeFileSync(path.join(out, 'world.mjs'), worldCode + exp(N.world));
console.log('ok', out);
