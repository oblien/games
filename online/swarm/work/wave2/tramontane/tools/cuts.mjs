// Finds contiguous pieces of the original section tables that would make a good short trail (plain arithmetic, no game code).
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../jeu-B6rSYFbL.js', import.meta.url), 'utf8');
const names = { morzine: 'Ve', whistler: 'Te', fortwilliam: 'Se', andorre: 'Pe', valdisole: 'Ae', moab: 'ke' };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const read = (id) => {
  const at = src.search(new RegExp(`\\b${id} = \\[\\n`));
  let i = src.indexOf('[', at), depth = 0, j = i;
  for (; j < src.length; j++) { if (src[j] === '[') depth++; if (src[j] === ']' && --depth === 0) break; }
  return JSON.parse(src.slice(i, j + 1).replace(/([{,]\s*)([a-z]+):/gi, '$1"$2":').replace(/,(\s*[\]}])/g, '$1').replace(/([\s:\[,-])\.(\d)/g, '$10.$2'));
};
const turnLen = (v, T) => { const C = clamp(T * 0.45, 5, 14); return Math.max(2 * C, Math.abs(v) * T + C); };
for (const [place, id] of Object.entries(names)) {
  const t = read(id), found = [];
  for (let a = 0; a < t.length; a++) for (let b = a + 4; b < t.length; b++) {
    let len = 0, h = t[a][0], f = { saut: 0, bosses: 0, marche: 0, pierres: 0, racines: 0, bank: 0, hair: 0, turn: 0 };
    for (let i = a; i <= b; i++) {
      const [deg, l, o = {}] = t[i], v = (deg - h) * Math.PI / 180;
      if (i > a && Math.abs(v) > 0.01) { len += turnLen(v, o.rayon ?? 24); f.turn++; if (o.releve) f.bank++; if (Math.abs(v) > 1.6) f.hair++; }
      h = deg; len += l;
      for (const k of ['saut', 'bosses', 'marche', 'pierres', 'racines']) if (o[k]) f[k]++;
    }
    if (len < 430 || len > 540) continue;
    const kinds = [f.saut, f.bosses, f.marche, f.pierres, f.racines, f.hair].filter(Boolean).length;
    found.push({ a, b, len, f, score: 2 * Math.min(f.saut, 3) + 2 * Math.min(f.hair, 1) + 1.2 * Math.min(f.bosses, 1) + Math.min(f.marche, 1) + 0.4 * f.bank + kinds });
  }
  found.sort((x, y) => y.score - x.score);
  for (const c of found.slice(0, 2)) console.log(place.padEnd(12), `sections ${c.a}..${c.b}`.padEnd(17), `${c.len.toFixed(0)} m`, JSON.stringify(c.f));
}
