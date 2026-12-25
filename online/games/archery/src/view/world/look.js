// The painted light of the game: one patch of three's shader chunks for every lit material (walls, archers, hats),
// the colour grade inside the tone mapping curve, the sun with its shadow map, and the reflections for metal.
import * as THREE from 'three';

let done = false;
/** Call once before the first material is compiled. @param {{phone:boolean}} device */
export function paintLight({ phone }) {
  if (done) return;
  done = true;
  const C = THREE.ShaderChunk;
  const swap = (chunk, from, to) => {
    if (C[chunk]?.includes(from)) C[chunk] = C[chunk].replace(from, to);
    else console.warn('look: three.js chunk ' + chunk + ' has changed, the light stays plain');
  };
  // Broad paint-like planes with soft edges instead of an even falloff.
  const wrapped = `
float wrappedSun( const in float x ) {
  float planes = 0.62 * smoothstep( 0.04, 0.42, x ) + 0.38 * smoothstep( 0.61, 0.94, x );
  return mix( saturate( ( x + 0.09 ) / 1.09 ), planes, 0.46 );
}
`;
  swap('lights_physical_pars_fragment', 'void RE_Direct_Physical', wrapped + 'void RE_Direct_Physical');
  swap('lights_physical_pars_fragment', 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
    'reflectedLight.directDiffuse += wrappedSun( dot( geometryNormal, directLight.direction ) ) * directLight.color * BRDF_Lambert( material.diffuseColor );');
  swap('lights_lambert_pars_fragment', 'void RE_Direct_Lambert', wrapped + 'void RE_Direct_Lambert');
  swap('lights_lambert_pars_fragment', 'vec3 irradiance = dotNL * directLight.color;', 'vec3 irradiance = wrappedSun( dot( geometryNormal, directLight.direction ) ) * directLight.color;');
  // Distance keeps a blue silhouette instead of washing out.
  swap('fog_fragment', 'mix( gl_FragColor.rgb, fogColor, fogFactor )', 'mix( gl_FragColor.rgb, fogColor * vec3( 0.70, 0.84, 0.99 ), fogFactor * 0.92 )');
  C.lights_fragment_end += `
#if ( defined( STANDARD ) || defined( LAMBERT ) ) && NUM_DIR_LIGHTS > 0
  {
    float skyFace = inverseTransformDirection( geometryNormal, viewMatrix ).y;
    reflectedLight.indirectDiffuse *= mix( vec3( 0.65, 0.61, 0.62 ), vec3( 0.86, 0.99, 1.16 ), smoothstep( -0.65, 0.72, skyFace ) );
    reflectedLight.directDiffuse *= vec3( 1.04, 1.02, 0.97 );
  }
#endif
#if defined( USE_SKINNING ) && defined( STANDARD ) && NUM_DIR_LIGHTS > 0
  {
    // Archers: a rim on every side and a little lift, so that they stand out from walls and leaves.
    reflectedLight.indirectDiffuse *= 1.35;
    float rim = smoothstep( 0.35, 0.9, 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ) ) * ( 0.5 + 0.5 * saturate( dot( geometryNormal, directionalLights[ 0 ].direction ) + 0.45 ) );
    reflectedLight.directDiffuse += rim * directionalLights[ 0 ].color * ( material.diffuseColor + 0.45 ) * 0.4;
    reflectedLight.indirectDiffuse += 0.08 * ( material.diffuseColor + 0.2 );
  }
#endif
`;
  // Phones read the shadow map four times instead of seventeen and blend. Everywhere the shadows fade out before the map ends.
  const pcf = C.shadowmap_pars_fragment.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), soft = C.shadowmap_pars_fragment.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  if (phone && pcf > 0 && soft > pcf) C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.slice(0, pcf) + `#if defined( SHADOWMAP_TYPE_PCF )
			vec2 grid = shadowCoord.xy * shadowMapSize - 0.5, part = fract( grid ), at = ( floor( grid ) + 0.5 ) / shadowMapSize, one = 1.0 / shadowMapSize;
			shadow = mix( mix( texture2DCompare( shadowMap, at, shadowCoord.z ), texture2DCompare( shadowMap, at + vec2( one.x, 0.0 ), shadowCoord.z ), part.x ),
				mix( texture2DCompare( shadowMap, at + vec2( 0.0, one.y ), shadowCoord.z ), texture2DCompare( shadowMap, at + one, shadowCoord.z ), part.x ), part.y );
		` + C.shadowmap_pars_fragment.slice(soft);
  swap('shadowmap_pars_fragment', 'return mix( 1.0, shadow, shadowIntensity );', 'vec2 rim = abs( shadowCoord.xy - 0.5 );\n\t\treturn mix( 1.0, mix( shadow, 1.0, smoothstep( 0.42, 0.495, max( rim.x, rim.y ) ) ), shadowIntensity );');
  // Grade before the curve: rich colour, lilac shade, warm light. The same function runs in materials (phones) and in the last pass (desktop).
  swap('tonemapping_pars_fragment', 'vec3 ACESFilmicToneMapping( vec3 color ) {', `vec3 ACESFilmicToneMapping( vec3 color ) {
	float gradeY = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );
	color = max( mix( vec3( gradeY ), color, 1.2 ), 0.0 );
	color *= mix( vec3( 0.96, 0.97, 1.09 ), vec3( 1.04, 1.01, 0.96 ), smoothstep( 0.03, 0.55, gradeY ) );
	color = max( vec3( 0.0 ), ( color - 0.18 ) * 1.08 + 0.18 );`);
}

/** Light of a place. Angle: where the sun stands, seen from above, 0 is east, 90 south, 180 west. */
export const DAY = { angle: 154, height: 38, sun: '#FFE2B0', power: 3.45, sky: '#8FC7FF', ground: '#C9D98A', fill: 1.55, haze: '#CFE6F5', near: 60, far: 180, dusk: 0 };
export const EVENING = { angle: 162, height: 21, sun: '#FFC98A', power: 3.5, sky: '#9DB9F5', ground: '#D8B48A', fill: 1.5, haze: '#F3D9C4', near: 46, far: 260, dusk: 1 };
export function sunVector({ angle, height }, out = new THREE.Vector3()) {
  const a = THREE.MathUtils.degToRad(angle), h = THREE.MathUtils.degToRad(height);
  return out.set(Math.cos(a) * Math.cos(h), Math.sin(h), Math.sin(a) * Math.cos(h));
}

/** Sun with one soft shadow map, sky fill and haze. The map covers `area` metres around a point and moves in whole texels, so edges never swim. */
export function createLight(scene, { phone }) {
  const sun = new THREE.DirectionalLight('#ffffff', 3), fill = new THREE.HemisphereLight('#ffffff', '#ffffff', 1), shadow = sun.shadow, direction = new THREE.Vector3(0.5, 0.7, 0.5);
  const right = new THREE.Vector3(), up = new THREE.Vector3(), m = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), O = new THREE.Vector3(), at = new THREE.Vector3(1e9, 0, 0), next = new THREE.Vector3(), depth = 90;
  sun.castShadow = true;
  shadow.mapSize.setScalar(phone ? 1024 : 2048);
  shadow.autoUpdate = false;
  scene.add(sun, sun.target, fill);
  scene.fog = new THREE.Fog('#ffffff', 60, 180);
  let area = 60, count = 0, every = 1;
  function configure() {
    const c = shadow.camera, texel = area / shadow.mapSize.x;
    c.left = c.bottom = -area / 2;
    c.right = c.top = area / 2;
    c.near = 1;
    c.far = depth * 2;
    c.updateProjectionMatrix();
    shadow.bias = -0.00016 - texel * 0.0008;
    shadow.normalBias = texel * 1.3;
    m.lookAt(direction, O, Y);
    right.setFromMatrixColumn(m, 0);
    up.setFromMatrixColumn(m, 1);
    at.x = 1e9;
    shadow.needsUpdate = true;
  }
  return {
    sun, fill, direction,
    set(look, size) {
      sunVector(look, direction);
      sun.color.set(look.sun);
      sun.intensity = look.power;
      fill.color.set(look.sky);
      fill.groundColor.set(look.ground);
      fill.intensity = look.fill;
      scene.fog.color.set(look.haze);
      scene.fog.near = look.near;
      scene.fog.far = look.far;
      area = size;
      configure();
    },
    /** @param {number} size edge of the shadow map in pixels @param {number} pace draw it every n-th frame */
    quality(size, pace) {
      every = pace;
      if (shadow.mapSize.x === size) return;
      shadow.mapSize.setScalar(size);
      shadow.map?.dispose();
      shadow.map = null;
      configure();
    },
    /** Once per frame. Moves the map when the focus leaves its spot, draws it again when something moves. */
    follow(x, y, z, moving) {
      const texel = area / shadow.mapSize.x, step = texel * 32;
      next.set(x, y, z);
      const a = Math.round(next.dot(right) / step) * step, b = Math.round(next.dot(up) / step) * step, c = Math.round(next.dot(direction));
      if (a !== at.x || b !== at.y || c !== at.z) {
        at.set(a, b, c);
        sun.target.position.copy(right).multiplyScalar(a).addScaledVector(up, b).addScaledVector(direction, c);
        sun.position.copy(sun.target.position).addScaledVector(direction, depth);
        shadow.needsUpdate = true;
      }
      if (moving && ++count % every === 0) shadow.needsUpdate = true;
    },
    refresh() { shadow.needsUpdate = true; },
    dispose() { shadow.map?.dispose(); scene.remove(sun, sun.target, fill); },
  };
}

/** Reflections for metal: a tiny painted sky with a warm sun, turned into a filtered map. */
export function createReflections(renderer) {
  const W = 128, H = 64, data = new Float32Array(W * H * 4), c = (hex) => new THREE.Color(hex), top = c('#286898'), low = c('#d1e2ea'), earth = c('#8d8468'), mix = new THREE.Color(), s = sunVector(DAY);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const v = (j + 0.5) / H, phi = (v - 0.5) * Math.PI, y = Math.sin(phi), a = ((i + 0.5) / W - 0.5) * 2 * Math.PI, d = Math.cos(a) * Math.cos(phi) * s.x + y * s.y + Math.sin(a) * Math.cos(phi) * s.z, k = (j * W + i) * 4;
    if (y > 0) mix.copy(low).lerp(top, Math.pow(y, 0.55));
    else mix.copy(low).lerp(earth, Math.min(1, -y * 5));
    const glow = Math.pow(Math.max(0, d), 90) * 14;
    data[k] = mix.r * 0.62 + glow; data[k + 1] = mix.g * 0.62 + glow * 0.84; data[k + 2] = mix.b * 0.62 + glow * 0.6; data[k + 3] = 1;
  }
  const map = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType);
  map.mapping = THREE.EquirectangularReflectionMapping;
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  let target = null;
  return {
    /** Also after a lost context: the filtered map lives only on the graphics card. */
    make() {
      const pmrem = new THREE.PMREMGenerator(renderer);
      target?.dispose();
      target = pmrem.fromEquirectangular(map);
      pmrem.dispose();
      return target.texture;
    },
    dispose() { target?.dispose(); map.dispose(); },
  };
}
