// The garden uses the same untextured, two-sided batch as the bunting.
// Shapes and light gradients are baked at construction, with no per-frame work.
import THREE from '../shared/three.js';
import {
  comfort
} from '../fx/comfort.js';
import {
  makeRng
} from '../shared/textures.js';

const tau = Math.PI * 2,
  low = comfort.coarse;
const rgb = h => new THREE.Color(h).toArray();
const greens = ['#608242', '#7d9547', '#618a45', '#56874e', '#99ab53'].map(rgb);
const [rose, shell, ivory, lavender, periwinkle, apricot, honey] = ['#e75673', '#ffb0af', '#fff6d7', '#c49bdc', '#8585d3', '#ff9c64', '#edbc52'].map(rgb);
const gardens = [
  [rose, shell, ivory],
  [periwinkle, lavender, ivory],
  [apricot, honey, ivory],
  [rose, lavender, shell]
];
const pollen = rgb('#ffcf57'),
  amber = rgb('#c46425'),
  stem = rgb('#65803e'),
  root = rgb('#405931');
const uv = [0, 0];
const shift = ([x, y, z], a, d, dy) => [x + d * Math.cos(a), y + dy, z + d * Math.sin(a)];
const light = (col, f) => col.map(c => c * f);

function face(B, a, b, c, ca, cb, cc) {
  B.tri('cloth', a, b, c, uv, uv, uv, ca, cb, cc);
}

// Raised midrib with opposing folds, a dark petiole and a lighter free tip.
function leaf(B, base, a, reach, rise, width, arch, color) {
  const mid = shift(base, a, .51 * reach, .54 * rise + arch);
  const tip = shift(base, a, reach, rise);
  const vein = light(color, 1.17),
    edge = light(color, .72);
  for (const side of [-1, 1]) {
    const across = a + side * Math.PI / 2;
    if (low) {
      const rim = shift(mid, across, width, -.3 * width);
      face(B, base, rim, mid, root, edge, vein);
      face(B, mid, rim, tip, vein, edge, color);
    } else {
      const heel = shift(shift(base, a, .28 * reach, .28 * rise + .79 * arch), across, width * .88, -.28 * width);
      const shoulder = shift(shift(base, a, .65 * reach, .65 * rise + .86 * arch), across, width, -.28 * width);
      face(B, base, heel, mid, root, edge, vein);
      face(B, heel, shoulder, mid, edge, color, vein);
      face(B, mid, shoulder, tip, vein, color, color);
    }
  }
}

function foliage(B, base, r, scale, n) {
  const spin = r() * tau;
  for (let i = 0; i < n; i++) {
    const a = spin + i * 2.4,
      tall = i % 3 === 0;
    const reach = scale * ((tall ? .32 : .67) + .38 * r());
    leaf(B, base, a, reach, scale * ((tall ? .64 : .15) + .39 * r()),
      scale * (.21 + .11 * r()), scale * (.19 + .17 * r()), greens[Math.floor(r() * greens.length)]);
  }
}

// Tip the whole corolla toward the street, then cup each petal around its centre.
function blossom(B, base, center, a, tilt, size, color, r) {
  const ca = Math.cos(a),
    sa = Math.sin(a),
    ct = Math.cos(tilt),
    st = Math.sin(tilt);
  const point = (t, distance, height) => {
    const x = size * (distance * Math.cos(t) * ct + height * st);
    const z = size * distance * Math.sin(t);
    return [center[0] + ca * x + sa * z, center[1] + size * (height * ct - distance * Math.cos(t) * st), center[2] + sa * x - ca * z];
  };
  const side = a + Math.PI / 2;
  B.quad('cloth', shift(base, side, -.006, 0), shift(base, side, .006, 0),
    shift(center, side, .004, 0), shift(center, side, -.004, 0), undefined, root, stem);
  const count = color === ivory ? 8 : 5,
    arc = tau / count,
    spin = r() * tau;
  const shade = light(color, .4),
    tip = light(color, 1.16),
    disc = point(0, 0, .23);
  for (let i = 0; i < count; i++) {
    const t = spin + i * arc,
      len = .89 + r() * .16;
    const left = point(t - arc * .5, .62, .14),
      right = point(t + arc * .5, .62, .14);
    const end = point(t, len, .18);
    const l = point(t - arc * .3, len * .91, .24),
      h = point(t + arc * .3, len * .91, .24);
    face(B, center, left, l, shade, color, tip);
    face(B, center, l, end, shade, tip, color);
    face(B, center, end, h, shade, color, tip);
    face(B, center, h, right, shade, tip, color);
    face(B, point(t, .27, .06), point(t + arc, .27, .06), disc, amber, amber, pollen);
  }
}

// Ground-floor boxes share a seed with their house. Use seven samples per
// clump so changes in leaf count cannot move adjacent barrels or ivy.
export function flowers(B, x, y, z, len, count, random) {
  let palette;
  for (let i = 0; i < count; i++) {
    const seed = random(),
      t = (i + .35 + random() * .3) / count;
    const base = [x + len * t, y - .045, z + random() * .09];
    const a = 1.2 + random() * .8,
      height = .15 + random() * .14,
      radius = .072 + random() * .028;
    const r = makeRng(1 + Math.floor(random() * 1e6));
    if (!palette) palette = gardens[Math.floor(seed * gardens.length)];
    foliage(B, base, r, .172, low ? 5 : 6);
    blossom(B, base, shift(base, a, .073, height), a, .78 + r() * .67, radius, palette[Math.floor(i / 2) % 3], r);
  }
}

export function treeBorder(B, radius, seed) {
  const r = makeRng(seed),
    count = Math.round(radius * (low ? 20 : 27));
  const palette = gardens[seed % gardens.length];
  for (let i = 0; i < count; i++) {
    const a = (i + .15 * r()) * tau / count;
    const base = shift([0, .15, 0], a, radius - .217 - .11 * r(), 0);
    foliage(B, base, r, .26 + .04 * r(), low ? 8 : 10);
    leaf(B, base, a + r() * .54 - .27, .285 + r() * .094, .088, .063, .114, greens[i % 5]);
    const color = palette[Math.floor(i / 4) % 3];
    for (let j = 0; j < (low ? 1 : 2); j++) {
      const dir = a + (j ? 2.44 : -.6) + (r() - .5) * .47;
      const center = shift(base, dir, .12 + r() * .046, .26 + j * .076 + r() * .092);
      blossom(B, base, center, a + r() - .5, .44 + r() * .64, .077 + .034 * r(), color, r);
    }
  }
}

export function basket(B, x, y, z, r) {
  const palette = gardens[Math.floor(r() * gardens.length)];
  foliage(B, [x, y, z], r, .192, low ? 8 : 12);
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8 + .21 * r(),
      base = shift([x, y, z], a, .126, 0);
    foliage(B, base, r, .14, low ? 3 : 4);
    blossom(B, base, shift(base, a, .075, .075 + .074 * r()), a, 1.24 + .55 * r(), .084, palette[(i >> 1) % 3], r);
    if (i % 2) continue;
    // A few strings of paired leaves spill over the rim.
    let last = shift(base, a, .073, .015);
    const length = 4 + Math.floor(r() * 4);
    for (let j = 0; j < length; j++) {
      const end = shift(last, a + 1.4 * Math.sin(j), .017, -.054);
      const side = a + Math.PI / 2;
      B.quad('cloth', shift(last, side, -.005, 0), shift(last, side, .005, 0),
        shift(end, side, .004, 0), shift(end, side, -.004, 0), undefined, stem);
      leaf(B, last, a + (j % 2 ? 1 : -1), .084 - .006 * j, -.074, .043 - .003 * j, .024, greens[(i + j) % 5]);
      last = end;
    }
    leaf(B, last, a, .027, -.061, .022, .011, greens[i % 5]);
  }
}

// Square limestone planters use the carved Blender shell, with a simple inner
// liner supporting the soil and planting even while the mesh is streaming.
export function planter(B, seed) {
  const r = makeRng(seed),
    palette = gardens[seed % gardens.length];
  B.box('stone', -.37, 0, -.37, .37, .548, .37, {
    topKey: 'plain',
    topCol: rgb('#66503a')
  });
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4,
      d = Math.sqrt(i / 20);
    const base = shift([0, .54, 0], a, d * .28, 0);
    const height = .71 - .44 * d * d + r() * .11,
      reach = d * .175;
    foliage(B, base, r, .24, low ? 5 : 6);
    const head = shift(base, a, reach, height);
    const node = shift(base, a, reach * .45, height * .45);
    for (const side of [-1, 1]) leaf(B, node, a + side * 1.26, .19, -.07, .071, .104, greens[i % 5]);
    foliage(B, shift(head, a, -.16 * reach / height, -.16), r, .17, low ? 4 : 6);
    blossom(B, base, head, a, .22 + 1.04 * d, .089 + r() * .036, palette[Math.floor(i / 4) % 3], r);
  }
}