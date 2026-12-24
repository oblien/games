// OWNER: feel. Reusable impact effects for any scene (war arena, training yard).
// The "spirit-shot" burst is our own design: a hot core flash, a camera-facing energy ring + a flat ground ring,
// streaked radial sparks, a short coloured point light and an aura over the victim.
// Cost: ALL quads (flashes, rings, sparks, auras, arrow-head glows) are ONE instanced draw call (custom billboard
// shader, additive), plus one PointLight that is always in the scene (hidden at rest; both shader variants are warmed in the first frames, so toggling never recompiles).
// No allocations per burst: struct-of-arrays pool, swap-remove compaction.
//
// createFx(scene, THREE) -> { burst(pos, { kind, power, color, aura }), spot(x, y, z, size, color, alpha),
//                             update(dt), clear(), stats() }
//   pos: [x, y, z] or {x, y, z} in three.js coords (y up).
//   kind: 'hit' | 'body' (same) | 'head' | 'kill' | 'wall' | 'wood' | 'ground' | 'target' | 'bull' | 'bullseye' (big yard bull)
//         | 'puff' (bow release air puff) | 'soul' (rising spirit wisps over a kill)
//   flash: true adds a white body flash (aura) on top of the coloured one (your hits on an enemy).
//   power 0..1 (charge; scales size/sparks/light), color overrides the main tint, aura: [x, y, z] victim centre.
import { comfort } from '../fx/comfort.js';
const N = 320;                                        // pooled quads (particles + per-frame spots)
const SH = { glow: 0, spark: 1, ring: 2, flat: 3, aura: 4, wisp: 5, vortex: 6 };
// kind presets: c = main colour, k = core/hot colour, n = sparks, r = rings, L = light intensity, s = size scale
const KIND = {
  dragon: { c: 0x2871ff, k: 0xb6ffff, n: 22, r: 1, flat: 0, L: 0, s: 1.38, sp: 10 },
  hit:    { c: 0x6fc3ff, k: 0xe8f6ff, n: 14, r: 1, flat: 1, L: 40, s: 1, aura: 0x7fcfff, sp: 6 },
  head:   { c: 0xffc23a, k: 0xfff6d0, n: 22, r: 2, flat: 1, L: 60, s: 1.15, aura: 0xffd060, sp: 7.5 },
  kill:   { c: 0xff2848, k: 0xffe0e4, n: 34, r: 2, flat: 2, L: 90, s: 1.45, aura: 0xff3050, sp: 8.5 },
  wall:   { c: 0xffb070, k: 0xfff0d8, n: 7, r: 0, flat: 0, L: 0, s: 0.35, sp: 5 },
  wood:   { c: 0xd8b080, k: 0xfff0d8, n: 3, r: 0, flat: 0, L: 0, s: 0.25, sp: 3 },
  ground: { c: 0xa89070, k: 0xd8c8a8, n: 0, r: 0, flat: 1, L: 0, s: 0.3, sp: 0, dim: 0.35 },
  target: { c: 0xfff0c0, k: 0xffffff, n: 6, r: 1, flat: 0, L: 0, s: 0.45, sp: 4 },
  bull:   { c: 0xffc23a, k: 0xfff6d0, n: 16, r: 2, flat: 0, L: 45, s: 0.9, sp: 6 },
  bullseye: { c: 0xffc23a, k: 0xfffbe8, n: 40, r: 3, flat: 0, L: 80, s: 1.35, sp: 8 },
  puff:   { c: 0xe8e4d8, k: 0xffffff, n: 0, r: 1, flat: 0, L: 0, s: 0.08, sp: 0, dim: 0.3 },
  soul:   { c: 0xbfe8ff, k: 0xffffff, n: 0, r: 0, flat: 1, L: 0, s: 1, sp: 0, wisps: 12 },
};
KIND.body = KIND.hit;

const VERT = /* glsl */`
attribute vec3 iPos; attribute vec3 iDir; attribute vec2 iSize; attribute vec4 iCol; attribute float iShape;
varying vec2 vUv; varying vec4 vCol; varying float vShape; varying float vThick;
void main() {
  vUv = position.xy; vCol = iCol; vShape = iShape; vThick = iSize.y;
  if (iShape > 2.5 && iShape < 3.5) {               // flat ring lying on the ground plane (XZ)
    vec3 w = iPos + vec3(position.x * iSize.x, 0.0, position.y * iSize.x);
    gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); return;
  }
  vec4 mv = viewMatrix * vec4(iPos, 1.0);
  if (iShape > 0.5 && iShape < 1.5) {               // spark: streak along its screen-space velocity
    vec3 d = (viewMatrix * vec4(iDir, 0.0)).xyz; vec2 d2 = d.xy; float L = length(d2);
    d2 = L > 1e-4 ? d2 / L : vec2(1.0, 0.0); vec2 n = vec2(-d2.y, d2.x);
    mv.xy += d2 * position.x * iSize.y + n * position.y * iSize.x;
  } else if (iShape > 3.5 && iShape < 4.5) {        // aura: tall ellipse over a body
    mv.xy += vec2(position.x * iSize.x, position.y * iSize.y);
  } else {
    mv.xy += position.xy * iSize.x;
  }
  // pull glows toward the camera so a flash at a body surface isn't swallowed by the body mesh
  if (iShape < 0.5 || iShape > 1.5) mv.xyz += normalize(-mv.xyz) * min(0.6, length(mv.xyz) * 0.2);
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */`
varying vec2 vUv; varying vec4 vCol; varying float vShape; varying float vThick;
void main() {
  float r = length(vUv), a; vec3 c = vCol.rgb;
  if (vShape > 5.5) {
    // Two curved blades sweep into one white core. Twist the axes by radius.
    if (r >= 1.0) discard;
    float turn = vThick + 2.45*r - .8*r*r;
    vec2 axis = vec2(cos(turn),sin(turn));
    vec2 q = vec2(dot(vUv,axis), dot(vUv,vec2(-axis.y,axis.x)));
    float taper = 1.0-r;
    float d = q.y < 0. ? -q.x : q.x;
    float width = .012 + .48*r*taper;
    float edge = abs(d)/width;
    float blade = exp(-edge*edge*2.1) * smoothstep(0.,.4,taper);
    float slash = exp(-abs(d+.036*taper)*100.) * smoothstep(0.,.2,taper);
    // Swept barbs break away from the leading edge.
    float fork = d - width*(.35 + 3.8*r);
    float barb = max(0., 1.-abs(fork)*24.) * (1.-smoothstep(.36,.76,r));
    float echo = exp(-abs(d+width*1.75)*95.) * taper;
    float fin = max(0.,1.-abs(d-width*(.7+7.*r))*30.) * (1.-smoothstep(.28,.57,r));
    float haze = exp(-r*r*8.) + .48*exp(-edge)*taper;
    float flare = exp(-abs(vUv.y)*110.)*taper + exp(-abs(vUv.x)*55.)*taper*taper;
    float core = exp(-r*r*310.) + .45*exp(-r*13.);
    vec3 light = vec3(.025,.09,1.)*haze + vec3(.01,.46,1.)*(blade+echo+fin) + vec3(.3,.85,1.)*barb
               + vec3(.72,1.,1.)*(slash + flare + core*2.);
    gl_FragColor = vec4(light, vCol.a);
    return;
  }
  if (vShape < 0.5 || vShape > 4.5) {                // glow (and drifting wisps): soft falloff + white-hot centre
    a = exp(-r * r * 5.0);
    // 4-point star flare through the centre: reads as a sharp energy flash, not a soft ball
    float st = exp(-abs(vUv.y) * 26.0) * (1.0 - abs(vUv.x)) + exp(-abs(vUv.x) * 26.0) * (1.0 - abs(vUv.y));
    a += 0.7 * st * vThick; c = mix(c, vec3(1.0), smoothstep(0.45, 0.0, r) * 0.85);
  } else if (vShape < 1.5) {                         // spark streak
    a = (1.0 - abs(vUv.y)) * (1.0 - abs(vUv.y)) * smoothstep(1.0, 0.2, abs(vUv.x)); c = mix(c, vec3(1.0), 0.45 * a);
  } else if (vShape < 3.5) {                         // ring (billboard or flat): bright thin band + faint inner fill
    float w = max(0.02, vThick); a = exp(-pow((r - (1.0 - w)) / w, 2.0)) + 0.05 * smoothstep(1.0, 0.0, r);
    a *= step(r, 1.0);
  } else {                                           // aura
    a = exp(-r * r * 2.6) * 0.75;
  }
  if (a < 0.003) discard;
  gl_FragColor = vec4(c, a * vCol.a);
}`;

export function createFx(scene, THREE) {
  const base = new THREE.PlaneGeometry(2, 2);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index; geo.setAttribute('position', base.getAttribute('position'));
  const fa = (k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); return a; };
  const aPos = fa(3), aDir = fa(3), aSize = fa(2), aCol = fa(4), aShape = fa(1);
  geo.setAttribute('iPos', aPos); geo.setAttribute('iDir', aDir); geo.setAttribute('iSize', aSize);
  geo.setAttribute('iCol', aCol); geo.setAttribute('iShape', aShape);
  geo.instanceCount = 0;
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false,
    depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.name = 'fx';
  scene.add(mesh);
  const light = new THREE.PointLight(0xffffff, 0, 9, 2); light.castShadow = false; scene.add(light);
  let lightT = 0, lightLife = 1, lightPeak = 0; let warm = 0;

  // particle pool (struct of arrays)
  const px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N);
  const vx = new Float32Array(N), vy = new Float32Array(N), vz = new Float32Array(N);
  const age = new Float32Array(N), life = new Float32Array(N), sh = new Uint8Array(N);
  const s0 = new Float32Array(N), s1 = new Float32Array(N), s2 = new Float32Array(N), cr = new Float32Array(N), cg = new Float32Array(N), cb = new Float32Array(N);
  const a0 = new Float32Array(N), drag = new Float32Array(N), grav = new Float32Array(N);
  let n = 0;                                           // live particles in [0, n)
  // per-frame spots (arrow-head glows), written after the particles
  const SPOT_MAX = 112, turns = new Float32Array(SPOT_MAX), sx = new Float32Array(SPOT_MAX), sy = new Float32Array(SPOT_MAX), sz = new Float32Array(SPOT_MAX),
    ss = new Float32Array(SPOT_MAX), sr = new Float32Array(SPOT_MAX), sg = new Float32Array(SPOT_MAX), sb = new Float32Array(SPOT_MAX), sa = new Float32Array(SPOT_MAX);
  let ns = 0;
  const C = new THREE.Color(), K = new THREE.Color(), T = new THREE.Color(), WHITE = new THREE.Color(1, 1, 1);
  let bursts = 0;

  function add(shape, x, y, z, ux, uy, uz, size0, size1, len, col, alpha, lf, delay = 0, dr = 0, g = 0) {
    let i = n;
    if (n >= N - SPOT_MAX) { // pool full: overwrite the oldest-looking slot (highest age ratio), never allocate
      let best = 0, bv = -1; for (let j = 0; j < n; j++) { const v = age[j] / life[j]; if (v > bv) { bv = v; best = j; } } i = best;
    } else n++;
    sh[i] = shape; px[i] = x; py[i] = y; pz[i] = z; vx[i] = ux; vy[i] = uy; vz[i] = uz;
    s0[i] = size0; s1[i] = size1; s2[i] = len; cr[i] = col.r; cg[i] = col.g; cb[i] = col.b; a0[i] = alpha;
    life[i] = lf; age[i] = -delay; drag[i] = dr; grav[i] = g;
  }

  // Use the existing billboard pool for both camera bows and character bows.
  // The motes contract onto the broadhead, then fan out along the shot.
  const head = new THREE.Vector3(), axis = new THREE.Vector3(), side = new THREE.Vector3();
  const up = new THREE.Vector3(), radial = new THREE.Vector3();
  function shotFrame(arrow) {
    arrow.getWorldPosition(head);
    arrow.getWorldDirection(axis);
    side.set(axis.z, 0, -axis.x).normalize();
    up.crossVectors(axis, side);
  }
  function charge(arrow, f, time, tint = 0xffbd45, close = false) {
    if (!arrow?.visible || f < 0.57 || comfort.reduced) return;
    shotFrame(arrow);
    const w = Math.min(1, (f - 0.57) / 0.43), size = close ? 0.25 : 1;
    // A concentrated hot core with a shrinking halo, no orbiting dots.
    const pulse = Math.sin(time * 7.5)**4;
    spot(head.x, head.y, head.z, size*(.47-.14*pulse), tint, w*(.67+.28*pulse));
    spot(head.x, head.y, head.z, size*(.105+.065*pulse), 0xfff9e7, w);
  }
  // One pooled quad at the actual arrowhead, leaving the bow limbs clear.
  function dragon(bow, arrow, f, time, close = false) {
    const drawn = arrow?.visible, anchor = drawn ? arrow : bow;
    if (!anchor) return;
    anchor.getWorldPosition(head);
    const size = (close ? .25 : 1) * (drawn ? .25 + .49 * f : .16);
    const turn = comfort.reduced ? .3 : -.63 + .18 * Math.sin(time * 3) - (1 - f) * 2.8;
    spot(head.x, head.y, head.z, size, 0xffffff, drawn ? .95 : .55, turn);
  }
  function loose(arrow, power, tint = 0xffbd45, close = false) {
    if (!arrow || comfort.reduced) return;
    shotFrame(arrow);
    const { x, y, z } = head, s = (close ? 0.23 : 1) * (0.35 + 0.65 * power);
    C.set(tint);
    add(SH.glow, x, y, z, 0, 0, 0, 0.25 * s, 0.04 * s, 1, C, 0.85, 0.12);
    if (power < 0.65) return;
    add(SH.ring, x, y, z, 0, 0, 0, 0.07 * s, 0.46 * s, 0.056, C, 0.74, 0.21);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4, r = s * (0.9 + (i % 4) * 0.43);
      radial.copy(axis).multiplyScalar(s * (2.4 + (i % 3) * 1.4))
        .addScaledVector(side, r * Math.cos(a)).addScaledVector(up, r * Math.sin(a));
      add(SH.spark, x, y, z, radial.x, radial.y, radial.z,
        0.019 * s, 0, 0.05, C, 1, 0.15 + (i % 4) * 0.039, 0, 5, 1.8 * s);
    }
  }

  function burst(pos, o = {}) {
    const P = Math.max(0.15, Math.min(1, o.power ?? 1)), kd = KIND[o.kind] || KIND.hit;
    const x = pos.x ?? pos[0], y = pos.y ?? pos[1], z = pos.z ?? pos[2];
    C.set(o.color ?? kd.c); K.set(kd.k); const s = kd.s * (0.6 + 0.4 * P), dim = kd.dim || 1;
    bursts++;
    // 1 core flash (white-hot) + wider coloured bloom
    add(SH.glow, x, y, z, 0, 0, 0, 0.9 * s, 0.4 * s, kd.r ? 1 : 0, K, 1.0 * dim, 0.14);
    add(SH.glow, x, y, z, 0, 0, 0, 0.5 * s, 1.3 * s, 0, C, 0.6 * dim, 0.26);
    // 2 energy rings: billboard shockwaves (second one delayed) and a flat ring on the ground plane
    for (let r = 0; r < kd.r; r++) add(SH.ring, x, y, z, 0, 0, 0, 0.15 * s, (1.4 + r * 0.7) * s, 0.14 - r * 0.04, r ? K : C, r ? 0.55 : 0.9, 0.3 + r * 0.06, r * 0.05);
    for (let r = 0; r < kd.flat; r++) add(SH.flat, x, Math.max(0.04, Math.min(y, 0.05 + r * 0.02)) + (kd === KIND.ground ? 0 : 0.02), z, 0, 0, 0, 0.2 * s, (1.8 + r * 0.9) * s, 0.1, C, 0.55 * dim, 0.42 + r * 0.1, r * 0.07);
    // 3 radial sparks: random directions on a sphere, slightly upward biased, drag + gravity, streak by speed
    const ns2 = Math.round(kd.n * (0.5 + 0.5 * P));
    for (let k = 0; k < ns2; k++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, q = Math.sqrt(1 - u * u), sp = kd.sp * (0.45 + Math.random() * 0.9) * (0.7 + 0.3 * P);
      T.copy(C).lerp(K, Math.random() * 0.6);
      add(SH.spark, x, y, z, q * Math.cos(th) * sp, Math.abs(u) * sp * 0.8 + 1, q * Math.sin(th) * sp, 0.035 + 0.025 * s, 0, 0.05, T, 1, 0.28 + Math.random() * 0.3, 0, 3.2, 6);
    }
    // 4 aura over the victim (body-sized, so the target itself reads as "struck")
    if (o.aura && kd.aura) {
      const ax = o.aura.x ?? o.aura[0], ay = o.aura.y ?? o.aura[1], az = o.aura.z ?? o.aura[2];
      T.set(o.color ?? kd.aura); add(SH.aura, ax, ay, az, 0, 0, 0, 0.55 * s, 0.7 * s, 1.1 * s, T, 0.7, 0.22);
    }
    // 4b white body flash (your hit): reads as "struck" for 2-3 frames
    if (o.flash && o.aura) {
      const ax = o.aura.x ?? o.aura[0], ay = o.aura.y ?? o.aura[1], az = o.aura.z ?? o.aura[2];
      add(SH.aura, ax, ay, az, 0, 0, 0, 0.5 * s, 0.62 * s, 1.0 * s, WHITE, 0.9, 0.1);
    }
    // 4c spirit wisps: soft glows drifting up and swirling out (kills)
    if (kd.wisps) for (let k = 0; k < kd.wisps; k++) {
      const th = k / kd.wisps * Math.PI * 2 + Math.random() * 0.5, r0 = 0.15 + Math.random() * 0.2;
      T.copy(C).lerp(K, Math.random() * 0.5);
      add(SH.wisp, x + Math.cos(th) * r0, y + Math.random() * 0.6, z + Math.sin(th) * r0, Math.cos(th) * 0.5, 1.2 + Math.random() * 1.2, Math.sin(th) * 0.5,
        0.24 + Math.random() * 0.12, 0.06, 0, T, 0.95, 1.1 + Math.random() * 0.7, k * 0.03, 0.6, -0.6);
    }
    // 5 light flash (one shared light: the strongest recent burst wins)
    if (kd.L > 0) {
      const peak = kd.L * (0.5 + 0.5 * P);
      if (lightT >= lightLife * 0.5 || peak >= lightPeak * (1 - lightT / lightLife)) {
        light.position.set(x, y + 0.3, z); light.color.copy(C).lerp(K, 0.3); lightPeak = peak; lightT = 0; lightLife = 0.16 + 0.06 * s;
      }
    }
  }
  /** One-frame glow (e.g. a charged arrow head). Call before update() each frame. */
  function spot(x, y, z, size, color, alpha = 1, turn = NaN) {
    if (ns >= SPOT_MAX) return; T.set(color);
    turns[ns] = turn; sx[ns] = x; sy[ns] = y; sz[ns] = z; ss[ns] = size; sr[ns] = T.r; sg[ns] = T.g; sb[ns] = T.b; sa[ns] = alpha; ns++;
  }
  const P3 = aPos.array, D3 = aDir.array, S2 = aSize.array, C4 = aCol.array, SHP = aShape.array;
  function update(dt) {
    dt = Math.min(0.05, Math.max(0, dt));
    let w = 0;
    for (let i = 0; i < n;) {
      age[i] += dt;
      if (age[i] >= life[i]) { // swap-remove
        const j = --n;
        if (i !== j) { px[i] = px[j]; py[i] = py[j]; pz[i] = pz[j]; vx[i] = vx[j]; vy[i] = vy[j]; vz[i] = vz[j]; age[i] = age[j]; life[i] = life[j];
          sh[i] = sh[j]; s0[i] = s0[j]; s1[i] = s1[j]; s2[i] = s2[j]; cr[i] = cr[j]; cg[i] = cg[j]; cb[i] = cb[j]; a0[i] = a0[j]; drag[i] = drag[j]; grav[i] = grav[j]; }
        continue;
      }
      if (age[i] < 0) { i++; continue; } // delayed (not drawn yet)
      const t = age[i] / life[i], e = 1 - Math.pow(1 - t, 3); // ease-out cubic
      let size = s0[i] + (s1[i] - s0[i]) * e, len = s2[i], al;
      const k = sh[i];
      if (k === SH.spark) {
        const dk = Math.exp(-drag[i] * dt); vx[i] *= dk; vy[i] *= dk; vz[i] *= dk; vy[i] -= grav[i] * dt;
        px[i] += vx[i] * dt; py[i] += vy[i] * dt; pz[i] += vz[i] * dt; if (py[i] < 0.02) { py[i] = 0.02; vy[i] = Math.abs(vy[i]) * 0.3; }
        size = s0[i] * (1 - t * 0.5); len = Math.max(size * 1.5, Math.hypot(vx[i], vy[i], vz[i]) * 0.06); al = 1 - t;
      } else if (k === SH.wisp) {
        const dk = Math.exp(-drag[i] * dt); vx[i] *= dk; vz[i] *= dk; vy[i] -= grav[i] * dt;
        px[i] += vx[i] * dt; py[i] += vy[i] * dt; pz[i] += vz[i] * dt;
        al = t < 0.15 ? t / 0.15 : Math.pow(1 - (t - 0.15) / 0.85, 1.4); len = 0;
      } else if (k === SH.glow) { al = t < 0.12 ? 1 : Math.pow(1 - (t - 0.12) / 0.88, 2); len = s2[i]; }
      else if (k === SH.aura) { size = s0[i] * (1 + 0.25 * e); len = s2[i] * (1 + 0.15 * e); al = t < 0.15 ? t / 0.15 : Math.pow(1 - (t - 0.15) / 0.85, 1.5); }
      else al = Math.pow(1 - t, 1.6);              // rings
      const o3 = w * 3, o2 = w * 2, o4 = w * 4;
      P3[o3] = px[i]; P3[o3 + 1] = py[i]; P3[o3 + 2] = pz[i];
      D3[o3] = vx[i]; D3[o3 + 1] = vy[i]; D3[o3 + 2] = vz[i];
      S2[o2] = size; S2[o2 + 1] = (k === SH.ring || k === SH.flat) ? s2[i] * (1 - 0.5 * t) : len;
      C4[o4] = cr[i]; C4[o4 + 1] = cg[i]; C4[o4 + 2] = cb[i]; C4[o4 + 3] = a0[i] * al;
      SHP[w] = k; w++; i++;
    }
    for (let j = 0; j < ns && w < N; j++, w++) {
      const o3 = w * 3, o2 = w * 2, o4 = w * 4;
      P3[o3] = sx[j]; P3[o3 + 1] = sy[j]; P3[o3 + 2] = sz[j]; D3[o3] = D3[o3 + 1] = D3[o3 + 2] = 0;
      const vortex = Number.isFinite(turns[j]);
      S2[o2] = ss[j]; S2[o2 + 1] = vortex ? turns[j] : 0; C4[o4] = sr[j]; C4[o4 + 1] = sg[j]; C4[o4 + 2] = sb[j]; C4[o4 + 3] = sa[j]; SHP[w] = vortex ? SH.vortex : SH.glow;
    }
    ns = 0;
    geo.instanceCount = w; mesh.visible = w > 0;
    if (w) { aPos.needsUpdate = aDir.needsUpdate = aSize.needsUpdate = aCol.needsUpdate = aShape.needsUpdate = true; }
    // light is only "on" in the scene while flashing (saves the per-pixel cost at rest); the first 3 frames keep it
    // on so both shader variants (with/without this light) get compiled up front, no hitch on the first hit
    if (warm < 3) warm++;
    light.visible = warm < 3 || lightPeak > 0;
    if (lightPeak > 0) {
      lightT += dt; const t = Math.min(1, lightT / lightLife);
      light.intensity = lightPeak * Math.pow(1 - t, 2); if (t >= 1) { lightPeak = 0; light.intensity = 0; }
    }
  }
  function clear() { n = 0; ns = 0; geo.instanceCount = 0; mesh.visible = false; lightPeak = 0; light.intensity = 0; }
  function stats() { return { live: n, bursts, drawn: geo.instanceCount, light: light.intensity }; }
  return { burst, spot, charge, dragon, loose, update, clear, stats, mesh, light };
}
