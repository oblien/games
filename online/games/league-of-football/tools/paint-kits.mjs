// Team kits for the three original heroes: finds shirt, shorts and socks on their textures and writes one mask per hero. Owner: heroes.
//   node tools/paint-kits.mjs            writes art/export/heroes/mask_{kira,nova,zane}.webp (512 px)
// Mask: red = team colour goes here, green = accent colour goes here, blue = light and shade of the cloth (half = unchanged).
// Everything black keeps the original paint: hair, skin, gloves, boots, eyes. src/view/heroes/kit.js mixes the colours in the shader.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { decode, loadGlb, modelPath } from './render-portraits.mjs';

const root = join(import.meta.dirname, '..'), SIZE = 1024, OUT = 512;
const REGION = { none: 0, torso: 1, thigh: 2, shin: 3, foot: 4, arm: 5, head: 6 };
/** Part of the body a joint belongs to. Sleeves hang on the upper arm. */
const regionOf = (joint) => (/^(neck|[Hh]ead)/.test(joint) ? REGION.head : /(ForeArm|Hand)$/.test(joint) ? REGION.arm : /(Foot|ToeBase)$/.test(joint) ? REGION.foot : /^(Left|Right)Leg$/.test(joint) ? REGION.shin : /UpLeg$/.test(joint) ? REGION.thigh : REGION.torso);

const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Distance of two hues in degrees. */
const apart = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const cloth = (r) => r === REGION.torso || r === REGION.thigh || r === REGION.shin;

/**
 * What a pixel of the kit is: [team colour 0..1, accent 0..1, brightness of plain cloth here]. p: place on the standing body in metres, back = it faces backwards.
 * h in degrees, s and v 0..1. Skin is orange and light, so it never matches. `number`: painted on the back, where the original has none.
 */
const PAINT = {
  // Royal blue cloth takes the team colour, the white fields in front stay white. The grey back takes it too: from behind is how friends see each other.
  kira: { base: 0.42, number: { text: '9', y: 1.235, size: 0.2 }, pick: (h, s, v, r, p) => {
    const blue = soft(0.22, 0.42, s) * (1 - soft(28, 48, apart(h, 222))), hood = r === REGION.head && p.y < 1.5, grey = (r === REGION.torso || r === REGION.thigh) && p.back && (r === REGION.torso || p.y > 0.74) ? (1 - soft(0.2, 0.34, s)) * soft(0.2, 0.3, v) : 0;
    return [cloth(r) || hood ? Math.max(blue, grey) : 0, 0, grey > blue ? 0.98 : 0.42];
  } },
  // Black cloth takes the team colour, the red flames turn into the accent. That way she is still the dark one. The pony tail hangs over the shoulders.
  nova: { base: 0.2, number: { text: '7', y: 1.2, size: 0.21 }, pick: (h, s, v, r, p) => {
    const red = soft(0.42, 0.6, s) * (1 - soft(22, 34, apart(h, 352))) * soft(0.12, 0.22, v), hair = p.y > 1.425 || (p.y > 1.33 && p.x < -0.03 && p.z < -0.065);
    return cloth(r) && !hair ? [(1 - red) * (1 - soft(0.34, 0.5, v) * soft(0.2, 0.3, s)) * (1 - soft(0.45, 0.6, v)), red] : [0, hair || r === REGION.head || r === REGION.arm ? 0 : red];
  } },
  // Navy cloth takes the team colour, gold stays gold.
  zane: { base: 0.23, pick: (h, s, v, r) => [cloth(r) ? (1 - soft(0.36, 0.5, v)) * (1 - soft(0.3, 0.5, s) * (1 - soft(45, 80, apart(h, 40)))) : 0, 0] },
};

/** Which part of the body every texel shows, and where it is on the standing body [x, y, z, how much it faces forward]: the triangles drawn into the texture. */
function regions(m) {
  const map = new Uint8Array(SIZE * SIZE), place = new Float32Array(SIZE * SIZE * 4), of = m.names.map(regionOf), votes = new Float32Array(7);
  for (let t = 0; t < m.index.length; t += 3) {
    votes.fill(0);
    for (let c = 0; c < 3; c++) for (let k = 0; k < 4; k++) votes[of[m.joints[m.index[t + c] * 4 + k]]] += m.weights[m.index[t + c] * 4 + k];
    const best = votes.indexOf(Math.max(...votes)), [a, b, c] = [0, 1, 2].map((k) => [m.uv[m.index[t + k] * 2] * SIZE, m.uv[m.index[t + k] * 2 + 1] * SIZE]);
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 1e-6) continue;
    const pad = 1.2 / Math.sqrt(Math.abs(area)), P = (k, c) => m.pos[m.index[t + k] * 3 + c], nz = (m.nor[m.index[t] * 3 + 2] + m.nor[m.index[t + 1] * 3 + 2] + m.nor[m.index[t + 2] * 3 + 2]) / 3; // half a texel over the edge, so seams are covered
    for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])) - 1); y <= Math.min(SIZE - 1, Math.ceil(Math.max(a[1], b[1], c[1])) + 1); y++) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])) - 1); x <= Math.min(SIZE - 1, Math.ceil(Math.max(a[0], b[0], c[0])) + 1); x++) {
      const px = x + 0.5, py = y + 0.5, u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area, v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
      if (u < -pad || v < -pad || u + v > 1 + pad) continue;
      const i = y * SIZE + x, w = 1 - u - v;
      map[i] = best; for (let k = 0; k < 3; k++) place[i * 4 + k] = P(0, k) * u + P(1, k) * v + P(2, k) * w;
      place[i * 4 + 3] = nz;
    }
  }
  return { map, place };
}
/** A number as a square picture, alpha only. */
async function digits(text) {
  const n = 256, svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><text x="128" y="222" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-weight="900" font-size="262">${text}</text></svg>`;
  const { data } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return (u, v) => { const x = Math.floor(u * n), y = Math.floor(v * n); return x < 0 || y < 0 || x >= n || y >= n ? 0 : data[(y * n + x) * 4 + 3] / 255; };
}

export async function paint(id) {
  const m = loadGlb(modelPath(id)), tex = await decode(m.image, SIZE), { map, place } = regions(m), rule = PAINT[id], out = new Float32Array(SIZE * SIZE * 3), glyph = rule.number ? await digits(rule.number.text) : null;
  const covered = new Uint8Array(SIZE * SIZE), p = { x: 0, y: 0, z: 0, back: false };
  for (let i = 0; i < SIZE * SIZE; i++) {
    if (!map[i]) continue;
    covered[i] = 1;
    const r = tex.data[i * 4] / 255, g = tex.data[i * 4 + 1] / 255, b = tex.data[i * 4 + 2] / 255, v = Math.max(r, g, b), d = v - Math.min(r, g, b), s = v ? d / v : 0;
    const h = d < 1e-4 ? 0 : v === r ? (((g - b) / d + 6) % 6) * 60 : v === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60;
    p.x = place[i * 4]; p.y = place[i * 4 + 1]; p.z = place[i * 4 + 2]; p.back = place[i * 4 + 3] < -0.1;
    let [main, trim, base = rule.base] = rule.pick(h, s, v, map[i], p); const light = 0.3 * r + 0.55 * g + 0.15 * b;
    if (glyph && map[i] === REGION.torso && place[i * 4 + 3] < -0.45) { const N = rule.number, k = glyph(0.5 - p.x / N.size, 0.5 - (p.y - N.y) / N.size); main *= 1 - k; trim = Math.max(trim * (1 - k), k); }
    out[i * 3] = main; out[i * 3 + 1] = trim;
    // Folds and seams stay visible, but softly: the cloth must read as one colour from far away.
    out[i * 3 + 2] = 0.5 * Math.min(1.7, Math.max(0.5, (light / (base * 0.62)) ** 0.45));
  }
  // Grow the islands over the empty space between them, otherwise mip maps pull dark seams over the body.
  let edge = [];
  for (let i = 0; i < SIZE * SIZE; i++) if (!covered[i]) edge.push(i);
  for (let pass = 0; pass < 12 && edge.length; pass++) {
    const rest = [], done = [];
    for (const i of edge) {
      const x = i % SIZE, y = (i / SIZE) | 0; let n = 0, a = 0, b = 0, c = 0;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const X = x + dx, Y = y + dy, j = Y * SIZE + X; if (X < 0 || Y < 0 || X >= SIZE || Y >= SIZE || !covered[j]) continue; n++; a += out[j * 3]; b += out[j * 3 + 1]; c += out[j * 3 + 2]; }
      if (n) done.push([i, a / n, b / n, c / n]); else rest.push(i);
    }
    for (const [i, a, b, c] of done) { out[i * 3] = a; out[i * 3 + 1] = b; out[i * 3 + 2] = c; covered[i] = 1; }
    edge = rest;
  }
  for (const i of edge) out[i * 3 + 2] = 0.5;
  const share = [0, 0]; let n = 0;
  for (let i = 0; i < SIZE * SIZE; i++) if (cloth(map[i])) { n++; share[0] += out[i * 3]; share[1] += out[i * 3 + 1]; }
  const image = sharp(Buffer.from(Uint8Array.from(out, (v) => Math.round(255 * Math.min(1, Math.max(0, v))))), { raw: { width: SIZE, height: SIZE, channels: 3 } }).blur(0.8).resize(OUT, OUT, { kernel: 'cubic' });
  return { image, main: share[0] / n, trim: share[1] / n };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const id of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PAINT)) {
    const { image, main, trim } = await paint(id), path = join(root, 'art/export/heroes', 'mask_' + id + '.webp'), { size } = await image.webp({ quality: 88, effort: 5 }).toFile(path);
    console.log(id.padEnd(5), 'team colour on ' + Math.round(main * 100) + ' % of shirt, shorts and socks, accent ' + Math.round(trim * 100) + ' %,', (size / 1024).toFixed(1), 'KB');
  }
}
