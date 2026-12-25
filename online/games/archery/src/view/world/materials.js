// The few materials that draw every place. Geometry comes baked (tools/world): colours as sqrt(c / 1.5), contact shade in alpha, uv / 16, no normals on flat faces.
import * as THREE from 'three';

const DECODE = 'vColor = vec4( color.rgb * color.rgb * 1.5, color.a );\n#ifdef USE_INSTANCING_COLOR\n  vColor.rgb *= instanceColor;\n#endif';
/** Shared by everything that moves with the wind. sway 0: reduced motion. */
export const CLOCK = { value: 0 };

/** @param {{assets:any, settings:any}} ctx */
export async function createMaterials({ assets, settings }) {
  const sharp = settings.phone ? 2 : 8;
  const tile = (name, srgb = true, repeat = 16) => assets.texture('world/' + name + '.webp', { srgb, repeat, anisotropy: sharp });
  const [stone, stoneN, wood, woodN, roof, roofN, timber, sheet, meadow, meadowN, earth] = await Promise.all([
    tile('limestone'), tile('limestone-n', false), tile('oak'), tile('oak-n', false), tile('slate'), tile('slate-n', false), tile('timber'),
    assets.texture('world/sheet.webp', { srgb: true, anisotropy: sharp }), tile('meadow', true, 1), tile('meadow-n', false, 1), tile('earth', true, 1)]);
  const all = [];

  function paint(material, { fill = 1.1, lift = 0.05, far = 0, key, vertex = (s) => s, fragment = (s) => s, uniforms = {} }) {
    const own = { uFill: { value: new THREE.Vector2(fill, lift) }, uFar: { value: far }, uTime: CLOCK, ...uniforms };
    material.customProgramCacheKey = () => key;
    material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, own);
      s.vertexShader = vertex('uniform float uFar, uTime;\n' + s.vertexShader.replace('#include <color_vertex>', DECODE).replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_FOG\n  vFogDepth = mix( vFogDepth, 20.0 + 0.52 * vFogDepth, uFar );\n#endif'));
      s.fragmentShader = fragment('uniform vec2 uFill;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * uFill.x + uFill.y * material.diffuseColor * vec3( 1.0, 0.92, 0.8 );
  reflectedLight.indirectDiffuse *= vColor.a * vColor.a;
  reflectedLight.directDiffuse *= mix( 1.0, vColor.a, 0.45 );`));
    };
    material.userData.uniforms = own;
    all.push(material);
    return material;
  }
  const lambert = (o) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
  const tiled = (map, normalMap, scale, o) => paint(lambert({ map, normalMap, normalScale: new THREE.Vector2(scale, scale), flatShading: true }), { key: 'tiled', ...o });
  const leafy = (s) => s.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''));
  const cards = () => lambert({ map: sheet, alphaTest: 0.34, side: THREE.DoubleSide });
  const near = {
    stone: tiled(stone, stoneN, 0.55, { fill: 1.24, lift: 0.09 }), wood: tiled(wood, woodN, 0.6, { fill: 1.12, lift: 0.05 }), roof: tiled(roof, roofN, 0.57, { fill: 1.14, lift: 0.04 }),
    timber: tiled(timber, woodN, 0, { fill: 1.2, lift: 0.07 }), plain: paint(lambert({ flatShading: true }), { key: 'plain', fill: 1.2, lift: 0.06 }),
    cards: paint(cards(), { key: 'cards', fill: 1.2, lift: 0.08, fragment: leafy }),
    smooth: paint(lambert({}), { key: 'smooth', fill: 1.2, lift: 0.06 }),
  };
  const far = {
    stone: tiled(stone, stoneN, 0.4, { fill: 1.3, lift: 0.1, far: 1 }), roof: tiled(roof, roofN, 0.4, { fill: 1.2, lift: 0.06, far: 1 }), wood: tiled(wood, woodN, 0.4, { fill: 1.2, far: 1 }),
    plain: paint(lambert({ flatShading: true }), { key: 'plain', fill: 1.25, lift: 0.08, far: 1 }), cards: paint(cards(), { key: 'cards', fill: 1.3, lift: 0.14, far: 1, fragment: leafy }), timber: tiled(timber, woodN, 0, { fill: 1.2, far: 1 }),
  };
  // Leaves lean with the wind; light goes through the crown. (_flex: 0 at the wood, 1 at the tips)
  const trees = paint(cards(), {
    key: 'trees', fill: 1, lift: 0.27, uniforms: { uWind: { value: settings.reducedMotion ? 0 : 1 } },
    vertex: (s) => ('attribute float _flex; uniform float uWind;\n' + s).replace('#include <begin_vertex>', `#include <begin_vertex>
  #ifdef USE_INSTANCING
  float phase = dot( instanceMatrix[ 3 ].xz + position.xz, vec2( 0.61, 0.32 ) ) - uTime * 1.72;
  transformed.xz += vec2( 0.05, 0.022 ) * _flex * uWind * ( sin( phase ) + 0.36 * sin( phase * 2.4 + position.y * 3.0 ) );
  transformed.xz += vec2( 0.012, 0.005 ) * position.y * uWind * sin( uTime * 0.7 + instanceMatrix[ 3 ].x );
  #endif`),
    fragment: (s) => leafy(s).replace('reflectedLight.directDiffuse *= mix( 1.0, vColor.a, 0.45 );', 'reflectedLight.directDiffuse *= vec3( 0.80, 0.83, 0.90 );\n  reflectedLight.indirectDiffuse += vec3( 0.012, 0.018, 0.020 );'),
  });
  const shadowOnly = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  all.push(shadowOnly);

  /** Meadow, trodden earth and paving from one mask picture per place. */
  function ground(mask, area) {
    mask.wrapS = mask.wrapT = THREE.ClampToEdgeWrapping;
    return paint(lambert({ map: meadow, normalMap: meadowN, normalScale: new THREE.Vector2(0.5, 0.5), flatShading: true }), {
      key: 'ground', fill: 1.12, lift: 0.03, uniforms: { uMask: { value: mask }, uArea: { value: new THREE.Vector3(area.x, area.z, 1 / area.size) }, uSoil: { value: earth }, uStone: { value: stone } },
      vertex: (s) => ('varying vec2 vSite;\n' + s).replace('#include <uv_vertex>', '#include <uv_vertex>\n  vSite = ( modelMatrix * vec4( position, 1.0 ) ).xz; vMapUv = vSite * 0.49; vNormalMapUv = vMapUv;'),
      fragment: (s) => ('varying vec2 vSite; uniform sampler2D uMask, uSoil, uStone; uniform vec3 uArea;\n' + s).replace('#include <map_fragment>', `
  vec3 land = texture2D( uMask, vec2( vSite.x - uArea.x, uArea.y - vSite.y ) * uArea.z + 0.5 ).rgb;
  float dry = smoothstep( 0.31, 0.61, texture2D( map, mat2( 0.22, 0.13, -0.13, 0.22 ) * vMapUv ).g );
  vec3 lawn = texture2D( map, vMapUv ).rgb * mix( vec3( 0.60, 0.50, 1.3 ), vec3( 1.02, 0.70, 1.25 ), dry );
  vec3 soil = texture2D( uSoil, vSite * 0.27 ).rgb;
  float track = smoothstep( 0.23, 0.86, land.r + clamp( ( soil.g - texture2D( map, vSite * 0.43 ).g ) * 1.35, -0.22, 0.21 ) );
  lawn = mix( lawn, soil * vec3( 0.96, 0.87, 0.79 ), track );
  vec3 slab = texture2D( uStone, vSite * vec2( 0.42, 0.55 ) ).rgb * vec3( 0.86, 0.85, 0.84 );
  float pave = smoothstep( 0.32, 0.62, land.b + ( slab.r - 0.42 ) * 0.7 );
  diffuseColor.rgb = mix( lawn, slab, pave ) * ( 1.0 - land.g * vec3( 0.62, 0.57, 0.46 ) );`),
    });
  }
  return { near, far, trees, shadowOnly, ground, sheet, meadow, paint, lambert, leafy, dispose() { for (const m of all) m.dispose(); } };
}
