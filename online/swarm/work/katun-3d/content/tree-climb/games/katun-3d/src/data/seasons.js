// The four rounds of a year: length, timetable, light. Pure functions of time, so the host's simulation and every
// screen agree about flood, gusts, dusk and storm without a single message.

/** @typedef {'earlyStorm'|'hungryBear'|'longTeeth'|'brook'|'twoBatos'|'bura'|'longNight'|'angryBato'|'gusts'|'saltRain'|'bigZvonko'|'wolves'} Mod */

export const SPRING = 0, SUMMER = 1, AUTUMN = 2, WINTER = 3;

/**
 * look: light keyframes, blended by time (ms of the season). sun: colour, elev and yaw in degrees (yaw 0 = from the south, 90 = from the west),
 * sky and fog colours, grass and grass2 ground colours, dusk 0..1 (windows and lamps on), haze 0..1.
 */
export const SEASONS = Object.freeze([
  {
    id: 'spring', name: 'Spring', verb: 'Herd', call: 'Whose sheep is that?', hint: 'When the bell rings, every sheep in your fold pays',
    ms: 60000, bpm: 112,
    look: [
      { at: 0, sun: '#FFE7B0', elev: 34, yaw: 58, sky: '#BFE3E0', fog: '#DCEBD8', grass: '#7FA650', grass2: '#A9C45A', dusk: 0, haze: 0.35 },
      { at: 44000, sun: '#FFE9BE', elev: 48, yaw: 30, sky: '#BFE3E0', fog: '#D5E6DA', grass: '#7FA650', grass2: '#A9C45A', dusk: 0, haze: 0.3 },
      { at: 60000, sun: '#E9E2C6', elev: 50, yaw: 20, sky: '#A9C6C6', fog: '#C3D3C8', grass: '#779E4E', grass2: '#9DB856', dusk: 0.05, haze: 0.45 },
    ],
  },
  {
    id: 'summer', name: 'Summer', verb: 'Milk and roll', call: 'Up the mountain!', hint: 'Milk the fat ewes, make cheese, bring it home',
    ms: 80000, bpm: 120,
    look: [
      { at: 0, sun: '#FFF0C8', elev: 62, yaw: 20, sky: '#8FC9D6', fog: '#CFE0CF', grass: '#A9AE57', grass2: '#C9B65A', dusk: 0, haze: 0.2 },
      { at: 50000, sun: '#FFE0A0', elev: 40, yaw: -40, sky: '#A9CBC4', fog: '#DDD5AE', grass: '#A9AA55', grass2: '#C9B65A', dusk: 0.05, haze: 0.3 },
      { at: 66000, sun: '#FF9E57', elev: 16, yaw: -70, sky: '#F2B47A', fog: '#E8B98C', grass: '#A39A50', grass2: '#C4A555', dusk: 0.45, haze: 0.5 },
      { at: 80000, sun: '#FF8450', elev: 11, yaw: -78, sky: '#C98A78', fog: '#B98C80', grass: '#8C8A4C', grass2: '#AA9450', dusk: 0.75, haze: 0.55 },
    ],
  },
  {
    id: 'autumn', name: 'Autumn', verb: 'Mow and stack', call: 'Hay before the storm!', hint: 'Mow, carry the bundles to your stack, mind the wind',
    ms: 75000, bpm: 126,
    look: [
      { at: 0, sun: '#FFC174', elev: 36, yaw: 50, sky: '#D9A56C', fog: '#E3BF8C', grass: '#C58F35', grass2: '#E0AE4A', dusk: 0, haze: 0.35 },
      { at: 44000, sun: '#FFB56A', elev: 26, yaw: 62, sky: '#D68958', fog: '#C99A78', grass: '#BE8A36', grass2: '#D8A548', dusk: 0.1, haze: 0.4 },
      { at: 54000, sun: '#A9B2BE', elev: 30, yaw: 62, sky: '#6E7886', fog: '#7C8794', grass: '#9A7B3E', grass2: '#B08E48', dusk: 0.4, haze: 0.65 },
      { at: 75000, sun: '#8FA0B5', elev: 30, yaw: 62, sky: '#4C5A70', fog: '#566579', grass: '#7E6B40', grass2: '#937B48', dusk: 0.6, haze: 0.8 },
    ],
  },
  {
    id: 'winter', name: 'Winter', verb: 'Feed the fire', call: 'Keep the fire. Count the sheep.', hint: 'Sheep in the light are safe. Tonight they count double',
    ms: 70000, bpm: 96,
    look: [
      { at: 0, sun: '#A9C7E8', elev: 42, yaw: -35, sky: '#2A4262', fog: '#2C4258', grass: '#C9DCE6', grass2: '#8FB0C4', dusk: 1, haze: 0.5 },
      { at: 40000, sun: '#9DBCE0', elev: 48, yaw: 5, sky: '#1E3350', fog: '#22364F', grass: '#BFD3DF', grass2: '#86A7BC', dusk: 1, haze: 0.6 },
      { at: 62000, sun: '#B8BFE0', elev: 30, yaw: 45, sky: '#4A5478', fog: '#5E6484', grass: '#C6D2E2', grass2: '#93A8C2', dusk: 0.85, haze: 0.5 },
      { at: 70000, sun: '#FFC9A0', elev: 12, yaw: 72, sky: '#E9A98C', fog: '#DDB4A8', grass: '#E6DDE2', grass2: '#B4B2CC', dusk: 0.4, haze: 0.45 },
    ],
  },
]);

/** Fixed durations inside the seasons, ms */
export const SPAN = Object.freeze({
  /** the wave runs through the grass from west to east before the push */
  gustWarn: 1200,
  gustPush: 900,
  /** metres everybody is moved, unless they stand still with fewer than four pieces on the back */
  gustFar: 1.5,
  floodRise: 1500,
  cloverFill: 5000,
  cloverRefill: 10000,
  vat: 4000,
  milkPerWheel: 2,
  rack: 3,
  bearStay: 26000,
  duskTrot: 2.8,
  washMs: 2500,
  lightBase: 4,
  lightPerLog: 0.75,
  lightMax: 10,
  logBurn: 9000,
  startLogs: 3,
  startPile: 3,
  /** one bundle feeds five animals for this long */
  feed: 12000,
  hungry: 6000,
  hungryHop: 2000,
  wolfGrab: 2000,
  wolfDrag: 2.8,
  wolfHits: 2,
  greyHits: 8,
  fogR: [7, 5],
});

/** Wishes on the caravan's cart. Two different ones are drawn. */
export const WISHES = Object.freeze({
  [SUMMER]: [{ kind: 'milk', n: 1 }, { kind: 'wheel', n: 1 }, { kind: 'lamb', n: 1 }],
  [AUTUMN]: [{ kind: 'hay', n: 2 }, { kind: 'log', n: 2 }, { kind: 'ewe', n: 1 }],
  [WINTER]: [{ kind: 'log', n: 2 }, { kind: 'hay', n: 2 }, { kind: 'lamb', n: 1 }],
});

/**
 * Timetable of a season, sorted. Ids:
 * lambs {n} · brown (warning) · flood {to} · caravan {to} · bear · dusk · wolves {n, grey} · thunder · gust · rain · horn · bell
 * @param {number} season
 * @param {Mod[]} [mods]
 * @returns {{at:number,id:string,n?:number,to?:number,grey?:number}[]}
 */
export function timetable(season, mods = []) {
  const has = (m) => mods.includes(m), rows = [], ms = seasonMs(season, mods);
  const add = (at, id, more) => rows.push({ at, id, ...more });
  if (season === SPRING) {
    add(20000, 'lambs', { n: 3 });
    add(35000, 'lambs', { n: 3 });
    add(40000, 'brown');
    add(45000, 'flood', { to: ms });
  }
  if (season === SUMMER) {
    add(25000, 'caravan', { to: 55000 });
    add(has('hungryBear') ? 20000 : 30000, 'bear');
    if (has('hungryBear')) add(50000, 'bear');
    add(60000, 'dusk');
    add(62000, 'wolves', { n: 2 + (has('longTeeth') ? 1 : 0) });
  }
  if (season === AUTUMN) {
    const early = has('earlyStorm') ? 12000 : 0;
    add(has('earlyStorm') ? 12000 : 20000, 'caravan', { to: 48000 - early });
    if (has('brook')) {
      add(17000, 'brown');
      add(22000, 'flood', { to: 34000 });
    }
    add(49000 - early, 'thunder');
    for (const at of [50000, 56000, 62000, 68000]) add(at - early, 'gust');
    add(67000 - early, 'rain');
  }
  if (season === WINTER) {
    const more = has('longTeeth') ? 1 : 0;
    add(8000, 'wolves', { n: 2 + more });
    add(18000, 'caravan', { to: 40000 });
    add(24000, 'wolves', { n: 3 + more });
    add(42000, 'wolves', { n: 2 + more, grey: 1 });
  }
  if (has('bura') || has('gusts')) for (let at = 9000; at < ms - 3000; at += 12000) if (!rows.some((r) => r.id === 'gust' && Math.abs(r.at - at) < 5000)) add(at, 'gust');
  add(ms - 10000, 'horn');
  add(ms, 'bell');
  return rows.sort((a, b) => a.at - b.at);
}
export const seasonMs = (season, mods = []) => SEASONS[season].ms - (season === AUTUMN && mods.includes('earlyStorm') ? 12000 : 0);

const tables = new Map();
function cached(season, mods) {
  const key = season + ':' + mods.join();
  let t = tables.get(key);
  if (!t) tables.set(key, (t = timetable(season, mods)));
  return t;
}
const ramp = (t, a, b) => (t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a));

/**
 * State of the elements at a moment of a season. Used by the simulation (push, drag, grip) and by the view (water, grass, light, sound).
 * @param {number} season
 * @param {number} t ms since the season started
 * @param {Mod[]} [mods]
 * @returns {{flood:number,brown:number,wave:number,gust:number,rain:number,storm:number,snow:number,ice:boolean,night:number}}
 *   flood 0..1 width and height of the water · brown 0..1 warning colour · wave 0..1 position of the wind wave from west to east, -1 when there is none
 *   gust 0..1 strength of the push · rain · storm darkness and wind · snow 0..1 cover · ice: water is solid · night 0..1
 */
export function elements(season, t, mods = [], out = {}) {
  out.flood = out.brown = out.gust = out.rain = out.storm = 0;
  out.wave = -1;
  out.snow = season === WINTER ? 1 : 0;
  out.ice = season === WINTER;
  out.night = season === WINTER ? 1 - 0.6 * ramp(t, 60000, 70000) : season === SUMMER ? 0.7 * ramp(t, 60000, 80000) : 0;
  for (const row of cached(season, mods)) {
    if (row.id === 'brown') out.brown = Math.max(out.brown, ramp(t, row.at, row.at + 2500) * (1 - ramp(t, row.at + 22000, row.at + 25000)));
    else if (row.id === 'flood') out.flood = Math.max(out.flood, ramp(t, row.at, row.at + SPAN.floodRise) * (1 - ramp(t, row.to, row.to + 2500)));
    else if (row.id === 'gust') {
      if (t >= row.at - SPAN.gustWarn && t < row.at + 300) out.wave = (t - row.at + SPAN.gustWarn) / (SPAN.gustWarn + 300);
      if (t >= row.at && t < row.at + SPAN.gustPush) out.gust = Math.sin((Math.PI * (t - row.at)) / SPAN.gustPush);
    } else if (row.id === 'thunder') out.storm = ramp(t, row.at - 4000, row.at + 3000);
    else if (row.id === 'rain') out.rain = ramp(t, row.at, row.at + 1500);
  }
  return out;
}
