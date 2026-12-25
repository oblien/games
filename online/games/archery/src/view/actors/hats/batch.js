// Draws every hat of the world with one draw call, plus one for their shadows.
// One material for all: vertex colours, metal, glass and glowing parts, and the ribbon in the colour of the owner.
import { HATS } from '../../../data/hats.js';
import { FX_STEPS } from './kit.js';
import { buildHat } from './models.js';

export const CAPACITY = 260;

/** Extra number per hat: tens = how see-through (0 to 9), rest = how much it lights up (0 to 0.99). */
const extra = (fade, glow) => Math.round(Math.min(9, Math.max(0, fade * 10))) * 10 + Math.min(0.99, Math.max(0, glow)) * 9;

export function hatMaterial(THREE) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide });
  m.name = 'Hats';
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'varying float vKind; varying vec2 vExtra;\n' + s.vertexShader.replace('#include <color_vertex>', `
      vKind = floor(color.a * ${FX_STEPS}.0 + 0.5);
      vColor = vec4(color.rgb * color.rgb, 1.0);
      vExtra = vec2(0.0);
      #ifdef USE_BATCHING_COLOR
        int hatId = int(getIndirectIndex(gl_DrawID)), across = textureSize(batchingColorTexture, 0).x;
        vec4 owner = texelFetch(batchingColorTexture, ivec2(hatId % across, hatId / across), 0);
        if (abs(vKind - 1.0) < 0.5) vColor.rgb *= owner.rgb;
        vExtra = vec2(floor(owner.a / 10.0) / 10.0, mod(owner.a, 10.0) / 9.0);
      #endif`);
    s.fragmentShader = 'varying float vKind; varying vec2 vExtra;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `
      diffuseColor.rgb *= vColor.rgb;
      int kind = int(vKind + 0.5);
      vec2 cell = mod(floor(gl_FragCoord.xy), 4.0);
      float grid = mod(cell.x * 5.0 + cell.y * 9.0 + floor(cell.y * 0.5) * 3.0, 16.0) / 16.0 + 0.03;
      if (vExtra.x > grid) discard;
      if (kind == 4) { // glass: only its rim and its glints are there
        vec3 e = normalize(vViewPosition), g = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
        float rim = 1.0 - abs(dot(e, g)), glint = smoothstep(0.93, 0.97, dot(reflect(-e, g), normalize(vec3(-0.45, 0.72, 0.5))));
        if (max(smoothstep(0.55, 0.98, rim) * 0.95, glint) < grid) discard;
        diffuseColor.rgb = mix(vec3(0.62, 0.88, 1.0), vec3(1.0), glint);
      }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (kind == 3) roughnessFactor = 0.34; else if (kind == 1) roughnessFactor = 0.5;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif (kind == 3) metalnessFactor = 0.35;')
      .replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      {
        vec3 e = normalize(vViewPosition);
        float edge = pow(1.0 - clamp(dot(normal, e), 0.0, 1.0), 3.0);
        totalEmissiveRadiance += edge * (diffuseColor.rgb * 0.22 + vec3(0.03, 0.045, 0.08));
        if (kind == 3) { // two bands of sky, the way the armour of the archers shines
          float sky = dot(reflect(-e, normal), vec3(0.36, 0.91, 0.19));
          float shine = smoothstep(0.63, 0.94, sky) + 0.45 * smoothstep(0.8, 0.99, -sky);
          totalEmissiveRadiance += (0.3 * shine + 0.25 * edge) * (diffuseColor.rgb + vec3(0.06, 0.09, 0.15));
        }
        if (kind == 1) totalEmissiveRadiance += diffuseColor.rgb * 0.28;
        if (kind == 2) totalEmissiveRadiance += diffuseColor.rgb * 1.6;
        totalEmissiveRadiance += vExtra.y * (0.45 * diffuseColor.rgb + vec3(0.55) * (0.35 + edge));
      }`);
  };
  m.customProgramCacheKey = () => 'archery-hats';
  return m;
}

/** @param {typeof import('three')} THREE  @param {{shadowOwn?:boolean}} o shadowOwn: only hats pushed with `own` throw a shadow (phones) */
export function createHatBatch(THREE, { shadowOwn = false } = {}) {
  const material = hatMaterial(THREE), ids = [], m = new THREE.Matrix4();
  let mesh = null, count = 0, before = 0;
  const own = new Uint8Array(CAPACITY), kinds = new Int16Array(CAPACITY).fill(-1);

  /** Builds all models, a few per call so that nothing stutters. */
  async function build(pause = () => new Promise((r) => setTimeout(r, 0))) {
    const list = [];
    for (const h of HATS) {
      list.push(buildHat(h.id, 1), buildHat(h.id, 0.5));
      if (list.length % 6 === 0) await pause();
    }
    const v = list.reduce((n, g) => n + g.position.length / 3, 0), i = list.reduce((n, g) => n + g.index.length, 0);
    const batch = new THREE.BatchedMesh(CAPACITY, v, i, material);
    batch.name = 'Hats';
    batch.sortObjects = false;
    batch.frustumCulled = false;
    batch.castShadow = true;
    batch.receiveShadow = true;
    for (const g of list) {
      const b = new THREE.BufferGeometry();
      b.setAttribute('position', new THREE.BufferAttribute(g.position, 3));
      b.setAttribute('normal', new THREE.BufferAttribute(g.normal, 3));
      b.setAttribute('color', new THREE.BufferAttribute(g.color, 4, true));
      b.setIndex(new THREE.BufferAttribute(g.index, 1));
      ids.push(batch.addGeometry(b));
    }
    for (let n = 0; n < CAPACITY; n++) batch.setVisibleAt(batch.addInstance(ids[0]), false);
    batch.setColorAt(0, new THREE.Color(1, 1, 1));
    if (shadowOwn) {
      const cast = batch.onBeforeShadow.bind(batch);
      batch.onBeforeShadow = (...a) => {
        const info = batch._instanceInfo;
        for (let n = 0; n < count; n++) if (!own[n]) info[n].visible = false;
        cast(...a);
        for (let n = 0; n < count; n++) info[n].visible = true;
      };
    }
    mesh = batch;
    return batch;
  }

  return {
    build, material,
    get mesh() { return mesh; },
    get count() { return count; },
    begin() { count = 0; },
    /**
     * @param {number} k kind  @param {any} p pose of tower.js  @param {{r:number,g:number,b:number}} color of the owner, linear
     * @param {{far?:boolean,fade?:number,glow?:number,own?:boolean}} [o]
     */
    push(k, p, color, { far = false, fade = 0, glow = 0, own: mine = false } = {}) {
      if (!mesh || count >= CAPACITY) return;
      const n = count++, geo = ids[Math.min(HATS.length - 1, k) * 2 + (far ? 1 : 0)], e = m.elements;
      // Upright direction u, front turned by yaw around it. Models look along +z, a yaw of 0 looks along +x.
      const { ux, uy, uz } = p, fx0 = Math.cos(p.yaw), fz0 = Math.sin(p.yaw), d = fx0 * ux + fz0 * uz;
      let fx = fx0 - d * ux, fy = -d * uy, fz = fz0 - d * uz;
      const l = Math.hypot(fx, fy, fz) || 1;
      (fx /= l), (fy /= l), (fz /= l);
      const rx = uy * fz - uz * fy, ry = uz * fx - ux * fz, rz = ux * fy - uy * fx, s = p.s, w = s * (1 + (1 - p.sy) * 0.45), h = s * p.sy;
      (e[0] = rx * w), (e[1] = ry * w), (e[2] = rz * w), (e[3] = 0);
      (e[4] = ux * h), (e[5] = uy * h), (e[6] = uz * h), (e[7] = 0);
      (e[8] = fx * w), (e[9] = fy * w), (e[10] = fz * w), (e[11] = 0);
      (e[12] = p.x), (e[13] = p.y), (e[14] = p.z), (e[15] = 1);
      mesh._matricesTexture.image.data.set(e, n * 16);
      const c = mesh._colorsTexture.image.data;
      (c[n * 4] = color.r), (c[n * 4 + 1] = color.g), (c[n * 4 + 2] = color.b), (c[n * 4 + 3] = extra(fade, glow));
      if (kinds[n] !== geo) mesh.setGeometryIdAt(n, (kinds[n] = geo));
      own[n] = mine ? 1 : 0;
    },
    end() {
      if (!mesh) return;
      for (let n = count; n < before; n++) mesh.setVisibleAt(n, false);
      for (let n = before; n < count; n++) mesh.setVisibleAt(n, true);
      before = count;
      mesh.visible = count > 0;
      if (!count) return;
      mesh._matricesTexture.needsUpdate = true;
      mesh._colorsTexture.needsUpdate = true;
    },
    dispose() {
      mesh?.dispose();
      material.dispose();
    },
  };
}
