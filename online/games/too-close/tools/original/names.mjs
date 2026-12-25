// What the short names of the captured client mean. Used by extract.mjs.

// What the picture and the sound start from.
export const ROOTS = 'uV lV l2 v2 a3 tk _6 v6 r4 uP wj C2 rV av nT tT iT Cw Ew rT aT oT mv hv ux r5 n5 xz ph gy uy hy cy _y b2 mx hx Y x2 aA v0 f4 ED vB bB eO db TN oN _j nN oV pm hm gm im um dm fm rp E0 ev lD sV cV c5 vv Sv bv'.split(' ').filter((n) => n !== 'c5');

// [file, first line in game.js, what it is]
export const MODULES = [
  ['hud', 0, 'Race HUD as plain DOM code, the event bus of the picture, count and time calls.'],
  ['model-data', 2640, 'Car model data: corners, ink, leaves canvas, field map baking. Runs in a worker or on the page.'],
  ['noise', 3161, 'Load worker with a fallback on the page, and the 3D noise texture every shader reads.'],
  ['storm', 3482, 'Values shared by all shaders (shared), sky colours, the tornado: centre line, radius, density, ray march.'],
  ['look', 3971, 'Free look with the mouse.'],
  ['camera', 4059, 'Chase camera, line-up camera, "is this point worth drawing".'],
  ['storm-picture', 4411, 'Draws the storm into a small picture that the scene mixes in, reuses the last frames.'],
  ['ring', 4480, 'Glowing ring on the ground around the storm, field textures, height of the land in shaders.'],
  ['trail', 4585, 'Torn ground behind the storm. Grows step by step along the storm path.'],
  ['tracks', 4722, 'Ground texture arrays and the picture of all wheel tracks.'],
  ['land', 4798, 'The land: grid meshes that follow the camera, soil, roads, crops.'],
  ['cars', 5445, 'Car models, materials, wheels, glass, lights, dust and dirt particles, skid marks.'],
  ['damage', 9437, 'Number plates and names on the cars, dents and hanging parts.'],
  ['fleet', 9715, 'All cars of the round as instanced meshes, one slot per car.'],
  ['sparks', 10070, 'Sparks, scrapes, dust and debris of cars touching each other.'],
  ['car-effects', 10388, 'Watches every car and turns state changes into effects and events.'],
  ['pieces', 10538, 'Mesh builder and materials for things that can break: boards, sheets, leaves.'],
  ['debris', 11297, 'Trees, and everything that flies around the storm.'],
  ['prop-parts', 12645, 'Small building parts and the light of electric sparks.'],
  ['props', 12831, 'Barns, silos, houses, poles, fences: models, near and far, breaking apart.'],
  ['clods', 14274, 'Clods and straw on the ground near the camera.'],
  ['grass', 14402, 'Grass and crops around the camera.'],
  ['scan', 15200, 'Radar-like scan line through the storm.'],
  ['sound', 15307, 'All sound: mixer, engines, horns, hits, road, weather, radio calls.'],
  ['quality', 16640, 'Not used any more, see ../quality.js.'],
  ['sky', 16827, 'Sky dome and the storm in front of the scene.'],
  ['world', 17128, 'Builds the whole scene, dust at the foot of the storm.'],
];

// Symbols of the captured simulation.js, by export name: [file, name].
const FIELDS = '../../sim/fields.js', CONST = '../../sim/const.js', PROPS = '../../sim/props.js', BUMP = '../../sim/bump.js', MODEL = '../model.js';
export const RULES = {
  bt: [FIELDS, 'ROAD_HALF'], pt: [FIELDS, 'FIELD_REPEAT'], vt: [FIELDS, 'roadDistance'], dt: [FIELDS, 'creekZ'], ut: [FIELDS, 'creekX'],
  ht: [FIELDS, 'squareAt'], gt: [FIELDS, 'VERGE'], ct: [FIELDS, 'CROP'], lt: [FIELDS, 'bendOf'], yt: [FIELDS, 'heightAt'], _t: [FIELDS, 'isRoad'],
  mt: [FIELDS, 'fieldAt'], ft: [FIELDS, 'createFieldProbe'],
  rt: [CONST, 'MODE'], at: [CONST, 'SLAM'], it: [CONST, 'CAR'], wt: [CONST, 'PHASE'], kt: [CONST, 'RINGS'], Mt: [CONST, 'timesFor'],
  G: [CONST, 'PAINTS'], q: [CONST, 'paintOf'], K: [CONST, 'bodyOf'], St: [CONST, 'LINE'],
  I: [PROPS, 'PROPS'], P: [PROPS, 'PROP'], F: [PROPS, 'TREE'], R: [PROPS, 'propsNear'],
  H: [BUMP, 'overlap'], V: [BUMP, 'pushAxis'], B: [BUMP, 'HALF_WIDTH'], z: [BUMP, 'HALF_LENGTH'],
  L: [MODEL, 'propBreaks'], st: [MODEL, 'stormAt'], ot: [MODEL, 'createStormSample'], o: [MODEL, 'view'], i: [MODEL, 'dreadOf'], a: [MODEL, 'canLook'],
  r: [MODEL, 'debug'], c: [MODEL, 'bare'], nt: [MODEL, 'controls'], n: [MODEL, 'capFrames'],
};
/** Replacements for the few engine functions the picture calls. */
export const SHIM = '../engine.js';

export const NAMES = {
  // hud
  nd: 'PAINT_COLORS', rd: 'paintColor', im: 'CALL', um: 'callFor', dm: 'isThreat', fm: 'autoSlamSide', pm: 'EVENT', mm: 'listeners', hm: 'onEvent', gm: 'emitEvent',
  xm: 'addDiv', Cm: 'setStyle', wm: 'setText', Tm: 'setClass', Em: 'setData', eh: 'addSpeaker', _m: 'speaking', ph: 'createRaceHud', lm: 'clockText', uh: 'placeText', rp: 'isSameMoment',
  E_: 'DRIVER', C_: 'REAR_AXLE', w_: 'FRONT_AXLE', y_: 'LoadWorker', b_: 'afterVisibleSeconds',
  // model data, noise, storm
  c1: 'joinCarParts', n1: 'PART', r1: 'INK', t1: 'driverHead', t0: 'drawLeaves', w1: 'LEAF', d1: 'FIELD_MAP', g0: 'bake', c0: 'BAKERS', _0: 'noiseTexture', v0: 'noiseReady', y0: 'noise',
  Y: 'shared', x0: 'stormShared', C0: 'skyColor', w0: 'skyColorNoSun', E0: 'funnelCentre', ev: 'funnelRadius', tv: 'stormDensity', nv: 'stormLight', av: 'setStormSteps', uv: 'marchStorm', _v: 'airColor', vv: 'withAir', Sv: 'withAirAndDust', dv: 'inverseProjection',
  T0: 'cloudBase', Cv: 'createLook', gy: 'freeLook', uy: 'stepLook', cy: 'turnLook', hy: 'applyLook', _y: 'listenLook',
  X: 'rig', l2: 'chaseCamera', v2: 'lineCamera', d2: 'keepInFrame', b2: 'lens', x2: 'isWorthDrawing', C2: 'stormPicture', w2: 'reflectedSky',
  T2: 'ringUniforms', E2: 'ringDashes', r4: 'stepRing', i4: 'isFilm', a4: 'byQuality', b4: 'landHeight', y4: 'roadLine', p4: 'fieldNear', m4: 'fieldTint', h4: 'fieldWay', aA: 'leavesReady', f4: 'fieldsReady',
  a3: 'stepTrail', E4: 'trailTexture', f3: 'trailMud', p3: 'isPhone', m3: 'GROUND_LAYER', h3: 'BUILD_LAYER', g3: 'loadTextureArray',
  n6: 'trackTarget', _6: 'stepTracks', g6: 'addTrack', v6: 'drawTracks', C3: 'groundColor', w3: 'groundDetail', T3: 'buildColor', E3: 'buildDetail', i6: 'trackAt', w6: 'cloudShade',
  db: 'createLand',
  // cars
  S8: 'loadCarModel', b8: 'readCarModel', E8: 'loadPlainParts', T8: 'grimeTexture', C8: 'packageTexture', Sx: 'groundKind', s8: 'poseWheels', lw: 'dirtOf', uw: 'stepDirt', TT: 'createSkinMaterial', wT: 'createPartMaterial', ET: 'createGlassMaterial', eE: 'createWheelMaterial', oE: 'createPlainMaterial', xE: 'CAR_LEVELS',
  tT: 'isCheapPaint', nT: 'paintBend', iT: 'dirtPicture', Cw: 'PAINT_BEND', Ew: 'SOIL_START', oT: 'soilStart', aT: 'soilRate', rT: 'SOIL_RATE', n5: 'carDetail', ux: 'puffShare', r5: 'puffSize', mx: 'warmFrames', hx: 'isWarming',
  fx: 'puff', px: 'flatPuff', cx: 'dustCloud', lx: 'dirtSpray', p7: 'sparkGroup', _9: 'streaks', oS: 'flashes', yS: 'skidMarks', cS: 'flashIndex', _8: 'createLightSet', eC: 'softShadow', rC: 'fineShadow',
  mv: 'fogFar', hv: 'fogPower', vE: 'paintUniform', nn: 'nn',
  tD: 'createPlates', nD: 'CAR_FILES', rD: 'WHEEL_FILE', lD: 'bodyStates', mD: 'recentHits', cD: 'freshDamage', pD: 'dent', gD: 'dentFrom', iD: 'modelOf',
  eO: 'createFleet', ED: 'fleetReady', SD: 'createSlots', CD: 'drawnCar', wD: 'liveModel',
  tk: 'stepCarEffects', TO: 'lastScrape', Q: 'touch', mO: 'scrape', dO: 'dropPart', SO: 'slamHit', CO: 'clash', yO: 'findTouch',
  rA: 'MeshBuilder', $: 'SURFACE', _A: 'createPieceMaterial', nA: 'packGeometry', fk: 'stepFlight',
  _j: 'createDebris', SA: 'buildTree', vA: 'TREE_LOOK', nN: 'createProps', uM: 'buildProps', Cj: 'electricFlash', wj: 'stepElectric', xj: 'electricLight',
  oN: 'createClods', TN: 'createGrass', aP: 'createScan', eP: 'scan', uP: 'stepScan',
  CR: 'openMixer', xz: 'Sound', ez: 'readThrottle',
  vB: 'skyShared', yB: 'viewRay', bB: 'stormDepth', oV: 'createStormSky', rV: 'setPictureBlur', sV: 'stormDustDue', cV: 'STORM_DUST_RATE', lV: 'stepStormDust', uV: 'createScene',
};
delete NAMES.nn;
