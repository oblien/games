// Paint and light of the island. A handful of materials that all share one set of uniforms:
//   solid   everything that stands around (boxes, trees, rocks, cars, dragons), also skinned and instanced
//   land    the old island and the Dragon Lands: painted ground with paths, wet sand and brush strokes
//   county  the coast: fields and the asphalt loops, drawn per pixel
//   leaf    leaves, petals and flowers as points
// The first three are standard Lambert materials of three: sun shadows, hemisphere light and skinning come for free. Colours are linear, post may be on.
import * as T from 'three';
import { noiseTexture, patchMaterial } from '../../../../shared/gfx.js';
import { terrain, road } from '../rules/island.js';

export const AREA = 432; // metres covered by the two ground textures, centred on the island
const SHADE = 1024, BED = 512;

/** GLSL that every painted surface shares. */
const HEAD = /* glsl */ `
  uniform sampler2D uShade, uBed, uGrain;
  uniform vec3 uSunDir, uHaze, uHazeSun, uLampTint, breathColor, uFocus;
  uniform vec4 uAir, lamps, breathGlow;
  uniform float night, time;
  vec3 toLinear(vec3 c){ return c * (c * (c * .305306 + .682171) + .012523); }
  vec4 hazeAt(vec3 at){
    vec3 v = at - cameraPosition; float d = length(v), x = max(0., d - uAir.x) / uAir.y;
    float f = (1. - exp(-2.1 * x * x - .28 * x)) * uAir.z;
    // Low ground collects mist, high places stay clear.
    f *= mix(1., .62, smoothstep(6., 46., at.y));
    float s = max(0., dot(v / max(d, .01), uSunDir));
    return vec4(mix(uHaze, uHazeSun, s * s * s * .85), clamp(f, 0., 1.));
  }`;

const SURFACE = /* glsl */ `
  varying vec4 vInk; varying vec3 vAt;` + HEAD;

const LIGHT = /* glsl */ `
  vec2 pool = texture2D(uShade, vAt.xz / ${AREA}. + .5).rg;
  float walk = distance(vAt.xz, uFocus.xy);
  #ifdef GROUND
    // Beyond the real shadow map the painted one takes over. Close by it only darkens the foot of things.
    float beyond = smoothstep(uFocus.z * .72, uFocus.z, walk);
    outgoingLight -= reflectedLight.directDiffuse * (1. - pool.r) * beyond * .9;
    outgoingLight -= reflectedLight.indirectDiffuse * (1. - pool.r) * .5;
  #endif
  if (night > .01) {
    float reach = pool.g * smoothstep(15., 8., vAt.y);
    outgoingLight += diffuseColor.rgb * uLampTint * reach * night * 1.5;
    vec2 o = vAt.xz - lamps.xy; float d = dot(o, lamps.zw);
    if (d > 1.9 && d < 34.) {
      float across = abs(dot(o, vec2(-lamps.w, lamps.z)));
      float spot = 1. - smoothstep(.1, 1., abs(across - .76 - .07 * d) / (.44 + .254 * d));
      outgoingLight += night * spot * smoothstep(1.9, 2.8, d) * (1. - smoothstep(6., 34., d)) * (diffuseColor.rgb * 1.1 + .05) * vec3(1., .86, .6);
    }
  }
  #ifndef GROUND
    float shine = 1. - vInk.w;
    if (shine > .02) {
      float neon = step(.8, shine);
      outgoingLight = mix(outgoingLight, diffuseColor.rgb * mix(uLampTint * 2.6, vec3(1.5), neon), mix(min(1., shine * 2.3) * night, 1., neon));
    }
  #endif
  if (breathGlow.w > 0.) {
    vec3 o = vAt - breathGlow.xyz;
    outgoingLight += breathColor * breathGlow.w * max(0., 1. - dot(o, o) * .006) * (.25 + diffuseColor.rgb);
  }`;

const FINAL = 'vec4 veil = hazeAt(vAt); gl_FragColor.rgb = mix(gl_FragColor.rgb, veil.rgb, veil.a);';

const LAND = /* glsl */ `
  vec2 p = vAt.xz;
  vec3 c = toLinear(vInk.rgb);
  vec4 a = texture2D(uGrain, p * .031), b = texture2D(uGrain, p * .17 + .3), f = texture2D(uGrain, p * .61);
  // Brush strokes: broad and soft, then a finer hatch.
  c *= .8 + .26 * a.r + .22 * b.g;
  c = mix(c, c * vec3(1.16, 1.08, .74), smoothstep(.45, .8, a.g));
  c *= .93 + .14 * f.g;
  #ifdef HOME
    float r = texture2D(uBed, p / ${AREA}. + .5).g * 5. - 1. + (b.r - .5) * .7 + (f.g - .5) * .3;
    float dry = smoothstep(.25, .6, vAt.y);
    float trail = (1. - smoothstep(.72, 1.02, r)) * dry;
    vec3 sand = mix(vec3(.80, .49, .235), vec3(.93, .66, .36), b.g) * (.84 + .3 * f.r);
    c = mix(c, c * vec3(.62, .7, .56), (1. - smoothstep(.95, 1.5, r)) * dry * .75);
    c = mix(c, sand, trail);
  #endif
  // Wet sand at the water line, blue-green depths below it.
  float wet = 1. - smoothstep(.02, .3, vAt.y + (b.g - .5) * .16);
  c = mix(c, c * vec3(.66, .6, .56), wet * .8);
  c = mix(c, vec3(.02, .22, .24), 1. - smoothstep(-2.4, -.15, vAt.y));
  diffuseColor.rgb = c;`;

const COUNTY = /* glsl */ `
  vec2 p = vAt.xz; vec3 l = vLane;
  float r = length(p), angle = atan(p.x, p.y);
  float loop = min(abs(l.x), abs(l.y)), spur = min(l.z, max(abs(p.x + 2.), max(68. - p.y, p.y - 89.))), dist = min(loop, spur);
  vec4 a = texture2D(uGrain, p * .027), b = texture2D(uGrain, p * .15 + .3), f = texture2D(uGrain, p * .57);
  float d = (a.r - .5) * .5 + (b.g - .5) * .28;
  float v = .45 + .23 * sin(p.x * .055 + p.y * .062) + .12 * sin(p.y * .38);
  vec3 field = mix(vec3(.052, .30, .085), vec3(.70, .72, .135), clamp(v + d - .1, 0., 1.));
  field = mix(field, vec3(.86, .36, .055), .62 * smoothstep(0., .55, cos(angle * 4. - 3.3)) * (.6 + a.g * .7));
  field = mix(field, vec3(.035, .27, .175), .42 * smoothstep(.22, .96, -sin(angle * 3.)));
  // Mown stripes on the fields.
  field *= .93 + .1 * smoothstep(-.25, .25, sin(p.x * .62 + p.y * .38 + a.r * 5.)) + .16 * (f.g - .5);
  field = mix(field, mix(vec3(.30, .155, .105), vec3(.46, .27, .17), f.g), smoothstep(.16, .5, 1. - vSlope));
  field = mix(mix(vec3(.82, .56, .25), vec3(.98, .74, .40), b.g), field, smoothstep(.35, 1.5, vAt.y + (b.g - .5) * .7));
  float inside = 1. - smoothstep(4.62, 4.82, dist), center = 1. - smoothstep(.05, .14, dist);
  float mark = step(0., sin(angle * (abs(l.x) < abs(l.y) ? 116. : 80.)));
  if (spur < loop) mark = step(0., sin(r * .88));
  float edge = 1. - smoothstep(.055, .13, abs(dist - 4.12));
  float fade = smoothstep(4.66, 6., max(loop, spur)) * (1. - smoothstep(60., 130., distance(vAt, cameraPosition)));
  vec3 tar = mix(vec3(.155, .13, .155), vec3(.085, .076, .105), .4 + .4 * cos(dist * 3.2)) * (.8 + .5 * f.g);
  tar = mix(tar, tar * .55 + vec3(.0, .015, .03), uWet * .8);
  tar = mix(tar, vec3(1., .56, .11), mark * center * fade);
  tar = mix(tar, vec3(.95, .88, .72), edge * fade * .9);
  vec3 gravel = mix(vec3(.80, .49, .20) * (.75 + .5 * f.g), field, smoothstep(5.05, 6.1, dist + d * 2.));
  vec3 c = mix(gravel, tar, inside);
  float wet = 1. - smoothstep(.02, .3, vAt.y + (b.g - .5) * .16);
  c = mix(c, c * vec3(.66, .6, .56), wet * .8);
  c = mix(c, vec3(.02, .22, .24), 1. - smoothstep(-2.4, -.15, vAt.y));
  diffuseColor.rgb = c;`;

/** Which share of the leaves a tree shows at a distance. The shader makes the remaining ones larger. */
export const leafShare = (d, density = 1) => {
  const x = Math.min(1, Math.max(0, (d - 12) / 88));
  return density * (1 - 0.84 * x * x * (3 - 2 * x));
};

export function lighting() {
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
  let ctx = null;
  if (canvas) {
    canvas.width = canvas.height = SHADE;
    ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f00';
    ctx.fillRect(0, 0, SHADE, SHADE);
    ctx.setTransform(SHADE / AREA, 0, 0, SHADE / AREA, SHADE / 2, SHADE / 2);
  }
  const shade = canvas ? new T.CanvasTexture(canvas) : new T.Texture();
  shade.flipY = false;
  shade.generateMipmaps = false;
  shade.minFilter = shade.magFilter = T.LinearFilter;
  function spot(x, z, rx, rz, turn, stops, mode) {
    if (!ctx || Math.hypot(x, z) > AREA) return;
    ctx.save();
    ctx.globalCompositeOperation = mode;
    ctx.translate(x, z);
    ctx.rotate(turn);
    ctx.scale(rx, rz);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [at, c] of stops) g.addColorStop(at, c);
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  // Soft dark patch under a thing: contact close by, its whole shadow far away.
  const shadow = (x, z, rx, rz = rx, alpha = 0.7, turn = 0) => {
    spot(x, z, rx, rz, turn, [[0, `rgba(0,0,0,${alpha})`], [0.55, `rgba(0,0,0,${alpha * 0.7})`], [1, 'rgba(0,0,0,0)']], 'source-over');
    shade.dirty = true;
  };
  /** Warm light on the ground at night. */
  const lamp = (x, z, r = 6, power = 0.9) => {
    spot(x, z, r, r, 0, [[0, `rgba(0,${Math.round(255 * power)},0,1)`], [0.35, `rgba(0,${Math.round(120 * power)},0,1)`], [1, 'rgba(0,0,0,1)']], 'lighter');
    shade.dirty = true;
  };

  // Height of the sea bed and distance to the footpaths. Filled in slices by bake().
  const bytes = new Uint8Array(BED * BED * 2), bed = new T.DataTexture(bytes, BED, BED, T.RGFormat);
  bed.minFilter = bed.magFilter = T.LinearFilter;
  bed.unpackAlignment = 1;
  function* bake() {
    for (let j = 0; j < BED; j++) {
      const z = ((j + 0.5) / BED - 0.5) * AREA;
      for (let i = 0; i < BED; i++) {
        const x = ((i + 0.5) / BED - 0.5) * AREA, r = Math.hypot(x, z), k = (j * BED + i) * 2;
        bytes[k] = r > 206 ? 0 : Math.min(255, Math.max(0, (terrain(x, z) + 4) * 31.875));
        bytes[k + 1] = r > 66 ? 255 : Math.min(255, Math.max(0, (road(x, z) + 1) * 51));
      }
      if (j % 8 === 7) yield;
    }
    bed.needsUpdate = true;
  }

  const uniforms = {
    lamps: { value: new T.Vector4() },
    breathGlow: { value: new T.Vector4() },
    breathColor: { value: new T.Vector3() },
    aurora: { value: 0 },
    time: { value: 0 },
    pixelScale: { value: 700 },
    lightAll: { value: 0 },
    night: { value: 0 },
    uShade: { value: shade },
    uBed: { value: bed },
    uGrain: { value: noiseTexture() },
    uSunDir: { value: new T.Vector3(-0.5, 0.4, -0.8).normalize() },
    uSun: { value: new T.Color(1, 0.9, 0.7) }, // colour times strength over pi, for shaders without three's lights
    uSkyLight: { value: new T.Color(0.4, 0.5, 0.7) },
    uSoilLight: { value: new T.Color(0.3, 0.3, 0.2) },
    uHaze: { value: new T.Color(0.6, 0.8, 0.9) },
    uHazeSun: { value: new T.Color(1, 0.8, 0.6) },
    uLampTint: { value: new T.Color(1, 0.55, 0.2) },
    uAir: { value: new T.Vector4(60, 320, 0.96, 0) }, // clear distance, depth, strength
    uFocus: { value: new T.Vector3(0, 0, 35) }, // x, z of the player, radius of the real shadows
    uWind: { value: new T.Vector3(0.6, 0.8, 1) },
    uWet: { value: 0 },
    uLeaf: { value: 1 }, // share of leaves the quality level allows
    uFlash: { value: 0 }, // the lighthouse makes all grass flash
  };

  function surface(kind, defines, color, extra = {}) {
    const m = new T.MeshLambertMaterial({ side: T.DoubleSide, fog: false });
    m.name = 'island ' + kind;
    m.defines = { ...m.defines, ...defines };
    patchMaterial(m, 'island-' + kind, {
      uniforms,
      vertexHead: 'attribute vec4 ink; varying vec4 vInk; varying vec3 vAt;' + (extra.vertexHead ?? ''),
      world: 'vInk = ink; vAt = gfxWorld.xyz;' + (extra.world ?? ''),
      fragmentHead: SURFACE + (extra.fragmentHead ?? ''),
      color,
      light: LIGHT,
      final: FINAL,
    });
    return m;
  }
  const solid = surface('solid', {}, 'diffuseColor.rgb = toLinear(vInk.rgb);');
  const land = surface('land', { GROUND: 1, HOME: 1 }, LAND);
  const north = surface('north', { GROUND: 1 }, LAND);
  const county = surface('county', { GROUND: 1 }, COUNTY, {
    vertexHead: 'attribute vec3 lane; varying vec3 vLane; varying float vSlope;',
    world: 'vLane = lane; vSlope = normal.y;',
    fragmentHead: 'varying vec3 vLane; varying float vSlope; uniform float uWet;',
  });

  const leaf = new T.ShaderMaterial({
    name: 'island leaf',
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec4 ink;
      uniform vec3 uSun, uSkyLight, uSoilLight, uWind; uniform float pixelScale, uLeaf;
      varying vec4 vPaint; varying vec3 vVeil; varying vec2 vTurn;
      ${HEAD}
      void main(){
        vec3 at = (modelMatrix * vec4(position, 1.)).xyz;
        float rank = normal.w * .5 + .5;
        float t = time * uWind.z;
        at.x += (.05 * sin(1.4 * t + at.x * .83 + at.z * .41) + .03 * sin(4.1 * t + rank * 40.)) * uWind.z;
        at.z += (.04 * cos(t + at.y + at.x) + .025 * cos(3.7 * t + rank * 50.)) * uWind.z;
        vec4 mv = viewMatrix * vec4(at, 1.);
        float d = -mv.z, far = distance(at, cameraPosition), x = clamp((far - 12.) / 88., 0., 1.);
        float keep = (1. - .84 * x * x * (3. - 2. * x)) * uLeaf;
        vec3 n = normalize(normal.xyz), c = toLinear(ink.rgb);
        float sun = dot(n, uSunDir) * .62 + .38;
        // Light shines through petals when you look towards the sun.
        float through = pow(max(0., dot(normalize(at - cameraPosition), uSunDir)), 5.);
        vec3 lit = mix(uSoilLight, uSkyLight, n.y * .5 + .5) * 1.12 + uSun * (max(0., sun) * .98 + through * .55);
        vec2 pool = texture2D(uShade, at.xz / ${AREA}. + .5).rg;
        lit += uLampTint * pool.g * night * smoothstep(13., 5., at.y) * 1.3;
        vPaint = vec4(c * lit, 1.);
        if (breathGlow.w > 0.) { vec3 o = at - breathGlow.xyz; vPaint.rgb += breathColor * breathGlow.w * max(0., 1. - dot(o, o) * .006) * .5; }
        vec4 veil = hazeAt(at);
        vVeil = veil.rgb; vPaint.a = veil.a;
        float a = rank * 40.; vTurn = vec2(cos(a), sin(a));
        gl_Position = projectionMatrix * mv;
        float size = ink.w * .8 * (.78 + .22 / sqrt(max(keep, .05)) * 1.9) * smoothstep(keep, keep - .05, rank * .98);
        gl_PointSize = d < .9 ? 0. : clamp(pixelScale * size / max(.1, d), .8, 70.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec4 vPaint; varying vec3 vVeil; varying vec2 vTurn;
      void main(){
        vec2 q = gl_PointCoord - .5;
        vec2 p = vec2(q.x * vTurn.x - q.y * vTurn.y, q.x * vTurn.y + q.y * vTurn.x);
        // A rounded leaf with one tip.
        float r = dot(p, p);
        if (r > .235 || abs(p.x + p.y) > .47) discard;
        vec3 c = vPaint.rgb * (1.1 - q.y * .34);
        gl_FragColor = vec4(mix(c, vVeil, vPaint.a), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return {
    uniforms, shadow, lamp, land, north, county, leaf, solid, flat: solid, bake,
    /** Send new dark patches and lamps to the graphics card. */
    flush() {
      if (!shade.dirty) return;
      shade.dirty = false;
      shade.needsUpdate = true;
    },
    dispose() {
      for (const m of [solid, land, north, county, leaf]) m.dispose();
      shade.dispose();
      bed.dispose();
    },
  };
}
