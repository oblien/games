// Paper check of the Surge: one car straight ahead of the storm, 28 m out, both moving at 19 m/s. Constants from simulation.js 451 and the pull at 640.
const I = { top: 28, boostTop: 38, push: 17, boostPush: 7.5 };
function run({ react, boost, warn = 0.6, seconds = 1.2, surge = 34, gap = 28, cruise = 19, sideways = false }) {
  const dt = 1 / 240; let v = cruise, d = gap, least = gap, side = 0, vs = 0, t = 0;
  for (; t < warn + seconds + 0.6; t += dt) {
    const storm = t > warn && t < warn + seconds ? surge : cruise;
    const l = Math.min(1, Math.max(0, (92 - Math.hypot(d, side)) / 70)), pull = l * l * 7 * 0.8, awake = t > react;
    const top = awake && boost ? I.boostTop : I.top, a = awake ? I.push * (1 - Math.min(1, v / top) ** 2.2) + (boost ? I.boostPush : 0) : pull;
    if (sideways && awake) { vs = Math.min(18, vs + 14 * dt); side += (vs - pull * 0.3) * dt; }
    v = Math.min(top, v + (a - pull) * dt); d += (v - storm) * dt; least = Math.min(least, Math.hypot(d, side));
  }
  return least.toFixed(1);
}
console.log('Closest distance to the storm in metres. Below 22 the car is lifted. Reaction time 0.35 s.');
const show = (name, o) => {
  console.log(name);
  for (const gap of [26, 28, 32, 36, 40]) console.log('  starts at', gap, ' asleep', run({ ...o, gap, react: 99, boost: false }), ' boost', run({ ...o, gap, react: 0.35, boost: true }),
    ' no boost straight', run({ ...o, gap, react: 0.35, boost: false }), ' no boost aside', run({ ...o, gap, react: 0.35, boost: false, sideways: true }));
};
show('34 m/s for 1.2 s after 0.6 s', { surge: 34, seconds: 1.2, warn: 0.6 });
show('32 m/s for 1.0 s after 0.7 s', { surge: 32, seconds: 1.0, warn: 0.7 });
show('30 m/s for 1.0 s after 0.8 s', { surge: 30, seconds: 1.0, warn: 0.8 });
const r = (h) => 8.6 + 11 * (h / 118) + 54 * (h / 118) ** 2.4;
console.log('funnel radius at 25 m and 118 m height', r(25).toFixed(1), r(118).toFixed(1));
