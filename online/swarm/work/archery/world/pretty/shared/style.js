// The game's look: stylized: painted tiles, saturated colour, warm sun against blue shade, puffy clouds.
// ?look=classic brings back the earlier, grittier look; everything that differs is keyed on STYLIZED.
import THREE from './three.js';
import {
  comfort
} from '../fx/comfort.js';
export const STYLIZED = typeof location !== 'undefined' && !/[?&]look=classic/.test(location.search);

/** Light, haze and foliage colour for a finished scene. */
export function styleScene(scene) {
  if (!STYLIZED) return;
  scene.traverse(o => {
    if (o.isDirectionalLight) {
      o.color.set(0xffdc9e);
      o.intensity = 3.35;
    }
    if (o.isHemisphereLight) {
      o.color.set(0x9dbcff);
      o.groundColor.set(0xd9a988);
      o.intensity = 1.3;
    }
  });
  if (scene.fog) {
    scene.fog.color.set(0xa9dcff);
    scene.fog.near = 30;
    scene.fog.far = 190;
  }
}
/** Final-pass grade: no sharpening, richer colour, lilac-blue shadows, little vignette. */
export function styleGrade(u) {
  u.uSat.value = 1.24;
  u.uContrast.value = 1.1;
  u.uVig.value = 0.1;
  u.uBloom.value = 0.2;
  u.uThreshold.value = 0.85;
  u.uCool.value.set(0.96, 0.97, 1.1);
  u.uWarm.value.set(1.04, 1.01, 0.96);
}
/** Direction towards the sun, shared by the sky picture and both light rigs (tools/sky/bake-sky.mjs bakes with it). */
export const SKY_SUN = {
  x: -47,
  y: 46,
  z: 23
};
let cloudMap;

function clouds() {
  if (cloudMap) return cloudMap;
  // One picture of the whole dome, looked up instead of computed: the old cloud shader was 14 of 34 ms on a UHD 770.
  cloudMap = new THREE.TextureLoader().load(new URL('../../assets/sky/clouds.webp', import.meta.url).href);
  cloudMap.flipY = false;
  cloudMap.colorSpace = THREE.NoColorSpace;
  cloudMap.anisotropy = 4;
  return cloudMap;
}
/** Sky dome material: blue gradient, sun with a warm halo, and ray-marched cumulus baked by tools/sky (R cover, G light,
 *  B sunlit rim). It is drawn after everything solid, at the far plane, so only visible sky is ever shaded. */
export function stylizedSky(sun = SKY_SUN) {
  const drift = {
    value: 0
  };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSun: {
        value: new THREE.Vector3(sun.x, sun.y, sun.z).normalize()
      },
      uClouds: {
        value: clouds()
      },
      uDrift: drift
    },
    vertexShader: `varying vec3 vDir;
void main() { vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = vec4(p.xy, p.w * 0.999999, p.w); }`,
    fragmentShader: `
varying vec3 vDir; uniform vec3 uSun; uniform sampler2D uClouds; uniform float uDrift;
void main() {
  vec3 d = normalize(vDir); float h = max(d.y, 0.0);
  float s = max(dot(d, uSun), 0.0), low = 1.0 - h; low *= low; low *= low;
  vec3 c = mix(vec3(0.055, 0.265, 0.700), vec3(0.215, 0.555, 0.940), low);
  c = mix(c, vec3(0.62, 0.85, 1.0), low * low);                       // pale band at the horizon
  c = mix(c, vec3(1.0, 0.86, 0.66), 0.38 * low * low * s * s);              // warmer towards the sun
  float s8 = s * s * s * s; s8 *= s8; float s64 = s8 * s8; s64 *= s64; s64 *= s64;
  c += vec3(1.0, 0.80, 0.50) * (0.10 * s8 + 0.38 * s64) + vec3(1.5, 1.25, 0.9) * smoothstep(0.99935, 0.99965, s);
  float cs = cos(uDrift), sn = sin(uDrift);
  vec3 q = vec3(cs * d.x - sn * d.z, max(d.y, -0.04), sn * d.x + cs * d.z);
  vec3 k = texture2D(uClouds, q.xz / (1.0 + q.y) / 2.12 + 0.5).rgb;
  // lilac-blue underside, cream body, near-white crown; far banks fade into the haze
  vec3 w = mix(vec3(0.36, 0.50, 0.82), vec3(0.76, 0.81, 0.96), smoothstep(0.10, 0.44, k.g));
  w = mix(w, vec3(1.30, 1.18, 1.00), smoothstep(0.40, 0.95, k.g));
  w += vec3(1.0, 0.86, 0.62) * k.b * (0.05 + 0.40 * s8);
  w = mix(w, vec3(0.62, 0.84, 1.0), 0.62 * low * low * low);
  c = mix(c, w, smoothstep(0.05, 0.85, k.r) * smoothstep(-0.02, 0.03, d.y));
  c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) * 0.012 * (c + 0.05); // no banding
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  // A few degrees of slow drift either way: the baked shading stays true to the sun.
  mat.onBeforeRender = () => {
    drift.value = comfort.reduced ? 0 : 0.3 * Math.sin(performance.now() * 5e-6);
  };
  return mat;
}