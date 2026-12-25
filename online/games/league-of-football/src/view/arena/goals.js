// Two goals: round posts that shiver, a rope net that takes the ball. Width, height and place follow the frame, so golden goal and sliding goals just work.
// The net is computed in the vertex shader from four numbers and a small spring per goal: no geometry is rebuilt. Owner: arena.

const COLS = 26, ROWS = 12, SIDE = 9;
/** Panels of a unit net: part 0 back, 1 roof, 2 and 3 sides. (u, v) in 0..1. */
export function netGrid() {
  const pos = [], idx = [];
  const panel = (part, nu, nv) => {
    const base = pos.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(i / nu, j / nv, part);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); }
  };
  panel(0, COLS, ROWS); panel(1, COLS, 6); panel(2, SIDE, ROWS); panel(3, SIDE, ROWS);
  return { position: new Float32Array(pos), index: new Uint16Array(idx) };
}
/** Spring of a net: out = metres of bulge, kick(speed) pushes, step(dt) swings. Pure. */
export function createSpring({ k = 62, c = 5.2, max = 1.05 } = {}) {
  const s = { out: 0, v: 0, t: 9, kick(speed) { s.v = Math.min(13, Math.max(s.v, 0) + speed * 0.42); s.t = 0; }, step(dt) { const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (-k * s.out - c * s.v) * h; s.out = Math.min(max, Math.max(-0.35, s.out + s.v * h)); } s.t += dt; } };
  return s;
}

export function createGoals(ctx, a, { post = '#f4f6ff', emissive = '#e0b25a', net = '#eef4ff', gold } = {}) {
  const { THREE } = ctx, group = new THREE.Group(), list = [], grid = netGrid(), sheet = new THREE.BufferGeometry();
  sheet.setAttribute('position', new THREE.BufferAttribute(grid.position, 3)); sheet.setIndex(new THREE.BufferAttribute(grid.index, 1));
  const bar = new THREE.CylinderGeometry(0.09, 0.09, 1, 14, 1, true), stay = new THREE.CylinderGeometry(0.035, 0.035, 1, 6, 1, true), ball = new THREE.SphereGeometry(0.135, 12, 8);
  const white = new THREE.MeshStandardMaterial({ color: post, roughness: 0.32, metalness: 0, emissive, emissiveIntensity: 0.16 }), trim = new THREE.MeshStandardMaterial({ color: gold ?? '#f2c260', roughness: 0.28, metalness: 0.55, emissive: '#6b4310', emissiveIntensity: 0.5 });
  for (const s of [-1, 1]) {
    const goal = new THREE.Group(), frame = new THREE.InstancedMesh(bar, white, 3), stays = new THREE.InstancedMesh(stay, trim, 7), knobs = new THREE.InstancedMesh(ball, trim, 4);
    frame.castShadow = true;
    const uniforms = { uSize: { value: new THREE.Vector4(6.4, 2.45, a.goalDepth, s) }, uPush: { value: new THREE.Vector4(0, 1, 0, 9) }, uTint: { value: new THREE.Color(net) }, uFade: { value: 1 }, uSide: { value: new THREE.Vector4(0, 0, 0, 0) } };
    const rope = new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        uniform vec4 uSize, uPush, uSide; varying vec2 vRope; varying float vLight, vDeep;
        void main(){
          float w = uSize.x, h = uSize.y, d = uSize.z, s = uSize.w, part = position.z; vec2 g = position.xy; vec3 p, n; vec2 slack;
          float top = 0.72 * d;                                   // the roof is shorter than the floor
          if (part < 0.5) { p = vec3((g.x - 0.5) * w, g.y * h, mix(d, top, g.y)); n = vec3(0.0, 0.0, 1.0); vRope = vec2(p.x, g.y * length(vec2(h, d - top))); slack = vec2(sin(g.x * 3.14159), sin(g.y * 3.14159)); p.z -= slack.x * slack.y * 0.14; }
          else if (part < 1.5) { p = vec3((g.x - 0.5) * w, h, g.y * top); n = vec3(0.0, 1.0, 0.0); vRope = vec2(p.x, p.z); slack = vec2(sin(g.x * 3.14159), sin(g.y * 3.14159)); p.y -= slack.x * slack.y * 0.16; }
          else { float q = part < 2.5 ? -1.0 : 1.0; float dz = mix(d, top, g.y); p = vec3(q * w * 0.5, g.y * h, g.x * dz); n = vec3(q, 0.0, 0.0); vRope = vec2(p.z, p.y); slack = vec2(sin(g.x * 3.14159), sin(g.y * 3.14159)); p.x -= q * slack.x * slack.y * 0.08; }
          float hold = part < 0.5 ? smoothstep(0.0, 0.12, g.x) * smoothstep(1.0, 0.88, g.x) * smoothstep(-0.12, 0.12, g.y) * smoothstep(1.0, 0.86, g.y) : slack.x * slack.y;
          // bulge around the ball and a ripple that runs through the ropes
          vec3 c = vec3(uPush.x, uPush.y, d); float r = part < 0.5 ? distance(p.xy, c.xy) : distance(p, c);
          float bag = uPush.z * exp(-r * r * (part < 0.5 ? 0.75 : 0.9)), wave = sin(r * 5.0 - uPush.w * 15.0) * 0.10 * exp(-uPush.w * 2.6) * exp(-r * 0.35) * step(uPush.w, 3.0);
          p += n * (bag + wave) * hold;
          p.y -= bag * hold * 0.12;
          vLight = 0.72 + 0.5 * clamp(bag, 0.0, 1.0) + (part > 0.5 && part < 1.5 ? 0.1 : 0.0); vDeep = p.z;
          p.x += uSide.x * p.y; p.z *= s;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vRope; varying float vLight, vDeep; uniform vec3 uTint; uniform float uFade;
        void main(){
          vec2 g = vRope / 0.145; g = vec2(g.x + g.y, g.x - g.y) * 0.70711;                     // diamonds
          vec2 w = fwidth(g), l = abs(fract(g - 0.5) - 0.5);
          vec2 k = clamp((0.075 + w * 0.5 - l) / max(w, 1e-4), 0.0, 1.0) * min(vec2(1.0), 0.15 / max(w, 1e-4));
          float rope = max(k.x, k.y);
          gl_FragColor = vec4(uTint * vLight, rope * 0.86 * uFade + 0.035 * uFade);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const web = new THREE.Mesh(sheet, rope); web.frustumCulled = false; web.renderOrder = 2;
    goal.add(frame, stays, knobs, web); goal.position.z = s * a.halfL; frame.frustumCulled = stays.frustumCulled = knobs.frustumCulled = false;
    group.add(goal);
    list.push({ goal, frame, stays, knobs, uniforms, s, spring: createSpring(), shake: 0, x: 0, w: 0, h: 0, inside: false });
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), mid = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const rod = (mesh, i, x0, y0, z0, x1, y1, z1) => { dir.set(x1 - x0, y1 - y0, z1 - z0); const l = dir.length(); q.setFromUnitVectors(up, dir.divideScalar(l)); m.compose(mid.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), q, one.set(1, l, 1)); mesh.setMatrixAt(i, m); };
  function shape(g, w, h) {
    const x = w / 2, d = a.goalDepth * g.s, t = d * 0.72, f = g.frame, r = g.stays;
    rod(f, 0, -x, 0, 0, -x, h, 0); rod(f, 1, x, 0, 0, x, h, 0); rod(f, 2, -x - 0.09, h, 0, x + 0.09, h, 0); f.instanceMatrix.needsUpdate = true;
    rod(r, 0, -x, h, 0, -x, h, t); rod(r, 1, x, h, 0, x, h, t); rod(r, 2, -x, h, t, -x, 0, d); rod(r, 3, x, h, t, x, 0, d); rod(r, 4, -x, h, t, x, h, t); rod(r, 5, -x, 0.03, d, x, 0.03, d); rod(r, 6, -x, 0.03, 0, -x, 0.03, d); r.instanceMatrix.needsUpdate = true;
    let i = 0; for (const [px, py] of [[-x, h], [x, h], [-x, 0.02], [x, 0.02]]) { m.makeTranslation(px, py, 0); g.knobs.setMatrixAt(i++, m); } g.knobs.instanceMatrix.needsUpdate = true;
    g.uniforms.uSize.value.x = w; g.uniforms.uSize.value.y = h; g.w = w; g.h = h;
  }
  return {
    group, list,
    /** Ball hit post or bar */
    ring(z, speed) { const g = list[z < 0 ? 0 : 1]; g.shake = Math.min(1, 0.25 + speed / 24); },
    /** Ball in the net. x, y in world metres, speed in m/s */
    catch(z, x, y, speed) { const g = list[z < 0 ? 0 : 1], u = g.uniforms.uPush.value; u.x = Math.max(-g.w / 2 + 0.35, Math.min(g.w / 2 - 0.35, x - g.x)); u.y = Math.max(0.3, Math.min(g.h - 0.3, y)); g.spring.kick(speed); },
    update(dt, frame) {
      for (const g of list) {
        if (Math.abs(g.w - frame.goalW) > 0.002 || Math.abs(g.h - frame.goalH) > 0.002) shape(g, frame.goalW, frame.goalH);
        g.x = frame.goalX;
        g.shake *= Math.exp(-3.4 * dt);
        g.goal.position.x = g.x + Math.sin(frame.time * 0.11) * g.shake * 0.035;
        g.uniforms.uSide.value.x = Math.sin(frame.time * 0.13) * g.shake * 0.012;
        // The net follows what the ball really does, also in replays and for late joiners.
        let deep = false;
        for (const o of frame.balls) {
          const into = o.z * g.s - a.halfL;
          if (into < a.goalDepth - o.r - 0.35 || into > a.goalDepth + 1.5 || Math.abs(o.x - g.x) > g.w / 2 || o.y > g.h || o.fake) continue;
          deep = true;
          if (!g.inside) this.catch(g.s, o.x, o.y, Math.max(6, Math.hypot(o.vx, o.vy, o.vz)));
        }
        g.inside = deep;
        g.spring.step(dt);
        g.uniforms.uPush.value.z = g.spring.out; g.uniforms.uPush.value.w = g.spring.t;
      }
    },
    /** 0..1: net in front of the camera gets thin */
    fade(cam) { for (const g of list) { const behind = cam.z * g.s - a.halfL - 0.3; g.uniforms.uFade.value = behind <= 0 ? 1 : Math.max(0.24, 1 - behind * 0.8); } },
    dispose() { sheet.dispose(); bar.dispose(); stay.dispose(); ball.dispose(); white.dispose(); trim.dispose(); for (const g of list) { g.frame.dispose(); g.stays.dispose(); g.knobs.dispose(); g.goal.children[3].material.dispose(); } },
  };
}
