// OWNER: look. Living fire for the arena's braziers: upright cards that turn to the viewer, one draw for all of them.
// The shape is a rising noise field cut by a tongue profile, so it licks and breaks up; no pictures to load.
import THREE from '../shared/three.js';
import {
  comfort
} from '../fx/comfort.js';

export function braziersOnFire(scene, spots, y = 1.02) {
  const g = new THREE.InstancedBufferGeometry(),
    card = new THREE.PlaneGeometry(1.0, 1.3).translate(0, .6, 0);
  g.index = card.index;
  g.setAttribute('position', card.attributes.position);
  g.setAttribute('uv', card.attributes.uv);
  g.setAttribute('spot', new THREE.InstancedBufferAttribute(new Float32Array(spots.flatMap(([x, z], i) => [x, y, z, i * 3.71])), 4));
  g.instanceCount = spots.length;
  const clock = {
    value: 0
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      clock
    },
    transparent: true,
    depthWrite: false,
    fog: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 spot; varying vec2 st; varying float seed;
void main() {
  st = uv; seed = spot.w;
  vec2 to = normalize(cameraPosition.xz - spot.xz + vec2(1e-4));
  gl_Position = projectionMatrix * viewMatrix * vec4(spot.xyz + vec3(to.y, 0., -to.x) * position.x + vec3(0., position.y, 0.) + vec3(to.x, 0., to.y) * .12, 1.);
}`,
    fragmentShader: `uniform float clock; varying vec2 st; varying float seed;
float h2(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
void main() {
  float t = clock + seed, y = st.y, x = (st.x - .5) * 2.;
  x += (.20 * sin(5. * y - 3.1 * t) + .10 * sin(11. * y - 5.7 * t)) * y;            // sway grows with height
  float eddy = .62 * n2(vec2(x * 2.6 + seed, y * 3.0 - t * 2.3)) + .38 * n2(vec2(x * 5.6, y * 6.2 - t * 3.9 + seed));
  float body = sin(3.1416 * pow(clamp(y * .94 + .06, 0., 1.), .56)) * .62;            // full near the bowl, a point above
  float heat = (body - abs(x)) * 1.9 + (eddy - .56) * (.65 + 1.5 * y) - .20 * y;
  heat *= smoothstep(0., .05, y);
  vec3 c = mix(vec3(.95, .10, .01), vec3(1.9, .52, .03), smoothstep(.02, .22, heat));
  c = mix(c, vec3(2.3, 1.15, .14), smoothstep(.24, .60, heat));
  c = mix(c, vec3(2.7, 2.0, .75), smoothstep(.56, 1.0, heat));
  float a = smoothstep(.0, .10, heat);
  float glow = .16 * exp(-5. * (x * x + (y - .33) * (y - .33) * 5.));                  // warm air around it
  float sparks = 0.;
  for (int i = 0; i < 5; i++) { float k = float(i), age = fract(t * (.33 + .05 * k) + k * .37);
    vec2 d = (vec2((st.x - .5) * 2., y) - vec2(.62 * (h2(vec2(k, seed + floor(t * (.33 + .05 * k) + k * .37))) - .5) + .12 * sin(9. * age + k), .3 + .68 * age)) * vec2(1., 1.55);
    sparks += (1. - age) * smoothstep(.026, .008, length(d)); }
  vec3 o = c * a + vec3(1., .42, .10) * glow * (1. - a) + vec3(2.6, 1.3, .35) * sparks;
  gl_FragColor = vec4(o, a * .94);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  mat.onBeforeRender = () => {
    clock.value = (comfort.reduced ? .25 : 1) * performance.now() * .001 % 1000;
  };
  const m = new THREE.Mesh(g, mat);
  m.name = 'Brazier fire';
  m.frustumCulled = false;
  m.renderOrder = 20;
  scene.add(m);
  return m;
}