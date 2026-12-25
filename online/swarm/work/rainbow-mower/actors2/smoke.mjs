const G='/home/games/online/games/rainbow-mower/src/';
const THREE = await import('/home/games/node_modules/three/build/three.module.js');
const { toonMaterial } = await import('/home/games/online/shared/gfx.js');
const { createActors } = await import(G + 'view/actors.js');
const { buildArena } = await import(G + 'sim/arenas.js');
const { F, MOVERS } = await import(G + 'protocol.js');
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1.7, 0.5, 400);
camera.position.set(0, 20, 18);
const uniforms = { uTime: { value: 0 }, uFocus: { value: new THREE.Vector2() } };
const stage = { gfx: { width: 1280, height: 720, phone: false }, scene, camera, fx: { shake() {}, punch() {}, fovKick() {} }, uniforms, settings: { shake: true, motion: true }, toon: (p = {}) => toonMaterial({ steps: 4, ...p }) };
const actors = createActors(stage);
const arena = buildArena('acre', 'xl');
const mower = (slot) => ({ slot, value: slot + 1, mine: slot === 0, x: (slot % 4) * 6 - 9, y: 0, z: slot > 3 ? 5 : -5, yaw: slot, v: 7, turn: 0.4, width: 2.6 + slot * 0.4, bales: 6 + slot, pack: '0123456789abcdef'.slice(0, 6 + slot).padEnd(6 + slot, '9'), clip: 0.4, room: 14, combo: 0.5, cool: 1, charges: 1, item: 0, rope: 0, coins: 0, flags: 0, cutting: true, info: { name: 'P' + slot, color: slot, team: 0, look: [slot, slot % 6, slot, slot % 7, 0, slot % 7, 0], bot: '' } });
const f = { time: 1, dt: 1 / 60, screen: 'play', mode: 'rumble', worldId: 1, arena, t: 1, left: 100, me: 0, view: 0, mowers: Array.from({ length: 8 }, (_, i) => mower(i)), movers: MOVERS.map((kind, i) => ({ id: i, kind, x: (i % 6) * 4 - 10, y: kind === 'golfball' ? 4 : 0, z: Math.floor(i / 6) * 5 - 6, yaw: i, state: 1, by: i % 8 })), loose: Array.from({ length: 20 }, (_, i) => ({ id: i, x: i - 10, z: 9, value: i % 16, from: 1 + (i % 8) })), share: [], order: [0, 1, 2, 3, 4, 5, 6, 7], events: [], cuts: [], shared: { bubbles: '123456', lobby: {} }, lobby: {} };
const t0 = performance.now();
actors.arena(f);
const step = (n = 1) => { for (let i = 0; i < n; i++) { f.time += f.dt; f.t += f.dt; for (const m of f.mowers) if (m) { m.x += Math.sin(m.yaw) * m.v * f.dt * 0.2; m.z += Math.cos(m.yaw) * m.v * f.dt * 0.2; } actors.frame(f); stage.actors.flush(); } };
step(12);
console.log('first 12 frames ms', (performance.now() - t0).toFixed(0));
const count = () => { let tris = 0, calls = 0; const rows = []; scene.traverse((o) => { if (!o.isMesh || !o.visible) return; let p = o.parent, ok = true; while (p) { if (!p.visible) ok = false; p = p.parent; } if (!ok) return; const g = o.geometry; let n = g.drawRange.count !== Infinity ? g.drawRange.count : g.index ? g.index.count : g.attributes.position.count; n /= 3; if (o.isInstancedMesh) n *= o.count; if (g.isInstancedBufferGeometry) n *= g.instanceCount; tris += n; calls++; rows.push((o.name || o.type) + ':' + Math.round(n)); }); return { calls, tris: Math.round(tris), rows: rows.join(' ') }; };
console.log(count());
for (const state of [0, 1, 2, 3, 4]) { for (const m of f.movers) m.state = state; step(20); }
for (const flag of Object.keys(F)) { for (const m of f.mowers) m.flags = F[flag]; step(12); }
for (const m of f.mowers) (m.flags = 0), (m.rope = m.slot % 2 ? m.slot : m.slot + 2);
step(3);
f.mowers[6].rope = 9;
f.mowers[7].rope = 9;
step(3);
for (const y of [0.1, 0.5, 1, 1, 0.5, 0]) { for (const m of f.mowers) m.y = y; step(3); }
const events = [{ type: 'ram', by: 0, to: 1, x: 0, z: 0, lost: 4, rear: 0, how: 0 }, { type: 'clang', by: 2, to: 3, x: 0, z: 0 }, { type: 'take', slot: 2, x: 1, z: 9, count: 4, gold: 1 }, { type: 'pick', slot: 0 }, { type: 'loop', slot: 1 }, { type: 'looped', slot: 2, by: 1 }, { type: 'goose', state: 2, to: 4 }, { type: 'rope', a: 0, b: 1, state: 2 }, { type: 'use', slot: 3, item: 0 }, { type: 'boost', slot: 1 }, { type: 'frenzy', slot: 1, on: 1 }, { type: 'shove', by: 1, to: 2 }];
for (const e of events) { actors.event(e, f); step(6); }
f.mowers.forEach((m) => (m.flags = F.SELL));
for (let i = 0; i < 6; i++) { f.mowers.forEach((m) => { m.bales--; m.pack = m.pack.slice(0, -1); }); step(6); }
f.shared.bubbles = '000000';
step(20);
f.screen = 'results';
f.shared.lobby = { results: { winners: [3], rows: [] } };
f.mowers.forEach((m) => (m.flags = m.slot === 3 ? F.CROWN : 0));
step(60);
console.log('results', count());
f.screen = 'title';
step(10);
const bad = [];
scene.traverse((o) => { if (o.isMesh) for (const [k, a] of Object.entries(o.geometry.attributes)) for (let i = 0; i < Math.min(a.array.length, 200000); i++) if (!Number.isFinite(a.array[i])) { bad.push(o.name + '.' + k); break; } });
console.log('NaN', bad);
f.screen = 'play';
const t1 = performance.now();
step(300);
console.log('frame ms', ((performance.now() - t1) / 300).toFixed(3), 'load', 'tops', [0, 1, 2, 3].map((i) => actors.top(i).toFixed(2)));
const children = scene.children.length;
for (let i = 0; i < 30; i++) { f.mowers.forEach((m) => (m.info.look = [(i + m.slot) % 8, i % 6, i % 11, 0, 0, 0, 0])); step(4); }
console.log('children before and after 30 looks', children, scene.children.length);
actors.dispose();
console.log('after dispose', scene.children.length);
