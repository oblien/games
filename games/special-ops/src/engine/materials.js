// materials.js: the material library. One cached MeshStandardMaterial per material key and option
// set, configured from the texture sets of engine/textures.js. Geometry is expected to carry UVs in
// metres (engine/geo.js); the textures' own repeat turns metres into repeats, so everything tiles at
// real size.
//
// The standard shader is patched (onBeforeCompile) with a few small blocks, each switched by a
// define, so materials with the same switches share one program:
//   tint mask    material.color (and the vertex colour) tints only where the texture's tint mask
//                says paint or cloth is; rust, bare metal and dirt keep their own colour. On the
//                paintable keys (those with a paint of their own below) the tint is the colour the
//                paint comes out; on the others it multiplies the surface's own colour
//   baked        vertex attributes 'bakeL' (vec3) and 'bakeAO' (float) from world/lightbake.js:
//                albedo * bakeL is added to the outgoing light; ambient and environment light are
//                multiplied by bakeAO
//   detail       a finer layer (normal, tone, occlusion) blended in close up
//   macro        a slow change of tone over tens of metres, from world position, so big floors
//                do not show their repeat (on by default for ground-like keys)
//   wet          puddles: where the slow fields say the ground is low, an upward face goes dark, flat
//                and near-mirror, with a damp rim; the texture's own low places fray the shore
//                (asphalt, concrete, concrete_dark, dirt)
//   one fetch    occlusion, roughness and metalness are read from one sample of the packed map
// If a future three.js renames what the patches hold on to, the library says so once on the console
// and falls back to plain standard materials with the same textures.
//
// Exported API
//   MATERIAL_KEYS                         the surface keys of docs/ARCHITECTURE.md plus 'leather', 'camo_a', 'camo_b'
//   CONTAINER_PAINTS                      { ironwake, northline, tidemark }: '#rrggbb' paint of the yard's three kinds of container
//   DECAL_KEYS                            'hole_metal', 'hole_concrete', 'hole_wood', 'decal_leak', 'decal_stripes', 'decal_number'
//   createMaterialLib(renderer, tex, opts) -> lib
//       tex            the texture library (createTextureLib)
//       opts.detail    default for the detail option (false; cloth keys always get their weave)
//       opts.wetness   0..1 how much water lies about (default 0.4); also lib.setWetness
//   lib.get(key, o) -> THREE.Material     cached by key and options. o:
//       tint           '#rrggbb' | number | THREE.Color: paint or cloth colour (default: the key's own)
//       vertexTint     true: the geometry's 'color' attribute tints through the mask, so any number of
//                      differently painted things share ONE material (geo.paintGeo writes the attribute)
//       baked          true: the geometry carries 'bakeL' and 'bakeAO'
//       detail         true | false: the close-up layer
//       macro          true | false: the slow change of tone
//       wet            number 0..1: this material's own water level instead of the library's
//       normalScale    number: strength of the normal map (0 for panels whose ribs are real geometry)
//       doubleSide     true: both faces drawn
//   lib.surfaceOf(key) -> object          what a builder needs to know without making anything:
//                                         { key, set, tint, tile: [u, v], size, alphaInMap, wet, detail, frames }
//                                         (null for an unknown key)
//   lib.has(key) -> boolean
//   lib.all() -> THREE.Material[]         every material made so far
//   lib.setWetness(level)                 0 dry .. 1 flooded, for every material without its own level
//   lib.patched                           false when the fallback is in use
//   lib.dispose()

import { THREE } from '../three.js';

// ---------------------------------------------------------------- numbers worth changing in one place

const DEFAULT_WETNESS = 0.4;
// Paintable surfaces are authored at this neutral grey where the paint is; a tint is divided by it, so the
// tint colour is the colour the paint comes out.
const PAINT_NEUTRAL = 0.6;
const DETAIL_NEAR = 1.2;      // metres: the detail layer is at full strength up to here
const DETAIL_FAR = 7.0;       // and gone by here
const MACRO_SCALE_A = 1 / 37; // repeats per metre of the two slow fields
const MACRO_SCALE_B = 1 / 11;
const GRATE_ALPHA_TEST = 0.5;
const DECAL_OFFSET = -4;      // polygon offset that keeps a decal off the surface it lies on

// set: texture set; tint: the paint a key has when nobody says otherwise (keys that have one are the
// paintable ones); macro: [tone swing, roughness swing]; wet: the surface can hold puddles.
const KEYS = {
  asphalt: { set: 'asphalt', macro: [0.22, 0.06], wet: true },
  concrete: { set: 'concrete', macro: [0.16, 0.05], wet: true },
  concrete_dark: { set: 'concrete_dark', macro: [0.16, 0.05], wet: true },
  stone: { set: 'stone', tint: '#cdbd9d', macro: [0.12, 0.0] },
  dirt: { set: 'dirt', macro: [0.16, 0.0], wet: true },
  gravel: { set: 'gravel', macro: [0.14, 0.0] },
  metal_painted: { set: 'metal_painted', tint: '#6f767c' },
  metal_bare: { set: 'metal_bare' },
  metal_rust: { set: 'metal_rust', tint: '#66736b' },
  corrugated: { set: 'corrugated', tint: '#7a3b2a', macro: [0.1, 0.04] },
  grate: { set: 'grate', alphaTest: GRATE_ALPHA_TEST, doubleSide: true },
  wood: { set: 'wood' },
  plywood: { set: 'plywood' },
  brick: { set: 'brick', macro: [0.1, 0.0] },
  plaster: { set: 'plaster', tint: '#cfc8b8', macro: [0.07, 0.0] },
  adobe: { set: 'adobe', tint: '#d3c0a0', macro: [0.13, 0.0] },
  sand: { set: 'sand', tint: '#cbb694', macro: [0.15, 0.0], wet: true },
  tile: { set: 'tile', tint: '#d9d6cc' },
  lino: { set: 'lino', tint: '#7f8b82' },
  rubber: { set: 'rubber', tint: '#1e1e20' },
  plastic: { set: 'plastic', tint: '#2b2d30' },
  fabric: { set: 'fabric', tint: '#5b604b' },
  glass: { set: 'glass', tint: '#b4d2ca', glass: true },
  leather: { set: 'leather', tint: '#3c2b1f' },
  camo_a: { set: 'camo_a', detail: true },
  camo_b: { set: 'camo_b', detail: true },
};

const DECALS = {
  hole_metal: { set: 'hole_metal', decal: true },
  hole_concrete: { set: 'hole_concrete', decal: true },
  hole_wood: { set: 'hole_wood', decal: true },
  decal_leak: { set: 'decal_leak', decal: true, roughness: 0.7 },
  decal_stripes: { set: 'decal_stripes', decal: true, roughness: 0.55 },
  decal_number: { set: 'decal_number', decal: true, roughness: 0.6, tint: '#e6e2d6' },
  decal_sign: { set: 'decal_sign', decal: true, roughness: 0.85 },
};

export const MATERIAL_KEYS = Object.keys(KEYS);

// The spec gives these only as seen lit and graded (docs/spec/level_yard2.md 6.1: maroon #5f4d5f in shade and
// #814c5d in sun, green #4b8d7e and #69967f, blue #3b72a3 and #66849d). These are the paints that come out
// close to that under the yard's sun and sky.
export const CONTAINER_PAINTS = { ironwake: '#7a3a4c', northline: '#3f8f79', tidemark: '#33689a' };
export const DECAL_KEYS = Object.keys(DECALS);

// ---------------------------------------------------------------- the shader patches

const VERT_PARS = `
#ifdef SOI_BAKED
	attribute vec3 bakeL;
	attribute float bakeAO;
	varying vec4 vSoiBake;
#endif
#ifdef SOI_WORLD
	varying vec3 vSoiWorld;
#endif
`;

const VERT_MAIN = `
#ifdef SOI_BAKED
	vSoiBake = vec4( bakeL, bakeAO );
#endif
#ifdef SOI_WORLD
	vec4 soiWorldPos = vec4( transformed, 1.0 );
	#ifdef USE_INSTANCING
		soiWorldPos = instanceMatrix * soiWorldPos;
	#endif
	vSoiWorld = ( modelMatrix * soiWorldPos ).xyz;
#endif
`;

const FRAG_PARS = `
#ifdef SOI_BAKED
	varying vec4 vSoiBake;
#endif
#ifdef SOI_WORLD
	varying vec3 vSoiWorld;
	uniform sampler2D soiNoise;
	uniform vec4 soiMacro;
#endif
#ifdef SOI_WET
	uniform float soiWet;
#endif
#ifdef SOI_DETAIL
	uniform sampler2D soiDetailMap;
	uniform vec2 soiDetailRep;
	uniform vec3 soiDetail;
#endif
`;

// Replaces map_fragment and color_fragment: one sample of colour, one of the packed map, the tint
// through its mask, then the slow tone change and the water.
const FRAG_MAP = `
#ifdef USE_MAP
	vec4 soiTexel = texture2D( map, vMapUv );
#else
	vec4 soiTexel = vec4( 1.0 );
#endif
#ifdef USE_ROUGHNESSMAP
	vec4 soiOrm = texture2D( roughnessMap, vRoughnessMapUv );
#else
	vec4 soiOrm = vec4( 1.0, 1.0, 0.0, 1.0 );
#endif
#ifdef SOI_ALPHA_IN_MAP
	float soiMask = soiOrm.a;
	diffuseColor.a *= soiTexel.a;
#else
	float soiMask = soiTexel.a;
#endif
vec3 soiTint = diffuseColor.rgb;
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	soiTint *= vColor.rgb;
#endif
diffuseColor.rgb = soiTexel.rgb * mix( vec3( 1.0 ), soiTint, soiMask );
float soiAO = soiOrm.r;
float soiVary = 0.0;
float soiPuddle = 0.0;
float soiDamp = 0.0;
#ifdef SOI_WORLD
	vec2 soiWp = vSoiWorld.xz + vSoiWorld.y * vec2( 0.731, 0.419 );
	vec4 soiN1 = texture2D( soiNoise, soiWp * soiMacro.x );
	vec4 soiN2 = texture2D( soiNoise, soiWp * soiMacro.y + 0.37 );
	soiVary = soiN1.r + soiN2.g - 1.0;
	diffuseColor.rgb *= 1.0 + soiMacro.z * soiVary;
	#ifdef SOI_WET
		// Where water lies is decided by the lie of the land over metres (the slow fields); the
		// texture's own low places only fray the shore. Only faces that look up hold water.
		float soiFlat = smoothstep( 0.7, 0.95, dot( normalize( vNormal ), ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) );
		soiFlat *= step( 0.001, soiWet );
		float soiPool = soiN1.g * 0.45 + soiN2.b * 0.35 + soiN2.r * 0.14 + soiOrm.a * 0.06;
		float soiShore = mix( 1.0, 0.2, soiWet );
		soiPuddle = smoothstep( soiShore, soiShore + 0.025, soiPool ) * soiFlat;
		soiDamp = smoothstep( soiShore - 0.14, soiShore, soiPool ) * soiFlat;
		diffuseColor.rgb *= 1.0 - 0.3 * soiDamp - 0.2 * soiPuddle;
		soiAO = mix( soiAO, 1.0, soiPuddle );
	#endif
#endif
`;

const FRAG_ROUGH = `
float roughnessFactor = roughness * soiOrm.g;
#ifdef SOI_WORLD
	roughnessFactor = saturate( roughnessFactor * ( 1.0 + soiMacro.w * soiVary ) );
#endif
#ifdef SOI_WET
	roughnessFactor *= 1.0 - 0.3 * soiDamp;
	roughnessFactor = mix( roughnessFactor, 0.04, soiPuddle );
#endif
`;

const FRAG_METAL = `
float metalnessFactor = metalness * soiOrm.b;
`;

// Replaces normal_fragment_maps for tangent-space maps: the same lines as three.js r185, with the
// detail layer added and standing water flattening the result.
const FRAG_NORMAL = `
#ifdef USE_NORMALMAP_TANGENTSPACE
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	#ifdef SOI_DETAIL
		vec4 soiD = texture2D( soiDetailMap, vNormalMapUv * soiDetailRep );
		float soiDF = soiDetail.x * ( 1.0 - smoothstep( soiDetail.y, soiDetail.z, length( vViewPosition ) ) );
		mapN.xy += ( soiD.xy * 2.0 - 1.0 ) * soiDF;
		diffuseColor.rgb *= 1.0 + ( soiD.z - 0.5 ) * 0.6 * soiDF;
		roughnessFactor = saturate( roughnessFactor + ( 0.5 - soiD.z ) * 0.25 * soiDF );
		soiAO *= mix( 1.0, soiD.w, soiDF );
	#endif
	mapN.xy *= 1.0 - soiPuddle;
	normal = normalize( tbn * mapN );
#else
	#include <normal_fragment_maps>
#endif
`;

// After the lights: the baked lamp light, and occlusion on what comes from the sky and the surroundings.
const FRAG_AO = `
#include <aomap_fragment>
#ifdef SOI_BAKED
	reflectedLight.directDiffuse += diffuseColor.rgb * vSoiBake.rgb;
	soiAO *= vSoiBake.a;
#endif
reflectedLight.indirectDiffuse *= soiAO;
#if defined( USE_ENVMAP ) && defined( STANDARD )
	float soiNV = saturate( dot( geometryNormal, geometryViewDir ) );
	reflectedLight.indirectSpecular *= saturate( pow( soiNV + soiAO, exp2( - 16.0 * material.roughness - 1.0 ) ) - 1.0 + soiAO );
#endif
#ifdef USE_CLEARCOAT
	clearcoatSpecularIndirect *= soiAO;
#endif
`;

// Glass: what it reflects must not fade with its transparency. With premultiplied blending the
// colour written is diffuse * alpha + reflection, and the reflection also blocks what is behind.
const FRAG_GLASS = `
#ifdef SOI_GLASS
	float soiSpecA = saturate( max( totalSpecular.r, max( totalSpecular.g, totalSpecular.b ) ) );
	float soiA0 = diffuseColor.a;
	diffuseColor.a = soiA0 + soiSpecA * ( 1.0 - soiA0 );
	outgoingLight = ( totalDiffuse * soiA0 + totalSpecular + totalEmissiveRadiance ) / max( diffuseColor.a, 0.0001 );
#endif
#include <opaque_fragment>
`;

const VERT_ANCHORS = ['#include <common>', '#include <project_vertex>'];
const FRAG_ANCHORS = ['#include <common>', '#include <map_fragment>', '#include <color_fragment>', '#include <roughnessmap_fragment>',
  '#include <metalnessmap_fragment>', '#include <normal_fragment_maps>', '#include <aomap_fragment>', '#include <opaque_fragment>'];
// Names inside three.js's own shader text that the patches use.
const FRAG_NAMES = ['diffuseColor', 'reflectedLight', 'totalDiffuse', 'totalSpecular', 'totalEmissiveRadiance', 'outgoingLight'];
const CHUNK_NAMES = [
  ['normal_fragment_begin', 'tbn'], ['normal_fragment_begin', 'vec3 normal'], ['lights_fragment_begin', 'geometryNormal'],
  ['lights_fragment_begin', 'geometryViewDir'], ['lights_physical_fragment', 'material.roughness'],
  ['normal_fragment_maps', 'vNormalMapUv'], ['color_pars_fragment', 'vColor'], ['begin_vertex', 'transformed'],
];

// Looks at the real shader source of this three.js before trusting the patches to it.
function patchesFit() {
  const lib = THREE.ShaderLib.physical;
  const missing = [];
  for (const a of VERT_ANCHORS) if (!lib.vertexShader.includes(a)) missing.push('vertex ' + a);
  for (const a of FRAG_ANCHORS) if (!lib.fragmentShader.includes(a)) missing.push('fragment ' + a);
  for (const n of FRAG_NAMES) if (!lib.fragmentShader.includes(n)) missing.push('fragment ' + n);
  for (const [chunk, name] of CHUNK_NAMES) {
    if (!(THREE.ShaderChunk[chunk] || '').includes(name)) missing.push(chunk + ' ' + name);
  }
  if (missing.length) console.warn('materials: this three.js does not fit the shader patches (' + missing.join(', ') + '); using plain standard materials');
  return missing.length === 0;
}

function patchShader(shader, uniforms) {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\n' + VERT_PARS)
    .replace('#include <project_vertex>', '#include <project_vertex>\n' + VERT_MAIN);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n' + FRAG_PARS)
    .replace('#include <map_fragment>', FRAG_MAP)
    .replace('#include <color_fragment>', '')
    .replace('#include <roughnessmap_fragment>', FRAG_ROUGH)
    .replace('#include <metalnessmap_fragment>', FRAG_METAL)
    .replace('#include <normal_fragment_maps>', FRAG_NORMAL)
    .replace('#include <aomap_fragment>', FRAG_AO)
    .replace('#include <opaque_fragment>', FRAG_GLASS);
}

// ---------------------------------------------------------------- the library

export function createMaterialLib(renderer, tex, opts = {}) {
  // renderer is part of the agreed signature; nothing here needs it, the texture library holds the GPU side.
  const patched = patchesFit();
  const cache = new Map();
  const tintColor = new THREE.Color();
  const wetness = { value: opts.wetness !== undefined ? opts.wetness : DEFAULT_WETNESS };
  const defaultDetail = !!opts.detail;

  function config(key) {
    return KEYS[key] || DECALS[key] || null;
  }

  function cacheKey(key, o, cfg) {
    const tint = o.tint !== undefined && o.tint !== null ? tintColor.set(o.tint).getHexString() : '';
    const detail = o.detail !== undefined ? !!o.detail : (defaultDetail || !!cfg.detail);
    const macro = o.macro !== undefined ? !!o.macro : !!cfg.macro;
    return [key, tint, o.vertexTint ? 1 : 0, o.baked ? 1 : 0, detail ? 1 : 0, macro ? 1 : 0,
      o.wet !== undefined ? o.wet : '', o.normalScale !== undefined ? o.normalScale : '', o.doubleSide ? 1 : 0].join('|');
  }

  function build(key, o, cfg) {
    const set = tex.get(cfg.set);
    const detailOn = (o.detail !== undefined ? !!o.detail : (defaultDetail || !!cfg.detail)) && !!set.detail && !!set.normalMap;
    const macroOn = o.macro !== undefined ? !!o.macro : !!cfg.macro;
    const wetOn = !!cfg.wet && !!set.wet;
    const mat = new THREE.MeshStandardMaterial({
      map: set.map,
      normalMap: set.normalMap,
      roughnessMap: set.ormMap,
      roughness: set.ormMap ? 1 : (cfg.roughness !== undefined ? cfg.roughness : 0.8),
      metalness: set.ormMap ? 1 : 0,
    });
    mat.name = key;
    // With vertex tinting and no tint asked for, the vertex colour alone is the paint.
    if (o.tint !== undefined && o.tint !== null) mat.color.set(o.tint);
    else if (cfg.tint && !o.vertexTint) mat.color.set(cfg.tint);
    if (cfg.tint && KEYS[key] && patched) mat.color.multiplyScalar(1 / PAINT_NEUTRAL);
    mat.vertexColors = !!o.vertexTint;
    if (o.normalScale !== undefined) mat.normalScale.set(o.normalScale, o.normalScale);
    if (o.doubleSide || cfg.doubleSide) mat.side = THREE.DoubleSide;
    if (cfg.alphaTest) mat.alphaTest = cfg.alphaTest;
    if (cfg.glass) {
      mat.transparent = true;
      mat.premultipliedAlpha = true;
      mat.depthWrite = false;
    }
    if (cfg.decal) {
      mat.transparent = true;
      mat.depthWrite = false;
      mat.polygonOffset = true;
      mat.polygonOffsetFactor = DECAL_OFFSET;
      mat.polygonOffsetUnits = DECAL_OFFSET;
    }
    if (!patched) {
      // The plain way: three.js reads the packed map three times, and the tint multiplies everything.
      if (set.ormMap) {
        mat.metalnessMap = set.ormMap;
        mat.aoMap = set.ormMap;
      }
      if (set.alphaInMap && !cfg.glass && !cfg.decal && !cfg.alphaTest) mat.alphaTest = GRATE_ALPHA_TEST;
      return mat;
    }

    const defines = {};
    const uniforms = {};
    if (set.alphaInMap) defines.SOI_ALPHA_IN_MAP = '';
    if (o.baked) defines.SOI_BAKED = '';
    if (cfg.glass) defines.SOI_GLASS = '';
    if (macroOn || wetOn) {
      defines.SOI_WORLD = '';
      const swing = macroOn ? cfg.macro || [0.12, 0] : [0, 0];
      uniforms.soiNoise = { value: tex.get('noise_macro').map };
      uniforms.soiMacro = { value: new THREE.Vector4(MACRO_SCALE_A, MACRO_SCALE_B, swing[0], swing[1]) };
    }
    if (wetOn) {
      defines.SOI_WET = '';
      uniforms.soiWet = o.wet !== undefined ? { value: o.wet } : wetness;
    }
    if (detailOn) {
      const d = set.detail;
      defines.SOI_DETAIL = '';
      uniforms.soiDetailMap = { value: tex.get(d.name).map };
      uniforms.soiDetailRep = { value: new THREE.Vector2(set.tile[0] / d.tile, set.tile[1] / d.tile) };
      uniforms.soiDetail = { value: new THREE.Vector3(d.strength, DETAIL_NEAR, DETAIL_FAR) };
    }
    mat.defines = Object.assign(mat.defines || {}, defines);
    mat.userData.soi = uniforms;
    mat.onBeforeCompile = (shader) => patchShader(shader, uniforms);
    // The defines above already tell programs apart; this only marks them as patched ones.
    mat.customProgramCacheKey = () => 'soi1';
    return mat;
  }

  function get(key, o = {}) {
    const cfg = config(key);
    if (!cfg) throw new Error('materials: unknown material key "' + key + '"');
    const id = cacheKey(key, o, cfg);
    let mat = cache.get(id);
    if (!mat) {
      mat = build(key, o, cfg);
      cache.set(id, mat);
    }
    return mat;
  }

  function surfaceOf(key) {
    const cfg = config(key);
    if (!cfg) return null;
    return Object.assign({ key, set: cfg.set, tint: cfg.tint || null }, tex.info(cfg.set));
  }

  function dispose() {
    for (const mat of cache.values()) mat.dispose();
    cache.clear();
  }

  return {
    get,
    surfaceOf,
    has: (key) => !!config(key),
    all: () => [...cache.values()],
    setWetness: (level) => {
      wetness.value = Math.max(0, Math.min(1, level));
    },
    patched,
    dispose,
  };
}
