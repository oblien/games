// bombmode.js: what the page shows and plays in the bomb mode (sim/bomb.js): the round's bar under the score, the two
// sites' marks, the charge itself, the plant and defuse prompt with its ring, the word at a round's start and end, the
// beeps and the blast. It only reads the view; what the person does goes out through use().
//
// createBombMode({ root, scene, engine, play(name, vol, pitch), playAt(name, x, y, z, vol), fx, shake(n), screenOf,
//                  useKey() -> 'G', onRound(info) })
//   bomb.set(view.bm, ctx)         each tick; ctx { me, team (0 | 1), ts, actors, map, sites, score }
//   bomb.event(e)                  kinds 9 and 10
//   bomb.update(dt, o)             each frame; o { alive, playing, x, y, z, held, tap, hudOn, cam } -> the use code for the room
//   bomb.state                     what the rest asks: { on, ph, left, round, attack, carrier, act, frozen, need }
//   bomb.clear()

import { THREE } from '../three.js';
import { modelNow, pieceGeometry, gunMaterial } from '../actors/models.js';

const WHY = ['', 'Enemy team down', 'Time ran out', 'The charge went off', 'The charge was made safe'];
const PLANT_MS = 3000;
const DEFUSE_MS = 6000;
const FUSE_MS = 35000;
const SITE_R = 4;
const REACH = 1.6;

const CSS = `
.b-bar{position:absolute;left:50%;top:max(calc(68 * var(--k)),36px);transform:translateX(-50%);display:grid;grid-template-columns:1fr auto 1fr;align-items:stretch;background:rgba(10,14,11,.58);color:var(--ink);font-family:var(--f-sans);white-space:nowrap}
.b-bar .p{display:grid;grid-template-columns:auto auto;align-items:center;column-gap:max(calc(10 * var(--k)),6px);padding:max(calc(6 * var(--k)),4px) max(calc(14 * var(--k)),8px)}
.b-bar .p.a{justify-content:end}.b-bar .p.b{justify-content:start}
.b-bar .n{font-weight:700;font-size:max(calc(30 * var(--k)),18px);line-height:1;font-variant-numeric:tabular-nums}
.b-bar .p.a .n{order:2}.b-bar .p.a .n,.b-bar .p.a small{color:#8fc1ff}.b-bar .p.b .n,.b-bar .p.b small{color:#ffb27a}.b-bar .p.out .n{color:#ff6a5c}
.b-bar .w{display:grid;gap:max(calc(5 * var(--k)),3px)}.b-bar .p.a .w{justify-items:end}
.b-bar small{font:600 max(calc(13 * var(--k)),10px)/1 var(--f-sans);letter-spacing:.02em}
.b-bar .d{display:flex;gap:3px}.b-bar .d i{width:max(calc(11 * var(--k)),7px);height:max(calc(6 * var(--k)),4px);background:rgba(255,255,255,.2)}
.b-bar .p.a .d i.on{background:var(--blue)}.b-bar .p.b .d i.on{background:var(--orange)}
.b-bar .r{display:grid;align-content:center;justify-items:center;gap:max(calc(4 * var(--k)),3px);padding-block:max(calc(6 * var(--k)),5px)!important;min-width:max(calc(116 * var(--k)),78px);padding:0 max(calc(12 * var(--k)),7px);border-left:1px solid var(--line);border-right:1px solid var(--line)}
.b-bar .r b{font:700 max(calc(18 * var(--k)),12px)/1 var(--f-sans)}.b-bar .r span{font:500 max(calc(13 * var(--k)),10px)/1 var(--f-sans);color:var(--soft)}.b-bar .r.hot b{color:#ff6a5c}
.b-site{position:absolute;left:0;top:0;display:grid;justify-items:center;gap:3px;will-change:transform;font:600 11px/1 var(--f-mono);color:rgba(235,245,238,.85);text-shadow:0 1px 2px #000}
.b-site b{display:grid;place-items:center;width:26px;height:26px;border:1.5px solid rgba(140,240,170,.85);background:rgba(8,16,12,.45);color:#c8ffd8;font:700 15px/1 var(--f-sans);transform:rotate(45deg)}
.b-site b span{transform:rotate(-45deg)}.b-site.hot b{border-color:#ff6a5c;color:#ffd5cf}.b-site.drop b{border-color:#ffd166;color:#ffe9b0;width:20px;height:20px}
.b-ask{position:absolute;left:50%;top:60%;transform:translate(-50%,0);display:flex;align-items:center;gap:12px;padding:9px 16px;background:rgba(8,14,11,.72);border-left:3px solid #67e08b;font:500 max(calc(16 * var(--k)),12px)/1.2 var(--f-sans);color:#eaf5ee;white-space:nowrap}
.b-ask kbd{display:inline-grid;place-items:center;min-width:26px;height:26px;padding:0 6px;border:1px solid rgba(255,255,255,.5);border-radius:4px;font:700 13px/1 var(--f-mono)}
.b-ask svg{width:34px;height:34px}.b-ask circle{fill:none;stroke-width:4}.b-ask .bg{stroke:rgba(255,255,255,.16)}.b-ask .fg{stroke:#67e08b;stroke-dasharray:88;transform:rotate(-90deg);transform-origin:50% 50%}
.b-have{position:absolute;right:var(--hm);bottom:max(calc(112 * var(--k)),78px);display:flex;align-items:center;gap:8px;font:600 var(--s14)/1 var(--f-mono);color:#ffd166;text-shadow:var(--burn)}
.b-have svg{width:22px;height:22px}
.b-word{position:absolute;left:50%;top:22%;transform:translate(-50%,0);text-align:center;opacity:0;transition:opacity .25s;text-shadow:0 2px 14px rgba(0,0,0,.7)}
.b-word.on{opacity:1}.b-word h3{margin:0;font:700 max(calc(44 * var(--k)),24px)/1.05 var(--f-sans);letter-spacing:.02em;color:#f2f7f3}
.b-word p{margin:8px 0 0;font:500 max(calc(17 * var(--k)),13px)/1.3 var(--f-sans);color:rgba(235,245,238,.86)}
.b-word.won h3{color:#8df0ab}.b-word.lost h3{color:#ff8d80}
.b-touch{position:absolute;right:26px;bottom:302px;width:64px;height:64px;border-radius:50%;border:2px solid rgba(140,240,170,.8);background:rgba(8,16,12,.5);color:#d8ffe4;font:700 13px/1 var(--f-sans);pointer-events:auto;touch-action:none}
/* a phone's short screen: beside the thumb's buttons and under the dot, not over the top edge */
@media (pointer:coarse) and (max-height:560px),(pointer:coarse) and (max-width:560px){.b-touch{right:calc(258px + var(--sar,0px));bottom:84px}}
`;
const CHARGE_ICON = '<rect x="4" y="8" width="16" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 8V5h8v3M8 12.5h4M8 15.5h8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="16.4" cy="12.4" r="1.3" fill="currentColor"/>';

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const put = (e, t) => { if (e.__t !== t) { e.__t = t; e.textContent = t; } };
const show = (e, on) => { if (e.__on !== on) { e.__on = on; e.hidden = !on; e.style.display = on ? '' : 'none'; } };

// The charge (tools/blender/charge.py, assets/models/gun_charge*): a hard case with two steel cells, a control box with a
// screen and a keypad, an aerial. The screen's letters and the lamp are made here. Until the baked one is there, a plain
// one of boxes stands in.
export function buildCharge() {
  const g = new THREE.Group();
  const plain = new THREE.Group();
  g.add(plain);
  const M = (c, r, m, e) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m || 0, emissive: e || '#000000' });
  const canvas = M('#4d4a34', 0.95);
  const strap = M('#2b2a22', 0.9);
  const steel = M('#7d8285', 0.42, 0.8);
  const dark = M('#17191a', 0.6, 0.2);
  const lampMat = M('#330806', 0.4, 0, '#ff2a12');
  const add = (geo, mat, x, y, z, rx, rz) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    if (rz) m.rotation.z = rz;
    m.castShadow = true;
    m.receiveShadow = true;
    plain.add(m);
    return m;
  };
  add(new THREE.BoxGeometry(0.4, 0.11, 0.27), canvas, 0, 0.055, 0);
  add(new THREE.BoxGeometry(0.36, 0.03, 0.23), canvas, 0, 0.12, 0);
  for (const x of [-0.12, 0.12]) add(new THREE.BoxGeometry(0.035, 0.125, 0.29), strap, x, 0.066, 0);
  for (const z of [-0.06, 0.035]) {
    add(new THREE.CylinderGeometry(0.036, 0.036, 0.3, 18), steel, -0.02, 0.165, z, 0, Math.PI / 2);
    for (const x of [-0.17, 0.13]) add(new THREE.CylinderGeometry(0.039, 0.039, 0.016, 18), dark, x, 0.165, z, 0, Math.PI / 2);
  }
  add(new THREE.BoxGeometry(0.17, 0.02, 0.07), dark, 0.02, 0.143, 0.105, 0.35);
  const key = new THREE.BoxGeometry(0.014, 0.008, 0.012);
  for (let i = 0; i < 12; i++) add(key, steel, -0.035 + (i % 4) * 0.022, 0.158 - Math.floor(i / 4) * 0.006, 0.09 + Math.floor(i / 4) * 0.018, 0.35);
  add(new THREE.CylinderGeometry(0.0025, 0.004, 0.22, 6), dark, 0.17, 0.24, -0.09, 0, -0.16);
  const lamp = add(new THREE.SphereGeometry(0.011, 12, 8), lampMat, 0.085, 0.163, 0.1);
  lamp.castShadow = false;
  const light = new THREE.PointLight('#ff3a20', 0, 3.2, 2);
  light.position.set(0.085, 0.3, 0.12);
  g.visible = false;

  // the living parts of the baked one, in the frame of its control face (charge.py panel())
  const face = new THREE.Group();
  face.position.set(-0.03, 0.124, 0.0865);
  face.rotation.x = Math.atan2(0.039, 0.061) - Math.PI / 2;
  const cv = document.createElement('canvas');
  cv.width = 368;
  cv.height = 120;
  const pen = cv.getContext('2d');
  const pic = new THREE.CanvasTexture(cv);
  pic.colorSpace = THREE.SRGBColorSpace;
  pic.anisotropy = 4;
  const paneMat = new THREE.MeshBasicMaterial({ map: pic });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.0915, 0.0298), paneMat);
  pane.position.set(-0.06, 0.003, 0.0026);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.0054, 20, 12), lampMat);
  bulb.position.set(-0.1222, 0.003, 0.0022);
  face.add(pane, bulb);
  let body = null;
  let shown = '';
  function dress() {
    const model = modelNow('gun_charge');
    const geo = model && pieceGeometry(model, 0, 'charge');
    if (!geo) return;
    body = new THREE.Mesh(geo, gunMaterial(model, null));
    body.castShadow = true;
    body.receiveShadow = true;
    plain.visible = false;
    g.add(body, face);
  }
  // what the screen says: ready (green) or armed (red); `hot` is the beep, 1 falling to 0
  function screen(armed, hot) {
    if (!body) dress();
    const want = armed ? 'ARMED' : 'READY';
    if (want !== shown) {
      shown = want;
      const ink = armed ? '#ff4630' : '#7dff8e';
      pen.fillStyle = armed ? '#1c0503' : '#04140a';
      pen.fillRect(0, 0, 368, 120);
      pen.fillStyle = ink;
      pen.font = '700 64px ui-monospace, Consolas, monospace';
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      pen.fillText(want, 184, 50);
      pen.fillRect(20, 92, armed ? 328 : 82, 10);
      pen.globalAlpha = 0.25;
      pen.fillRect(20, 92, 328, 10);
      pen.fillStyle = '#000';
      for (let y = 0; y < 120; y += 4) pen.fillRect(0, y, 368, 1.4);
      pen.globalAlpha = 1;
      pic.needsUpdate = true;
    }
    paneMat.color.setScalar(armed ? 0.75 + hot * 1.6 : 0.9);
  }
  return {
    root: g, lampMat, light, screen,
    dispose() {
      plain.traverse((m) => { if (m.geometry) m.geometry.dispose(); });
      pane.geometry.dispose();
      bulb.geometry.dispose();
      pic.dispose();
      for (const m of [canvas, strap, steel, dark, lampMat, paneMat]) m.dispose();
    },
  };
}

// The blast: a white ball that is gone at once, fire that rolls up into a column, black smoke that stands over the
// roofs, a ring of dust along the ground and broken stone thrown out.
function buildBlast(scene) {
  // a puff: a ball broken up by noise, lit from above, so many of them together read as boiling smoke
  const puff = (seed) => {
    const N = 128;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const x = c.getContext('2d');
    const im = x.createImageData(N, N);
    const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };
    const n1 = (u, v) => {
      const a = Math.floor(u), b = Math.floor(v);
      let f = u - a, g = v - b;
      f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
      return (h(a, b) * (1 - f) + h(a + 1, b) * f) * (1 - g) + (h(a, b + 1) * (1 - f) + h(a + 1, b + 1) * f) * g;
    };
    const fbm = (u, v) => n1(u, v) * 0.5 + n1(u * 2.1, v * 2.1) * 0.28 + n1(u * 4.3, v * 4.3) * 0.15 + n1(u * 8.7, v * 8.7) * 0.07;
    for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) {
      const u = a / N * 2 - 1, v = b / N * 2 - 1;
      const f = fbm(a / 20 + seed * 9, b / 20);
      const d = Math.sqrt(u * u + v * v) + (f - 0.5) * 0.85;
      const al = Math.max(0, Math.min(1, (0.78 - d) / 0.34)) * Math.max(0, Math.min(1, (1 - Math.sqrt(u * u + v * v)) * 6));
      const up = fbm(a / 20 + seed * 9, (b + 5) / 20) - f;
      const lit = Math.max(0.35, Math.min(1, 0.74 + up * 3.2));
      const k = (b * N + a) * 4;
      im.data[k] = im.data[k + 1] = im.data[k + 2] = lit * 255;
      im.data[k + 3] = al * 255;
    }
    x.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const maps = [puff(1), puff(2), puff(3)];
  // kind: how many, colour from, to, life, size from, to, speed out, speed up, rise, opacity, additive
  const KIND = {
    flash: { n: 3, a: '#fff3d0', b: '#ffb45a', life: 0.2, s0: 11, s1: 19, out: 0, up: 0, rise: 0, o: 1, add: 1, hot: 3 },
    fire: { n: 34, a: '#ffd27a', b: '#e8741e', life: 1.15, s0: 1.6, s1: 6, out: 9, up: 11, rise: 3.2, o: 0.95, add: 0, hot: 7 },
    smoke: { n: 40, a: '#4a4038', b: '#6f675c', life: 7, s0: 2.2, s1: 10.5, out: 6.5, up: 12, rise: 1.5, o: 0.85, add: 0 },
    dust: { n: 34, a: '#a8906a', b: '#b9a684', life: 5, s0: 1.6, s1: 8, out: 23, up: 1.2, rise: 0.25, o: 0.5, add: 0 },
  };
  const list = [];
  const group = new THREE.Group();
  for (const name of ['dust', 'smoke', 'fire', 'flash']) {
    const k = KIND[name];
    for (let i = 0; i < k.n; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps[i % 3], transparent: true, depthWrite: false, opacity: 0, rotation: Math.random() * 6.283, blending: k.add ? THREE.AdditiveBlending : THREE.NormalBlending }));
      m.renderOrder = k.hot ? 6 : 5;
      group.add(m);
      list.push({ m, k, a: new THREE.Color(k.a), b: new THREE.Color(k.b), vx: 0, vy: 0, vz: 0, s: 1, l: 1, w: 0 });
    }
  }
  const STONES = 70;
  const stone = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.08, 1), new THREE.MeshStandardMaterial({ color: '#b39b72', roughness: 1 }), STONES);
  stone.frustumCulled = false;
  stone.castShadow = true;
  const st = [];
  for (let i = 0; i < STONES; i++) st.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: 0, s: 1 });
  const mat = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const size = new THREE.Vector3();
  group.add(stone);
  const light = new THREE.PointLight('#ffb265', 0, 90, 1.5);
  light.position.y = 2.5;
  group.add(light);
  group.visible = false;
  scene.add(group);
  let t = -1;
  return {
    go(px, py, pz) {
      group.position.set(px, py, pz);
      group.visible = true;
      t = 0;
      for (const p of list) {
        const k = p.k;
        const a = Math.random() * 6.283;
        const f = Math.sqrt(Math.random());
        const up = Math.random();
        p.vx = Math.cos(a) * k.out * (k.out > 20 ? 0.55 + 0.45 * f : f * (1 - up * 0.6));
        p.vz = Math.sin(a) * k.out * (k.out > 20 ? 0.55 + 0.45 * f : f * (1 - up * 0.6));
        p.vy = up * k.up;
        p.s = 0.7 + Math.random() * 0.6;
        p.l = k.life * (0.65 + Math.random() * 0.35);
        p.w = (Math.random() - 0.5) * 0.9;
        p.m.position.set(0, k.out ? 0.5 : 1.6, 0);
      }
      for (const q of st) {
        const a = Math.random() * 6.283;
        const v = 4 + Math.random() * 13;
        q.p.set(0, 0.3, 0);
        q.v.set(Math.cos(a) * v, 4 + Math.random() * 11, Math.sin(a) * v);
        q.r.set(Math.random() * 6, Math.random() * 6, 0);
        q.w = 4 + Math.random() * 12;
        q.s = 0.4 + Math.random() * Math.random() * 2.4;
      }
    },
    update(dt) {
      if (t < 0) return;
      t += dt;
      light.intensity = Math.max(0, 2600 * Math.exp(-t * 7) + (t < 1 ? 260 * (1 - t) * (0.7 + Math.random() * 0.3) : 0));
      for (const p of list) {
        const k = p.k;
        const drag = Math.exp(-dt * (k.out > 20 ? 2.9 : 2.3));
        p.vx *= drag; p.vz *= drag; p.vy = p.vy * drag + k.rise * dt;
        const q = p.m.position;
        q.x += p.vx * dt; q.y = Math.max(0.35, q.y + p.vy * dt); q.z += p.vz * dt;
        const u = Math.min(1, t / p.l);
        const mt = p.m.material;
        mt.opacity = u >= 1 ? 0 : k.o * Math.min(1, t * (k.add ? 40 : 7)) * (k.add ? 1 - u * u : Math.pow(1 - u, 1.3));
        mt.color.copy(p.a).lerp(p.b, Math.min(1, u * 1.3));
        if (k.hot) mt.color.multiplyScalar(1 + k.hot * (1 - u) * (1 - u));
        mt.rotation += p.w * dt * (1 - u);
        p.m.scale.setScalar(p.s * (k.s0 + (k.s1 - k.s0) * (1 - Math.exp(-u * 3.2))));
      }
      for (let i = 0; i < STONES; i++) {
        const q = st[i];
        if (q.p.y > 0.04 || q.v.y > 0) {
          q.v.y -= 14 * dt;
          q.p.addScaledVector(q.v, dt);
          q.r.x += q.w * dt;
          q.r.y += q.w * 0.6 * dt;
          if (q.p.y < 0.04) {
            q.p.y = 0.04;
            q.v.set(q.v.x * 0.4, q.v.y < -3 ? -q.v.y * 0.28 : 0, q.v.z * 0.4);
            q.w *= 0.4;
          }
        }
        mat.compose(q.p, quat.setFromEuler(q.r), size.setScalar(q.s * Math.max(0, Math.min(1, (6.8 - t) * 2))));
        stone.setMatrixAt(i, mat);
      }
      stone.instanceMatrix.needsUpdate = true;
      if (t > 7.1) { t = -1; group.visible = false; }
    },
    stop() { t = -1; group.visible = false; light.intensity = 0; },
    dispose() { scene.remove(group); for (const p of list) p.m.material.dispose(); for (const m of maps) m.dispose(); stone.geometry.dispose(); stone.material.dispose(); stone.dispose(); },
  };
}

export function createBombMode(d) {
  if (!document.getElementById('b-style')) {
    const st = el('style');
    st.id = 'b-style';
    st.textContent = CSS;
    document.head.append(st);
  }
  const box = el('div', 'b-root');
  box.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
  const bar = el('div', 'b-bar');
  const rl = el('div', 'r');
  const rlH = el('b');
  const rlP = el('span');
  rl.append(rlH, rlP);
  // one side: how many are still up, the same as a row of marks, and whose they are
  const side = (cls, label) => {
    const p = el('div', 'p ' + cls);
    const n = el('span', 'n');
    const w = el('div', 'w');
    const dots = el('div', 'd');
    for (let i = 0; i < 6; i++) dots.append(el('i'));
    w.append(el('small', '', label), dots);
    p.append(n, w);
    return { p, n, dots };
  };
  const sa = side('a', 'Your team');
  const sb = side('b', 'Enemies');
  const pa = sa.p;
  const pb = sb.p;
  bar.append(pa, rl, pb);
  const marks = [0, 1, 2].map((i) => {
    const m = el('div', 'b-site' + (i === 2 ? ' drop' : ''));
    const b = el('b');
    const s = el('span', '', i === 2 ? '!' : 'AB'[i]);
    b.append(s);
    const t = el('div');
    m.append(b, t);
    return { m, t };
  });
  const ask = el('div', 'b-ask');
  const askT = el('span');
  ask.innerHTML = '<svg viewBox="0 0 34 34"><circle class="bg" cx="17" cy="17" r="14"/><circle class="fg" cx="17" cy="17" r="14"/></svg>';
  const ring = ask.querySelector('.fg');
  ask.append(askT);
  const have = el('div', 'b-have');
  have.innerHTML = '<svg viewBox="0 0 24 24">' + CHARGE_ICON + '</svg>';
  const haveT = el('span');
  have.append(haveT);
  const word = el('div', 'b-word');
  const wordH = el('h3');
  const wordP = el('p');
  word.append(wordH, wordP);
  const touch = el('button', 'b-touch', 'USE');
  let touchHeld = false;
  touch.addEventListener('pointerdown', (e) => { touchHeld = true; e.preventDefault(); e.stopPropagation(); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) touch.addEventListener(n, () => { touchHeld = false; });
  box.append(...marks.map((m) => m.m), bar, ask, have, word);
  // among the finger's own buttons where there are some: under them it would never be reached
  (d.touchRoot || box).append(touch);
  if (d.touchRoot) touch.style.zIndex = '1';
  d.root.append(box);
  for (const e of [bar, ask, have, touch, ...marks.map((m) => m.m)]) show(e, false);

  const charge = buildCharge();
  // (its lamp's light stays in the scene while the mode is on: a light that comes and goes costs a new shader each time)
  charge.light.visible = false;
  d.scene.add(charge.root, charge.light);
  const blast = buildBlast(d.scene);
  const state = { on: false, ph: 0, left: 0, round: 0, attack: false, carrier: -1, act: 0, frozen: false, need: 4, mine: false };
  let v = null;
  let ctx = null;
  let wordT = 0;
  let beepT = 0;
  let workT = 0;
  let blink = 0;
  let dropT = 0;
  const p3 = new THREE.Vector3();
  const out = { x: 0, y: 0 };

  function say(h, p, cls, sec) {
    put(wordH, h);
    put(wordP, p || '');
    word.className = 'b-word on' + (cls ? ' ' + cls : '');
    wordT = sec || 3;
  }

  function set(bm, c) {
    ctx = c;
    v = bm || null;
    state.on = !!v;
    if (!v) return;
    state.ph = v[0];
    state.left = v[1];
    state.round = v[2];
    state.attack = c.team === v[3];
    state.carrier = v[4] === 0 ? v[8] : -1;
    state.mine = state.carrier >= 0 && state.carrier === c.me;
    state.act = v[10];
    state.frozen = v[0] === 0;
    state.need = v[15];
  }

  const nameOf = (slot) => (ctx && ctx.actors[slot] && ctx.actors[slot].name) || 'Somebody';

  function event(e, team) {
    if (e[1] === 9) {
      const k = e[2];
      const slot = e[3];
      const site = e[4] >= 0 ? 'AB'[e[4]] : '';
      const me = ctx && slot === ctx.me;
      if (k === 1) { say('Charge planted at ' + site, state.attack ? 'Keep them off it for 35 seconds' : 'Get to ' + site + ' and make it safe', '', 3.4); d.play('bomb_set', 0.8); beepT = 0; }
      else if (k === 2) { d.play('bomb_safe', 0.8); }
      else if (k === 3 && v) {
        blast.go(v[5], v[6] + 0.2, v[7]);
        d.playAt('bomb_blast', v[5], v[6] + 0.5, v[7], 1);
        const r = d.listener();
        const dist = Math.hypot(r[0] - v[5], r[2] - v[7]);
        d.shake(Math.max(0.2, 2 - dist / 18));
      } else if (k === 4 && state.attack) { d.message(me ? 'You dropped the charge' : nameOf(slot) + ' dropped the charge', 2200); }
      else if (k === 5 && state.attack) { d.message(me ? 'You have the charge' : nameOf(slot) + ' has the charge', 2200); d.play('pouch', 0.8); }
      return;
    }
    if (e[1] !== 10) return;
    const ph = e[2];
    const t = team === undefined ? (ctx ? ctx.team : 0) : team;
    if (ph === 0) {
      blast.stop();
      const need = v ? v[15] : 4;
      const over = e[5] >= need - 1 && e[6] >= need - 1;
      const last = !over && (e[5] === need - 1 || e[6] === need - 1);
      setTimeout(() => {
        if (!state.on || state.ph === 3 || state.ph === 2) return;
        say(state.attack ? 'Attack' : 'Defend', 'Round ' + e[7] + (over ? '  ·  overtime, first to ' + (need + 1) : last ? '  ·  match point' : '  ·  first to ' + need) + (state.attack ? '. Plant the charge at A or B' : '. Keep the charge away from A and B'), '', 3.2);
      }, e[7] === 1 ? 350 : 900);
    } else if (ph === 1) d.play('round_start', 0.6);
    else if (ph === 3) {
      const won = e[3] === t;
      const mine = t === 1 ? e[6] : e[5];
      const foe = t === 1 ? e[5] : e[6];
      say(won ? 'Round won' : 'Round lost', (e[4] === 1 && !won ? 'Your team is down' : WHY[e[4]]) + '  ·  ' + mine + ' : ' + foe + (v && v[16] ? '  ·  sides change' : ''), won ? 'won' : 'lost', 2.4);
      d.play(won ? 'round_won' : 'round_lost', 0.8);
    }
  }

  function mark(i, x, y, z, hot, o) {
    const k = marks[i];
    p3.set(x, y, z);
    let on = o.hudOn && d.screenOf(p3, o.cam, out);
    const w = box.clientWidth;
    const h = box.clientHeight;
    if (on && (out.x < 0 || out.x > w || out.y < 0 || out.y > h)) on = false;
    show(k.m, !!on);
    if (!on) return;
    k.m.className = 'b-site' + (i === 2 ? ' drop' : '') + (hot ? ' hot' : '');
    const mid = Math.hypot(out.x - w / 2, out.y - h / 2) / h;
    k.m.style.opacity = String(Math.min(0.95, 0.25 + mid * 2.2));
    k.m.style.transform = 'translate(' + Math.round(out.x - 13) + 'px,' + Math.round(out.y - 20) + 'px)';
    put(k.t, Math.round(Math.hypot(x - o.x, z - o.z)) + ' m');
  }

  function update(dt, o) {
    blast.update(dt);
    if (wordT > 0) { wordT -= dt; if (wordT <= 0) word.classList.remove('on'); }
    show(box, state.on);
    charge.light.visible = state.on;
    if (!state.on || !ctx) { charge.root.visible = false; return 0; }
    state.left = Math.max(0, state.left - dt * 1000);
    const s = v[4];
    const bx = v[5];
    const by = v[6];
    const bz = v[7];
    // the bar: who is still up, the round, the fuse
    show(bar, o.hudOn);
    if (o.hudOn) {
      const up = [0, 0];
      const all = [0, 0];
      for (let i = 0; i < ctx.actors.length; i++) { const a = ctx.actors[i]; if (a.empty) continue; all[a.team]++; if (a.alive) up[a.team]++; }
      const my = ctx.team === 1 ? 1 : 0;
      for (const [q, t] of [[sa, my], [sb, 1 - my]]) {
        const kids = q.dots.children;
        put(q.n, String(up[t]));
        q.p.classList.toggle('out', up[t] === 0);
        for (let i = 0; i < kids.length; i++) { show(kids[i], i < all[t]); kids[i].classList.toggle('on', q === sa ? i >= all[t] - up[t] : i < up[t]); }
      }
      put(rlH, 'Round ' + v[2]);
      put(rlP, state.ph === 2 ? 'Charge at ' + 'AB'[v[9]] : state.ph === 0 ? 'Get ready' : state.attack ? 'Attack' : 'Defend');
      rl.classList.toggle('hot', state.ph === 2);
    }
    const sites = ctx.sites;
    for (let i = 0; i < 2; i++) {
      if (sites && state.ph < 3) mark(i, sites[i][0], sites[i][1] + 1.9, sites[i][2], state.ph === 2 && v[9] === i, o);
      else show(marks[i].m, false);
    }
    if (s === 1 && state.attack) mark(2, bx, by + 0.8, bz, false, o); else show(marks[2].m, false);

    // the charge: on the ground, or on the back of whoever has it
    const c = charge.root;
    const worn = s === 0 && v[8] >= 0 && v[8] !== ctx.me && ctx.actors[v[8]] && ctx.actors[v[8]].alive ? d.bodyOf(v[8]) : null;
    if (!worn && c.parent !== d.scene) { d.scene.add(c); c.scale.setScalar(1); }
    if (s >= 1 && s <= 3) {
      c.visible = !(s === 1 && !state.attack);
      c.position.set(bx, by + d.lift(), bz);
      c.rotation.set(0, (bx * 3 + bz) % 6.283, 0);
      charge.light.position.set(bx, by + 0.42, bz);
    } else if (worn) {
      c.visible = true;
      worn.wearOnBack(c);
    } else c.visible = false;

    // the beeps: once a second at first, five times a second at the end
    blink = Math.max(0, blink - dt * 6);
    if (s === 2) {
      beepT -= dt;
      if (beepT <= 0) {
        const k = 1 - Math.min(1, state.left / FUSE_MS);
        beepT = 1.05 - 0.88 * k * k;
        blink = 1;
        d.playAt('bomb_beep', bx, by + 0.2, bz, 0.9);
      }
    }
    charge.lampMat.emissiveIntensity = s === 2 ? 0.4 + blink * 9 : 0.5;
    charge.light.intensity = s === 2 ? blink * 2.2 : 0;
    charge.screen(s === 2, blink);

    // the hands
    show(have, o.hudOn && o.alive && state.mine && state.ph < 2);
    if (state.mine) put(haveT, o.touch ? 'YOU CARRY THE CHARGE' : 'CHARGE   ' + d.useKey() + ' TAP: DROP');
    let can = 0;
    if (o.alive && o.playing && sites) {
      if (state.ph === 1 && state.mine) {
        for (let i = 0; i < 2; i++) if (Math.hypot(o.x - sites[i][0], o.z - sites[i][2]) <= SITE_R && Math.abs(o.y - sites[i][1]) < 1.2) can = 1;
      } else if (state.ph === 2 && s === 2 && !state.attack && Math.hypot(o.x - bx, o.z - bz) <= REACH && Math.abs(o.y - by) < 1.2) can = 2;
    }
    const held = o.held || touchHeld;
    show(touch, !!o.touch && (can > 0 || state.mine));
    show(ask, can > 0 && o.hudOn);
    const working = can > 0 && held && v[10] === can && v[11] === ctx.me;
    if (can) {
      put(askT, working ? (can === 1 ? 'Planting' : 'Making it safe') : 'Hold ' + (o.touch ? 'USE' : d.useKey()) + (can === 1 ? ' to plant' : ' to make it safe'));
      workT = working ? workT + dt * 1000 : 0;
      const f = working ? Math.min(1, Math.max(workT, v[12]) / (can === 1 ? PLANT_MS : DEFUSE_MS)) : 0;
      ring.style.strokeDashoffset = String(88 * (1 - f));
    } else workT = 0;
    if (dropT > 0) { dropT -= dt; return 2; }
    if (state.mine && state.ph === 1 && !can && o.tap) { dropT = 0.3; return 2; }
    return can && held ? 1 : 0;
  }

  return {
    set, event, update, state,
    working: () => workT > 0,
    clear() { v = null; ctx = null; state.on = false; state.frozen = false; word.classList.remove('on'); wordT = 0; blast.stop(); charge.root.visible = false; d.scene.add(charge.root); charge.light.intensity = 0; charge.light.visible = false; show(box, false); },
    dispose() { box.remove(); charge.root.removeFromParent(); charge.light.removeFromParent(); charge.dispose(); blast.dispose(); },
  };
}
