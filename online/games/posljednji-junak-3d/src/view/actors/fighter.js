// Draws one figure: joints (joints.js) -> about 20 instanced parts. Also records a figure for replay and bakes one into a single mesh.
// Skeleton formulas from the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic).
import { Matrix4, Vector3 } from 'three';
import { bendJoint, drumModel, fullCuff, fullShin, fullShoe, fullSleeve, fullThigh, limb, openHand } from './body.js';
import { rankCuff, rankShin, rankShoe, rankSleeve, rankThigh } from './body-rank.js';
import { gaitOf, turnTo } from './gait.js';
import { J, applySheet, createJoints, solve } from './joints.js';
import { BOTH_SIDES, bladePath, gripHand } from './sabre.js';
import { GUNS, TOOLS, bigShield } from './tools.js';
import { wearOf } from './wardrobe.js';
import { CLOTH, FACE, MeshBuilder, WOOD, mix, mixPoint, place, placeIn } from '../kit/matter.js';
import { clamp } from '../kit/original.js';

export const QUARTER = Math.PI * 0.5;
/** angle of the rules (0 = right, PI/2 = down the screen) -> yaw of a figure */
export const yawOf = (a) => QUARTER - a;
const joints = createJoints(), slide = new Matrix4(), pivotShift = new Matrix4();

/**
 * @typedef {Object} Figure
 * @property {number} x  world x @property {number} y height of the ground here @property {number} z  world y
 * @property {string} coat   key of WARDROBE
 * @property {number} [yaw] @property {number} [stride] direction of movement @property {number} [size]
 * @property {object} [key]  persistent object that remembers the walk @property {number} [clock] s, own clock of the figure (stands still during hit-stop)
 * @property {number} [attack] 1 to 0 over the whole blow @property {number} [contact] share of it at contact @property {number} [beat] 1 left, 2 right, 3 from above, 4 thrust
 * @property {boolean} [guard] @property {number} [dash] 1 to 0 @property {boolean} [charging] @property {number} [stagger] 0 to 1 @property {number} [pace] 0 to 1
 * @property {number} [gun] 0 blade, 1 pistol, 2 long gun @property {boolean} [drum] @property {boolean} [shield]
 * @property {object[]} [sheets] pose sheets, see acts.js @property {import('./joints.js').Fader} [fader] @property {string} [act] @property {number} [fade] ms
 * @property {boolean} [bare] empty hands @property {string} [tool] key of TOOLS @property {boolean} [fine] full detail @property {string} [trail] key of TRAIL
 * @property {(frame:object)=>void} [attach] called with the matrices of the parts, to hang things on
 * @property {string} [pose] poses of the original: kneel, lookout, fallen, saddle
 */
/** @param {object} stage @param {Figure} e */
export function drawFighter(stage, e) {
  stage.drawingFigure = true;
  try { paint(stage, e); } finally { stage.drawingFigure = false; }
}

function paint(stage, e) {
  const wear = wearOf(e.coat), s = e.size ?? 1, clock = e.clock ?? stage.time, p = e.step ?? gaitOf(e.key, e, clock), time = (e.low ? 0 : e.clock ?? stage.time) + (e.offset ?? 0), j = joints;
  const fine = e.fine ?? !!(e.player || e.pose === 'lookout' || (!e.low && (wear.boss || wear.woman))), low = fine ? '' : 'rank:', gun = e.gun ?? 0;
  const info = solve(j, e, p, time, wear.woman);
  let posed = 0;
  for (const sheet of e.sheets ?? []) { applySheet(j, sheet); posed = Math.max(posed, clamp(sheet.w ?? 1)); }
  e.fader?.blend(j, e.act ?? '', e.fade ?? 0, clock * 1000);
  const { step, dash, air } = info, free = 1 - posed, wide = (j[J.width] || 1) * (wear.wide ?? 1), squash = j[J.squash] || 1, flat = 1 / Math.sqrt(squash);
  // the whole figure
  const yaw = p.yaw + j[3], cos = Math.cos(p.yaw), sin = Math.sin(p.yaw), pivot = j[6];
  const x = e.x + (cos * j[0] + sin * j[2]) * s, z = e.z + (cos * j[2] - sin * j[0]) * s;
  const root = place(x, e.y + (j[1] + pivot) * s * squash, z, yaw, j[4], j[5], s * flat, s * squash, s * flat);
  if (pivot) root.multiply(pivotShift.makeTranslation(0, -pivot, 0));
  const upright = Math.abs(j[4]) < 0.5 && Math.abs(j[5]) < 0.5, tall = j[J.hip + 1];
  if (e.pose !== 'saddle') stage.contact(e.x, e.y, e.z, (15.75 + (upright ? 0 : 7) + info.lying * 9) * s, 0.89 - 0.45 * info.leap, 0.77 * (e.shade ?? 1));
  const hipX = j[J.hip], hipZ = j[J.hip + 2];
  if (wear.post) return post(stage, e, wear, root, j); // the scarecrow has no limbs
  // legs
  for (const side of BOTH_SIDES) {
    const right = side < 0, i = right ? J.footR : J.footL, foot = [j[i], j[i + 1], j[i + 2]], k = right ? 0 : 1, lift = air[k] * free;
    const fx = e.x + (Math.cos(yaw) * foot[0] + Math.sin(yaw) * foot[2]) * s, fz = e.z + (Math.cos(yaw) * foot[2] - Math.sin(yaw) * foot[0]) * s;
    if (upright && !e.pose && !e.low && !e.air) foot[1] += clamp((stage.groundY(fx, fz) - e.y) / s, -2.63, 2.63);
    if (stage.brook && step > 0.15 && !e.low && upright && (p.phase < 0.5 ? 1 : -1) === side) stage.brook.plant?.(stage, p, side, fx, fz, s, step * (0.71 + 0.29 * info.run));
    const hip = [side * 3.91 * (wear.wide ?? 1) + hipX, tall + side * 0.61 * p.swing * free, hipZ];
    const knee = e.pose === 'saddle' ? [side * 11.97, tall - 9.92, 12.34] : e.pose === 'kneel' && right ? [side * 5.16, 3.47, 1.91] : limb(hip, foot, [j[J.knees + k], 0.12, 1], 17.82, 17.53);
    stage.put(low + 'thigh' + wear.trousers, bendJoint(root, hip, knee, wide), (t) => (fine ? fullThigh : rankThigh)(t, wear.trousers));
    stage.put(low + 'shin' + wear.wool, bendJoint(root, knee, foot, wide), (t) => (fine ? fullShin : rankShin)(t, wear.wool));
    if (fine && !e.low && upright && lift < 0.76 && dash < 0.45 && !e.pose && !e.air) stage.shadow.add(fx, e.y + foot[1] * s - 1.17 * s, fz, 5.19 * s, 8.21 * s, 0x100907, 0.91 - lift, -1.55, -yaw, true);
    stage.put(low + 'shoe', placeIn(root, foot[0], foot[1], foot[2], j[i + 3], j[i + 4]), fine ? fullShoe : rankShoe);
  }
  // trunk, head, cape
  const coat = placeIn(root, hipX, tall, hipZ, j[J.body], j[J.body + 1], j[J.body + 2], j[J.width] || 1, 1, 1);
  stage.put(low + 'coat:' + (wear.coatId ?? wear.id), coat, (t) => wear.coat(t, fine));
  const head = placeIn(coat, 0, 29.19, 1.46, j[J.head], j[J.head + 1], j[J.head + 2], fine ? 1.1 : 1.08, 1.067, 1.075);
  stage.put(low + 'head:' + (wear.headId ?? wear.id), head, (t) => wear.head(t, fine));
  let cloth = null;
  if (wear.cape && !e.plain) {
    cloth = wear.braid ? placeIn(head, 0, -1.6, -5.4, j[J.cape] * 1.5, j[J.cape + 1] * 0.95 - 0.06, j[J.cape + 2] * 2.6) : placeIn(coat, 0, 19.43, -4.28, j[J.cape], j[J.cape + 1], j[J.cape + 2], 1.076 * (wear.wide ?? 1), 1.12, 1.04);
    stage.put(low + 'cape:' + wear.id, cloth, (t) => wear.cape(t, fine));
  }
  if (e.drum) stage.put('drum', placeIn(coat, 0, 1.07, 14.6, 0, -0.21, 0, 1.18), drumModel);
  // arms
  const frame = { root, coat, head, size: s, yaw, hands: [null, null], blade: null, wide };
  for (const side of BOTH_SIDES) {
    const right = side < 0, i = right ? J.handR : J.handL, h = right ? J.elbowR : J.elbowL, shoulder = [side * 8.94 * (wear.wide ?? 1), 18.44, 0.24];
    let hand = [j[i], j[i + 1], j[i + 2]];
    const far = Math.hypot(hand[0] - shoulder[0], hand[1] - shoulder[1], hand[2] - shoulder[2]);
    if (far > 23.81) hand = mixPoint(shoulder, hand, 23.81 / far);
    const armed = right && !gun && !e.drum && !e.bare, elbow = limb(shoulder, hand, [j[h], j[h + 1], j[h + 2]], 12.41, 11.53), wrist = armed ? mixPoint(hand, elbow, 0.104) : hand;
    stage.put(low + 'sleeve' + wear.sleeve + wear.wool, bendJoint(coat, shoulder, elbow, wear.wide ?? 1), (t) => (fine ? fullSleeve(t, wear.sleeve, wear.wool) : rankSleeve(t, wear.sleeve)));
    stage.put(low + 'cuff' + wear.cuff, bendJoint(coat, elbow, wrist, wear.wide ?? 1), (t) => (fine ? fullCuff : rankCuff)(t, wear.cuff));
    if (armed) {
      const blade = bladePath(stage, root, coat, elbow, hand, j[J.blade], j[J.blade + 1], j[J.blade + 2], (e.reach ?? 1) * (e.pose === 'lookout' ? 1 : fine ? 1.23 : 1.1), e.pose || !upright ? 0 : 4.2 * s), tool = e.tool ?? wear.tool;
      stage.put(low + 'grip' + wear.skin, blade, (t) => gripHand(t, wear.skin, fine));
      stage.put(low + 'tool:' + tool, blade, (t) => TOOLS[tool](t, fine));
      if (e.key && !e.low) stage.trails.record(e.key, blade, clock, e.charging || e.deflected ? 0 : p.strike.trail * (e.glide ?? 1) + (e.cut ?? 0), fine, wear.hero, e.trail);
      frame.blade = blade; frame.hands[0] = blade;
      continue;
    }
    const palm = placeIn(coat, hand[0], hand[1], hand[2], 0, 0.036, -side * 0.15);
    stage.put(low + 'hand' + side + wear.skin, palm, (t) => openHand(t, side, wear.skin, fine));
    frame.hands[right ? 0 : 1] = palm;
    if (e.drum) stage.put('baton', placeIn(coat, hand[0], hand[1], hand[2], 0, 1.63 + side * Math.sin(time * 16) * 0.56), (t) => { t.cone(0, -1, 0, 0.6, 13, 0.9, 0xc09361, WOOD, 6); t.round(0, 12.4, 0, 1.5, 1.6, 1.5, 0xefe5cf, FACE, 6, 4); });
    else if (right && gun) {
      const w = j[J.width] || 1, barrel = placeIn(coat.clone().scale(tmpScale.set(1 / w, 1, 1)), hand[0] * w, hand[1], hand[2], gun === 2 ? 0.343 : 0.137, info.level + (e.aimUp ?? 0));
      stage.put(low + 'gun' + gun, barrel, (t) => GUNS[gun](t, fine)); frame.gun = barrel;
    } else if (e.shield && !right) stage.put('bigshield', placeIn(coat, hand[0], hand[1], hand[2] + 1.5, 0.07, 1.59), bigShield);
  }
  e.attach?.(frame);
}
const tmpScale = new Vector3();
function post(stage, e, wear, root, j) {
  const coat = placeIn(root, 0, 36, 0, j[J.body] * 0.6, j[J.body + 1] * 1.2, j[J.body + 2] + 0.03);
  stage.put('coat:dummy', coat, wear.coat);
  stage.put('head:dummy', placeIn(coat, 0, 29.19, 0.6, j[J.head], j[J.head + 1], j[J.head + 2] * 1.5), wear.head);
  e.attach?.({ root, coat, head: coat, size: e.size ?? 1, yaw: 0, hands: [coat, coat], blade: null, wide: 1 });
}

/** Keeps the parts of one figure, so that it can be shown again somewhere else without computing the pose. Soldiers live on this: 20 poses per second. */
export class Recorder {
  parts = []; shades = [];
  trails = { record: (...a) => this.blade = a };
  shadow = { add: () => {} };
  /** @param {object} stage */
  aim(stage) { this.parts.length = this.shades.length = 0; this.blade = null; this.time = stage.time; this.scale = stage.scale; this.groundY = stage.groundY; }
  put(key, matrix, build) { this.parts.push([key, matrix, build]); }
  contact(...a) { this.shades.push(a); }
  replay(stage, dx, dy, dz) {
    stage.drawingFigure = true;
    for (const [key, matrix, build] of this.parts) {
      if (dx || dy || dz) { slide.copy(matrix); slide.elements[12] += dx; slide.elements[13] += dy; slide.elements[14] += dz; stage.put(key, slide, build); } else stage.put(key, matrix, build);
    }
    stage.drawingFigure = false;
    for (const [x, y, z, ...more] of this.shades) stage.contact(x + dx, y + dy, z + dz, ...more);
  }
}
/** All parts of a pose melted into one geometry, for after-images */
export function bakeFigure(e) {
  const t = new MeshBuilder();
  drawFighter({ time: 0, scale: 1, groundY: () => 0, contact() {}, shadow: { add() {} }, trails: { record() {} }, put(key, matrix, build) { t.at(matrix.clone(), () => build(t)); } }, { x: 0, y: 0, z: 0, ...e });
  return t.done();
}

/** Names of the original that other packages import */
export const HERO_COAT = ['vuk', 'jela', 'novak', 'milica'];
export const foeSize = (t) => (t.type === 'chief' ? 1.39 : t.type === 'runner' ? 0.73 : t.type === 'guard' ? 1 : 0.84);
export { turnTo, mix, CLOTH };
