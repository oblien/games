// The people at the table. Everybody is one file made in Blender (tools for that are not part of the game): skin, clothes, hat and hair on one set of bones, with faces that move.
// They are stored sitting, hands on the table: with every bone at rest nobody has to do anything to sit well.
import * as THREE from './three.js';
import { unpack } from './unpack.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  Q = () => new THREE.Quaternion(),
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  X = V(1, 0, 0),
  Y = V(0, 1, 0),
  Z = V(0, 0, 1);

// --- loading ---------------------------------------------------------------------------------
// The browser opens the picture beside the game, not in the middle of it.
export async function picture(url, colour, aniso = 4) {
  let t;
  if (typeof createImageBitmap === 'function') {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    const all = await r.blob();
    t = new THREE.Texture(await createImageBitmap(all, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => createImageBitmap(all)));
    t.needsUpdate = true;
  } else t = await new THREE.TextureLoader().loadAsync(url);
  t.flipY = false;
  t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = aniso;
  return t;
}
// Long work in small pieces: whoever plays meanwhile notices nothing.
let since = 0;
export const breathe = async () => {
  if (performance.now() - since < 7) return;
  await new Promise((ok) => setTimeout(ok));
  since = performance.now();
};

// step: is called when one of the seven files has arrived.
export async function loadPerson(name, base = new URL('../folk/', import.meta.url).href, step = () => {}) {
  const at = (x) => `${base}${name}${x}`,
    [raw, skin, skinN, cloth, clothN, hair, eye] = await Promise.all([
      fetch(at('.bin')).then((r) => {
        if (!r.ok) throw new Error(`${name}: ${r.status}`);
        return r.arrayBuffer();
      }).then(unpack),
      picture(at('_skin.webp'), true),
      picture(at('_skin_n.webp'), false),
      picture(at('_cloth.webp'), true),
      picture(at('_cloth_n.webp'), false),
      picture(at('_hair.webp'), true),
      picture(at('_eye.webp'), true),
    ].map((p) => p.then((x) => (step(), x)))),
    len = new DataView(raw).getUint32(4, true),
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 8, len))),
    from = 8 + len,
    get = (T, [o, n]) => new T(raw, from + o, n),
    geos = {};
  for (const [g, h] of Object.entries(head.groups)) {
    await breathe();
    const geo = new THREE.BufferGeometry(),
      n = h.n,
      p = get(Uint16Array, h.pos),
      pos = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) pos[i] = (p[i] / 65535) * head.size[i % 3] + head.lo[i % 3];
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(get(Int8Array, h.nor), 3, true));
    geo.setAttribute('uv', new THREE.BufferAttribute(get(Uint16Array, h.uv), 2, true));
    geo.setAttribute('shade', new THREE.BufferAttribute(get(Uint8Array, h.ao), 1, true));
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(get(Uint8Array, h.bone), 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(get(Uint8Array, h.weight), 4, true));
    geo.setIndex(new THREE.BufferAttribute(get(Uint16Array, h.index), 1));
    if (h.wet) geo.setAttribute('moist', new THREE.BufferAttribute(get(Uint8Array, h.wet), 1, true));
    if (h.fur) {
      geo.setAttribute('fur', new THREE.BufferAttribute(get(Uint8Array, h.fur), 1, true));
      geo.setAttribute('comb', new THREE.BufferAttribute(get(Int8Array, h.comb), 3, true));
    }
    if (h.moves) await moves(geo, h, get, g === 'skin');
    geo.boundingSphere = new THREE.Sphere(V(0, 0.9, 0.2), 1.3);
    geos[g] = geo;
    if (h.fur) geos.fur = coat(geo, get(Uint16Array, h.furry), h.furmax);
  }
  return { name, head, geos, maps: { skin, skinN, cloth, clothN, hair, eye } };
}
// Fur: the skin once more, a few times, each time a little further out and with less hair left.
const LAYERS = matchMedia('(pointer: coarse)').matches ? 6 : 9;
let strands;
function hairs() {   // where the hairs stand: height in red, how light each one is in green; the picture repeats without a seam
  if (strands) return strands;
  const n = 256, a = new Uint8Array(n * n * 4), r = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, c = 2.6, m = Math.round(n / c);
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
    const i = y * m + x, px = ((x + r(i)) * n) / m, py = ((y + r(i + 9999)) * n) / m, h = 0.35 + 0.65 * r(i + 777), l = r(i + 5555);
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
      const X = Math.floor(px) + u, Y = Math.floor(py) + v, d = Math.hypot(X + 0.5 - px, Y + 0.5 - py), k = h * Math.max(0, 1 - d / 1.7), o = (((Y + n) % n) * n + ((X + n) % n)) * 4;
      if (k * 255 > a[o]) { a[o] = k * 255; a[o + 1] = l * 255; }
    }
  }
  for (let i = 3; i < a.length; i += 4) a[i] = 255;
  strands = new THREE.DataTexture(a, n, n);
  strands.wrapS = strands.wrapT = THREE.RepeatWrapping;
  strands.magFilter = THREE.LinearFilter;
  strands.minFilter = THREE.LinearMipmapLinearFilter;
  strands.generateMipmaps = true;
  strands.needsUpdate = true;
  return strands;
}
function coat(skin, index, longest) {
  const g = new THREE.InstancedBufferGeometry();
  for (const k of ['position', 'normal', 'uv', 'shade', 'skinIndex', 'skinWeight', 'fur', 'comb']) g.setAttribute(k, skin.attributes[k]);
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.setAttribute('layer', new THREE.InstancedBufferAttribute(Float32Array.from({ length: LAYERS }, (_, i) => i + 1), 1));
  g.instanceCount = LAYERS;
  g.morphAttributes.position = skin.morphAttributes.position;
  g.morphTargetsRelative = true;
  g.boundingSphere = skin.boundingSphere;
  g.userData.longest = longest;
  return g;
}
// Light goes around hair, and it shines in bands across the way the hair lies.
const downy = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
  'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
  `float bareNL = dot( geometryNormal, directLight.direction ), alongH = dot( normalize( vComb + 1e-4 ), normalize( directLight.direction + geometryViewDir ) );
	reflectedLight.directDiffuse += ( saturate( ( bareNL + .4 ) / 1.96 ) * 1.25 * BRDF_Lambert( material.diffuseColor ) + saturate( bareNL + .3 ) * vLayer * pow( sqrt( max( 0., 1. - alongH * alongH ) ), 26. ) * ( material.diffuseColor * .22 + .012 ) ) * directLight.color;`,
);
if (!downy.includes('alongH')) console.warn('fur: three.js changed its light code');
function furry(map, longest) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 1, envMapIntensity: 0.7, alphaToCoverage: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.strands = { value: hairs() };
    s.uniforms.longest = { value: longest };
    s.uniforms.layers = m.userData.layers = { value: LAYERS };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float shade, fur, layer; attribute vec3 comb; uniform float longest, layers; varying float vShade, vLayer, vFur; varying vec3 vComb, vRest, vSide;')
      .replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\n#ifdef USE_SKINNING\nvComb = normalMatrix * ( skinMatrix * vec4( comb, 0. ) ).xyz;\n#else\nvComb = normalMatrix * comb;\n#endif')
      .replace('#include <morphtarget_vertex>', '#include <morphtarget_vertex>\nfloat up_ = layer / layers; vShade = shade; vLayer = up_; vFur = fur * longest; vRest = position; vSide = abs( normal );\ntransformed += ( normal * up_ * ( 1. - .45 * up_ ) * .8 + comb * up_ * ( .35 + .55 * up_ ) ) * vFur;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D strands; varying float vShade, vLayer, vFur; varying vec3 vComb, vRest, vSide;')
      .replace('#include <lights_physical_pars_fragment>', downy)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 root = ( vSide.z > vSide.x && vSide.z > vSide.y ? vRest.xy : vSide.x > vSide.y ? vRest.zy : vRest.xz ) * 21.; vec4 hair = texture2D( strands, root ); float up = vLayer * .96, w = max( fwidth( hair.r ), .04 );
        diffuseColor.a = smoothstep( up - w * .5, up + w * .5, hair.r * smoothstep( .0005, .0024, vFur ) );   // towards the edge of the fur the hairs get fewer
        if ( diffuseColor.a < .08 ) discard;
        diffuseColor.rgb *= mix( 1., ( .52 + .62 * vLayer ) * ( .78 + .44 * hair.g ), smoothstep( .0006, .0035, vFur ) );   // where the fur ends it fades into the skin`)
      .replace('#include <aomap_fragment>', 'float ao_ = mix( vShade, 1., .4 * vLayer ); reflectedLight.indirectDiffuse *= ao_; reflectedLight.indirectSpecular *= 0.; reflectedLight.directDiffuse *= mix( .5, 1., ao_ ); reflectedLight.directSpecular *= 0.; ' + EDGE + ' reflectedLight.directDiffuse += edge_ * vLayer * vec3( 1., .74, .46 ) * ( diffuseColor.rgb * 1.3 + .07 );');
  };
  m.customProgramCacheKey = () => 'kd-fur';
  return m;
}
// what every face movement does to the points, and to the way they catch the light
async function moves(geo, h, get, light) {
  const n = h.n,
    pos = geo.attributes.position.array,
    idx = geo.index.array,
    mp = [],
    mn = [];
  let same, base;
  const normals = (p) => {
    const N = new Float32Array(n * 3);
    for (let i = 0; i < idx.length; i += 3) {
      const a = same[idx[i]] * 3, b = same[idx[i + 1]] * 3, c = same[idx[i + 2]] * 3,
        ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2],
        vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2],
        x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const k of [a, b, c]) { N[k] += x; N[k + 1] += y; N[k + 2] += z; }
    }
    for (let i = 0; i < n; i++) {
      const s = same[i] * 3, l = Math.hypot(N[s], N[s + 1], N[s + 2]) || 1;
      if (s === i * 3) { N[s] /= l; N[s + 1] /= l; N[s + 2] /= l; }
      else { N[i * 3] = N[s]; N[i * 3 + 1] = N[s + 1]; N[i * 3 + 2] = N[s + 2]; }
    }
    return N;
  };
  if (light) {   // points that lie in the same place (the edges of the picture) count as one
    same = new Uint32Array(n);
    const seen = new Map();
    for (let i = 0; i < n; i++) {
      const k = `${pos[i * 3].toFixed(5)},${pos[i * 3 + 1].toFixed(5)},${pos[i * 3 + 2].toFixed(5)}`;
      if (!seen.has(k)) seen.set(k, i);
      same[i] = seen.get(k);
    }
    base = normals(pos);
  }
  for (const m of h.moves) {
    await breathe();
    const d = new Float32Array(n * 3), id = get(Uint16Array, m.id), q = get(Int16Array, m.d);
    for (let i = 0; i < id.length; i++) for (let c = 0; c < 3; c++) d[id[i] * 3 + c] = (q[i * 3 + c] / 32767) * m.r;
    mp.push(new THREE.BufferAttribute(d, 3));
    if (light) {
      const p = pos.slice();
      for (let i = 0; i < p.length; i++) p[i] += d[i];
      const N = normals(p);
      for (let i = 0; i < N.length; i++) N[i] -= base[i];
      mn.push(new THREE.BufferAttribute(N, 3));
    }
  }
  geo.morphAttributes.position = mp;
  if (light) geo.morphAttributes.normal = mn;
  geo.morphTargetsRelative = true;
}

// The bright bar behind everybody shines around their edges, so nobody melts into the dark.
const EDGE = 'float edge_ = pow( 1. - saturate( dot( normalize( vViewPosition ), normal ) ), 3. ) * smoothstep( -.55, .75, normal.y );';
// --- surfaces ----------------------------------------------------------------------------------
// Light goes a little way into skin and comes out red: the edge of the shadow is soft and warm.
const inside = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
  'vec3 irradiance = dotNL * directLight.color;',
  `vec3 irradiance = dotNL * directLight.color;
	float bareNL = dot( geometryNormal, directLight.direction );
	vec3 deep = vec3( .32, .13, .08 );
	vec3 softly = saturate( ( vec3( bareNL ) + deep ) / ( ( 1. + deep ) * ( 1. + deep ) ) ) * directLight.color;`,
).replace(
  'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
  'reflectedLight.directDiffuse += softly * BRDF_Lambert( material.diffuseColor );',
);
if (!inside.includes('softly * BRDF')) console.warn('skin: three.js changed its light code');
function shaded(mat, skin, extra) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, mat.userData);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float shade, moist; varying float vShade, vMoist; varying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvShade = shade; vMoist = moist; vRest = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vShade, vMoist; varying vec3 vRest;\n${extra?.pars ?? ''}`).replace('#include <map_fragment>', `#include <map_fragment>\n${extra?.colour ?? ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${extra?.rough ?? ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', `float ao_ = vShade; reflectedLight.indirectDiffuse *= ao_; reflectedLight.indirectSpecular *= ao_; reflectedLight.directDiffuse *= mix( ${skin ? 'vec3( .62, .42, .36 )' : 'vec3( .6 )'}, vec3( 1. ), ao_ ); reflectedLight.directSpecular *= ao_;
      ${EDGE} reflectedLight.directDiffuse += edge_ * ao_ * vec3( 1., .74, .46 ) * ( diffuseColor.rgb * .8 + .05 );`);
    if (skin) s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', inside);
  };
  mat.customProgramCacheKey = () => `kd-${skin}-${extra?.key ?? ''}`;
  return mat;
}

// Soft noise in space, for spots and runs: on the graphics card, and the same here.
export const NOISE = 'float sootNoise( vec3 p ) { return fract( sin( dot( floor( p ), vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ); } float cloud( vec3 p ) { vec3 f = fract( p ); f = f * f * ( 3. - 2. * f ); float a = 0.; for ( int i = 0; i < 8; i ++ ) { vec3 o = vec3( i & 1, ( i >> 1 ) & 1, ( i >> 2 ) & 1 ); vec3 w = mix( 1. - f, f, o ); a += w.x * w.y * w.z * sootNoise( p + o ); } return a; }';
export function cloud(x, y, z) {
  const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z), s = (t) => t * t * (3 - 2 * t), u = s(x - fx), v = s(y - fy), w = s(z - fz);
  let a = 0;
  for (let i = 0; i < 8; i++) { const p = i & 1, q = (i >> 1) & 1, r = (i >> 2) & 1, n = Math.sin((fx + p) * 12.9898 + (fy + q) * 78.233 + (fz + r) * 37.719) * 43758.5453; a += (p ? u : 1 - u) * (q ? v : 1 - v) * (r ? w : 1 - w) * (n - Math.floor(n)); }
  return a;
}
// Blood on somebody. gore: from the own neck or head down over the clothes, spray: drops from a friend, wound: the hole at the temple.
const bloody = (skin) => `blood_ = 0.; if ( gore + spray > 0. ) {
  float n1 = cloud( vRest * 46. ) * .6 + cloud( vRest * 120. ) * .4, far_ = length( ( vRest - neckAt ) * vec3( 1., .7, 1. ) );
  if ( gore > 0. ) { float run = cloud( vec3( vRest.x * 62., vRest.y * 6., vRest.z * 62. ) );
    blood_ = max( smoothstep( .012, -.012, far_ - gore * ( .075 + .27 * run * run + .12 * ( n1 - .5 ) ) ), gore * smoothstep( .66, .71, n1 ) * smoothstep( .5, .16, far_ ) ); }
  blood_ = max( blood_, spray * smoothstep( .69, .73, cloud( vRest * 34. + 7. ) * .5 + cloud( vRest * 88. ) * .5 ) );
  ${skin ? `if ( wound > 0. ) { float out_ = step( 0., vRest.x ), big = max( 1., - hitAt.x / .1 ) * ( 1. + .35 * out_ ); vec3 q = ( vec3( - abs( vRest.x ), vRest.yz ) - hitAt ) / big; float side = smoothstep( .085, .045, abs( q.x ) ), l = length( q ) + ( n1 - .5 ) * .016, ray = cloud( vec3( atan( q.y, q.z ) * 4., 2., 5. + out_ ) ), runs = 0.;
    for ( int i = 0; i < 6; i ++ ) { float k = float( i ), z = q.z - ( .019 * k - .030 ) - .007 * sin( q.y * ( 46. + 9. * k ) + k * 2. ), long_ = wound * ( .07 + .11 * fract( k * .618 + .3 ) ); runs = max( runs, smoothstep( .0085 + .004 * fract( k * .37 ), .004, abs( z ) + ( n1 - .5 ) * .005 ) * step( q.y, .004 ) * smoothstep( -long_, -long_ + .01, q.y ) ); }
    blood_ = max( blood_, max( runs * side, smoothstep( .0, -.006, l - .022 - ( .06 + .05 * out_ ) * ray * ray ) ) * step( .01, wound ) );
    hole_ = wound * smoothstep( .0115, .0085, l * ( 1. - .35 * out_ ) ); }` : ''}
  diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .33, .008, .007 ), vec3( .10, .002, .002 ), n1 ), blood_ * .95 ); ${skin ? 'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .012, .001, .001 ), hole_ );' : ''} }`;

// --- one person --------------------------------------------------------------------------------
const FINGERS = ['index', 'middle', 'ring', 'pinky'];
export class Person {
  constructor(data) {
    const { head, geos, maps } = data;
    this.data = data;
    this.group = new THREE.Group();
    this.names = head.bones.map((b) => b.n);
    this.at = head.bones.map((b) => V(...b.at));
    this.par = head.bones.map((b) => b.p);
    this.bones = head.bones.map((b) => Object.assign(new THREE.Bone(), { name: b.n }));
    this.k = Object.fromEntries(this.names.map((n, i) => [n, i]));
    this.bones.forEach((b, i) => {
      const p = this.par[i];
      if (p < 0) b.position.copy(this.at[i]);
      else { b.position.copy(this.at[i]).sub(this.at[p]); this.bones[p].add(b); }
    });
    this.group.add(this.bones[0]);
    this.group.updateMatrixWorld(true);
    const skeleton = new THREE.Skeleton(this.bones), soot = { value: 0 }, wet = { value: 0 }, flush = { value: 0 }, gore = { value: 0 }, wound = { value: 0 }, spray = { value: 0 };
    this.look = { soot, wet, flush, gore, wound, spray };
    // Everybody shares one drawing program, so what is different from person to person goes in as a number.
    const headAt = this.at[this.k.head], e0 = head.eyes.at[0], t0 = head.temple, faceAt = { value: V(headAt.x, headAt.y + 0.075, headAt.z + 0.08) }, neckAt = { value: V(headAt.x, headAt.y - 0.01, headAt.z) }, hitAt = { value: t0 ? V(t0[0] + 0.012, t0[1], t0[2]) : V(-(Math.abs(e0[0]) + 0.044), e0[1] + 0.012, e0[2] - 0.075) };
    const beast = !!head.animal, mats = {
      skin: shaded(Object.assign(new THREE.MeshStandardMaterial({ map: maps.skin, normalMap: maps.skinN, roughness: beast ? 0.88 : 0.52, normalScale: new THREE.Vector2(0.75, -0.75), envMapIntensity: 0.8 }), { userData: { soot, wet, flush, gore, wound, spray, faceAt, neckAt, hitAt } }), !beast, {
        key: 'skin',
        pars: `uniform float soot, wet, flush, gore, wound, spray; uniform vec3 faceAt, neckAt, hitAt; ${NOISE} float black = 0., blood_ = 0., hole_ = 0.;`,
        colour: `{ vec3 p = vRest - faceAt; float onHead = step( faceAt.y - .125, vRest.y ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 1.25, .62, .55 ), flush * onHead * smoothstep( .16, .03, length( p ) ) );
          // powder marks: a burst on the side of the gun and a few smudges, never the whole face
          if ( soot > 0. ) { float n = cloud( vRest * 60. ) * .5 + cloud( vRest * 140. ) * .3 + cloud( vRest * 330. ) * .2; vec3 q = p - vec3( -.088, .04, 0. ); float ray = cloud( vec3( atan( q.y, q.z ) * 5., 3., 1. ) );
          black = soot * onHead * max( smoothstep( .075, .0, length( q ) - .012 - .03 * ray - ( n - .5 ) * .07 ), .75 * smoothstep( .5, .72, n ) * smoothstep( .42, .7, cloud( vRest * 17. + 2. ) ) );
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .05, .046, .044 ) * ( .5 + n ), clamp( black, 0., .85 ) ); } }
          ${bloody(true)}`,
        rough: `roughnessFactor = mix( roughnessFactor, .2, vMoist ); { float drops = smoothstep( .62, .8, cloud( vRest * vec3( 210., 150., 210. ) ) ) * step( faceAt.y - .055, vRest.y ); roughnessFactor = mix( roughnessFactor, .3, wet * .55 ); roughnessFactor = mix( roughnessFactor, .06, wet * drops ); roughnessFactor = mix( mix( roughnessFactor, .95, clamp( black, 0., 1. ) ), .2, blood_ ); }`,
      }),
      cloth: shaded(Object.assign(new THREE.MeshStandardMaterial({ map: maps.cloth, normalMap: maps.clothN, normalScale: new THREE.Vector2(1, -1), roughness: 0.92, side: THREE.DoubleSide, envMapIntensity: 0.6 }), { userData: { gore, spray, neckAt } }), false, { key: 'cloth', pars: `uniform float gore, spray; uniform vec3 neckAt; ${NOISE} float blood_ = 0.;`, colour: bloody(false), rough: 'roughnessFactor = mix( mix( roughnessFactor, .08, vMoist ), .24, blood_ );' }),
      hat: shaded(new THREE.MeshStandardMaterial({ map: maps.cloth, normalMap: maps.clothN, normalScale: new THREE.Vector2(1, -1), roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.6 }), false),
      hair: shaded(new THREE.MeshStandardMaterial({ map: maps.hair, color: 0xcfc4ba, roughness: 0.78, side: THREE.DoubleSide, alphaTest: 0.35, alphaToCoverage: true, envMapIntensity: 0.35 }), false, {
        key: 'hair',   // thin hairs stay there from far away
        colour: '{ vec2 px = vMapUv * vec2( textureSize( map, 0 ) ); vec2 dx = dFdx( px ), dy = dFdy( px ); diffuseColor.a = min( 1., diffuseColor.a * ( 1. + ( vMapUv.x < .5 ? .5 : .12 ) * max( 0., .5 * log2( max( dot( dx, dx ), dot( dy, dy ) ) ) ) ) ); }',
      }),
    };
    if (geos.fur) mats.fur = furry(maps.skin, geos.fur.userData.longest);
    this.mats = mats;
    this.hairs = 1;
    this.mesh = {};
    for (const g of Object.keys(geos)) {
      const m = new THREE.SkinnedMesh(geos[g], mats[g]);
      m.bind(skeleton, new THREE.Matrix4());
      m.castShadow = g !== 'hair' && g !== 'fur';
      m.receiveShadow = true;
      m.frustumCulled = false;
      if (geos[g].morphAttributes.position) m.morphTargetInfluences = head.moves.map(() => 0);
      this.mesh[g] = m;
      this.group.add(m);
    }
    // eyes: a ball each, turned by where they look
    const r = head.eyes.r, ball = new THREE.SphereGeometry(r, 24, 16, 0, Math.PI * 2, 0, Math.PI * (head.eyes.cap ?? 0.62)), uv = ball.attributes.uv, p = ball.attributes.position;
    ball.rotateX(Math.PI / 2);
    for (let i = 0; i < p.count; i++) {
      const a = Math.acos(clamp(p.getZ(i) / r, -1, 1)) / (Math.PI / 2), b = Math.atan2(p.getY(i), p.getX(i)), q = Math.min(1, a) * 0.98;
      uv.setXY(i, 0.5 + 0.5 * q * Math.cos(b), 0.5 - 0.5 * q * Math.sin(b));
    }
    const wetEye = new THREE.MeshStandardMaterial({ map: maps.eye, roughness: 0.07, envMapIntensity: 1.6, emissive: 0xffffff, emissiveMap: maps.eye, emissiveIntensity: 0.16 });
    // A lamp mirrors itself in every eye. That is what makes eyes look alive.
    wetEye.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float glint = 1.15 * exp( ( dot( normal, normalize( vec3( -.30, .40, .86 ) ) ) - 1. ) * 300. ) + .3 * exp( ( dot( normal, normalize( vec3( .34, -.18, .92 ) ) ) - 1. ) * 500. ); outgoingLight += glint * vec3( 1., .93, .82 );\n#include <opaque_fragment>');
    };
    this.eyes = head.eyes.at.map((a) => {
      const e = new THREE.Mesh(ball, wetEye);
      e.position.set(...a).sub(headAt);
      this.bones[this.k.head].add(e);
      return e;
    });
    // How each eye stands when somebody looks straight ahead. Without it some of them squint.
    this.straight = head.eyes.turn ?? [[-0.02, 0], [0.02, 0]];
    this.sink = head.eyes.sink ?? 0;
    this.moveIndex = Object.fromEntries(head.moves.map((m, i) => [m, i]));
    this.face = Object.fromEntries(head.moves.map((m) => [m, 0]));
    // bones as plain numbers: turn of each bone against its place at rest, in the axes of the person
    this.G = this.names.map(Q);
    this.P = this.at.map((a) => a.clone());
    this.L = this.names.map(Q);
    this.arms = {};
    for (const s of ['l', 'r']) {
      const u = this.k[`upperarm_${s}`], l = this.k[`lowerarm_${s}`], h = this.k[`hand_${s}`], a = this.at, d = head.hands[s];
      const d1 = a[l].clone().sub(a[u]), d2 = a[h].clone().sub(a[l]), n = d1.clone().cross(d2).normalize();
      const finger = V(...d.finger), back = V(...d.back);
      this.arms[s] = { u, l, h, L1: d1.length(), L2: d2.length(), F1: frame(d1, n).invert(), F2: frame(d2, n).invert(), F3: frame(finger, back).invert(), curlAxis: back.clone().cross(finger).normalize(), sg: s === 'l' ? 1 : -1,
        rest: { at: a[h].clone(), finger: finger.clone(), back: back.clone() }, at: a[h].clone(), finger: finger.clone(), back: back.clone(), pole: V(s === 'l' ? 0.9 : -0.9, -0.75, -0.35), curl: [0, 0, 0, 0], thumb: 0 };
    }
    this.pose = { lean: 0, twist: 0, side: 0, shrug: 0, yaw: 0, pitch: 0, roll: 0, breath: 0 };
    this.gaze = { x: 0, y: 0 };
  }
  // Fewer hairs for slow devices. k: 1 all of them.
  thin(k) {
    const n = Math.max(3, Math.round(LAYERS * k)), f = this.mesh.fur;
    if (!f) return;
    f.geometry.instanceCount = n;
    if (this.mats.fur.userData.layers) this.mats.fur.userData.layers.value = n;
  }
  // the shape follows the wishes in this.pose, this.arms and this.face
  apply() {
    const { G, P, L, k, at, par, pose: o } = this, q = Q(), t = V();
    for (const l of L) l.identity();
    const turn = (n, x, y, z) => L[k[n]].setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
    turn('spine_01', o.lean * 0.3 + o.breath * 0.3, o.twist * 0.3, o.side * 0.3);
    turn('spine_02', o.lean * 0.3 - o.breath * 0.5, o.twist * 0.3, o.side * 0.3);
    turn('spine_03', o.lean * 0.4 - o.breath, o.twist * 0.4, o.side * 0.4);
    turn('neck_01', o.pitch * 0.4 - o.lean * 0.4, o.yaw * 0.4, o.roll * 0.4);
    turn('head', o.pitch * 0.6 - o.lean * 0.4, o.yaw * 0.6, o.roll * 0.6);
    turn('clavicle_l', 0, 0, o.shrug);
    turn('clavicle_r', 0, 0, -o.shrug);
    const down = (i) => {
      const p = par[i];
      if (p < 0) { G[i].copy(L[i]); P[i].copy(at[i]); return; }
      P[i].copy(at[i]).sub(at[p]).applyQuaternion(G[p]).add(P[p]);
      G[i].multiplyQuaternions(G[p], L[i]);
    };
    for (let i = 0; i < G.length; i++) down(i);
    for (const a of Object.values(this.arms)) {
      const S = P[a.u], d = t.copy(a.at).sub(S), D = clamp(d.length(), Math.abs(a.L1 - a.L2) + 0.02, (a.L1 + a.L2) * 0.998);
      d.normalize();
      const c = (a.L1 * a.L1 + D * D - a.L2 * a.L2) / (2 * a.L1 * D), side = a.pole.clone().addScaledVector(d, -a.pole.dot(d)).normalize(), e = S.clone().addScaledVector(d, a.L1 * c).addScaledVector(side, a.L1 * Math.sqrt(Math.max(0, 1 - c * c))), w = S.clone().addScaledVector(d, D),
        d1 = e.clone().sub(S), d2 = w.clone().sub(e), n = d1.clone().cross(d2).normalize();
      G[a.u].multiplyQuaternions(frame(d1, n), a.F1);
      G[a.l].multiplyQuaternions(frame(d2, n), a.F2);
      G[a.h].multiplyQuaternions(frame(a.finger, a.back), a.F3);
      for (const i of [a.u, a.l, a.h]) L[i].copy(q.copy(G[par[i]]).invert()).multiply(G[i]);
      ((P[a.l] = e), (P[a.h] = w));
      const s = a.sg > 0 ? 'l' : 'r';
      FINGERS.forEach((f, j) => {
        for (let z = 1; z < 4; z++) L[k[`${f}_0${z}_${s}`]].setFromAxisAngle(a.curlAxis, a.curl[j] * (z === 2 ? 1.25 : 0.95));
      });
      const ta = a.thumbAxis ?? (a.thumbAxis = a.finger0 ?? V(...this.data.head.hands[s].finger).multiplyScalar(-a.sg));
      L[k[`thumb_01_${s}`]].setFromAxisAngle(ta, a.thumb * 0.6);
      L[k[`thumb_02_${s}`]].setFromAxisAngle(ta, a.thumb * 0.7);
      L[k[`thumb_03_${s}`]].setFromAxisAngle(ta, a.thumb * 0.7);
    }
    this.bones.forEach((b, i) => b.quaternion.copy(L[i]));
    // eyes and lids
    const g = this.gaze, f = this.face;
    this.eyes.forEach((e, i) => e.rotation.set(g.y + this.straight[i][1], g.x + this.straight[i][0], 0, 'YXZ'));
    // Very round eyes sink in a little behind shut lids.
    if (this.sink) this.eyes.forEach((e, i) => e.scale.setScalar(1 - this.sink * clamp(this.face[i ? 'blinkR' : 'blinkL'] ?? 0, 0, 1)));
    const lid = clamp(g.y * 0.9, -0.12, 0.45), w = { ...f, blinkL: Math.max(f.blinkL, lid) , blinkR: Math.max(f.blinkR, lid), wide: f.wide + clamp(-g.y * 1.2, 0, 0.5) };
    for (const m of [this.mesh.skin, this.mesh.hair, this.mesh.fur]) if (m) for (const [n, i] of Object.entries(this.moveIndex)) m.morphTargetInfluences[i] = w[n];
  }
}
// turn that brings (Y, Z) to (d, n made square to d)
function frame(d, n) {
  const y = d.clone().normalize(), z = n.clone().addScaledVector(y, -n.dot(y)).normalize(), x = y.clone().cross(z);
  return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}
export { V, Q, clamp };
