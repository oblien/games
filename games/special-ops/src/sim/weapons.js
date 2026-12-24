// weapons.js: the weapon table, the parts, armour and the supply rules: everything the room needs
// to decide a shot and everything the page needs to fire and draw a weapon. Pure data and small
// pure functions. Numbers are the Unreal game's (docs/spec/weapons_actions_input.md section 16.1),
// turned into metres and seconds; the three secondaries after the Falcons and the secondaries' parts
// are ours.
//
// Exports:
//   WP_LIST          the weapons in the shop. WP_WIRE keeps the room numbers, including old aliases.
//   WP_PARTS         the parts: eight sights (two of them magnify), four grips, three muzzle devices, a laser, three
//                    magazines and two stocks for a primary; suppressor, compensator, mini red-dot, two magazines and
//                    a laser for a secondary
//   WP_ARMOUR        the three armour tiers  { name, cost, points, pace }
//   WP_SUPPLY        { start, most, perKill }
//   WP_HEALTH        full health (100 for everybody: the health bar, 100 %)
//   WP_HEALTH_PER_DAMAGE   health points one point of weapon damage takes (1.5: the original's 7.5 over five,
//                    everybody takes five times the hits)
//   WP_ZONE_MULT     damage factor by zone [head, body, limb] (a bullet does triple damage to the head, a pellet 1.25x)
//   WP_GRIP, WP_MAG_EXT    two bits of a loadout's fifth field        WP_BITS   every bit of it and of the sixth [slot 0, slot 1]
//   WP_DEFAULT_LOADOUT, WP_BOT_LOADOUTS
//   wp_get(id) -> weapon record or null        wp_index(id) -> index into WP_WIRE or -1
//   wp_part(id) -> part record or null
//   wp_cost(lo) -> supply points a loadout costs
//   wp_validLoadout(lo, supply) -> a NEW loadout array: every field known, and cheap enough
//   wp_stats(lo, slot) -> the weapon of slot 0 (primary) or 1 (secondary) with the loadout's parts
//                         and armour applied (kept: do not change the object)
//   wp_falloff(stats, dist) -> 0..1            wp_damage(stats, zone, dist) -> health points
//   wp_spreadMult(stats, bloom, ads, crouch, speed) -> the spread multiplier of the next shot
//   wp_spreadOffset(stats, mult, ads, r1, r2, r3, out)  one trace's offset: out[0] right, out[1] up (tangents)
//   wp_bloomStep(stats, bloom, dt) -> bloom after dt seconds without a shot
//   wp_kickAt(stats, x) -> sideways pull -1..1 of the kick pattern at climb x
// The gunsmith (menu.js builds its screen on these; none of them caps by supply, wp_validLoadout does):
//   wp_slotsFor(weaponId) -> [{ place, name, parts: [partId, ...] }]   the places the weapon takes parts
//                         in and the parts that fit each ([] for an unknown id)
//   wp_fitted(lo, slot) -> [partId, ...]       what is fitted to that slot's weapon in loadout lo
//   wp_withPart(lo, slot, place, partId | '') -> a NEW loadout array with that place changed ('' takes
//                         the part off); a part that does not fit there leaves the loadout as it was
//   wp_fromSaved(saved) -> loadout array       the settings' form { primary, secondary, sight, armour,
//                         parts: { weaponId: [partId, ...] } } (src/game/settings.js) as a loadout
//   wp_toSaved(lo, parts) -> { primary, secondary, sight, armour, parts }   the other way; `parts` is the
//                         saved list being replaced: the two weapons' entries are rewritten, others kept
//
// A loadout is [primary id, secondary id, sight id, armour 0..2, bits, secondary bits]. The sight ('' for
// iron sights) and the bits (the `bit` of each part in WP_PARTS: WP_GRIP 1 the vertical foregrip, WP_MAG_EXT 2 the
// extended magazine, ...) fit the primary; the secondary bits are the `bit` of each secondary part fitted
// (suppressor 1, compensator 2, mini red-dot 4, extended magazine 8, laser 16, ...; one part per place). A loadout of five fields (from an
// older page) is a bare secondary; one of four keeps the foregrip its primary is issued with.
//
// A weapon record (WP_LIST) and the stats made from it (wp_stats) share these fields:
//   id, name, kind, model ('tsr9' | 'm4a1' | 'falcon' | 'warden' | 'mastiff' | 'kestrel'),
//   snd ('smg' | 'shotgun' | 'ar' | 'lmg' | 'dmr' | 'sniper' | 'pistol': the class audio.js and fx.js know)
//   slot      0 primary, 1 secondary            cost      supply points, bare
//   mode      'single' one round per press | 'auto' repeats while held | 'burst' `burst` rounds per press
//   shot      seconds between rounds            burst, burstPause   rounds per press, seconds after a burst
//   cycle     average seconds per round at the fastest (what the room's fire-rate check allows)
//   dmg       per bullet or pellet, before falloff (weapon damage points; see wp_damage)
//   pen       penetration power                 pellets   traces per round
//   mag       rounds in a magazine              reserve   rounds carried (never used up, as in the original)
//   reload    seconds a reload takes            reloadAt  seconds into it when the rounds are in
//   raise     seconds from the end of a sprint to the first round (the gun comes up from the carry)
//   range     metres: the trace ends there      falloff   [[distance / range, factor], ...], linear between
//   spread    radians of error per unit of spread multiplier (the tangent, at the end of the range)
//   hipMult   the error from the hip against the aimed error      aimMult   the aimed error (1; a sight less)
//   spreadDeg, hipSpread, adsSpread, recoil (bloom per round), recoilCool (bloom decay per second)
//   kickV, kickH    view climb and sideways rate (x 5 degrees a second aiming, x 10 from the hip)
//   kick      [[climb, pull], ...] the sideways pattern
//   ads       aim speed (the aim value goes to 1 at ads * 10 per second)
//   mob       walking pace in m/s               aimMob    pace factor while aiming
//   noise     metres a shot is heard            parts     ids of the parts it is issued with
//   fits      ids of every part it takes
// Stats add:
//   wi        index into WP_WIRE                shotMs, cycleMs   shot and cycle in ms
//   bucket    ms of fire-rate credit the room lets a shooter save up
//   scale     cmd.scale for stepBody (mob / SPEED_REF, times the armour's pace)
//   sight     the fitted sight id or '' (a primary's)                 grip, magExt   booleans
//   suppressed, laser   booleans    optic   the secondary's optic id or ''

import { SPEED_REF } from './const.js';

export const WP_HEALTH = 100;
// The kit's health unit times the match's BodyKillSpeed: 3.0 * 2.5 (match_bots_names.md 4.1), over five: health
// is five times the original's and still shows as 100 (the user's call, 7 Dec 2026). A match may scale it again
// (match.js, the room's health level).
export const WP_HEALTH_TOUGH = 5;
export const WP_HEALTH_PER_DAMAGE = 7.5 / WP_HEALTH_TOUGH;
// A head hit takes three times what the same round takes on the body (it no longer kills whatever the plates).
export const WP_ZONE_MULT = [3, 1, 1];
export const WP_GRIP = 1;
export const WP_MAG_EXT = 2;
export const WP_BITS = [8191, 63];

export const WP_SUPPLY = { start: 14, most: 30, perKill: 1 };

// points: what the plates take before the body does (the original's health x2 and x3).
export const WP_ARMOUR = [
  { name: 'No armour', cost: 0, points: 0, pace: 1.0 },
  { name: 'Light plates', cost: 3, points: 100, pace: 0.96 },
  { name: 'Heavy plates', cost: 6, points: 200, pace: 0.88 },
];

const WP_FALLOFF = {
  shade: [[0, 1], [0.32, 1], [0.65, 0.65], [1, 0.25]],
  rook: [[0, 1], [0.5, 1], [1, 0.42]],
  tsr9_shotgun: [[0, 1], [0.24, 1], [0.48, 0.8], [1, 0.18]],
  tsr9: [[0, 1], [0.2, 1], [0.5, 0.68], [1, 0.25]],
  tsr9_long: [[0, 1], [0.4, 1], [1, 0.25]],
  m4a1_dmr: [[0, 1], [0.58, 1], [1, 0.45]],
  m4a1: [[0, 1], [0.5, 1], [1, 0.3]],
  falcon: [[0, 1], [0.2, 1], [1, 0.25]],
  warden: [[0, 1], [0.2, 1], [1, 0.25]],
  mastiff: [[0, 1], [0.35, 1], [1, 0.3]],
  kestrel: [[0, 1], [0.15, 1], [1, 0.25]],
};

const WP_KICK = {
  shade: [[0, 0], [1.2, 0.18], [2.6, -0.55], [4.2, 0.45], [6.5, -0.25]],
  rook: [[0, 0], [1.4, 0.6], [3.6, -0.7], [6, 0.85], [9, -0.7], [12, 0.25]],
  tsr9: [[0, 0], [0.9, 0], [2.1, -0.65], [3.9, 0.8], [5.7, -0.7], [8, 0.35]],
  tsr9_shotgun: [[0, 0], [1.2, -0.25], [3, 0.35], [5, -0.3]],
  m4a1_dmr: [[0, 0], [1, 0.25], [2, -0.3], [4, 0.2]],
  m4a1: [[0, 0], [1.1, 0], [2.2, -0.6], [4.1, 0.9], [6, -0.85], [9, 0.45]],
  falcon: [[0, 0], [0.9, -0.005], [1.5, -0.25], [3.5, 0], [6.0, -0.125]],
  warden: [[0, 0], [0.8, 0], [1.6, -0.3], [3.2, 0.2], [6.0, -0.15]],
  mastiff: [[0, 0], [1.0, 0.1], [2.5, -0.2], [6.0, 0.1]],
  kestrel: [[0, 0], [0.6, 0], [1.4, 1], [2.8, -1], [4.6, 1], [8.0, -0.5]],
};

// Seconds at reload speed 1: [length, rounds are in at]. The view model stages each reload on these
// two numbers (everything before the rounds go in, then everything after).
const WP_RELOAD_ANIM = {
  tsr9: [2.8333, 1.5150],
  m4a1: [2.1667, 0.8513],
  falcon: [2.1667, 1.1328],
  warden: [2.05, 1.08],
  mastiff: [3.0, 2.1],
  kestrel: [2.3, 1.2],
};
// Every reload a third shorter than the figures above (the user's call, 6 Dec 2026): length and the
// moment the rounds go in alike, so the view model's drill keeps its shape, only quicker.
const WP_RELOAD_PACE = 2 / 3;

// Seconds from the end of a sprint until a round may leave (the gun comes up out of the carry), by class.
const WP_RAISE = { pistol: 0.18, smg: 0.25, ar: 0.3, shotgun: 0.3, dmr: 0.3, sniper: 0.4 };

// The hip, against the aim: the error from the hip is this much wider and is spread evenly over its
// circle (an aimed one gathers at the centre); bloom and pace widen it this much more.
const WP_HIP_WIDEN = 1.15;
const WP_HIP_BLOOM = 0.25;
const WP_HIP_MOVE = 0.5;

const WP_SIGHTS_OPEN = ['sight_reflex', 'sight_holo', 'sight_arch', 'sight_circle', 'sight_alien', 'sight_tube'];
const WP_SIGHTS_ALL = WP_SIGHTS_OPEN.concat(['sight_prism', 'sight_scope']);
const WP_GRIPS = ['grip_vertical', 'grip_stubby', 'grip_angled', 'grip_bipod'];
const WP_MUZZLES = ['muzzle_suppressor_rifle', 'muzzle_brake', 'muzzle_hider'];
const WP_PRIMARY_FITS = WP_SIGHTS_ALL.concat(WP_GRIPS, WP_MUZZLES, ['laser_rifle', 'magazine_extended', 'magazine_fast', 'magazine_drum']);
const WP_M4_FITS = WP_PRIMARY_FITS.concat(['stock_light', 'stock_heavy']);
const WP_LONG_FITS = WP_SIGHTS_ALL.concat(WP_GRIPS, WP_MUZZLES, ['laser_rifle', 'magazine_extended', 'magazine_fast']);
const WP_PISTOL_FITS = ['muzzle_suppressor', 'muzzle_compensator', 'optic_minidot', 'magazine_pistol', 'magazine_fast_pistol', 'laser_module'];

// The bare records in the source's own units (range cm, mobility cm/s, firerate s per shot);
// type: 0 single, 1 automatic, 2 burst, 4 automatic shotgun. fits: what it takes, when not every
// primary part.
const WP_SOURCE = [
  { id: 'tsr9', name: 'TSR-9', kind: 'Submachine gun', model: 'tsr9', snd: 'smg', slot: 0, cost: 2, type: 1,
    damage: 12, pen: 50, firerate: 0.068, range: 8000, clip: 25, pellets: 1, maxAmmo: 200,
    kickV: 0.88, kickH: 0.95, recoil: 1.35, recoilCool: 1.25, spread: 62, hipMult: 1.9, spreadDeg: 90, hipSpread: 1.35, adsSpread: 0,
    adsSpeed: 1.75, reloadSpeed: 1.15, mobility: 450, aimMob: 0.5, parts: ['sight_reflex'] },
  { id: 'tsr9_shotgun', name: 'TSR-9 Breacher', kind: 'Automatic shotgun', model: 'tsr9', snd: 'shotgun', slot: 0, cost: 4, type: 4,
    damage: 6, pen: 50, firerate: 0.24, range: 2500, clip: 15, pellets: 10, maxAmmo: 100,
    kickV: 2, kickH: 1.6, recoil: 1, recoilCool: 1.15, spread: 75, hipMult: 1.25, spreadDeg: 360, hipSpread: 2, adsSpread: 1.25,
    adsSpeed: 1.75, reloadSpeed: 1.0, mobility: 450, aimMob: 0.5, parts: [],
    fits: WP_SIGHTS_OPEN.concat(['laser_rifle']) },
  { id: 'm4a1', name: 'M4A1', kind: 'Assault rifle', model: 'm4a1', snd: 'ar', slot: 0, cost: 5, type: 1,
    damage: 15, pen: 50, firerate: 0.076, range: 10000, clip: 30, pellets: 1, maxAmmo: 400,
    kickV: 0.9, kickH: 0.46, recoil: 1.65, recoilCool: 1.12, spread: 100, hipMult: 2, spreadDeg: 45, hipSpread: 1.25, adsSpread: 0,
    adsSpeed: 1.0, reloadSpeed: 1.0, mobility: 400, aimMob: 0.5, parts: ['sight_holo', 'grip_vertical'], fits: WP_M4_FITS },
  null, // m4a1_burst occupied this room number.
  { id: 'm4a1_dmr', name: 'M4A1 Marksman', kind: 'Marksman rifle', model: 'm4a1', snd: 'dmr', slot: 0, cost: 6, type: 0,
    damage: 45, pen: 200, firerate: 0.275, range: 11500, clip: 15, pellets: 1, maxAmmo: 400,
    kickV: 0.36, kickH: 0.21, recoil: 1, recoilCool: 1, spread: 95, hipMult: 2.8, spreadDeg: 45, hipSpread: 1.8, adsSpread: 0,
    adsSpeed: 0.92, reloadSpeed: 1.0, mobility: 385, aimMob: 0.5, parts: ['sight_holo'], fits: WP_M4_FITS },
  { id: 'tsr9_long', name: 'TSR-9 Longshot', kind: 'Sniper rifle', model: 'tsr9', snd: 'sniper', slot: 0, cost: 8, type: 0,
    damage: 100, pen: 1000, firerate: 1.0, range: 15000, clip: 5, pellets: 1, maxAmmo: 200,
    kickV: 5, kickH: 3.8, recoil: 4, recoilCool: 0.75, spread: 135, hipMult: 3.6, spreadDeg: 90, hipSpread: 3, adsSpread: 0,
    adsSpeed: 0.8, reloadSpeed: 0.75, mobility: 365, aimMob: 0.5, parts: ['sight_reflex'], fits: WP_LONG_FITS },
  { id: 'falcon', name: 'Falcon', kind: 'Pistol', model: 'falcon', snd: 'pistol', pitch: 1.06, slot: 1, cost: 0, type: 0,
    damage: 30, pen: 100, firerate: 0.15, range: 10000, clip: 10, pellets: 1, maxAmmo: 100,
    kickV: 4, kickH: 3.5, recoil: 2.6, recoilCool: 1.25, spread: 100, hipMult: 2.4, spreadDeg: 90, hipSpread: 1.6, adsSpread: 0,
    adsSpeed: 1.4, reloadSpeed: 1.0, mobility: 450, aimMob: 0.5, parts: [],
    fits: WP_PISTOL_FITS },
  null, // falcon_auto occupied this room number.
  // ours: a heavy .45 (seven rounds that hit hard and climb), a .357 revolver (six, slow, the hardest
  // hitting handgun, reloaded with a speedloader) and a compact personal defence weapon
  { id: 'warden', name: 'Warden .45', kind: 'Heavy pistol', model: 'warden', snd: 'pistol', pitch: 0.94, slot: 1, cost: 2, type: 0,
    damage: 36, pen: 120, firerate: 0.22, range: 10000, clip: 7, pellets: 1, maxAmmo: 100,
    kickV: 7, kickH: 4.4, recoil: 4.2, recoilCool: 1.05, spread: 110, hipMult: 2.6, spreadDeg: 90, hipSpread: 1.85, adsSpread: 0,
    adsSpeed: 1.1, reloadSpeed: 1.0, mobility: 450, aimMob: 0.5, parts: [], raise: 0.2,
    fits: WP_PISTOL_FITS },
  { id: 'mastiff', name: 'Mastiff .357', kind: 'Revolver', model: 'mastiff', snd: 'pistol', pitch: 0.84, slot: 1, cost: 3, type: 0,
    damage: 55, pen: 250, firerate: 0.45, range: 10000, clip: 6, pellets: 1, maxAmmo: 60,
    kickV: 9, kickH: 4.5, recoil: 6, recoilCool: 0.95, spread: 92, hipMult: 3, spreadDeg: 90, hipSpread: 2.2, adsSpread: 0,
    adsSpeed: 0.9, reloadSpeed: 1.0, mobility: 440, aimMob: 0.5, parts: [], raise: 0.2,
    fits: ['muzzle_compensator', 'optic_minidot', 'laser_module'] },
  { id: 'kestrel', name: 'Kestrel PDW', kind: 'Personal defence weapon', model: 'kestrel', snd: 'smg', pitch: 1.08, slot: 1, cost: 4, type: 1,
    damage: 9, pen: 60, firerate: 0.062, range: 8000, clip: 30, pellets: 1, maxAmmo: 300,
    kickV: 1.1, kickH: 1.25, recoil: 1.45, recoilCool: 1.15, spread: 92, hipMult: 2.4, spreadDeg: 90, hipSpread: 1.5, adsSpread: 0,
    adsSpeed: 1.5, reloadSpeed: 1.0, mobility: 450, aimMob: 0.55, parts: [],
    fits: WP_PISTOL_FITS },
  { id: 'shade', name: 'Shade S4', kind: 'Suppressed carbine', model: 'kestrel', snd: 'ar', pitch: 1.08, slot: 0, cost: 4, type: 1,
    damage: 17, pen: 35, firerate: 0.11, range: 7500, clip: 18, pellets: 1, maxAmmo: 300,
    kickV: 0.7, kickH: 0.33, recoil: 1.15, recoilCool: 1.35, spread: 75, hipMult: 2, spreadDeg: 65, hipSpread: 1.5, adsSpread: 0,
    adsSpeed: 1.5, reloadSpeed: 1.1, mobility: 435, aimMob: 0.5, raise: 0.21, parts: ['sight_reflex'],
    suppressed: true, noise: 12, fits: WP_SIGHTS_OPEN.concat(['laser_rifle', 'magazine_extended', 'magazine_fast']) },
  { id: 'rook', name: 'Rook 60', kind: 'Light machine gun', model: 'm4a1', snd: 'lmg', pitch: 0.86, slot: 0, cost: 7, type: 1,
    damage: 18, pen: 145, firerate: 0.105, range: 11000, clip: 60, pellets: 1, maxAmmo: 420,
    kickV: 1.22, kickH: 0.7, recoil: 1.65, recoilCool: 0.95, spread: 120, hipMult: 2.7, spreadDeg: 50, hipSpread: 2, adsSpread: 0,
    adsSpeed: 0.72, reloadSpeed: 0.48, mobility: 345, aimMob: 0.5, raise: 0.42, parts: ['sight_holo'],
    noise: 65, fits: WP_SIGHTS_ALL.concat(['grip_vertical', 'grip_stubby', 'grip_angled', 'muzzle_brake', 'muzzle_hider', 'laser_rifle']) },
];

function wp_make(r) {
  const anim = WP_RELOAD_ANIM[r.model];
  const burst = r.type === 2 ? 3 : 1;
  const burstPause = r.type === 2 ? 0.3 : 0;
  return {
    id: r.id, name: r.name, kind: r.kind, model: r.model, snd: r.snd, slot: r.slot, cost: r.cost,
    mode: r.type === 0 ? 'single' : r.type === 2 ? 'burst' : 'auto',
    shot: r.firerate, burst, burstPause,
    cycle: burst > 1 ? ((burst - 1) * r.firerate + burstPause) / burst : r.firerate,
    dmg: r.damage, pen: r.pen, pellets: r.pellets,
    mag: r.clip, reserve: Math.max(r.maxAmmo, 300),
    reloadSpeed: r.reloadSpeed, reload: anim[0] * WP_RELOAD_PACE / r.reloadSpeed, reloadAt: anim[1] * WP_RELOAD_PACE / r.reloadSpeed,
    raise: r.raise || WP_RAISE[r.snd] || 0.3,
    range: r.range / 100, falloff: WP_FALLOFF[r.id] || WP_FALLOFF[r.model],
    spread: r.spread / r.range, hipMult: r.hipMult, aimMult: 1, spreadDeg: r.spreadDeg, hipSpread: r.hipSpread, adsSpread: r.adsSpread,
    recoil: r.recoil, recoilCool: r.recoilCool * 5,
    kickV: r.kickV, kickH: r.kickH, kick: WP_KICK[r.id] || WP_KICK[r.model],
    ads: r.adsSpeed, mob: r.mobility / 100, aimMob: r.aimMob,
    noise: r.noise || 50, pitch: r.pitch || 1, suppressed: !!r.suppressed,
    parts: r.parts,
    fits: r.fits || (r.slot === 0 ? WP_PRIMARY_FITS : []),
  };
}

// Room numbers are permanent. A late shot from an old room still shows the correct gun family.
export const WP_WIRE = WP_SOURCE.map((r) => r && wp_make(r));
export const WP_LIST = WP_WIRE.filter(Boolean);
WP_WIRE[3] = WP_WIRE[2];
WP_WIRE[7] = WP_WIRE[6];

export function wp_replacement(id) {
  return id === 'm4a1_burst' ? 'm4a1' : id === 'falcon_auto' ? 'falcon' : id;
}

// Factors multiply the record: recoil, kick (both kick rates), spread, ads, mob, reload (the reload
// speed: under 1 is slower), mag, noise, range, aim (the aimed error), hip (the error from the hip).
// slot: the weapon slot a part fits; bit: its bit in the loadout's bits of that slot (a primary's
// sight is a field of its own).
export const WP_PARTS = [
  { id: 'sight_reflex', name: 'Reflex sight', place: 'sight', slot: 0, cost: 1 },
  { id: 'sight_holo', name: 'Holographic sight', place: 'sight', slot: 0, cost: 1 },
  { id: 'sight_arch', name: 'Arch reflex sight', place: 'sight', slot: 0, cost: 1 },
  { id: 'sight_circle', name: 'Circle reflex sight', place: 'sight', slot: 0, cost: 1 },
  { id: 'sight_alien', name: 'Alien sight', place: 'sight', slot: 0, cost: 2 },
  { id: 'sight_tube', name: 'Tube red dot', place: 'sight', slot: 0, cost: 1, aim: 0.94, ads: 0.98 },
  // the two that magnify: steadier at range, slower to bring up (how much they magnify is the page's: guns.js GUN_SIGHTS)
  { id: 'sight_prism', name: 'Prism sight 3x', place: 'sight', slot: 0, cost: 2, aim: 0.82, ads: 0.9 },
  { id: 'sight_scope', name: 'Scope 6x', place: 'sight', slot: 0, cost: 3, aim: 0.68, ads: 0.8, mob: 0.98 },
  { id: 'grip_vertical', name: 'Vertical foregrip', place: 'foregrip', slot: 0, bit: WP_GRIP, cost: 1, recoil: 0.82, kick: 0.8, spread: 0.92, ads: 0.96 },
  { id: 'magazine_extended', name: 'Extended magazine', place: 'magazine', slot: 0, bit: WP_MAG_EXT, cost: 2, mag: 1.6, reload: 0.85, ads: 0.95, mob: 0.98 },
  { id: 'grip_stubby', name: 'Stubby foregrip', place: 'foregrip', slot: 0, bit: 4, cost: 1, recoil: 0.9, kick: 0.88, spread: 0.96 },
  { id: 'grip_angled', name: 'Angled foregrip', place: 'foregrip', slot: 0, bit: 8, cost: 1, kick: 0.93, ads: 1.12 },
  { id: 'grip_bipod', name: 'Bipod', place: 'foregrip', slot: 0, bit: 16, cost: 2, recoil: 0.7, kick: 0.62, spread: 0.9, ads: 0.86, mob: 0.95 },
  { id: 'muzzle_suppressor_rifle', name: 'Rifle suppressor', place: 'muzzle', slot: 0, bit: 32, cost: 2, noise: 0.35, range: 0.85, recoil: 0.9, kick: 0.92, ads: 0.93 },
  { id: 'muzzle_brake', name: 'Muzzle brake', place: 'muzzle', slot: 0, bit: 64, cost: 1, kick: 0.74, recoil: 0.9, noise: 1.15, ads: 0.97 },
  { id: 'muzzle_hider', name: 'Flash hider', place: 'muzzle', slot: 0, bit: 128, cost: 1, spread: 0.86, kick: 0.94 },
  { id: 'laser_rifle', name: 'Aiming laser', place: 'rail', slot: 0, bit: 256, cost: 1, hip: 0.72 },
  { id: 'magazine_fast', name: 'Quick-pull magazine', place: 'magazine', slot: 0, bit: 512, cost: 1, reload: 1.3 },
  { id: 'magazine_drum', name: 'Drum magazine', place: 'magazine', slot: 0, bit: 1024, cost: 3, mag: 2.4, reload: 0.68, ads: 0.86, mob: 0.94 },
  { id: 'stock_light', name: 'Skeleton stock', place: 'stock', slot: 0, bit: 2048, cost: 1, ads: 1.16, mob: 1.03, kick: 1.12 },
  { id: 'stock_heavy', name: 'Precision stock', place: 'stock', slot: 0, bit: 4096, cost: 2, kick: 0.8, recoil: 0.85, ads: 0.9, mob: 0.98 },
  // a secondary's: quiet and no flash, less kick, but the round falls off sooner and the sights are slower
  { id: 'muzzle_suppressor', name: 'Suppressor', place: 'muzzle', slot: 1, bit: 1, cost: 2, noise: 0.35, range: 0.8, recoil: 0.88, kick: 0.9, ads: 0.94 },
  // vents the gas up: far less climb, a little louder
  { id: 'muzzle_compensator', name: 'Compensator', place: 'muzzle', slot: 1, bit: 2, cost: 1, kick: 0.7, recoil: 0.9, noise: 1.15, ads: 0.98 },
  // a dot on the slide: a tighter aimed group
  { id: 'optic_minidot', name: 'Mini red-dot', place: 'optic', slot: 1, bit: 4, cost: 1, aim: 0.7, ads: 0.97 },
  { id: 'magazine_pistol', name: 'Extended magazine', place: 'magazine', slot: 1, bit: 8, cost: 1, mag: 1.5, reload: 0.88, ads: 0.97 },
  // a beam on the dust cover: a tighter group from the hip
  { id: 'laser_module', name: 'Laser module', place: 'rail', slot: 1, bit: 16, cost: 1, hip: 0.72 },
  { id: 'magazine_fast_pistol', name: 'Quick-pull magazine', place: 'magazine', slot: 1, bit: 32, cost: 1, reload: 1.3 },
];

// The places parts go, in the order the gunsmith lists them.
const WP_PLACES = [['sight', 'Sight'], ['optic', 'Optic'], ['muzzle', 'Muzzle'], ['foregrip', 'Foregrip'], ['rail', 'Laser'], ['magazine', 'Magazine'], ['stock', 'Stock']];

// M4A1 with the holographic sight and the foregrip, the Falcon bare, light plates: 10 of 14 points.
export const WP_DEFAULT_LOADOUT = ['m4a1', 'falcon', 'sight_holo', 1, 1, 0];

// What a bot carries, by its place in its team (the same on both sides): one role per position.
// No plates: a bot has the original's 100 points of health
// and nothing over them.
export const WP_BOT_LOADOUTS = [
  ['tsr9', 'falcon', 'sight_reflex', 0, 0, 0],
  ['m4a1', 'warden', 'sight_holo', 0, 1, 0],
  ['shade', 'falcon', 'sight_reflex', 0, 0, 1],
  ['tsr9_shotgun', 'mastiff', '', 0, 0, 0],
  ['rook', 'kestrel', 'sight_holo', 0, 0, 0],
  ['m4a1_dmr', 'falcon', 'sight_holo', 0, 0, 0],
];

const wp_memo = {};

export function wp_index(id) {
  if (typeof id !== 'string') return -1;
  for (let i = 0; i < WP_WIRE.length; i++) if (WP_WIRE[i].id === id) return i;
  return -1;
}

export function wp_get(id) {
  const i = wp_index(id);
  return i < 0 ? null : WP_WIRE[i];
}

export function wp_part(id) {
  if (typeof id !== 'string') return null;
  for (let i = 0; i < WP_PARTS.length; i++) if (WP_PARTS[i].id === id) return WP_PARTS[i];
  return null;
}

function wp_sightOf(id) {
  const p = wp_part(id);
  return p && p.place === 'sight' && p.slot === 0 ? p : null;
}

// Only the bits of parts the weapon takes, one part per place (the lower bit wins).
function wp_fitBits(w, bits) {
  let out = 0;
  let places = '';
  for (let i = 0; i < WP_PARTS.length; i++) {
    const p = WP_PARTS[i];
    if (!p.bit || p.slot !== w.slot || !(bits & p.bit) || w.fits.indexOf(p.id) < 0) continue;
    if (places.indexOf('|' + p.place + '|') >= 0) continue;
    places += '|' + p.place + '|';
    out |= p.bit;
  }
  return out;
}

// The bits of a list of part ids, for a slot.
function wp_bitsOf(list, slot) {
  let bits = 0;
  for (let i = 0; i < list.length; i++) {
    const p = wp_part(list[i]);
    if (p && p.bit && p.slot === slot) bits |= p.bit;
  }
  return bits;
}

// What a clean loadout costs (an unknown field counts as nothing).
export function wp_cost(lo) {
  if (!Array.isArray(lo)) return 0;
  const a = wp_get(lo[0]);
  const b = wp_get(lo[1]);
  const s = wp_sightOf(lo[2]);
  const bits = lo[4] | 0;
  const sbits = lo[5] | 0;
  const arm = WP_ARMOUR[lo[3]];
  let c = (a ? a.cost : 0) + (b ? b.cost : 0) + (s ? s.cost : 0) + (arm ? arm.cost : 0);
  for (let i = 0; i < WP_PARTS.length; i++) {
    const p = WP_PARTS[i];
    if (p.bit && ((p.slot === 0 ? bits : sbits) & p.bit)) c += p.cost;
  }
  return c;
}

// A wished loadout made real: unknown ids give way to the defaults, parts a weapon does not take come
// off, and what the supply points do not buy is taken off, the dearest extras first (the secondary's
// parts, the primary's, its foregrip last, the sight, plates, the secondary, and at last the primary itself).
export function wp_validLoadout(lo, supply) {
  const src = Array.isArray(lo) ? lo : WP_DEFAULT_LOADOUT;
  let a = wp_get(wp_replacement(src[0]));
  if (!a || a.slot !== 0) a = wp_get(WP_DEFAULT_LOADOUT[0]);
  let b = wp_get(wp_replacement(src[1]));
  if (!b || b.slot !== 1) b = wp_get(WP_DEFAULT_LOADOUT[1]);
  const sight = wp_sightOf(src[2]);
  let arm = src[3] === 0 || src[3] === 1 || src[3] === 2 ? src[3] : WP_DEFAULT_LOADOUT[3];
  // Without the fifth field a weapon keeps the foregrip it is issued with.
  let bits = wp_fitBits(a, Number.isFinite(src[4]) ? (src[4] & WP_BITS[0]) : (a.parts.indexOf('grip_vertical') >= 0 ? WP_GRIP : 0));
  const sbits = wp_fitBits(b, Number.isFinite(src[5]) ? (src[5] & WP_BITS[1]) : 0);
  const out = [a.id, b.id, sight && a.fits.indexOf(sight.id) >= 0 ? sight.id : '', arm, bits, sbits];
  const cap = Number.isFinite(supply) ? supply : WP_SUPPLY.start;
  for (let i = WP_PARTS.length - 1; i >= 0 && wp_cost(out) > cap; i--) {
    const p = WP_PARTS[i];
    if (p.slot === 1 && (out[5] & p.bit)) out[5] &= ~p.bit;
  }
  for (let i = WP_PARTS.length - 1; i >= 0 && wp_cost(out) > cap; i--) {
    const p = WP_PARTS[i];
    if (p.slot === 0 && p.bit && p.bit !== WP_GRIP && (bits & p.bit)) { bits &= ~p.bit; out[4] = bits; }
  }
  if (wp_cost(out) > cap && (bits & WP_GRIP)) { bits &= ~WP_GRIP; out[4] = bits; }
  if (wp_cost(out) > cap) out[2] = '';
  while (wp_cost(out) > cap && arm > 0) { arm--; out[3] = arm; }
  if (wp_cost(out) > cap) { out[1] = 'falcon'; out[5] = 0; }
  if (wp_cost(out) > cap) out[0] = 'tsr9';
  return out;
}

// ---- the gunsmith ----

export function wp_slotsFor(weaponId) {
  const w = wp_get(weaponId);
  const out = [];
  if (!w) return out;
  for (let i = 0; i < WP_PLACES.length; i++) {
    const parts = [];
    for (let j = 0; j < w.fits.length; j++) {
      const p = wp_part(w.fits[j]);
      if (p && p.place === WP_PLACES[i][0]) parts.push(p.id);
    }
    if (parts.length) out.push({ place: WP_PLACES[i][0], name: WP_PLACES[i][1], parts });
  }
  return out;
}

export function wp_fitted(lo, slot) {
  const c = wp_validLoadout(lo, 1e9);
  const s = slot === 1 ? 1 : 0;
  const out = [];
  if (s === 0 && c[2]) out.push(c[2]);
  const bits = s === 0 ? c[4] : c[5];
  for (let i = 0; i < WP_PARTS.length; i++) {
    const p = WP_PARTS[i];
    if (p.bit && p.slot === s && (bits & p.bit)) out.push(p.id);
  }
  return out;
}

export function wp_withPart(lo, slot, place, partId) {
  const out = wp_validLoadout(lo, 1e9);
  const s = slot === 1 ? 1 : 0;
  const w = wp_get(out[s]);
  const p = partId ? wp_part(partId) : null;
  if (partId && (!p || p.slot !== s || p.place !== place || w.fits.indexOf(p.id) < 0)) return out;
  if (s === 0 && place === 'sight') {
    out[2] = p ? p.id : '';
    return out;
  }
  const k = s === 0 ? 4 : 5;
  for (let i = 0; i < WP_PARTS.length; i++) {
    const q = WP_PARTS[i];
    if (q.bit && q.slot === s && q.place === place) out[k] &= ~q.bit;
  }
  if (p) out[k] |= p.bit;
  return out;
}

export function wp_fromSaved(saved) {
  const src = saved && typeof saved === 'object' ? saved : {};
  const parts = src.parts && typeof src.parts === 'object' ? src.parts : {};
  const pl = typeof src.primary === 'string' && Array.isArray(parts[src.primary]) ? parts[src.primary] : null;
  const sl = typeof src.secondary === 'string' && Array.isArray(parts[src.secondary]) ? parts[src.secondary] : null;
  return wp_validLoadout([src.primary, src.secondary, typeof src.sight === 'string' ? src.sight : '', src.armour,
    pl ? wp_bitsOf(pl, 0) : undefined, sl ? wp_bitsOf(sl, 1) : 0], 1e9);
}

export function wp_toSaved(lo, parts) {
  const c = wp_validLoadout(lo, 1e9);
  const out = {};
  if (parts && typeof parts === 'object') for (const k in parts) if (Array.isArray(parts[k])) out[k] = parts[k].slice();
  out[c[0]] = wp_fitted(c, 0).filter((id) => id !== c[2]);
  out[c[1]] = wp_fitted(c, 1);
  return { primary: c[0], secondary: c[1], sight: c[2], armour: c[3], parts: out };
}

// ---- stats ----

function wp_buildStats(lo, slot) {
  const clean = wp_validLoadout(lo, 1e9);
  const s = slot === 1 ? 1 : 0;
  const base = wp_get(clean[s]);
  const st = {};
  for (const k in base) st[k] = base[k];
  st.wi = wp_index(base.id);
  st.sight = '';
  st.grip = false;
  st.magExt = false;
  st.laser = false;
  st.hider = false;
  st.optic = '';
  const fit = [];
  if (s === 0) {
    const sight = wp_sightOf(clean[2]);
    if (sight) {
      fit.push(sight);
      st.sight = sight.id;
    }
  }
  const bits = s === 0 ? clean[4] : clean[5];
  for (let i = 0; i < WP_PARTS.length; i++) {
    const p = WP_PARTS[i];
    if (p.bit && p.slot === s && (bits & p.bit)) fit.push(p);
  }
  let reloadSpeed = base.reloadSpeed;
  const ids = [];
  for (let i = 0; i < fit.length; i++) {
    const p = fit[i];
    ids.push(p.id);
    if (p.id === 'grip_vertical') st.grip = true;
    else if (p.id === 'magazine_extended') st.magExt = true;
    else if (p.id === 'muzzle_suppressor' || p.id === 'muzzle_suppressor_rifle') st.suppressed = true;
    else if (p.id === 'muzzle_hider') st.hider = true;
    else if (p.place === 'rail') st.laser = true;
    else if (p.place === 'optic') st.optic = p.id;
    if (p.recoil) st.recoil *= p.recoil;
    if (p.kick) { st.kickV *= p.kick; st.kickH *= p.kick; }
    if (p.spread) st.spread *= p.spread;
    if (p.ads) st.ads *= p.ads;
    if (p.mob) st.mob *= p.mob;
    if (p.reload) reloadSpeed *= p.reload;
    if (p.mag) st.mag = Math.max(Math.round(st.mag * p.mag), 1);
    if (p.noise) st.noise *= p.noise;
    if (p.range) st.range *= p.range;
    if (p.aim) st.aimMult *= p.aim;
    if (p.hip) st.hipMult *= p.hip;
  }
  st.parts = ids;
  st.reloadSpeed = reloadSpeed;
  st.reload = base.reload * base.reloadSpeed / reloadSpeed;
  st.reloadAt = base.reloadAt * base.reloadSpeed / reloadSpeed;
  st.shotMs = st.shot * 1000;
  st.cycleMs = st.cycle * 1000;
  // What a shooter may save up: a fast weapon three rounds, a slow one a round and the jitter of a
  // connection (150 ms), a burst weapon its whole burst and that jitter.
  st.bucket = st.burst > 1 ? st.cycleMs * st.burst + 150 : Math.min(3 * st.cycleMs, st.cycleMs + 150);
  st.scale = st.mob / SPEED_REF * WP_ARMOUR[clean[3]].pace;
  return st;
}

export function wp_stats(lo, slot) {
  const s = slot === 1 ? 1 : 0;
  const key = Array.isArray(lo) ? lo[0] + '|' + lo[1] + '|' + lo[2] + '|' + lo[3] + '|' + lo[4] + '|' + lo[5] + '|' + s : '|' + s;
  let st = wp_memo[key];
  if (!st) {
    st = wp_buildStats(lo, s);
    // Only clean loadouts are kept: anything can come in as a key otherwise.
    if (key.length < 96 && Array.isArray(lo) && wp_get(lo[0]) && wp_get(lo[1])) wp_memo[key] = st;
  }
  return st;
}

export function wp_falloff(st, dist) {
  const f = st.falloff;
  const x = dist / st.range;
  if (!(x > f[0][0])) return f[0][1];
  for (let i = 1; i < f.length; i++) {
    if (x <= f[i][0]) {
      const a = f[i - 1];
      const b = f[i];
      return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    }
  }
  return f[f.length - 1][1];
}

// Health points (of 100) one hit takes before armour, at the room's usual health: Damage x F x F on the first
// thing hit (the original applies the falloff twice), nothing past the range. zone: 0 head (x3), 1 body, 2 limb.
export function wp_damage(st, zone, dist) {
  if (!(dist <= st.range)) return 0;
  const f = wp_falloff(st, dist);
  // A head hit still bypasses plates. A shell needs a centred group for a one-shot kill.
  const m = zone === 0 && st.pellets > 1 ? 1.25 : WP_ZONE_MULT[zone];
  return st.dmg * f * f * WP_HEALTH_PER_DAMAGE * (m === undefined ? 1 : m);
}

// The spread multiplier of section 7.2. bloom: what firing has added (plus st.recoil per round,
// at most 50, see wp_bloomStep); ads 0..1; crouch 0..1; speed in m/s (all three axes). From the hip
// the bloom and the pace count for more than aimed.
export function wp_spreadMult(st, bloom, ads, crouch, speed) {
  const hip = 1 - ads;
  const m = bloom * (1 + WP_HIP_BLOOM * hip) - 0.225 * crouch + speed / 5 * (1 + WP_HIP_MOVE * hip)
    + st.hipSpread + (st.adsSpread - st.hipSpread) * ads;
  return m > 0 ? m : 0;
}

// One trace's error (the reconstruction of the kit's "Spread Math"): r1, r2, r3 are random numbers
// in [0, 1). From the hip the error falls anywhere round the aim, as likely at the rim of its circle
// as near the middle; aiming, it falls in a fan of spreadDeg round "up", mostly near the middle.
// out[0] is to the right and out[1] up, as tangents: add them to the aim direction's right and up
// vectors and normalize.
export function wp_spreadOffset(st, mult, ads, r1, r2, r3, out) {
  const rollAim = (r1 * 2 - 1) * st.spreadDeg * 0.5;
  const rollHip = (r2 * 2 - 1) * 180;
  const roll = (rollHip + (rollAim - rollHip) * ads) * Math.PI / 180;
  const r = r3 + (Math.sqrt(r3) - r3) * (1 - ads);
  const hip = st.hipMult * WP_HIP_WIDEN;
  const size = r * st.spread * mult * (hip + (st.aimMult - hip) * ads);
  out[0] = Math.sin(roll) * size;
  out[1] = Math.cos(roll) * size;
  return out;
}

export function wp_bloomStep(st, bloom, dt) {
  const k = dt * st.recoilCool;
  return k >= 1 ? 0 : bloom - bloom * k;
}

// The sideways pull of the kick pattern, smooth through its points; it holds its end values.
export function wp_kickAt(st, x) {
  const k = st.kick;
  if (!(x > k[0][0])) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (x <= k[i][0]) {
      const a = k[i - 1];
      const b = k[i];
      const t = (x - a[0]) / (b[0] - a[0]);
      return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t);
    }
  }
  return k[k.length - 1][1];
}
