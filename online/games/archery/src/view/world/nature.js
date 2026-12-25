// Grass and flowers: a fixed number of tufts that wrap around the camera, planted by the ground mask. One draw each, no work per frame.
import * as THREE from 'three';
import { CLOCK } from './materials.js';

/** Three crossed cards of painted blades. Sheet cell "grass" (tools/world/geo.mjs): 3 tufts side by side. */
function fan() {
  const pos = [], uv = [], petal = [], X = 1024 / 2048, W = 768 / 2048 / 3, V = 1 - 192 / 1024;
  for (let j = 0; j < 3; j++) {
    const a = j * 2.26, dx = Math.cos(a), dz = Math.sin(a), h = [0.142, 0.186, 0.158][j];
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      const s = (u - 0.5) * 0.48, t = 0.027 + v * 0.055;
      pos.push(dx * s - dz * t, h * v - 0.004, dz * s + dx * t);
      uv.push(X + W * (j + 0.02 + 0.96 * u), V + (191 / 1024) * v * 0.985);
      petal.push(0, 0, 0, 0);
    }
  }
  return { pos, uv, petal };
}
/** Three small daisies on bent stems. uv points at the white cell. */
function flowers() {
  const pos = [], uv = [], petal = [], white = [1984 / 2048, 1 - 64 / 1024];
  const tri = (a, b, c, colour) => { for (const p of [a, b, c]) pos.push(...p), uv.push(...white), petal.push(...colour, 1); };
  for (let j = 0; j < 3; j++) {
    const a = j * 2.4, x = Math.sin(a) * 0.106, z = Math.cos(a) * 0.106, h = [0.33, 0.24, 0.28][j], r = j ? 0.05 : 0.064, green = [0.1, 0.24, 0.05];
    tri([-0.006, 0, 0], [0.006, 0, 0], [x, h, z], green);
    tri([0, 0, -0.006], [0, 0, 0.006], [x, h, z], green);
    for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2, p = (k, d) => [x + Math.cos(t + k) * d, h + 0.012 + 0.3 * d * Math.cos(t + k - a), z + Math.sin(t + k) * d]; tri([x, h + 0.004, z], p(-0.42, r), p(0.42, r), [-1, -1, -1]); }
    for (let i = 0; i < 4; i++) { const t = (i / 4) * Math.PI * 2; tri([x, h + 0.03, z], [x + Math.cos(t) * 0.02, h + 0.018, z + Math.sin(t) * 0.02], [x + Math.cos(t + 1.571) * 0.02, h + 0.018, z + Math.sin(t + 1.571) * 0.02], [1, 0.52, 0.04]); }
  }
  return { pos, uv, petal };
}

/** @param {any} materials from createMaterials @param {{phone:boolean, reducedMotion:boolean}} settings */
export function createGrass(materials, settings) {
  const field = { value: new THREE.Vector4(0, 0, 40, 1) }, mask = { value: null }, area = { value: new THREE.Vector3(0, 0, 0.01) }, bounds = { value: new THREE.Vector4(-1e3, -1e3, 1e3, 1e3) };
  const material = new THREE.MeshLambertMaterial({ map: materials.sheet, alphaTest: 0.3, side: THREE.DoubleSide });
  material.customProgramCacheKey = () => 'grass';
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uField: field, uMask: mask, uArea: area, uBounds: bounds, uTime: CLOCK, uWind: { value: settings.reducedMotion ? 0 : 1 } });
    s.vertexShader = ('attribute vec4 cell, petal; varying vec4 vTint; varying float vUp; uniform vec4 uField, uBounds; uniform sampler2D uMask; uniform vec3 uArea; uniform float uTime, uWind;\n' + s.vertexShader)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize( vec3( position.x * 0.8, 1.0, position.z * 0.8 ) );')
      .replace('#include <begin_vertex>', `
  vec2 spot = cell.xy + uField.z * floor( ( uField.xy - cell.xy ) / uField.z + 0.5 );
  vec3 land = textureLod( uMask, vec2( spot.x - uArea.x, uArea.y - spot.y ) * uArea.z + 0.5, 0.0 ).rgb;
  float lush = 0.5 + 0.5 * sin( spot.x * 0.76 + sin( spot.y * 0.63 ) * 2.0 ) * cos( spot.y * 0.47 );
  float patchy = 0.5 + 0.5 * sin( spot.x * 1.9 + 2.0 * sin( spot.y * 1.3 ) ) * sin( spot.y * 1.7 + spot.x * 0.4 );
  float keep = step( land.r, 0.30 + 0.35 * fract( cell.w * 7.3 ) ) * step( land.b, 0.22 ) * step( land.g, 0.60 ) * step( uBounds.x, spot.x ) * step( spot.x, uBounds.z ) * step( uBounds.y, spot.y ) * step( spot.y, uBounds.w );
  float grown = keep * uField.w * smoothstep( 1.0, 0.78, length( spot - uField.xy ) / ( uField.z * 0.5 ) ) * ( 0.75 + 0.8 * fract( cell.w * 3.7 ) + 0.55 * patchy * ( 1.0 - 0.6 * lush ) + 0.35 * smoothstep( 0.12, 0.5, land.g ) );
  if ( petal.w > 0.5 ) grown *= step( 0.62, patchy ) * 0.85;
  float ca = cos( cell.z ), sa = sin( cell.z );
  vec3 transformed = vec3( position.x * ca - position.z * sa, position.y * ( 0.8 + 0.45 * cell.w ), position.x * sa + position.z * ca ) * grown;
  float gust = sin( dot( spot, vec2( 0.61, 0.32 ) ) - uTime * 1.72 ) + 0.35 * sin( dot( spot, vec2( 1.5, -0.8 ) ) - uTime * 3.1 );
  transformed.xz += vec2( 0.96, 0.42 ) * gust * transformed.y * transformed.y * 0.5 * uWind;
  transformed.xz += spot;
  vec3 lawn = vec3( 0.124 + 0.100 * lush, 0.250 + 0.095 * lush, 0.072 - 0.026 * lush ) * ( 0.86 + 0.3 * cell.w );
  vec3 bloom = cell.w < 0.3 ? vec3( 1.0, 0.86, 0.72 ) : cell.w < 0.55 ? vec3( 1.0, 0.56, 0.06 ) : cell.w < 0.8 ? vec3( 0.92, 0.26, 0.17 ) : vec3( 0.46, 0.36, 1.0 );
  vTint = petal.w > 0.5 ? vec4( petal.x < 0.0 ? bloom : petal.xyz, 1.0 ) : vec4( lawn, 0.0 );
  vUp = position.y * 6.0;`);
    s.fragmentShader = ('varying vec4 vTint; varying float vUp;\n' + s.fragmentShader)
      .replace('#include <map_fragment>', `
  vec4 blade = texture2D( map, vMapUv );
  if ( vTint.w > 0.5 ) diffuseColor.rgb = vTint.rgb;
  else { diffuseColor.a = blade.a; diffuseColor.rgb = vTint.rgb * ( 0.55 + 1.05 * blade.r ) * mix( vec3( 0.62, 0.74, 0.78 ), vec3( 1.5, 1.46, 1.15 ), clamp( vUp, 0.0, 1.0 ) ); }`)
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n  reflectedLight.indirectDiffuse += material.diffuseColor * vec3( 0.11, 0.12, 0.12 ) + vec3( 0.006, 0.011, 0.008 );')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  gl_FragColor.a = 0.25;');
  };
  const root = new THREE.Group();
  let meshes = [], size = 40;
  /** @param {number} edge metres @param {number} count tufts @param {number} blooms */
  function plant(edge, count, blooms) {
    size = edge;
    for (const m of meshes) root.remove(m), m.geometry.dispose();
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    meshes = [[fan(), count], [flowers(), blooms]].filter(([, n]) => n > 0).map(([shape, n]) => {
      const g = new THREE.InstancedBufferGeometry(), side = Math.ceil(Math.sqrt(n)), step = edge / side, cells = new Float32Array(side * side * 4);
      for (let i = 0; i < side * side; i++) cells.set([((i % side) + 0.1 + 0.8 * random()) * step, (Math.floor(i / side) + 0.1 + 0.8 * random()) * step, random() * 6.28, random()], i * 4);
      g.setAttribute('position', new THREE.Float32BufferAttribute(shape.pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(shape.uv, 2));
      g.setAttribute('petal', new THREE.Float32BufferAttribute(shape.petal, 4));
      g.setAttribute('cell', new THREE.InstancedBufferAttribute(cells, 4));
      g.instanceCount = side * side;
      const m = new THREE.Mesh(g, material);
      m.frustumCulled = false;
      m.receiveShadow = true;
      m.name = 'grass';
      root.add(m);
      return m;
    });
  }
  const ahead = new THREE.Vector3();
  return {
    root, plant,
    /** @param {THREE.Texture} picture @param {{x:number,z:number,size:number}} a @param {number[]} b x0 z0 x1 z1 where grass may grow */
    place(picture, a, b) { mask.value = picture; area.value.set(a.x, a.z, 1 / a.size); bounds.value.set(...b); },
    update(camera) {
      camera.getWorldDirection(ahead);
      const k = (size * 0.36) / (Math.hypot(ahead.x, ahead.z) || 1);
      field.value.set(camera.position.x + ahead.x * k, camera.position.z + ahead.z * k, size, 1);
      root.visible = camera.position.y < 40;
    },
    dispose() { for (const m of meshes) m.geometry.dispose(); material.dispose(); root.removeFromParent(); },
  };
}

/** Trees of the kit as instances. list: [x, z, scale, kind, far]. kinds: meshes 'tree<kind>.near' and '.low'. */
export function plantTrees(kit, material, list, { low = false, y = 0 } = {}) {
  const root = new THREE.Group(), groups = new Map(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(), tint = new THREE.Color();
  list.forEach((t, i) => { const key = 'tree' + t[3] + (t[4] || low ? '.low' : '.near'); if (!groups.has(key)) groups.set(key, []); groups.get(key).push([t, i]); });
  for (const [key, items] of groups) {
    const source = kit[key];
    if (!source) continue;
    const mesh = new THREE.InstancedMesh(source.geometry, material, items.length);
    items.forEach(([t, i], n) => {
      const r = Math.abs(Math.sin(i * 127.1 + t[0] * 3.7) * 43758.5) % 1;
      m.compose(p.set(t[0], t[5] ?? y, t[1]), q.setFromAxisAngle(up, r * 6.28), s.setScalar(t[2] * (0.94 + 0.13 * r)));
      mesh.setMatrixAt(n, m.multiply(source.matrix));
      mesh.setColorAt(n, tint.setRGB(0.92 + 0.16 * r, 0.96 + 0.08 * ((r * 7) % 1), 0.86 + 0.2 * ((r * 13) % 1)));
    });
    mesh.computeBoundingSphere();
    mesh.receiveShadow = !low;
    mesh.name = key;
    root.add(mesh);
  }
  return root;
}
