// Everything flat on the floor in one draw call: warnings, ice, brambles, storm shade, the rift, scorch marks, tomato splats, shock rings.
// A warning never looks like the thing itself: warnings are dashed, white and closing in, the thing itself is filled and has a rim in the colour of its team.
import * as THREE from 'three';

/** Numbers in the shader. */
export const PATCH = { warn: 0, bramble: 1, ice: 2, cloud: 3, rift: 4, rod: 5, flare: 6, scorch: 7, splat: 8, ring: 9, snow: 10, dragon: 11, safe: 12, gold: 13, dust: 14 };

export function createGround({ scene, settings }) {
  const max = settings.tier === 2 ? 72 : 44, geo = new THREE.InstancedBufferGeometry(), plane = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  geo.index = plane.index;
  geo.setAttribute('position', plane.attributes.position);
  const make = (size) => new THREE.InstancedBufferAttribute(new Float32Array(max * size), size).setUsage(THREE.DynamicDrawUsage);
  const at = make(4), look = make(4), tint = make(3), rim = make(4);
  geo.setAttribute('at', at), geo.setAttribute('look', look), geo.setAttribute('tint', tint), geo.setAttribute('rim', rim);
  const uniforms = { time: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */ `
      attribute vec4 at, look, rim; attribute vec3 tint; varying vec2 p; varying float r; varying vec4 l; varying vec3 c; varying vec4 m; varying vec3 toEye;
      void main() {
        p = position.xz * 1.06; r = at.w; l = look; c = tint; m = rim;
        vec3 w = vec3(at.x + p.x * at.w, at.y + 0.035 + look.x * 0.0015, at.z + p.y * at.w);
        toEye = cameraPosition - w;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    // l: kind, seconds, progress 0..1 of a warning or fade of a mark, seed. Premultiplied output: alpha 0 adds light, alpha 1 covers.
    fragmentShader: /* glsl */ `
      uniform float time; varying vec2 p; varying float r; varying vec4 l; varying vec3 c; varying vec4 m; varying vec3 toEye;
      float h2(vec2 q) { vec3 k = fract(q.xyx * vec3(.1031, .1030, .0973)); k += dot(k, k.yzx + 33.33); return fract((k.x + k.y) * k.z); }
      vec2 h22(vec2 q) { return vec2(h2(q), h2(q + 17.3)); }
      float n2(vec2 q) { vec2 i = floor(q), f = fract(q); f *= f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
      float fbm(vec2 q) { return .55 * n2(q) + .3 * n2(q * 2.1 + 7.) + .15 * n2(q * 4.3 + 3.); }
      vec2 cells(vec2 q) { vec2 i = floor(q), f = fract(q); float a = 9., b = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(x, y); float d = length(g + h22(i + g) - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return vec2(a, b); }
      float line(float d, float w) { float aa = fwidth(d) + 1e-5; return 1. - smoothstep(w - aa, w + aa, abs(d)); }
      void main() {
        float d = length(p); if (d > 1.06) discard;
        float k = l.x, s = l.y, g = l.z, ang = atan(p.y, p.x); vec2 w = p * r; vec3 o = vec3(0.); float a = 0., inside = 1. - smoothstep(.985, 1., d), metre = 1. / r;
        float grow = 1. - pow(1. - clamp(s * 3., 0., 1.), 3.);
        if (k < .5 || (k > 10.5 && k < 11.5)) {
          // Warning: dashed rim that turns, a ring that closes in and arrives exactly when it happens, and for the dragon his growing shadow
          float dash = step(.32, fract(ang * 6.366 * max(1., floor(r * .55)) / 6. + time * .55)), closing = line(d - (1. - g), .09 * metre + .004), rimline = line(d - .965, .075 * metre);
          float pulse = .65 + .35 * sin(time * (10. + 18. * g));
          a = inside * (.10 + .16 * g) ; o = c * a * .9;
          float bright = max(rimline * dash, closing * .9); o = mix(o, mix(vec3(1.), c, .35) * (1. + .5 * pulse), bright); a = max(a, bright);
          float ticks = step(.9, d) * step(d, .965) * step(.86, fract(ang * 1.9099 - time * .2)); o = mix(o, c * 1.4, ticks * .8); a = max(a, ticks * .8);
          if (k > 5.) {
            float f = .25 + .75 * g; vec2 q = p / (f * .98); float flap = .12 * sin(time * 9.); q.y = abs(q.y);
            float body = 1. - smoothstep(.09, .13, length(vec2(max(abs(q.x) - .5, 0.), q.y * (1.3 - .5 * q.x))));
            float lead = .34 - .55 * abs(q.y - .42) + flap * q.y, trail = -.12 - .30 * q.y * q.y + .10 * abs(sin(q.y * 11.));
            float wing = step(q.y, .93) * smoothstep(0., .03, lead - q.x) * smoothstep(0., .03, q.x - trail);
            float shade = max(body, wing) * (.45 + .4 * g); o = mix(o, vec3(.02, .01, .03), shade); a = max(a, shade);
          }
        } else if (k < 1.5) {
          float vine = 0., thorn = 0.;
          for (int i = 0; i < 4; i++) { float f = float(i), t = ang + f * 1.571 + 1.3 * sin(d * 4.2 + f * 2.1 + l.w) ; float x = abs(sin(t * 2.)) * d * r; vine = max(vine, 1. - smoothstep(.05, .13, x)); thorn = max(thorn, (1. - smoothstep(.0, .24, x)) * step(.72, fract(d * r * 2.4 + f * .37))); }
          float moss = fbm(w * 2.2 + l.w), edge = smoothstep(1., .8, d + .18 * (moss - .5));
          inside *= step(d, grow); a = inside * edge * (.42 + .4 * moss); o = mix(vec3(.05, .14, .035), vec3(.12, .30, .06), moss) * a;
          float v = max(vine, thorn) * inside * edge; o = mix(o, mix(vec3(.16, .34, .08), vec3(.42, .55, .16), thorn), v); a = max(a, v * .96);
        } else if (k < 2.5) {
          vec2 q = cells(w * .75 + l.w); float crack = 1. - smoothstep(.0, .05, q.y - q.x), frost = fbm(w * 3.);
          vec3 e = normalize(toEye); float gloss = pow(1. - clamp(e.y, 0., 1.), 2.), glare = pow(clamp(fbm(w * .9 + e.xz * 2.5), 0., 1.), 5.) * 5.;
          float rag = 1. - smoothstep(grow * .94, grow * 1., d + .08 * (frost - .5));
          a = rag * (.66 + .2 * gloss); o = (mix(vec3(.36, .68, .88), vec3(.78, .94, 1.), .35 * frost + gloss * .6) + vec3(.9) * crack * .4 + glare * .5) * a;
          float rime = smoothstep(.78, .98, d + .1 * frost) * rag; o = mix(o, vec3(.96, .99, 1.), rime * .8); a = max(a, rime * .9);
        } else if (k < 3.5) {
          float rain = 0.; for (int i = 0; i < 3; i++) { float f = float(i); vec2 q = w * 1.1 + f * 5.3, i2 = floor(q); float t = time * 1.4 + h2(i2 + f) * 9., n = floor(t); vec2 c2 = fract(q) - (.25 + .5 * h22(i2 + n)); float e = fract(t); rain = max(rain, line(length(c2) - e * .3, .02) * (1. - e)); }
          a = inside * (.5 + .14 * fbm(w * .5 + time * .3)); o = vec3(.035, .06, .13) * a + vec3(.4, .7, 1.) * rain * .5 * inside;
        } else if (k < 4.5) {
          float swirl = ang * 3. + log(d + .05) * 5. + time * 7., arm = pow(.5 + .5 * sin(swirl), 3.), fine = pow(.5 + .5 * sin(ang * 7. + log(d + .05) * 11. + time * 11.), 6.);
          float dark = smoothstep(.55, .0, d); a = inside * (.34 + .5 * dark); o = mix(vec3(.10, .01, .14), vec3(.005, .0, .012), dark) * a;
          o += (vec3(.95, .10, .62) * arm * .75 + vec3(1., .72, .35) * fine * .5) * inside * smoothstep(.02, .3, d) * (1. - .55 * d);
        } else if (k < 5.5) {
          float jag = .06 * (n2(vec2(ang * 7., floor(time * 22.))) - .5) * 2., arc = line(d - .93 - jag, .05 * metre), closing = line(d - (1. - g), .05 * metre + .003);
          a = inside * .10; o = vec3(.10, .30, .55) * a; o += (vec3(.35, .9, 1.) * arc * (.7 + .6 * step(.4, h2(vec2(floor(time * 18.), 1.)))) + vec3(.9, 1., 1.) * closing) ; a = max(a, max(arc, closing) * .5);
        } else if (k < 6.5) {
          float rays = .5 + .5 * sin(ang * 9. + time * 1.2) * sin(ang * 5. - time * .7), edge = line(d - .985, .05 * metre), wave = line(d - fract(time * .5), .05 * metre) * (1. - fract(time * .5));
          o = vec3(1., .72, .25) * inside * (.10 * (1. - d) + .07 * rays * (1. - d) + .0) + vec3(1., .85, .5) * (edge * .7 + wave * .6); a = edge * .4;
        } else if (k < 7.5) {
          float n = fbm(w * 1.7 + l.w * 9.), burn = smoothstep(1., .25, d + .5 * (n - .5)); a = burn * .8 * g; o = vec3(.018, .014, .012) * a; o += vec3(1.4, .35, .04) * smoothstep(.55, .75, n) * burn * pow(g, 7.) ;
        } else if (k < 8.5) {
          float n = n2(vec2(ang * 2.4 + l.w * 9., l.w * 3.)), blob = smoothstep(.02, -.04, d - (.42 + .5 * n * n)); vec2 q = cells(p * 5. + l.w * 9.); float drop = step(q.x, .16) * step(d, .95) * step(.4, d);
          float seed = step(cells(p * 4.5 + l.w).x, .1) * step(d, .4); a = max(blob, drop) * g * .94; o = mix(mix(vec3(.62, .03, .015), vec3(.92, .13, .04), n2(p * 5.)), vec3(.98, .82, .42), seed) * a;
        } else if (k < 9.5) {
          float f = clamp(g, 0., 1.), q = 1. - pow(1. - f, 2.6), e = exp(-pow((d - q * .95) * 9., 2.)) * (1. - f); o = c * e * 1.5; a = e * .35; o += c * line(d - q * .95, .04 * metre) * (1. - f); 
        } else if (k < 10.5) {
          float n = fbm(w * 2. + l.w * 5.), e = smoothstep(1., .55, d + .5 * (n - .5)); a = e * g * .85; o = mix(vec3(.72, .84, .95), vec3(.97, .99, 1.), n) * a;
        } else if (k < 12.5) {
          // Arrow Rain: outside of this ring it hurts, the dashed one is where it will stop
          float ring = line(d - .985, .16 * metre), dash = step(.5, fract(ang * r * .32)) , next = line(d - g, .07 * metre) * dash; o = vec3(1., .30, .16) * ring * (1. + .3 * sin(time * 6.)) + vec3(1.) * next; a = max(ring, next);
        } else if (k < 13.5) {
          float rays = pow(.5 + .5 * sin(ang * 10. + time * 1.5), 4.), edge = line(d - .95, .05 * metre), close = line(d - (1. - g), .06 * metre); o = vec3(1., .72, .16) * inside * (.35 * (1. - d) + .4 * rays * (1. - d)) + vec3(1., .85, .4) * (edge + close); a = max(edge, close) * .6;
        } else {
          float n = fbm(w * 3. + l.w * 7.), e = exp(-pow((d - .2 - .75 * (1. - pow(1. - g, 2.))) * 4.5, 2.)) * (1. - g) * (.4 + n); a = clamp(e, 0., 1.) * .55; o = c * a;
        }
        if (m.w > 0.) { float t = line(d - .975, .055 * metre) * m.w; o = mix(o, m.rgb * 1.25, t); a = max(a, t); }
        o *= l.z < 0. ? 0. : 1.;
        gl_FragColor = vec4(o, clamp(a, 0., 1.));
        #include <colorspace_fragment>
      }`,
  });
  material.forceSinglePass = true;
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = 'Ground patches';
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 2;
  scene.add(mesh);
  const marks = Array.from({ length: Math.floor(max * 0.6) }, () => ({ on: false, k: 0, x: 0, y: 0, z: 0, r: 1, t: 0, life: 1, seed: 0, color: new THREE.Color(), hold: 0 }));
  let n = 0;
  const NONE = new THREE.Color(1, 1, 1);
  function put(k, x, y, z, r, s, g, seed, color, team) {
    if (n >= max || r <= 0) return;
    at.setXYZW(n, x, y, z, r);
    look.setXYZW(n, k, s, g, seed);
    tint.setXYZ(n, color.r, color.g, color.b);
    team ? rim.setXYZW(n, team.r, team.g, team.b, 1) : rim.setXYZW(n, 0, 0, 0, 0);
    n++;
  }
  return {
    begin(dt) {
      n = 0;
      uniforms.time.value = (uniforms.time.value + dt) % 600;
      for (const m of marks) {
        if (!m.on) continue;
        m.t += dt;
        if (m.t >= m.life) {
          m.on = false;
          continue;
        }
        const u = m.t / m.life;
        put(m.k, m.x, m.y, m.z, m.r, m.t, m.k === PATCH.ring || m.k === PATCH.dust ? u : Math.min(1, m.t * 14) * Math.min(1, (1 - u) / 0.45), m.seed, m.color, null);
      }
    },
    /** For this frame. s: seconds it is there, g: progress 0..1, team: rim colour or null */
    put: (k, x, y, z, r, s, g, seed, color, team = null) => put(k, x, y, z, r, s, g, seed, color ?? NONE, team),
    /** Something that stays a while and fades. */
    mark(k, x, y, z, r, life, color = null) {
      const m = marks.find((q) => !q.on) ?? marks.reduce((p, q) => (q.t / q.life > p.t / p.life ? q : p));
      Object.assign(m, { on: true, k, x, y, z, r, t: 0, life, seed: Math.random() * 10 });
      m.color.set(color ?? '#ffffff');
    },
    finish() {
      mesh.visible = n > 0;
      geo.instanceCount = n;
      for (const attribute of [at, look, tint, rim]) {
        attribute.clearUpdateRanges();
        attribute.addUpdateRange(0, n * attribute.itemSize);
        attribute.needsUpdate = true;
      }
    },
    clear() {
      for (const m of marks) m.on = false;
    },
    dispose() {
      scene.remove(mesh);
      geo.dispose();
      material.dispose();
    },
  };
}
