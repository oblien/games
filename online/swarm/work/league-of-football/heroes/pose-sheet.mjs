import { readFileSync } from 'node:fs';
const G = process.env.GAME ?? '/home/games/online/games/league-of-football/';
const { loadGlb, modelPath, decode, skin, Raster, sheet, hex } = await import(G + 'tools/render-portraits.mjs');
const { createPoser, parseClips, B } = await import(G + 'src/view/heroes/rig.js');
const { createBrain } = await import(G + 'src/view/heroes/pose.js');
const { ACT, STATUS, FLAG } = await import(G + 'src/protocol.js');
const head = JSON.parse(readFileSync(G + 'art/export/heroes/clips.json')), raw = readFileSync(G + 'art/export/heroes/clips.bin');
export const bank = parseClips(head, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const cache = {};
export async function model(id) { if (!cache[id]) { const m = loadGlb(modelPath(id)); m.tex = await decode(m.image, 512); cache[id] = m; } return cache[id]; }
export const body = (o = {}) => ({ slot: 0, team: 0, keeper: false, hero: 'kira', name: 'Mia', human: true, auto: false, me: false, boosts: [], x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, speed: 0, act: 0, at: 9, status: 0, left: 0, flags: 0, flux: 80, ult: 10, cd: 0, size: 1, spd: 1, grip: 1, hop: 1, hasBall: false, ...o });
export const frame = (o = {}) => ({ time: 1000, dt: 1 / 60, replay: false, phase: 'play', phaseTime: 5, phaseLeft: 60, bodies: [], balls: [], zones: [], me: -1, team: 0, ball: null, load: 0, target: -1, info: null, roster: [], ...o });
/** play(hero, seconds before, seconds of act, (t) => body fields, (t) => frame fields) and draw the last moment */
export async function cell({ hero = 'kira', t = 0, before = 0.6, state = () => ({}), world = () => ({}), eye = [2.6, 1.5, 2.6], at = [0, 0.85, 0], fov = 36, size = [200, 230], label = '', mood, dance, grow = 1, dt = 1 / 60 }) {
  const m = await model(hero), p = createPoser(m, bank, ['kira', 'nova', 'zane'].includes(hero) ? hero : 'kira'), slot = state(0).slot ?? 0, brain = createBrain(p, slot);
  let out, b, f;
  const steps = Math.round((before + t) / dt);
  for (let i = 0; i <= steps; i++) {
    const s = -before + i * dt;
    b = body({ hero, ...state(s) }); b.speed = Math.hypot(b.vx, b.vz);
    f = frame({ time: 100000 + s * 1000, ...world(s) });
    p.start(); out = brain.pose(b, f, grow, { mood, dance });
  }
  p.fk();
  const r = new Raster(size[0], size[1], { eye, at, fov });
  const g = skin(m, p.P, p.Q, [out.sx * grow, out.sy * grow, out.sz * grow]);
  r.mesh({ ...g, uv: m.uv, index: m.index }, { tex: m.tex, at: [0, b.y + out.lift, 0], yaw: out.yaw });
  if (f.ball) r.mesh(ballMesh(f.ball.r ?? 0.22), { tint: [0.9, 0.85, 0.6], at: [f.ball.x - b.x, f.ball.y, f.ball.z - b.z] });
  r.floor(); r.ink();
  return { raster: r, label: label + ' ' + brain.key };
}
function ballMesh(r) { const pos = [], index = []; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 12; j++) { const a = (i / 8) * Math.PI, b = (j / 12) * Math.PI * 2; pos.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); } for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j++) { const a = i * 13 + j; index.push(a, a + 1, a + 13, a + 1, a + 14, a + 13); } return { pos: Float32Array.from(pos, (v) => v * r), nor: Float32Array.from(pos), index }; }
export { ACT, STATUS, FLAG, sheet, B };
