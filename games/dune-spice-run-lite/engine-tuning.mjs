// The drawing engine works out more than this game needs. These changes give the same picture with less work.
// They edit the engine's own drawing code (three.js "shader chunks") before anything is built from it.

export function tuneEngine(T) {
  function change(name, from, to) {
    const before = T.ShaderChunk[name], after = before.replaceAll(from, to);
    if (after === before) console.warn(`Engine tuning: "${name}" has changed, so one speed-up is off. The picture stays right.`);
    T.ShaderChunk[name] = after;
  }
  // A light that is switched off, or behind the surface, adds nothing. The engine worked it out anyway, with its shadow.
  change('lights_fragment_begin', 'RE_Direct( directLight,', 'if ( directLight.visible ) RE_Direct( directLight,');
  change('lights_fragment_begin', 'getDirectionalLightInfo( directionalLight, directLight );', `getDirectionalLightInfo( directionalLight, directLight );
		directLight.visible = dot( geometryNormal, directLight.direction ) > 0.0;`);
  // These two pictures come in one size only. Saying so lets the graphics chip really skip the parts above.
  change('lights_physical_pars_fragment', /texture2D\( dfgLUT, (.+?) \)\.rg/g, 'textureLod( dfgLUT, $1, 0.0 ).rg');
  change('shadowmap_pars_fragment', /texture\( shadowMap, (vec3\( shadowCoord\.xy \+ vogelDiskSample\( \d, 5, phi \) \* radius, shadowCoord\.z \)) \)/g, 'textureLod( shadowMap, $1, 0.0 )');
}
