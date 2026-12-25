// Sky dome with the painted clouds of the original, and the mountains around every place.
import * as THREE from 'three';

/** @param {THREE.Texture} clouds red cover, green light, blue sunlit rim, the whole dome in one picture */
export function createSky(scene, clouds, sunDirection, { segments = 24 } = {}) {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: sunDirection }, uClouds: { value: clouds }, uDrift: { value: 0 }, uDusk: { value: 0 } },
    vertexShader: `varying vec3 vDir;
void main() { vDir = position; vec4 p = projectionMatrix * vec4( mat3( viewMatrix ) * position, 1.0 ); gl_Position = vec4( p.xy, p.w * 0.999999, p.w ); }`,
    fragmentShader: `varying vec3 vDir; uniform vec3 uSun; uniform sampler2D uClouds; uniform float uDrift, uDusk;
void main() {
  vec3 d = normalize( vDir ); float h = max( d.y, 0.0 );
  float s = max( dot( d, uSun ), 0.0 ), low = 1.0 - h; low *= low; low *= low;
  vec3 c = mix( vec3( 0.055, 0.265, 0.700 ), vec3( 0.215, 0.555, 0.940 ), low );
  c = mix( c, mix( vec3( 0.10, 0.20, 0.52 ), vec3( 0.62, 0.50, 0.62 ), low ), uDusk * 0.75 );
  c = mix( c, mix( vec3( 0.62, 0.85, 1.0 ), vec3( 1.10, 0.74, 0.50 ), uDusk ), low * low );
  c = mix( c, vec3( 1.0, 0.86, 0.66 ), 0.38 * low * low * s * s );
  float s8 = s * s * s * s; s8 *= s8; float s64 = s8 * s8; s64 *= s64; s64 *= s64;
  c += vec3( 1.0, 0.80, 0.50 ) * ( ( 0.10 + 0.20 * uDusk ) * s8 + 0.38 * s64 ) + vec3( 1.5, 1.25, 0.9 ) * smoothstep( 0.99935, 0.99965, s );
  float cs = cos( uDrift ), sn = sin( uDrift );
  vec3 q = vec3( cs * d.x - sn * d.z, max( d.y, -0.04 ), sn * d.x + cs * d.z );
  vec3 k = texture2D( uClouds, q.xz / ( 1.0 + q.y ) / 2.12 + 0.5 ).rgb;
  vec3 w = mix( vec3( 0.36, 0.50, 0.82 ), vec3( 0.76, 0.81, 0.96 ), smoothstep( 0.10, 0.44, k.g ) );
  w = mix( w, vec3( 1.30, 1.18, 1.00 ), smoothstep( 0.40, 0.95, k.g ) );
  w += vec3( 1.0, 0.86, 0.62 ) * k.b * ( 0.05 + 0.40 * s8 );
  w *= mix( vec3( 1.0 ), mix( vec3( 0.86, 0.66, 0.80 ), vec3( 1.16, 0.84, 0.62 ), smoothstep( 0.2, 0.8, k.g ) ), uDusk );
  w = mix( w, mix( vec3( 0.62, 0.84, 1.0 ), vec3( 1.10, 0.78, 0.58 ), uDusk ), 0.62 * low * low * low );
  c = mix( c, w, smoothstep( 0.05, 0.85, k.r ) * smoothstep( -0.02, 0.03, d.y ) );
  c += ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5 ) * 0.012 * ( c + 0.05 );
  gl_FragColor = vec4( c, 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, segments, segments / 2), material);
  dome.frustumCulled = false;
  dome.renderOrder = 900;
  dome.name = 'sky';
  scene.add(dome);
  return {
    dome,
    set(dusk) { material.uniforms.uDusk.value = dusk; },
    update(time) { material.uniforms.uDrift.value = 0.3 * Math.sin(time * 0.006); },
    dispose() { scene.remove(dome); dome.geometry.dispose(); material.dispose(); },
  };
}

// ---------------------------------------------------------------- mountains

function randomGrid(seed) {
  let s = seed >>> 0;
  const next = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const grid = Float32Array.from({ length: 4096 }, next);
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = grid[(i & 63) + (j & 63) * 64], b = grid[(i & 63) + ((j + 1) & 63) * 64];
    return (a + (grid[((i + 1) & 63) + (j & 63) * 64] - a) * u) * (1 - v) + (b + (grid[((i + 1) & 63) + ((j + 1) & 63) * 64] - b) * u) * v;
  };
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const LAYERS = [
  { kind: 2, near: 192, far: 304, rise: 0.6, low: 36, high: 90, size: 84, steps: 720, rows: 26, sharp: 1 },
  { kind: 1, near: 142, far: 206, rise: 0.58, low: 15, high: 41, size: 44, steps: 560, rows: 18, sharp: 0.55 },
  { kind: 0, near: 104, far: 152, rise: 0.55, low: 3, high: 15, size: 40, steps: 400, rows: 12, sharp: 0 },
];

/** Meadow foothills, wooded ridges, snow peaks. Built sector by sector: `pause` is awaited between sectors. */
export async function createRange(sunDirection, { seed = 5, detail = 0.5, layers = [0, 1, 2], calm = () => 0, drop = 0, pause = async () => {} } = {}) {
  const root = new THREE.Group(), material = new THREE.ShaderMaterial({
    fog: false, uniforms: { uSun: { value: sunDirection }, uDusk: { value: 0 } },
    vertexShader: `attribute vec3 land; varying vec3 vN, vP, vLand;
void main() { vN = normal; vP = position; vLand = land; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
    fragmentShader: `varying vec3 vN, vP, vLand; uniform vec3 uSun; uniform float uDusk;
float h2( vec2 p ) { p = fract( p * vec2( .1031, .1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f *= f * ( 3. - 2. * f ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float crowns( vec2 p ) { vec2 i = floor( p ), f = fract( p ); float m = 1.;
  for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { vec2 g = vec2( x, y ), d = g + .25 + .5 * vec2( h2( i + g ), h2( i + g + 17. ) ) - f; m = min( m, dot( d, d ) ); } return 1. - sqrt( m ); }
void main() {
  vec3 n = normalize( vN ); float kind = vLand.x, h = vLand.y, around = atan( vP.z, vP.x ) * 90.;
  float broad = n2( vP.xz * .07 ), fine = n2( vP.xz * .33 + vP.y * .21 );
  float lit = smoothstep( -.12, .62, dot( n, uSun ) + ( fine - .5 ) * .16 );
  vec3 light = mix( vec3( .36, .47, .76 ), mix( vec3( 1.16, 1.02, .80 ), vec3( 1.25, .86, .60 ), uDusk ), lit );
  float strokes = n2( vec2( around * 1.7 + vP.y * .5, vP.y * .75 ) );
  vec3 rock = mix( vec3( .15, .17, .27 ), vec3( .36, .33, .37 ), strokes );
  vec3 meadow = mix( vec3( .17, .36, .075 ), vec3( .36, .52, .12 ), smoothstep( .25, .75, broad ) );
  float c = crowns( vec2( around * ( kind > 1.5 ? 1.3 : .9 ), vP.y * .5 + length( vP.xz ) * .15 ) + 1.6 * vec2( broad, fine ) );
  vec3 wood = mix( vec3( .045, .15, .085 ), vec3( .12, .28, .085 ), smoothstep( .15, 1., c ) * ( .35 + .4 * lit ) + .3 * broad );
  vec3 a;
  if ( kind < .5 ) a = mix( meadow, wood * 1.25, smoothstep( .47, .56, vLand.z + ( fine - .5 ) * .22 ) );
  else if ( kind < 1.5 ) a = mix( mix( wood, meadow * .8, smoothstep( .66, .72, vLand.z + ( fine - .5 ) * .16 ) ), rock, smoothstep( .30, .16, n.y - .28 * h + ( fine - .5 ) * .2 ) * smoothstep( .35, .6, h ) );
  else {
    a = mix( wood * .85, rock, smoothstep( .26, .40, h + ( fine - .5 ) * .22 + ( .72 - n.y ) * .18 ) );
    float snow = smoothstep( .0, .05, h - .60 + ( n.y - .60 ) * 1.05 + ( fine - .5 ) * .22 + ( strokes - .5 ) * .16 );
    a = mix( a, vec3( .98, .97, .98 ), snow );
    light = mix( light, mix( vec3( .44, .60, .93 ), mix( vec3( 1.20, 1.08, .92 ), vec3( 1.30, .92, .72 ), uDusk ), lit ), snow );
  }
  float air = kind < .5 ? .08 : kind < 1.5 ? .22 : .27;
  air = mix( min( .9, air + .42 ), air, smoothstep( .0, .58, h ) );
  gl_FragColor = vec4( mix( a * light, mix( vec3( .47, .72, .98 ), vec3( .90, .66, .60 ), uDusk ), air ), 1. );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const SECTORS = 8, N = new THREE.Vector3(), parts = Array.from({ length: SECTORS }, () => ({ pos: [], nor: [], land: [], index: [] }));
  // the nearest layer comes first in the index: hidden mountains behind it cost nothing
  for (const li of [...layers].sort((a, b) => b - a)) {
    const L = LAYERS[li], n = randomGrid(seed * 31 + li * 7), ext = L.far - L.near, across = Math.round((L.steps * detail) / SECTORS), rows = Math.max(6, Math.round(L.rows * Math.max(0.6, detail)));
    const crest = (a) => { const x = Math.cos(a) * 2.1 + 9, y = Math.sin(a) * 2.1 + 9, k = 0.62 * n(x, y) + 0.38 * n(x * 2.3 + 5, y * 2.3); return (L.low + (L.high - L.low) * smooth(0.24, 0.76, k)) * (1 - 0.62 * calm(a)); };
    const height = (x, z, r, top) => {
      const t = (r - L.near) / ext, u = x / L.size + 20, v = z / L.size + 20, wx = u + 0.35 * n(u * 1.7 + 3, v * 1.7), wz = v + 0.35 * n(u * 1.7, v * 1.7 + 9);
      let sum = 0, amp = 1, f = 1, all = 0, prev = 1;
      for (let o = 0; o < 4; o++) {
        const soft = n(wx * f + o * 11, wz * f + o * 5), ridge = 1 - Math.abs(2 * soft - 1), q = soft + (ridge * ridge - soft) * L.sharp;
        sum += q * amp * prev; all += amp; prev = L.sharp ? 0.35 + 0.65 * q : 1; amp *= 0.5; f *= 2.05;
      }
      return top * smooth(0, L.rise, t) * (1 - 0.8 * smooth(L.rise, 1.05, t)) * (0.47 + (0.78 * sum) / all) - 2.5 - drop;
    };
    for (let s = 0; s < SECTORS; s++) {
      const g = parts[s], start = g.pos.length / 3, w = across + 1, e = (ext / rows) * 0.5;
      for (let j = 0; j <= rows; j++) for (let i = 0; i < w; i++) {
        const a = ((s + i / across) / SECTORS) * Math.PI * 2, r = L.near + (ext * j) / rows, x = Math.cos(a) * r, z = Math.sin(a) * r, top = crest(a), y = height(x, z, r, top);
        const at = (dx, dz) => height(x + dx, z + dz, Math.hypot(x + dx, z + dz), top);
        N.set(y - at(e, 0), e, y - at(0, e)).normalize();
        g.pos.push(x, y, z);
        g.nor.push(N.x, N.y, N.z);
        g.land.push(L.kind, Math.max(0, y + drop) / (L.kind === 2 ? 62 : L.high), 0.6 * n(x * 0.045 + 7, z * 0.045) + 0.4 * n(x * 0.11, z * 0.11 + 4));
        if (i && j) { const d = start + j * w + i, b = d - w; g.index.push(b - 1, d - 1, b, b, d - 1, d); }
      }
      await pause();
    }
  }
  for (const p of parts) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(p.nor, 3));
    g.setAttribute('land', new THREE.Float32BufferAttribute(p.land, 3));
    g.setIndex(p.index);
    const m = new THREE.Mesh(g, material);
    m.renderOrder = 850;
    m.name = 'range';
    root.add(m);
  }
  return { root, set(dusk) { material.uniforms.uDusk.value = dusk; }, dispose() { root.removeFromParent(); root.children.forEach((m) => m.geometry.dispose()); material.dispose(); } };
}
