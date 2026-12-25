// THE SEAM TEST: original createWar() (renderer client) in Node, fed by the original dist/rules.js (authoritative host) via ctx.net.
import { ROOT, clock, now, fetched } from './dom-stub.mjs';
import { acquire } from '/home/games/online/testkit/slots.mjs'; const release = await acquire('archery-codemap', { kind: 'cpu' });
const t0 = now(); const X = await import('./war-node.mjs'); const R = await import(ROOT + 'dist/rules.js');
const { THREE, createWar, createCosmetics, createProfile, bus, loadCharacters, styleScene, W, gfx, viewMode, input } = X;
const N = +(process.env.N || 8); const lap = (() => { let t = now(); return n => { const d = now() - t; t = now(); console.log(n.padEnd(34), d.toFixed(0) + ' ms'); }; })();
console.log('gfx tier', gfx.tier, 'touch', process.env.TOUCH === '1');
const doc = document, hud = doc.createElement('canvas'), view = { w: 1280, h: 720, dpr: 1 };
const ctx = { THREE, renderer: null, view, hud: { canvas: hud, g: hud.getContext('2d') }, bus, input, isTouch: false, testMode: false };
ctx.profile = createProfile(bus, null); ctx.cosmetics = createCosmetics(ctx); lap('module eval + profile/cosmetics');
const fns = new Set(); let sent = null; ctx.net = { onTick: f => (fns.add(f), () => fns.delete(f)), send: i => { sent = i; }, isOnline: () => true, leave() {} };
await loadCharacters(); lap('loadCharacters (6 FBX+UAL+8 GLB)');
const war = createWar(ctx); lap('createWar (arena build)'); await new Promise(r => setTimeout(r, 1500)); styleScene(war.scene); lap('arena kit attach (incl 1500 wait)');
clock.virtual = true; const rng = Math.random, seats = Array.from({ length: Math.min(2, N) }, (_, i) => i + 1);
let st = R.init(seats, rng, { resources: { mode: 'team', size: N, difficulty: 'normal' } });
const events = {}; bus.on('war:over', e => { events.over = e; });
war.enter({ online: true, mode: 'team', seat: 1, team: 0, code: 'x' }); war.resize(1280, 720);
let acc = 0, frames = 0, upd = 0, hudT = 0, worst = 0, kinds = {}; const list = [];
for (let i = 0; i < +(process.env.FR || 2400); i++) {
  clock.t += 1000 / 60; acc += 1 / 60;
  if (acc >= .05) { acc -= .05; const mine = sent ? { ...sent, draw: (st.sim.tick % 14) < 7 ? 1 : 0 } : {}; st = R.step(st, { 1: mine, 2: { mx: .5, my: .3, ax: 1, ay: 0, draw: st.sim.tick % 12 < 6 ? 1 : 0 } }, 50, rng, seats);
    const v = JSON.parse(JSON.stringify(R.view(st, 1))); v.you = 'nobody'; for (const e of st.sim.events) kinds[e.type] = (kinds[e.type] || 0) + 1; for (const f of [...fns]) f({ view: v, tick: st.sim.tick, dt: 50, seats, waiting: [], done: null }); }
  const a = now(); war.update(1 / 60); const b = now(); war.afterRender(1 / 60); const c = now();
  if (i <= 300) { (globalThis.first ||= []).push(b - a); } if (i > 300) { frames++; upd += b - a; hudT += c - b; list.push(b - a); }
}
const F = globalThis.first.map((v, i) => [v, i]).sort((x, y) => y[0] - x[0]).slice(0, 10); console.log('slowest of the first 300 frames (ms@frame):', F.map(([v, i]) => v.toFixed(0) + '@' + i).join(' ')); list.sort((a, b) => a - b); console.log('ran', frames, 'frames,', N, 'archers. war.update ms avg', (upd / frames).toFixed(2), 'p95', list[Math.floor(list.length * .95)].toFixed(2), 'max', list.at(-1).toFixed(1), '| HUD 2D ms', (hudT / frames).toFixed(2), '| events seen', JSON.stringify(kinds));
console.log('state', W.state.players.length, 'players, tick', W.state.tick, 'me alive', W.state.players.find(p => p.id === 'you').alive, 'archers', Object.keys(W.archers).length, 'third person', W.third);
// ---- draw census
const scene = war.scene, cam = war.camera; scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const rows = new Map(); const tot = { draws: 0, tris: 0, vis: 0, visTris: 0, sh: 0, shTris: 0 };
const archRoots = new Map(Object.entries(W.archers).map(([k, A]) => [A.root, k])); const perArcher = {};
const label = o => { for (let p = o; p; p = p.parent) if (archRoots.has(p)) return 'archers'; if (o.name?.startsWith('arena-kit')) return 'arena kit GLB'; if (o.isInstancedMesh) return 'instanced: ' + (o.name || o.geometry.type) + ' x' + o.count; if (o.isSprite) return 'sprites'; for (let p = o; p; p = p.parent) if (p === cam) return 'first-person bow'; return 'merged/other static'; };
scene.traverse(o => { if (!(o.isMesh || o.isLine || o.isPoints || o.isSprite)) return; let v = true; for (let p = o; p; p = p.parent) if (!p.visible) v = false; if (!v) return;
  const g = o.geometry; let n = g.index ? g.index.count : g.attributes.position?.count || 0; if (g.drawRange.count !== Infinity) n = Math.min(n, g.drawRange.count); const inst = o.isInstancedMesh ? o.count : 1; if (!n || !inst) return;
  const draws = Array.isArray(o.material) ? Math.max(1, g.groups.length) : 1, tris = o.isMesh ? n / 3 * inst : 0; const inView = !o.frustumCulled || o.isSprite || fr.intersectsObject(o);
  tot.draws += draws; tot.tris += tris; if (inView) { tot.vis += draws; tot.visTris += tris; } if (o.castShadow) { tot.sh += draws; tot.shTris += tris; }
  const k = label(o), r = rows.get(k) || { draws: 0, tris: 0, vis: 0, visTris: 0, sh: 0, shTris: 0 }; r.draws += draws; r.tris += tris; if (inView) { r.vis += draws; r.visTris += tris; } if (o.castShadow) { r.sh += draws; r.shTris += tris; } rows.set(k, r);
  for (let p = o; p; p = p.parent) if (archRoots.has(p)) { const q = perArcher[archRoots.get(p)] ||= { draws: 0, tris: 0, sh: 0, parts: [] }; q.draws += draws; q.tris += tris; if (o.castShadow) q.sh += draws; q.parts.push((o.name || o.type) + ':' + Math.round(tris)); } });
const f = r => `draws ${String(r.draws).padStart(4)} tris ${String(Math.round(r.tris)).padStart(8)} | in view ${String(r.vis).padStart(4)} / ${String(Math.round(r.visTris)).padStart(8)} | shadow ${String(r.sh).padStart(4)} / ${String(Math.round(r.shTris)).padStart(8)}`;
for (const [k, r] of [...rows].sort((a, b) => b[1].tris - a[1].tris).slice(0, 26)) console.log('  ' + k.slice(0, 46).padEnd(46), f(r)); console.log('  TOTAL'.padEnd(48), f(tot));
const [pk, pa] = Object.entries(perArcher)[1]; console.log('one archer (' + pk + ') draws', pa.draws, 'tris', Math.round(pa.tris), 'shadow draws', pa.sh, pa.parts.join(' ').slice(0, 700));
const FBX = /^(Ranger|Ranger_Bow|ArmGuard[RL]|Cloak|Pouch|Shoelace[LR]|Guard|Rogue|Rogue_Dagger|Face|Belt|Monk|Monk001|Cleric|Cleric_Staff|Head|ShoulderPad.*|Warrior.*|Wizard.*)$/;
for (const [id, A] of Object.entries(W.archers)) { const vis = []; A.root.traverse(o => { let v = true; for (let p = o; p && p !== A.root; p = p.parent) if (!p.visible) v = false; if (o.isMesh && v) vis.push(o); }); const lk = W.lookOf[id] || {}, body = vis.find(o => /_(Male|Female)$/.test(o.name));
  console.log('  ' + id.padEnd(4), String(W.charOf[id]).padEnd(8), String(lk.race).padEnd(11), String(lk.outfit).padEnd(11), String(lk.bow).padEnd(8), 'body', body ? body.name + ' ' + Math.round((body.geometry.index || body.geometry.attributes.position).count / 3) : 'NONE', '| visible class-FBX meshes:', vis.filter(o => FBX.test(o.name)).map(o => o.name).join(',') || 'none'); }
let lights = []; scene.traverse(o => { if (o.isLight) lights.push(o.type + (o.castShadow ? '(shadow ' + o.shadow.mapSize.x + ')' : '') + ':' + o.intensity.toFixed(2)); }); console.log('lights', lights.join(', ')); console.log('files fetched', fetched.length, 'total boot', ((now() - t0) / 1000).toFixed(1) + ' s'); release(); process.exit(0);
