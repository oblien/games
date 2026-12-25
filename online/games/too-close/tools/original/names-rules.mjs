// The rules of the captured simulation.js. First cut for src/sim, edited by hand afterwards (path, slams, storm, score).
export const ROOTS = 'I L lo us ds is A ei k sa ca ra oi si oa ti F B0 au lu uu td iu cl ll io ao P co sd dd nd rd id tf nl rl ol sl an sn on dn er tr T E lr ln a1 q a0 i1 c1 tv nv av lv cm rp tp ap ip'.split(' ').filter((n) => n !== 'B0' && n !== 'ln');
export const MODULES = [
  ['score', 0, 'Who holds places 1 to 3 and what they are worth.'],
  ['fields', 162, 'The land without pictures: height, roads, fields, creeks.'],
  ['path', 376, 'Storm path of the captured game, from a seed.'],
  ['car', 443, 'One car: constants, state, physics step, funnel and throw.'],
  ['skip', 722, 'inputs'],
  ['looks', 855, 'Bodies and paints.'],
  ['bump', 884, 'Cars against cars.'],
  ['props', 1041, 'Barns, trees, poles: what stands where.'],
  ['drive', 1290, 'drive step and late places'],
  ['rounds', 1470, 'slams and round'],
  ['quality', 1775, 'quality'],
  ['model', 1932, 'View model'],
];
export const SHIM = './engine.js';
export const RULES = {};
export const NAMES = {
  an: 'holder', on: 'PAY', sn: 'places', T: 'PHASE', E: 'LINE', dn: 'RINGS', er: 'timesFor', tr: 'rateFor',
  k: 'roadDistance', dr: 'ease', A: 'heightAt', ei: 'isRoad', ti: 'CROP', ni: 'FIELD_REPEAT', ri: 'VERGE', oi: 'creekZ', si: 'creekX', ea: 'creekDistance', ta: 'plantSquare', ra: 'squareAt', oa: 'bendOf', sa: 'fieldAt', ca: 'createFieldProbe', ur: 'ROAD_HALF', lr: 'startPlace',
  N: 'STEP', la: 'LONGEST', ua: 'random', eo: 'START', io: 'tryPath', ao: 'makePath', oo: 'sampleAt', so: 'LEAN_AHEAD', P: 'stormAt', co: 'createStormSample',
  F: 'MODE', I: 'CAR', L: 'SLAM', lo: 'createCar', es: 'clamp', ts: 'toward', ns: 'RIDE_SECONDS', rs: 'THROW_DISTANCE', is: 'ridePlace', ss: 'edgeSide', cs: 'edgeBrake', us: 'stepCar', ds: 'stepRide', R: 'storm', z: 'ahead', uo: 'right',
  nl: 'BODIES', rl: 'PAINTS', ol: 'bodyOf', sl: 'paintOf',
  cl: 'HALF_WIDTH', ll: 'HALF_LENGTH', iu: 'createBox', H: 'pushAxis', au: 'overlap', lu: 'bumpAll', uu: 'bump', td: 'fallBeside', cu: 'turnByHit', su: 'hitPoint',
  nd: 'PROP', rd: 'TREE', id: 'BREAK_DISTANCE', sd: 'PROPS', dd: 'propsNear', tf: 'propBreaks',
  q: 'view', a0: 'stepView', a1: 'dreadOf', i1: 'canLook', c1: 'createCarView', d_: 'stepContacts', nv: 'stepLunges', lv: 'separate', av: 'pushApart', ey: 'poseCar', ty: 'blendPose', r1: 'stepPoints', tv: 'aimAt',
  cm: 'stepSlams', rp: 'latePlace', tp: 'roomAhead', ap: 'isFree', ip: 'isClearRoad',
};
