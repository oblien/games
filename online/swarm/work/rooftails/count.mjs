const { default: w } = await import('/home/games/online/games/rooftails/src/worlds/market/index.js');
const t0 = Date.now(), c = w.kit.scene(); let n = 0;
for (const k of c) { n += k.mesh.triangles; let bad = 0; for (const v of k.mesh.pos) if (!Number.isFinite(v)) bad++; for (const v of k.mesh.normal) if (!Number.isFinite(v)) bad++; console.log(k.name.padEnd(20), k.zone, k.mesh.triangles, bad ? 'NAN ' + bad : ''); }
console.log(n, Date.now() - t0, 'ms');
console.log(w.kit.moving().map((m) => m.id + ' ' + m.mesh.triangles).join(', '));
