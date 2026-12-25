// The solid things of the abilities. Every kind is one instanced mesh, hidden while nobody uses it.
import * as THREE from 'three';
import { arrowShape, bundleShape, createHerd, crownShape, crystalShape, dragonShape, falconShape, hedgeShape, paintMaterial, peelShape, puffShape, snowballShape, thornShape, tomatoShape } from './model.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** @param {import('../../types.js').ViewContext} ctx */
export function createProps({ scene, settings }) {
  const full = settings.tier === 2, plain = paintMaterial(), shine = paintMaterial({ glow: 0.35, rough: 0.35 }), wings = paintMaterial({ wings: 1.3, glow: 0.12 }), scales = paintMaterial({ wings: 2.6, glow: 0.28, rough: 0.55 }), golden = paintMaterial({ rough: 0.28, metal: 0.55, glow: 0.45 }), snow = paintMaterial({ rough: 0.95, glow: 0.08 }), puffs = paintMaterial({ rough: 1, glow: 0 }), icy = paintMaterial({ rough: 0.12, glow: 0.3 });
  for (const m of [wings, scales]) m.side = THREE.DoubleSide;
  const herd = {
    arrow: createHerd(scene, arrowShape(), shine, full ? 130 : 70, { name: 'Arrows' }),
    falcon: createHerd(scene, falconShape(), wings, 4, { shadow: true, name: 'Falcon' }),
    bundle: createHerd(scene, bundleShape(), plain, 12, { name: 'Stolen hats' }),
    dragon: createHerd(scene, dragonShape(), scales, 2, { shadow: true, name: 'Dragon' }),
    snowball: createHerd(scene, snowballShape(), snow, 3, { shadow: true, name: 'Snowball' }),
    hedge: createHerd(scene, hedgeShape(full ? 620 : 300), plain, 3, { shadow: true, name: 'Royal Hedge' }),
    thorn: createHerd(scene, thornShape(), plain, 60, { shadow: full, name: 'Brambles' }),
    crystal: createHerd(scene, crystalShape(), icy, 40, { name: 'Ice crystals' }),
    peel: createHerd(scene, peelShape(), shine, 14, { shadow: full, name: 'Banana peels' }),
    tomato: createHerd(scene, tomatoShape(), shine, 12, { name: 'Tomatoes' }),
    crown: createHerd(scene, crownShape(), golden, 2, { name: 'Falling crown' }),
    puff: createHerd(scene, puffShape(), puffs, 40, { name: 'Storm cloud' }),
  };
  const all = Object.values(herd), q = new THREE.Quaternion(), e = new THREE.Euler(), Y = new THREE.Vector3(0, 1, 0), tint = new THREE.Color(), dark = new THREE.Color('#2a3350'), light = new THREE.Color('#5d6b94'), bright = new THREE.Color('#e9f6ff');
  const dragons = [0, 1].map(() => ({ on: false, x: 0, y: 0, z: 0, yaw: 0, from: 0, until: 0 }));
  let flash = 0, now = 0;

  // The hole in the world: always faces the camera, one draw call each (at most two rifts)
  const phase = { value: 0 }, hole = new THREE.ShaderMaterial({
    uniforms: { phase }, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 p; void main() { p = position.xy; vec4 at = modelViewMatrix[3]; at.xy += p * length(modelViewMatrix[0].xyz); gl_Position = projectionMatrix * at; }',
    fragmentShader: /* glsl */ `varying vec2 p; uniform float phase;
      void main() {
        vec2 q = mat2(.96, .28, -.28, .96) * p; float r = length(q), a = atan(q.y, q.x), aa = max(fwidth(r), .012), rim = abs(r - .475), belt = length(vec2(q.x, q.y * 4.7));
        float disk = 1. - smoothstep(.6, .98, belt), halo = exp(-rim * 7.), fire = .62 + .38 * sin(a * 3. - phase * 2.5 + rim * 22.);
        vec3 purple = vec3(.63, .012, .40), amber = vec3(1., .45, .045), hot = vec3(1., .94, .72), c = mix(purple, amber, fire) * halo;
        c += hot * (1. - smoothstep(.018, .046 + aa, rim)); c += disk * (amber + .75 * hot * (1. - smoothstep(0., .056, abs(q.y))));
        float core = 1. - smoothstep(.412 - aa, .412 + aa, r); c = mix(c, vec3(.006, .001, .018), core);
        gl_FragColor = vec4(c, max(core, max(disk, 1. - smoothstep(.49, .94, r))));
        #include <colorspace_fragment>
      }`,
  }), holes = [0, 1].map(() => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), hole);
    m.visible = false;
    m.renderOrder = 6;
    m.name = 'Rift';
    scene.add(m);
    return m;
  });
  // Standing light: the column of the Golden Crown, and the curtain of the Arrow Rain
  const curtains = ['light', 'rain'].map((k) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, k === 'rain' ? 64 : 28, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 }, fade: { value: 1 }, r: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: k === 'light' ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: k === 'light'
        ? 'varying vec2 u; uniform float time, fade, r; void main() { float s = .6 + .4 * sin(u.x * 50.) * sin(u.x * 23. + time); gl_FragColor = vec4(vec3(1., .74, .24) * s * pow(1. - u.y, 1.4) * .75 * fade, 1.);\n#include <colorspace_fragment>\n}'
        : 'varying vec2 u; uniform float time, fade, r; void main() { float c = u.x * r * 5., i = floor(c), h = fract(sin(i * 12.99) * 4375.5), t = fract(u.y * 1.3 + time * (1.2 + h) + h * 7.), s = smoothstep(.42, .5, fract(c)) * smoothstep(.58, .5, fract(c)) * smoothstep(0., .5, t) * step(t, .52); float base = pow(1. - u.y, 2.6); gl_FragColor = vec4(mix(vec3(1., .30, .16), vec3(1., .85, .7), s), (base * .42 + s * .55 * (1. - u.y)) * fade);\n#include <colorspace_fragment>\n}',
    }));
    m.visible = false;
    m.frustumCulled = false;
    m.renderOrder = 3;
    m.name = k === 'light' ? 'Crown light' : 'Arrow rain';
    scene.add(m);
    return m;
  });

  /** Falls out of the sky on the target, lands, roars, and is gone with two beats of its wings. */
  function flyDragons(dt) {
    for (const d of dragons) {
      if (!d.on) continue;
      const g = (now - d.from) / (d.until - d.from), after = (now - d.until) / 1000, cos = Math.cos(d.yaw), sin = Math.sin(d.yaw);
      if (after > 1.15) {
        d.on = false;
        continue;
      }
      let up, back, pitch, size = 1, flap, lift;
      if (after < 0) {
        const k = 1 - clamp(g), s = k * k * 0.35 + k * 0.65;
        up = 46 * s, back = 30 * s ** 1.25;
        pitch = -0.95 * Math.min(1, k * 3.5);
        flap = k < 0.3 ? now * 0.02 : 1.9, lift = k < 0.3 ? 0.75 : 0.35;
        size = 0.75 + 0.25 * clamp(g * 2);
      } else {
        const k = clamp((after - 0.3) / 0.85);
        up = k * k * 22, back = -k * k * 16;
        pitch = 0.12 + 0.75 * Math.min(1, k * 2);
        flap = now * 0.016, lift = 0.85;
        size = 1 - clamp((k - 0.45) / 0.55) ** 2;
      }
      scales.userData.uniforms.flap.value = flap;
      scales.userData.uniforms.lift.value = lift;
      q.setFromEuler(e.set(0, -d.yaw, pitch, 'YXZ'));
      herd.dragon.put(d.x - cos * back, d.y + 1.55 + up, d.z - sin * back, q, 0.92 * size);
    }
  }
  return {
    begin(dt, host) {
      now = host;
      flash = Math.max(0, flash - dt * 6);
      phase.value = (now * 0.001) % 100;
      for (const h of all) h.begin();
      for (const h of holes) h.visible = false;
      for (const c of curtains) (c.visible = false), (c.material.uniforms.time.value = (now * 0.001) % 100);
      flyDragons(dt);
    },
    arrow: (x, y, z, turn, size, ink) => size > 0 && herd.arrow.put(x, y, z, turn, size, ink),
    dragon(x, y, z, yaw, from, until) {
      Object.assign(dragons.find((d) => !d.on) ?? dragons[0], { on: true, x, y, z, yaw, from, until });
    },
    falcon(x, y, z, turn, size, clock) {
      wings.userData.uniforms.flap.value = clock * 15;
      herd.falcon.put(x, y, z, turn, size);
    },
    bundle: (x, y, z, yaw, ink) => herd.bundle.put(x, y, z, q.setFromAxisAngle(Y, yaw), 1.15, ink),
    snowball: (x, y, z, turn, size) => herd.snowball.put(x, y, z, turn, size),
    hedge(x, y, z, yaw, grow, sway, hp, ink) {
      if (grow > 0.01) herd.hedge.put(x, y - (1 - hp) * 0.25, z, q.setFromEuler(e.set(0, yaw, sway, 'YXZ')), [0.9 + 0.1 * grow, grow, grow], ink);
    },
    thorn: (x, y, z, yaw, size) => size > 0.02 && herd.thorn.put(x, y, z, q.setFromAxisAngle(Y, yaw), size),
    crystal: (x, y, z, yaw, size) => size > 0.02 && herd.crystal.put(x, y, z, q.setFromEuler(e.set(Math.sin(yaw) * 0.3, -yaw, -0.35, 'YXZ')), size),
    peel: (x, y, z, yaw, size) => herd.peel.put(x, y, z, q.setFromAxisAngle(Y, yaw), size),
    tomato: (x, y, z, turn) => herd.tomato.put(x, y, z, turn, 1.15),
    crown: (x, y, z, yaw, size) => herd.crown.put(x, y, z, q.setFromAxisAngle(Y, yaw), size),
    /** Heavy cloud of 13 puffs, darker below, lit up for a moment by flash(). */
    cloud(x, y, z, r, grow, clock) {
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4, k = Math.sqrt((i + 0.3) / 13), size = r * (0.42 - 0.16 * k) * grow * (1 + 0.04 * Math.sin(clock * 1.3 + i)), high = (1 - k) * 0.9;
        tint.copy(dark).lerp(light, ((i * 5) % 7) / 9 + high * 0.25).lerp(bright, flash * 0.8 * (i % 3 ? 0.5 : 1));
        herd.puff.put(x + Math.cos(a) * k * r * 0.82 * grow, y + high + Math.sin(clock + i) * 0.08, z + Math.sin(a) * k * r * 0.82 * grow, q.setFromAxisAngle(Y, i + clock * 0.1), [size * 1.15, size * 0.72, size * 1.15], tint);
      }
      puffs.userData.uniforms.glow.value = 0.12 + flash * 1.4;
    },
    flash: () => void (flash = 1),
    lens(x, y, z, size) {
      const h = holes.find((m) => !m.visible);
      if (!h) return;
      h.visible = true;
      h.position.set(x, y, z);
      h.scale.setScalar(size);
    },
    /** kind 'light' or 'rain' */
    curtain(x, y, z, r, kind, fade) {
      const m = curtains[kind === 'light' ? 0 : 1];
      m.visible = true;
      m.position.set(x, y, z);
      m.scale.set(r, kind === 'light' ? 26 : 7, r);
      m.material.uniforms.fade.value = fade;
      m.material.uniforms.r.value = r;
    },
    finish() {
      for (const h of all) h.finish();
    },
    clear() {
      for (const d of dragons) d.on = false;
    },
    dispose() {
      for (const h of all) h.dispose();
      for (const m of [...holes, ...curtains]) scene.remove(m), m.geometry.dispose(), m.material.dispose();
    },
  };
}
