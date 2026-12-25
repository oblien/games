import {
  STYLIZED
} from './style.js';
import T from './three.js';
import {
  comfort
} from '../fx/comfort.js';
import {
  ANISO
} from './gfx.js';

// Share the tile data between town, arena and asynchronous scenery kits.
const tiles = new Map();
export function tile(name, normal = false) {
  const key = name + (normal ? '-n' : '');
  if (!tiles.has(key)) {
    const url = new URL((STYLIZED ? '../../assets/tex/painted/' : '../../assets/tex/oldcity/') + key + '.jpg', import.meta.url);
    const map = new T.TextureLoader().load(url.href, texture => texture.dispatchEvent({
      type: 'load'
    }));
    if (!normal) map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.anisotropy = comfort.coarse ? 2 : ANISO;
    tiles.set(key, map);
  }
  return tiles.get(key);
}

export function finish(material, name, amount = .55) {
  material.map = tile(name);
  material.bumpMap = null;
  if (!comfort.coarse) {
    material.normalMap = tile(name, true);
    material.normalScale.set(amount, amount);
  }
  return material;
}

// The castle's extra sky light and warm bounce keep shaded faces readable.
export function shadeFill(material, strength) {
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * ${strength.toFixed(2)}
        + 0.09 * material.diffuseColor * vec3(1.0, 0.92, 0.8);`);
  };
  material.customProgramCacheKey = () => 'shadeFill' + strength;
  return material;
}

export function castleStone(options = {}) {
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: .9,
    ...options
  });
  return shadeFill(finish(material, 'limestone'), 1.24);
}

// A carving or loose rock is one stone. Sample the face of a single block
// so the mortar lines don't run through it, even on models without UVs.
export const stoneFaceUV = STYLIZED ? [.025, .85, .515, .985] : [.065, .85, .318, .985];
export function stoneFace(geometry) {
  geometry.computeBoundingBox();
  const {
    min,
    max
  } = geometry.boundingBox;
  const [u0, v0, u1, v1] = stoneFaceUV;
  const p = geometry.attributes.position;
  const uv = new T.BufferAttribute(new Float32Array(p.count * 2), 2);
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) - min.x) / (max.x - min.x);
    const v = (p.getY(i) - min.y) / (max.y - min.y);
    uv.setXY(i, u0 + (u1 - u0) * u, v0 + (v1 - v0) * v);
  }
  geometry.setAttribute('uv', uv);
  return geometry;
}