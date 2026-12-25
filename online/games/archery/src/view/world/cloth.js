// Flags that wave in the vertex shader, and the living fire of the braziers. One draw each.
import * as THREE from 'three';
import { CLOCK } from './materials.js';

const FLY = 1.92, HOIST = 1.12, FOLDS = 16;
/** Sheet cells flag0 (blue), flag1 (red), flag2 (king), see tools/world/geo.mjs. */
const cell = (k) => [(1792 + 1.5) / 2048, 1 - (448 + 149 * (k + 1) - 1.5) / 1024, 253 / 2048, 146 / 1024];

/** @param {{x:number,y:number,z:number,yaw:number,cloth:0|1|2,size?:number}[]} list y: middle of the hoist @param {any} M materials */
export function createFlags(M, list, { calm = false } = {}) {
  const plane = new THREE.PlaneGeometry(1, 1, FOLDS, 1).translate(0.5, 0, 0), g = new THREE.InstancedBufferGeometry(), n = list.length;
  g.index = plane.index;
  g.setAttribute('position', plane.attributes.position);
  g.setAttribute('normal', plane.attributes.normal);
  g.setAttribute('uv', plane.attributes.uv);
  g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((f) => [f.x, f.y, f.z, f.yaw])), 4));
  g.setAttribute('sheet', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((f) => cell(f.cloth))), 4));
  const wave = new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((f, i) => [f.x * 1.7 + f.z * 0.8, f.size ?? 1, 1, i])), 4);
  g.setAttribute('wave', wave);
  g.instanceCount = n;
  const material = new THREE.MeshLambertMaterial({ map: M.sheet, alphaTest: 0.4, side: THREE.DoubleSide });
  material.customProgramCacheKey = () => 'flag';
  material.onBeforeCompile = (s) => {
    s.uniforms.uTime = CLOCK;
    s.vertexShader = ('attribute vec4 at, sheet, wave; uniform float uTime;\n' + s.vertexShader)
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n  vMapUv = sheet.xy + uv * sheet.zw;')
      .replace('#include <beginnormal_vertex>', `
  // fixed length strips, bent one after the other: ripples never stretch the picture
  float beat = uTime * ${calm ? '0.6' : '( 2.6 + 1.3 * wave.z )'} + wave.x, turn = 0.0, sag = 0.0; vec3 run = vec3( 0.035, 0.0, 0.0 );
  for ( int i = 1; i <= ${FOLDS}; i ++ ) {
    float u = float( i ) / ${FOLDS}.0;
    if ( u > position.x + 0.001 ) break;
    turn = ( 0.30 + 0.16 * wave.z ) * sin( beat - 7.0 * u ) + 0.15 * u * sin( beat * 1.45 - 11.0 * u );
    sag = 0.13 - 0.045 * wave.z + 0.105 * u + 0.095 * u * cos( beat - 5.0 * u );
    run += ${(FLY / FOLDS).toFixed(5)} * vec3( cos( turn ) * cos( sag ), - sin( sag ), sin( turn ) * cos( sag ) );
  }
  float ca = cos( at.w ), sa = sin( at.w );
  vec3 objectNormal = vec3( - sin( turn ), 0.0, cos( turn ) );
  objectNormal = vec3( ca * objectNormal.x + sa * objectNormal.z, 0.0, - sa * objectNormal.x + ca * objectNormal.z );`)
      .replace('#include <begin_vertex>', `
  vec3 transformed = run + vec3( 0.0, position.y * ${HOIST}, 0.0 );
  transformed = at.xyz + wave.y * vec3( ca * transformed.x + sa * transformed.z, transformed.y, - sa * transformed.x + ca * transformed.z );`);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n  reflectedLight.indirectDiffuse *= 1.35;\n  reflectedLight.directDiffuse += material.diffuseColor * directionalLights[ 0 ].color * 0.07;');
  };
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.name = 'flags';
  return {
    mesh,
    /** How hard the flags of one cloth wave: 1 calm, 2.2 a storm of cheering. */
    stir(cloth, k) {
      let changed = false;
      list.forEach((f, i) => { if (f.cloth === cloth && Math.abs(wave.getZ(i) - k) > 0.01) wave.setZ(i, k), (changed = true); });
      if (changed) wave.needsUpdate = true;
    },
    dispose() { g.dispose(); material.dispose(); mesh.removeFromParent(); },
  };
}

/** Upright cards that turn to the viewer, a rising noise field cut into tongues. spots: [x, z, y, size] */
export function createFlames(spots, { calm = false } = {}) {
  const g = new THREE.InstancedBufferGeometry(), card = new THREE.PlaneGeometry(1, 1.3).translate(0, 0.6, 0);
  g.index = card.index;
  g.setAttribute('position', card.attributes.position);
  g.setAttribute('uv', card.attributes.uv);
  g.setAttribute('spot', new THREE.InstancedBufferAttribute(new Float32Array(spots.flatMap(([x, z, y = 1.02, s = 1]) => [x, y, z, s])), 4));
  g.instanceCount = spots.length;
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: CLOCK }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 spot; varying vec2 st; varying float seed;
void main() {
  st = uv; seed = spot.x * 1.7 + spot.z * 3.1;
  vec2 to = normalize( cameraPosition.xz - spot.xz + vec2( 1e-4 ) );
  gl_Position = projectionMatrix * viewMatrix * vec4( spot.xyz + ( vec3( to.y, 0., -to.x ) * position.x + vec3( 0., position.y, 0. ) + vec3( to.x, 0., to.y ) * .12 ) * spot.w, 1. );
}`,
    fragmentShader: `uniform float uTime; varying vec2 st; varying float seed;
float h2( vec2 p ) { vec3 q = fract( p.xyx * vec3( .1031, .1030, .0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f *= f * ( 3. - 2. * f ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + 1. ), f.x ), f.y ); }
void main() {
  float t = uTime * ${calm ? '.25' : '1.'} + seed, y = st.y, x = ( st.x - .5 ) * 2.;
  x += ( .20 * sin( 5. * y - 3.1 * t ) + .10 * sin( 11. * y - 5.7 * t ) ) * y;
  float eddy = .62 * n2( vec2( x * 2.6 + seed, y * 3.0 - t * 2.3 ) ) + .38 * n2( vec2( x * 5.6, y * 6.2 - t * 3.9 + seed ) );
  float body = sin( 3.1416 * pow( clamp( y * .94 + .06, 0., 1. ), .56 ) ) * .62;
  float heat = ( body - abs( x ) ) * 1.9 + ( eddy - .56 ) * ( .65 + 1.5 * y ) - .20 * y;
  heat *= smoothstep( 0., .05, y );
  vec3 c = mix( vec3( .95, .10, .01 ), vec3( 1.9, .52, .03 ), smoothstep( .02, .22, heat ) );
  c = mix( c, vec3( 2.3, 1.15, .14 ), smoothstep( .24, .60, heat ) );
  c = mix( c, vec3( 2.7, 2.0, .75 ), smoothstep( .56, 1.0, heat ) );
  float a = smoothstep( .0, .10, heat ), glow = .16 * exp( -5. * ( x * x + ( y - .33 ) * ( y - .33 ) * 5. ) ), sparks = 0.;
  for ( int i = 0; i < 4; i ++ ) { float k = float( i ), age = fract( t * ( .33 + .05 * k ) + k * .37 );
    vec2 d = ( vec2( ( st.x - .5 ) * 2., y ) - vec2( .62 * ( h2( vec2( k, seed + floor( t * ( .33 + .05 * k ) + k * .37 ) ) ) - .5 ) + .12 * sin( 9. * age + k ), .3 + .68 * age ) ) * vec2( 1., 1.55 );
    sparks += ( 1. - age ) * smoothstep( .026, .008, length( d ) ); }
  gl_FragColor = vec4( c * a + vec3( 1., .42, .10 ) * glow * ( 1. - a ) + vec3( 2.6, 1.3, .35 ) * sparks, a * .94 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 20;
  mesh.name = 'flames';
  return { mesh, dispose() { g.dispose(); material.dispose(); mesh.removeFromParent(); } };
}
