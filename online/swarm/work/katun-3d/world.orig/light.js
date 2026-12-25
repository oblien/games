// WORLD. Light and colours of the seasons, blended from the keyframes in data/seasons.js into the uniforms of engine/ink.js.
import { SEASONS } from '../data/seasons.js';

const rgb = (hex) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const TRACKS = SEASONS.map((s) => s.look.map((k) => ({ ...k, sun: rgb(k.sun), sky: rgb(k.sky), fog: rgb(k.fog), grass: rgb(k.grass), grass2: rgb(k.grass2) })));

/** Look at a moment of a season */
export function lookAt(season, t) {
  const track = TRACKS[season];
  let i = 0;
  while (i + 2 < track.length && t >= track[i + 1].at) i++;
  const a = track[i], b = track[i + 1] ?? a, k = b.at > a.at ? Math.max(0, Math.min(1, (t - a.at) / (b.at - a.at))) : 0, n = (key) => a[key] + (b[key] - a[key]) * k;
  return { sun: mix(a.sun, b.sun, k), sky: mix(a.sky, b.sky, k), fog: mix(a.fog, b.fog, k), grass: mix(a.grass, b.grass, k), grass2: mix(a.grass2, b.grass2, k), elev: n('elev'), yaw: n('yaw'), dusk: n('dusk'), haze: n('haze') };
}

/** @param {import('../engine/ink.js').Ink} ink @param {import('../net/client.js').View} view */
export function applyLight(ink, view) {
  const m = view.match, season = m?.season ?? 0, t = m?.kind === 'season' ? view.time - m.t0 : m && m.kind !== 'yard' && m.kind !== 'intro' ? SEASONS[season].ms : 0;
  const look = lookAt(season, t), u = ink.uniforms, el = view.el;
  const elev = (look.elev * Math.PI) / 180, yaw = (look.yaw * Math.PI) / 180, bright = 1.32 - 0.5 * look.dusk;
  // yaw 0: from the south (+z), 90: from the west (-x)
  u.lightDir.value.set(-Math.sin(yaw) * Math.cos(elev), Math.sin(elev), Math.cos(yaw) * Math.cos(elev)).normalize();
  u.sunDir.value.copy(u.lightDir.value);
  u.keyColor.value.set(look.sun[0] * bright, look.sun[1] * bright, look.sun[2] * bright);
  u.skyColor.value.set(0.2 + look.sky[0] * 0.28, 0.24 + look.sky[1] * 0.3, 0.32 + look.sky[2] * 0.36);
  u.haze.value.set(...look.fog);
  u.fogFalloff.value = 0.004 + look.haze * 0.008;
  u.grassA.value.set(...look.grass);
  u.grassB.value.set(...look.grass2);
  u.dusk.value = look.dusk * 0.9;
  u.cloud.value = 0.75 * el.storm;
  u.snow.value = el.snow;
  u.breeze.value = 0.6 + 2 * el.storm + 2.5 * el.gust;
}
