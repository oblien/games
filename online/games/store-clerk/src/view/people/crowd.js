// Draws everybody. One row of numbers per person goes into a float texture, one instanced call per kind of body reads it.
// Also what the hands hold. Nothing here decides anything: rows of the model in, picture out.
import * as THREE from 'three';
import { CS, FX, HOLD, NS, TWO_BOXES } from '../../protocol.js';
import { APRONS, CLERK_COLORS, HATS, NPC, NPCS, TEAMS, isShopper } from '../../data/people.js';
import { THING, massOf, thing } from '../../data/goods.js';
import { goodsGeometry, goodsMaterial } from '../world/goods.js';
import { rgb } from '../fx/decals.js';
import { B, C, COL, FLOATS, ROWS, SPEC, TEXELS, bonePoint, compose, writeAux, writeBones } from './rig.js';
import { EYES, Puppet } from './puppet.js';
import { BAND, GATE, createToyMaterials } from './material.js';
import { bossKit, cartKit, clerkKit, goatKit, gooseKit, henKit, raccoonKit, shadowKit, shopperKit, thiefKit } from './doll.js';
import { createHatTexture, hatRow } from './hats.js';
import { createMarks } from './marks.js';

export const INK = '#1b1a22';
const CREAM = '#fff0d2', LINE = '#1b1a22';
const KINDS = {
  clerk: { kit: clerkKit, spec: SPEC.doll, max: 24 },
  shopper: { kit: shopperKit, spec: SPEC.doll, max: 29 },
  thief: { kit: thiefKit, spec: SPEC.doll, max: 6 },
  cart: { kit: cartKit, spec: SPEC.doll, max: 8, own: true },
  hen: { kit: henKit, spec: SPEC.hen, max: 13, own: true, size: 1.12 },
  boss: { kit: bossKit, spec: SPEC.boss, max: 4, own: true, size: 1.08 },
  goat: { kit: goatKit, spec: SPEC.goat, max: 6, own: true, size: 1.1 },
  raccoon: { kit: raccoonKit, spec: SPEC.raccoon, max: 6, own: true, size: 1.15 },
  goose: { kit: gooseKit, spec: SPEC.goose, max: 6, own: true, size: 1.15 },
};
/** Which body a person has */
export function bodyOf(row, clerk) {
  if (clerk) return row.fx & FX.HEN ? 'hen' : 'clerk';
  if (row.kind === NPC.BOSS || row.kind === NPC.INSPECTOR) return 'boss';
  return { [NPC.THIEF]: 'thief', [NPC.GOAT]: 'goat', [NPC.RACCOON]: 'raccoon', [NPC.GOOSE]: 'goose' }[row.kind] ?? 'shopper';
}
/** Looks of shoppers come from their id, so every screen shows the same person */
export function shopperLook(n) {
  const k = NPCS[n.kind] ?? NPCS[0], i = n.id * 7 + (n.id >> 3);
  return { body: k.body[i % k.body.length], trim: k.trim[(i >> 1) % k.trim.length], hat: k.hat[(i >> 2) % Math.max(1, k.hat.length)] ?? 'none' };
}
const HAT_TINT = ['#ff6f5e', '#4fc3ff', '#ffc83d', '#9b6bff', '#35c08b', '#ff4f9a'];

/** What a held thing means for the arms */
const infos = new Map();
export function holdInfo(hold) {
  if (!hold || hold.k > THING.MUG) return null;
  const key = hold.k * 64 + (hold.a & TWO_BOXES);
  let i = infos.get(key);
  if (!i) {
    const t = thing(hold.k), [w, h, d] = t?.size ?? [0.3, 0.3, 0.3];
    infos.set(key, (i = { k: hold.k, w, h, d, mass: massOf(hold.k) ?? 0.4, two: !!(hold.a & TWO_BOXES) }));
  }
  return i;
}

const M = new THREE.Matrix4(), V = new THREE.Vector3(), W = new Float32Array(12), S = new Float32Array(40), POINT = { x: 0, y: 0, z: 0 }, TURN = new THREE.Euler();

/** Shelves of numbers, geometry and draw calls. Used by the game and by the portrait studio */
export function createStage(scene, { rows = ROWS } = {}) {
  void rows;
  const data = new Float32Array(FLOATS * ROWS), texture = new THREE.DataTexture(data, TEXELS, ROWS, THREE.RGBAFormat, THREE.FloatType);
  texture.needsUpdate = true;
  const uniforms = { uRows: { value: texture }, uHats: { value: createHatTexture() }, uMarks: { value: createMarks() }, uTurn: { value: 0 }, uRim: { value: 0.5 } };
  const materials = createToyMaterials(uniforms), group = new THREE.Group(), parts = {};
  group.name = 'people';
  scene.add(group);
  function part(name) {
    const have = parts[name];
    if (have) return have;
    const def = name === 'proxy' ? { kit: shadowKit, max: 48 } : KINDS[name], geometry = def.kit().geometry(), rowsOf = new THREE.InstancedBufferAttribute(new Float32Array(def.max), 1);
    rowsOf.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aRow', rowsOf);
    geometry.instanceCount = 0;
    const p = { name, max: def.max, geometry, rowsOf, n: 0, meshes: [] };
    const add = (material, order, shadow) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false, mesh.renderOrder = order, mesh.castShadow = shadow, mesh.receiveShadow = material === materials.toy, mesh.visible = false;
      mesh.customDepthMaterial = materials.depth, mesh.name = name, mesh.userData.noMerge = true;
      group.add(mesh), p.meshes.push(mesh);
    };
    // The shape behind shelves comes first: it only compares with the store, see material.js
    if (name === 'proxy') add(materials.ghost, 5, true);
    else {
      if (def.own) add(materials.ghost, 5, false);
      add(materials.toy, 10, !!def.own);
    }
    return (parts[name] = p);
  }
  return {
    data, texture, uniforms, materials, group, part,
    begin() {
      for (const k in parts) parts[k].n = 0;
    },
    /** This row is drawn with that body in this frame */
    draw(name, row) {
      const p = part(name);
      if (p.n < p.max) p.rowsOf.array[p.n++] = row;
    },
    end() {
      for (const k in parts) {
        const p = parts[k];
        p.geometry.instanceCount = p.n;
        for (const m of p.meshes) m.visible = p.n > 0;
        if (p.n) p.rowsOf.needsUpdate = true;
      }
      texture.needsUpdate = true;
    },
    dispose() {
      group.removeFromParent();
      for (const k in parts) parts[k].geometry.dispose();
      for (const m of Object.values(materials)) m.dispose();
      texture.dispose(), uniforms.uHats.value.dispose(), uniforms.uMarks.value.dispose();
    },
  };
}

function color(data, at, css, w) {
  const c = rgb(css);
  data[at] = c[0], data[at + 1] = c[1], data[at + 2] = c[2], data[at + 3] = w;
}
/** Colours, face and extras of one person. look: { body, accent, apron, trim, line, ghost, hat (row), marks, mode } */
export function writeLook(data, row, look, flags, p, mask, time) {
  const at = row * FLOATS, x = p.x;
  color(data, at + COL.BODY * 4, look.body, flags);
  color(data, at + COL.ACCENT * 4, look.accent, look.hat);
  color(data, at + COL.APRON * 4, look.apron, 0);
  color(data, at + COL.TRIM * 4, look.trim, 0);
  color(data, at + COL.LINE * 4, look.line, Math.min(4, p.eyes) + (look.mode ?? 0));
  color(data, at + COL.SPARE * 4, look.ghost, 1);
  let o = at + COL.FACE_A * 4;
  data[o] = x[C.LID_L], data[o + 1] = x[C.LID_R], data[o + 2] = x[C.PX], data[o + 3] = x[C.PY];
  o = at + COL.FACE_B * 4;
  data[o] = x[C.BROW_A], data[o + 1] = x[C.BROW_Y], data[o + 2] = x[C.OPEN], data[o + 3] = x[C.CURVE];
  o = at + COL.FACE_C * 4;
  data[o] = Math.max(0.05, x[C.WIDE]), data[o + 1] = Math.max(0.2, x[C.PUPIL]), data[o + 2] = Math.max(0, x[C.BLUSH]), data[o + 3] = 0;
  o = at + COL.FX * 4;
  data[o] = p.flash, data[o + 1] = mask, data[o + 2] = time % 100, data[o + 3] = look.marks ?? 0;
}
/** Basket, sack, moustache and tails: hang on their own soft springs */
export function writeExtras(data, row, body, x, spec, t) {
  const at = row * FLOATS;
  if (body === 'shopper') writeAux(data, at, B.BODY, x[C.LX] + 0.02, x[C.LY] - 0.03, x[C.LZ] + 0.02, x[C.AUXX] * 0.8, 0.15, x[C.AUXZ] * 0.8);
  else if (body === 'boss') writeAux(data, at, B.HEAD, 0, 0.158, 0.29, x[C.AUXX], 0, x[C.AUXZ], 1 + Math.abs(x[C.AUXX]) * 0.2);
  else if (body === 'thief') writeAux(data, at, B.BODY, -0.1, 0.6, -0.34, 0.22 + x[C.AUXX], 0, -0.12 + x[C.AUXZ], 1);
  else writeAux(data, at, B.BODY, spec.aux[0], spec.aux[1], spec.aux[2], x[C.AUXX], 0, x[C.AUXZ] + (body === 'hen' ? Math.sin(t * 9) * 0.06 : 0), 1);
}

export { KINDS };

export function createCrowd({ scene3, model }) {
  const { scene, camera } = scene3, stage = createStage(scene), { data } = stage;
  /** key: clerk id, or 100 + npc id. Values hold the puppet, its row and its look */
  const people = new Map(), free = Array.from({ length: ROWS - 1 }, (_, i) => ROWS - 2 - i), ghosts = [];
  const held = new Map(), flying = [], cashiers = new Set(), VP = new THREE.Matrix4();
  const env = { wind: undefined, till: false, target: null, hold: null, mash: false, sticky: false }, npcEnv = { target: null };
  let frame = 0, time = 0;

  function lookOfClerk(id, c) {
    const who = model.people.get(id), own = who?.color ?? CLERK_COLORS[id % 8], n = CLERK_COLORS.indexOf(own), rival = model.round?.mode === 'rival';
    const hen = !!(c.fx & FX.HEN);
    return {
      body: INK, accent: own, apron: c.fx & FX.HEN ? '#ff8fb8' : rival ? TEAMS[who?.team ?? 0].color : own, trim: '#ffffff', line: CREAM, ghost: own, hat: hatRow(HATS[(who?.hat ?? 0) % HATS.length]),
      marks: Math.max(0, APRONS.findIndex((a) => a.id === who?.apron)) + (n < 0 ? id % 8 : n) * 16, mode: 0, hen,
    };
  }
  function lookOfNpc(n) {
    if (n.kind === NPC.BOSS) return { body: '#5a3a8c', accent: '#ff4040', apron: '#5a3a8c', trim: '#2b2038', line: '#2b1c24', ghost: '#8a5fd0', hat: hatRow('hairs') };
    if (n.kind === NPC.INSPECTOR) return { body: '#59616f', accent: '#2c313b', apron: '#59616f', trim: '#2b2038', line: '#2b1c24', ghost: '#9aa3b5', hat: hatRow('bowler') };
    if (n.kind === NPC.THIEF) return { body: '#33363f', accent: '#33363f', apron: '#ffffff', trim: '#ffffff', line: LINE, ghost: '#ff4f5e', hat: hatRow('hood'), mode: BAND };
    if (n.kind === NPC.RACCOON) return { body: '#8d92a0', accent: '#2b2d36', apron: '#ffffff', trim: '#2b2d36', line: LINE, ghost: '#ff4f5e', hat: 0, mode: BAND };
    if (n.kind === NPC.GOAT || n.kind === NPC.GOOSE) return { body: '#ffffff', accent: '#ff9a2e', apron: '#ffffff', trim: '#ffffff', line: LINE, ghost: n.kind === NPC.GOAT ? '#ffb52e' : '#ffffff', hat: 0 };
    const l = shopperLook(n), i = n.id * 5 + 1;
    const accent = n.kind === NPC.GOLDEN ? '#ff4f9a' : n.kind === NPC.BIG ? '#3b2f5c' : n.kind === NPC.CRITIC ? '#d8343f' : n.kind === NPC.HURRY ? '#ff4f9a' : HAT_TINT[i % HAT_TINT.length];
    return { body: l.body, accent, apron: '#ffffff', trim: l.trim, line: LINE, ghost: l.body, hat: hatRow(l.hat), skirt: n.kind === NPC.HURRY || n.kind === NPC.CLUMSY || (n.kind === NPC.REGULAR && n.id % 3 === 0) };
  }

  function person(key, row, clerk) {
    let q = people.get(key);
    const body = bodyOf(row, clerk), type = clerk ? -1 : row.kind;
    if (q && q.type !== type) {
      // the number was given to somebody new
      free.push(q.row), people.delete(key), (q = null);
    }
    if (!q) {
      if (!free.length) return null;
      q = { key, id: row.id, clerk, type, body, row: free.pop(), p: new Puppet(clerk ? row.id * 1.37 + 0.4 : row.id * 0.77 + 3), look: null, sign: '', on: true, seen: frame, bubble: 0, x: 0, y: 0, z: 0, ground: 0, load: null };
      q.p.kind = type;
      people.set(key, q);
    }
    if (q.body !== body) {
      q.body = body;
      if (body === 'hen') (q.p.x[C.SIZE] = -0.62), (q.p.v[C.SIZE] = 2.5), (q.p.flash = 0.6); // pop: the suit fills with air
      else q.p.kick(C.SQ, 4), q.p.kick(C.HOP, 4);
    }
    q.seen = frame;
    return q;
  }
  /** Colours are looked up again only when something changed */
  function refresh(q, r) {
    const w = q.clerk ? model.people.get(q.id) : null;
    const a = w?.color, b = w?.apron, c = w?.hat, d = w?.team, e = q.clerk ? r.fx & FX.HEN : r.kind;
    if (q.look && q.la === a && q.lb === b && q.lc === c && q.ld === d && q.le === e && q.lm === model.round?.mode) return;
    Object.assign(q, { la: a, lb: b, lc: c, ld: d, le: e, lm: model.round?.mode });
    q.look = q.clerk ? lookOfClerk(q.id, r) : lookOfNpc(r);
    q.bot = !!w?.bot;
  }
  function flagsOf(q, r) {
    let f = 0;
    if (q.clerk) {
      if (r.fx & FX.GOLD) f |= 1 << GATE.SASH;
      if (q.bot) f |= 1 << GATE.BOTLAMP;
      if (model.env?.dark && q.body === 'clerk') f |= 1 << GATE.LAMP;
    } else if (q.body === 'shopper') {
      if (q.look.skirt) f |= 1 << GATE.SKIRT;
      if (r.kind !== NPC.BIG && r.st !== NS.CARRIED && r.st !== NS.FIGHT) {
        f |= 1 << GATE.BASKET;
        for (let i = 0; i < 5; i++) if (r.bag > i) f |= 1 << (GATE.GOODS1 + i);
      }
    } else if (q.body === 'thief') f |= 1 << GATE.SACK;
    return f;
  }

  // ------------------------------------------------------------------ things in hands
  function goods(t, a) {
    const key = t * 64 + a;
    let g = held.get(key);
    if (!g) {
      const mesh = new THREE.InstancedMesh(goodsGeometry(t, a), goodsMaterial(), 14);
      mesh.frustumCulled = false, mesh.castShadow = true, mesh.receiveShadow = false, mesh.renderOrder = 10, mesh.count = 0, mesh.visible = false, mesh.name = 'held ' + t;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(mesh);
      held.set(key, (g = { mesh, n: 0 }));
    }
    return g;
  }
  function putGoods(t, a, parent, at, x, y, z, rx, ry, rz, s = 1) {
    const g = goods(t, a);
    if (g.n >= 14) return;
    compose(W, 0, x, y, z, rx, ry, rz, s, s, s);
    const A = parent, i = at, e = M.elements;
    for (let r = 0; r < 3; r++) {
      const k = i + r * 4;
      for (let c = 0; c < 4; c++) e[c * 4 + r] = A[k] * W[c] + A[k + 1] * W[4 + c] + A[k + 2] * W[8 + c] + (c === 3 ? A[k + 3] : 0);
    }
    e[3] = e[7] = e[11] = 0, e[15] = 1;
    g.mesh.setMatrixAt(g.n++, M);
  }
  function mopMatrix(x, y, z, flat, up) {
    M.makeRotationFromEuler(TURN.set(-up, flat, 0, 'YXZ')).setPosition(x, y, z);
  }
  /** One thing between the hands, in the space of the body, so it moves with every spring */
  function drawHeld(q, r) {
    const hold = r.hold, x = q.p.x, at = q.row * FLOATS, body = at + B.BODY * 12;
    if (!hold || hold.k > THING.MUG) return void (q.load = null);
    const key = hold.k * 64 + hold.a;
    if (q.load !== key) (q.load = key), (q.pop = 1);
    q.pop = Math.max(0, (q.pop ?? 0) - q.dt * 5);
    const size = 1 + Math.sin(q.pop * Math.PI) * 0.22, i = holdInfo(hold), mx = (x[C.LX] + x[C.RX]) / 2, my = (x[C.LY] + x[C.RY]) / 2, mz = (x[C.LZ] + x[C.RZ]) / 2;
    if (hold.k === THING.MOP) {
      // from the wet head on the floor up through the right hand
      bonePoint(data, at, B.HAND_R, 0, 0, 0, POINT);
      const { yaw } = q.p.place, busy = r.work > 0 || q.p.act === 7, reach = busy ? 0.95 : 0.8, side = busy ? Math.sin(q.p.t * 10.5) * 0.42 : -0.1, sn = Math.sin(yaw), cs = Math.cos(yaw);
      const hx = q.p.place.x + sn * reach + cs * side, hy = q.p.place.y + 0.02, hz = q.p.place.z + cs * reach - sn * side;
      let dx = POINT.x - hx, dy = POINT.y - hy, dz = POINT.z - hz;
      const l = Math.hypot(dx, dy, dz) || 1;
      dx /= l, dy /= l, dz /= l;
      // the mop lies along z with its head at -z: turn +z into the direction of the handle, its upper side up
      const flat = Math.atan2(dx, dz), up = Math.asin(dy);
      mopMatrix(hx + dx * 0.5, hy + dy * 0.5, hz + dz * 0.5, flat, up);
      const g = goods(hold.k, 0);
      if (g.n < 14) g.mesh.setMatrixAt(g.n++, M);
      return;
    }
    if (hold.k === THING.BOX || i.mass >= 0.75) {
      const y = my - (hold.k === THING.BOX ? 0.17 : i.h * 0.5), a = hold.k === THING.BOX ? hold.a & 15 : 0;
      putGoods(hold.k, a, data, body, mx, y, mz + 0.05, -x[C.LEAN] * 0.7, 0, -x[C.SWAY] * 0.5, size);
      if (hold.a & TWO_BOXES) putGoods(hold.k, a, data, body, mx + Math.sin(q.p.t * 5) * 0.03, y + 0.5, mz + 0.05, -x[C.LEAN] * 0.7, 0.16, -x[C.SWAY] * 1.1 + Math.sin(q.p.t * 5) * 0.05, size);
      return;
    }
    // light goods lie on the right hand
    putGoods(hold.k, 0, data, body, x[C.RX] - 0.01, x[C.RY] + 0.075, x[C.RZ] + 0.01, -x[C.LEAN] * 0.8, 0.35, -x[C.SWAY] * 0.8, size * 1.08);
  }

  // ------------------------------------------------------------------ one frame
  function inside(x, y, z, r) {
    V.set(x, y + 0.7, z).applyMatrix4(VP);
    return Math.abs(V.x) < 1 + r * camera.projectionMatrix.elements[0] && Math.abs(V.y) < 1 + r * camera.projectionMatrix.elements[5];
  }
  function nearest(x, z, reach) {
    let best = null, d = reach * reach;
    for (const f of flying) {
      const q = (f.x - x) ** 2 + (f.z - z) ** 2;
      if (q < d && q > 0.09) (d = q), (best = f);
    }
    return best;
  }
  function animate(q, r, dt) {
    const p = q.p;
    q.dt = dt;
    if (q.clerk) {
      const mine = q.id === model.meId;
      env.wind = mine ? model.hands.wind : undefined;
      env.till = cashiers.has(q.id), env.hold = holdInfo(r.hold), env.mash = mine && !!model.hands.mash, env.sticky = !!(r.fx & FX.STICKY);
      env.target = nearest(r.x, r.z, 6);
      p.update(dt, r, env, true);
    } else {
      npcEnv.target = nearest(r.x, r.z, 5);
      p.update(dt, r, npcEnv, false);
    }
  }
  function write(q, r) {
    const p = q.p, def = KINDS[q.body], at = q.row * FLOATS;
    let x = p.x;
    if (q.body === 'hen') {
      // the poses were drawn for the slim body: make room for the belly
      S.set(x), (x = S);
      for (const s of [C.LX, C.RX]) (x[s] *= 1.75), (x[s + 1] = x[s + 1] * 1.18 + 0.04), (x[s + 2] = x[s + 2] * 1.35 + (x[s + 2] > 0.2 ? 0.16 : 0));
      x[C.LIFT] *= 1.3;
    }
    writeBones(data, at, p.place, x, def.spec, (def.size ?? 1) * (r.kind === NPC.BIG && !q.clerk ? 1.13 : 1));
    writeExtras(data, q.row, q.body, x, def.spec, p.t);
    refresh(q, r);
    q.flags = flagsOf(q, r);
    writeLook(data, q.row, q.look, q.flags, p, q.clerk && r.fx & FX.MASK ? 1 : 0, p.t);
    (q.x = p.place.x), (q.y = p.place.y), (q.z = p.place.z);
    bonePoint(data, at, B.HEAD, 0, def.spec.head, 0, POINT);
    (q.hx = POINT.x), (q.hy = POINT.y), (q.hz = POINT.z);
  }
  function submit(q, r) {
    q.on = inside(q.x, q.y, q.z, 1.5);
    if (!q.on || (q.clerk && r.st === CS.AWAY)) return;
    const def = KINDS[q.body];
    stage.draw(q.body, q.row);
    if (!def.own) stage.draw('proxy', q.row);
    if (q.body === 'shopper' && r.kind === NPC.BIG && r.st !== NS.CARRIED && r.st !== NS.DOWN && r.st !== NS.FLY && r.st !== NS.SLIP) stage.draw('cart', q.row);
    if (q.clerk) drawHeld(q, r);
  }

  return {
    stage, people, get time() { return time; },
    /** @returns {{p:Puppet, x:number,y:number,z:number,hx:number,hy:number,hz:number}|undefined} */
    clerk: (id) => people.get(id),
    npc: (id) => people.get(100 + id),
    update(dt) {
      frame++, (time += dt);
      stage.uniforms.uTurn.value = (time * 14) % (Math.PI * 200);
      camera.updateMatrixWorld();
      VP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      flying.length = 0;
      for (const i of model.items.values()) if (i.fly && i.y > 0.4 && flying.length < 8) flying.push(i);
      for (const c of model.clerks.values()) if (c.st === CS.FLY && flying.length < 8) flying.push(c);
      for (const c of model.npcs.values()) if ((c.st === NS.FLY || c.st === NS.CARRIED) && flying.length < 8) flying.push(c);
      cashiers.clear();
      for (const t of model.tills) if (t.cashier >= 0) cashiers.add(t.cashier);
      for (const g of held.values()) g.n = 0;
      stage.begin();
      for (const [id, r] of model.clerks) {
        const q = person(id, r, true);
        if (q) animate(q, r, dt);
      }
      for (const [id, r] of model.npcs) {
        const q = person(100 + id, r, false);
        if (q) animate(q, r, dt);
      }
      // Whoever is carried lies on the hands of the carrier as this screen shows them, not where the host last saw it
      for (const [id, r] of model.clerks) {
        const k = r.hold?.k;
        if (k !== HOLD.CLERK && k !== HOLD.NPC) continue;
        const a = people.get(id), b = people.get(k === HOLD.CLERK ? r.hold.a : 100 + r.hold.a);
        if (!a || !b || b === a) continue;
        const beast = b.body === 'goat' || b.body === 'raccoon' || b.body === 'goose', lift = b.body === 'raccoon' ? 1.42 : b.body === 'goat' ? 1.22 : 1.42;
        b.p.place.x = a.p.place.x, b.p.place.z = a.p.place.z, b.p.place.y = a.p.place.y + lift + a.p.x[C.LIFT];
        b.p.place.yaw = a.p.place.yaw + (beast ? Math.PI / 2 : Math.PI / 2);
      }
      for (const [id, r] of model.clerks) {
        const q = people.get(id);
        if (q) write(q, r), submit(q, r);
      }
      for (const [id, r] of model.npcs) {
        const q = people.get(100 + id);
        if (q) write(q, r), submit(q, r);
      }
      for (const q of people.values()) if (q.seen !== frame) ghosts.push(q);
      while (ghosts.length) {
        const q = ghosts.pop();
        free.push(q.row), people.delete(q.key);
      }
      stage.end();
      for (const g of held.values()) {
        g.mesh.count = g.n, g.mesh.visible = g.n > 0;
        if (g.n) g.mesh.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      stage.dispose();
      for (const g of held.values()) g.mesh.removeFromParent(), g.mesh.dispose();
      people.clear();
    },
  };
}
void EYES, isShopper;
