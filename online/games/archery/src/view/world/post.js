// Last pass on desktop: glow around bright spots, contact shade where things meet, a little relief, then the tone curve (which carries the grade).
// Phones draw straight to the screen and never come here.
import * as THREE from 'three';

const VERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;
const DEPTH = `
#include <packing>
uniform highp sampler2D tDepth; uniform float uNear, uFar;
float viewZ( vec2 uv ) { return - perspectiveDepthToViewZ( textureLod( tDepth, uv, 0.0 ).r, uNear, uFar ); }`;

const FINAL = `
uniform sampler2D tScene, tBloom, tAO; uniform vec2 uTexel; varying vec2 vUv;
#ifdef OCCLUSION
${DEPTH}
#endif
const vec3 Y = vec3( 0.2126, 0.7152, 0.0722 );
void main() {
  vec4 surface = texture2D( tScene, vUv );
  vec3 c = surface.rgb;
  #ifdef SMOOTH
  // no multisampling on weak chips: find which way an edge runs and blend along it
  #define SHOWN( q ) ( dot( q, vec3( 0.299, 0.587, 0.114 ) ) / ( 0.35 + dot( q, vec3( 0.299, 0.587, 0.114 ) ) ) )
  vec3 nw = texture2D( tScene, vUv + uTexel * vec2( -0.75, 0.75 ) ).rgb, ne = texture2D( tScene, vUv + uTexel * vec2( 0.75, 0.75 ) ).rgb;
  vec3 sw = texture2D( tScene, vUv + uTexel * vec2( -0.75, -0.75 ) ).rgb, se = texture2D( tScene, vUv + uTexel * vec2( 0.75, -0.75 ) ).rgb;
  vec3 near4 = ( nw + ne + sw + se ) * 0.25;
  float lnw = SHOWN( nw ), lne = SHOWN( ne ), lsw = SHOWN( sw ), lse = SHOWN( se ), lc = SHOWN( c );
  float lo = min( lc, min( min( lnw, lne ), min( lsw, lse ) ) ), hi = max( lc, max( max( lnw, lne ), max( lsw, lse ) ) );
  if ( hi - lo > max( 0.035, hi * 0.11 ) ) {
    vec2 along = vec2( ( lsw + lse ) - ( lnw + lne ), ( lnw + lsw ) - ( lne + lse ) );
    along /= min( abs( along.x ), abs( along.y ) ) + max( ( lnw + lne + lsw + lse ) * 0.03, 0.008 );
    along = clamp( along, -6.0, 6.0 ) * uTexel;
    vec3 a = 0.5 * ( texture2D( tScene, vUv - along / 6.0 ).rgb + texture2D( tScene, vUv + along / 6.0 ).rgb );
    vec3 b = 0.5 * a + 0.25 * ( texture2D( tScene, vUv - along * 0.5 ).rgb + texture2D( tScene, vUv + along * 0.5 ).rgb );
    float lf = SHOWN( b );
    c = lf < lo || lf > hi ? a : b;
  }
  #else
  vec2 dx = vec2( uTexel.x, 0.0 ), dy = vec2( 0.0, uTexel.y );
  vec3 near4 = ( texture2D( tScene, vUv + dx ).rgb + texture2D( tScene, vUv - dx ).rgb + texture2D( tScene, vUv + dy ).rgb + texture2D( tScene, vUv - dy ).rgb ) * 0.25;
  #endif
  #ifdef OCCLUSION
  {
    float z = viewZ( vUv ), s = 0.0, w = 0.0;
    for ( int i = 0; i < 4; i ++ ) {
      vec2 t = textureLod( tAO, vUv + ( vec2( float( i & 1 ), float( i >> 1 ) ) * 2.0 - 1.0 ) * uTexel, 0.0 ).rg;
      float k = max( 0.0, 1.0 - abs( t.g - z ) / ( 0.04 * z + 0.05 ) ) + 0.001; s += t.r * k; w += k;
    }
    // grass writes how much of it counts into the spare alpha channel; sunlit places keep more of their light
    float ao = mix( 1.0, s / w, clamp( surface.a, 0.0, 1.0 ) );
    c *= mix( vec3( ao ), vec3( 1.0 ), 0.45 * smoothstep( 0.25, 1.1, dot( c, Y ) ) ) * mix( vec3( 0.93, 0.96, 1.04 ), vec3( 1.0 ), ao );
  }
  #endif
  vec3 b = textureLod( tBloom, vUv, 1.0 ).rgb * 0.45 + textureLod( tBloom, vUv, 3.0 ).rgb * 0.55;
  float y = dot( c, Y ), fine = ( y - dot( near4, Y ) ) / ( y + 0.065 ), relief = ( y - dot( b, Y ) ) / ( y + 0.14 );
  c *= 1.0 + 0.05 * fine / ( 1.0 + 15.0 * fine * fine ) + 0.12 * relief / ( 1.0 + 3.0 * relief * relief );
  c += max( b - 0.85, 0.0 ) * 0.2;
  vec2 d = vUv - 0.5; c *= 1.0 - 0.1 * smoothstep( 0.1, 0.7, dot( d, d ) * 2.0 );
  gl_FragColor = vec4( c, 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const OCCLUSION = DEPTH + `
uniform vec2 uTexel, uProj; varying vec2 vUv;
vec3 viewP( vec2 uv ) { float z = viewZ( uv ); return vec3( ( uv * 2.0 - 1.0 ) * uProj * z, z ); }
const float REACH = 0.75; const int N = 12;
void main() {
  vec3 p = viewP( vUv );
  if ( p.z > 60.0 ) { gl_FragColor = vec4( 1.0, p.z, 0.0, 1.0 ); return; }
  vec2 ex = vec2( uTexel.x, 0.0 ), ey = vec2( 0.0, uTexel.y );
  vec3 r = viewP( vUv + ex ) - p, l = p - viewP( vUv - ex ), u = viewP( vUv + ey ) - p, d = p - viewP( vUv - ey );
  vec3 n = normalize( cross( abs( u.z ) < abs( d.z ) ? u : d, abs( r.z ) < abs( l.z ) ? r : l ) );
  if ( dot( n, p ) > 0.0 ) n = - n;
  float spin = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  vec2 rad = REACH / ( p.z * uProj ) * 0.5; rad *= min( 1.0, 0.16 / max( rad.x, rad.y ) );
  float occ = 0.0;
  for ( int i = 0; i < N; i ++ ) {
    float k = ( float( i ) + 0.5 ) / float( N ), a = spin + float( i ) * 2.3999632;
    vec3 v = viewP( vUv + vec2( cos( a ), sin( a ) ) * rad * k ) - p;
    float vv = dot( v, v ), f = max( 0.0, 1.0 - vv / ( REACH * REACH ) );
    occ += f * max( 0.0, dot( v, n ) - 0.012 - 0.0025 * p.z ) / sqrt( vv + 0.0004 );
  }
  gl_FragColor = vec4( mix( clamp( 1.0 - occ * 4.2 / float( N ), 0.0, 1.0 ), 1.0, smoothstep( 35.0, 60.0, p.z ) ), p.z, 0.0, 1.0 );
}`;
const BLUR = `
uniform sampler2D tAO; uniform vec2 uTexel; varying vec2 vUv;
void main() {
  vec2 c = texture2D( tAO, vUv ).rg; float s = 0.0, w = 0.0;
  for ( int y = -2; y <= 2; y ++ ) for ( int x = -2; x <= 2; x ++ ) {
    vec2 t = textureLod( tAO, vUv + vec2( float( x ), float( y ) ) * uTexel, 0.0 ).rg;
    float k = max( 0.0, 1.0 - abs( t.g - c.g ) / ( 0.04 * c.g + 0.05 ) ) + 0.0001; s += t.r * k; w += k;
  }
  gl_FragColor = vec4( s / w, c.g, 0.0, 1.0 );
}`;
const DOWN = `
uniform sampler2D tScene; uniform vec2 uTexel; varying vec2 vUv;
vec3 tap( vec2 o ) { vec3 c = texture2D( tScene, vUv + uTexel * o ).rgb; return any( isnan( c ) ) || any( isinf( c ) ) ? vec3( 0.0 ) : min( c, 40.0 ); }
void main() { gl_FragColor = vec4( ( tap( vec2( -1.0 ) ) + tap( vec2( 1.0, -1.0 ) ) + tap( vec2( -1.0, 1.0 ) ) + tap( vec2( 1.0 ) ) ) * 0.25, 1.0 ); }`;

/** @param {THREE.WebGLRenderer} renderer */
export function createPost(renderer) {
  const quad = new THREE.Mesh(new THREE.BufferGeometry(), null), stage = new THREE.Scene(), eye = new THREE.Camera(), size = new THREE.Vector2();
  quad.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  quad.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  quad.frustumCulled = false;
  stage.add(quad);
  let level = -1, main = null, small = null, shade = null, soft = null, passes = {};
  const texel = { value: new THREE.Vector2() }, half = { value: new THREE.Vector2() }, proj = { value: new THREE.Vector2() }, near = { value: 0.1 }, far = { value: 400 };
  const pass = (fragmentShader, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false });
  function clear() {
    for (const t of [main, small, shade, soft]) t?.dispose();
    main?.depthTexture?.dispose();
    for (const p of Object.values(passes)) p.dispose();
    main = small = shade = soft = null;
    passes = {};
  }
  function setup(next) {
    if (level === next && main) return;
    clear();
    level = next;
    const full = level === 2, half16 = { type: THREE.HalfFloatType };
    main = new THREE.WebGLRenderTarget(4, 4, { ...half16, samples: full ? 4 : level === 1 ? 2 : 0 });
    if (full) main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    small = new THREE.WebGLRenderTarget(4, 4, { ...half16, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false });
    const U = { tScene: { value: main.texture }, tBloom: { value: small.texture }, tAO: { value: null }, tDepth: { value: main.depthTexture ?? null }, uTexel: texel, uNear: near, uFar: far };
    if (full) {
      const o = { ...half16, format: THREE.RGFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
      shade = new THREE.WebGLRenderTarget(4, 4, o);
      soft = new THREE.WebGLRenderTarget(4, 4, o);
      passes.shade = pass(OCCLUSION, { tDepth: U.tDepth, uNear: near, uFar: far, uTexel: half, uProj: proj });
      passes.blur = pass(BLUR, { tAO: { value: shade.texture }, uTexel: half });
      U.tAO.value = soft.texture;
    }
    passes.down = pass(DOWN, { tScene: U.tScene, uTexel: texel });
    passes.final = pass(FINAL, U, { ...(full && { OCCLUSION: '' }), ...(level === 0 && { SMOOTH: '' }) });
    fit();
  }
  function fit() {
    renderer.getDrawingBufferSize(size);
    if (!main || (main.width === size.x && main.height === size.y)) return;
    main.setSize(size.x, size.y);
    small.setSize(Math.max(8, size.x >> 2), Math.max(8, size.y >> 2));
    shade?.setSize(size.x >> 1, size.y >> 1);
    soft?.setSize(size.x >> 1, size.y >> 1);
    texel.value.set(1 / size.x, 1 / size.y);
    half.value.set(2 / size.x, 2 / size.y);
  }
  function draw(material, target) {
    quad.material = material;
    renderer.setRenderTarget(target);
    renderer.render(stage, eye);
  }
  return {
    setup, fit,
    get target() { return main; },
    render(scene, camera) {
      fit();
      renderer.setRenderTarget(main);
      renderer.render(scene, camera);
      const auto = renderer.shadowMap.autoUpdate;
      renderer.shadowMap.autoUpdate = false;
      if (level === 2) {
        near.value = camera.near;
        far.value = camera.far;
        proj.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5]);
        draw(passes.shade, shade);
        draw(passes.blur, soft);
      }
      draw(passes.down, small);
      draw(passes.final, null);
      renderer.shadowMap.autoUpdate = auto;
    },
    dispose() { clear(); quad.geometry.dispose(); },
  };
}
