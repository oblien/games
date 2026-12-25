// Everything that lives or happens on the ground: heroes, soldiers, shots, danger shapes, effects, hit-stop and shake.
// SKELETON: figures with walk, strike, guard, dash and the melee warning. Package "actors" owns this file and replaces the insides.
import { drawFighter, yawOf } from './fighter.js';
import { INK_GOLD, INK_RED } from '../fx/overlay.js';
import { COOP } from '../../data/tune.js';
import { FOE_KITS } from '../../data/content.js';
import { SEAT_COLORS, WEAPONS } from '../../protocol.js';

const clamp = (v) => Math.min(1, Math.max(0, v));
/** coats of the original figures. krsto and stana need their own parts */
const HERO_COATS = { vuk: 'vuk', jela: 'jela', novak: 'novak', milica: 'soko', krsto: 'novak', stana: 'jela' };
const FOE_LOOK = {
  soldier: { coat: 'line', size: 0.84 }, runner: { coat: 'runner', size: 0.73 }, guard: { coat: 'guard', size: 1 }, sharpshooter: { coat: 'line', size: 0.84, gun: 2 }, sapper: { coat: 'line', size: 0.84 }, outrider: { coat: 'runner', size: 0.8 },
  drummer: { coat: 'line', size: 0.84, drum: true }, medic: { coat: 'doctor', size: 0.84 }, shield: { coat: 'guard', size: 1, shield: true },
};
/**
 * @param {import('../engine/stage.js').Stage} stage
 * @param {import('../fx/overlay.js').Overlay} ink   2D canvas above the picture
 * @returns {{draw:(state:object, dt:number)=>void, shake:{x:number, y:number}, zoom:number, quality:(tier:number)=>void, reset:()=>void}}
 *   shake: camera offset in u for this frame. zoom: 1 = normal, multiplies the camera scale (guard broken, ring-out)
 */
export function createActors(stage, ink) {
  let travel = new WeakMap();
  const walked = (v, dt) => { const t = (travel.get(v) ?? 0) + v.speed * dt; travel.set(v, t); return t; };
  function hero(v, state, dt) {
    const y = stage.groundY(v.x, v.y), age = state.now - v.at, move = COOP[v.act], strike = move?.contact && v.act !== 'weapon';
    stage.contact(v.x, y, v.y, 25);
    ink.circle(v, 26, SEAT_COLORS[v.slot], 2.6);
    drawFighter(stage, {
      x: v.x, y: y + v.z, z: v.y, key: v, clock: state.now / 1000, yaw: yawOf(v.speed > 12 && v.act === 'idle' ? v.way : v.a), stride: yawOf(v.way), size: 1.09, travel: walked(v, dt), pace: clamp(v.speed / 152), player: true,
      coat: HERO_COATS[v.hero], gun: v.act === 'weapon' ? WEAPONS.indexOf(v.weapon) : 0, attack: move?.busy && move.contact ? clamp(1 - age / move.busy) : 0, contact: move?.contact ? move.contact / move.busy : 0.35, beat: { strike1: 1, strike2: 2, finisher: 3, counter: 3, weapon: 3 }[v.act],
      guard: v.act === 'parry' || v.act === 'brace', dash: v.act === 'dash' ? clamp(1 - age / COOP.dash.time) : 0, stagger: v.act === 'stagger' ? clamp(1 - age / 180) : 0, pose: v.act === 'down' ? 'kneel' : undefined, across: strike && v.beats === 2,
    });
  }
  function foe(v, state, dt) {
    const y = stage.groundY(v.x, v.y), look = FOE_LOOK[v.kind] ?? { coat: 'chief', size: 1.39 }, kit = FOE_KITS[v.kind], left = v.until - state.now;
    if (!stage.visible(v.x, y, v.y, 110)) return;
    const wind = v.state === 'wind' || v.state === 'gold', since = state.now - v.at;
    if (wind) ink.aimed(v, kit.radius + (kit.reach ?? 41), left < 300 ? INK_GOLD : INK_RED, '#b2241b24', v.a, 2.4);
    drawFighter(stage, {
      ...look, x: v.x, y, z: v.y, key: v, clock: state.now / 1000, yaw: yawOf(v.a), stride: yawOf(v.way), offset: v.id * 0.47, travel: walked(v, dt), pace: clamp(v.speed / 123),
      attack: wind ? 1 - 0.61 * clamp(1 - left / kit.warn) : v.state === 'walk' && since < 270 ? 0.39 * (1 - since / 270) : 0, contact: 0.61, beat: v.id % 2 ? 1 : 2, stagger: clamp(1 - (state.now - v.hit) / 160), pose: v.state === 'charge' ? 'charge' : undefined, charging: v.state === 'charge',
    });
    if (v.hp < 1 && kit.hp > 50) { const p = ink.at(v, 86 * look.size); ink.meter(p.x, p.y, 28, v.hp, INK_RED, 3.2); }
  }
  return {
    shake: { x: 0, y: 0 }, zoom: 1,
    draw(state, dt) {
      for (const v of state.foes) if (v.on) foe(v, state, dt);
      for (const v of state.heroes) if (v.on) hero(v, state, dt);
    },
    quality() {}, // 0 phone low, 1 phone, 2 desktop, 3 desktop high: particles, detail of bodies, after-images
    reset() { travel = new WeakMap(); },
  };
}
