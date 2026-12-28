// How real people hold their head and chest: recordings from mocap.cs.cmu.edu, kept as a few numbers, 15 a second.
const COLS = ['lean', 'twist', 'side', 'pitch', 'yaw', 'roll', 'lift'];
let clips = null, fps = 15;
export async function loadHuman(base = new URL('../folk/', import.meta.url).href) {
  const d = await (await fetch(`${base}human.json`)).json();
  fps = d.fps;
  clips = d.clips;
}
// adds `much` of the clip at that time to a pose; it runs round and round
export function live(pose, clip, time, much = 1) {
  const c = clips?.[clip];
  if (!c) return pose;
  const n = c.length / COLS.length, t = ((time * fps) % n + n) % n, i = Math.floor(t), f = t - i, a = i * COLS.length, b = ((i + 1) % n) * COLS.length;
  COLS.forEach((k, j) => {
    const v = (c[a + j] * (1 - f) + c[b + j] * f) / 1000;
    if (k === 'lift') pose.shrug += v * much * 6;
    else pose[k] += v * much;
  });
  return pose;
}
