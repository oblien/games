// OWNER: cosmetics role. Races: COSMETIC ONLY. A race = skin tone (texture recolour), body proportions (root scale + a few
// bone scales, visual only: the sim hitbox never changes) and small low-poly head pieces (ears, beard, tusks) parented to
// the Head bone. Any race wears any of the six bodies (the "clothes"). Ids / skin counts: RACE_IDS, RACE_SKINS in
// src/shared/constants.js (validated by the profile and the net rules).
//   RACES, raceOf(id), raceColors(race, skin) -> null | { skin?, hair? }   (colours for the texture recolour)
//   raceRules(char, hair) -> recolour rules for that body (catalog CHAR_RULES with a 'skin' role, + 'hair' when asked)
//   headMask(char, model, image) -> Uint8Array texel mask of the head (hair is only recoloured inside it), cached per body
//   applyBody(model, race, skin)  -> proportions + pieces on a model archer (A.model); idempotent, 'human' undoes it
//   randomRace(rng) -> { race, skin }   (townsfolk, bots)
// Cost: one extra mesh per non-human archer (all pieces merged, vertex colours, one shared material, no shadow);
// recoloured textures are cached by cosmetics/index.js per (body, outfit, race, skin).
import {fitFantasy} from './fantasy.js';
import THREE from '../shared/three.js';
import { makeAnyArcher, areModelsReady } from '../shared/characters.js';
import { FANTASY_IDS, RACE_IDS, RACE_SKINS, normRace } from '../shared/constants.js';
import { CHAR_RULES } from './catalog.js';

/* ---------- data ---------- */
// skins[i].color = the tone the skin texels are repainted with (their light/dark detail is kept); null = as painted.
// body: model = root scale [x, y, z] (y = height), torso = Torso bone scale, shoulders = both Shoulder bones (arms), head =
// the head's final size (the Head bone undoes the root/torso stretch so heads keep their shape).
export const RACES = [
  { id: 'human', name: 'Human', desc: 'Sturdy and everywhere. Four skin tones.',
    skins: [{ name: 'Natural', color: null }, { name: 'Fair', color: '#f2d2b6' }, { name: 'Bronze', color: '#b97a4c' }, { name: 'Deep', color: '#6b4430' }],
    body: null, piece: null },
  { id: 'elf', name: 'Elf', desc: 'Rounded ears, bright eyes and painted cheek markings.',
    skins: [{ name: 'Male', color: '#f5dccb' }, { name: 'Female', color: '#e0b277' }],
    body: { model: [0.95, 1.05, 0.95], head: 1 }, piece: 'ears' },
  { id: 'darkelf', name: 'Dark Elf', desc: 'Elves of the deep woods. Ash-dark skin, white hair.',
    skins: [{ name: 'Ash-blue', color: '#6d7d9c' }, { name: 'Violet-grey', color: '#81708f' }], hair: '#eceef2',
    body: { model: [0.95, 1.05, 0.95], head: 1 }, piece: 'ears' },
  { id: 'dwarf', name: 'Dwarf', desc: 'Short, broad and bearded. Hard to knock over.',
    skins: [{ name: 'Ruddy', color: '#e9b9a2' }], beard: '#8e4a22',
    body: { model: [1.0, 0.88, 0.98], torso: [1.14, 1, 1.06], shoulders: 1.06, head: 0.95 }, piece: 'beard' },
  { id: 'orc', name: 'Orc', desc: 'Big shoulders, heavy brow, tusks.',
    skins: [{ name: 'Male', color: '#6c9446' }, { name: 'Female', color: '#8d8c4b' }],
    body: { model: [1.04, 1.03, 1.04], torso: [1.12, 1, 1.1], shoulders: 1.16, head: 1 }, piece: 'tusks' },
  ...[['ape','Ape','A strong build with a thick mane.'],['dragonborn','Dragonborn','Scaled skin, a long tail and a ridged crest.']].map(([id,name,desc])=>({
    id,name,desc,body:null,piece:null,skins:['Male','Female'].map(name=>({name,color:null}))
  })),
];
for(const race of RACES.filter(r=>FANTASY_IDS.includes(r.id))){
  const base=race.skins;
  race.forms=base.length;
  race.skins=[0,1,2].flatMap(t=>base.map(s=>({...s,name:s.name+(t?' · '+(t+1):'')})));
}
if (RACES.some((r, i) => r.id !== RACE_IDS[i] || r.skins.length !== RACE_SKINS[r.id])) console.warn('races.js does not match RACE_IDS / RACE_SKINS');
const byId = Object.fromEntries(RACES.map(r => [r.id, r]));
export const raceOf = id => byId[id] || byId.human;

/** Weighted pick for townsfolk and bots (half human, the rest spread over the other races). */
export function randomRace(rng = Math.random) {
  const id=FANTASY_IDS[Math.floor(rng()*FANTASY_IDS.length)];
  return { race: id, skin: Math.floor(rng() * RACE_SKINS[id]) };
}

/* ---------- skin + hair recolour ---------- */
export function raceColors(race, skin) {
  const L = normRace(race, skin), R = raceOf(L.race), c = R.skins[L.skin] && R.skins[L.skin].color;
  if (!c && !R.hair) return null;
  const out = {}; if (c) out.skin = c; if (R.hair) out.hair = R.hair;
  return out;
}
// Skin texels: the catalog's protected 'keep' skin rule becomes a 'skin' role. The Monk is painted brown-skinned with a
// light beard (the catalog keeps both): beard -> 'hair', and his brown skin gets its own rule after the cloth rules.
// Hair (dark brown, Ranger / Warrior; same colours as leather) is told apart by the head texel mask.
const HAIR_DARK = { role: 'hair', h: [0, 50], s: [0.12, 1], v: [0.1, 0.5], mask: 'head' };
const MONK_SKIN = { role: 'skin', h: [24, 38], s: [0.37, 0.62], v: [0.33, 0.6] };
const HAIR_IN_MASK = { Ranger: true, Warrior: true };
const rulesCache = new Map();
export function raceRules(char, hair = false) {
  const key = char + (hair ? '+h' : ''); if (rulesCache.has(key)) return rulesCache.get(key);
  const base = CHAR_RULES[char] || [];
  let rules;
  if (char === 'Monk') rules = [{ ...base[1], role: 'hair' }, { ...base[0], role: 'hair' }, ...base.slice(2), MONK_SKIN];
  else rules = [...(hair && HAIR_IN_MASK[char] ? [HAIR_DARK] : []), ...base.map(r => (r.role === 'keep' ? { ...r, role: 'skin' } : r))];
  rulesCache.set(key, rules); return rules;
}
const maskCache = new Map();
/** Texels of the head accessories (hood, hair, mask, helmet: meshes riding the Head bone) in the body's texture, cached
 *  per body. Hair is only recoloured inside it, so brown hair and brown leather can share colours. */
export function headMask(char, model, image) {
  if (maskCache.has(char)) return maskCache.get(char);
  const w = image.naturalWidth || image.width, h = image.naturalHeight || image.height;
  if (!w || !h || !model) return null;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.fillStyle = '#fff';
  let any = false;
  model.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || !o.parent || o.parent.name !== 'Head' || o.name === 'racePiece') return;
    if (![].concat(o.material).some(m => m.name === char + '_Texture')) return;
    const G = o.geometry, uv = G.attributes.uv; if (!uv) return;
    const idx = G.index ? G.index.array : null, n = idx ? idx.length : G.attributes.position.count;
    for (let t = 0; t + 2 < n; t += 3) {
      const a = idx ? idx[t] : t, b = idx ? idx[t + 1] : t + 1, c = idx ? idx[t + 2] : t + 2;
      g.beginPath();
      g.moveTo(uv.getX(a) * w, (1 - uv.getY(a)) * h); g.lineTo(uv.getX(b) * w, (1 - uv.getY(b)) * h); g.lineTo(uv.getX(c) * w, (1 - uv.getY(c)) * h);
      g.closePath(); g.fill(); any = true;
    }
  });
  if (!any) { maskCache.set(char, null); return null; }
  const d = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h);
  for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 0 ? 1 : 0;
  maskCache.set(char, m); return m;
}

/* ---------- head pieces (procedural low-poly, flat shaded, vertex colours) ----------
 Built in "head space": metres, origin at the Head bone, x = the archer's left/right, y up, z forward (the face is at
 z ~ 0.23), sized for the Ranger's head (H0); other bodies scale by their head height. */
const H0 = 0.395;
const pieceMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85, metalness: 0 });
const lin = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
function part(geo, m, color) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m);
  const p = g.attributes.position.array, col = new Float32Array(p.length), c = lin(color);
  for (let i = 0; i < col.length; i += 3) { col[i] = c[0]; col[i + 1] = c[1]; col[i + 2] = c[2]; }
  return { p: Float32Array.from(p), c: col };
}
function mirrorX(pt) { // left copy of a right-side part: negate x and flip the winding
  const p = pt.p.slice(), c = pt.c.slice();
  for (let i = 0; i < p.length; i += 9) {
    for (let k = 0; k < 9; k += 3) p[i + k] = -p[i + k];
    for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; const u = c[i + 3 + k]; c[i + 3 + k] = c[i + 6 + k]; c[i + 6 + k] = u; }
  }
  return { p, c };
}
function merge(parts) {
  const n = parts.reduce((s, q) => s + q.p.length, 0), P = new Float32Array(n), C = new Float32Array(n);
  let o = 0; for (const q of parts) { P.set(q.p, o); C.set(q.c, o); o += q.p.length; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
const M = (pos, rot = [0, 0, 0], scl = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(...pos),
  new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scl));
/** Cone (pyramid) whose base sits at `base` and whose tip points along `dir`; flattened across `flat`. */
function blade(base, dir, len, r, flat, color, sides = 4) {
  const d = new THREE.Vector3(...dir).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  const g = new THREE.ConeGeometry(r, len, sides, 1).scale(1, 1, flat);
  const c = new THREE.Vector3(...base).addScaledVector(d, len / 2);
  return part(g, new THREE.Matrix4().compose(c, q, new THREE.Vector3(1, 1, 1)), color);
}
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
// Head space landmarks (Ranger head, measured): nose tip (0, 0.256, 0.227), face front z ~0.21 for y 0.15..0.33,
// chin ~y 0.13, head side x ~0.18 at y 0.21..0.27, crown y ~0.45.
function earParts(color, long) {
  // long enough to clear the hoods (they reach x ~0.21)
  const len = long ? 0.33 : 0.3, dir = long ? [1, 0.3, -0.28] : [1, 0.5, -0.24];
  const outer = blade([0.16, 0.235, -0.005], dir, len, 0.062, 0.32, color);
  const inner = blade([0.175, 0.232, 0.012], dir, len * 0.72, 0.034, 0.3, shade(color, 0.72));
  return [outer, mirrorX(outer), inner, mirrorX(inner)];
}
function beardParts(hair) {
  const dark = shade(hair, 0.72), light = shade(hair, 1.15), gold = '#c9a04a', parts = [];
  // a fan of hanging strands along the jaw (outer ones shorter, swept back), a two-part moustache and one braid
  for (const [x, len, k] of [[0, 0.3, 1], [0.07, 0.27, 0.92], [0.13, 0.22, 0.85], [0.175, 0.16, 0.8]]) {
    const st = blade([x, 0.2, 0.2 - x * 0.45], [x * 0.9, -1, 0.12 - x * 0.6], len, 0.068 * k, 0.55, x === 0 ? hair : x < 0.1 ? light : hair, 5);
    parts.push(st); if (x) parts.push(mirrorX(st));
  }
  const mo = blade([0.02, 0.215, 0.232], [1, -0.55, 0.05], 0.15, 0.03, 0.7, dark, 5); parts.push(mo, mirrorX(mo)); // moustache
  const side = part(new THREE.BoxGeometry(0.045, 0.15, 0.11), M([0.168, 0.235, 0.07]), dark); parts.push(side, mirrorX(side)); // sideburns
  const oct = new THREE.OctahedronGeometry(0.036, 0);
  for (const [y, k] of [[-0.135, 1], [-0.19, 0.85]]) parts.push(part(oct, M([0, y, 0.185], [0, 0.4, 0], [k, k * 1.2, k]), dark));
  parts.push(part(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 6), M([0, -0.098, 0.19]), gold));                                 // braid ring
  return parts;
}
function tuskParts(skin) {
  const ivory = '#efe4c6', parts = [];
  const tusk = blade([0.066, 0.115, 0.2], [0.25, 1, 0.2], 0.085, 0.025, 1, ivory, 5); parts.push(tusk, mirrorX(tusk));
  const brow = part(new THREE.BoxGeometry(0.15, 0.05, 0.07), M([0.07, 0.3, 0.205], [0.35, 0, 0.18]), shade(skin, 0.7)); parts.push(brow, mirrorX(brow)); // heavy brow
  return parts;
}
const pieceGeo = new Map();
// Low-poly eyes, catchlights and angled brows share the head accessory draw call.
function faceParts(race) {
  const accent = { orc: '#ffc057', darkelf: '#bd9aff', elf: '#63f5cf' }[race] || '#6ccee1';
  const oval = new THREE.SphereGeometry(1, 8, 5);
  const eye = [
    part(oval, M([.067,.183,.204], [0,.29,0], [.022,.029,.016]), '#151321'),
    part(oval, M([.071,.177,.217], [0,.29,0], [.011,.010,.004]), accent),
    part(oval, M([.066,.193,.220], [0,.29,0], [.006,.006,.004]), '#ffffff'),
    part(new THREE.BoxGeometry(.067,.013,.014), M([.068,.224,.203],[0,.28,.19]), '#311e20')
  ];
  return [...eye, ...eye.map(mirrorX)];
}
function pieceGeometry(race, skin) {
  const R = raceOf(race);
  const key = race + ':' + skin; if (pieceGeo.has(key)) return pieceGeo.get(key);
  const sk = (R.skins[skin] && R.skins[skin].color) || '#d9a582';
  const parts = !R.piece ? [] : R.piece === 'ears' ? earParts(sk, race === 'darkelf') : R.piece === 'beard' ? beardParts(R.beard || '#6a4020') : tuskParts(sk);
  const g = merge([...parts, ...faceParts(race).map(pt => {
    if (race === 'dwarf' || race === 'orc') for (let i = 1; i < pt.p.length; i += 3) pt.p[i] += .06;
    return pt;
  })]); pieceGeo.set(key, g); return g;
}

/* ---------- body: anchors, proportions, pieces ---------- */
// Per body: the Head bone's rotation/scale relative to the model in the idle pose (pieces are placed in model space and
// then ride the bone), and the head height. Measured once on a fresh clone (bones at rest scale).
const anchors = {};
const CHAR_NUDGE = { Cleric: [0, 0, 0.006], Wizard: [0, 0, 0.004] };
function anchorFor(char) {
  if (anchors[char] !== undefined) return anchors[char];
  if (!areModelsReady()) return null;
  let out = null;
  try {
    const A = makeAnyArcher(char, '#fff', null);
    if (A.model) {
      A.root.updateMatrixWorld(true);
      const head = A.model.getObjectByName('Head'), end = A.model.getObjectByName('Head_end');
      const inv = new THREE.Matrix4().copy(A.model.matrixWorld).invert();
      const rel = new THREE.Matrix4().multiplyMatrices(inv, head.matrixWorld);
      const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); rel.decompose(p, q, s);
      const pe = end ? new THREE.Vector3().setFromMatrixPosition(end.matrixWorld).applyMatrix4(inv) : p.clone().add(new THREE.Vector3(0, H0, 0));
      out = { q: q.invert(), s: 1 / ((s.x + s.y + s.z) / 3), H: Math.max(0.2, pe.distanceTo(p)) };
    }
  } catch (e) { console.warn('race anchor failed', e); }
  anchors[char] = out; return out;
}
const charOf = model => { let c = null; model.traverse(o => { if (!c && o.isMesh) for (const m of [].concat(o.material)) { const r = /^([A-Za-z]+)_Texture$/.exec(m.name || ''); if (r && CHAR_RULES[r[1]]) c = r[1]; } }); return c; };
const ONE = new THREE.Vector3(1, 1, 1);

/** Proportions + head pieces for `race` on a model archer (A.model). Calling again replaces them. */
export function applyBody(model, race, skin) {
  if (!model) return;
  const L = normRace(race, skin), R = raceOf(L.race), ud = model.userData;
  const key = [L.race,L.skin,ud.outfit,ud.hair,ud.helmet].join(':');
  if (ud.raceBody === key) { if (ud.raceFix) ud.raceFix(); return; }
  ud.raceBody = key;
  // undo the previous race
  if (ud.racePiece) { ud.racePiece.parent && ud.racePiece.parent.remove(ud.racePiece); ud.racePiece = null; }
  if (ud.raceBones) for (const [b] of ud.raceBones) b.scale.copy(ONE);
  ud.raceBones = null; ud.raceFix = null; model.scale.set(1, 1, 1);
  const B = R.body, char = ud.char || (ud.char = charOf(model));
  if (fitFantasy(model,L.race,L.skin,ud.costumePalette,char))return;
  if (B) {
    const ms = B.model || [1, 1, 1], ts = B.torso || [1, 1, 1], hs = B.head || 1;
    model.scale.set(ms[0], ms[1], ms[2]);
    const bones = [], bone = n => model.getObjectByName(n);
    const torso = bone('Torso'), head = bone('Head');
    if (torso && B.torso) bones.push([torso, new THREE.Vector3(...ts)]);
    // the head keeps its shape (and size `hs`): undo the root and torso stretch on the Head bone
    if (head) bones.push([head, new THREE.Vector3(hs / (ms[0] * ts[0]), hs / (ms[1] * ts[1]), hs / (ms[2] * ts[2]))]);
    if (B.shoulders) for (const n of ['ShoulderL', 'ShoulderR']) { const b = bone(n); if (b) bones.push([b, new THREE.Vector3(B.shoulders, B.shoulders, B.shoulders)]); }
    ud.raceBones = bones;
    // the mixer rewrites bone scales each update (most bones have scale tracks): animateArcher calls this right after it
    ud.raceFix = () => { for (let i = 0; i < bones.length; i++) bones[i][0].scale.copy(bones[i][1]); };
    ud.raceFix();
  }
  const geo = pieceGeometry(L.race, L.skin), an = char && anchorFor(char), head = model.getObjectByName('Head');
  if (geo && an && head) {
    const mesh = new THREE.Mesh(geo, pieceMat); mesh.name = 'racePiece'; mesh.castShadow = false;
    const k = an.H / H0, nudge = CHAR_NUDGE[char] || [0, 0, 0];
    mesh.position.set(nudge[0], nudge[1], nudge[2]);
    const holder = new THREE.Group(); holder.name = 'racePieces';
    holder.quaternion.copy(an.q); holder.scale.setScalar(an.s * k); holder.add(mesh);
    head.add(holder); ud.racePiece = holder;
  }
}
