// The cards, printed like a real deck, and how they lie in a hand and on the table.
// The page does not know the cards of the others. A card in another hand is only a back.
import * as THREE from './three.js';

export const W = 0.074, H = 0.1036;
// places/cards.webp, 5 x 3 faces: kings, queens and aces of spades, hearts, clubs and diamonds, then the black joker, the red
// one and the back. The suit is only for the eyes, the rules know nothing about it.
const COLS = 5, ROWS = 3;
export const BACK = 14;
export const faceOf = (card) => (card >= 18 ? card - 6 : Math.floor(card / 6) * 4 + ((card % 6) % 4));
// One face for "kings", "queens", "aces" and "jokers", when it is not about one card.
export const FACE = [0, 5, 8, 13];
let sheet, geos;
export async function loadCards(url) {
  sheet = await new THREE.TextureLoader().loadAsync(url);
  sheet.colorSpace = THREE.SRGBColorSpace;
  sheet.anisotropy = 8;
  geos = Array.from({ length: BACK + 1 }, (_, i) => shape(i)); // the last one has two backs: nobody knows it
  return sheet;
}
// A card with round corners and a little bend. The front looks to +z.
function shape(face) {
  const p = [], uv = [], index = [], r = 0.0055, n = 5, out = [], cols = 6;
  for (const [x, y, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= n; i++) { const t = ((a + i / n) * Math.PI) / 2; out.push([x * (W / 2 - r) + Math.cos(t) * r, y * (H / 2 - r) + Math.sin(t) * r]); }
  const bend = (x, y) => 0.0022 * (1 - (2 * y / H) ** 2) + 0.0012 * (1 - (2 * x / W) ** 2);
  // rows of points from top to bottom, cut by the outline
  const rows = [-1, -0.95, -0.6, -0.2, 0.2, 0.6, 0.95, 1].map((k) => (k * H) / 2), half = (y) => { const d = Math.abs(y) - (H / 2 - r); return d <= 0 ? W / 2 : W / 2 - r + Math.sqrt(Math.max(0, r * r - d * d)); };
  for (const s of [1, -1]) {
    const first = p.length / 3, cell = s > 0 ? face : BACK, col = cell % COLS, row = Math.floor(cell / COLS);
    for (const y of rows) for (let i = 0; i <= cols; i++) {
      const x = (i / cols * 2 - 1) * half(y);
      p.push(x, y, bend(x, y) + s * 0.00018);
      uv.push((col + 0.5 + ((s * x) / W) * 0.994) / COLS, 1 - (row + 0.5 - (y / H) * 0.994) / ROWS);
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
let paper, bright, soft, frame, frames;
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
  constructor(face = BACK) {
    paper ??= new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.62, envMapIntensity: 0.35 });
    super(geos[face], paper);
    this.face = face;
    this.castShadow = this.receiveShadow = true;
  }
  // My own cards and the open ones shine a little by themselves, so one can always read them. 'table': it lies right under
  // the lamp, which is nearly too bright for the colours already.
  light(yes) {
    if (yes && !bright) {
      ((bright = paper.clone()), (bright.emissiveMap = sheet), bright.emissive.set(0xffffff), (bright.emissiveIntensity = 0.34));
      ((soft = bright.clone()), soft.color.set(0xa8a8a8), (soft.emissiveIntensity = 0.1));
    }
    this.material = yes === 'table' ? soft : yes ? bright : paper;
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
  show(face) {
    if (face === this.face) return;
    this.face = face;
    this.geometry = geos[face];
  }
}
