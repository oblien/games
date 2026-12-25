// WORLD. Light and colours of the seasons, blended from the keyframes in data/seasons.js into the uniforms of engine/ink.js.
// A new season comes as a curtain from the west: 1.2 s, no rebuild, only uniforms.
import { SEASONS } from '../data/seasons.js';
import { clamp01, lerp, smooth } from './field.js';

export const TURN = 1.2;
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const TRACKS = SEASONS.map((s) => s.look.map((k) => ({ ...k, sun: rgb(k.sun), sky: rgb(k.sky), fog: rgb(k.fog), grass: rgb(k.grass), grass2: rgb(k.grass2) })));
/**
 * What a season does to everything that is not in the keyframes.
 * grade, grade2: the ground colours of the design on this renderer. leafA, leafB: broadleaf trees. key, sky: strength of sun and shade.
 * grass .. gold: see grass.js. clover: the patches on the pasture. glow: warmth of lamps
 */
export const MOODS = [
  { grade: [0.78, 0.86, 0.72], grade2: [0.82, 0.88, 0.7], leafA: [0.46, 0.64, 0.24], leafB: [0.97, 0.79, 0.82], key: 1.16, sky: 1, grass: 1, size: 1, tall: 0.95, flowers: 1, crop: 0.52, gold: 0.12, clover: 0.35 },
  { grade: [0.72, 0.84, 0.66], grade2: [0.84, 0.86, 0.72], leafA: [0.25, 0.45, 0.18], leafB: [0.47, 0.6, 0.22], key: 1.1, sky: 0.92, grass: 0.95, size: 1, tall: 1, flowers: 0.6, crop: 0.74, gold: 0.4, clover: 1 },
  { grade: [0.84, 0.86, 0.84], grade2: [0.88, 0.88, 0.8], leafA: [0.78, 0.3, 0.12], leafB: [0.95, 0.68, 0.18], key: 1.18, sky: 0.95, grass: 0.92, size: 1.02, tall: 1.05, flowers: 0.4, crop: 1.06, gold: 1, clover: 0.2 },
  { grade: [0.98, 1, 1], grade2: [1.02, 1.02, 1.02], leafA: [0.4, 0.38, 0.36], leafB: [0.55, 0.52, 0.48], key: 1.25, sky: 1.15, grass: 0.2, size: 0.95, tall: 0.75, flowers: 0, crop: 0.15, gold: 0.6, clover: 0 },
];

/** Look at a moment of a season */
export function lookAt(season, t) {
  const track = TRACKS[season], mood = MOODS[season];
  let i = 0;
  while (i + 2 < track.length && t >= track[i + 1].at) i++;
  const a = track[i], b = track[i + 1] ?? a, k = b.at > a.at ? clamp01((t - a.at) / (b.at - a.at)) : 0, n = (key) => a[key] + (b[key] - a[key]) * k, tone = (key, grade) => mix(a[key], b[key], k).map((v, c) => v * grade[c]);
  return { sun: mix(a.sun, b.sun, k), sky: mix(a.sky, b.sky, k), fog: mix(a.fog, b.fog, k), grass: tone('grass', mood.grade), grass2: tone('grass2', mood.grade2), elev: n('elev'), yaw: n('yaw'), dusk: n('dusk'), haze: n('haze'), mood };
}
/** Strokes of lightning after the first thunder, ms */
const STROKES = [0, 170, 5400, 5520, 9900, 13300, 13460, 17800, 21500, 21640, 24700];
/** 0..1 how bright lightning is right now. Pure function of time, so every screen flashes together. */
export function lightning(cues, t) {
  const row = cues.find((c) => c.id === 'thunder');
  if (!row || t < row.at) return 0;
  let best = 0;
  for (const s of STROKES) {
    const age = t - row.at - s;
    if (age >= 0 && age < 700) best = Math.max(best, Math.exp(-age / 110));
  }
  return best;
}

/** @param {import('../engine/ink.js').Ink} ink */
export function createLight(ink) {
  const u = ink.uniforms, now = { grass: 1, size: 1, tall: 1, flowers: 1, crop: 0.5, gold: 0, clover: 0, leafA: [0.4, 0.6, 0.25], leafB: [0.6, 0.7, 0.3] };
  let shown = -1, map = '', age = TURN, old = null, ice = 0, wet = 0, last = null;
  return {
    /** Season on screen, and how far its curtain has come 0..1 */
    get season() {
      return shown;
    },
    get turning() {
      return age < TURN ? age / TURN : 1;
    },
    /** Numbers for grass.js */
    now,
    /** @param {import('../net/client.js').View} view */
    apply(view, dt) {
      const m = view.match, season = m?.season ?? 0, el = view.el, playing = m?.kind === 'season', t = playing ? Math.max(0, view.time - m.t0) : m && m.kind !== 'yard' && m.kind !== 'intro' ? SEASONS[season].ms : 0;
      const look = lookAt(season, t);
      if (season !== shown || view.ground.map.id !== map) {
        const fresh = shown < 0 || view.ground.map.id !== map;
        if (!fresh) {
          u.grassA0.value.copy(u.grassA.value);
          u.grassB0.value.copy(u.grassB.value);
          u.snow0.value = u.snow.value;
          old = last;
        }
        age = fresh ? TURN : 0;
        shown = season;
        map = view.ground.map.id;
      }
      age = Math.min(TURN, age + dt);
      const k = smooth(age / TURN), was = old && k < 1 ? old : look, n = (key) => lerp(was[key], look[key], k), c = (key) => (k < 1 ? mix(was[key], look[key], k) : look[key]);
      u.turnX.value = k < 1 ? lerp(-60, 60, age / TURN) : 999;
      const elev = (n('elev') * Math.PI) / 180, yaw = (n('yaw') * Math.PI) / 180, high = Math.sin(elev), dusk = n('dusk'), mood = look.mood, sun = c('sun'), sky = c('sky'), fog = c('fog');
      // A high sun would burn the meadows, a low one would leave them dark: hold the ground at one brightness.
      const bright = lerp(was.mood.key, mood.key, k) * lerp(1, Math.min(1.5, 0.58 / Math.max(0.25, high)), 0.62) * (1 - 0.3 * dusk), shade = lerp(was.mood.sky, mood.sky, k);
      // yaw 0: from the south (+z), 90: from the west (-x)
      u.lightDir.value.set(-Math.sin(yaw) * Math.cos(elev), high, Math.cos(yaw) * Math.cos(elev)).normalize();
      u.sunDir.value.set(-Math.sin(yaw) * Math.cos(elev), Math.max(0.12, high * 0.6), -Math.abs(Math.cos(yaw)) * Math.cos(elev)).normalize();
      u.keyColor.value.set(sun[0] * bright, sun[1] * bright, sun[2] * bright);
      u.skyColor.value.set((0.17 + sky[0] * 0.24) * shade, (0.22 + sky[1] * 0.27) * shade, (0.3 + sky[2] * 0.34) * shade);
      u.haze.value.set(...fog);
      u.fogFalloff.value = 0.003 + n('haze') * 0.007;
      u.grassA.value.set(...look.grass);
      u.grassB.value.set(...look.grass2);
      // The dark of a storm is grey, not blue: night colours only with half their strength.
      u.dusk.value = dusk * (0.9 - 0.42 * el.storm);
      u.snow.value = el.snow;
      if (k >= 1) u.snow0.value = el.snow;
      const ease = 1 - Math.exp(-(playing ? 2.4 : 5) * dt), first = last === null;
      for (const key of ['grass', 'size', 'tall', 'flowers', 'crop', 'gold', 'clover']) now[key] = first ? mood[key] : now[key] + (mood[key] - now[key]) * ease;
      now.leafA = first ? mood.leafA : mix(now.leafA, mood.leafA, ease);
      now.leafB = first ? mood.leafB : mix(now.leafB, mood.leafB, ease);
      u.foliageA.value.set(...now.leafA);
      u.foliageB.value.set(...now.leafB);
      u.cloverOn.value = now.clover;
      // weather
      u.cloud.value = 0.82 * Math.min(1, el.storm * 2);
      u.stormX.value = el.storm > 0 && el.storm < 1 ? lerp(-60, 60, el.storm) : 999;
      wet += (el.rain - wet) * (first ? 1 : 1 - Math.exp(-1.2 * dt));
      u.wet.value = wet;
      u.flash.value = playing ? lightning(view.cues, t) : 0;
      u.wind.value.set(el.wave >= 0 ? lerp(-44, 44, el.wave) : -99, el.wave >= 0 ? 0.95 : 0, el.gust, 0);
      u.breeze.value = 0.42 + 0.75 * el.storm + 0.5 * el.gust;
      // water
      ice += ((el.ice ? 1 : 0) - ice) * (first ? 1 : 1 - Math.exp(-3 * dt));
      u.ice.value = ice;
      u.waterY.value = view.ground.waterLevel(el);
      u.flood.value = el.flood;
      u.muddy.value = Math.max(el.brown * 0.8, el.flood);
      last = look;
    },
  };
}
