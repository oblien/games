// The cards: king, queen, ace and joker, and how they lie in a hand and on the table.
// The page does not know the cards of the others. A card in another hand is only a back.
import * as THREE from './three.js';

export const W = 0.074, H = 0.1036;
const CELLS = 5;
export const BACK = 4;
let sheet, geos;
export async function loadCards(url) {
  sheet = await new THREE.TextureLoader().loadAsync(url);
  sheet.colorSpace = THREE.SRGBColorSpace;
  sheet.anisotropy = 8;
  geos = [0, 1, 2, 3, BACK].map(shape); // the last one has two backs: nobody knows it
  return sheet;
}
// A card with round corners and a little bend. The front looks to +z.
function shape(kind) {
  const p = [], uv = [], index = [], r = 0.0055, n = 5, out = [], cols = 6;
  for (const [x, y, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= n; i++) { const t = ((a + i / n) * Math.PI) / 2; out.push([x * (W / 2 - r) + Math.cos(t) * r, y * (H / 2 - r) + Math.sin(t) * r]); }
  const bend = (x, y) => 0.0022 * (1 - (2 * y / H) ** 2) + 0.0012 * (1 - (2 * x / W) ** 2);
  // rows of points from top to bottom, cut by the outline
  const rows = [-1, -0.95, -0.6, -0.2, 0.2, 0.6, 0.95, 1].map((k) => (k * H) / 2), half = (y) => { const d = Math.abs(y) - (H / 2 - r); return d <= 0 ? W / 2 : W / 2 - r + Math.sqrt(Math.max(0, r * r - d * d)); };
  for (const s of [1, -1]) {
    const first = p.length / 3, cell = s > 0 ? kind : BACK;
    for (const y of rows) for (let i = 0; i <= cols; i++) {
      const x = (i / cols * 2 - 1) * half(y);
      p.push(x, y, bend(x, y) + s * 0.00018);
      uv.push((cell + (0.5 + (s * x) / W) * 0.994 + 0.003) / CELLS, 0.5 + (y / H) * 0.994);
    }
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < cols; i++) {
      const a = first + j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1;
      s > 0 ? index.push(a, b, d, a, d, c) : index.push(a, d, b, a, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
let paper, bright, frame, frames;
// A frame around a card of mine: thin and gold when the card is true in this round, white when it is picked.
function frameShape() {
  const p = [], index = [], n = 6, r = 0.0058, a = [], m = 0.0034;
  for (const [x, y, q] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= n; i++) { const t = ((q + i / n) * Math.PI) / 2; a.push([x * (W / 2 - r) + Math.cos(t) * r, y * (H / 2 - r) + Math.sin(t) * r, Math.cos(t), Math.sin(t)]); }
  for (const [x, y, u, v] of a) p.push(x - u * 0.0006, y - v * 0.0006, 0.0022, x + u * m, y + v * m, 0.0016);
  for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length; index.push(i * 2, i * 2 + 1, j * 2 + 1, i * 2, j * 2 + 1, j * 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
  g.setIndex(index);
  return g;
}
export class Card extends THREE.Mesh {
  constructor(kind = BACK) {
    paper ??= new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.42, envMapIntensity: 0.5 });
    super(geos[kind], paper);
    this.kind = kind;
    this.castShadow = this.receiveShadow = true;
  }
  // My own cards and the open ones shine a little by themselves, so one can always read them.
  light(yes) {
    if (yes && !bright) ((bright = paper.clone()), (bright.emissiveMap = sheet), bright.emissive.set(0xffffff), (bright.emissiveIntensity = 0.34));
    this.material = yes ? bright : paper;
  }
  // '' nothing, 'true' it is what the table asks for, 'pick' I have chosen it, 'lie' it was a lie
  mark(how) {
    if (how === (this.how ?? '')) return;
    this.how = how;
    frame ??= frameShape();
    frames ??= Object.fromEntries(Object.entries({ true: 0xffb02e, pick: 0xffffff, lie: 0xff3a28 }).map(([k, c]) => [k, new THREE.MeshBasicMaterial({ color: c, toneMapped: false, side: THREE.DoubleSide })]));
    if (!this.rim && how) this.add((this.rim = new THREE.Mesh(frame, frames[how])));
    if (this.rim) ((this.rim.visible = !!how), how && (this.rim.material = frames[how]));
  }
  show(kind) {
    if (kind === this.kind) return;
    this.kind = kind;
    this.geometry = geos[kind];
  }
}
