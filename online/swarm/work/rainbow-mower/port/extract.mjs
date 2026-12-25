// Cuts the game section out of the beautified bundle and binds its minified three.js names to npm three.
import fs from 'node:fs'
import { build } from '/home/games/node_modules/esbuild/lib/main.js'
const W = new URL('..', import.meta.url).pathname, lines = fs.readFileSync(W + 'bundle.js', 'utf8').split('\n')
const find = (re, from = 0) => { const i = lines.findIndex((l, k) => k >= from && re.test(l)); if (i < 0) throw Error('anchor ' + re); return i }
const rendererAt = find(/^var Vu = class/), start = find(/^function Hu\(|^var Hu = |^  Hu = /, rendererAt), end = find(/^var Rm = document\.querySelector/)
const first = start // 'Hu = ...' sits inside one long `var` list that starts with the renderer class
const section = 'var ' + lines.slice(first, end).join('\n').trimStart()
const declared = [...section.matchAll(/^(?:function|class|var|let|const) ([\w$]+)|^  ([\w$]+) = /gm)].map((m) => m[1] ?? m[2])
const three = lines.slice(0, first).join('\n')
const cands = [...new Set([...three.matchAll(/^(?:async )?(?:function|class|var|let|const) ([\w$]+)|^  ([\w$]+)(?: = |,$|;$)/gm)].map((m) => m[1] ?? m[2]))].filter((n) => !/^(return|this|let|var|break|continue)$/.test(n))
fs.writeFileSync(W + 'port/section.mjs', section + '\nexport { ' + 'nd rd id ad od sd cd ld kd wd Od nf rf af of $f Q ud dd fd pd md hd gd vd yd bd xd Cd Td Ed Md Pd Fd Ld Hd qd Jd Yd Qd tf gf uf df pf mf hf yf bf xf ff Ef Df kf Pf Ff If Lf Qf np rp fp hp _p yp Sp Op Ap jp Mp Np Pp Fp Rp Yp Xp Zp Qp km hm Im Lm'.split(' ').join(', ') + ' }\n')
const opts = { entryPoints: [W + 'port/section.mjs'], bundle: true, format: 'esm', write: false, external: ['three'], logLevel: 'error', treeShaking: true }
// pass 1: which free names does the game section really use?
fs.writeFileSync(W + 'port/probe-inject.mjs', cands.map((n) => `export const ${n} = /* @__PURE__ */ __free("${n}")`).join('\n'))
const p1 = (await build({ ...opts, inject: [W + 'port/probe-inject.mjs'] })).outputFiles[0].text
const used = [...new Set([...p1.matchAll(/__free\("([\w$]+)"\)/g)].map((m) => m[1]))]
console.log('section lines', first + 1, '-', end, 'candidates', cands.length, 'free three names used:', used.length, used.join(' '))
fs.writeFileSync(W + 'port/used.json', JSON.stringify(used))

// pass 2: bind them to npm three
const T = { r: 'NearestFilter', o: 'LinearFilter', D: 'RedFormat', w: 'RGBAFormat', Ie: 'SRGBColorSpace', Ve: 'DynamicDrawUsage', Et: 'MathUtils', W: 'Vector2', Dt: 'Quaternion', G: 'Vector3', Gt: 'Vector4', Xt: 'Matrix4', sn: 'Euler', Tn: 'Group', q: 'Color', Nn: 'Fog', Pn: 'Scene', pr: 'BufferAttribute', J: 'Float32BufferAttribute', yr: 'Sphere', Dr: 'BufferGeometry', jr: 'InterleavedBufferAttribute', Rr: 'SpriteMaterial', Qr: 'Sprite', ai: 'MeshBasicMaterial', Y: 'Mesh', yi: 'DataTexture', bi: 'InstancedBufferAttribute', Oi: 'InstancedMesh', Ii: 'CanvasTexture', Bi: 'BoxGeometry', Vi: 'CapsuleGeometry', Hi: 'CircleGeometry', Ui: 'CylinderGeometry', Wi: 'ConeGeometry', Ki: 'DodecahedronGeometry', Ca: 'Shape', so: 'ExtrudeGeometry', uo: 'IcosahedronGeometry', fo: 'PlaneGeometry', po: 'RingGeometry', mo: 'SphereGeometry', ho: 'TorusGeometry', wo: 'ShaderMaterial', Eo: 'MeshToonMaterial', Xo: 'HemisphereLight', cs: 'PerspectiveCamera', ds: 'DirectionalLight', fs: 'InstancedBufferGeometry', ks: 'InstancedInterleavedBuffer', Vu: 'WebGLRenderer' }
const THREE = await import('three'), missing = used.filter((n) => !T[n]), extra = Object.keys(T).filter((n) => !used.includes(n)), bad = Object.values(T).filter((n) => !(n in THREE))
console.log('unmapped:', missing.join(' ') || 'none', '| mapped but unused:', extra.join(' ') || 'none', '| not in npm three:', bad.join(' ') || 'none', '| three', THREE.REVISION)
fs.writeFileSync(W + 'port/three-alias.mjs', `// minified name in the bundle -> three export\nexport { ${Object.entries(T).map(([a, b]) => `${b} as ${a}`).join(', ')} } from 'three'\n`)
const out = (await build({ ...opts, inject: [W + 'port/three-alias.mjs'], outfile: W + 'port/game.mjs', write: true, absWorkingDir: '/home/games', nodePaths: ['/home/games/node_modules'] }))
console.log('port/game.mjs', fs.statSync(W + 'port/game.mjs').size, 'bytes', fs.readFileSync(W + 'port/game.mjs', 'utf8').split('\n').length, 'lines')
