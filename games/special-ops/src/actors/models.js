// models.js: the baked models (assets/models, made in Blender by tools/blender, packed by tools/pack_models.py).
//
// A model is <id>.soi (a JSON head, then its arrays: positions, normals, uvs, bone weights, triangles, in two levels
// of detail) and two pictures: <id>_c.webp (colour; its alpha the occlusion) and <id>_n.webp (the normal in the
// model's own space; its alpha the roughness).
//
// Exported API
//   loadModel(id, opts) -> Promise<model>   kept: the same promise for the same id. opts: { size: the longest side
//                                           of a picture on the card (0: as it is), fineSize: the same for the
//                                           normals and masks alone, anisotropy, skinned }
//   modelNow(id) -> model | null            a model that has arrived
//   model: { id, lods: [BufferGeometry, ...], material, head, map, normalMap, boneLocal(bone) }
//   modelMaterial(map, normalMap, o)        the material that reads the two pictures; o: { skinned, name, skin }
//   modelRev()                              counts the models that have arrived (a soldier looks again when it moves)
// A gun's file (gun_*) holds several pieces on one set of pictures, and a third picture (_m: metal, paint, wear):
//   pieceGeometry(model, lod, name)         one piece, sharing the file's arrays: never dispose of it
//   mergePieces(key, model, lod, list)      several in one, kept by key; list: [[name, { p: [x, y, z], s: [x, y, z] }?], ...]
//   gunMaterial(model, skin)                kept per file and skin; skin: a row of skins.js or null

import { THREE } from '../three.js';

const BASE = new URL('../../assets/models/', import.meta.url);
const asked = new Map();
const here = new Map();
let rev = 0;
export const modelRev = () => rev;
export const modelNow = (id) => here.get(id) || null;

async function picture(url, size, colour, anisotropy) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + ': ' + r.status);
  const blob = await r.blob();
  const o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
  if (size) { o.resizeWidth = size; o.resizeHeight = size; o.resizeQuality = 'high'; }
  let bmp;
  try { bmp = await createImageBitmap(blob, o); } catch { bmp = await createImageBitmap(blob); }
  const t = new THREE.Texture(bmp);
  t.flipY = false;
  t.premultiplyAlpha = false;
  t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = anisotropy || 4;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  return t;
}

function geometries(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, false) !== 0x534f4931) throw new Error('not a model file');
  const jl = dv.getUint32(4, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, jl)));
  const at = 8 + jl;
  const lods = head.lods.map((l) => {
    const g = new THREE.BufferGeometry();
    const n = l.n;
    const q = new Uint16Array(buf, at + l.pos, n * 4);
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = head.min[k] + (q[i * 4 + k] / 65535) * head.size[k];
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const nn = new Int8Array(buf, at + l.nor, n * 4);
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(nn), 4), 3, 0, true));
    const uq = new Uint16Array(buf, at + l.uv, n * 2);
    const uv = new Uint16Array(n * 2);
    for (let i = 0; i < n; i++) { uv[i * 2] = uq[i * 2]; uv[i * 2 + 1] = 65535 - uq[i * 2 + 1]; }   // the pictures' first row is their top
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    if (l.si !== undefined) {
      g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(buf.slice(at + l.si, at + l.si + n * 4)), 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(buf.slice(at + l.sw, at + l.sw + n * 4)), 4, true));
    }
    const m = l.tris * 3;
    g.setIndex(new THREE.BufferAttribute(l.wide ? new Uint32Array(buf.slice(at + l.idx, at + l.idx + m * 4)) : new Uint16Array(buf.slice(at + l.idx, at + l.idx + m * 2)), 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  });
  return { head, lods };
}

// MeshStandardMaterial reading the packed pictures. The normal picture is in the model's own space, so it turns with
// the skin: the vertex shader hands down the turn of every vertex.
export function modelMaterial(map, normalMap, o = {}) {
  const m = new THREE.MeshStandardMaterial({ name: o.name || 'model', map, roughness: 1, metalness: 0, envMapIntensity: 1 });
  const uni = { soiN: { value: normalMap } };
  if (o.uniforms) Object.assign(uni, o.uniforms);
  m.userData.uniforms = uni;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = 'varying mat3 vSoiT;\n' + (o.vertexHead || '') + sh.vertexShader;
    if (o.skinned) {
      sh.vertexShader = sh.vertexShader.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvSoiT = normalMatrix * mat3( skinMatrix );');
    } else {
      sh.vertexShader = sh.vertexShader.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvSoiT = normalMatrix;' + (o.vertexBody || ''));
    }
    if (o.metal) sh.fragmentShader = sh.fragmentShader.replace('#include <metalnessmap_fragment>', o.metal);
    sh.fragmentShader = 'varying mat3 vSoiT;\nuniform sampler2D soiN;\nvec4 soiNow;\nfloat soiAo;\n' + (o.fragmentHead || '') + sh.fragmentShader
      .replace('#include <map_fragment>', `
        vec4 soiC = texture2D( map, vMapUv );
        soiNow = texture2D( soiN, vMapUv );
        soiAo = soiC.a;
        diffuseColor.rgb *= soiC.rgb;
        diffuseColor.a = 1.0;
        ${o.fragmentColour || ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( roughness * soiNow.a, 0.05, 1.0 );\n' + (o.fragmentRough || ''))
      .replace('#include <normal_fragment_maps>', `
        vec3 soiV = vSoiT * ( soiNow.xyz * 2.0 - 1.0 );
        normal = normalize( soiV + normal * 0.0001 );`)
      .replace('#include <aomap_fragment>', `
        ${o.grey ? `reflectedLight.indirectDiffuse = mix( vec3( dot( reflectedLight.indirectDiffuse, vec3( 0.3, 0.5, 0.2 ) ) ), reflectedLight.indirectDiffuse, ${o.grey.toFixed(2)} ) * 1.2;
        reflectedLight.indirectSpecular = mix( vec3( dot( reflectedLight.indirectSpecular, vec3( 0.3, 0.5, 0.2 ) ) ), reflectedLight.indirectSpecular, ${o.grey.toFixed(2)} );` : ''}
        reflectedLight.indirectDiffuse *= soiAo;
        reflectedLight.directDiffuse *= mix( 1.0, soiAo, 0.35 );
        reflectedLight.indirectSpecular *= clamp( pow( clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 ) + soiAo, exp2( -16.0 * roughnessFactor - 1.0 ) ) - 1.0 + soiAo, 0.0, 1.0 );`);
  };
  m.customProgramCacheKey = () => 'soi-' + (o.skinned ? 's' : 'r') + (o.key || '');
  return m;
}

// ---- guns ----

const GUN_HEAD = `
uniform sampler2D soiM;
uniform sampler2D skinMap;
uniform vec4 skinA;      // tile (1 / metres), roughness, metal, strength
uniform vec4 skinB;      // wear kept 0..1, greyed 0..1, along (1: the picture runs once along the gun; 2: rolled round y, a sleeve), -
uniform vec3 skinTint;
varying vec3 vSoiP;
vec3 soiMask;
float soiPaint;
`;
const GUN_COLOUR = `
        soiMask = texture2D( soiM, vMapUv ).rgb;
        soiPaint = soiMask.g * skinA.w * ( 1.0 - clamp( soiMask.b * skinB.x * 1.6, 0.0, 1.0 ) );
        // the bake's blacks are a studio's: brought up to what the game's light needs, the worn edges most of all
        diffuseColor.rgb = diffuseColor.rgb * mix( 1.75, 1.45, soiMask.r ) + vec3( 0.10, 0.097, 0.09 ) * soiMask.b * soiAo;
        if ( skinA.w > 0.5 ) {
          vec3 an = abs( soiNow.xyz * 2.0 - 1.0 );
          vec2 su = an.x > max( an.y, an.z ) ? vec2( vSoiP.z, vSoiP.y ) : an.y > an.z ? vec2( vSoiP.z, vSoiP.x + 0.31 ) : vec2( vSoiP.x + 0.17, vSoiP.y );
          if ( skinB.z > 1.5 ) su = vec2( atan( vSoiP.x, - vSoiP.z ) * 0.05, vSoiP.y ) * skinA.x;
          else su = skinB.z > 0.5 ? vec2( ( vSoiP.z + 0.55 ) / 0.9, su.y * skinA.x ) : su * skinA.x;
          vec3 sk = texture2D( skinMap, su ).rgb;
          sk = mix( sk, vec3( dot( sk, vec3( 0.3, 0.55, 0.15 ) ) ), skinB.y ) * skinTint;
          // the baked shade of the part stays on the paint (hollows, dust), and the maker's marks stay readable
          float lum = clamp( dot( soiC.rgb, vec3( 0.3, 0.55, 0.15 ) ) * 22.0, 0.55, 1.5 );
          float mark = smoothstep( 0.20, 0.40, dot( soiC.rgb, vec3( 0.333 ) ) ) * ( 1.0 - soiMask.r );
          diffuseColor.rgb = mix( diffuseColor.rgb, sk * mix( 1.0, lum, 0.45 ), soiPaint * ( 1.0 - mark ) );
        }`;

let blankTex = null;
function blank() {
  if (!blankTex) {
    blankTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    blankTex.needsUpdate = true;
  }
  return blankTex;
}
const gunMats = new Map();
export function gunMaterial(model, skin) {
  const key = model.id + '|' + (skin ? skin.id : '');
  let m = gunMats.get(key);
  if (m) return m;
  m = modelMaterial(model.map, model.normalMap, {
    name: key, key: '-gun', grey: 0.4,    // the sky's blue does not dye black steel and gloves
    uniforms: {
      soiM: { value: model.maskMap },
      skinMap: { value: (skin && skin.texture && skin.texture()) || blank() },
      skinA: { value: new THREE.Vector4(skin ? 1 / skin.tile : 1, skin ? skin.rough : 0.5, skin ? skin.metal : 0, skin ? 1 : 0) },
      skinB: { value: new THREE.Vector4(skin && skin.wear !== undefined ? skin.wear : 1, (skin && skin.dull) || 0, skin && skin.round ? 2 : skin && skin.along ? 1 : 0, 0) },
      skinTint: { value: new THREE.Color(skin && skin.tint ? skin.tint : '#ffffff') },
    },
    vertexHead: 'varying vec3 vSoiP;\n',
    vertexBody: '\nvSoiP = position;',
    fragmentHead: GUN_HEAD,
    fragmentColour: GUN_COLOUR,
    fragmentRough: 'roughnessFactor = mix( roughnessFactor, clamp( skinA.y + ( soiNow.a - 0.5 ) * 0.35, 0.08, 1.0 ), soiPaint );\n',
    metal: 'float metalnessFactor = mix( soiMask.r, skinA.z, soiPaint );',
  });
  gunMats.set(key, m);
  return m;
}

const pieceGeos = new Map();
export function pieceGeometry(model, lod, name) {
  const key = model.id + '|' + lod + '|' + name;
  let g = pieceGeos.get(key);
  if (g) return g;
  const pc = model.head.pieces[name];
  if (!pc) return null;
  const src = model.lods[lod];
  const [at, n] = pc.runs[lod];
  g = new THREE.BufferGeometry();
  for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
  g.setIndex(new THREE.BufferAttribute(src.index.array.slice(at, at + n), 1));
  g.boundingBox = new THREE.Box3(new THREE.Vector3().fromArray(pc.min), new THREE.Vector3().fromArray(pc.max));
  g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
  pieceGeos.set(key, g);
  return g;
}

const merged = new Map();
export function mergePieces(key, model, lod, list) {
  const k = model.id + '|' + lod + '|' + key;
  let g = merged.get(k);
  if (g) return g;
  const src = model.lods[lod];
  const ps = src.attributes.position;
  const ns = src.attributes.normal;
  const us = src.attributes.uv;
  const pos = [];
  const nor = [];
  const uv = [];
  const idx = [];
  for (const [name, pl] of list) {
    const pc = model.head.pieces[name];
    if (!pc) continue;
    const [at, n] = pc.runs[lod];
    const map = new Map();
    const p = (pl && pl.p) || [0, 0, 0];
    const s = (pl && pl.s) || [1, 1, 1];
    for (let i = at; i < at + n; i++) {
      const v = src.index.array[i];
      let w = map.get(v);
      if (w === undefined) {
        w = pos.length / 3;
        map.set(v, w);
        pos.push(ps.getX(v) * s[0] + p[0], ps.getY(v) * s[1] + p[1], ps.getZ(v) * s[2] + p[2]);
        nor.push(ns.getX(v), ns.getY(v), ns.getZ(v));
        uv.push(us.getX(v), us.getY(v));
      }
      idx.push(w);
    }
  }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(new THREE.BufferAttribute(pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
  g.computeBoundingSphere();
  g.computeBoundingBox();
  merged.set(k, g);
  return g;
}

export function loadModel(id, opts = {}) {
  if (asked.has(id)) return asked.get(id);
  const p = (async () => {
    const r = await fetch(new URL(id + '.soi', BASE));
    if (!r.ok) throw new Error('model ' + id + ': ' + r.status);
    const gun = id.startsWith('gun_');
    const [{ head, lods }, map, normalMap, maskMap] = await Promise.all([r.arrayBuffer().then(geometries),
      picture(new URL(id + '_c.webp', BASE), opts.size, true, opts.anisotropy), picture(new URL(id + '_n.webp', BASE), opts.fineSize || opts.size, false, opts.anisotropy),
      gun ? picture(new URL(id + '_m.webp', BASE), opts.fineSize || 0, false, opts.anisotropy) : null]);
    const model = { id, head, lods, map, normalMap, maskMap, material: null, binds: null, local: null };
    if (head.bind) {
      // each bone's frame in the pose the model was made in, the other way round: what a skeleton needs
      model.binds = head.bind.map((b) => new THREE.Matrix4().set(b[0], b[1], b[2], b[9], b[3], b[4], b[5], b[10], b[6], b[7], b[8], b[11], 0, 0, 0, 1).invert());
      for (const g of lods) {
        g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2.4);
        g.boundingBox = new THREE.Box3(new THREE.Vector3(-2.4, -1.5, -2.4), new THREE.Vector3(2.4, 3.3, 2.4));
      }
    }
    if (!opts.bare && !gun) model.material = modelMaterial(map, normalMap, { skinned: !!head.bind, name: id });
    here.set(id, model);
    rev++;
    return model;
  })();
  asked.set(id, p);
  p.catch(() => asked.delete(id));
  return p;
}

// The skin's points that belong to a bone, in that bone's own frame (for wounds: how far out the cloth lies).
export function boneLocal(model, bone) {
  if (!model.local) {
    model.local = [];
    const g = model.lods[model.lods.length - 1];
    const p = g.attributes.position;
    const si = g.attributes.skinIndex;
    const sw = g.attributes.skinWeight;
    const v = new THREE.Vector3();
    const lists = model.binds.map(() => []);
    for (let i = 0; i < p.count; i++) {
      for (let k = 0; k < 4; k++) {
        if (sw.getComponent(i, k) < 0.4) continue;
        const b = si.getComponent(i, k);
        v.fromBufferAttribute(p, i).applyMatrix4(model.binds[b]);
        lists[b].push(v.x, v.y, v.z);
      }
    }
    model.local = lists.map((l) => new Float32Array(l));
  }
  return model.local[bone];
}
