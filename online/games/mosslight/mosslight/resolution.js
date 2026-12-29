// Persist a single estimate when switching maps. A single stall (loading,
// switching tabs, compiling a shader) never lowers detail. Sustained slow
// frames trigger a quicker adjustment than the gradual return to full size.
export function resolution() {
  let scale = 1,
    frames = 0,
    total = 0,
    stalls = 0;
  return (dt) => {
    if (!(dt > 0) || !Number.isFinite(dt)) return scale;
    frames++;
    total += Math.min(0.091, dt);
    stalls = dt >= 0.075 ? stalls + 1 : 0;
    if (stalls >= 3 || frames >= 22) {
      const mean = total / frames;
      if (stalls >= 3) scale = Math.max(0.56, scale - 0.24);
      else if (mean > 0.038) scale = Math.max(0.56, scale - 0.1);
      else if (mean < 0.0208) scale = Math.min(1, scale + 0.05);
      frames = total = stalls = 0;
    }
    return scale;
  };
}

// Local display and aiming options belong to the device. They never enter
// the shared island save or the match protocol.
// Keep existing device preset indices. The journal and Bay offer a fourth
// level, while the arena keeps its short Auto → High → Performance cycle.
const qualities = ['auto', 'high', 'lite', 'balanced'];
const choices = {
  graphics: ['Auto', 'High', 'Performance', 'Balanced'],
  speed: ['Low', 'Normal', 'High', 'Very high'],
  cues: ['On', 'Off'],
};
export function playerOptions(game) {
  const values = { graphics: 0, speed: 1, cues: 0 };
  const saved = game.readMosslightOptions?.();
  for (const key of Object.keys(choices)) {
    const index = saved?.[key];
    if (Number.isInteger(index) && choices[key][index]) values[key] = index;
  }
  let selected = Number.isInteger(saved?.graphics) && !!qualities[saved.graphics],
    profile,
    save;
  const sync = () => {
    const name = qualities[values.graphics];
    if (!profile || profile.quality === name) return;
    profile.quality = name;
    save();
  };
  const choose = (index) => {
    if (!Number.isInteger(index) || !qualities[index]) return;
    selected = true;
    values.graphics = index;
    game.saveMosslightOptions?.({ ...values });
    sync();
  };
  return {
    bindGraphics(o, persist) {
      profile = o;
      save = persist;
      if (!selected) values.graphics = Math.max(0, qualities.indexOf(o.quality));
      else sync();
    },
    setQuality(name) {
      choose(qualities.indexOf(name));
    },
    get preset() {
      return values.graphics;
    },
    get hints() {
      return !values.cues;
    },
    get sensitivity() {
      return [0.68, 1, 1.35, 1.72][values.speed];
    },
    label(key) {
      return choices[key][values[key]];
    },
    cycle(key) {
      if (key === 'graphics') {
        choose(values.graphics >= 2 ? 0 : values.graphics + 1);
        return this.label(key);
      }
      values[key] = (values[key] + 1) % choices[key].length;
      game.saveMosslightOptions?.({ ...values });
      return this.label(key);
    },
  };
}

export function pixelScale(preset, auto, w, h, dpr, area = 1640000) {
  const size = Math.max(1, w * h);
  if (preset === 1) return Math.min(1.5, Math.sqrt(3200000 / size));
  return Math.min(1.65, dpr, Math.sqrt(area / size)) * (preset === 2 ? 0.62 : preset === 3 ? 0.79 : auto);
}
