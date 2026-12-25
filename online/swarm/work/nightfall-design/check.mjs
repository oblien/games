import { maps, open, field } from './maps.mjs';
import { createRequire } from 'node:module';
const sharp = createRequire('/home/games/package.json')('sharp');
const SPEED = 4.3; let bad = 0; const fail = (m) => { bad++; console.log('FAIL', m); };
for (const [id, m] of Object.entries(maps)) {
  const wings = [...new Set(Object.values(m.rooms).map((r) => r.wing))].filter((w) => w !== 'hub');
  // overlaps between rooms, halls touch both ends
  const R = Object.entries(m.rooms), hit = (a, b, g = 0) => a[0] < b[0] + b[2] + g && b[0] < a[0] + a[2] + g && a[1] < b[1] + b[3] + g && b[1] < a[1] + a[3] + g;
  for (let i = 0; i < R.length; i++) for (let j = 0; j < i; j++) if (hit(R[i][1].rect, R[j][1].rect, 1)) fail(`${id} rooms too close ${R[i][0]} ${R[j][0]}`);
  for (const [r, a, b] of m.halls) for (const e of [a, b]) if (e !== 'window') {
    const t = m.rooms[e].rect, touchX = (r[0] === t[0] + t[2] || r[0] + r[2] === t[0]) && r[1] >= t[1] && r[1] + r[3] <= t[1] + t[3];
    const touchY = (r[1] === t[1] + t[3] || r[1] + r[3] === t[1]) && r[0] >= t[0] && r[0] + r[2] <= t[0] + t[2];
    if (!touchX && !touchY) fail(`${id} hall ${a}-${b} does not meet ${e}`);
  }
  for (const [r, a, b] of m.halls) for (const [n, q] of R) if (n !== a && n !== b && hit(r, q.rect)) fail(`${id} hall ${a}-${b} crosses ${n}`);
  const inside = (n, p, k = .4) => { const [x, y, w, h] = m.rooms[n].rect; return p[0] >= x + k && p[0] <= x + w - k && p[1] >= y + k && p[1] <= y + h - k; };
  for (const [n, l] of Object.entries(m.stations)) l.forEach((p) => inside(n, p, .8) || fail(`${id} station outside ${n}`));
  for (const net of Object.values(m.hatches)) for (const [n, p] of Object.entries(net)) inside(n, p, .8) || fail(`${id} hatch outside ${n}`);
  for (const t of m.tubes) { inside(t.from, t.a) || fail('tube a'); inside(t.to, t.b) || fail('tube b'); }
  const states = [[], ...wings.map((w) => [w]), ...wings.flatMap((a, i) => wings.slice(i + 1).map((b) => [a, b]))];
  for (const f of states) {
    const { rooms, halls } = open(m, f), names = rooms.map(([n]) => n), st = names.flatMap((n) => m.stations[n].map((p) => [n, p]));
    const F = st.map(([, p]) => field(m, f, p)); const all = [];
    st.forEach(([a], i) => st.forEach(([b, p], j) => { if (a !== b) all.push(F[i](p)); }));
    if (all.some((v) => !Number.isFinite(v))) fail(`${id} ${f} disconnected`);
    all.sort((a, b) => a - b); const mean = all.reduce((a, b) => a + b, 0) / all.length;
    const toSub = field(m, f, m.sub), far = Math.max(...st.map(([, p]) => toSub(p)));
    // loops: a dead end room has one hall
    const deg = Object.fromEntries(names.map((n) => [n, halls.filter(([, a, b]) => a === n || b === n).length]));
    console.log(id.padEnd(7), ('flooded ' + (f.join('+') || 'none')).padEnd(22), 'rooms', String(names.length).padEnd(3), 'walk mean', (mean / SPEED).toFixed(1) + 's', 'max', (all.at(-1) / SPEED).toFixed(1) + 's', 'to sub max', (far / SPEED).toFixed(1) + 's', 'dead ends', Object.entries(deg).filter(([, v]) => v < 2).map(([k]) => k).join(',') || '-');
  }
  // picture
  const [W, H] = m.size, k = 16, col = { hub: '#2f7fa8', west: '#c98a3d', north: '#6b62c9', east: '#c2574f', south: '#6b62c9' };
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * k}" height="${H * k}"><rect width="100%" height="100%" fill="#071a33"/>`;
  for (const [r] of m.halls) s += `<rect x="${r[0] * k}" y="${r[1] * k}" width="${r[2] * k}" height="${r[3] * k}" fill="#3b5f7d"/>`;
  for (const [n, r] of R) { const [x, y, w, h] = r.rect; s += `<rect x="${x * k}" y="${y * k}" width="${w * k}" height="${h * k}" fill="${col[r.wing]}" stroke="#dff" stroke-width="2"/><text x="${(x + w / 2) * k}" y="${(y + h / 2) * k + 5}" fill="#fff" font-size="17" text-anchor="middle" font-family="sans-serif">${r.name}</text>`; }
  for (const r of m.solids ?? []) s += `<rect x="${r[0] * k}" y="${r[1] * k}" width="${r[2] * k}" height="${r[3] * k}" fill="#04101f"/>`;
  for (const l of Object.values(m.stations)) for (const p of l) s += `<circle cx="${p[0] * k}" cy="${p[1] * k}" r="7" fill="#ffd345"/>`;
  const nc = { amber: '#ffb020', cyan: '#39e6ff', red: '#ff5a6e' };
  for (const [c, net] of Object.entries(m.hatches)) { const P = Object.values(net); s += `<polyline points="${P.map((p) => p.map((v) => v * k).join(',')).join(' ')}" fill="none" stroke="${nc[c]}" stroke-dasharray="5 6" stroke-width="2" opacity=".7"/>`; for (const p of P) s += `<rect x="${p[0] * k - 8}" y="${p[1] * k - 8}" width="16" height="16" fill="${nc[c]}"/>`; }
  for (const t of m.tubes) s += `<line x1="${t.a[0] * k}" y1="${t.a[1] * k}" x2="${t.b[0] * k}" y2="${t.b[1] * k}" stroke="#7dffcf" stroke-width="5" opacity=".6"/>`;
  s += `<circle cx="${m.button[0] * k}" cy="${m.button[1] * k}" r="13" fill="#ff3355"/><rect x="${m.sub[0] * k - 16}" y="${m.sub[1] * k - 9}" width="32" height="18" rx="9" fill="#9771ff"/></svg>`;
  await sharp(Buffer.from(s)).png().toFile(`./${id}.png`);
}
console.log(bad ? bad + ' problems' : 'layouts ok');
