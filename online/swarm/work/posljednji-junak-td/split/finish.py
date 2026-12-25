import re, shutil, os
out='out'
p=out+'/world/bridge.js'
s=open(p).read()
a=s.index('if (BRIDGE_MAP >= 0) {'); b=s.index('export function pave(')
s=s[:a]+"// Which workshop piece stands on which collider is baked into src/data/maps.js. The order feeds the seeded random numbers, keep it.\nconst LATE = ['grindstone', 'mortar', 'workbench', 'masonry'];\nfor (const late of [false, true]) for (const rock of MAPS[BRIDGE_MAP].rocks) if (rock.bridge && LATE.includes(rock.bridge) === late) bridgeParts.set(rock, rock.bridge);\n\n"+s[b:]
open(p,'w').write(s)
open(out+'/world/places.js','w').write("""// Special buildings (house, well, belfry, market, cannon ...) that stand on a collider. Baked into src/data/maps.js.
import { MAPS } from '../../data/maps.js';

/** collider object -> { rock, object, angle }. Keyed by the rock object of MAPS, so never copy rocks. */
export const specialPlaces = new Map();
for (const map of MAPS) for (const rock of map.rocks) if (rock.place) specialPlaces.set(rock, { rock, object: rock.place, angle: rock.angle });
""")
open(out+'/kit/original.js','w').write("""// What the original renderer read from the original rules. The maths stays. Everything below the line still expects the ORIGINAL game state
// ({ quest, hero, enemies, ally ... }) and disappears once objectives.js, hero.js, foe.js and frame.js read the ViewState of src/protocol.js.
import { MAPS, HALF } from '../../data/maps.js';
export { MAPS, HALF };

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** Smooth step from 0 to 1 */
export const smooth = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
/** Positive remainder */
export const wrap = (v, n) => ((v % n) + n) % n;
export const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
/** Seeded random numbers. The map build depends on this exact sequence, do not swap it for another generator. */
export function seeded(state) {
  const next = () => {
    state = (state + 1831565813) | 0;
    let n = Math.imul(state ^ (state >>> 15), state | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
  next.state = () => state;
  return next;
}

// ---------------------------------------------------------------------------------------------- original state from here on

export const STEP = 1 / 90, REVIVE_SECONDS = 1.85, REVIVE_RANGE = 91, BIG_SPARK = 2;
export const WEAPONS = [{ reach: 155 }, { reach: 327 }, { reach: 526 }];
export const ROLE_MARK = { marksman: { color: '#f59a60' }, drummer: { color: '#ebb63a' }, sapper: { color: '#ff663d' }, shield: { color: '#91c2ff' }, doctor: { color: '#94edae' }, flanker: { color: '#cd99ff' } };
export const rocksOf = (state) => (state.quest ? MAPS[state.quest.id].rocks : []);
export const deflectedAt = () => -1 / 0;
export const leaderStyle = (state, foe) => (state.quest ? (Math.floor(state.quest.id / 6) + foe.band + 3) % 3 : Math.floor(foe.id / 7) % 3);
/** The next strike would land in rhythm */
export const onBeat = (duel) => duel.beats > 0 && duel.link > 0.223 && duel.link < 0.534;
export const isGuarded = (hero, angle) => !!hero.duel && hero.duel.guard > 0 && hero.dash <= 0 && !!hero.hp && Math.cos(angle - hero.duel.angle) >= 0.12;
/** The blow lands within 0.213 s, so the diamond turns gold */
export function aboutToHit(foe, state) {
  if (!state.hp || foe.stun > 0 || foe.hp <= 0 || !(foe.wind > 0 || foe.charge > 0)) return false;
  const far = Math.sqrt(distance2(foe, state.hero));
  if (foe.type !== 'chief' && foe.type !== 'runner') return far < foe.r + 41 && foe.wind <= 0.213;
  if (far > foe.r + 20) {
    const off = Math.atan2(state.hero.y - foe.y, state.hero.x - foe.x) - foe.angle;
    if (Math.cos(off) < 0 || Math.abs(Math.sin(off) * far) >= foe.r + 20) return false;
  }
  const time = Math.max(0, far - foe.r - 20) / (foe.type === 'chief' ? 421 : 348);
  return Math.max(0, foe.wind) + time <= 0.213 && (!foe.charge || foe.charge > time);
}
const has = (quest, i) => !!(quest.mask & (1 << i));
/** Everything the mission shows on the ground: { x, y, index, kind: fire|letter|seal|scout|chief|home|flag|cart, lit, progress } */
export function goalsOf(state) {
  const quest = state.quest, map = MAPS[quest.id], out = [];
  const add = (at, index, kind, lit = false, progress = 0) => out.push({ x: at.x, y: at.y, index, kind, lit, progress });
  if (map.mission === 'defend') add(map.exit, 0, 'flag', false, quest.protect / 100);
  else if (map.mission === 'caravan') {
    add(quest.escort, 0, 'cart', false, quest.protect / 100);
    if (Math.sqrt(distance2(quest.escort, map.exit)) > 124) add(map.exit, 3, 'home', true);
  } else {
    for (const [i, stop] of map.stops.entries()) {
      if ((map.mission === 'summit' && i === 2 && quest.done < 2) || ((map.mission === 'letters' || map.mission === 'scouts') && has(quest, i))) continue;
      const kind = { letters: 'letter', fires: 'fire', scouts: 'scout' }[map.mission] ?? 'chief';
      if (kind === 'chief' && has(quest, i)) continue;
      const leader = kind === 'chief' ? state.enemies.find((e) => e.band === i && e.type === 'chief') : undefined;
      add(leader ?? stop, i, kind, has(quest, i), quest.fills[i]);
    }
    if (quest.done === map.stops.length && map.mission !== 'fires') add(map.exit, 3, 'home', false, quest.phase === 3 ? quest.fills[2] : 0);
  }
  if (!quest.seal) add(map.seal, 4, 'seal');
  return out;
}
export function nextGoal(state) {
  const open = goalsOf(state).filter((g) => !g.lit && g.kind !== 'seal');
  return open.find((g) => g.index === state.quest.selected) ?? open.sort((a, b) => distance2(a, state.hero) - distance2(b, state.hero))[0];
}
""")
dst='/home/games/online/games/posljednji-junak-3d/src/view'
for root,d,files in os.walk(out):
    for f in files:
        rel=os.path.relpath(os.path.join(root,f),out)
        os.makedirs(os.path.dirname(os.path.join(dst,rel)),exist_ok=True)
        shutil.copyfile(os.path.join(root,f),os.path.join(dst,rel))
