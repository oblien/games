// Materials of the archers. The painted cloth is the original's (A/src/cosmetics/fantasy.js): dyes, leather, gold and gems by slot, combed hair, elf eyes.
// New: a rim in the colour of the team, a white flash when hit, the shimmer of a fresh spawn, frost, thorns, sparks, dithered fading.
import * as THREE from 'three';

/** Time for everything that moves on its own. */
export const clock = { value: 0 };
const GRID = 'vec2 cell = mod(floor(gl_FragCoord.xy), 4.0); float grid = mod(cell.x * 5.0 + cell.y * 9.0 + floor(cell.y * 0.5) * 3.0, 16.0) / 16.0 + 0.03;';

/**
 * @param {THREE.Texture|null} map  @param {number[][]} tints nine linear colours
 * userData.u: rim (Color), state (x flash, y safe, z frost, w sparks), more (x thorns, y fade, z away)
 */
export function clothMaterial(map, tints) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.8 });
  m.name = 'Archer';
  const u = (m.userData.u = { tints: { value: tints.map((t) => new THREE.Vector3(...t)) }, rim: { value: new THREE.Color(0, 0, 0) }, state: { value: new THREE.Vector4() }, more: { value: new THREE.Vector4() }, time: clock });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec4 cloth; varying vec2 sewn; varying vec3 vModel;\n' + s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nsewn = vec2(cloth.x / 10.0, cloth.y / 128.0);')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\nvModel = transformed;');
    s.fragmentShader = 'varying vec2 sewn; varying vec3 vModel; uniform vec3 tints[9]; uniform vec3 rim; uniform vec4 state, more; uniform float time;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `
      #include <map_fragment>
      if (more.y > 0.01) { ${GRID} if (more.y > grid) discard; }
      int slot = int(sewn.x + 0.5) - 10;
      if (slot >= 0) { // shade runs towards a cooler, richer version of the colour, not towards black
        vec3 c = tints[slot]; float k = sewn.y;
        diffuseColor.rgb = k < 1.0 ? c * mix(vec3(0.15, 0.11, 0.17), vec3(1.0), k) : c * k + vec3(0.035) * (k - 1.0);
      } else if (sewn.x > 2.5) { // hair: comb fine strands along the surface
        vec3 swatch = texture2D(map, vec2(0.221, 0.985)).rgb;
        float t = vMapUv.y, u = vMapUv.x + 0.035 * sin(6.0 * t + vMapUv.x * 2.0);
        float strands = 0.09 * sin(31.4 * u) + 0.065 * sin(56.5 * u + 2.0 * t) + 0.05 * sin(100.5 * u);
        strands *= 1.0 - smoothstep(0.016, 0.095, fwidth(u));
        float gleam = pow(max(0.0, cos(t * 8.0 - 2.9 + 0.55 * sin(4.0 * u))), 8.0);
        float k = sewn.y * (0.87 + strands + 0.07 * cos(12.56 * u) + 0.24 * gleam);
        vec3 base = mix(swatch, vec3(dot(swatch, vec3(0.3, 0.6, 0.1))), 0.13);
        diffuseColor.rgb = base * k * mix(vec3(0.54, 0.28, 0.29), vec3(1.0, 0.98, 0.99), smoothstep(0.07, 0.95, k)) + vec3(0.052, 0.042, 0.035) * gleam * sewn.y;
      } else { // skin: lifted and a little richer, to sit with the painted cloth
        vec3 c = pow(diffuseColor.rgb, vec3(0.84)); float g = dot(c, vec3(0.3, 0.59, 0.11));
        diffuseColor.rgb = max(vec3(0.0), mix(vec3(g), c, 1.14)) * 1.06 * sewn.y;
        if (sewn.x > 1.5) { // eyes of the elves
          vec2 iris = (vMapUv - vec2(0.874, 0.625)) * 38.0;
          float radius = length(iris);
          vec3 teal = mix(vec3(0.005, 0.26, 0.34), vec3(0.05, 0.92, 0.76), smoothstep(-0.6, 0.65, iris.y));
          teal *= smoothstep(0.28, 0.42, radius) * (1.0 - smoothstep(0.71, 0.96, radius));
          teal += 1.3 * (1.0 - smoothstep(0.10, 0.23, length(iris - vec2(0.21, -0.22))));
          diffuseColor.rgb = mix(diffuseColor.rgb, teal, 1.0 - smoothstep(0.94, 1.06, radius));
        }
      }
      if (state.z > 0.01) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.8, 1.0) * (0.55 + 0.45 * dot(diffuseColor.rgb, vec3(0.5))), state.z * 0.62);
      if (more.x > 0.01) { // vines climb up the legs
        float vine = smoothstep(0.82, 0.95, sin(vModel.y * 13.0 + atan(vModel.x, vModel.z) * 2.0)) * smoothstep(1.35, 0.7, vModel.y) * more.x;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.33, 0.04), vine);
      }
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))), more.z * 0.75);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (slot == 3 || slot == 6) roughnessFactor = 0.34; else if (slot == 2) roughnessFactor = 0.58;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif (slot == 3 || slot == 6) metalnessFactor = 0.35;')
      .replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      {
        vec3 eye = normalize(vViewPosition);
        float open = clamp(dot(normal, eye), 0.0, 1.0), edge = pow(1.0 - open, 3.0);
        if (slot == 3 || slot == 6 || slot == 8) { // two bands of reflected sky keep the bevels readable in shadow
          float sky = dot(reflect(-eye, normal), vec3(0.36, 0.91, 0.19));
          float shine = smoothstep(0.63, 0.94, sky) + 0.45 * smoothstep(0.80, 0.99, -sky);
          vec3 tint = tints[slot];
          totalEmissiveRadiance += (0.28 * shine + 0.36 * edge) * (tint + vec3(0.062, 0.09, 0.16));
          if (slot == 8) totalEmissiveRadiance += tint * sewn.y * 0.83 + vec3(0.48) * shine;
        }
        totalEmissiveRadiance += rim * edge * 0.85 + vec3(0.02, 0.03, 0.05) * edge;
        if (state.y > 0.01) { // cannot be hurt: bands of light run up
          float band = smoothstep(0.72, 1.0, sin(vModel.y * 8.0 - time * 7.0));
          totalEmissiveRadiance += state.y * (vec3(0.5, 0.78, 1.0) * (0.10 + 0.55 * band) + vec3(0.75, 0.92, 1.0) * edge * 1.3);
        }
        if (state.z > 0.01) totalEmissiveRadiance += state.z * vec3(0.35, 0.7, 1.0) * edge * 0.8;
        if (state.w > 0.01) {
          float jag = abs(sin(vModel.y * 9.0 + sin(vModel.x * 21.0 + time * 31.0) * 1.7 + floor(time * 14.0) * 2.4));
          totalEmissiveRadiance += state.w * vec3(0.55, 0.75, 1.0) * (smoothstep(0.09, 0.0, jag) * 2.2 + edge * 0.8);
        }
        totalEmissiveRadiance += state.x * vec3(1.0, 0.97, 0.92) * (0.75 + 0.5 * edge);
      }`);
  };
  m.customProgramCacheKey = () => 'archer-cloth';
  return m;
}

/** Bow: metal, leather, wood and light in one mesh. userData.u: flex (0 straight, 1 fully drawn), more (y fade), rim */
export function bowMaterial(glow) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.4 });
  m.name = 'Bow';
  const u = (m.userData.u = { flex: { value: 0 }, power: { value: 0 }, glow: { value: new THREE.Color(glow) }, more: { value: new THREE.Vector4() }, time: clock });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec3 bent, bentNormal; attribute vec4 paint; uniform float flex; varying vec4 vPaint; varying float vAlong;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(mix(normal, bentNormal, flex));')
      .replace('#include <begin_vertex>', 'vec3 transformed = mix(position, bent, flex);\nvPaint = vec4(paint.rgb * paint.rgb * 2.0, floor(paint.a * 4.25 + 0.5)); vAlong = position.y;');
    s.fragmentShader = 'varying vec4 vPaint; varying float vAlong; uniform vec3 glow; uniform vec4 more; uniform float time, flex, power;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `
      if (more.y > 0.01) { ${GRID} if (more.y > grid) discard; }
      int part = int(vPaint.a + 0.5);
      diffuseColor.rgb = part == 3 ? vec3(0.02) : vPaint.rgb * (part == 1 ? 0.8 + 0.2 * sin(vAlong * 260.0) : 1.0);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = part == 0 ? 0.3 : part == 1 ? 0.78 : 0.55;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = part == 0 ? 0.4 : 0.0;')
      .replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      {
        vec3 eye = normalize(vViewPosition);
        float edge = pow(1.0 - clamp(dot(normal, eye), 0.0, 1.0), 3.0);
        if (part == 0) {
          float sky = dot(reflect(-eye, normal), vec3(0.36, 0.91, 0.19)), shine = smoothstep(0.55, 0.94, sky) + 0.45 * smoothstep(0.80, 0.99, -sky);
          totalEmissiveRadiance += (0.34 * shine + 0.4 * edge) * (vPaint.rgb + vec3(0.07, 0.09, 0.14));
        }
        if (part == 3) totalEmissiveRadiance += vPaint.rgb * (0.9 + 0.63 * pow(0.5 + 0.5 * sin(vAlong * 12.0 - time * 3.4), 5.0) + 0.9 * flex + 1.6 * power);
        totalEmissiveRadiance += glow * power * (0.25 + edge);
      }`);
  };
  m.customProgramCacheKey = () => 'archer-bow';
  return m;
}

/** Outline of a revealed archer, only where something is in front of him. */
export function outlineMaterial() {
  const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthFunc: THREE.GreaterDepth });
  m.name = 'Revealed';
  m.onBeforeCompile = (s) => {
    s.uniforms.time = clock;
    s.vertexShader = 'varying vec3 vN, vV;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvN = transformedNormal; vV = -mvPosition.xyz;');
    s.fragmentShader = 'varying vec3 vN, vV; uniform float time;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
      float edge = 1.0 - abs(dot(normalize(vN), normalize(vV)));
      gl_FragColor = vec4(diffuse * (1.1 + 0.4 * sin(time * 9.0)), 0.16 + 0.8 * smoothstep(0.35, 0.8, edge));`);
  };
  m.customProgramCacheKey = () => 'archer-outline';
  return m;
}
