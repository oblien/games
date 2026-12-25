// OWNER: polish. Post-processing hook. main.js renders EVERY frame (and test snapshots) through this module.
// Contract (docs/ARCHITECTURE.md "Post-processing"):
//   createPost(renderer, ctx) -> { render(scene, camera), resize(w, h, dpr), setQuality('high'|'low'), dispose(),
//                                  compile(scene, camera), setDesat(q) }
// setDesat(q 0..1): low-HP colour drain (war hud.js gives the eased level, main.js feeds it every frame). With the pass
// active it is the uDesat uniform, applied after tone mapping and sRGB so it matches the old CSS filter exactly
// (saturate(1-0.6q) contrast(1+0.08q)) at no extra compositing pass. Where the pass is bypassed ('low', phones,
// WebGL1, ?post=0) there is no full-screen shader to put it in, so it falls back to that CSS filter on the canvas.
// compile(): renderer.compile with the scene target bound when the pass is active. Shader programs built for the
// canvas (tone mapped, sRGB out) are different programs from the ones drawn into the half-float target (linear,
// no tone mapping), so a plain renderer.compile warmed the wrong variants and every first frame still linked
// 20-40 programs (hundreds of ms of hitch on mode switches).
// 'low' quality, phones (coarse pointer / ctx.isTouch), WebGL1 and `?post=0` stay a plain renderer.render.
// Full tier (shared/gfx.js) adds 4x MSAA, half-res ambient occlusion and alpha-to-coverage leaves.
// 'high': the scene renders into a 2x MSAA half-float target (no mipmaps); a tiny pass box-filters it into a
// quarter-res half-float target that gets the mip chain (perf: building mips of the full-res target cost ~1-3 ms at
// 1920x1080 on the UHD 770); the full-screen pass reads the scene at full res plus two blurred levels of the small
// target (a cheap "bloom-lite" around bright lanterns, sky and hit flashes; same 8x8 / 32x32 box widths as the old
// full-res mips 3 and 5), draws soft ink outlines at depth silhouettes (fading out with distance), applies the
// stylised grade (saturation, cool shadows / warm highlights split-tone, mild contrast), a soft vignette, then tone
// mapping and sRGB.
// Soft wrapped diffuse light, with an extra readability lift on skinned actors.
// Optional legacy depth contours are enabled only by ?ink=1.
// Debug: window.__post = { active, enabled (set false to compare), uniforms() }.
import {
  STYLIZED,
  styleGrade
} from './style.js';
import THREE from './three.js';
import {
  gfx
} from './gfx.js';

/** Patch three's lighting chunks (once, before any program compiles). Safe no-op if a chunk changed upstream. */
export function stylizeLighting(T = THREE) {
  const C = T && T.ShaderChunk;
  if (!C || C.__stylized) return false;
  // diffuse only: specular keeps the physical N.L (GGX blows up to inf at grazing back-facing normals if lit there)
  const dl = 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );';
  if (C.lights_physical_pars_fragment && C.lights_physical_pars_fragment.includes(dl)) {
    C.lights_physical_pars_fragment = C.lights_physical_pars_fragment
      .replace('void RE_Direct_Physical', `
float wrappedSun(const in float x) {
  // Broad paint-like planes with smooth transitions across moving normals.
  float base = saturate((x + 0.09) / 1.09);
  float planes = 0.62 * smoothstep(0.04, 0.42, x) + 0.38 * smoothstep(0.61, 0.94, x);
  return mix(base, planes, 0.46);
}
void RE_Direct_Physical`)
      .replace(dl, 'reflectedLight.directDiffuse += wrappedSun( dot( geometryNormal, directLight.direction ) ) * directLight.color * BRDF_Lambert( material.diffuseColor );');
  }
  // Retain a blue-grey silhouette where the horizon would wash out to ivory.
  if (C.fog_fragment) C.fog_fragment = C.fog_fragment.replace(
    'mix( gl_FragColor.rgb, fogColor, fogFactor )',
    'mix( gl_FragColor.rgb, fogColor * vec3(0.65,0.80,0.97), fogFactor * 0.91 )');
  if (C.lights_fragment_end != null) {
    C.lights_fragment_end += `
#if defined(STANDARD) && NUM_DIR_LIGHTS > 0
  {
    // Separate sky bounce from golden sun. Shadow mapping already attenuates directDiffuse.
    float skyFace = inverseTransformDirection(geometryNormal, viewMatrix).y;
    vec3 bounce = mix(vec3(0.65,0.61,0.62), vec3(0.84,0.99,1.18), smoothstep(-0.65,0.72,skyFace));
    reflectedLight.indirectDiffuse *= bounce;
    reflectedLight.directDiffuse *= vec3(1.04,1.02,0.97);
    #if defined(DOUBLE_SIDED) && defined(USE_ALPHATEST)
      // Thin leaf cards catch transmitted sunlight along the canopy.
      float through = saturate(-dot(geometryNormal, directionalLights[0].direction));
      reflectedLight.directDiffuse += material.diffuseColor * directionalLights[0].color
        * vec3(0.15,0.18,0.055) * through * through;
    #endif
  }
#endif
#if defined( USE_SKINNING ) && defined( STANDARD )
  // characters: rim light from the sun side + a little ambient lift so they read against walls and foliage
  reflectedLight.indirectDiffuse *= 1.35;
  #if NUM_DIR_LIGHTS > 0
  {
    float rimNV = 1.0 - saturate( dot( geometryNormal, geometryViewDir ) );
    float rimK = smoothstep( 0.35, 0.9, rimNV ) * ( 0.5 + 0.5 * saturate( dot( geometryNormal, directionalLights[ 0 ].direction ) + 0.45 ) ); // wide rim on every side: dark outfits (Rogue) stay readable
    reflectedLight.directDiffuse += rimK * directionalLights[ 0 ].color * ( material.diffuseColor + 0.45 ) * 0.55;
    reflectedLight.indirectDiffuse += 0.08 * (material.diffuseColor + 0.2);
  }
  #endif
#endif
`;
  }
  C.__stylized = true;
  return true;
}
stylizeLighting();

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tScene, tBloom, tDepth, tAO;
uniform float uBloom, uThreshold, uSat, uVig, uContrast, uInk, uInkFar, uNear, uFar, uDesat;
uniform vec3 uCool, uWarm, uInkCol;
uniform vec2 uPx, uTexel;
varying vec2 vUv;
float viewZ(vec2 uv) { return -perspectiveDepthToViewZ(texture2D(tDepth, uv).r, uNear, uFar); }
void main() {
  vec4 surface = texture2D(tScene, vUv);
  vec3 c = surface.rgb;
  #ifdef EDGE
  // Weak chips: smooth edges here instead of with 2x MSAA, which cost 5 of 21 ms on a UHD 770. Look at the four
  // diagonal neighbours, find which way the edge runs, and blend along it. Brightness is compressed first, as the
  // screen will show it, so the sky does not outweigh the wall in front of it.
  #define SHOWN(q) (dot(q, vec3(0.299, 0.587, 0.114)) / (0.35 + dot(q, vec3(0.299, 0.587, 0.114))))
  vec3 nw = texture2D(tScene, vUv + uTexel * vec2(-0.75, 0.75)).rgb, ne = texture2D(tScene, vUv + uTexel * vec2(0.75, 0.75)).rgb;
  vec3 sw = texture2D(tScene, vUv + uTexel * vec2(-0.75, -0.75)).rgb, se = texture2D(tScene, vUv + uTexel * vec2(0.75, -0.75)).rgb;
  vec3 adjacent = (nw + ne + sw + se) * 0.25;
  float lnw = SHOWN(nw), lne = SHOWN(ne), lsw = SHOWN(sw), lse = SHOWN(se), lc = SHOWN(c);
  float lo = min(lc, min(min(lnw, lne), min(lsw, lse))), hi = max(lc, max(max(lnw, lne), max(lsw, lse)));
  if (hi - lo > max(0.035, hi * 0.11)) {
    vec2 along = vec2((lsw + lse) - (lnw + lne), (lnw + lsw) - (lne + lse));
    along /= min(abs(along.x), abs(along.y)) + max((lnw + lne + lsw + lse) * 0.03, 0.008);
    along = clamp(along, -6.0, 6.0) * uTexel;
    vec3 near2 = 0.5 * (texture2D(tScene, vUv - along / 6.0).rgb + texture2D(tScene, vUv + along / 6.0).rgb);
    vec3 far4 = 0.5 * near2 + 0.25 * (texture2D(tScene, vUv - along * 0.5).rgb + texture2D(tScene, vUv + along * 0.5).rgb);
    float lf = SHOWN(far4);
    c = lf < lo || lf > hi ? near2 : far4;
  }
  #endif
  // ink outlines: relative depth jump to the 4 neighbours (silhouettes only, not creases); fades out by uInkFar metres
  #ifdef INK
  float z0 = viewZ(vUv);
  if (z0 < uInkFar) {
    float zl = viewZ(vUv - vec2(uPx.x, 0.0)), zr = viewZ(vUv + vec2(uPx.x, 0.0)), zd = viewZ(vUv - vec2(0.0, uPx.y)), zu = viewZ(vUv + vec2(0.0, uPx.y));
    float jump = max(max(zl, zr), max(zd, zu)) - z0;                 // only the nearer side of an edge gets the line
    float edge = smoothstep(0.06, 0.16, jump / max(z0, 0.5));
    edge *= 1.0 - smoothstep(uInkFar * 0.45, uInkFar, z0);
    c = mix(c, c * uInkCol, edge * uInk);
  }
  #endif
  #ifdef AO
  {
    // depth-aware upsample of the half-res occlusion; sunlit surfaces take less of it, as it stands for lost sky light
    float z = viewZ(vUv), s = 0.0, w = 0.0;
    for (int i = 0; i < 4; i++) {
      vec2 t = textureLod(tAO, vUv + (vec2(float(i & 1), float(i >> 1)) * 2.0 - 1.0) * uTexel, 0.0).rg;
      float k = max(0.0, 1.0 - abs(t.g - z) / (0.04 * z + 0.05)) + 0.001; s += t.r * k; w += k;
    }
    // Opaque grass writes its occlusion weight into the spare alpha channel.
    // Each blade admits light, even where many of them overlap in depth.
    float ao = mix(1.0, s / w, clamp(surface.a, 0.0, 1.0));
    c *= mix(vec3(ao), vec3(1.0), 0.45 * smoothstep(0.25, 1.1, dot(c, vec3(0.2126, 0.7152, 0.0722)))) * mix(vec3(0.93, 0.96, 1.04), vec3(1.0), ao);
  }
  #endif
  // bloom-lite: blurred mips (trilinear) minus a threshold, added back
  vec3 b = textureLod(tBloom, vUv, 1.0).rgb * 0.45 + textureLod(tBloom, vUv, 3.0).rgb * 0.55; // = full-res mips 3, 5
  // Recover fine texture and broad relief separately. Limit gain near silhouettes
  // and highlights so a bright sky cannot leave black fringes around foliage.
  const vec3 Y = vec3(0.2126, 0.7152, 0.0722);
  #ifndef EDGE
  vec2 dx = vec2(uTexel.x, 0.0), dy = vec2(0.0, uTexel.y);
  vec3 adjacent = (texture2D(tScene,vUv+dx).rgb + texture2D(tScene,vUv-dx).rgb
                 + texture2D(tScene,vUv+dy).rgb + texture2D(tScene,vUv-dy).rgb)*0.25;
  #endif
  float y = dot(c,Y);
  float fine = (y-dot(adjacent,Y))/(y+0.065);
  float relief = (y-dot(b,Y))/(y+0.14);
  float detail = SHARP*fine/(1.0+15.0*fine*fine) + RELIEF*relief/(1.0+3.0*relief*relief);
  c *= 1.0 + detail;
  c += max(b - uThreshold, 0.0) * uBloom;
  // grade (linear, before tone mapping): saturation, split-tone (cool shadows, warm highlights), mild contrast
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = max(mix(vec3(l), c, uSat), 0.0);
  c *= mix(uCool, uWarm, smoothstep(0.03, 0.55, l));
  c = max(vec3(0.0), (c - 0.18) * uContrast + 0.18);
  // vignette
  vec2 d = vUv - 0.5; c *= 1.0 - uVig * smoothstep(0.1, 0.7, dot(d, d) * 2.0);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // low-HP colour drain, on the display-space colour like the CSS saturate() contrast() it replaces
  if (uDesat > 0.0) {
    vec3 o = gl_FragColor.rgb;
    o = clamp(mix(vec3(dot(o, vec3(0.2126, 0.7152, 0.0722))), o, 1.0 - 0.6 * uDesat), 0.0, 1.0);
    gl_FragColor.rgb = clamp((o - 0.5) * (1.0 + 0.08 * uDesat) + 0.5, 0.0, 1.0);
  }
}`;

// Ambient occlusion at half resolution: contact shade where things meet (feet on paving, beams on plaster, stalls on the
// ground). View positions and normals come from the depth buffer; a spiral of taps inside AO_R metres, then a
// depth-aware 4x4 blur. rgb unused, r = light left (1 = open), g = view depth for the blur and the final upsample.
const AO_HEAD = /* glsl */ `
#include <packing>
uniform sampler2D tDepth; uniform vec2 uTexel, uProj; uniform float uNear, uFar; varying vec2 vUv;
float viewZ(vec2 uv) { return -perspectiveDepthToViewZ(textureLod(tDepth, uv, 0.0).r, uNear, uFar); }
vec3 viewP(vec2 uv) { float z = viewZ(uv); return vec3((uv * 2.0 - 1.0) * uProj * z, z); }`;
const AO_FRAG = AO_HEAD + /* glsl */ `
const float AO_R = 0.75; const int N = 14;
void main() {
  vec3 p = viewP(vUv);
  if (p.z > 70.0) { gl_FragColor = vec4(1.0, p.z, 0.0, 1.0); return; }
  // one-sided differences, taking the nearer neighbour on each axis, so silhouettes keep a clean normal
  vec2 ex = vec2(uTexel.x, 0.0), ey = vec2(0.0, uTexel.y);
  vec3 r = viewP(vUv + ex) - p, l = p - viewP(vUv - ex), u = viewP(vUv + ey) - p, d = p - viewP(vUv - ey);
  vec3 n = normalize(cross(abs(u.z) < abs(d.z) ? u : d, abs(r.z) < abs(l.z) ? r : l)); // z grows away from the eye: n faces it
  if (dot(n, p) > 0.0) n = -n;
  float spin = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec2 rad = AO_R / (p.z * uProj) * 0.5; rad *= min(1.0, 0.16 / max(rad.x, rad.y));
  float occ = 0.0;
  for (int i = 0; i < N; i++) {
    float k = (float(i) + 0.5) / float(N), a = spin + float(i) * 2.3999632;
    vec3 v = viewP(vUv + vec2(cos(a), sin(a)) * rad * k) - p;
    float vv = dot(v, v), f = max(0.0, 1.0 - vv / (AO_R * AO_R));
    occ += f * max(0.0, dot(v, n) - 0.012 - 0.0025 * p.z) / sqrt(vv + 0.0004);
  }
  float ao = clamp(1.0 - occ * 4.2 / float(N), 0.0, 1.0);
  gl_FragColor = vec4(mix(ao, 1.0, smoothstep(40.0, 70.0, p.z)), p.z, 0.0, 1.0);
}`;
const AO_BLUR = /* glsl */ `
uniform sampler2D tAO; uniform vec2 uTexel; varying vec2 vUv;
void main() {
  vec2 c = texture2D(tAO, vUv).rg; float s = 0.0, w = 0.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 t = textureLod(tAO, vUv + vec2(float(x), float(y)) * uTexel, 0.0).rg;
    float k = max(0.0, 1.0 - abs(t.g - c.g) / (0.04 * c.g + 0.05)) + 0.0001; s += t.r * k; w += k;
  }
  gl_FragColor = vec4(s / w, c.g, 0.0, 1.0);
}`;

// Quarter-res downsample: 4 bilinear taps = a 4x4 box of the full-res scene.
const DOWN = /* glsl */ `
uniform sampler2D tScene;
uniform vec2 uTexel;
varying vec2 vUv;
// One NaN/Inf pixel would spread through the mips into a large black square: drop it here.
vec3 tap(vec2 o) { vec3 c = texture2D(tScene, vUv + uTexel * o).rgb; return any(isnan(c)) || any(isinf(c)) ? vec3(0.0) : c; }
void main() {
  vec3 c = tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0));
  gl_FragColor = vec4(c * 0.25, 1.0);
}`;

// MSAA samples for the scene target (the canvas' own antialias does not reach a render target).
const MSAA = ((typeof location !== 'undefined' && /[?&]msaa=(\d)/.exec(location.search)) || [])[1]; // forced; otherwise 4 on the full tier, 2 on the middle one, none on tier 0 (edges are smoothed in the final pass). 2x: ~1.3 ms total pass cost at 1280x720 (4x: ~2.2 ms)
// Ink outlines (depth silhouettes) in the post pass: 5 depth taps per pixel. `?ink=1` turns them on.
const INK = (typeof location !== 'undefined' && /[?&]ink=1/.test(location.search));

export function createPost(renderer, ctx = {}) {
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const off = typeof location !== 'undefined' && /[?&]post=0/.test(location.search);
  const capable = !!(renderer.capabilities && renderer.capabilities.isWebGL2);
  const allowed = capable && !off && !ctx.isTouch && !coarse;
  let quality = 'high',
    built = -1,
    ao = null,
    aoB = null,
    aoMat = null,
    blurMat = null,
    rt = null,
    small = null,
    quad = null,
    mat = null,
    down = null,
    scene2 = null,
    cam2 = null;
  const size = new THREE.Vector2();
  let desat = 0,
    cssDesat = 0; // level asked for; level currently written as a CSS filter (fallback path only)

  function setup() {
    if (rt && built === gfx.tier) return;
    if (rt) api.dispose(); // the machine was stepped down: rebuild the targets for the cheaper tier
    built = gfx.tier;
    const full = built === 2,
      defines = {
        SHARP: STYLIZED ? '0.05' : full ? '0.22' : '0.4',
        RELIEF: STYLIZED ? '0.12' : full ? '0.2' : '0.33'
      };
    const edge = built === 0 && MSAA == null;
    if (edge) defines.EDGE = '';
    if (INK) defines.INK = '';
    if (full) defines.AO = '';
    rt = new THREE.WebGLRenderTarget(4, 4, {
      type: THREE.HalfFloatType,
      samples: MSAA != null ? +MSAA : full ? 4 : edge ? 0 : 2,
      generateMipmaps: false,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
    });
    rt.texture.userData.occlusionMask = full;
    if (INK || full) {
      rt.depthTexture = new THREE.DepthTexture(4, 4);
      rt.depthTexture.type = THREE.UnsignedIntType;
    } // for the ink outlines
    small = new THREE.WebGLRenderTarget(4, 4, {
      type: THREE.HalfFloatType,
      generateMipmaps: true,
      depthBuffer: false,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
    });
    down = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: DOWN,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tScene: {
          value: rt.texture
        },
        uTexel: {
          value: new THREE.Vector2()
        }
      }
    });
    mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      depthTest: false,
      depthWrite: false,
      defines,
      uniforms: {
        uTexel: down.uniforms.uTexel,
        tScene: {
          value: rt.texture
        },
        tBloom: {
          value: small.texture
        },
        uBloom: {
          value: 0.13
        },
        uThreshold: {
          value: 0.78
        },
        uSat: {
          value: 1.025
        },
        uVig: {
          value: 0.21
        },
        uContrast: {
          value: 1.015
        }, // toned down 2026-12-10: user "contrast is too much, players sometimes not visible"
        uCool: {
          value: new THREE.Vector3(0.87, 0.99, 1.14)
        },
        uWarm: {
          value: new THREE.Vector3(1.035, 1.015, 0.985)
        },
        tDepth: {
          value: rt.depthTexture
        },
        tAO: {
          value: null
        },
        uInk: {
          value: 0.55
        },
        uInkFar: {
          value: 60
        },
        uInkCol: {
          value: new THREE.Vector3(0.2, 0.16, 0.15)
        },
        uNear: {
          value: 0.1
        },
        uFar: {
          value: 500
        },
        uPx: {
          value: new THREE.Vector2(1 / 4, 1 / 4)
        },
        uDesat: {
          value: desat
        },
      },
    });
    if (full) {
      const o = {
        type: THREE.HalfFloatType,
        format: THREE.RGFormat,
        depthBuffer: false,
        generateMipmaps: false,
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter
      };
      ao = new THREE.WebGLRenderTarget(4, 4, o);
      aoB = new THREE.WebGLRenderTarget(4, 4, o);
      const U = mat.uniforms,
        texel = {
          value: new THREE.Vector2()
        };
      aoMat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: AO_FRAG,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          tDepth: U.tDepth,
          uNear: U.uNear,
          uFar: U.uFar,
          uTexel: texel,
          uProj: {
            value: new THREE.Vector2()
          }
        }
      });
      blurMat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: AO_BLUR,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          tAO: {
            value: ao.texture
          },
          uTexel: texel
        }
      });
      U.tAO.value = aoB.texture;
    }
    if (STYLIZED) styleGrade(mat.uniforms);
    quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    quad.frustumCulled = false;
    scene2 = new THREE.Scene();
    scene2.add(quad);
    cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }

  const api = {
    enabled: true,
    get active() {
      return allowed && api.enabled && quality !== 'low';
    },
    render(scene, camera) {
      if (!api.active) {
        renderer.render(scene, camera);
        return;
      }
      setup();
      renderer.getDrawingBufferSize(size);
      if (rt.width !== size.x || rt.height !== size.y) {
        rt.setSize(size.x, size.y);
        const sw = Math.max(1, Math.round(size.x / 4)),
          sh = Math.max(1, Math.round(size.y / 4));
        small.setSize(sw, sh);
        down.uniforms.uTexel.value.set(1 / size.x, 1 / size.y); // +-1 texel: taps sit between 2x2 texel quads
        if (ao) {
          const w = Math.ceil(size.x / 2),
            h = Math.ceil(size.y / 2);
          ao.setSize(w, h);
          aoB.setSize(w, h);
          aoMat.uniforms.uTexel.value.set(1 / w, 1 / h);
        }
        const ink = Math.max(1.2, size.y / 400); // line half-width in drawing-buffer pixels: ~2.7 px at 1080p
        mat.uniforms.uPx.value.set(ink / size.x, ink / size.y);
      }
      if (camera.isPerspectiveCamera) {
        mat.uniforms.uNear.value = camera.near;
        mat.uniforms.uFar.value = camera.far;
      }
      mat.uniforms.uDesat.value = desat;
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(rt);
      renderer.render(scene, camera);
      quad.material = down;
      renderer.setRenderTarget(small);
      renderer.render(scene2, cam2);
      if (ao) {
        const e = camera.projectionMatrix.elements;
        aoMat.uniforms.uProj.value.set(1 / e[0], 1 / e[5]);
        quad.material = aoMat;
        renderer.setRenderTarget(ao);
        renderer.render(scene2, cam2);
        quad.material = blurMat;
        renderer.setRenderTarget(aoB);
        renderer.render(scene2, cam2);
      }
      quad.material = mat;
      renderer.setRenderTarget(prev);
      renderer.render(scene2, cam2);
    },
    compile(scene, camera) {
      // renderer.compile skips hidden objects; characters culled off-screen and the yard's first-person bow are hidden
      // at that moment and would link on first sight, so show everything for the compile and restore it right after.
      const hidden = [];
      scene.traverse(o => {
        if (!o.visible) {
          hidden.push(o);
          o.visible = true;
        }
      });
      const prev = renderer.getRenderTarget();
      try {
        if (api.active) {
          setup();
          renderer.setRenderTarget(rt);
        }
        renderer.compile(scene, camera);
        // and once more with the dark lights (fx flash light at rest) off: the light count is part of every program's
        // key and the flash toggles that light, so both variants are needed
        const dark = [];
        scene.traverse(o => {
          if (o.isLight && !o.isAmbientLight && o.intensity === 0 && o.visible) dark.push(o);
        });
        if (dark.length) {
          for (const o of dark) o.visible = false;
          renderer.compile(scene, camera);
          for (const o of dark) o.visible = true;
        }
      } finally {
        renderer.setRenderTarget(prev);
        for (const o of hidden) o.visible = false;
      }
    },
    /** compile(), then wait (without blocking) until the graphics driver has finished every program. step(0..1) per poll. */
    async warm(scene, camera, step = async () => {}) {
      this.compile(scene, camera);
      const t0 = performance.now(),
        all = renderer.info.programs || [];
      for (;;) {
        const left = all.filter(p => p.isReady && !p.isReady()).length;
        await step(1 - left / Math.max(1, all.length));
        if (!left || performance.now() - t0 > 8000) return;
        await new Promise(r => setTimeout(r, 30));
      }
    },
    resize( /* w, h, dpr: the target follows the drawing buffer size in render() */ ) {},
    setQuality(q) {
      quality = q === 'low' ? 'low' : 'high';
    },
    /** Low-HP colour drain, 0..1 (already eased by the caller). Cheap to call every frame: the style is only written on change. */
    setDesat(q) {
      desat = q > 0 ? Math.min(1, q) : 0;
      const css = api.active ? 0 : Math.round(desat * 10) / 10; // the pass does it; else CSS filter in 0.1 steps
      if (css === cssDesat) return;
      cssDesat = css;
      const el = renderer.domElement;
      if (!el || !el.style) return;
      el.style.filter = css > 0 ? `saturate(${(1 - 0.6 * css).toFixed(2)}) contrast(${(1 + 0.08 * css).toFixed(2)})` : '';
    },
    uniforms() {
      setup();
      return mat.uniforms;
    },
    material() {
      setup();
      return mat;
    }, // debug: the final-pass ShaderMaterial
    dispose() {
      if (rt) {
        if (rt.depthTexture) rt.depthTexture.dispose();
        rt.dispose();
        small.dispose();
        mat.dispose();
        down.dispose();
        quad.geometry.dispose();
        if (ao) {
          ao.dispose();
          aoB.dispose();
          aoMat.dispose();
          blurMat.dispose();
          ao = null;
        }
        rt = null;
      }
    },
  };
  if (ctx.testMode && typeof window !== 'undefined') window.__post = api;
  return api;
}