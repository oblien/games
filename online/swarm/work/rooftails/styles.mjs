const G = '/home/games/online/games/rooftails/src/';
const { BLOCKS } = await import(G + 'worlds/market/blocks.js'); const { default: layout } = await import(G + 'worlds/market/layout.js'); const { MeshBuilder } = await import(G + 'kit/mesh.js');
const sum = {}; for (const s of layout.solids) { if (!BLOCKS[s.style]) continue; const m = new MeshBuilder({ seed: 2 }), d = new MeshBuilder({ seed: 3 }); BLOCKS[s.style](m, s, d); const k = (sum[s.style] ??= [0, 0, 0]); k[0]++; k[1] += m.triangles; k[2] += d.triangles; }
console.log(Object.entries(sum).sort((a, b) => b[1][1] + b[1][2] - a[1][1] - a[1][2]).map(([k, v]) => k + ' x' + v[0] + ' ' + v[1] + '+' + v[2]).join('\n'));
