// Packs the captured animation library (30 fps, 171 Int16 per frame) into what the game needs.
// Format (little endian Int16 stream): see src/fighters/clips.js, which is the decoder. Keep both in step.
//
// Per clip: 3 * frames pelvis positions (1e-4 m), then for each of the 42 bones either one fixed rotation or `frames` rotations.
// A rotation is x, y, z of the unit quaternion with w >= 0 made implicit, scaled by 32767.

/** Clips every fighter needs. '~' marks movement clips that keep their full frame rate. */
export const COMMON = [
  'idle', 'idle_combat', 'walk_f~', 'run_f~', 'run_b~', 'strafe_l~', 'strafe_r~', 'sprint~', 'charge~', 'fear_run~',
  'jump_start', 'jump_loop', 'jump_land', 'hit_front', 'hit_heavy', 'block_hit', 'stun_loop', 'knockdown', 'death',
  'attack_1', 'attack_2', 'attack_3', 'heavy', 'cast_instant', 'cast_loop', 'cast_release', 'throw', 'shout', 'brytfri',
  'avvaepning_hit', 'avvaepning_idle', 'avvaepning_run~', 'avvaepning_grip', 'flex', 'dans', 'victory', 'intro', 'rest',
];
/** Clips only one class has or needs. */
export const OWN = {
  'orc-warrior': ['whirlwind~', 'sprekk', 'skjelvslag', 'punch', 'krigsrus', 'krigsrus_idle', 'krigsrus_run~', 'kjempesprang', 'jordtramp', 'samlingsrop'],
  'orc-shaman': ['flammestot', 'stormand', 'stormand_idle', 'stormand_run~', 'totem', 'lavaskudd_loop', 'lavaskudd_release', 'livsbolge', 'andeskall'],
  'undead-rogue': ['blodspor', 'kick', 'oregrep', 'nattenstime', 'nattenstime_idle', 'nattenstime_run~', 'stealth_idle', 'stealth_run~', 'strupegrep', 'royk', 'roykteppe', 'whirlwind~'],
  'gnome-mage': ['isspyd', 'dragepust', 'forvandling_loop', 'forvandling_release', 'arkanglod', 'arkanglod_idle', 'arkanglod_fly', 'tilbakespoling', 'meteor', 'nova', 'iskjegle'],
  'human-paladin': ['lyspil', 'shield_throw', 'ridderspore', 'gyllenvrede', 'gyllenvrede_idle', 'gyllenvrede_run~', 'vredeshammer', 'consecrate', 'rensendelys', 'whirlwind~'],
};
const short = (v) => Math.round(v * 1e5) / 1e5;
const runs = (text) => (text.match(/(.)\1*/g) ?? []).map((run) => run[0] + 'x' + run.length).join();
const BONES = 42;
const STRIDE = 3 + BONES * 4;

export function packClips(meta, data, skeletons) {
  const chunks = [];
  const json = { bones: null, classes: {}, clips: {} };
  let offset = 0, frames = 0, fixed = 0, tracks = 0;
  const names = Object.values(skeletons)[0].nodes.map((n) => n.name);
  // The library stores the 42 animated bones without "root", in this order, then the two weapon bones.
  const order = clipBones();
  for (const [name, s] of Object.entries(skeletons)) {
    // Everything the animator needs to know about a body without loading its model: rest pose, cloth lengths, capsule radii.
    json.classes[name] = { height: s.h, bones: s.nodes.map((n) => [n.name, n.parent, ...n.t.map(short), ...n.q.map(short)]), lens: s.lens, radii: s.radii, hip: s.joints.pelvis[1] };
    for (const b of order) if (!s.nodes.some((n) => n.name === b)) throw Error(name + ' has no bone ' + b);
  }
  if (!names.includes('pelvis')) throw Error('Unexpected skeleton');
  json.bones = order;
  for (const cls of Object.keys(OWN)) {
    for (const entry of new Set([...COMMON, ...OWN[cls]])) {
      const full = entry.endsWith('~'), id = entry.replace('~', '');
      const clip = meta.clips[cls + '/' + id];
      if (!clip) continue;
      const step = full || clip.dur <= 1.5 ? 1 : 2; // 30 fps for movement and blows, 15 fps for slow and long clips
      const last = clip.frames - 1;
      const count = Math.max(2, Math.round(last / step) + 1);
      const values = new Float64Array(count * STRIDE);
      for (let f = 0; f < count; f++) {
        const at = (f / (count - 1)) * last, a = Math.floor(at), b = Math.min(last, a + 1), k = at - a;
        for (let i = 0; i < STRIDE; i++) {
          let v0 = data[clip.off + a * STRIDE + i], v1 = data[clip.off + b * STRIDE + i];
          values[f * STRIDE + i] = v0 + (v1 - v0) * k;
        }
      }
      const pieces = [];
      const pelvis = new Int16Array(count * 3);
      for (let f = 0; f < count; f++) for (let i = 0; i < 3; i++) pelvis[f * 3 + i] = Math.round(values[f * STRIDE + i]);
      pieces.push(pelvis);
      let mask = '';
      for (let bone = 0; bone < BONES; bone++) {
        const q = [];
        for (let f = 0; f < count; f++) {
          const o = f * STRIDE + 3 + bone * 4;
          const n = Math.hypot(values[o], values[o + 1], values[o + 2], values[o + 3]) || 1;
          const s = values[o + 3] < 0 ? -1 / n : 1 / n;
          q.push([values[o] * s, values[o + 1] * s, values[o + 2] * s]);
        }
        const spread = Math.max(...[0, 1, 2].map((i) => Math.max(...q.map((r) => r[i])) - Math.min(...q.map((r) => r[i]))));
        const still = spread < 0.012;
        mask += still ? '0' : '1';
        tracks++;
        if (still) fixed++;
        const rows = still ? [q[count >> 1]] : q;
        const track = new Int16Array(rows.length * 3);
        rows.forEach((r, f) => r.forEach((v, i) => (track[f * 3 + i] = Math.round(v * 32767))));
        pieces.push(track);
      }
      const length = pieces.reduce((s, p) => s + p.length, 0);
      const row = { off: offset, n: count, dur: clip.dur, mask };
      if (clip.loop) row.loop = 1;
      for (const key of ['hitAt', 'speed', 'dir', 'duty', 'phase', 'turn', 'float', 'away', 'noLock', 'hits', 'glw']) if (clip[key] !== undefined) row[key] = clip[key];
      // Which foot stands (1 left, 2 right, 3 both), one digit per original frame, as runs: '3x12,1x4'.
      row.feet = runs(clip.contacts ?? '');
      // Where the left hand holds a long weapon, as a share of the arm length. One number or one per frame.
      if (clip.gl !== undefined) row.gl = typeof clip.gl === 'number' ? clip.gl : clip.gl.map((v) => Math.round(v * 100) / 100);
      json.clips[cls + '/' + id] = row;
      chunks.push(...pieces);
      offset += length;
      frames += count;
    }
  }
  const all = new Int16Array(offset);
  let at = 0;
  for (const c of chunks) {
    all.set(c, at);
    at += c.length;
  }
  const report = `clips: ${Object.keys(json.clips).length}, ${frames} frames, ${((offset * 2) / 1024).toFixed(0)} KB, ${Math.round((fixed / tracks) * 100)} % still tracks`;
  return { bin: Buffer.from(all.buffer), json, report };
}

/** Bone order of the captured library. */
export function clipBones() {
  const sides = ['l', 'r'];
  return [
    'pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head',
    ...sides.flatMap((s) => ['clavicle_', 'upperarm_', 'lowerarm_', 'hand_'].map((b) => b + s)),
    ...sides.flatMap((s) => ['thigh_', 'calf_', 'foot_', 'ball_'].map((b) => b + s)),
    ...sides.flatMap((s) => ['thumb', 'index', 'middle'].flatMap((f) => [1, 2, 3].map((n) => `${f}_0${n}_${s}`))),
    'weapon_l', 'weapon_r',
  ];
}
