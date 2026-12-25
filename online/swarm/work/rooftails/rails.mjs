const G = '/home/games/online/games/rooftails/src/';
const P = await import(G + 'worlds/market/parts.js'); const { default: layout } = await import(G + 'worlds/market/layout.js'); const { MeshBuilder } = P;
const zoneAt = (x, z) => layout.zones.findIndex(({ rect: [a, b, c, d] }) => x > a - 0.25 && x < c + 0.25 && z > b - 0.25 && z < d + 0.25), sum = {};
for (const s of layout.solids.filter((v) => v.style === 'rail')) { const m = new MeshBuilder(), z = layout.zones[zoneAt(s.x, s.z)].id; P.rail(m, s, z); const k = (sum[z] ??= [0, 0]); k[0] += m.triangles; k[1] += Math.max(s.w, s.d); }
console.log(sum);
const t = (name, fn) => { const m = new MeshBuilder(); fn(m); console.log(name, m.triangles); };
t('lantern string 5', (m) => P.lanterns(m, [0, 4, 0], [6, 4, 0], 0.4, 5, [1, 2]));
t('bulbs 22', (m) => P.bulbs(m, [0, 4, 0], [6, 4, 0], 0.4, 22, [1, 2]));
t('paper lantern 5', (m) => P.paperLantern(m, 0, 0, 0, 0.2, 0.5, 1, { ribs: 5 }));
t('roof 6.3x4.7', (m) => P.tileRoof(m, 0, 0, 0, 6.3, 4.7, 1));
t('sign RAMEN', (m) => P.sign(m, 0, 0, 2, 0.5, 1, 'ARCADE', 2, { frame: 3 }));
t('blade 3', (m) => P.blade(m, 0, 0, 0.5, 2, 1, ['tea', 'moon', 'fish'], 2, { frame: 3 }));
t('neonCat', (m) => P.neonCat(m, 0, 0, 1, 1));
t('poster0', (m) => P.poster(m, 0, 0, 0.5, 0)); t('poster5', (m) => P.poster(m, 0, 0, 0.5, 5)); t('poster3', (m) => P.poster(m, 0, 0, 0.5, 3)); t('poster2', (m) => P.poster(m, 0, 0, 0.5, 2));
t('litWindow', (m) => P.litWindow(m, 0, 0, 1, 1, 1)); t('ac', (m) => P.acUnit(m, 0, 3)); t('bamboo', (m) => P.bamboo(m, 0, 0, 0, 2.6)); t('pole', (m) => P.pole(m, 0, 0, 0, 3)); t('washing 8', (m) => P.washing(m, [0, 3, 0], [7, 3, 0], 0.2, [['sheet', 1], ['shirt', 2], ['sock', 3], ['pants', 4], ['sheet', 1], ['shirt', 2], ['fish', 3], ['pants', 4]]));
t('handrail', (m) => P.handrail(m, 0, [-9, 1.45], [-5.4, 0], 1)); t('shadeLamp', (m) => P.shadeLamp(m, 0, 0, 0, 0.2, 1, 1, 1)); t('kite', (m) => P.kite(m, 0, 0, 0, 1, 1, 2));
