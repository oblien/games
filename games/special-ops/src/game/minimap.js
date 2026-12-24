// minimap.js: the plan of the ground in the top left corner: it turns with the view, the viewer in the middle. The plan
// is drawn once a map, from the collision world itself (the ground a body can walk to from the starts), so it fits
// every map and needs no picture.
//
// Exports
//   createMinimap(root) -> mm
//     mm.setMap(id, def, world)     draws the plan of that map (nothing when it is the one drawn already)
//     mm.update(dt, o)              once a frame. o { on, x, z, yaw, low, sites, siteHot, dots, bomb, who }
//         low      true: placed lower (under a camera's heading)
//         sites    [[x, y, z], [x, y, z]] or null; siteHot: the one the charge ticks at (-1 none)
//         dots     [{ x, z, yaw, kind, a, bomb }]   kind 'mate' | 'foe' | 'down'; a: opacity; bomb: it carries the charge
//         bomb     null | { x, z, set }   the charge on the ground: dropped, or (set) planted
//         who      the line under the plan ('' none)
//   planOf(def, world) -> { x0, z0, cell, nx, nz, h }    the walkable cells (h: height of each, NaN: none); for checks

import { groundY, bodyFits } from '../sim/world.js';
import { STEP_H } from '../sim/const.js';

const CELL = 0.4;            // metres
const PPM = 8;               // pixels of the drawn plan a metre
const REACH = 24;            // metres from the middle to the side edges

const CSS = `
.h-map{position:absolute;left:max(var(--hm),calc(var(--sal) + 8px));top:max(var(--hm),calc(var(--sat) + 8px));width:max(calc(280 * var(--k)),128px);pointer-events:none}
.h-map.low{top:calc(max(var(--hm),8px) + max(calc(96 * var(--k)),62px))}
.h-map canvas{display:block;width:100%;aspect-ratio:1}
.h-map p{margin:max(calc(7 * var(--k)),4px) 0 0;display:flex;align-items:center;gap:7px;font:600 max(calc(14 * var(--k)),11px)/1.2 var(--f-mono);color:#ffd166;text-shadow:var(--burn);white-space:nowrap}
.h-map p i{width:.72em;height:.72em;background:#ffd166;transform:rotate(45deg);flex:none}
.h-map p.hot{color:#ff6a5c}.h-map p.hot i{background:#ff6a5c}
.h-root[data-touch="1"] .h-map{width:128px}
`;

export function planOf(def, world) {
  const b = def.bounds;
  const x0 = b.min[0];
  const z0 = b.min[2];
  const nx = Math.ceil((b.max[0] - x0) / CELL);
  const nz = Math.ceil((b.max[2] - z0) / CELL);
  const h = new Float32Array(nx * nz).fill(NaN);
  const qi = [];
  const qy = [];
  const seed = (p) => {
    const x = Array.isArray(p) ? p[0] : p.x;
    const y = Array.isArray(p) ? p[1] : p.y;
    const z = Array.isArray(p) ? p[2] : p.z;
    const i = Math.floor((x - x0) / CELL) + Math.floor((z - z0) / CELL) * nx;
    if (i >= 0 && i < h.length && Number.isNaN(h[i])) { h[i] = y || 0; qi.push(i); qy.push(y || 0); }
  };
  for (const l of [def.spawns, def.spawnsA, def.spawnsB]) if (l) l.forEach(seed);
  for (let q = 0; q < qi.length; q++) {
    const cx = qi[q] % nx;
    const cz = (qi[q] / nx) | 0;
    for (let k = 0; k < 4; k++) {
      const ax = cx + (k === 0 ? 1 : k === 1 ? -1 : 0);
      const az = cz + (k === 2 ? 1 : k === 3 ? -1 : 0);
      if (ax < 0 || az < 0 || ax >= nx || az >= nz) continue;
      const i = ax + az * nx;
      if (!Number.isNaN(h[i])) continue;
      const x = x0 + (ax + 0.5) * CELL;
      const z = z0 + (az + 0.5) * CELL;
      const y = groundY(world, x, z, qy[q] + STEP_H, 0.2);
      if (!Number.isFinite(y) || y < qy[q] - 3 || !bodyFits(world, x, y, z, 0.26, 1.2)) continue;
      h[i] = y;
      qi.push(i);
      qy.push(y);
    }
  }
  return { x0, z0, cell: CELL, nx, nz, h };
}

export function drawPlan(p) {
  const small = document.createElement('canvas');
  small.width = p.nx;
  small.height = p.nz;
  const sc = small.getContext('2d');
  const im = sc.createImageData(p.nx, p.nz);
  let lo = Infinity;
  let hi = -Infinity;
  for (const y of p.h) if (y === y) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const span = Math.max(1.5, hi - lo);
  for (let i = 0; i < p.h.length; i++) {
    const on = p.h[i] === p.h[i];
    // red: the height, kept under alpha 255 so the scaling does not darken it; green: walkable
    im.data[i * 4] = on ? ((p.h[i] - lo) / span) * 255 : 0;
    im.data[i * 4 + 1] = on ? 255 : 0;
    im.data[i * 4 + 3] = 255;
  }
  sc.putImageData(im, 0, 0);
  const w = Math.round(p.nx * p.cell * PPM);
  const h = Math.round(p.nz * p.cell * PPM);
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const g = out.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(small, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h);
  for (let i = 0; i < d.data.length; i += 4) {
    const m = d.data[i + 1];
    const up = Math.min(1, d.data[i] / Math.max(1, m));
    if (m < 108) { d.data[i + 3] = 0; continue; }
    const edge = m < 190;
    const c = edge ? 235 : 118 + up * 62;
    d.data[i] = c * 0.9;
    d.data[i + 1] = c;
    d.data[i + 2] = c * 0.94;
    d.data[i + 3] = edge ? (m < 128 ? (m - 108) * 10 : 235) : 190;
  }
  g.putImageData(d, 0, 0);
  return { el: out, x0: p.x0, z0: p.z0 };
}

export function createMinimap(root) {
  if (!document.getElementById('mm-style')) {
    const st = document.createElement('style');
    st.id = 'mm-style';
    st.textContent = CSS;
    document.head.append(st);
  }
  const box = document.createElement('div');
  box.className = 'h-map';
  const cv = document.createElement('canvas');
  const line = document.createElement('p');
  const lineT = document.createElement('span');
  line.append(document.createElement('i'), lineT);
  box.append(cv, line);
  box.hidden = true;
  box.style.display = 'none';
  root.append(box);
  const g = cv.getContext('2d');
  const plans = {};
  let plan = null;
  let mapId = '';
  let shown = false;
  let size = 0;
  let sizeT = 0;
  let t = 0;
  let who = null;
  let cos = 1;
  let sin = 0;
  let ox = 0;
  let oz = 0;
  let ppm = 1;
  let mid = 0;                         // where the viewer stands, down the plan (px)
  const at = { x: 0, y: 0, out: false };

  function setMap(id, def, world) {
    if (id === mapId) return;
    mapId = id;
    plan = plans[id] || (plans[id] = drawPlan(planOf(def, world)));
  }

  // world to canvas; keep: what is off the plan stays at its edge
  function place(x, z, keep) {
    const dx = x - ox;
    const dz = z - oz;
    let px = (dx * cos - dz * sin) * ppm;
    let py = (dx * sin + dz * cos) * ppm;
    const pad = size * 0.055;
    const k = Math.min(1, (size / 2 - pad) / Math.max(1e-6, Math.abs(px)), (py < 0 ? mid - pad : size - mid - pad) / Math.max(1e-6, Math.abs(py)));
    at.out = k < 1;
    if (at.out && keep) { px *= k; py *= k; }
    at.x = size / 2 + px;
    at.y = mid + py;
    return !at.out || keep;
  }

  function frame() {
    const c = size * 0.09;
    g.beginPath();
    g.moveTo(c, 1); g.lineTo(size - 1, 1); g.lineTo(size - 1, size - c); g.lineTo(size - c, size - 1); g.lineTo(1, size - 1); g.lineTo(1, c);
    g.closePath();
  }

  function dot(x, y, r, yaw, fill, kind) {
    g.save();
    g.translate(x, y);
    g.rotate(yaw);
    g.beginPath();
    if (kind === 'me') { g.moveTo(0, -r * 1.75); g.lineTo(r * 1.15, r * 1.15); g.lineTo(0, r * 0.55); g.lineTo(-r * 1.15, r * 1.15); g.closePath(); } else {
      g.arc(0, 0, r, -Math.PI * 0.3, Math.PI * 1.3);
      g.lineTo(0, -r * 1.7);
      g.closePath();
    }
    g.fillStyle = fill;
    g.strokeStyle = 'rgba(4,8,6,.85)';
    g.lineWidth = Math.max(1, size / 170);
    g.stroke();
    g.fill();
    g.restore();
  }

  function charge(x, y, r, col) {
    g.save();
    g.translate(x, y);
    g.rotate(Math.PI / 4);
    g.fillStyle = col;
    g.strokeStyle = 'rgba(4,8,6,.9)';
    g.lineWidth = Math.max(1, size / 150);
    g.strokeRect(-r, -r, r * 2, r * 2);
    g.fillRect(-r, -r, r * 2, r * 2);
    g.restore();
  }

  function update(dt, o) {
    const on = !!o.on && !!plan;
    if (on !== shown) { shown = on; box.hidden = !on; box.style.display = on ? '' : 'none'; sizeT = 0; }
    if (!on) return;
    t += dt;
    box.classList.toggle('low', !!o.low);
    sizeT -= dt;
    if (sizeT <= 0) {
      sizeT = 0.7;
      const want = Math.max(64, Math.round(cv.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
      if (want !== size) { size = want; cv.width = cv.height = size; }
    }
    const line0 = o.who || '';
    if (line0 !== who) { who = line0; lineT.textContent = line0; line.style.display = line0 ? '' : 'none'; }
    line.classList.toggle('hot', !!(o.bomb && o.bomb.set));

    ox = o.x;
    oz = o.z;
    cos = Math.cos(o.yaw);
    sin = Math.sin(o.yaw);
    ppm = size / 2 / REACH;
    mid = size * 0.6;
    g.clearRect(0, 0, size, size);
    g.save();
    frame();
    g.clip();
    g.fillStyle = 'rgba(5,9,7,.7)';
    g.fillRect(0, 0, size, size);
    g.save();
    g.translate(size / 2, mid);
    g.rotate(o.yaw);
    g.scale(ppm / PPM, ppm / PPM);
    g.drawImage(plan.el, (plan.x0 - ox) * PPM, (plan.z0 - oz) * PPM);
    g.restore();
    // what the viewer looks at
    const cone = g.createRadialGradient(size / 2, mid, 0, size / 2, mid, size * 0.42);
    cone.addColorStop(0, 'rgba(160,255,190,.34)');
    cone.addColorStop(1, 'rgba(160,255,190,0)');
    g.fillStyle = cone;
    g.beginPath();
    g.moveTo(size / 2, mid);
    g.arc(size / 2, mid, size * 0.42, -Math.PI / 2 - 0.75, -Math.PI / 2 + 0.75);
    g.closePath();
    g.fill();
    const r = size * 0.021;
    // the sites
    if (o.sites) {
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 ' + Math.round(size * 0.085) + 'px Bahnschrift, "Arial Narrow", Arial, sans-serif';
      for (let i = 0; i < 2; i++) {
        place(o.sites[i][0], o.sites[i][2], true);
        const hot = o.siteHot === i;
        if (!at.out) {
          g.beginPath();
          g.arc(at.x, at.y, 4 * ppm, 0, 7);
          g.fillStyle = hot ? 'rgba(255,90,70,.24)' : 'rgba(103,224,139,.17)';
          g.strokeStyle = hot ? 'rgba(255,106,92,.95)' : 'rgba(140,240,170,.8)';
          g.lineWidth = Math.max(1, size / 190);
          g.fill();
          g.stroke();
        }
        g.lineWidth = size / 60;
        g.strokeStyle = 'rgba(4,8,6,.8)';
        g.strokeText('AB'[i], at.x, at.y);
        g.fillStyle = hot ? '#ff9a8d' : '#c8ffd8';
        g.fillText('AB'[i], at.x, at.y);
      }
    }
    // everybody else: the fallen under the living, the foes on top
    for (let pass = 0; pass < 3; pass++) {
      for (const d of o.dots) {
        if ((d.kind === 'down' ? 0 : d.kind === 'mate' ? 1 : 2) !== pass) continue;
        if (!place(d.x, d.z, d.kind === 'mate')) continue;
        g.globalAlpha = d.a * (at.out ? 0.7 : 1);
        if (pass === 0) {
          const q = r * 0.85;
          g.strokeStyle = d.mate ? '#8fc4ff' : '#ff8d80';
          g.lineWidth = Math.max(1.2, size / 110);
          g.beginPath();
          g.moveTo(at.x - q, at.y - q); g.lineTo(at.x + q, at.y + q);
          g.moveTo(at.x + q, at.y - q); g.lineTo(at.x - q, at.y + q);
          g.stroke();
        } else {
          const x = at.x;
          const y = at.y;
          dot(x, y, at.out ? r * 0.8 : r * (pass === 2 ? 1.15 : 1.05), o.yaw - d.yaw, pass === 1 ? '#4aa3ff' : '#ff4b3a', '');
          if (d.bomb) {
            g.strokeStyle = '#ffd166';
            g.lineWidth = Math.max(1.4, size / 95);
            g.beginPath();
            g.arc(x, y, r * 2, 0, 7);
            g.stroke();
            charge(x + r * 1.75, y - r * 1.75, r * 0.72, '#ffd166');
          }
        }
        g.globalAlpha = 1;
      }
    }
    if (o.bomb) {
      place(o.bomb.x, o.bomb.z, true);
      const beat = (t * (o.bomb.set ? 1.6 : 0.8)) % 1;
      const col = o.bomb.set ? '#ff4b3a' : '#ffd166';
      g.globalAlpha = 1 - beat;
      g.strokeStyle = col;
      g.lineWidth = Math.max(1.2, size / 120);
      g.beginPath();
      g.arc(at.x, at.y, r * (1.2 + 3 * beat), 0, 7);
      g.stroke();
      g.globalAlpha = 1;
      charge(at.x, at.y, r * 0.95, col);
    }
    dot(size / 2, mid, r * 1.25, 0, '#eafff0', 'me');
    if (o.mine) charge(size / 2 + r * 2, mid - r * 2, r * 0.72, '#ffd166');
    g.restore();
    frame();
    g.strokeStyle = 'rgba(190,240,205,.34)';
    g.lineWidth = Math.max(1, size / 230);
    g.stroke();
    // north, on the rim
    g.save();
    g.translate(size / 2, size / 2);
    const lim = size / 2 - size * 0.045;
    const k = lim / Math.max(Math.abs(sin), Math.abs(cos));
    g.font = '600 ' + Math.round(size * 0.05) + 'px Bahnschrift, Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(234,255,240,.75)';
    g.fillText('N', sin * k, -cos * k);
    g.restore();
  }

  return { setMap, update, el: box };
}
