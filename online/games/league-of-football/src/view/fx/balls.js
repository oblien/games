// The ball: painted panels, seams that glow in the colour of the passer, charge, fuse, flight effects, ribbons, landing ring. Owner: powers.
// Everything here is drawn from ViewFrame.balls alone, so late joiners and replays see the same.
import { createTrails, patchMaterial } from '../../../../../shared/gfx.js';
import { ARENAS } from '../../data/arenas.js';
import { ELEMENTS } from '../../data/heroes.js';
import { BALL, CHAIN } from '../../data/tuning.js';
import { FLIGHTS, teamOf } from '../../protocol.js';
import { fallTime } from '../../sim/ball.js';
import { COLORS, ELEMENT } from '../look.js';
import { M } from './marks.js';

const W = 512, H = 256, TAU = Math.PI * 2;
/** Twelve gold pentagons with a star, twenty ivory hexagons with an inlay. @returns {{color:Uint8Array, mask:Uint8Array}} mask: r seams and star, g gold, b grain */
export function paintBall() {
  const g = (1 + Math.sqrt(5)) / 2, k = 1 / g, faces = [], norm = (x, y, z) => { const n = Math.hypot(x, y, z); return [x / n, y / n, z / n]; };
  for (const a of [-1, 1]) for (const b of [-g, g]) faces.push([...norm(0, a, b), 2.327, 1], [...norm(a, b, 0), 2.327, 1], [...norm(b, 0, a), 2.327, 1]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const c of [-1, 1]) faces.push([...norm(a, b, c), 2.267, 0]); faces.push([...norm(0, a * k, b * g), 2.267, 0], [...norm(a * k, b * g, 0), 2.267, 0], [...norm(a * g, 0, b * k), 2.267, 0]); }
  const color = new Uint8Array(W * H * 4), mask = new Uint8Array(W * H * 4), step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const grain = (x, y, z) => 0.5 + 0.22 * Math.sin(x * 9 + y * 5) * Math.cos(z * 11 - y * 7) + 0.16 * Math.sin(x * 23 - z * 19 + y * 13) + 0.12 * Math.sin(y * 41 + x * 37);
  const IVORY = [250, 243, 224], SHADE = [205, 192, 168], GOLD = [240, 176, 58], DEEP = [168, 96, 20], NAVY = [18, 26, 62], TEAL = [58, 128, 156];
  for (let py = 0, o = 0; py < H; py++) {
    const th = (1 - (py + 0.5) / H) * Math.PI, sy = Math.sin(th), y = Math.cos(th);
    for (let px = 0; px < W; px++, o += 4) {
      const ph = ((px + 0.5) / W) * TAU, x = -Math.cos(ph) * sy, z = Math.sin(ph) * sy;
      let first = -1, second = -1, face = null;
      for (const f of faces) { const s = (x * f[0] + y * f[1] + z * f[2]) / f[3]; if (s > first) { second = first; first = s; face = f; } else if (s > second) second = s; }
      const edge = (first - second) * 2.3, n = grain(x, y, z), gold = face[4] === 1, seam = 1 - step(0.018, 0.034, edge), rim = step(0.2, 0.03, edge);
      // Angle and distance around the centre of the panel, for the star.
      const [fx, fy, fz] = face, d = Math.acos(Math.min(1, x * fx + y * fy + z * fz)), ux = Math.abs(fy) < 0.9 ? 0 : 1, uy = Math.abs(fy) < 0.9 ? 1 : 0, ax = uy * fz, ay = -ux * fz, az = ux * fy - uy * fx, al = Math.hypot(ax, ay, az) || 1, bx = (fy * az - fz * ay) / al, by = (fz * ax - fx * az) / al, bz = (fx * ay - fy * ax) / al;
      const ang = Math.atan2(x * bx + y * by + z * bz, (x * ax + y * ay + z * az) / al), five = Math.abs(((((ang / TAU) * 5 + 5.25) % 1) + 1) % 1 - 0.5) * 2, star = gold ? 1 - step(-0.014, 0.014, d - 0.075 - 0.115 * Math.pow(five, 1.6)) : 0;
      const inlay = gold ? 0 : 1 - step(0.008, 0.02, Math.abs(edge - 0.105)), t = Math.min(1, rim * 0.75 + (n - 0.35) * 0.5);
      for (let i = 0; i < 3; i++) {
        let c = gold ? GOLD[i] + (DEEP[i] - GOLD[i]) * Math.max(0, t) : IVORY[i] + (SHADE[i] - IVORY[i]) * Math.max(0, t);
        c += (TEAL[i] - c) * inlay * 0.8; c += (NAVY[i] - c) * Math.max(seam, star * 0.92);
        color[o + i] = Math.max(0, Math.min(255, c));
      }
      color[o + 3] = 255;
      mask[o] = 255 * Math.min(1, Math.max(seam, star, inlay * 0.6)); mask[o + 1] = gold && star < 0.5 && seam < 0.5 ? 255 : 0; mask[o + 2] = 255 * Math.min(1, Math.max(0, n)); mask[o + 3] = 255;
    }
  }
  return { color, mask };
}

export function createBalls(ctx, k) {
  const { THREE, scene } = ctx, max = 7;
  const picture = (data, srgb) => { const t = new THREE.DataTexture(data, W, H); t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  const painted = paintBall(), map = picture(painted.color, true), mask = picture(painted.mask, false);
  const geometry = new THREE.SphereGeometry(1, 32, 20), heat = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage), extra = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('aHeat', heat); geometry.setAttribute('aExtra', extra);
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.42, metalness: 0 });
  patchMaterial(material, 'ball', {
    uniforms: { uMask: { value: mask } },
    vertexHead: 'attribute vec4 aHeat; attribute vec2 aExtra; varying vec4 vHeat; varying vec2 vExtra;', world: 'vHeat = aHeat; vExtra = aExtra;',
    fragmentHead: 'uniform sampler2D uMask; varying vec4 vHeat; varying vec2 vExtra;',
    light: /* glsl */ `
      vec4 m = texture2D(uMask, vMapUv); float h = vHeat.w, face = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), edge = 1.0 - face;
      outgoingLight += vec3(1.0, 0.72, 0.28) * m.g * pow(face, 6.0) * 0.35;                       // gold shines
      outgoingLight += mix(vec3(0.95, 0.97, 1.0), vHeat.rgb * 1.6, min(h, 1.0)) * smoothstep(0.5, 0.92, edge) * (0.55 + 0.35 * h);   // thin bright rim: never lost on the grass
      outgoingLight += vHeat.rgb * m.r * (0.9 * h + 0.6 * h * h);                                    // seams glow
      outgoingLight += vHeat.rgb * smoothstep(1.0, 2.0, h) * (0.35 + 0.5 * m.b);                     // hot: light from inside
      float hot = smoothstep(2.0, 3.0, h);                                                           // overcharged: white core, coloured skin
      outgoingLight = mix(outgoingLight, mix(vec3(3.0, 2.7, 2.2) * (0.75 + 0.5 * m.b), vHeat.rgb * 2.4, smoothstep(0.35, 0.95, edge)) * (1.0 - 0.45 * m.r), hot * 0.92);
      outgoingLight = mix(outgoingLight, vec3(2.6), vExtra.x);                                       // flash of a new charge`,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, max);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = true; mesh.name = 'balls'; mesh.userData.noMerge = true;
  scene.add(mesh);
  const trails = createTrails(scene, { max: 15, points: 24 });
  trails.mesh.name = 'fx trails';
  const rows = new Map(), matrix = new THREE.Matrix4(), axis = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3(), tint = new THREE.Color(), hotWhite = new THREE.Color('#fff1d0');
  const row = (id) => {
    let r = rows.get(id);
    if (!r) rows.set(id, (r = { at: new THREE.Vector3(), was: new THREE.Vector3(), q: new THREE.Quaternion(), trail: null, flash: 0, seen: -1, charge: 0, beat: 0, heat: 0, jink: [], ember: 0, fire: 0, phase: false, flight: 0, from: new THREE.Vector3(), squash: 0, fresh: true, mark: 0 }));
    return r;
  };
  /** Seconds since the fuse went under: how fast it beeps and beats. */
  const rate = (fuse, most = CHAIN.fuse) => 2 + 8 * (1 - Math.min(1, fuse / most));

  return {
    trails, mesh, row,
    /** A new charge: the ball lights up. */
    flash(id = 0, n = 1) { const r = rows.get(id); if (r) r.flash = Math.max(r.flash, n); },
    squash(id, n) { const r = rows.get(id); if (r) r.squash = n; },
    place(id = 0) { return rows.get(id)?.at ?? null; },
    update(dt, frame, now) {
      const arena = ARENAS[frame.arena], tricked = frame.balls.some((o) => o.fake), slow = Math.max(dt, 1e-4);
      let n = 0;
      for (const [id, r] of rows) if (!frame.balls.some((o) => o.id === id)) { r.trail?.remove(); rows.delete(id); }
      for (const o of frame.balls) {
        if (n >= max) break;
        const r = row(o.id), name = FLIGHTS[o.flight] ?? 'none', el = o.charge ? FLIGHTS[o.el] ?? 'none' : 'none', charge = o.charge, held = o.owner >= 0;
        r.at.set(o.x, o.y, o.z);
        const jump = r.at.distanceTo(r.was), v = Math.hypot(o.vx, o.vy, o.vz), flat = Math.hypot(o.vx, o.vz);
        if (r.fresh || jump > Math.max(2.6, v * dt * 3)) { r.trail?.clear(); r.was.copy(r.at); r.jink.length = 0; r.fresh = false; }
        // Rolling: the ball turns the way it moves, a bent ball also around the upright axis.
        const mx = held ? r.at.x - r.was.x : o.vx * dt, mz = held ? r.at.z - r.was.z : o.vz * dt, way = Math.hypot(mx, mz);
        if (way > 1e-4) r.q.premultiply(turn.setFromAxisAngle(axis.set(mz / way, 0, -mx / way), Math.min(1.1, (way / o.r) * (o.y > o.r + 0.1 ? 0.55 : 1))));
        if (o.spin) r.q.premultiply(turn.setFromAxisAngle(axis.set(0, 1, 0), -o.spin * dt * 0.8));
        // PHASE: gone for a moment, only a tear in the air shows where it left and where it comes back.
        const p = ELEMENTS.void.flight, gone = name === 'void' && o.ft >= p.from && o.ft < p.from + p.time, seen = name === 'void' ? Math.min(1, Math.max(0, gone ? (p.from + 0.05 - o.ft) / 0.05 : o.ft < p.from ? 1 : (o.ft - p.from - p.time) / 0.05 + 0.2)) : 1;
        if (gone !== r.phase) { r.phase = gone; k.shows.start('tear', { x: o.x, y: o.y, z: o.z, yaw: Math.atan2(o.vx, o.vz), small: true }); }
        const last = o.fuse > 0 && charge === 3;
        r.beat += last ? dt * rate(o.fuse) : 0;
        const pulse = last ? Math.pow(Math.max(0, Math.sin(r.beat * Math.PI)), 2) : 0, late = last ? Math.max(0, 1 - o.fuse) : 0;
        r.heat += (charge - r.heat) * Math.min(1, dt * 12); r.flash = Math.max(0, r.flash - dt * 4.5); r.squash *= Math.exp(-14 * dt);
        const scale = o.r * (1 + pulse * (0.07 + late * 0.3) + r.flash * 0.22) * Math.max(0.001, seen);
        tint.copy(k.col(ELEMENT[el]));
        size.setScalar(scale);
        if (Math.abs(r.squash) > 0.01) size.set(scale * (1 + r.squash * 0.4), scale * (1 - r.squash), scale * (1 + r.squash * 0.4));
        mesh.setMatrixAt(n, matrix.compose(r.at, r.q, size));
        heat.setXYZW(n, tint.r, tint.g, tint.b, r.heat + pulse * 0.25); extra.setXY(n, Math.min(1, r.flash * 0.9 + late * pulse * 0.5), 0);
        n++;
        const ground = Math.max(0, o.y - o.r), strong = k.level;
        // Always readable: dark spot below, soft light around.
        k.ground.add(M.shadow, o.x, 0.028, o.z, o.r * (1.5 + ground * 0.12), 0, '#000000', (0.75 / (1 + ground * 0.45)) * seen);
        if (!o.fake || o.r > 0.3) k.air.add(M.glow, o.x, o.y, o.z, o.r * (2.4 + charge * 0.75) * (1 + pulse * 0.35), 0, charge ? tint : '#eaf4ff', (0.16 + charge * 0.2) * seen, 0, 0, 0, 0, 0, -0.1, charge > 1 ? 1.3 : 1);
        // FAKE OUT: friends of the trickster see a ring around the real one.
        if (tricked && !o.fake && frame.balls.some((x) => x.fake && x.last >= 0 && teamOf(x.last) === frame.team)) k.air.add(M.halo, o.x, o.y, o.z, o.r * 3.2, 0, COLORS.team[frame.team], 0.95, 0.62, 0.05, 1);
        if (charge && !o.fake) charged(k, r, o, charge, tint, pulse, late, now, dt);
        if (name !== 'none' && !held) flight(k, r, o, name, now, dt, seen, slow);
        else if (r.flight) { r.flight = 0; r.jink.length = 0; }
        // Ribbon: colour and width by speed and charge.
        const fast = v > 7 && !held, wanted = (fast || (charge && v > 4)) && seen > 0.5;
        r.trail ??= trails.add(r.at, { color: '#ffffff', width: 0.2, life: 0.28, glow: 1 });
        if (r.trail) {
          const power = Math.min(1, v / 32), look = name !== 'none' ? ELEMENT[name] : charge ? ELEMENT[el] : '#ffffff';
          r.trail.active = wanted; r.trail.target = r.at;
          r.trail.color.copy(k.col(look)); if (charge === 3) r.trail.color.lerp(hotWhite, 0.35);
          r.trail.width = o.r * (0.7 + power * 0.7 + charge * 0.42); r.trail.life = 0.12 + power * 0.2 + charge * 0.06; r.trail.glow = 0.55 + power * 0.35 + charge * 0.55;
        }
        // Where a high ball comes down.
        if (!held && !o.fake && o.y > 1.5 && !o.flight) {
          const t = fallTime({ y: o.y, vy: o.vy }, o.r, frame.gravity);
          if (t > 0.28) {
            const x = Math.max(-arena.halfW + 0.4, Math.min(arena.halfW - 0.4, o.x + o.vx * t * 0.95)), z = Math.max(-arena.halfL - 1, Math.min(arena.halfL + 1, o.z + o.vz * t * 0.95)), show = Math.min(1, (t - 0.28) * 3) * strong;
            const R = 0.5 + Math.min(2.2, t) * 0.75, c = charge ? tint : '#ffffff';
            k.ground.add(M.shadow, x, 0.026, z, 0.62, 0, '#000000', 0.55 * show);
            k.ground.add(M.line, x, 0.034, z, R, 0, c, 0.85 * show, 10, 0.075 / R + 0.05, now * 1.4);
            k.ground.add(M.line, x, 0.034, z, 0.46, 0, c, 0.95 * show, 0, 0.16);
          }
        }
        r.was.copy(r.at);
      }
      mesh.count = n; mesh.visible = n > 0;
      mesh.instanceMatrix.needsUpdate = heat.needsUpdate = extra.needsUpdate = true;
      trails.update(dt, ctx.world.camera);
    },
    /** Something of everything once below the grass, so no shader compiles in the middle of a match. */
    prime() { mesh.setMatrixAt(0, matrix.makeScale(0.01, 0.01, 0.01).setPosition(0, -40, 0)); mesh.count = 1; mesh.visible = true; mesh.instanceMatrix.needsUpdate = true; trails.mesh.visible = true; },
    dispose() { trails.dispose(); mesh.removeFromParent(); geometry.dispose(); material.dispose(); map.dispose(); mask.dispose(); mesh.dispose(); },
  };

  /** Warm, hot, overcharged. */
  function charged(k, r, o, charge, tint, pulse, late, now, dt) {
    if (charge >= 2) {
      k.air.add(M.halo, o.x, o.y, o.z, o.r * (2.9 + pulse * 0.9), 0, tint, 0.5 + charge * 0.12, 0.6, 0.06, 1.4, 0, 0, 0.05);
      k.ground.add(M.pool, o.x, 0.03, o.z, 1.5 + charge * 0.35, 0, tint, 0.34 / (1 + Math.max(0, o.y - 0.3)));
    }
    r.ember += dt * (charge === 3 ? 26 : charge === 2 ? 9 : 0) * k.level;
    if (charge === 3) {
      const fuse = o.fuse || CHAIN.fuse, share = Math.min(1, fuse / CHAIN.fuse), R = 0.62 + share * 2.35, near = 1 / (1 + Math.max(0, o.y - 0.4) * 0.35);
      r.fire += (1 - r.fire) * Math.min(1, dt * 7);
      // The ring of fire is the fuse: it closes around the ball. The dashed circle is where the blast ends.
      k.ground.add(M.fire, o.x, 0.04, o.z, (R + 1.05) * r.fire, 0, '#ffffff', 0.95 * Math.max(0.45, near), R * r.fire, 0.35 + (1 - share) * 0.65, 0, 0, o.id * 3.1);
      const warn = Math.min(1, (1 - share) * 1.35) ** 2;
      k.ground.add(M.line, o.x, 0.036, o.z, CHAIN.blastRadius / 0.9, 0, late > 0 && pulse > 0.5 ? '#ffffff' : '#ff5a2a', (0.16 + warn * 0.75) * r.fire, 36, 0.012 + warn * 0.012, now * (0.25 + warn));
      if (late > 0) k.ground.add(M.pool, o.x, 0.032, o.z, CHAIN.blastRadius * 1.1, 0, '#ff3a18', 0.5 * late * pulse);
      k.air.add(M.flare, o.x, o.y, o.z, o.r * (4.2 + pulse * 3.4 + late * 3), 0, hotWhite, 0.55 + pulse * 0.4, 0, 0, 0, now * 1.7, 0, 0.3);
      while (r.ember >= 1) { r.ember--; const a = Math.random() * TAU; k.emit('fxEmber', o.x + Math.sin(a) * R, 0.1, o.z + Math.cos(a) * R, null, { count: 1 }); if (Math.random() < 0.5) k.emit('fxSpark', o.x, o.y, o.z, tint, { count: 1 }); }
      k.lamp(0, o.x, o.y + 0.7, o.z, '#ffb25a', 26 + pulse * 34 + late * 40, 11);
    } else {
      r.fire = 0;
      while (r.ember >= 1) { r.ember--; k.emit('fxMote', o.x, o.y, o.z, tint, { count: 1 }); }
      k.lamp(0, o.x, o.y + 0.7, o.z, tint, charge * 9, 8);
    }
  }
  /** FLIGHT effects: each has its own shape, so nobody has to read. */
  function flight(k, r, o, name, now, dt, seen, slow) {
    const v = Math.hypot(o.vx, o.vy, o.vz) || 1, dx = o.vx / v, dy = o.vy / v, dz = o.vz / v, tint = k.col(ELEMENT[name]);
    if (r.flight !== o.flight) { r.flight = o.flight; r.from.copy(r.at); r.mark = 0; r.jink.length = 0; }
    r.mark += v * dt;
    if (name === 'frost') {
      // BLACK ICE: a comet of snow, needles of ice shoot out of the frozen strip behind it.
      while (r.mark > 0.42) { r.mark -= 0.42; k.emit('fxFrost', o.x - dx * r.mark, o.y, o.z - dz * r.mark, null, { count: 3 }); k.shows.start('needle', { x: o.x - dx * r.mark, z: o.z - dz * r.mark, yaw: Math.atan2(dx, dz) }); }
      k.air.add(M.halo, o.x, o.y, o.z, o.r * 3.4, 0, '#dff8ff', 0.8, 0.5, 0.09, 2.2);
      for (let i = 0; i < 3; i++) { const a = now * 9 + i * 2.1, s = o.r * 1.9; k.crystals.put(o.x - dx * 0.25 + Math.sin(a) * dz * s, o.y + Math.cos(a) * s, o.z - dz * 0.25 - Math.sin(a) * dx * s, Math.atan2(-dx, -dz), Math.PI / 2, a, 0.3, 0.55, 0.3, k.col('#c9f4ff')); }
    } else if (name === 'void') {
      k.air.add(M.halo, o.x, o.y, o.z, o.r * (seen < 0.3 ? 4.4 : 3.6), 0, tint, seen < 0.3 ? 0.32 : 0.9, 0.55, seen < 0.3 ? 0.035 : 0.1, 3);
      if (seen > 0.3) k.shells.ball(3, o.x - dx * 0.2, o.y - dy * 0.2, o.z - dz * 0.2, o.r * 1.75, tint, 0.85);
      while (r.mark > 0.5) { r.mark -= 0.5; k.emit('fxVoid', o.x, o.y, o.z, null, { count: seen < 0.3 ? 1 : 3 }); }
    } else if (name === 'volt') {
      // ZIGZAG: the corners of its way stay in the air as lightning.
      const f = ELEMENTS.volt.flight, leg = Math.floor(o.ft / f.every + 0.5);
      if (!r.jink.length || r.jink.at(-1).leg !== leg) { r.jink.push({ leg, x: o.x, y: o.y, z: o.z }); if (r.jink.length > 6) r.jink.shift(); k.emit('fxVolt', o.x, o.y, o.z, null, { count: 6 }); }
      for (let i = 0; i < r.jink.length; i++) { const a = r.jink[i], b = r.jink[i + 1] ?? o; k.bolts.add(a.x, a.y, a.z, b.x, b.y, b.z, { color: tint, width: 0.07 + 0.028 * i, wild: 0.05, life: 0 }); }
      k.air.add(M.flare, o.x, o.y, o.z, o.r * 5, 0, '#fff3b0', 0.9, 0, 0, 0, now * 13);
      k.ground.add(M.zap, o.x, 0.04, o.z, 1.5, 0, tint, 0.7 / (1 + o.y * 0.5));
    } else if (name === 'rune') {
      // LASER: one straight golden line from the boot to the ball with rings around it.
      if (o.ft < ELEMENTS.rune.flight.time + 0.25) {
        const fade = Math.min(1, (ELEMENTS.rune.flight.time + 0.25 - o.ft) * 4);
        k.bolts.add(r.from.x, r.from.y, r.from.z, o.x, o.y, o.z, { color: tint, width: 0.15 * fade + 0.02, wild: 0, life: 0 });
        while (r.mark > 2.1) { r.mark -= 2.1; k.shows.start('hoop', { x: o.x - dx * r.mark, y: o.y - dy * r.mark, z: o.z - dz * r.mark, color: '#ffe9b0' }); }
      }
      k.air.add(M.flare, o.x, o.y, o.z, o.r * 5.5, 0, '#fff0c8', 0.9, 0, 0, 0, 0.78);
    } else if (name === 'quake') {
      k.air.add(M.halo, o.x, o.y, o.z, o.r * 3.6, 0, tint, 0.9, 0.46, 0.13, 1);
      while (r.mark > 0.7) { r.mark -= 0.7; k.emit('fxClod', o.x, 0.1, o.z, null, { count: 3 }); k.emit('dust', o.x, 0.1, o.z, '#caa27a', { count: 2 }); }
      for (let i = 0; i < 4; i++) { const a = now * 11 + i * 1.57; k.stones.put(o.x - dx * 0.35 + Math.sin(a) * dz * 0.36, o.y + Math.cos(a) * 0.36, o.z - dz * 0.35 - Math.sin(a) * dx * 0.36, a, a * 1.3, i, 0.15, 0.12, 0.15, k.col('#8a5a34')); }
    } else if (name === 'boom') {
      while (r.mark > 0.45) { r.mark -= 0.45; k.emit('confetti', o.x, o.y, o.z, null, { count: 2, power: 0.25, floor: 0.03 }); }
      k.air.add(M.flare, o.x, o.y, o.z, o.r * 5, 0, tint, 0.8, 0, 0, 0, now * 5);
    } else if (name === 'gale') {
      // BIG BEND: a corkscrew of wind.
      for (let i = 0; i < 2; i++) { const t = o.ft * 26 + i * Math.PI, prev = t - 26 * Math.max(slow, 1 / 60), s = 0.42, at = (q, back) => [o.x - o.vx * back + Math.sin(q) * dz * s, o.y - o.vy * back + Math.cos(q) * s, o.z - o.vz * back - Math.sin(q) * dx * s], a = at(t, 0), b = at(prev, Math.max(slow, 1 / 60)); k.bolts.add(...b, ...a, { color: tint, width: 0.09, wild: 0, life: 0.3 }); }
      while (r.mark > 0.8) { r.mark -= 0.8; k.emit('leaves', o.x, o.y, o.z, '#8ef7c0', { count: 1, power: 0.6, floor: 0.02 }); }
    }
  }
}
export { BALL };
