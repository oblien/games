// Reads the section tables as plain data (no game code is executed) and applies the length formula of class yx (#e).
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../jeu-B6rSYFbL.js', import.meta.url), 'utf8');
const names = { morzine: 'Ve', whistler: 'Te', fortwilliam: 'Se', andorre: 'Pe', valdisole: 'Ae', moab: 'ke' };
const flower = { morzine: [245, 210, 184], whistler: [195, 166, 145], fortwilliam: [202, 172, 150], andorre: [180, 153, 135], valdisole: [178, 152, 134], moab: [188, 160, 140] };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
for (const [place, id] of Object.entries(names)) {
  const at = src.search(new RegExp(`\\b${id} = \\[\\n`));
  let i = src.indexOf('[', at), depth = 0, j = i;
  for (; j < src.length; j++) { if (src[j] === '[') depth++; if (src[j] === ']' && --depth === 0) break; }
  const json = src.slice(i, j + 1).replace(/([{,]\s*)([a-z]+):/gi, '$1"$2":').replace(/,(\s*[\]}])/g, '$1').replace(/([\s:\[,-])\.(\d)/g, '$10.$2');
  const sections = JSON.parse(json);
  const Qe = 0.5;
  let n = 16 / Qe, heading = sections[0][0] * Math.PI / 180, width = [], turn = 0, maxTurn = 0;
  const feat = { saut: 0, bosses: 0, marche: 0, pierres: 0, racines: 0 };
  let rock = 0, root = 0, hair = 0;
  for (const [deg, len, o = {}] of sections) {
    const h = deg * Math.PI / 180, v = h - heading, T = o.rayon ?? 24;
    if (Math.abs(v) > 0.01) {
      const C = clamp(T * 0.45, 5, 14), S = Math.max(2 * C, Math.abs(v) * T + C), M = Math.round(S / Qe);
      n += M; turn++; if (Math.abs(v) > 1.6) hair++;
      for (let k = 0; k < M; k++) width.push(1.16 + (o.large ?? 0) + 0.55 * (o.releve ?? 0) * 0.8);
    }
    heading = h; n += len / Qe;
    for (let k = 0; k < len / Qe; k++) width.push(1.16 + (o.large ?? 0));
    for (const f of Object.keys(feat)) if (o[f]) feat[f]++;
    if (o.pierres) rock += len; if (o.racines) root += len;
  }
  n += 60 / Qe;
  const total = (n - 1) * Qe, length = total - 60 - 16;
  width.sort((a, b) => a - b);
  const t = flower[place];
  console.log(place.padEnd(12), 'sections', sections.length, 'length', length.toFixed(0), 'm', 'turns', turn, 'hairpins', hair, JSON.stringify(feat), 'rocky', rock, 'm rooty', root, 'm',
    'full width median', (2 * width[width.length >> 1]).toFixed(1), 'min', (2 * width[0]).toFixed(1), 'max', (2 * width.at(-1)).toFixed(1),
    'avg km/h at 1/2/3 flowers', t.map((x) => (length / x * 3.6).toFixed(0)).join('/'));
}
