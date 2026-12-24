// main.js: boot, the game's states and the frame loop. Every other module is handed what it needs from here
// and none of them knows the others.
//
// States: 'boot' -> 'title' -> 'main' (the menus over a live camera feed of a bot match) -> 'deploy' (the
// surveillance cameras with the loadout) -> 'drop' (3 s from above into the body) -> 'play' -> 'dead' (the
// fall and the lost feed) -> 'deploy' ...; 'lobby' (a room waiting for its people); 'roundend' (the board
// between two rounds); and 'pause', which is not a state of its own: the state it covers stays what it was.
//
// A session is one channel (a LocalRoom or a mindblown room) with its client, its soldiers and what the
// person did in it. The feed behind the main menu is a session too: a LocalRoom whose seat never deploys.
// The stage is the map as drawn (definition, collision world, built scene, cameras); it follows the map the
// session's VIEW names, and is kept from one session to the next while the map stays the same.
//
// One frame, in order: input, menus, the room and the client, the state's own work (the body, the weapons,
// the camera), the other soldiers, the first-person layer, effects, sound, name tags, the display, the
// picture. Nothing is allocated in it.
//
// Debug switches (docs/ARCHITECTURE.md 6): ?autoplay=1 ?map= ?bots= ?skill= ?seed= ?tier= ?look=plain
// ?cam=<n> ?hud=0 ?lag= ?loss= ?strict=1 ?stats=1 ?stand=1 (with autoplay: the bots stand where they start and
// do not fight: target practice for scripted pictures), and window.__game for scripted tests.

import { THREE } from './three.js';
import { MB } from './game/mb.js';
import { createPlatform } from './game/platform.js';
import { registerPlatformScreens } from './game/screens_mb.js';
import { createRanked } from './game/ranked.js';
import { createRankedScreens } from './game/screens_ranked.js';
import { createBoard } from './game/hud.js';
import { createSettings, settingSpec } from './game/settings.js';
import { createInput, bindLabel } from './game/input.js';
import { createBombMode } from './game/bombmode.js';
import { createMinimap } from './game/minimap.js';
import { bm_sites } from './sim/bomb.js';
import { createAudio, MUSIC_PLAY } from './game/audio.js';
import { createVoices } from './game/voice.js';
import { createMenu } from './game/menu.js';
import { createMenuScene } from './game/menuscene.js';
import { createWeaponArt } from './game/weaponart.js';
import { createKillFeedback } from './game/kills.js';
import { createHud } from './game/hud.js';
import { createBodycam } from './game/bodycam.js';
import { createPlayer } from './game/player.js';
import { createCctv } from './game/cctv.js';
import { createSpectate } from './game/spectate.js';
import { createFx } from './game/fx.js';
import { createWeapons, SURF_IMPACT, SURF_STEP } from './game/weaponsys.js';
import { createLocalRoom } from './net/localroom.js';
import { createOnline, refusalText } from './net/online.js';
import { createSquad } from './net/squad.js';
import { createSquadUi } from './game/squadui.js';
import { parsePool } from '../world.js';
import { createClient } from './net/client.js';
import { createEngine, TIERS } from './engine/renderer.js';
import { HANDHELD, PHONE } from './engine/device.js';
import { createTextureLib } from './engine/textures.js';
import { createMaterialLib } from './engine/materials.js';
import * as G from './engine/geo.js';
import { buildMap } from './world/mapbuild.js';
import { createSoldier, rayCorpses, woundCorpse, clearCorpses, setCorpseHook, loadSoldierModels, setSoldierEye, setSoldierDetail } from './actors/soldier.js';
import { createOutro } from './game/outro.js';
import { createArmoury } from './game/armoury.js';
import { createShop } from './game/shop.js';
import { createNews } from './game/news.js';
import { loadGunModels } from './actors/guns.js';
import { SKINS } from './actors/skins.js';
import { createFlashlights } from './actors/flashlights.js';
import { createViewModel } from './actors/viewmodel.js';
import * as rules from './sim/rules_entry.js';
import { MAPS, MAP_ORDER } from './sim/maps/index.js';
import { getWorld, rayWorld, losClear, groundY, bodyFits, RAY_BULLET, RAY_ANY } from './sim/world.js';
import { WP_LIST, WP_WIRE, WP_PARTS, WP_ARMOUR, WP_SUPPLY, wp_fromSaved, wp_stats } from './sim/weapons.js';
import { EYE_H, BODY_H, BODY_H_CROUCH, SURF_METAL } from './sim/const.js';
import { MT_OVER_MS } from './sim/match.js';

// ---- numbers ----------------------------------------------------------------------------------------------------
const DEAD_SECONDS = 3.2;          // the lens rides the falling body's head, then the cameras (deploy spec 14)
const HIDE_OWN_AT = 2.6;           // s into the drop: the camera is about to enter the body
const TAG_RANGE = 120;             // m: team-mates further away carry no name (match spec 9)
const TAG_LIFT = 0.23;             // m over the middle of the head: the top of the original's box
const ENEMY_TAGS = false;          // match spec 9: "Enemies are never marked."
const ENEMY_TAG_CENTRE = 0.06;     // when they are: only this near the middle of the picture, in sight
const STEP_HEAR = 32;              // m: other people's steps further away are not played
const WHIZ_NEAR = 1.6;             // m: a bullet passing this close is heard passing
const FEED_TEAM = { yard: 4, duel: 2 };
const MAP_TEXT = {
  yard: ['The original yard: stacked containers, long lanes, ten wall cameras.', '4v4'],
  duel: ['The first yard: walls two containers high, a low sun, street lamps.', '4v4'],
  terminal: ['A container terminal at night. Three lanes, sodium floodlights, roofs to fight from.', '4v4'],
  warehouse: ['Inside a warehouse at night. Racking aisles, a mezzanine at each end.', '4v4'],
  qanat: ['An old desert town at noon. A dye yard, a kiln hall and a caravanserai between them.', '5v5'],
};
// What every map and every actor needs made before the first picture. A map adds its own surfaces; a
// texture nobody asks for is never made (the whole library is hundreds of MB at the top tier).
const BASE_TEXTURES = [
  'noise_blue', 'noise_macro', 'detail_grit', 'detail_metal', 'detail_weave', 'detail_fiber',
  'corrugated', 'metal_painted', 'metal_bare', 'metal_rust', 'wood', 'rubber', 'plastic', 'glass', 'fabric',
  'plaster', 'concrete', 'dirt', 'decal_number', 'camo_a', 'camo_b',
  'fx_muzzle', 'fx_smoke', 'fx_dust', 'fx_spark', 'fx_glow', 'fx_tracer', 'hole_metal', 'hole_concrete', 'hole_wood',
];
// The picture. With the post chain's own values the yard came out milky: full exposure compensation and
// strong local exposure lift every shadow to the level of the sunlit ground, and the haze (which knows nothing
// of shadow) lies over all of it. The body camera gets less haze, an exposure that follows only part of the
// way (a container's inside stays dark against its bright mouth), less flattening of highlights and shadows,
// and more contrast. The other looks name the chain's own values, so a change of look takes them back.
const PICTURE = {
  bodycam: { fog: 0.35, contrast: 1.12, saturation: 1.04, highlightContrast: 0.75, shadowContrast: 1.0, exposureAdapt: 0.65, localExposure: 0.8 },
  cctv: { fog: 0.35, highlightContrast: 0.5, shadowContrast: 0.85, exposureAdapt: 1, localExposure: 1 },
  plain: { fog: 1, highlightContrast: 0.5, shadowContrast: 0.85, exposureAdapt: 1, localExposure: 1 },
};
// The director of the surveillance cameras (deploy spec 5.4, 5.5, 5.7).
const DIR_CHECK = 0.2;
const DIR_CALM = 4.5;              // s on somebody calm before the cameras look for a fight
const DIR_HOLD = 16;               // s a fight holds the shot at most (it ends sooner when the fight does)
const DIR_ELSEWHERE = 1.2;         // s on somebody calm before a fight elsewhere takes the shot
const DIR_DOWN = 1.4;
const DIR_LOST = 0.7;
const DIR_FAR = 65;
const DIR_NEAR = [4.5, 46];
const DIR_BEST = 14;
const DIR_REST = 28;
const DIR_TRIES = 12;
const CHEST = 1.25;                // m over the feet: where a camera looks at somebody

// ---- the address -------------------------------------------------------------------------------------------------
const params = (() => {
  let own = {};
  try { own = Object.fromEntries(new URLSearchParams(location.search)); } catch { /* no address */ }
  const host = MB.arrivalParams();
  return Object.assign({}, host && typeof host === 'object' ? host : {}, own);
})();
const pNum = (key, def) => (params[key] !== undefined && params[key] !== '' && Number.isFinite(Number(params[key])) ? Number(params[key]) : def);
const AUTOPLAY = params.autoplay === '1';
const SHOW_STATS = params.stats === '1';
const HUD_OFF = params.hud === '0';
const LOOK_PLAIN = params.look === 'plain';
const HOLD_CAM = pNum('cam', 0);

const stageEl = document.getElementById('stage');
const canvas = document.getElementById('game');
const hudEl = document.getElementById('hud');
const touchEl = document.getElementById('touch');
const menuEl = document.getElementById('menu');

// ---- shared objects ----------------------------------------------------------------------------------------------
let settings = null;
let tune = {};
let engine = null;
let tex = null;
let mats = null;
let libs = null;
let audio = null;
let voices = null;                 // the soldiers' shouts (voice.js)
let input = null;
let menu = null;
let menuScene = null;               // the menus' lens over the picture (menuscene.js), drawn only while a screen is up
let hud = null;
let killFeedback = null;
let fx = null;
let online = null;
let squad = null;                  // the people this player goes into matches with (net/squad.js), and its bar in the menus
let squadUi = null;
let ranked = null;                 // Ranked and Casual: the profile, the search, the rating (game/ranked.js)
let rankedScreens = null;
let news = null;                   // what is new, once after an update (game/news.js)
let shop = null;                   // the shop's screen and its room (game/shop.js)
let armoury = null;                // coins, what is owned and worn (game/armoury.js)
let gunsBuilt = 0;                 // 1 once the baked guns are there: guns made before are made again
let platform = null;               // the mindblown features around play (platform.js): boards, record, links
let player = null;
let bodycam = null;
let viewmodel = null;
let flashlights = null;
let weapons = null;
let vmTeam = 0;

let state = 'boot';
let paused = false;
let stopped = false;         // the pause holds the room's clock too (only alone against bots, outside Ranked and Casual)
let session = null;
let time = 0;                      // seconds the page has drawn
let frameNo = 0;
let viewW = 1;
let viewH = 1;
let cutNow = true;
let fadeNow = 0;
let hurtNow = 0;
let hurtSide = 0;                  // how much more the edge toward the shooter reddens (settings 'hurtEdges')
let hurtFrom = -1;                 // the slot that hit last (the reddened edge turns with the view toward it)
const hurtDir = [0, 1, 0];         // that edge (x right, y up) and hurtSide, for the lens
let deadT = 0;
let outroLayer = null;             // outro.js: the bars, the result, the best three (DOM)
let busyTold = null;
let envTold = '';
let envBed = false;
let lastScreen = '';
let plateKey = -1;
let plateAt = 0;
let boardOn = false;
let boardAt = 0;
let pendingAt = 0;
let statsEl = null;
let statsAt = 0;

let loadEl = null;
let loadFill = null;
let loadText = null;
let lensScale = 1;
let arrivedByLink = false;
const waiting = {};

const stage = { id: '', want: '', def: null, world: null, map: null, cctv: null, building: false, progress: 0, env: 'yard' };
const pool = [[], []];             // soldiers nobody uses, by team

// The end of a round (the user's sequence, 7 Dec 2026): the last moments slowed for everybody, YOU WON or YOU LOST,
// the round's best three standing in a line on the map with the MVP in the middle, then the vote on the next round
// on the round-end screen. Times are seconds of the page's own clock from the moment the page saw the round end.
const OUTRO_SLOW = 2.6;            // the slowed part (a page in the body only)
const OUTRO_SLOW_END = 3.3;        // slowing on down to nearly still by here
const OUTRO_SCALE = 0.22;          // time runs this fast in the slowed part
const OUTRO_RESULT = [1.2, 5.0];   // the result across the middle
const OUTRO_LINEUP = 5.0;          // the best three from here ...
const OUTRO_VOTE = 12.6;           // ... to here; then the round-end screen with the board and the vote
const outro = {
  on: false, t: 0, slow: false, phase: '', shown: '', lineup: null, temp: [], cam0: new THREE.Vector3(), cam1: new THREE.Vector3(),
  look: new THREE.Vector3(), key: new THREE.Vector3(), voteTold: '',
};
// Blood is whose: each life of each body has a tag (soldier id and its life count); a corpse keeps its life's tag,
// and when the corpse goes (its soldier's sixth death after it) the blood of that life goes with it.
const BLEED_FOR = 6;               // s after a hit a body still bleeds (longer while badly hurt)

// ---- scratch -----------------------------------------------------------------------------------------------------
const v3a = new THREE.Vector3();
const v3b = new THREE.Vector3();
const v3c = new THREE.Vector3();
const v3d = new THREE.Vector3();
const uvA = { x: 0, y: 0 };
const uvB = { x: 0, y: 0 };
const rayHit = { t: 0, nx: 0, ny: 0, nz: 0, i: -1, surf: 0 };
const view = {};
const playerOpts = { frozen: false, aimTime: 0.25, speedScale: 1, canAim: true };
const soldierState = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, speed: 0, moveYaw: 0, crouch: 0, aim: 0, sprint: false, lean: 0, onGround: true, alive: true };
const vmState = {
  aim: 0, moveSpeed: 0, strafe: 0, sprint: 0, crouch: 0, onGround: true, lookDX: 0, lookDY: 0, lean: 0, kick: 0, reloadT: 0,
  time: 0, pitch: 0, velY: 0, stepPhase: 0, leadX: 0, leadY: 0,
};
const frame = { look: 'cctv', time: 0, hurt: 0, flash: 0, fade: 0, cut: false, aim: 0, sprint: 0, scoped: 0, viewmodel: true };
const hudState = {
  hp: 100, armour: 0, clip: 0, reserve: 0, weapon: '', fireMode: '', reloading: false, stance: 'stand', scoreA: 0, scoreB: 0,
  myTeam: 0, msLeft: -1, goal: 0, supply: 0, time: 0, fps: 0, ping: -1, dead: false, respawnMs: 0, ads: false,
};
const deployInfo = {
  supply: WP_SUPPLY.start, respawnMs: 0, canPlay: false, camName: '', camIndex: 0, camCount: 1, map: '', mode: '',
};
const deployPart = {};             // one field at a time for menu.setDeploy
const board = {
  teams: [{ name: 'A', score: 0, rows: [] }, { name: 'B', score: 0, rows: [] }],
  winner: null, nextInMs: 0, map: '', msLeft: -1, mode: 'TEAM DEATHMATCH',
};
const rowPool = [];
for (let i = 0; i < 16; i++) rowPool.push({ rank: 0, name: '', k: 0, d: 0, pts: 0, me: false, bot: true, dead: false });
const tagPool = [];
for (let i = 0; i < 12; i++) tagPool.push({ x: 0, y: 0, name: '', team: 0, dist: 0, hp: 100, mate: true });
const tagList = [];
const feedEntry = { killer: '', victim: '', weapon: '', headshot: false, killerTeam: 0, victimTeam: 0, mine: false };
const listenPos = [0, 0, 0];
const listenFwd = [0, 0, -1];
const listenUp = [0, 1, 0];
const SND = { pos: null, vol: 1, pitch: 1, delay: 0, occ: 0 };          // a sound in the head
const SND_AT = { pos: [0, 0, 0], vol: 1, pitch: 1, delay: 0, occ: 0 };  // a sound at a place
const SHOT_AT = { own: false, pos: [0, 0, 0], dist: 0, occ: 0, vol: 1, pitch: 1, delay: 0 };
const ENV_BED = { bed: true, fade: 1.2 };
const ENV_QUIET = { bed: false, fade: 0.8 };
const PAUSE_DATA = { online: false, kit: null };
const KIT_NEAR = 3;          // m from the spawn point: where the loadout may be changed in a bomb round
const FX_CLASS = { ar: 'rifle', lmg: 'dmr', smg: 'smg', pistol: 'pistol', shotgun: 'shotgun', dmr: 'dmr', sniper: 'sniper' };

const director = {
  subject: -1, cutT: 0, checkT: 0, downFor: 0, lostFor: 0, manual: false, retryT: 0,
  firedAt: new Float64Array(16).fill(-100), lastUsed: new Float64Array(64).fill(-100), score: new Float32Array(16),
  hurtAt: new Float64Array(16).fill(-100), hp: new Float32Array(16).fill(100),
  tried: new Uint8Array(16 * 64), target: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }, told: -2, toldCam: -1,
};
// The cameras go where the fighting is, or is about to be (the user's call, 7 Dec 2026): firing, being hit, a foe in
// plain sight and near. fightOf(i) is that, 0 (calm) to about 10 (a firefight at close range).
const FIGHT_SIGHT = 34;            // m: a foe in plain sight nearer than this is a fight about to happen
function fightOf(i, withSight) {
  const d = director;
  const c = session.client;
  const a = c.actors[i];
  if (!a || !a.alive) return 0;
  const fired = time - d.firedAt[i & 15];
  const hurt = time - d.hurtAt[i & 15];
  let f = (fired < 3 ? 4 * (1 - fired / 3) : 0) + (hurt < 3 ? 3 * (1 - hurt / 3) : 0) + (a.aim ? 1 : 0);
  if (withSight && stage.world) {
    const ffa = isFfa(session);
    let near = 0;
    for (let j = 0; j < c.actors.length && j < 16; j++) {
      const b = c.actors[j];
      if (j === i || !b.alive || b.empty || (!ffa && b.team === a.team)) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist > FIGHT_SIGHT) continue;
      const v = 3 * (1 - dist / FIGHT_SIGHT);
      if (v > near && losClear(stage.world, a.x, a.y + 1.5, a.z, b.x, b.y + 1.5, b.z)) near = v;
    }
    f += near;
  }
  return f;
}

// ---- down until the next round: a teammate, through the map's cameras (the user's call, 12 Dec 2026) --------------
// One mate is always in focus: the camera that sees them best has them, and it changes by itself as they go. Where no
// camera that still works sees them, one flies along behind their shoulder. On "Automatic" it is the mate in the thick of
// it; a mate picked by hand stays picked until they fall.
const camOff = (i) => !!(session && session.client && (session.client.cx & (1 << i)));
let specUi = null;
const WATCH_CHECK = 0.25;          // s between two looks at who and from where
const WATCH_LOST = 0.5;            // s out of a camera's sight before it changes
const WATCH_HOLD = 4.5;            // s a camera has at least before a better one takes over
const WATCH_BETTER = 0.4;          // ... and by how much better (watchCam's score)
const WATCH_CALM = 14;             // s with one calm mate before "Automatic" looks at the next
const spect = {
  on: false, auto: true, slot: -1, shot: '', side: 1, checkT: 0, shotT: 0, slotT: 0, lostT: 0, downT: 0, yaw: 0, pitch: 0, back: 2.4, mates: [],
  target: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, frame: 2.3, narrow: 12 },
};
const watchOn = () => state === 'watch' && spect.slot >= 0;
const isMate = (i) => { const c = session.client; return i >= 0 && i !== c.me && c.actors[i] && !c.actors[i].empty && c.actors[i].team === c.actors[c.me].team; };

function watchMate(i) {
  if (i === spect.slot) return true;
  if (!isMate(i) || !session.client.actors[i].alive) return false;
  spect.slot = i;
  spect.shot = '';
  spect.checkT = spect.slotT = spect.downT = 0;
  play('cam_switch', 0.8);
  return true;
}
function spectPick(kind, i) {
  if (!session || state !== 'watch') return;
  if (kind === 'auto') { spect.auto = true; spect.checkT = 0; spect.slotT = WATCH_CALM; } else if (watchMate(i)) spect.auto = false;
}
// the next (or previous) living teammate
function spectStep(step) {
  const n = session.client.actors.length;
  for (let k = 1; k < n; k++) {
    const i = (((spect.slot < 0 ? 0 : spect.slot) + step * k) % n + n) % n;
    if (isMate(i) && session.client.actors[i].alive) return watchMate(i);
  }
  return false;
}
// The mate with the most going on: a fight, the hands on the charge, the charge on the back.
function watchWorth(i) {
  const bv = session.client.bm;
  let f = fightOf(i, true) + (session.client.actors[i].speed > 1 ? 0.5 : 0);
  if (bv) f += (bv[10] && bv[11] === i ? 6 : 0) + (bomb && bomb.state.carrier === i ? 1 : 0);
  return f;
}
function watchActive() {
  const list = session.client.actors;
  const now = spect.slot >= 0 && list[spect.slot].alive ? watchWorth(spect.slot) : -1;
  let best = -1;
  let bestV = -1;
  for (let i = 0; i < list.length; i++) {
    if (i === spect.slot || !isMate(i) || !list[i].alive) continue;
    const v = watchWorth(i) + Math.random() * 0.4;
    if (v > bestV) { bestV = v; best = i; }
  }
  if (best >= 0 && (now < 0 || (spect.slotT > 3.5 && bestV > now + 2) || (spect.slotT > WATCH_CALM && now < 2))) watchMate(best);
}
// How good camera k is for this mate: near enough to see them, their front rather than their back; -1: it does not see them.
function watchCam(k, a) {
  if (camOff(k)) return -1;
  const cam = stage.def.cams[k];
  const dx = a.x - cam.p[0];
  const dy = a.y + CHEST - cam.p[1];
  const dz = a.z - cam.p[2];
  const flat = Math.sqrt(dx * dx + dz * dz) || 1;
  const far = Math.sqrt(flat * flat + dy * dy);
  if (far < 3.5 || far > 40 || (-Math.sin(cam.yaw) * dx - Math.cos(cam.yaw) * dz) / flat < 0.05 || !camSees(cam, a)) return -1;
  return 1.4 - Math.abs(far - 13) / 27 + (Math.sin(a.yaw) * dx + Math.cos(a.yaw) * dz) / flat * 0.3;
}
function watchShot(a) {
  const cctv = stage.cctv;
  const now = spect.shot === 'cam' ? watchCam(cctv.index, a) : -1;
  spect.lostT = now < 0 ? spect.lostT + WATCH_CHECK : 0;
  const dead = spect.shot === 'cam' && camOff(cctv.index);
  if (spect.shot === 'cam' && !dead && spect.lostT < WATCH_LOST && spect.shotT < WATCH_HOLD) return;
  if (spect.shot === 'chase' && spect.shotT < 2.5) return;
  let best = -1;
  let bestV = now >= 0 ? now + WATCH_BETTER : 0;
  for (let k = 0; k < cctv.count; k++) {
    if (spect.shot === 'cam' && k === cctv.index) continue;
    const v = watchCam(k, a);
    if (v > bestV) { bestV = v; best = k; }
  }
  if (best >= 0) {
    cctv.set(best);
    cctv.lookAt(spect.target);
    spect.shot = 'cam';
  } else if (spect.shot === 'chase' || (now >= 0 && !dead) || (spect.shot === 'cam' && !dead && spect.lostT < WATCH_LOST)) return;
  else spect.shot = 'chase';
  spect.shotT = spect.lostT = 0;
  spect.fresh = true;
  cutNow = true;
}
// Behind the shoulder that has the room, never through a wall.
const chaseE = new THREE.Euler(0, 0, 0, 'YXZ');
function chaseRoom(px, py, pz, sn, cs, side) {
  const rx = cs * 0.5 * side + sn * 2.4;
  const ry = 0.35;
  const rz = -sn * 0.5 * side + cs * 2.4;
  const len = Math.sqrt(rx * rx + ry * ry + rz * rz);
  const t = rayWorld(stage.world, px, py, pz, rx / len, ry / len, rz / len, len + 0.25, rayHit, RAY_ANY) ? Math.max(0.3, rayHit.t - 0.25) : len;
  v3a.set(rx / len, ry / len, rz / len);
  return t;
}
function chaseCamera(dt, a, cam) {
  const ease = (rate) => (spect.fresh ? 1 : 1 - Math.exp(-rate * dt));
  if (spect.fresh) spect.yaw = a.yaw;
  spect.yaw = wrapPi(spect.yaw + wrapPi(a.yaw - spect.yaw) * ease(5));
  spect.pitch += (a.pitch * 0.5 - 0.1 - spect.pitch) * ease(5);
  const py = a.y + (a.crouch ? 1.12 : 1.5);
  const sn = Math.sin(spect.yaw);
  const cs = Math.cos(spect.yaw);
  let t = chaseRoom(a.x, py, a.z, sn, cs, spect.side);
  if (t < 1.6) {
    const other = chaseRoom(a.x, py, a.z, sn, cs, -spect.side);
    if (other > t + 0.4) { spect.side = -spect.side; t = other; } else chaseRoom(a.x, py, a.z, sn, cs, spect.side);
  }
  // in at once when something is in the way, out again slowly
  spect.back = t < spect.back || spect.fresh ? t : spect.back + (t - spect.back) * ease(3);
  cam.position.set(a.x + v3a.x * spect.back, py + v3a.y * spect.back, a.z + v3a.z * spect.back);
  cam.quaternion.setFromEuler(chaseE.set(spect.pitch, spect.yaw, 0));
  if (cam.fov !== 58) { cam.fov = 58; cam.updateProjectionMatrix(); }
  cam.updateMatrixWorld();
}

function spectBegin() {
  spect.on = spect.auto = true;
  spect.slot = -1;
  spect.shot = '';
  spect.checkT = 0;
}
function spectEnd() {
  if (!spect.on) return;
  spect.on = false;
  spect.slot = -1;
  if (stage.cctv) stage.cctv.lookAt(null);
  if (specUi) specUi.show(false);
}

// Each frame while watching. Leaves the picture to the director when no mate is left standing.
function updateSpectate(dt, snap, cam) {
  const c = session.client;
  const cctv = stage.cctv;
  if (!spect.on) spectBegin();
  if (!paused) {
    if (snap.jump) { if (spect.auto) spect.auto = false; else spectPick('auto'); } else if (snap.fireDown || snap.camNext) { if (spectStep(1)) spect.auto = false; } else if (snap.adsDown || snap.camPrev) { if (spectStep(-1)) spect.auto = false; }
  }
  noteHurt();
  spect.checkT -= dt;
  spect.shotT += dt;
  spect.slotT += dt;
  let a = spect.slot >= 0 ? c.actors[spect.slot] : null;
  // who we watch went down: a moment with them, then the mate with the most going on
  if (a && !a.alive) {
    spect.downT += dt;
    if (spect.downT > 1.3) { spect.auto = true; spect.slot = -1; a = null; }
  }
  if (spect.checkT <= 0) {
    spect.checkT = WATCH_CHECK;
    if (spect.auto && !(a && !a.alive)) watchActive();
    a = spect.slot >= 0 ? c.actors[spect.slot] : null;
    if (a && a.alive) watchShot(a);
  }
  if (!a) {
    if (spect.shot) { spect.shot = ''; director.manual = false; director.subject = -1; director.retryT = director.checkT = 0; }
    updateDirector(dt);
    cctv.update(dt, cam, time);
  } else if (spect.shot === 'chase') {
    chaseCamera(dt, a, cam);
    spect.fresh = false;
  } else {
    const t = spect.target;
    if (a.alive) { t.x = a.x; t.y = a.y + (a.crouch ? 0.8 : 1.05); t.z = a.z; t.vx = a.vx; t.vz = a.vz; } else t.vx = t.vz = 0;
    cctv.update(dt, cam, time);
  }
  // the list beside the picture
  const mates = spect.mates;
  mates.length = 0;
  for (let i = 0; i < c.actors.length; i++) if (isMate(i)) mates.push({ slot: i, name: c.actors[i].name || 'Teammate', hp: c.actors[i].hp, alive: c.actors[i].alive });
  specUi.show(!paused && !HUD_OFF && !outro.on && !menu.screen);
  specUi.set({ slot: spect.slot, auto: spect.auto, where: spect.shot === 'chase' ? 'Follow camera' : cctv.name(), mates });
}

// ---- the bomb mode (game/bombmode.js) ----------------------------------------------------------------------------
let bomb = null;
let minimap = null;
const isBomb = (s) => !!s && !!s.client && s.client.md === 2;
const bombLook = { alive: false, playing: false, x: 0, y: 0, z: 0, held: false, tap: false, hudOn: false, cam: null, touch: false };
const bombCtx = { me: -1, team: 0, actors: [], sites: null };
let bombUse = 0;
let bombTap = 0;
function useKeyName() {
  const binds = settings.get('binds') || {};
  const b = binds.use;
  const code = Array.isArray(b) ? b[0] : typeof b === 'string' ? b : '';
  return code ? bindLabel(code) : 'G';
}
function updateBomb(dt, snap) {
  const s = session;
  bombUse = 0;
  if (!bomb) return;
  if (!isBomb(s) || s.kind === 'feed' || !s.client.bm || s.client.round[1] !== 0 || outro.on) { if (bomb.state.on) bomb.clear(); return; }
  const c = s.client;
  bombCtx.me = c.me;
  bombCtx.team = c.me >= 0 ? (c.me < c.teamSize ? 0 : 1) : 0;
  bombCtx.actors = c.actors;
  bombCtx.sites = stageReady() ? bm_sites(c.map) : null;
  if (s.bmSeen !== c.bm) { s.bmSeen = c.bm; bomb.set(c.bm, bombCtx); }
  const o = bombLook;
  o.alive = state === 'play' && player.alive;
  o.playing = !paused;
  o.x = player.body.x; o.y = player.body.y; o.z = player.body.z;
  if (!o.alive) { o.x = engine.camera.position.x; o.y = engine.camera.position.y; o.z = engine.camera.position.z; }
  // a tap puts the charge down, holding the key works on it
  o.held = !!snap.useHeld && !paused;
  bombTap = o.held ? bombTap + dt : 0;
  o.tap = !!s.bmHeld && !o.held && s.bmHeld < 0.3;
  s.bmHeld = o.held ? bombTap : 0;
  o.hudOn = !paused && !HUD_OFF && (state === 'play' || state === 'watch');
  o.touch = input.device === 'touch';
  o.cam = engine.camera;
  bombUse = bomb.update(dt, o);
}

// ---- the plan in the corner (game/minimap.js). Mates are always on it; a foe while somebody of the own side sees them,
// and for a moment after a shot that was not suppressed. Who carries the charge is told to the side that has it, as the
// room tells it (sim/bomb.js bm_view).
const MAP_FOE_STAYS = 1.4;
const mapLook = { on: false, x: 0, z: 0, yaw: 0, low: false, sites: null, siteHot: -1, dots: [], bomb: null, who: '', mine: false };
const mapDots = Array.from({ length: 16 }, () => ({ x: 0, z: 0, yaw: 0, kind: '', a: 1, bomb: false, mate: false, at: -100, down: -100, seenDown: false, dx: 0, dz: 0, was: false }));
const mapCharge = { x: 0, z: 0, set: false };
let mapMatch = null;
function mapSees(c, team, me, a) {
  const world = stage.world;
  for (let j = 0; j < c.actors.length; j++) {
    const b = c.actors[j];
    if (j !== me && (b.empty || b.team !== team || isFfa(session))) continue;
    let x = b.x, y = b.y + 1.5, z = b.z, yaw = b.yaw;
    if (j === c.me) { if (!player.alive) continue; x = player.body.x; y = player.body.y + 1.5; z = player.body.z; yaw = player.yaw; } else if (!b.alive) continue;
    const dx = a.x - x;
    const dz = a.z - z;
    const d = Math.hypot(dx, dz);
    if (d > 60 || (d > 3 && (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) < 0.45 * d)) continue;
    if (losClear(world, x, y, z, a.x, a.y + CHEST, a.z) || losClear(world, x, y, z, a.x, a.y + 1.55, a.z)) return true;
  }
  return false;
}
let mapDrawn = 0;
let mapWas = false;
function updateMap(dt) {
  const s = session;
  const o = mapLook;
  o.on = false;
  if (!minimap) return;
  const mate = watchOn();
  if (s && s.kind !== 'feed' && stageReady() && !HUD_OFF && !paused && !outro.on && settings.get('minimap') && (state === 'play' || mate)) {
    const c = s.client;
    const world = stage.world;
    minimap.setMap(c.map, world.def, world);
    const me = c.me;
    const team = me >= 0 && c.actors[me] ? c.actors[me].team : s.myTeam;
    const eyes = mate ? c.actors[spect.slot] : null;
    if (me >= 0 && (!mate || eyes)) {
      o.on = true;
      o.low = mate;
      o.x = eyes ? eyes.x : player.body.x;
      o.z = eyes ? eyes.z : player.body.z;
      o.yaw = eyes ? eyes.yaw : player.yaw;
      const bs = isBomb(s) && bomb && bomb.state.on ? bomb.state : null;
      if (mapMatch !== s || (bs && bs.ph === 0)) { mapMatch = s; for (const d of mapDots) { d.at = d.down = -100; d.was = false; } }
      const ffa = isFfa(s);
      o.dots.length = 0;
      for (let i = 0; i < c.actors.length && i < mapDots.length; i++) {
        const a = c.actors[i];
        const d = mapDots[i];
        if (a.empty) { d.was = false; continue; }
        const own = !ffa && a.team === team;
        if (d.was && !a.alive && i !== me) { d.down = time; d.dx = d.x; d.dz = d.z; d.seenDown = own || time - d.at < MAP_FOE_STAYS; }
        d.was = a.alive;
        d.mate = own;
        if (!a.alive) {
          const age = time - d.down;
          if (age < 9 && d.seenDown) { d.x = d.dx; d.z = d.dz; d.kind = 'down'; d.a = Math.min(1, (9 - age) / 3) * 0.85; d.bomb = false; o.dots.push(d); }
          continue;
        }
        if (i === me || (eyes && i === spect.slot)) { d.x = a.x; d.z = a.z; continue; }
        if (own) {
          d.x = a.x; d.z = a.z; d.yaw = a.yaw; d.kind = 'mate'; d.a = 1;
        } else {
          if ((frameNo + i) % 9 === 0 && mapSees(c, team, me, a)) d.at = time + 0.15;
          const age = time - d.at;
          if (age > MAP_FOE_STAYS) { d.x = a.x; d.z = a.z; continue; }
          // where it was last seen: it does not move on the plan once it is out of sight
          if (age < 0.06 || d.kind !== 'foe') { d.x = a.x; d.z = a.z; d.yaw = a.yaw; }
          d.kind = 'foe';
          d.a = age < 0.1 ? 1 : 1 - (age / MAP_FOE_STAYS) * 0.75;
        }
        d.bomb = !!bs && bs.carrier === i;
        o.dots.push(d);
      }
      // the charge
      o.sites = bs && bs.ph < 3 ? bm_sites(c.map) : null;
      o.siteHot = -1;
      o.bomb = null;
      o.who = '';
      o.mine = false;
      if (bs && bs.ph < 3 && c.bm) {
        const bv = c.bm;
        if (bs.carrier >= 0) {
          o.mine = bs.carrier === (eyes ? spect.slot : me);
          o.who = bs.carrier === me ? 'You have the charge' : (c.actors[bs.carrier] ? c.actors[bs.carrier].name : 'A mate') + ' has the charge';
        } else if (bv[4] === 1 && bs.attack) {
          mapCharge.x = bv[5]; mapCharge.z = bv[7]; mapCharge.set = false;
          o.bomb = mapCharge;
          o.who = 'The charge is on the ground';
        } else if (bv[4] === 2) {
          mapCharge.x = bv[5]; mapCharge.z = bv[7]; mapCharge.set = true;
          o.bomb = mapCharge;
          o.siteHot = bv[9];
          o.who = 'Planted at ' + 'AB'[bv[9]];
        }
      }
    }
  }
  // the plan is drawn 20 times a second on a phone: it is a picture of its own, made anew each time
  if (HANDHELD && o.on && mapWas && time - mapDrawn < 0.05) return;
  const since = HANDHELD && mapWas ? Math.min(0.25, time - mapDrawn) : dt;
  mapDrawn = time;
  mapWas = o.on;
  minimap.update(since, o);
}

const wrapPi = (a) => {
  let r = a % (Math.PI * 2);
  if (r > Math.PI) r -= Math.PI * 2;
  else if (r < -Math.PI) r += Math.PI * 2;
  return r;
};

function play(name, vol, pitch, delay) {
  SND.vol = vol === undefined ? 1 : vol;
  SND.pitch = pitch || 1;
  SND.delay = delay || 0;
  return audio.play(name, SND);
}

function playAt(name, x, y, z, vol, delay) {
  SND_AT.pos[0] = x; SND_AT.pos[1] = y; SND_AT.pos[2] = z;
  SND_AT.vol = vol === undefined ? 1 : vol;
  SND_AT.pitch = 1;
  SND_AT.delay = delay || 0;
  SND_AT.occ = 0;
  return audio.play(name, SND_AT);
}

// ---- the catalogue the menus show, from the room's own weapon table -----------------------------------------------
function makeCatalog() {
  const weapons = WP_LIST.map((w) => ({
    id: w.id, name: w.name, kind: w.kind, model: w.model, slot: w.slot === 0 ? 'main' : 'second', cost: w.cost,
    type: w.mode === 'single' ? 0 : w.mode === 'burst' ? 2 : (w.pellets > 1 ? 4 : 1), burst: w.burst,
    damage: w.dmg, pen: w.pen, pellets: w.pellets, firerate: w.shot, range: w.range, clip: w.mag,
    kickV: w.kickV, kickH: w.kickH, recoil: w.recoil, spread: Math.round(w.spread * w.range * 100),
    adsSpeed: w.ads, reloadSpeed: w.reloadSpeed, mobility: w.mob, noise: w.noise, defaultParts: w.parts.slice(),
    fits: w.fits.slice(), raise: w.raise,
  }));
  const parts = WP_PARTS.map((p) => ({
    id: p.id, name: p.name, place: p.place, slot: p.slot, cost: p.cost, aimSpeed: p.ads, mobility: p.mob,
    recoil: p.recoil, kick: p.kick, spread: p.spread, reload: p.reload, clip: p.mag,
    noise: p.noise, range: p.range, aimSpread: p.aim, hipSpread: p.hip,
  }));
  const armour = WP_ARMOUR.map((a) => ({ name: a.name, cost: a.cost, health: 1 + a.points / 100, pace: a.pace }));
  return { weapons, parts, armour, supply: { start: WP_SUPPLY.start, most: WP_SUPPLY.most, perKill: WP_SUPPLY.perKill } };
}

// the maps as the menus list them: the newest first
const MAP_NEW = 'qanat';
const MAP_LIST = MAP_ORDER.slice().sort((a, b) => (b === MAP_NEW) - (a === MAP_NEW));
function makeMapList() {
  return MAP_LIST.map((id) => {
    const d = MAPS[id];
    const text = MAP_TEXT[id] || ['', '4v4'];
    return { id, isNew: id === MAP_NEW, name: d.name || id, blurb: d.blurb || text[0], players: text[1] };
  });
}

// The loadout as the room wants it (sim/weapons.js): a loadout array as it is; the menu's or the saved
// { primary, secondary, sight, armour, parts } through wp_fromSaved, with the saved parts when it has none.
function loadoutArray(l) {
  if (Array.isArray(l)) return l.slice(0, 6);
  const saved = (settings && settings.get('loadout')) || {};
  const src = l || saved;
  return wp_fromSaved(src.parts ? src : Object.assign({}, src, { parts: saved.parts || {} }));
}

// ---- small DOM of our own: the map-loading strip and the ?stats=1 readout -----------------------------------------
function makeLoadStrip() {
  loadEl = document.createElement('div');
  loadEl.style.cssText = 'position:absolute;left:50%;bottom:9%;transform:translateX(-50%);z-index:40;pointer-events:none;display:none;'
    + 'min-width:240px;font:12px/1.4 ui-monospace,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#ECEAE2;'
    + 'text-shadow:0 1px 0 rgba(0,0,0,.8);text-align:center';
  loadText = document.createElement('div');
  const bar = document.createElement('div');
  bar.style.cssText = 'height:2px;margin-top:6px;background:rgba(236,234,226,.22)';
  loadFill = document.createElement('i');
  loadFill.style.cssText = 'display:block;height:100%;width:0;background:#ECEAE2';
  bar.appendChild(loadFill);
  loadEl.append(loadText, bar);
  stageEl.appendChild(loadEl);
}

function showLoad(text, p) {
  if (!loadEl) return;
  if (text === null) { loadEl.style.display = 'none'; return; }
  loadEl.style.display = 'block';
  if (loadText.textContent !== text) loadText.textContent = text;
  loadFill.style.width = Math.round(Math.min(1, Math.max(0, p)) * 100) + '%';
}


function makeStats() {
  statsEl = document.createElement('pre');
  statsEl.style.cssText = 'position:absolute;left:8px;top:8px;margin:0;z-index:50;pointer-events:none;font:11px/1.3 ui-monospace,Consolas,monospace;'
    + 'color:#d8f0d8;background:rgba(0,0,0,.45);padding:3px 6px';
  stageEl.appendChild(statsEl);
}

// ---- the stage: the map as drawn --------------------------------------------------------------------------------
function texturesFor(def) {
  const want = BASE_TEXTURES.slice();
  const add = (m) => { if (typeof m === 'string' && tex.has(m) && want.indexOf(m) < 0) want.push(m); };
  for (const s of def.solids) add(s.m);
  for (const o of def.objects) add(o.m);
  if (def.ground) { add(def.ground.m); add(def.ground.outer); }
  if (want.indexOf('adobe') >= 0) ['sand', 'stone', 'wood', 'fabric', 'tile', 'decal_sign'].forEach(add);
  return want.filter((n) => tex.has(n));
}

function groundAt(x, y, z) {
  return stage.world ? groundY(stage.world, x, z, y, 0) : y;
}

// Builds the map `id` when the stage holds another; resolves when the stage holds what was asked for last.
async function wantStage(id, onProgress) {
  const mapId = MAPS[id] ? id : MAP_ORDER[0];
  stage.want = mapId;
  if (stage.building) return;
  stage.building = true;
  try {
    while (stage.id !== stage.want) {
      const next = stage.want;
      const def = MAPS[next];
      if (stage.map) { engine.lights.setStatic(null); stage.map.dispose(); stage.map = null; }
      clearCorpses();
      stage.id = '';
      stage.def = null;
      stage.cctv = null;
      stage.progress = 0;
      if (fx) fx.clear();
      const report = (f, text) => {
        stage.progress = f;
        if (onProgress) onProgress(f, text); else showLoad('Loading ' + (def.name || next), f);
      };
      report(0, 'Making surfaces');
      await tex.warm(texturesFor(def), (f) => report(f * 0.45, 'Making surfaces'));
      const world = getWorld(next);
      const map = await buildMap(libs, def, world, { onProgress: (f) => report(0.45 + f * 0.55, 'Building ' + (def.name || next)) });
      engine.scene.add(map.group);
      engine.lights.setStatic(map.group);
      stage.map = map;
      stage.def = def;
      stage.world = world;
      stage.cctv = createCctv(def);
      stage.cctv.onDropEnd(onDropEnd);
      if (HOLD_CAM > 0) stage.cctv.set(HOLD_CAM - 1);
      stage.env = def.env && def.env.interior ? 'hall' : 'yard';
      // the map's ambience: a warehouse is all inside; an open map has a day or a night bed (and rooms in it)
      if (mats) mats.setWetness(def.env && def.env.wet !== undefined ? def.env.wet : 0.4);
      audio.setAmbience(def.env && def.env.interior ? 'warehouse' : def.env && (def.env.sky === 'night' || /night/i.test(def.blurb || '')) ? 'night' : 'day');
      // night maps: every soldier carries a weapon light (the pool joins the scene before the first picture)
      if (!flashlights) flashlights = createFlashlights(engine);
      flashlights.setNight(!!def.env && (def.env.sky === 'night' || /night/i.test(def.blurb || '')));
      stage.id = next;
      director.subject = -1;
      director.cutT = 99;
      director.lastUsed.fill(-100);
      director.told = -2;
      envTold = '';
      cutNow = true;
      if (player) player.setWorld(world);
      if (session && session.kind !== 'feed') weapons.bind(session.client, world, session.soldiers, session.myTeam);
      board.map = def.name || next;
      deployPart.map = board.map;
      if (menu) { menu.setDeploy(deployPart); delete deployPart.map; }
    }
  } finally {
    stage.building = false;
    showLoad(null, 0);
  }
}

const stageReady = () => !!(session && stage.map && stage.id === session.client.map);

// ---- soldiers ----------------------------------------------------------------------------------------------------
function stepSoundOf(rec) {
  return () => {
    if (!rec.shown || !session || !stage.world) return;
    const a = session.client.actors[rec.slot];
    if (!a) return;
    const dx = a.x - listenPos[0];
    const dy = a.y - listenPos[1];
    const dz = a.z - listenPos[2];
    if (dx * dx + dy * dy + dz * dz > STEP_HEAR * STEP_HEAR) return;
    const w = stage.world;
    groundY(w, a.x, a.z, a.y + 0.3, 0);
    const surf = w.gi < 0 ? w.groundSurf : w.ss[w.gi];
    SND_AT.pos[0] = a.x; SND_AT.pos[1] = a.y + 0.1; SND_AT.pos[2] = a.z;
    SND_AT.vol = a.sprint ? 1 : 0.8;
    SND_AT.pitch = 1;
    SND_AT.delay = 0;
    // a wall between: the step comes through dull and low (one short ray, only for steps in earshot)
    SND_AT.occ = dx * dx + dy * dy + dz * dz > 9 && !losClear(w, listenPos[0], listenPos[1], listenPos[2], a.x, a.y + 0.4, a.z) ? 1 : 0;
    audio.footstep(SURF_STEP[surf] || 'concrete', a.sprint ? 'run' : a.crouch ? 'crouch' : 'walk', SND_AT);
  };
}

// A soldier's next life: a new tag for the blood it sheds (its last life's body keeps the old one).
function newLife(rec) {
  rec.life++;
  rec.soldier.lifeTag = ((rec.soldier.id & 0xffff) << 8) | (rec.life & 255);
  rec.pooled = false;
  rec.hurtAt = -99;
  rec.hp = 100;
}

function takeSoldier(s, slot, team) {
  let rec = pool[team].pop();
  if (!rec) {
    const seed = 3 + pool.made * 7;
    const soldier = createSoldier(libs, { team, seed, groundAt, world: () => stage.world });
    pool.made++;
    soldier.setCensor(true);
    rec = {
      soldier, team, seed, slot: 0, wi: -1, alive: true, seen: false, shown: false, latch: 0, killX: 0, killZ: 0, tagSeen: false, name: '',
      life: 0, hp: 100, hurtAt: -99, dripAt: 0, pooled: false,
    };
    soldier.onStep = stepSoundOf(rec);
    newLife(rec);
  }
  rec.slot = slot;
  rec.seen = false;
  rec.shown = false;
  rec.latch = 0;
  rec.killX = 0;
  rec.killZ = 0;
  rec.tagSeen = false;
  rec.gone = false;
  if (!rec.alive) { rec.alive = true; rec.soldier.revive(); newLife(rec); }
  rec.soldier.root.visible = false;
  engine.scene.add(rec.soldier.root);
  s.soldiers[slot] = rec;
  return rec;
}
pool.made = 0;

function freeSoldiers(s) {
  for (let i = 0; i < s.soldiers.length; i++) {
    const rec = s.soldiers[i];
    if (!rec) continue;
    engine.scene.remove(rec.soldier.root);
    rec.shown = false;
    pool[rec.team].push(rec);
  }
  s.soldiers.length = 0;
  clearCorpses();
}

// A new match, or the sides change over: no body and no blood of before.
function cleanField(s) {
  clearCorpses();
  if (fx) fx.clear();
  s.bmAt = -1;
}

// The weapon lights at night: F switches the own one (it sits on the gun's rail, below and right of the lens).
const lightPose = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: -1 };
function updateNightLights(dt, snap) {
  if (!flashlights || !flashlights.night) return;
  if (snap && snap.light && state === 'play' && !paused) {
    flashlights.own = !flashlights.own;
    play('ui_click', 0.5);
  }
  const cam = engine.camera;
  let pose = null;
  if (state === 'play' && player && player.alive) {
    const e = cam.matrixWorld.elements;
    lightPose.dx = -e[8]; lightPose.dy = -e[9]; lightPose.dz = -e[10];
    lightPose.x = e[12] + e[0] * 0.09 - e[4] * 0.1 + lightPose.dx * 0.25;
    lightPose.y = e[13] + e[1] * 0.09 - e[5] * 0.1 + lightPose.dy * 0.25;
    lightPose.z = e[14] + e[2] * 0.09 - e[6] * 0.1 + lightPose.dz * 0.25;
    pose = lightPose;
  }
  flashlights.update(dt, cam, pose, session ? session.soldiers : null);
}

// The death camera: the body camera's lens rides the fallen body's head (its ragdoll) instead of a canned
// fall, easing over from where the camera was in the first tenth of a second.
const deathEye = new THREE.Vector3();
const deathQ = new THREE.Quaternion();
function deathCam(cam) {
  const s = session;
  const me = s ? s.client.me : -1;
  const rec = me >= 0 ? s.soldiers[me] : null;
  if (!rec || rec.soldier.alive || !rec.shown) return;
  rec.soldier.eyeView(deathEye, deathQ);
  // a head on the ground would put the wide lens's near plane under it: the lens stays a hand above the floor
  const floor = groundAt(deathEye.x, deathEye.y + 0.4, deathEye.z);
  if (Number.isFinite(floor) && deathEye.y < floor + 0.17) deathEye.y = floor + 0.17;
  const k = Math.min(1, rec.soldier.deadTime / 0.1);
  cam.position.lerp(deathEye, k);
  cam.quaternion.slerp(deathQ, k);
}

// The lens never goes into a wall, a door or a container's side: a ball of CAM_ROOM is swept from the body's own axis
// at the lens's height (always open: the body stands there) out to where the lens is, as six rays (its middle, and its
// right, left, up, down and forward edges along the lens's own axes); the lens stops short of the first thing met.
const CAM_ROOM = 0.17;
const camAx = new THREE.Vector3();
const camAy = new THREE.Vector3();
const camAz = new THREE.Vector3();
const camOffs = [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, -1]];
function keepCameraClear(cam) {
  const w = stage.world;
  if (!w || !player || !player.alive) return;
  const b = player.body;
  const p = cam.position;
  const top = b.y + (b.cr ? BODY_H_CROUCH : BODY_H) - 0.12;
  const oy = Math.min(Math.max(p.y, b.y + 0.35), top);
  let dx = p.x - b.x;
  let dy = p.y - oy;
  let dz = p.z - b.z;
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (len < 1e-3) return;
  dx /= len; dy /= len; dz /= len;
  cam.updateMatrix();
  const e = cam.matrix.elements;
  camAx.set(e[0], e[1], e[2]);
  camAy.set(e[4], e[5], e[6]);
  camAz.set(e[8], e[9], e[10]);
  let t = len;
  for (const o of camOffs) {
    const ox = (camAx.x * o[0] + camAy.x * o[1] + camAz.x * o[2]) * CAM_ROOM;
    const oyy = (camAx.y * o[0] + camAy.y * o[1] + camAz.y * o[2]) * CAM_ROOM;
    const oz = (camAx.z * o[0] + camAy.z * o[1] + camAz.z * o[2]) * CAM_ROOM;
    if (rayWorld(w, b.x + ox, oy + oyy, b.z + oz, dx, dy, dz, len + 0.02, rayHit, RAY_ANY)) t = Math.min(t, rayHit.t - 0.02);
  }
  if (t < len) {
    t = Math.max(0, t);
    p.set(b.x + dx * t, oy + dy * t, b.z + dz * t);
  }
}

// What the others have done to their weapons: the room does not say, so a name always has the same taste, and most
// of them none.
function skinOfOther(name, id) {
  if (!name || !id) return '';
  let h = 7;
  const key = name + '/' + id;
  for (let i = 0; i < key.length; i++) h = (Math.imul(h, 31) + key.charCodeAt(i)) >>> 0;
  if (h % 100 >= 45) return '';
  // the plain ones are everywhere, the dear ones a rare sight
  const x = ((h >>> 8) % 1000) / 1000;
  const mine = SKINS.filter((s) => !s.for || s.for === id).sort((a, b) => a.price - b.price);
  return mine[Math.min(mine.length - 1, Math.floor(x * x * mine.length))].id;
}

function updateSoldiers(dt, inBody) {
  const s = session;
  if (!s) return;
  const c = s.client;
  const list = c.actors;
  const ready = stageReady();
  // the own body is drawn while dead (the death camera rides its head, folded away) and posed while hidden in play
  const ownHidden = state === 'play' || (state === 'drop' && stage.cctv && stage.cctv.dropT > HIDE_OWN_AT);
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    let rec = s.soldiers[i];
    if (!rec || rec.team !== a.team) {
      if (rec) { engine.scene.remove(rec.soldier.root); pool[rec.team].push(rec); }
      rec = takeSoldier(s, i, a.team);
    }
    if (rec.wi !== a.wi || rec.gb !== gunsBuilt) {
      rec.wi = a.wi;
      rec.gb = gunsBuilt;
      const id = WP_WIRE[a.wi] ? WP_WIRE[a.wi].id : null;
      rec.soldier.setWeapon(id, i === c.me && id ? wp_stats(c.self && c.self.lo ? c.self.lo : s.lo, WP_WIRE[a.wi].slot).parts : null, i === c.me ? armoury.skinOf(id) : skinOfOther(a.name || rec.name, id));
    }
    rec.name = a.name;
    // The drawn actor is a tenth of a second behind the kill that was just announced: a soldier that was
    // told to fall stays down until the drawn actor has been seen dead too.
    let alive = a.alive;
    if (rec.latch > 0) {
      if (!a.alive) rec.latch = 0;
      else { rec.latch -= dt; alive = false; }
    }
    if (!alive && rec.alive) {
      // gone without a kill (a new round, a person taking a bot's place, a page that came in late): it does not
      // fall, it is simply not there until it comes back (a kill event makes it fall: onEvent)
      rec.alive = false;
      rec.gone = true;
    } else if (alive && !rec.alive) {
      rec.alive = true;
      rec.killX = 0;
      rec.killZ = 0;
      if (rec.gone) {
        rec.gone = false;
        if (fx) fx.releaseBlood(rec.soldier.lifeTag);
      }
      rec.soldier.revive();
      newLife(rec);
    }
    if (alive) rec.seen = true;
    // the line-up at the end of a round stands in for everybody: the match's own bodies are out of the shot
    const show = ready && rec.seen && !rec.gone && !(i === c.me && ownHidden) && state !== 'outro';
    rec.shown = show;
    rec.soldier.root.visible = show;
    if (i === c.me) rec.soldier.setHeadHidden(state === 'dead');
    if (!show && !(i === c.me && ready && rec.seen && state === 'play')) continue;
    const st = soldierState;
    st.x = a.x; st.y = a.y; st.z = a.z;
    st.yaw = a.yaw;
    st.pitch = a.pitch;
    st.speed = a.speed;
    st.moveYaw = a.speed > 0.2 ? wrapPi(Math.atan2(-a.vx, -a.vz) - a.yaw) : 0;
    st.crouch = a.crouch ? 1 : 0;
    st.aim = a.aim || a.up ? 1 : 0;
    st.sprint = a.sprint;
    st.lean = a.leanL ? -1 : a.leanR ? 1 : 0;
    st.onGround = a.ground;
    st.alive = rec.alive;
    if (i === c.me && state === 'play' && player) {
      // the own body follows the true body, so the ragdoll starts where the camera was
      st.x = player.body.x; st.y = player.body.y; st.z = player.body.z;
      st.yaw = player.yaw;
      st.pitch = player.pitch;
    }
    rec.soldier.setState(st);
    rec.soldier.update(dt);
    bleed(rec, a);
  }
}

// A wounded body bleeds: drops from its wounds, quicker the worse it is hurt, for a while after each hit and as
// long as it is badly hurt. A body that has fallen bleeds out into a pool under it.
function bleed(rec, a) {
  const sd = rec.soldier;
  if (a.alive) {
    if (a.hp < rec.hp - 0.5) rec.hurtAt = time;
    rec.hp = a.hp;
    const hurt = 100 - a.hp;
    if (!sd.wounded || hurt < 4 || (time - rec.hurtAt > BLEED_FOR && a.hp >= 40) || time < rec.dripAt) return;
    rec.dripAt = time + (0.95 - 0.78 * Math.min(1, hurt / 100)) * (0.7 + 0.6 * Math.random());
    const p = sd.woundPoint(v3d);
    if (p) fx.drip(p, sd.lifeTag);
  } else if (!rec.pooled && sd.deadTime > 1.2) {
    rec.pooled = true;
    fx.pool(sd.bodyPoint(v3d), sd.lifeTag);
  }
}

// A round drawn on a body: blood round it (fx) and a wound on the body it hit (slot, or whoever stands at pos).
const bbHead = new THREE.Vector3();
function bodyBlood(slot, pos, dir, zone) {
  const s = session;
  let rec = s && slot >= 0 ? s.soldiers[slot] : null;
  if (!rec && s) {
    let best = 1.4 * 1.4;
    for (const r of s.soldiers) {
      if (!r || !r.shown) continue;
      const p = r.soldier.root.position;
      const dy = pos.y - p.y;
      if (dy < -0.3 || dy > 2.3) continue;
      const d2 = (p.x - pos.x) * (p.x - pos.x) + (p.z - pos.z) * (p.z - pos.z);
      if (d2 < best) { best = d2; rec = r; }
    }
  }
  let head = zone === 0;
  if (zone === undefined && rec) head = rec.soldier.headPos(bbHead).distanceToSquared(pos) < 0.2 * 0.2;
  const power = head ? 1.7 : 1;
  fx.bodyHit(pos, dir, rec ? rec.soldier.lifeTag : -1, power);
  if (rec && rec.shown && settings.get('blood') !== 'off') rec.soldier.wound(pos.x, pos.y, pos.z, dir.x, dir.y, dir.z, power);
}

// The fallen on a round's way from a to b: blood and a wound on the first it meets (the round itself goes on: the room
// knows nothing of bodies on the ground).
const shotBody = { t: 0, zone: 1, tag: -1, body: null };
const bbAt = new THREE.Vector3();
const bbDir = new THREE.Vector3();
function shotThroughFallen(a, b) {
  const s = session;
  if (!s) return;
  bbDir.subVectors(b, a);
  const len = bbDir.length();
  if (len < 0.1) return;
  bbDir.multiplyScalar(1 / len);
  // a round into the ground beside a body still grazes it
  const hit = rayCorpses(a.x, a.y, a.z, bbDir.x, bbDir.y, bbDir.z, len + 0.12, shotBody);
  let t = hit ? shotBody.t : len + 0.12;
  let rec = null;
  for (const r of s.soldiers) {
    if (!r || !r.shown || r.alive) continue;
    if (r.soldier.hitTest(a.x, a.y, a.z, bbDir.x, bbDir.y, bbDir.z, t, bbHit)) { t = bbHit.t; rec = r; }
  }
  if (!hit && !rec) return;
  const head = (rec ? bbHit.zone : shotBody.zone) === 0;
  bbAt.copy(a).addScaledVector(bbDir, t);
  const tag = rec ? rec.soldier.lifeTag : shotBody.tag;
  fx.bodyHit(bbAt, bbDir, tag, head ? 1.7 : 1.35);
  // what is in it runs out where it lies
  if (Math.random() < 0.4) {
    bbAt.x += (Math.random() - 0.5) * 0.5;
    bbAt.z += (Math.random() - 0.5) * 0.5;
    bbAt.y += 0.1;
    fx.pool(bbAt, tag, 0.12 + 0.16 * Math.random(), 3);
    bbAt.copy(a).addScaledVector(bbDir, t);
  }
  if (settings.get('blood') !== 'off') {
    if (rec) rec.soldier.wound(bbAt.x, bbAt.y, bbAt.z, bbDir.x, bbDir.y, bbDir.z, head ? 1.7 : 1.2);
    else woundCorpse(shotBody.body, bbAt.x, bbAt.y, bbAt.z, bbDir.x, bbDir.y, bbDir.z);
  }
}
const bbHit = { t: 0, zone: 1, x: 0, y: 0, z: 0 };

// ---- sessions ----------------------------------------------------------------------------------------------------
function beginSession(kind, channel, room, label) {
  endSession();
  // a room's password goes to the client, which hashes it for the room's rules (never to the host)
  const client = createClient(channel, { delayMs: 100, myName: MB.viewer().name, password: kind === 'online' ? joinPassword : '', pool: kind === 'online' ? joinPool : '' });
  const s = {
    kind, channel, room, client, soldiers: [], myTeam: 0, label: label || '',
    spawn: { x: 0, y: 0, z: 0, yaw: 0 }, pendingSpawn: false, deployPending: false, lo: loadoutArray(),
    runOn: false, runT0: 0, runKills: 0, runDeaths: 0, kills: 0, deaths: 0, t0: time, closing: false, lastSupply: -1, rt: 0,
    offs: [],
  };
  session = s;
  menu.setLeaveCost('');
  if (kind !== 'feed' && ranked) client.setRank(ranked.me().shown);
  if (kind === 'online' && squad) client.setSquad(squad.number);
  client.setInput(fillInput);
  s.offs.push(client.on('event', onEvent), client.on('spawn', onSpawn), client.on('fix', onFix),
    client.on('close', onClose), client.on('error', onRulesError));
  director.subject = -1;
  director.cutT = 99;
  director.manual = false;
  director.firedAt.fill(-100);
  director.hurtAt.fill(-100);
  director.hp.fill(100);
  director.told = -2;
  plateKey = -1;
  board.mode = label || 'TEAM DEATHMATCH';
  deployInfo.mode = label || '';
  deployInfo.canPlay = false;
  deployInfo.respawnMs = 0;
  deployInfo.supply = WP_SUPPLY.start;
  return s;
}

function endSession() {
  const s = session;
  if (!s) return;
  endOutro();
  killFeedback.clear();
  if (bomb) bomb.clear();
  bombUse = 0;
  session = null;
  s.closing = true;
  for (const off of s.offs) off();
  s.client.dispose();
  if (s.room) s.room.close();
  freeSoldiers(s);
  if (fx) fx.clear();
  if (weapons) { weapons.cancel(); weapons.bind(null, stage.world, null, 0); }
  if (viewmodel) viewmodel.setVisible(false);
  tagList.length = 0;
  if (hud) hud.tags(tagList);
  paused = false;
  document.body.classList.remove('is-paused');
}

function fillInput(out) {
  player.report(out);
  out.w = weapons.slot;
  out.us = bombUse;
}

// ---- the end of a round ---------------------------------------------------------------------------------------------
// The result as this page sees it: { kind: 'won' | 'lost' | 'draw' | 'over', title, sub }.
const PLACE = ['1st', '2nd', '3rd'];
const placeName = (n) => PLACE[n - 1] || n + 'th';
function outroResult(s) {
  const c = s.client;
  const win = c.round[4];
  const me = c.me;
  if (isFfa(s)) {
    const rows = [];
    for (let i = 0; i < c.actors.length; i++) if (!c.actors[i].empty) rows.push(i);
    rows.sort((x, y) => (c.actors[y].k - c.actors[x].k) || (c.actors[y].pts - c.actors[x].pts) || (x - y));
    const n = rows.length;
    const kills = (k) => (k === 1 ? '1 kill' : k + ' kills');
    const theirs = win >= 0 && c.actors[win] ? c.actors[win].k | 0 : 0;
    if (me < 0) return { kind: 'over', title: 'Round over', sub: win >= 0 ? c.nameOf(win) + ' wins with ' + kills(theirs) : '' };
    const place = rows.indexOf(me) + 1;
    const mine = c.actors[me] ? c.actors[me].k | 0 : 0;
    if (win === me) return { kind: 'won', title: 'You won', sub: '1st of ' + n + '  ·  ' + kills(mine) };
    if (win < 0) return { kind: 'draw', title: 'Draw', sub: placeName(place) + ' of ' + n + '  ·  ' + kills(mine) };
    return { kind: 'lost', title: 'You lost', sub: placeName(place) + ' of ' + n + '  ·  ' + c.nameOf(win) + ' won with ' + kills(theirs) };
  }
  const my = me >= 0 ? (me < c.teamSize ? 0 : 1) : -1;
  const a = c.score[0] | 0;
  const b = c.score[1] | 0;
  if (my < 0) return { kind: 'over', title: 'Round over', sub: a + '  -  ' + b };
  const mine = my === 1 ? b : a;
  const theirs = my === 1 ? a : b;
  const line = 'Your team ' + mine + '  -  ' + theirs + ' enemy';
  if (win < 0) return { kind: 'draw', title: 'Draw', sub: line };
  return win === my ? { kind: 'won', title: 'You won', sub: line } : { kind: 'lost', title: 'You lost', sub: line };
}

function beginOutro(s) {
  const c = s.client;
  const left = c.round[2] >= 0 ? c.round[2] : MT_OVER_MS;
  const already = Math.max(0, (MT_OVER_MS - left) / 1000 - 0.15);
  if (paused) { unpause(); if (menu.screen) menu.hide(); }
  outro.on = true;
  outro.slow = (state === 'play' || state === 'dead') && already < 1;
  // a page that was not in a body (the cameras) has nothing to slow: the line-up comes at once, the result over it
  outro.t = outro.slow ? already : Math.max(already, OUTRO_LINEUP);
  outro.resAt = outro.slow ? OUTRO_RESULT[0] : outro.t + 0.2;
  outro.resLen = OUTRO_RESULT[1] - OUTRO_RESULT[0];
  outro.resShown = false;
  outro.lineDone = false;
  outro.voteTold = '';
  outro.result = outroResult(s);
  closeMatch(s, false);
  menu.setPay(payMatch(s, false));
  hud.setVisible(false);
  hud.clearHurts();
  hurtSide = 0;
  if (outroLayer) outroLayer.bars(true);
  play('round_end', 0.9);
  if (outro.t >= OUTRO_VOTE) setState('roundend');
}

// What a match paid in coins (game/armoury.js): once, at its end or when it is left. The figures are this page's own
// count of what the person did.
function payMatch(s, left) {
  if (!s || s.kind === 'feed' || s.paid || !armoury) return null;
  const c = s.client;
  const me = c.me >= 0 ? c.actors[c.me] : null;
  if (!me || (left && !s.killed && !s.plants && !s.defuses)) return null;
  s.paid = true;
  const kind = !left && outro.result ? outro.result.kind : 'over';
  const rows = c.actors.filter((a) => !a.empty).sort((x, y) => (y.k - x.k) || (y.pts - x.pts) || (x === me ? -1 : 1));
  const report = {
    kills: s.killed | 0, heads: s.heads | 0, won: kind === 'won', drew: kind === 'draw', left: !!left, rated: !!(s.match && s.match.rated),
    mvp: !left && rows[0] === me && me.k > 0, plants: s.plants | 0, defuses: s.defuses | 0,
    rounds: isBomb(s) && c.score ? c.score[c.me < c.teamSize ? 0 : 1] | 0 : 0, endless: s.kind === 'offline' && !(s.goal > 0),
  };
  s.killed = s.heads = s.plants = s.defuses = 0;
  return armoury.earn(report);
}

// A matchmade match is over (or left): its result goes to the profile, once.
function closeMatch(s, left) {
  const m = s.match;
  if (!m || s.matchDone || !ranked) return null;
  s.matchDone = true;
  menu.setLeaveCost('');
  const c = s.client;
  const me = c.me >= 0 ? c.actors[c.me] : null;
  if (left || !me) return ranked.abandon(m, { k: me ? me.k : 0, d: me ? me.d : 0 });
  const rows = c.actors.filter((a) => !a.empty);
  rows.sort((x, y) => (y.k - x.k) || (y.pts - x.pts) || (x === me ? -1 : y === me ? 1 : 0));
  const win = c.round[4];
  const kind = outro.result ? outro.result.kind : 'over';
  const others = rows.filter((a) => a !== me);
  return ranked.finish(m, {
    outcome: kind === 'won' ? 1 : kind === 'draw' ? 0.5 : 0, place: win === c.me && m.mode === 'ffa' ? 1 : rows.indexOf(me) + 1, n: rows.length,
    pts: me.pts | 0, avgPts: others.reduce((n, a) => n + (a.pts | 0), 0) / Math.max(1, others.length), k: me.k | 0, d: me.d | 0,
    score: c.score && m.mode !== 'ffa' ? c.score[me.team] + ' : ' + c.score[1 - me.team] : '',
  });
}

function endOutro() {
  stopLineup();
  const was = outro.on;
  if (was && session) session.paid = false;      // the next match of this room pays again
  outro.on = false;
  outro.slow = false;
  outro.t = 0;
  if (outroLayer) outroLayer.clear();
  if (was && hud) hud.setVisible(true);
  if (menu) menu.setVote(null);
  outro.voteTold = '';
}

// How fast the match's own time runs now: slowed at the end of a round, for everybody in a body.
function outroScale() {
  if (!outro.on || !outro.slow) return 1;
  const t = outro.t;
  if (t < OUTRO_SLOW) return OUTRO_SCALE;
  if (t < OUTRO_SLOW_END) return OUTRO_SCALE + (0.04 - OUTRO_SCALE) * (t - OUTRO_SLOW) / (OUTRO_SLOW_END - OUTRO_SLOW);
  return 0.04;
}

// Once a frame while the round is over: the result, the line-up, then the vote.
function updateOutro(dt) {
  const s = session;
  if (!outro.on || !s) return;
  outro.t += dt;
  const t = outro.t;
  const r = outro.result;
  if (!outro.resShown && t >= outro.resAt) {
    outro.resShown = true;
    if (outroLayer && r) outroLayer.result(r.kind, r.title, r.sub);
  }
  if (outro.resShown && t >= outro.resAt + outro.resLen && outroLayer) outroLayer.hideResult();
  if (t >= OUTRO_LINEUP && t < OUTRO_VOTE && state !== 'outro' && state !== 'roundend' && !outro.lineDone) {
    outro.lineDone = true;
    if (startLineup(s)) setState('outro');
    else setState('roundend');
  }
  if (state === 'outro') {
    poseLineup(dt);
    if (t >= OUTRO_VOTE) {
      stopLineup();
      setState('roundend');
    }
  }
}

// The vote on the next round, as the room counts it, to the round-end screen (only when it changed).
function tellVote(c) {
  const v = c ? c.votes : null;
  const key = v ? v.options.join('|') + '/' + v.counts.join(',') + '/' + v.mine + '/' + c.map + ':' + c.md + ':' + c.health : '';
  if (key === outro.voteTold) return;
  outro.voteTold = key;
  menu.setVote(v ? { options: v.options, counts: v.counts, mine: v.mine, current: [c.map, c.md, c.health] } : null);
}

// Where the line-up stands: a team start (the winners' first) with room for three in a line and for the camera
// 4.8 m in front of them, which sees all three. Tried in eight directions each.
function lineupSpot(winTeam) {
  const def = stage.def;
  const w = stage.world;
  if (!def || !w) return null;
  const pts = [].concat(winTeam === 1 ? def.spawnsB || [] : def.spawnsA || [], winTeam === 1 ? def.spawnsA || [] : def.spawnsB || [], def.spawns || []);
  for (const q of pts) {
    for (let k = 0; k < 8; k++) {
      const th = (q[3] || 0) + k * Math.PI / 4;
      const fx0 = -Math.sin(th);
      const fz0 = -Math.cos(th);
      const sx = fz0;
      const sz = -fx0;
      const gy = groundAt(q[0], q[1] + 0.6, q[2]);
      if (!Number.isFinite(gy)) continue;
      const spots = [[0.35, 0], [0, -1.3], [0, 1.3]];
      const feet = [];
      let ok = true;
      for (const [f, side] of spots) {
        const x = q[0] + fx0 * f + sx * side;
        const z = q[2] + fz0 * f + sz * side;
        const y = groundAt(x, gy + 0.6, z);
        if (!Number.isFinite(y) || Math.abs(y - gy) > 0.45 || !bodyFits(w, x, y + 0.05, z, 0.4, 1.85)) { ok = false; break; }
        feet.push([x, y, z]);
      }
      if (!ok) continue;
      const cx = q[0] + fx0 * 4.8;
      const cz = q[2] + fz0 * 4.8;
      const cy = gy + 1.55;
      // the camera's own place is open, and it sees every one of the three, head and chest
      if (rayWorld(w, q[0], gy + 1.55, q[2], fx0, 0, fz0, 5.1, rayHit, RAY_ANY)) continue;
      if (!bodyFits(w, cx, cy - 0.35, cz, 0.25, 0.7)) continue;
      if (!feet.every((p) => losClear(w, cx, cy, cz, p[0], p[1] + 1.7, p[2]) && losClear(w, cx, cy, cz, p[0], p[1] + 1.15, p[2]))) continue;
      return { feet, fx: fx0, fz: fz0, sx, sz, cx, cy, cz, gy, x: q[0], z: q[2] };
    }
  }
  return null;
}

// The round's best three, standing in a line: the MVP in the middle and a step forward, the 2nd on the left, the
// 3rd on the right, turned a little toward the middle; a light held on them; their cards under them.
function startLineup(s) {
  const c = s.client;
  const rows = [];
  for (let i = 0; i < c.actors.length; i++) {
    const a = c.actors[i];
    if (a.empty) continue;
    rows.push({ slot: i, rank: rankOfSlot(s, i), name: c.nameOf(i), k: a.k | 0, d: a.d | 0, pts: a.pts | 0, team: a.team, wi: a.wi, me: i === c.me });
  }
  rows.sort((x, y) => (y.pts - x.pts) || (y.k - x.k) || (x.d - y.d) || (x.slot - y.slot));
  const best = rows.slice(0, 3);
  if (!best.length || !libs) return false;
  const ffa = isFfa(s);
  const spot = lineupSpot(ffa ? -1 : c.round[4]);
  if (!spot) return false;
  // screen order, left to right: 2nd, MVP, 3rd (the spots are MVP, then the camera's left, then its right)
  const order = [1, 0, 2];
  outro.temp = [];
  const cards = [];
  for (let n = 0; n < 3; n++) {
    const i = order[n];
    const p = best[i];
    if (!p) continue;
    const rec = s.soldiers[p.slot];
    const team = rec ? rec.team : (p.team === 1 ? 1 : 0);
    const sd = createSoldier(libs, { team, seed: rec ? rec.seed : 3, groundAt, world: () => stage.world });
    sd.setCensor(true);
    const wpn = WP_WIRE[p.wi];
    if (wpn) sd.setWeapon(wpn.id, null, p.me ? armoury.skinOf(wpn.id) : skinOfOther(p.name, wpn.id));
    const at = spot.feet[i];
    // facing the camera; the two at the sides turned in toward the middle
    const yaw = Math.atan2(-spot.fx, -spot.fz) + (i === 1 ? 0.22 : i === 2 ? -0.22 : 0);
    sd.root.visible = true;
    engine.scene.add(sd.root);
    outro.temp.push({ sd, x: at[0], y: at[1], z: at[2], yaw, mvp: i === 0, card: n });
    cards.push({ name: p.name, rank: p.rank, k: p.k, d: p.d, pts: p.pts, mvp: i === 0, me: p.me, team: ffa ? -1 : team, place: i });
  }
  // the camera eases in from a little further out, a little higher; the light from in front and above
  outro.cam0.set(spot.x + spot.fx * 5.6, spot.gy + 1.75, spot.z + spot.fz * 5.6);
  outro.cam1.set(spot.x + spot.fx * 4.5, spot.gy + 1.45, spot.z + spot.fz * 4.5);
  outro.look.set(spot.x, spot.gy + 1.05, spot.z);
  outro.key.set(spot.x + spot.fx * 2.4 + spot.sx * 0.9, spot.gy + 2.9, spot.z + spot.fz * 2.4 + spot.sz * 0.9);
  if (engine.lights.key) engine.lights.key(outro.key, 1.6);
  if (outroLayer) outroLayer.lineup(cards, ffa ? 'Best of the round' : 'Best of the round');
  poseLineup(0);
  return true;
}

const lineupState = { x: 0, y: 0, z: 0, yaw: 0, pitch: -0.04, speed: 0, moveYaw: 0, crouch: 0, aim: 0, sprint: false, lean: 0, onGround: true, alive: true };
const lineupFoot = new THREE.Vector3();
function poseLineup(dt) {
  const cam = engine.camera;
  const span = OUTRO_VOTE - OUTRO_LINEUP;
  const k = Math.min(1, Math.max(0, (outro.t - OUTRO_LINEUP) / span));
  const e = 1 - (1 - k) * (1 - k) * (1 - k);
  cam.position.lerpVectors(outro.cam0, outro.cam1, e);
  cam.up.set(0, 1, 0);
  cam.lookAt(outro.look);
  if (cam.fov !== 40) { cam.fov = 40; cam.updateProjectionMatrix(); }
  cam.updateMatrixWorld();
  const W = stageEl.clientWidth || 1;
  const H = stageEl.clientHeight || 1;
  // the cards stand in one row, at the height of the highest pair of knees (clear of the bottom bar)
  let row = 0.7 * H;
  for (const m of outro.temp) {
    lineupFoot.set(m.x, m.y + 0.45, m.z).project(cam);
    row = Math.min(row, (1 - lineupFoot.y) / 2 * H);
  }
  for (const m of outro.temp) {
    const st = lineupState;
    st.x = m.x; st.y = m.y; st.z = m.z;
    st.yaw = m.yaw;
    st.aim = m.mvp ? 0.35 : 0;
    m.sd.setState(st);
    m.sd.update(dt);
    if (outroLayer) {
      lineupFoot.set(m.x, m.y + 0.45, m.z).project(cam);
      outroLayer.place(m.card, (lineupFoot.x + 1) / 2 * W, row);
    }
  }
}

function stopLineup() {
  for (const m of outro.temp) m.sd.dispose();
  outro.temp.length = 0;
  if (engine && engine.lights.key) engine.lights.key(null);
  if (outroLayer) outroLayer.hideLineup();
}

function localRoom(mapId, local, seeded) {
  const o = {
    pool: mapId, local, username: MB.viewer().name,
    lagMs: seeded ? pNum('lag', 0) : 0, loss: seeded ? pNum('loss', 0) : 0, strict: seeded && params.strict === '1',
  };
  if (seeded && params.seed !== undefined) o.seed = pNum('seed', 1);
  return createLocalRoom(rules, o);
}

// The match behind the main menu: bots only, watched through the cameras.
function startFeed(mapId) {
  const id = MAPS[mapId] ? mapId : MAP_ORDER[0];
  const room = localRoom(id, { map: id, teamSize: FEED_TEAM[id] || 4, botSkill: 1, endless: true }, false);
  beginSession('feed', room, room, '');
  wantStage(id);
}

// The session plays a match the queue made.
function isMatch(s, m) {
  s.match = m;
  s.label = (m.rated ? 'Ranked' : 'Casual') + (m.mode === 'bomb' ? ', bomb ' + (m.rounds === 7 ? 'long' : 'short') : m.mode === 'ffa' ? ', free for all' : '') + ', first to ' + m.goal;
  deployInfo.mode = s.label;
  board.mode = s.label;
  if (m.rated) menu.toast('Ranked: everybody has 125% health and friendly fire is on.', 7000);
  menu.setLeaveCost(m.rated ? 'This is a ranked match. Leaving now counts as a loss and costs 28 RP.' : '');
}

// ---- the squad -------------------------------------------------------------------------------------------------------
const inSquad = () => !!(squad && squad.size > 1);
// Only the leader starts a match; the others are told so. True: go on.
function maySquad() {
  if (!inSquad() || squad.lead) return true;
  menu.toast('Your squad leader picks the match. Leave the squad to play on your own.', 4200);
  return false;
}
// A match against bots with the whole squad on one side: a room of the squad's own on the server, where bots hold every
// place the squad does not. The others' pages hear of it from the squad and follow.
async function startSquad(o) {
  if (!online || !online.available) { menu.toast('Squad matches work on the game\'s own page on mindblown.ai.', 4200); if (menu.screen === 'found') menu.show('play'); return; }
  menu.toast('Opening the match for the squad');
  const size = Math.max(o.teamSize | 0, o.mode === 'ffa' ? Math.ceil(squad.size / 2) : squad.size, 1);
  const ch = await online.squadRoom({ map: o.map, mode: o.mode, rounds: o.rounds, seats: size * 2, health: o.health, skill: o.skill, match: o.match || null });
  if (!ch && menu.screen === 'found') menu.show('play');
}
let following = false;
async function followLeader(g) {
  if (following || !online || !online.available || !g) return;
  const spec = parsePool(g.pool);
  if (!spec) return;
  squadUi.alert(null);
  if (spec.locked) {
    menu.show('join', { room: { pool: g.pool, title: 'Your squad\'s room', map: spec.map, mode: spec.mode, seats: spec.seats, people: 0, locked: true, bots: spec.bots, quick: false } });
    return;
  }
  following = true;
  menu.toast('Following your squad leader');
  try {
    if (ranked) ranked.cancel();
    await online.follow({ pool: g.pool, room: g.room, match: g.meta && ranked ? ranked.unpack(g.meta) : null });
  } finally { following = false; }
}
const leaderGo = () => { const n = squad && squad.now; return n && !squad.lead && n.go ? { pool: n.go.pool, room: n.go.room, meta: n.go.data } : null; };
const isFree = () => state === 'main' || state === 'lobby' || state === 'title' || !!(session && session.match && session.matchDone);
// the leader is in a match and this page is in the menus: one press joins
function tellSquad() {
  if (!squadUi) return;
  const g = state === 'main' && !following ? leaderGo() : null;
  const key = g ? squad.now.go.n : 0;
  if (key === tellSquad.key) return;
  tellSquad.key = key;
  squadUi.alert(g ? { text: squad.now.members[0].name + ' is in a match', yes: 'Join', fn: () => followLeader(leaderGo()) } : null);
}
function wireSquad() {
  let size = 1;
  squad.on((what, x) => {
    if (what === 'change') {
      if (squad.size !== size) {
        size = squad.size;
        if (ranked && ranked.now) { ranked.cancel(); menu.toast('The squad changed, so the search stopped. Start it again.', 3600); if (menu.screen === 'found') menu.show('play'); }
        if (session && session.kind === 'online') session.client.setSquad(squad.number);
      }
      tellSquad();
    } else if (what === 'go') {
      if (isFree()) followLeader(x);
      else menu.toast('Your squad leader started a match. Leave this one to join.', 5200);
    }
  });
  squad.start();
}

// A phone gives the match its whole screen, on its side, where the browser lets a page do that (Android): called from
// the tap that starts the match. Asked once: whoever leaves the full screen meant it.
let wholeAsked = false;
function wholeScreen() {
  if (!PHONE || wholeAsked) return;
  wholeAsked = true;
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation.lock('landscape')).catch(() => {});
    }
  } catch { /* the page stays as it is */ }
}

function startOffline(e) {
  wholeScreen();
  const id = MAPS[e.map] ? e.map : MAP_ORDER[0];
  const rounds = e.mode === 'bomb' ? (e.rounds === 7 || e.goal === 7 ? 7 : 4) : 0;
  const goal = rounds || (e.goal > 0 ? e.goal : 0);
  const mode = e.mode === 'ffa' || e.mode === 'bomb' ? e.mode : 'tdm';
  const health = [25, 50, 100, 125, 150, 200, 300, 0].includes(e.health) ? e.health : 100;
  const local = { map: id, mode, teamSize: e.teamSize, botSkill: e.botSkill, endless: goal === 0, health };
  if (rounds) local.rounds = rounds;
  else if (goal > 0) local.goal = goal;
  if (e.stand) local.bots = 'stand';
  const m = e.match || null;
  if (m) local.roster = m.roster;
  if (ranked) ranked.cancel();
  const room = localRoom(id, local, true);
  beginSession('offline', room, room, (rounds ? 'Bomb, ' + (rounds === 7 ? 'long, ' : 'short, ') : mode === 'ffa' ? 'Free for all, ' : '') + (goal > 0 ? (rounds ? 'first to ' : 'First to ') + goal : 'Endless')
    + (health === 0 ? ', headshots only' : health !== 100 ? ', ' + health + '% health' : ''));
  session.goal = goal;
  if (m) isMatch(session, m);
  wantStage(id);
  setState('deploy');
}

let joinPassword = '';
let joinPool = '';
function startOnline(channel, info) {
  wholeScreen();
  joinPassword = info && typeof info.password === 'string' ? info.password : '';
  joinPool = info && typeof info.pool === 'string' ? info.pool : '';
  if (ranked) ranked.cancel();
  beginSession('online', channel, null, info && info.mode === 'ffa' ? 'Online, free for all' : info && info.mode === 'bomb' ? 'Online, bomb' : 'Online');
  if (platform) platform.joined(info);
  const m = info && info.match;
  if (m && ranked) {
    isMatch(session, m);
    session.client.setCast(ranked.castOf(m));
  }
  if (squad && squad.lead && squad.now) squad.went({ pool: joinPool, room: channel.room && channel.room.name, meta: m && ranked ? ranked.pack(m) : null });
  joinPassword = '';
  joinPool = '';
  setState('deploy');
}

// Leaving by the person's own button: the run ends, an offline result goes to the board, the menu comes back.
function leaveMatch() {
  const s = session;
  if (s) s.closing = true;         // the channel's own 'close' is ours now, not a lost connection
  const gone = s && s.match && !s.matchDone ? closeMatch(s, true) : null;
  const pay = outro.on ? null : payMatch(s, true);
  if (s && s.kind !== 'feed') {
    endRun(s);                     // an offline result goes to its board from there (platform.runEnd)
    if (s.kills > 0 || s.deaths > 0) settings.addStats({ matches: 1 });
  }
  if (online && (!s || s.kind === 'online' || state === 'lobby')) online.leave();
  if (squad) squad.back();
  toMain('');
  if (gone) menu.toast('You left a ranked match. ' + gone.delta + ' RP.', 4200);
  else if (pay && pay.coins) menu.toast('You earned ' + pay.coins + ' coins.', 3200);
}

// The trip to Mindytown. From a match it first leaves the match as Leave match does (the round is paid, a ranked
// match costs its points), then frees the mouse and goes. A second press while the door closes does nothing.
let townTrip = 0;
function goTown(e) {
  if (performance.now() < townTrip) return;
  if (e && e.from === 'pause') leaveMatch();
  input.unlock();
  if (!MB.goTown()) { menu.toast('Mindytown opens when this game runs on mindblown.ai.', 3200); return; }
  townTrip = performance.now() + 6000;
}

function endRun(s) {
  if (!s.runOn) return;
  s.runOn = false;
  const seconds = Math.max(0, Math.round(time - s.runT0));
  settings.addStats({ secondsPlayed: seconds });
  MB.runEnd({ seconds, kills: s.runKills, deaths: s.runDeaths });
  const finished = !!(s.client && s.client.round && s.client.round[1] === 1);
  if (platform) platform.runEnd(s.kind, { seconds, kills: s.runKills, deaths: s.runDeaths, finished });
}

// Back to the main menu over a fresh feed, with a sentence when something went wrong.
function toMain(text) {
  const s = session;
  if (s && s.kind !== 'feed') endRun(s);
  input.unlock();
  startFeed(stage.want || settings.get('lastMap'));
  setState('main');
  if (text) menu.show('error', { text });
}

function onClose() {
  const s = session;
  if (!s || s.closing) return;
  console.warn('the room closed');
  toMain(s.kind === 'online' ? 'The connection to the room was lost.' : 'The match ended unexpectedly.');
}

function onRulesError(text) {
  const s = session;
  if (!s || s.closing) return;
  console.error('the rules stopped: ' + text);
  // the seat is not given back here (leaving is the person's own button): the socket is closed, no more
  if (s.kind === 'online') {
    s.closing = true;
    try { s.channel.close(); } catch { /* already closed */ }
  }
  toMain('The match stopped: ' + String(text).slice(0, 120));
}

// ---- states ------------------------------------------------------------------------------------------------------
function setState(next) {
  if (paused) unpause();       // the match went on behind the menu: a new round, a death
  if (state === 'drop' && next !== 'play' && stage.cctv) stage.cctv.cancelDrop();
  if (state === 'play' && next !== 'play') killFeedback.clear();
  state = next;
  cutNow = true;
  const body = next === 'play' || next === 'dead';
  if (hud) hud.setMode(HUD_OFF ? 'off' : body ? 'body' : (next === 'deploy' || next === 'drop' || next === 'watch') ? 'camera' : 'off');
  if (viewmodel && next !== 'play') viewmodel.setVisible(false);
  if (!body && weapons) weapons.cancel();
  if (next !== 'watch') spectEnd();
  if (next === 'main') { menu.show('main'); }
  else if (next === 'title') menu.show('title');
  else if (next === 'lobby') menu.show('lobby');
  else if (next === 'deploy') {
    input.unlock();
    director.manual = false;
    director.cutT = 99;
    director.told = -2;
    deployInfo.camIndex = stage.cctv ? stage.cctv.index : 0;
    deployInfo.camCount = stage.cctv ? stage.cctv.count : 1;
    deployInfo.map = board.map;
    // the wait as the room has it NOW: the figure kept here is as old as the death
    const self = session ? session.client.self : null;
    deployInfo.respawnMs = self && self.rt > 0 ? self.rt : 0;
    if (session) session.rt = deployInfo.respawnMs;
    menu.show('deploy', deployInfo);
  } else if (next === 'roundend') {
    input.unlock();
    if (outroLayer) outroLayer.bars(false);
    fillBoard();
    showRoundEnd();
    menu.setScore(board);
    outro.voteTold = '';
    if (session && !session.match) tellVote(session.client);
  } else if (next === 'outro') {
    // the round's best three in a line: the picture is the show, nothing over it but the cards
    input.unlock();
    if (menu.screen) menu.hide();
  } else if (next === 'watch') {
    if (menu.screen) menu.hide();
    director.manual = false;
    director.cutT = 99;
    director.told = -2;
  } else if (next === 'drop' || next === 'play' || next === 'dead') {
    if (menu.screen) menu.hide();
  }
}

// A matchmade match ends on its own screen (the rank, and back into the queue); every other one on the vote.
function showRoundEnd() {
  const s = session;
  if (s && s.match && ranked && ranked.last) {
    const r = outro.result || { kind: 'over', title: 'Round over', sub: '' };
    rankedScreens.setResult({ kind: r.kind, title: r.title, sub: r.sub, board });
    menu.show('after');
  } else menu.show('roundend', board);
}

function pause() {
  const s = session;
  if (paused || !s || s.kind === 'feed') return;
  paused = true;
  hud.clearKills();
  document.body.classList.add('is-paused');
  // Ranked, Casual and online rooms go on behind the menu, as they do for everybody else in them
  stopped = !!s.room && !s.match && s.kind !== 'online';
  if (stopped) { s.room.pause(); MB.runPause(); }
  input.unlock();
  weapons.cancel();
  PAUSE_DATA.online = !stopped;
  PAUSE_DATA.kit = kitNow(s);
  menu.show('pause', PAUSE_DATA);
}

function unpause() {
  if (!paused) return;
  paused = false;
  document.body.classList.remove('is-paused');
  const s = session;
  if (stopped && s && s.room) { s.room.resume(); MB.runResume(); }
  stopped = false;
}

// Bomb: whether the loadout may be changed now, for the pause menu: { ok, note }, or null where the menu has no such entry.
function kitNow(s) {
  if (!isBomb(s) || (state !== 'play' && state !== 'watch' && state !== 'dead')) return null;
  if (state !== 'play' || !player.alive || s.client.round[1] !== 0) return { ok: false, note: 'Opens again at your spawn point when the next round starts.' };
  const far = Math.hypot(player.body.x - s.spawn.x, player.body.z - s.spawn.z);
  if (far <= KIT_NEAR) return { ok: true, note: 'You are at your spawn point' };
  return { ok: false, note: 'Go back to your spawn point, within ' + KIT_NEAR + ' m. You are ' + Math.ceil(far) + ' m away.' };
}

function openKit() {
  const s = session;
  if (!paused || !s) return;
  PAUSE_DATA.kit = kitNow(s);
  if (!PAUSE_DATA.kit || !PAUSE_DATA.kit.ok) { menu.show('pause', PAUSE_DATA); return; }
  const self = s.client.self;
  menu.show('deploy', Object.assign({}, deployInfo, { edit: true, canPlay: true, respawnMs: 0, supply: self && self.su > 0 ? self.su : deployInfo.supply }));
}

// What was chosen there. The room puts it on at once; stay: back to the pause menu instead of into the match.
function onKit(e) {
  const s = session;
  if (!paused || !s) return;
  s.lo = armoury.allowed(loadoutArray(e));
  s.client.setLoadout(s.lo);
  if (!e.stay) { resume(); return; }
  PAUSE_DATA.kit = kitNow(s);
  menu.show('pause', PAUSE_DATA);
}

function resume() {
  if (!paused) return;
  unpause();
  if (state === 'deploy') menu.show('deploy', deployInfo);
  else if (state === 'roundend') showRoundEnd();
  else {
    menu.hide();
    input.lock();
  }
}

// ---- the person's own actor: Play, the drop, corrections, death ---------------------------------------------------
function onDeployPressed(e) {
  const s = session;
  if (!s || s.kind === 'feed') return;
  input.lock();                    // inside the click: the pointer lock wants the gesture, the drop takes 3 s
  s.lo = armoury.allowed(loadoutArray(e));      // only what is owned (the menu has seen to it already)
  s.client.setLoadout(s.lo);
  s.client.deploy();
  s.deployPending = true;
}

function onSpawn(sp) {
  const s = session;
  if (!s || s.kind === 'feed') return;
  s.spawn.x = sp.x; s.spawn.y = sp.y; s.spawn.z = sp.z; s.spawn.yaw = sp.yaw || 0;
  s.pendingSpawn = true;
  // contract 2: a later spawn carries the on-ground flag from its first alive tick; the first one drops in
  const a = s.client.me >= 0 ? s.client.actors[s.client.me] : null;
  s.spawnAir = !!a && !a.ground;
}

function beginDrop() {
  const s = session;
  const c = s.client;
  const sp = s.spawn;
  s.pendingSpawn = false;
  s.deployPending = false;
  s.myTeam = c.me >= 0 && c.me >= c.teamSize ? 1 : 0;
  vmTeam = s.myTeam;
  viewmodel.setTeam(vmTeam);
  weapons.bind(c, stage.world, s.soldiers, s.myTeam);
  weapons.setLoadout(c.self && c.self.lo ? c.self.lo : s.lo);
  weapons.reset(c.self ? c.self.am : null);
  player.setWorld(stage.world);
  player.spawn(sp.x, sp.y, sp.z, sp.yaw);
  bodycam.reset(player.view(view));
  hurtNow = 0;
  // the drop from above only on the seat's first spawn of the match; every later one starts on the ground
  if (s.dropDone && !s.spawnAir) {
    setState('drop');
    onDropEnd();
    return;
  }
  s.dropDone = true;
  stage.cctv.startDrop(sp, EYE_H, bodycam.fovH);
  setState('drop');
  play('respawn_drop', 0.9);
}

function onDropEnd() {
  const s = session;
  if (state !== 'drop' || !s) return;
  const sp = s.spawn;
  player.spawn(sp.x, sp.y, sp.z, sp.yaw);
  bodycam.reset(player.view(view));
  setState('play');
  if (!s.runOn) {
    s.runOn = true;
    s.runT0 = time;
    s.runKills = 0;
    s.runDeaths = 0;
    MB.runStart();
    if (platform) platform.runStart(s.kind);
  }
  if (!input.locked) input.lock();
}

function onFix(p) {
  if (state !== 'play' && state !== 'dead') return;
  const b = player.body;
  b.x = p.x; b.y = p.y; b.z = p.z;
  b.vx = 0; b.vy = 0; b.vz = 0;
  bodycam.reset(player.view(view));
}

function die(dirX, dirZ) {
  const s = session;
  if (state !== 'play' || !s) return;
  hud.clearHurts();
  hurtSide = 0;
  player.kill(dirX, dirZ);
  input.release();
  deadT = 0;
  s.deaths++;
  s.runDeaths++;
  if (platform) platform.death();
  settings.addStats({ deaths: 1 });
  setState('dead');
  play('death', 0.9);
}

// ---- what the room says happened (docs/PROTOCOL.md, events) --------------------------------------------------------
function onEvent(e) {
  const s = session;
  if (!s) return;
  const c = s.client;
  const me = c.me;
  const kind = e[1];
  const feed = s.kind === 'feed';
  if (voices && !feed) voices.onEvent(e);
  if (kind === 1) {
    const slot = e[2];
    director.firedAt[slot & 15] = time;
    if (!stageReady()) return;
    const w = WP_WIRE[e[3]] || WP_WIRE[0];
    if (e[12] !== 1 && mapDots[slot]) mapDots[slot].at = time;      // heard by everybody: on the plan for a moment
    const rec = s.soldiers[slot];
    v3a.set(e[4], e[5], e[6]);
    v3b.set(e[7], e[8], e[9]);
    v3c.subVectors(v3b, v3a);
    const len = v3c.length();
    if (len > 1e-4) v3c.multiplyScalar(1 / len); else v3c.set(0, 0, -1);
    if (rec && rec.shown && rec.alive) {
      rec.soldier.fire();
      rec.soldier.muzzlePos(v3d);
    } else {
      v3d.copy(v3a).addScaledVector(v3c, 0.5);
    }
    // e[12] 1: the shooter's suppressor (no flash, a muffled report)
    const suppressed = e[12] === 1;
    if (!suppressed) fx.muzzle(v3d, v3c, FX_CLASS[w.snd] || 'rifle', false, e[12] === 2);
    fx.tracer(v3d, v3b, false);
    fx.through(v3a, v3b, w.pen);   // the holes it left in thin bodywork on its way
    shotThroughFallen(v3a, v3b);
    if (e[10] === 1) {
      // the surface's normal: one short ray into the place the room says the bullet stopped
      const world = stage.world;
      if (rayWorld(world, e[7] - v3c.x * 0.35, e[8] - v3c.y * 0.35, e[9] - v3c.z * 0.35, v3c.x, v3c.y, v3c.z, 0.7, rayHit, RAY_BULLET)) {
        v3d.set(rayHit.nx, rayHit.ny, rayHit.nz);
      } else {
        v3d.copy(v3c).negate();
      }
      fx.impact(v3b, v3d, e[11]);
      SND_AT.pos[0] = e[7]; SND_AT.pos[1] = e[8]; SND_AT.pos[2] = e[9];
      SND_AT.vol = 0.6; SND_AT.pitch = 1; SND_AT.delay = 0; SND_AT.occ = 0;
      audio.impact(SURF_IMPACT[e[11]] || 'concrete', SND_AT);
    } else if (e[10] === 2) {
      bodyBlood(-1, v3b, v3c);
    }
    const dx = e[4] - listenPos[0];
    const dy = e[5] - listenPos[1];
    const dz = e[6] - listenPos[2];
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    SHOT_AT.pos[0] = e[4]; SHOT_AT.pos[1] = e[5]; SHOT_AT.pos[2] = e[6];
    SHOT_AT.dist = dist;
    SHOT_AT.occ = dist > 3 && !losClear(stage.world, listenPos[0], listenPos[1], listenPos[2], e[4], e[5], e[6]) ? 0.6 : 0;
    SHOT_AT.vol = feed ? 0.5 : 1;
    SHOT_AT.pitch = w.pitch * (0.96 + Math.random() * 0.08);
    SHOT_AT.suppressed = suppressed;
    audio.gunshot(w.snd, SHOT_AT);
    // a bullet that went past the head
    if (state === 'play' && len > 2) {
      const along = -(dx * v3c.x + dy * v3c.y + dz * v3c.z);
      if (along > 1 && along < len) {
        const px = e[4] + v3c.x * along - listenPos[0];
        const py = e[5] + v3c.y * along - listenPos[1];
        const pz = e[6] + v3c.z * along - listenPos[2];
        if (px * px + py * py + pz * pz < WHIZ_NEAR * WHIZ_NEAR) playAt('whiz', listenPos[0] + px, listenPos[1] + py, listenPos[2] + pz, 0.9, along / 343);
      }
    }
    return;
  }
  if (kind === 11) {
    // a surveillance camera was shot out
    const cam = stageReady() && stage.def.cams[e[2]];
    if (!cam) return;
    v3a.set(cam.p[0], cam.p[1], cam.p[2]);
    v3b.set(-Math.sin(cam.yaw), 0.2, -Math.cos(cam.yaw)).normalize();
    for (let k = 0; k < 4; k++) fx.impact(v3a, v3b, SURF_METAL);
    playAt('glass_break', cam.p[0], cam.p[1], cam.p[2], 1);
    if (e[3] === me && me >= 0) hud.message((cam.name || 'Camera ' + (e[2] + 1)) + ' disabled', 1600);
    return;
  }
  if (feed && kind !== 3) return;
  if (kind === 9 && !feed && me >= 0 && e[3] === me) { if (e[2] === 1) s.plants = (s.plants | 0) + 1; else if (e[2] === 2) s.defuses = (s.defuses | 0) + 1; }
  if (kind === 10 && (e[2] === 0 || e[2] === 3)) killFeedback.clear();
  if (kind === 10 && e[2] === 0 && c.bm) { if (s.bmAt >= 0 && s.bmAt !== c.bm[3]) cleanField(s); s.bmAt = c.bm[3]; }     // the sides changed over
  if (kind === 9 || kind === 10) { if (bomb && isBomb(s)) { if (c.bm) bomb.set(c.bm, Object.assign(bombCtx, { me, team: me >= 0 && me >= c.teamSize ? 1 : 0, actors: c.actors })); bomb.event(e); } return; }
  if (kind === 12) {
    // a team kill: the one who did it is warned, and from the last warning on their rounds come back
    if (e[2] === me && me >= 0) {
      s.ffQuiet = time + 4.5;
      hud.message(e[3] >= e[4] ? 'Reverse fire is on: rounds at your own side now hit you'
        : (e[3] === e[4] - 1 ? 'Team kill. Last warning: the next one turns your rounds on you' : 'Team kill. Check who you shoot at'), 4500, true);
      play('hit', 0.7);
    }
    return;
  }
  if (kind === 2) {
    const attacker = e[2];
    const victim = e[3];
    const dmg = e[4];
    const own = !isFfa(s) && attacker !== victim && c.actors[attacker] && c.actors[victim] && c.actors[attacker].team === c.actors[victim].team;
    if (attacker === me && me >= 0 && state === 'play' && (own || attacker === victim) && !(time < s.ffQuiet)) {
      s.ffQuiet = time + 1.2;
      hud.message(own ? 'Hold fire: ' + c.nameOf(victim) + ' is on your side' : 'Reverse fire: you shot at your own side', 1500, true);
    }
    if (victim === me && (state === 'play' || state === 'dead')) {
      const a = attacker === victim ? null : c.actors[attacker];
      let fromYaw;
      let rel = 0;
      if (a) {
        const b = player.body;
        fromYaw = Math.atan2(-(a.x - b.x), -(a.z - b.z));
        rel = wrapPi(player.yaw - fromYaw);
      }
      bodycam.onHit(fromYaw, dmg);
      // where it came from: an arc round the dot that follows the shooter, and the picture's edge on that side
      if (settings.get('hitDirection')) hud.hurt(rel, dmg, a ? attacker : -1);
      if (settings.get('hurtEdges')) {
        hurtNow = Math.min(1, hurtNow + 0.3 + dmg / 55);
        hurtSide = Math.min(1, hurtSide + 0.55 + dmg / 60);
        hurtFrom = a ? attacker : -1;
        hurtDir[0] = Math.sin(rel);
        hurtDir[1] = Math.cos(rel);
      }
      play('hit', 0.9);
      input.rumble(0.6, 0.3, 120);
    } else if (attacker === me && me >= 0 && state === 'play' && !own) {
      // hit markers (on by default): white a hit, yellow the head, red a kill (a killing head shot is red too);
      // e[5] zone (0 head), e[6] health left
      const hm = settings.get('hitMarkers');
      if (hm !== 'off') hud.marker(e[6] <= 0 ? 'kill' : e[5] === 0 ? 'head' : 'hit', 0);
    }
    return;
  }
  if (kind === 3) {
    const killer = e[2];
    const victim = e[3];
    const ka = killer >= 0 ? c.actors[killer] : null;
    const va = c.actors[victim];
    let dx = 0;
    let dz = 0;
    if (ka && va) { dx = va.x - ka.x; dz = va.z - ka.z; }
    // nobody's kill in the bomb mode: the bomb's
    const blown = killer < 0 && isBomb(s) && c.bm;
    const own = !isFfa(s) && ka && va && ka.team === va.team;      // a team kill, or their own round come back
    if (blown && va) { dx = va.x - c.bm[5]; dz = va.z - c.bm[7]; }
    const rec = s.soldiers[victim];
    if (rec && rec.alive) {
      rec.alive = false;
      rec.latch = 0.6;
      rec.killX = dx;
      rec.killZ = dz;
      rec.soldier.die(dx, dz, blown ? 2.6 : e[5] ? 1.4 : 1);
    }
    if (feed) return;
    feedEntry.killer = killer >= 0 ? c.nameOf(killer) : '';
    feedEntry.victim = c.nameOf(victim);
    feedEntry.weapon = WP_WIRE[e[4]] ? WP_WIRE[e[4]].name : '';
    feedEntry.how = blown ? 'Caught in the blast' : killer >= 0 && killer === victim ? 'Reverse fire' : '';
    if (own && killer !== victim) feedEntry.weapon = 'Team kill';
    feedEntry.headshot = !!e[5];
    // in ffa nobody is a friend: every name but the viewer's own shows in the enemy colour
    feedEntry.killerTeam = isFfa(s) ? -1 : ka ? ka.team : 0;
    feedEntry.victimTeam = isFfa(s) ? -1 : va ? va.team : 0;
    feedEntry.mine = killer === me && me >= 0 ? 'killer' : victim === me && me >= 0 ? 'victim' : false;
    hud.feed(feedEntry);
    if (killer === me && me >= 0 && victim !== me && !own) {
      if (state === 'play' && !paused && !outro.on) killFeedback.kill(c.time, feedEntry.victim, !!e[5]);
      s.kills++;
      s.killed = (s.killed | 0) + 1;      // since the last pay
      if (e[5]) s.heads = (s.heads | 0) + 1;
      s.runKills++;
      if (platform) platform.kill(!!e[5]);
      settings.addStats(e[5] ? { kills: 1, headshots: 1 } : { kills: 1 });
    }
    if (victim === me && me >= 0) {
      die(dx, dz);
    }
    return;
  }
  if (kind === 5) {
    killFeedback.clear();
    if (e[2] !== 1) cleanField(s);
    if (e[2] === 1) play('round_end', 0.8); else play('round_start', 0.8);
    return;
  }
  if (kind === 6 || kind === 7) {
    const seated = (s.channel.room && s.channel.room.seated) || [];
    let name = '';
    for (let i = 0; i < seated.length; i++) if (seated[i].seat === e[3]) name = seated[i].username || '';
    if (e[2] !== me) hud.message((name || 'Guest ' + e[3]) + (kind === 6 ? ' joined' : ' left'), 2200);
    return;
  }
  if (kind === 8) {
    const slot = e[2];
    if (slot === me) return;
    const rec = s.soldiers[slot];
    const a = c.actors[slot];
    if (!rec || !rec.shown || !a) return;
    const w = WP_WIRE[a.wi] || WP_WIRE[0];
    rec.soldier.reload(w.reload);
    playAt('mag_out', a.x, a.y + 1.2, a.z, 0.8, w.reload * 0.12);
    playAt('mag_in', a.x, a.y + 1.2, a.z, 0.8, w.reloadAt);
  }
}

// ---- the director of the surveillance cameras -----------------------------------------------------------------------
function camSees(cam, a) {
  const w = stage.world;
  return losClear(w, cam.p[0], cam.p[1], cam.p[2], a.x, a.y + CHEST, a.z) || losClear(w, cam.p[0], cam.p[1], cam.p[2], a.x, a.y + 1.6, a.z);
}

// Picks who to watch and from which mount (deploy spec 5.5). onlyCam >= 0: from that mount or not at all.
function pickShot(onlyCam) {
  const c = session.client;
  const list = c.actors;
  const cams = stage.def.cams;
  const d = director;
  const n = Math.min(list.length, 16);
  const m = Math.min(cams.length, 64);
  if (!m) return false;
  let any = false;
  for (let i = 0; i < n; i++) {
    const a = list[i];
    if (!a.alive || a.empty || i === c.me) { d.score[i] = -1e9; continue; }
    any = true;
    // a fight (or one about to start) first; a runner over somebody standing; a little chance; not the same face
    d.score[i] = fightOf(i, true) * 1.6 + (a.speed > 1 ? 0.4 : 0) + Math.random() * 0.8 - (i === d.subject ? 1.5 : 0);
  }
  if (!any) return false;
  d.tried.fill(0);
  for (let attempt = 0; attempt < DIR_TRIES; attempt++) {
    let best = -1e8;
    let bi = -1;
    let bc = -1;
    for (let i = 0; i < n; i++) {
      if (d.score[i] < -1e8) continue;
      const a = list[i];
      for (let k = 0; k < m; k++) {
        if ((onlyCam >= 0 && k !== onlyCam) || camOff(k)) continue;
        if (d.tried[i * 64 + k]) continue;
        const cam = cams[k];
        const tx = a.x - cam.p[0];
        const ty = a.y + CHEST - cam.p[1];
        const tz = a.z - cam.p[2];
        const far = Math.sqrt(tx * tx + ty * ty + tz * tz);
        const flat = Math.sqrt(tx * tx + tz * tz) || 1;
        if (far < DIR_NEAR[0] || far > DIR_NEAR[1] || (-Math.sin(cam.yaw) * tx - Math.cos(cam.yaw) * tz) / flat < 0.12) { d.tried[i * 64 + k] = 1; continue; }
        const sc = d.score[i] + (1 - Math.abs(far - DIR_BEST) / 32) * 2.2 + (time - d.lastUsed[k] < DIR_REST ? -3.2 : 0)
          + (k === stage.cctv.index && onlyCam < 0 ? -2 : 0);
        if (sc > best) { best = sc; bi = i; bc = k; }
      }
    }
    if (bi < 0) return false;
    d.tried[bi * 64 + bc] = 1;
    if (!camSees(cams[bc], list[bi])) continue;
    d.lastUsed[bc] = time;
    if (bc !== stage.cctv.index) stage.cctv.set(bc);
    d.subject = bi;
    d.cutT = 0;
    d.downFor = 0;
    d.lostFor = 0;
    followSubject();
    stage.cctv.lookAt(d.target);
    cutNow = true;
    return true;
  }
  return false;
}

function followSubject() {
  const d = director;
  const a = session.client.actors[d.subject];
  if (!a) return;
  d.target.x = a.x;
  d.target.y = a.y + (a.crouch ? 0.9 : CHEST);
  d.target.z = a.z;
  d.target.vx = a.vx;
  d.target.vz = a.vz;
}

// who was just hit: their health fell since the last frame
function noteHurt() {
  const d = director;
  const list = session.client.actors;
  for (let i = 0; i < list.length && i < 16; i++) {
    const hp = list[i].alive ? list[i].hp : 100;
    if (hp < d.hp[i] - 0.5) d.hurtAt[i] = time;
    d.hp[i] = hp;
  }
}

function updateDirector(dt) {
  const d = director;
  const cctv = stage.cctv;
  if (!session || !cctv || !stageReady() || HOLD_CAM > 0) return;
  const list = session.client.actors;
  d.cutT += dt;
  d.checkT -= dt;
  noteHurt();
  if (d.checkT <= 0) {
    d.checkT = DIR_CHECK;
    const a = d.subject >= 0 ? list[d.subject] : null;
    if (!a) {
      d.retryT -= DIR_CHECK;
      if (d.retryT <= 0) {
        d.retryT = 1;
        if (!pickShot(d.manual ? cctv.index : -1) && d.subject !== -1) { d.subject = -1; cctv.lookAt(null); }
      }
    } else {
      // a fight somewhere else: somebody firing or hit just now
      let anyFight = false;
      for (let i = 0; i < list.length && i < 16; i++) {
        if (i !== d.subject && list[i].alive && (time - d.firedAt[i] < 1.2 || time - d.hurtAt[i] < 1.2)) anyFight = true;
      }
      // the subject's own fight holds the shot as long as it lasts (to DIR_HOLD); a calm subject gives way quickly
      const fight = fightOf(d.subject, true);
      const busy = fight > 1.5;
      d.downFor = a.alive ? 0 : d.downFor + DIR_CHECK;
      const cam = stage.def.cams[cctv.index];
      d.lostFor = d.downFor > 0 || camSees(cam, a) ? 0 : d.lostFor + DIR_CHECK;
      const dx = a.x - cam.p[0];
      const dz = a.z - cam.p[2];
      const force = camOff(cctv.index) || d.downFor > DIR_DOWN || d.lostFor > DIR_LOST || dx * dx + dz * dz > DIR_FAR * DIR_FAR;
      const cut = force || (!d.manual && (d.cutT > (busy ? DIR_HOLD : DIR_CALM) || (!busy && anyFight && d.cutT > DIR_ELSEWHERE)));
      if (cut && !pickShot(d.manual ? cctv.index : -1)) {
        if (force) { d.subject = -1; d.retryT = 1; cctv.lookAt(null); }
        else d.cutT = Math.max(d.cutT - 1, 0);
      }
    }
  }
  // a dead subject is not followed: the look holds where they fell
  if (d.subject >= 0 && d.downFor <= 0) followSubject();
}

function switchCam(step) {
  const cctv = stage.cctv;
  if (!cctv) return;
  // past the ones that were shot out, unless none is left
  for (let k = 0; k < cctv.count; k++) { if (step > 0) cctv.next(); else cctv.prev(); if (!camOff(cctv.index)) break; }
  director.manual = true;
  director.subject = -1;
  director.retryT = 0;
  director.checkT = 0;
  cctv.lookAt(null);
  cutNow = true;
  play('cam_switch', 0.8);
}

// ---- the display's data ------------------------------------------------------------------------------------------
// The badge beside a name: what the room says, and our own from the profile (the room has it a moment later).
function rankOfSlot(s, i) {
  if (i === s.client.me && ranked) return ranked.me().shown;
  const a = s.client.actors[i];
  return a ? a.rank | 0 : 0;
}

function fillBoard() {
  const s = session;
  if (!s) return;
  const c = s.client;
  const list = c.actors;
  const ts = c.teamSize;
  for (let t = 0; t < 2; t++) {
    const rows = board.teams[t].rows;
    rows.length = 0;
    board.teams[t].score = c.score[t] || 0;
    for (let i = t * ts; i < (t + 1) * ts && i < list.length && i < 16; i++) {
      const a = list[i];
      if (a.empty) continue;          // a room with bots off: nobody plays this place
      const r = rowPool[i];
      r.name = a.name || ('Soldier ' + (i + 1));
      r.k = a.k; r.d = a.d; r.pts = a.pts;
      r.me = i === c.me;
      r.rank = rankOfSlot(s, i);
      r.bot = a.bot;
      r.dead = !a.alive;
      rows.push(r);
    }
  }
  const rd = c.round;
  board.winner = rd[1] === 1 && rd[4] >= 0 ? rd[4] : null;
  board.ffa = isFfa(s);
  board.mode = board.ffa ? 'FREE FOR ALL' : isBomb(s) ? 'BOMB, FIRST TO ' + c.round[3] : 'TEAM DEATHMATCH';
  board.winnerName = '';
  board.winnerMe = false;
  if (board.ffa) {
    // one list, best first: score[0] is my kills and score[1] the leader's; the winner is a slot, not a team
    const rows = board.teams[0].rows;
    rows.length = 0;
    board.teams[1].rows.length = 0;
    let mine = 0;
    let lead = 0;
    for (let i = 0; i < list.length && i < 16; i++) {
      const a = list[i];
      if (a.empty) continue;
      const r = rowPool[i];
      r.name = a.name || ('Soldier ' + (i + 1));
      r.k = a.k; r.d = a.d; r.pts = a.pts;
      r.me = i === c.me;
      r.rank = rankOfSlot(s, i);
      r.bot = a.bot;
      r.dead = !a.alive;
      rows.push(r);
      if (r.me) mine = a.k | 0;
      else if ((a.k | 0) > lead) lead = a.k | 0;   // the best of everybody else: when I lead, the runner-up
    }
    rows.sort((x, y) => (y.pts - x.pts) || (y.k - x.k));
    board.teams[0].score = mine;
    board.teams[1].score = lead;
    if (board.winner !== null) {
      const w = list[board.winner];
      board.winnerName = (w && w.name) || '';
      board.winnerMe = board.winner === c.me;
      board.winner = null;
    }
  }
  board.nextInMs = rd[1] === 1 ? Math.max(0, rd[2]) : 0;
  board.msLeft = rd[1] === 0 ? (isBomb(s) && c.bm ? c.bm[1] : rd[2]) : -1;
}

// contract 1: the view's top level carries md (0 tdm, 1 ffa). The client keeps no copy, so the raw tick is read.
function isFfa(s) {
  if (!s || !s.client) return false;
  if (!s.mdHook) {
    s.mdHook = true;
    s.client.on('tick', (t) => { if (t && t.view && t.view.md !== undefined) s.md = t.view.md | 0; });
  }
  return s.md === 1 || s.client.md === 1;
}

// A point of the world as CSS pixels of the shown (lens-bent) picture; false behind the camera.
function screenOf(p, cam, out) {
  v3b.copy(p).project(cam);
  if (v3b.z > 1 || v3b.z < -1) return false;
  uvA.x = v3b.x * 0.5 + 0.5;
  uvA.y = v3b.y * 0.5 + 0.5;
  engine.post.warp(uvA, uvB);
  out.x = uvB.x * viewW;
  out.y = (1 - uvB.y) * viewH;
  return true;
}
const tagFoot = { x: 0, y: 0 };
const tagHead = { x: 0, y: 0 };

// Friendlies (tdm only) get the bodycam overlay's thin green box, feet to head, with the name over it. A box
// behind a wall stays, faded. In ffa nobody is a friend and nobody gets one.
function updateTags() {
  tagList.length = 0;
  const s = session;
  if (state !== 'play' || paused || !s || !player.alive || HUD_OFF || isFfa(s)) { hud.tags(tagList); return; }
  const cam = engine.camera;
  const world = stage.world;
  const c = s.client;
  let n = 0;
  for (let i = 0; i < s.soldiers.length && n < tagPool.length; i++) {
    const rec = s.soldiers[i];
    if (!rec || i === c.me || !rec.alive || !rec.shown) continue;
    const mate = rec.team === s.myTeam;
    if (!mate && !ENEMY_TAGS) continue;
    rec.soldier.headPos(v3a);
    const dist = v3a.distanceTo(cam.position);
    if (dist > TAG_RANGE) continue;
    const a = c.actors[i];
    if ((frameNo + i) % 6 === 0 || rec.tagSeen === undefined) {
      rec.tagSeen = losClear(world, cam.position.x, cam.position.y, cam.position.z, v3a.x, v3a.y, v3a.z)
        || losClear(world, cam.position.x, cam.position.y, cam.position.z, a.x, a.y + CHEST, a.z);
    }
    v3a.y += 0.14;                          // the top of the helmet
    if (!screenOf(v3a, cam, tagHead)) continue;
    v3a.copy(rec.soldier.root.position);
    if (!screenOf(v3a, cam, tagFoot)) continue;
    const h = Math.max(tagFoot.y - tagHead.y, 6);
    const w = Math.max(h * (a.crouch ? 0.6 : 0.37), 5);
    const cx = (tagFoot.x + tagHead.x) / 2;
    if (cx + w / 2 < 0 || cx - w / 2 > viewW || tagFoot.y < 0 || tagHead.y > viewH) continue;
    const t = tagPool[n++];
    t.x = cx;
    t.y = tagHead.y;
    t.rank = a.rank | 0;
    t.bx = cx - w / 2;
    t.by = tagHead.y;
    t.bw = w;
    t.bh = h;
    t.seen = !!rec.tagSeen;
    t.name = rec.name + (bomb && bomb.state.on && bomb.state.carrier === i ? '  [CHARGE]' : '');
    t.team = rec.team;
    t.dist = dist;
    t.hp = a.hp;
    t.mate = mate;
    tagList.push(t);
  }
  hud.tags(tagList);
}

const aimProbe = new THREE.Vector3();
function updateHud(dt) {
  const s = session;
  const h = hudState;
  const c = s ? s.client : null;
  const self = c ? c.self : null;
  h.dead = state === 'dead';
  if (self) {
    h.hp = self.hp;
    h.armour = Math.ceil((self.ar || 0) / 100);
    h.supply = self.su || 0;
    h.respawnMs = self.rt || 0;
  }
  if (c) {
    h.scoreA = c.score[0] || 0;
    h.scoreB = c.score[1] || 0;
    h.myTeam = s.myTeam;
    h.msLeft = c.round[1] === 0 ? (bomb && bomb.state.on ? bomb.state.left : c.round[2]) : -1;
    h.goal = c.round[3] || 0;
    // ffa: the score is the viewer's kills against the best of everybody else
    h.ffa = isFfa(s);
    if (h.ffa) {
      let lead = 0;
      for (let i = 0; i < c.actors.length; i++) if (i !== c.me && !c.actors[i].empty) lead = Math.max(lead, c.actors[i].k | 0);
      h.ffaMine = c.me >= 0 && c.actors[c.me] ? c.actors[c.me].k | 0 : 0;
      h.ffaLead = lead;
    }
    weapons.setFfa(h.ffa);
  }
  h.clip = weapons.clip;
  // the rounds carried are never used up (sim/weapons.js): an infinity sign, not a number that never moves
  h.reserve = weapons.reserve >= 0 ? Infinity : weapons.reserve;
  h.weapon = weapons.name;
  h.fireMode = weapons.fireMode;
  h.reloading = weapons.reloading;
  h.stance = player.flags.crouched ? 'crouch' : 'stand';
  h.ads = player.aim > 0.5;
  h.fps = settings.get('showFps') ? engine.stats.fps : 0;
  // the hit marks stand where the rounds go: on the sight's dot while aiming (it moves with the kick)
  if (state === 'play' && player.aim > 0.05 && viewmodel.aimWorld) {
    const cam = engine.camera;
    viewmodel.aimWorld(aimProbe);
    aimProbe.multiplyScalar(40).add(cam.position).project(cam);
    hud.aimPoint((aimProbe.x + 1) / 2 * hudEl.clientWidth, (1 - aimProbe.y) / 2 * hudEl.clientHeight);
  } else {
    hud.aimPoint(NaN, NaN);
  }
  hud.update(dt, h);
  updateMap(dt);

  // the Tab board
  const want = state === 'play' && !paused && input.locked && !!frameSnap && !!frameSnap.score;
  if (want && (!boardOn || time > boardAt)) {
    boardAt = time + 0.25;
    fillBoard();
    hud.board(true, board);
  } else if (!want && boardOn) {
    hud.board(false, board);
  }
  boardOn = want;
}

// What the deploy screen and the score plate show, told only when it changed.
function updateMenuData(dt) {
  const s = session;
  if (!s) return;
  const c = s.client;
  const self = c.self;
  const feed = s.kind === 'feed';
  // the slate of the camera in use: its number, and who it follows
  const cctv = stage.cctv;
  if (cctv && state !== 'play' && state !== 'dead' && state !== 'drop' && (director.told !== director.subject || director.toldCam !== cctv.index)) {
    director.told = director.subject;
    director.toldCam = cctv.index;
    const a = director.subject >= 0 ? c.actors[director.subject] : null;
    deployInfo.camName = a && a.name ? 'following ' + a.name : '';
    deployInfo.camIndex = cctv.index;
    deployInfo.camCount = cctv.count;
    deployPart.camName = deployInfo.camName;
    deployPart.camIndex = cctv.index;
    deployPart.camCount = cctv.count;
    menu.setDeploy(deployPart);
    delete deployPart.camName; delete deployPart.camIndex; delete deployPart.camCount;
  }
  if (!feed) {
    const can = c.ready && stageReady() && c.me >= 0 && c.round[1] === 0 && !s.deployPending;
    if (can !== deployInfo.canPlay) { deployInfo.canPlay = can; deployPart.canPlay = can; menu.setDeploy(deployPart); delete deployPart.canPlay; }
    // a room with bots off and too few people: the deploy screen says what the match waits for
    const wf = c.waitFor;
    const mode = wf ? (s.label || 'Online') + ', waiting for players (' + wf[0] + ' of ' + wf[1] + ')' : s.label || '';
    if (mode !== deployInfo.mode) { deployInfo.mode = mode; deployPart.mode = mode; menu.setDeploy(deployPart); delete deployPart.mode; }
    if (self) {
      if (self.su !== deployInfo.supply) { deployInfo.supply = self.su; deployPart.supply = self.su; menu.setDeploy(deployPart); delete deployPart.supply; }
      const rt = self.rt || 0;
      s.rt = Math.max(0, s.rt - dt * 1000);
      if (Math.abs(rt - s.rt) > 300) { s.rt = rt; deployInfo.respawnMs = rt; deployPart.respawnMs = rt; menu.setDeploy(deployPart); delete deployPart.respawnMs; }
    }
    // the score plate: at once when a team scores, the rows now and then
    if (state === 'deploy' || state === 'roundend') {
      const a = c.score[0] || 0;
      const b = c.score[1] || 0;
      if (a * 1000 + b !== plateKey || time > plateAt) {
        plateKey = a * 1000 + b;
        plateAt = time + 1;
        fillBoard();
        menu.setScore(board);
      }
    }
  }
}

// ---- menus --------------------------------------------------------------------------------------------------------
function wireMenu() {
  menu.on('titleDone', () => {
    if (state !== 'title') return;
    setState('main');
    if (news && params.news !== '0') setTimeout(() => news.offer(), 900);
  });
  menu.on('playOffline', (e) => {
    settings.set('lastMap', e.map);
    if (!maySquad()) return;
    if (inSquad()) startSquad({ map: e.map, mode: e.mode, rounds: e.rounds === 7 || e.goal === 7 ? 7 : 4, teamSize: e.teamSize, skill: e.botSkill, health: e.health });
    else startOffline(e);
  });
  menu.on('mapPreview', (e) => {
    if (state !== 'main' || !session || session.kind !== 'feed' || !MAPS[e.map] || e.map === stage.want) return;
    startFeed(e.map);
  });
  menu.on('quickMatch', async (e) => {
    if (!online || !online.available) { menu.toast('Online play is not available here.'); return; }
    if (!maySquad()) return;
    menu.toast('Finding a match');
    await online.quick(e.map, e.mode);
  });
  menu.on('createRoom', async (e) => {
    if (!online || !online.available) { menu.toast('Online play is not available here.'); return; }
    if (!maySquad()) return;
    menu.toast('Opening the room');
    if ((await online.createRoom(e)) && platform) platform.roomCreated();
  });
  menu.on('joinRoom', async (e) => {
    if (!online || !online.available) { menu.toast('Online play is not available here.'); return; }
    const own = leaderGo();
    if (!(own && e.room && e.room.pool === own.pool) && !maySquad()) return;
    menu.toast('Joining the room');
    await online.joinRoom(e.room, e.password);
  });
  menu.on('refreshRooms', () => { if (online) online.refresh(); });
  menu.on('vote', (e) => {
    const s = session;
    if (!s || !s.client || !s.client.votes) return;
    s.client.vote(e.option | 0);
    outro.voteTold = '';
    tellVote(s.client);
  });
  menu.on('invite', (e) => { if (online) online.invite(e.room && e.room.name ? e.room.name : e.room); });
  menu.on('copyLink', () => { menu.toast('Link copied'); });
  menu.on('leaveRoom', leaveMatch);
  menu.on('leaveMatch', leaveMatch);
  menu.on('goTown', goTown);
  menu.on('deploy', onDeployPressed);
  menu.on('camPrev', () => switchCam(-1));
  menu.on('camNext', () => switchCam(1));
  menu.on('resume', resume);
  menu.on('editLoadout', openKit);
  menu.on('editDone', onKit);
  menu.on('back', (e) => {
    // Esc on the deploy bar: there is nowhere to go back to but out, and that is the pause menu's question
    if (e.from === 'deploy' && !e.to) pause();
  });
}

function askWaiting() {
  if (!online || !online.available) return;
  for (const pool of MAP_ORDER.flatMap((id) => [id, id + '-ffa', id + '-bomb'])) {
    online.waiting(pool).then((list) => {
      waiting[pool] = Array.isArray(list) ? list.length : (Number(list) || 0);
      menu.setWaiting(waiting);
    });
  }
}

function applySetting(key, value) {
  if (key === 'killBadges' && !value) hud.clearKills();
  if (key === 'blood') {
    if (fx) fx.setBlood(value);
  } else if (key === 'tier') {
    if (!params.tier && (value === 'auto' || TIERS.includes(value))) engine.setQuality(value);
  } else if (key === 'lens') {
    engine.post.params.lens = value * lensScale;
  } else if (key === 'motionBlur') {
    const look = engine.post.looks.bodycam;
    look.motionBlur = value ? 0.35 : 0;
    if (engine.post.look === 'bodycam') engine.post.setLook('bodycam');
  } else if (key === 'volMaster' || key === 'volSfx' || key === 'volAmbience' || key === 'volUi' || key === 'voiceVolume' || key === 'musicVolume') {
    audio.setVolume({
      master: settings.get('volMaster'), sfx: settings.get('volSfx'), ambience: settings.get('volAmbience') * ambienceScale(), ui: settings.get('volUi'),
      voice: settings.get('voiceVolume'), music: settings.get('musicVolume'),
    });
  }
}

const ambienceScale = () => (typeof tune.ambience_volume === 'number' ? Math.min(1.25, Math.max(0, tune.ambience_volume / 0.8)) : 1);

// ---- online ---------------------------------------------------------------------------------------------------------
const onlineHandlers = {
  onLobby(st) {
    if (session && session.kind === 'online') return;        // the match is on: nothing waits any more
    const refused = st.refused || null;
    menu.setLobby({
      room: st.room, seats: st.seats, present: st.present || [], link: st.link || '', refused,
      refusal: refused ? refusalText(refused.reason || refused) : undefined,
    });
    if (state === 'main' || state === 'title') setState('lobby');
    else if (state === 'boot') arrivedByLink = true;
  },
  onChannel(channel, info) {
    if (state === 'boot') { pendingChannel = channel; pendingInfo = info; return; }
    startOnline(channel, info);
  },
  onRooms(list) {
    if (menu) menu.setRooms(list);
  },
  onLocked() {
    // the room's rules did not admit this seat's password (lk: 1): give the seat back and say why
    leaveMatch();
    menu.show('error', { title: 'Wrong password', text: refusalText('WRONG_PASSWORD') });
  },
  onError(text) {
    if (menu) menu.toast(text || 'Online play could not start.');
  },
};
let pendingChannel = null;
let pendingInfo = null;

// ---- the frame -------------------------------------------------------------------------------------------------------
let frameSnap = null;
let last = 0;

function resize() {
  viewW = Math.max(1, stageEl.clientWidth);
  viewH = Math.max(1, stageEl.clientHeight);
  if (engine) engine.setSize(viewW, viewH);
}

function onStep(kind, loudness) {
  const b = player.body;
  if (kind === 'land') {
    play(loudness > 1.2 ? 'land_hard' : 'land_soft', Math.min(1, 0.5 + loudness * 0.4));
    v3a.set(b.x, b.y + 0.02, b.z);
    fx.dust(v3a, Math.min(1.5, 0.5 + loudness * 0.5));
    return;
  }
  if (kind === 'scuff') { play('scuff', Math.min(1, loudness)); return; }
  SND.vol = Math.min(1, 0.45 + loudness * 0.5);
  SND.pitch = 1;
  SND.delay = 0;
  audio.footstep(SURF_STEP[b.surf] || 'concrete', kind === 'run' ? 'run' : kind === 'crouch' ? 'crouch' : 'walk', SND);
  if (kind === 'run' && (b.surf === 2 || b.surf === 3)) { v3a.set(b.x, b.y + 0.02, b.z); fx.dust(v3a, 0.3); }
}

function tick(now) {
  requestAnimationFrame(tick);
  let dt = (now - last) / 1000;
  last = now;
  if (!(dt > 0)) dt = 0;
  if (dt > 0.1) dt = 0.1;
  time += dt;
  frameNo++;
  if (!engine) return;

  const snap = input ? input.frame() : null;
  frameSnap = snap;
  if (menu) menu.update(dt, snap);
  if (!libs || state === 'boot') {
    // a phone loads behind its loading screen: a picture nobody sees would take the time from it
    if (HANDHELD && !engine.calibrating) return;
    frame.look = LOOK_PLAIN ? 'plain' : 'cctv';
    frame.time = time;
    frame.fade = 1;
    engine.render(dt, frame);
    if (menuScene) menuScene.render(dt);
    return;
  }

  const s = session;
  const c = s ? s.client : null;
  const dtMs = dt * 1000;
  if (s) {
    if (s.room) s.room.update(dtMs);
    // a paused room's clock stands still, and the drawn one with it (else everybody is drawn from the last tick for as
    // long again after the pause: gliding, without a step)
    if (!s.room || !s.room.paused) c.update(dtMs);
  }
  // an offline pause holds the world still; online the match goes on behind the menu; the end of a round runs slowed
  const sim = (stopped ? 0 : dt) * outroScale();

  // ---- the state's own work --------------------------------------------------------------------------------------
  if (s && c.ready) {
    if (c.map !== stage.want && MAPS[c.map]) wantStage(c.map);
    if (s.kind !== 'feed') {
      // a squad's match is one round too: the room goes on to another, this page stays on its result
      const parked = !!(s.match && s.matchDone && s.kind === 'online');
      if (parked) s.pendingSpawn = false;
      if (s.pendingSpawn && stageReady() && (state === 'deploy' || state === 'watch' || state === 'dead' || state === 'play' || state === 'roundend' || state === 'outro')) {
        endOutro();
        beginDrop();
      }
      const over = c.round[1] === 1;
      // a matchmade match is one round: its room stops before it would begin another
      if (over && s.match && s.room && c.round[2] >= 0 && c.round[2] < 1500) s.room.pause();
      if (over && !outro.on && state !== 'roundend' && state !== 'outro') {
        endRun(s);
        beginOutro(s);
      } else if (!over && !parked && (outro.on || state === 'roundend' || state === 'outro')) {
        endOutro();
        setState('deploy');
      }
      if (s.kind === 'online' && online) {
        const key = c.map + ':' + c.md + ':' + c.health;
        if (key !== s.nowKey) { s.nowKey = key; online.setNow({ map: c.map, mode: c.md === 2 ? 'bomb' : c.md ? 'ffa' : 'tdm', health: c.health }); }
      }
    }
  }
  updateOutro(dt);
  // the round is over: the result is read without the buttons over it
  if (HANDHELD && touchEl.hidden !== outro.on) touchEl.hidden = outro.on;
  if (state === 'roundend' && c) tellVote(c);
  if (squad) { squad.pace = isFree() ? 'menu' : 'match'; tellSquad(); }
  if (snap.pause && state === 'play' && !paused && !menu.screen && !outro.on) pause();
  if (state === 'play' && !paused && input.pending && time > pendingAt) {
    pendingAt = time + 0.8;
    hud.message(input.isTouch ? 'Tap to continue' : 'Click to continue', 900);
  } else if (state === 'play' && !paused && s && s.client.waitFor && time > pendingAt) {
    // a room with bots off and too few people: walk the map until somebody comes, then the round starts
    pendingAt = time + 1;
    const wf = s.client.waitFor;
    hud.message('Waiting for players: ' + wf[0] + ' of ' + wf[1] + ' here', 1300);
  }
  if (state === 'watch' && !paused && snap.pause) pause();
  if (!menu.screen && state === 'deploy' && !paused) {
    if (snap.camNext) switchCam(1);
    if (snap.camPrev) switchCam(-1);
  }
  if (menu.screen !== lastScreen) {
    lastScreen = menu.screen;
    if (lastScreen === 'online') askWaiting();
    if (lastScreen === 'main' && platform) platform.standing(false);
    if (online) online.browse(lastScreen === 'online');
    if (squadUi) squadUi.place(lastScreen === 'roundend' && session && session.match ? 'after' : lastScreen || '');
  }

  const inBody = state === 'play' || state === 'dead';
  const cam = engine.camera;
  let fadeWant = 0;
  if (inBody) {
    const alive = state === 'play' && player.alive && !paused;
    if (sim > 0) {
      updateBomb(sim, snap);
      playerOpts.frozen = paused || outro.on || (bomb.state.on && (bomb.state.frozen || bomb.working()));
      playerOpts.aimTime = weapons.aimTime;
      playerOpts.speedScale = weapons.speedScale;
      playerOpts.canAim = weapons.canAim;
      player.update(sim, snap, playerOpts);
      if (alive && player.flags.jumped) play('jump', 0.6);
      // a loadout changed at the spawn point: the room has put it on
      if (isBomb(s) && alive && c.self && c.self.lo && weapons.setLoadout(c.self.lo)) weapons.reset(c.self.am);
      weapons.sync(c.self, c.unacked, sim);
      weapons.update(sim, snap, alive && !(bomb.state.on && (bomb.state.frozen || bomb.working())));
      bodycam.update(sim, player.view(view));
      if (state === 'play' && c.self && c.self.hp <= 0 && c.me >= 0 && c.actors[c.me] && !c.actors[c.me].alive) die(0, 0);
      if (state === 'dead') {
        deadT += sim;
        if (deadT >= DEAD_SECONDS && !outro.on) setState(c.round[1] === 1 ? 'roundend' : isBomb(s) ? 'watch' : 'deploy');
      }
    }
    bodycam.zoom = state === 'play' ? viewmodel.zoom : 1;
    bodycam.apply(cam);
    if (state === 'dead') deathCam(cam);
    else if (state === 'play') keepCameraClear(cam);
  }
  if (!inBody) updateBomb(sim, snap);
  if (!inBody && stage.cctv && state !== 'outro') {
    const watching = state === 'watch' && s && c.ready && c.me >= 0 && stageReady();
    if (watching) updateSpectate(sim, snap, cam);
    else {
      if (state !== 'drop') updateDirector(sim);
      stage.cctv.update(sim, cam, time);
    }
    if (state === 'drop') fadeWant = stage.cctv.fade;
  }
  if (!stage.map || (s && c.ready && !stageReady())) fadeWant = 1;
  // the drop comes out of black by its own curve; a map change goes to black and comes back
  fadeNow = state === 'drop' || state === 'play' ? fadeWant : fadeNow + Math.max(-dt * 3, Math.min(dt * 6, fadeWant - fadeNow));

  // ---- everybody else ----------------------------------------------------------------------------------------------
  updateSoldiers(sim, inBody);
  updateNightLights(dt, snap);

  // ---- the first-person layer ---------------------------------------------------------------------------------------
  const vmOn = state === 'play' && player.alive && !(player.flags.weaponDown && !player.flags.sprinting);
  viewmodel.setVisible(vmOn, state === 'play' && player.alive);
  if (state === 'play' && sim > 0) {
    const b = player.body;
    const rig = bodycam.rig;
    const sy = Math.sin(player.yaw);
    const cy = Math.cos(player.yaw);
    vmState.aim = player.aim;
    vmState.moveSpeed = Math.sqrt(b.vx * b.vx + b.vz * b.vz);
    vmState.strafe = b.vx * cy - b.vz * sy;
    vmState.sprint = weapons.carry;          // down while running, up over the weapon's raise time
    vmState.crouch = b.cr;
    vmState.onGround = !!b.on;
    vmState.lookDX = -(snap.lookDX || 0);
    vmState.lookDY = snap.lookDY || 0;
    vmState.lean = player.lean;
    vmState.kick = weapons.kick;
    vmState.time = time;
    vmState.pitch = player.pitch;
    vmState.velY = b.vy;
    vmState.stepPhase = rig.stepPhase;
    vmState.leadX = rig.leadYaw;
    vmState.leadY = rig.leadPitch;
    vmState.slide = player.flags.sliding;
    viewmodel.update(sim, vmState);
    cam.updateMatrixWorld();
    weapons.draw();
  }

  // ---- effects, the map's own motion, sound -----------------------------------------------------------------------
  if (stage.map) {
    stage.map.update(sim, time);
    if (stage.map.setCams(s && c.map === stage.id ? c.cx : 0)) engine.lights.staticChanged();
  }
  fx.update(sim);
  cam.updateMatrixWorld();
  const m = cam.matrixWorld.elements;
  listenPos[0] = m[12]; listenPos[1] = m[13]; listenPos[2] = m[14];
  listenFwd[0] = -m[8]; listenFwd[1] = -m[9]; listenFwd[2] = -m[10];
  listenUp[0] = m[4]; listenUp[1] = m[5]; listenUp[2] = m[6];
  audio.setListener(listenPos, listenFwd, listenUp);
  const bed = inBody || state === 'drop' || state === 'watch';
  if (stage.map && (envTold !== stage.env || envBed !== bed)) {
    envTold = stage.env;
    envBed = bed;
    audio.setEnv(stage.env, bed ? ENV_BED : ENV_QUIET);
  }
  // the music: full in the menus (title, lobby, deploy, loadout, pause), MUSIC_PLAY of it in the body
  audio.hush(!!(shop && shop.open));
  audio.setMusicLevel(bed && !paused ? MUSIC_PLAY : 1);
  const vs = session && session.kind !== 'feed' && stageReady() ? session : null;
  voices.update(dt, vs ? vs.client : null, vs ? stage.world : null, listenPos, isFfa(vs));
  audio.update(dt);

  // ---- the display ---------------------------------------------------------------------------------------------------
  updateTags();
  updateHud(dt);
  updateMenuData(dt);
  const busy = state === 'title' || state === 'drop' || state === 'dead';
  if (busy !== busyTold) { busyTold = busy; MB.busy(busy); }

  // ---- the picture ---------------------------------------------------------------------------------------------------
  // a hit's red lingers about a second; the side it came from a little longer
  hurtNow = Math.max(0, hurtNow - dt * 1.0);
  hurtSide = Math.max(0, hurtSide - dt * 0.6);
  const hp = inBody && c && c.self ? c.self.hp : 100;
  const edges = state === 'play' && settings.get('hurtEdges');
  if (edges && hurtSide > 0 && hurtFrom >= 0 && c && c.actors[hurtFrom] && player) {
    // the reddened edge turns with the view, toward the one who shot
    const a = c.actors[hurtFrom];
    const rel = wrapPi(player.yaw - Math.atan2(-(a.x - player.body.x), -(a.z - player.body.z)));
    hurtDir[0] = Math.sin(rel);
    hurtDir[1] = Math.cos(rel);
  }
  hurtDir[2] = edges ? hurtSide : 0;
  frame.look = LOOK_PLAIN ? 'plain' : inBody || state === 'drop' ? (paused ? 'menu' : 'bodycam')
    : state === 'outro' && engine.post.looks.podium ? 'podium'
      : (state === 'main' || state === 'title' || state === 'lobby') && engine.post.looks.film ? 'film' : 'cctv';
  if (menuScene && !inBody && state !== 'drop') menuScene.tilt(cam);
  frame.time = time;
  // the edges redden with a hit, and stay a little red while health is low
  frame.hurt = edges ? Math.max(hurtNow, hp < 55 ? (55 - hp) / 85 : 0) : 0;
  frame.hurtDir = hurtDir;
  frame.glitch = 0;
  frame.fade = fadeNow;
  frame.cut = cutNow;
  frame.aim = state === 'play' ? viewmodel.sightAlign : 0;
  frame.sprint = state === 'play' ? bodycam.rig.sprintAlpha : 0;

  cutNow = false;
  setSoldierEye(engine.camera.position.x, engine.camera.position.y, engine.camera.position.z, 0.7 / Math.tan(engine.camera.fov * Math.PI / 360));
  // the shop has a room of its own: it is drawn instead of the match behind the menu
  if (shop && shop.open) shop.render(dt);
  else {
    engine.render(dt, frame);
    if (menuScene) menuScene.render(dt);
  }

  if (SHOW_STATS && time > statsAt) {
    statsAt = time + 0.25;
    const st = engine.stats;
    statsEl.textContent = (paused ? 'pause' : state) + '  ' + st.tier + ' ' + st.width + 'x' + st.height + ' x' + st.scale.toFixed(2) + '  '
      + st.fps.toFixed(0) + ' fps  ' + st.ms.toFixed(1) + ' ms (worst ' + st.msWorst.toFixed(1) + ')  ' + st.calls + ' calls  ' + st.triangles + ' tris';
  }
}

// ---- debug hooks for scripted tests ------------------------------------------------------------------------------------
function makeDebug() {
  let track = -1;
  const eye = { x: 0, y: 0, z: 0 };
  const head = new THREE.Vector3();
  const aimAt = (slot) => {
    const s = session;
    const rec = s && s.soldiers[slot];
    if (!rec) return null;
    player.eye(eye);
    rec.soldier.headPos(head);
    head.y -= 0.32;                                    // the chest: the widest thing to hit
    const dx = head.x - eye.x;
    const dy = head.y - eye.y;
    const dz = head.z - eye.z;
    player.yaw = Math.atan2(-dx, -dz);
    player.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    return { yaw: player.yaw, pitch: player.pitch, dist: Math.hypot(dx, dy, dz), los: losClear(stage.world, eye.x, eye.y, eye.z, head.x, head.y, head.z) };
  };
  const debug = {
    setInput(partial) { input.setOverride(partial === undefined ? null : partial); },
    teleport(x, y, z, yaw, pitch) {
      const b = player.body;
      b.x = x; b.y = y; b.z = z; b.vx = 0; b.vy = 0; b.vz = 0;
      if (typeof yaw === 'number') player.yaw = yaw;
      if (typeof pitch === 'number') player.pitch = pitch;
      bodycam.reset(player.view(view));
      // offline the room is ours: it is told where the body now stands, or it would put it back
      const s = session;
      const room = s && s.room;
      const a = room && room.state && s.client.me >= 0 ? room.state.a[s.client.me] : null;
      // (as after a spawn: what the page sent before it moved is stale, and is not held against it)
      if (a && a.b) { a.b.x = x; a.b.y = y; a.b.z = z; a.b.vx = 0; a.b.vy = 0; a.b.vz = 0; a.pT0 = room.state.t; a.ld = 0; }
      return { x: b.x, y: b.y, z: b.z };
    },
    look(yaw, pitch) {
      if (typeof yaw === 'number') player.yaw = yaw;
      if (typeof pitch === 'number') player.pitch = pitch;
    },
    fire(ms) {
      input.setOverride({ fire: true });
      setTimeout(() => input.setOverride({ fire: undefined }), ms || 100);
    },
    nearestEnemy() {
      const s = session;
      if (!s) return null;
      const b = player.body;
      let best = null;
      for (let i = 0; i < s.soldiers.length; i++) {
        const rec = s.soldiers[i];
        const a = s.client.actors[i];
        if (!rec || !a || rec.team === s.myTeam || !a.alive) continue;
        const dist = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
        if (!best || dist < best.dist) best = { slot: i, x: a.x, y: a.y, z: a.z, yaw: a.yaw, dist, name: a.name, hp: a.hp };
      }
      return best;
    },
    aimAt(slot, hold) {
      track = hold ? slot : -1;
      return aimAt(slot);
    },
    stats() {
      const st = engine.stats;
      const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : -1;
      return {
        state: paused ? 'pause' : state, tier: st.tier, width: st.width, height: st.height, scale: st.scale, fps: +st.fps.toFixed(1),
        ms: +st.ms.toFixed(2), msWorst: +st.msWorst.toFixed(2), costMs: +st.costMs.toFixed(2), calls: st.calls, triangles: st.triangles,
        heapMB: mem, fx: fx.stats(), textures: tex.stats().bytes, gpu: st.gpu,
      };
    },
    // keeps the aim on a soldier, frame after frame (aimAt(slot, true)); called by the loop below
    _track() { if (track >= 0 && state === 'play') aimAt(track); },
  };
  const follow = () => { debug._track(); requestAnimationFrame(follow); };
  requestAnimationFrame(follow);
  return debug;
}

// ---- boot --------------------------------------------------------------------------------------------------------------
const nextFrame = () => new Promise((r) => requestAnimationFrame(r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The first soldier, the first gun in the hands and the first shot would each stop the picture while their
// shaders are made. So all of them are drawn once behind the loading screen, in front of the boot camera.
async function warmUp() {
  const cam = engine.camera;
  const def = stage.def;
  const at = def.spawnsA[0] || [0, 0, 0, 0];
  cam.position.set(at[0], at[1] + 1.5, at[2]);
  cam.rotation.set(0, at[3] || 0, 0);
  cam.updateMatrixWorld();
  const fwdX = -Math.sin(at[3] || 0);
  const fwdZ = -Math.cos(at[3] || 0);
  const shown = [];
  for (let team = 0; team < 2; team++) {
    const rec = takeSoldier({ soldiers: [] }, team, team);
    rec.soldier.setWeapon(team ? 'tsr9' : 'm4a1', null);
    rec.wi = -1;
    soldierState.x = at[0] + fwdX * 4 + (team ? 0.8 : -0.8) * fwdZ;
    soldierState.y = at[1];
    soldierState.z = at[2] + fwdZ * 4 - (team ? 0.8 : -0.8) * fwdX;
    soldierState.yaw = 0; soldierState.pitch = 0; soldierState.speed = 0; soldierState.moveYaw = 0;
    soldierState.crouch = 0; soldierState.aim = 0; soldierState.sprint = false; soldierState.lean = 0;
    soldierState.onGround = true; soldierState.alive = true;
    rec.soldier.setState(soldierState);
    rec.soldier.update(0.016);
    rec.soldier.root.visible = true;
    shown.push(rec);
  }
  weapons.reset(null);
  viewmodel.setVisible(true);
  vmState.time = 0;
  viewmodel.update(0.016, vmState);
  v3a.set(at[0] + fwdX * 3, at[1] + 1.2, at[2] + fwdZ * 3);
  v3b.set(fwdX, 0, fwdZ);
  v3c.set(at[0] + fwdX * 5, at[1] + 1.1, at[2] + fwdZ * 5);
  v3d.set(-fwdX, 0, -fwdZ);
  fx.muzzle(v3a, v3b, 'rifle', true);
  fx.muzzle(v3a, v3b, 'shotgun', false);
  fx.tracer(v3a, v3c, false);
  for (let surf = 0; surf < 15; surf++) fx.impact(v3c, v3d, surf);
  fx.bodyHit(v3c, v3b);
  fx.dust(v3c, 1);
  v3d.set(1, 2, 0);
  fx.shell(v3a, v3d, 'rifle', at[1]);
  for (let i = 0; i < 3; i++) {
    fx.update(0.001);
    await Promise.race([nextFrame(), sleep(250)]);
  }
  // The post chain compiles a variant of its big shaders per look, and another when the sun comes into the
  // picture (light shafts): each is drawn once here, toward the sun and away from it.
  const sun = engine.sky.sunDir;
  const sunYaw = Math.atan2(-sun.x, -sun.z);
  const sunPitch = Math.asin(Math.max(-1, Math.min(1, sun.y)));
  frame.fade = 1;
  frame.time = time;
  for (const look of LOOK_PLAIN ? ['plain'] : ['bodycam', 'menu', 'cctv', 'film']) {
    for (let k = 0; k < 2; k++) {
      cam.rotation.set(k ? -0.5 : sunPitch, k ? sunYaw + Math.PI : sunYaw, 0);
      cam.updateMatrixWorld();
      frame.look = look;
      engine.render(0.016, frame);
    }
    await Promise.race([nextFrame(), sleep(250)]);
  }
  fx.clear();
  viewmodel.setVisible(false);
  for (const rec of shown) {
    rec.soldier.root.visible = false;
    engine.scene.remove(rec.soldier.root);
    pool[rec.team].push(rec);
  }
}

async function boot() {
  settings = createSettings();
  const got = await Promise.all([settings.ready, MB.tune()]);
  tune = got[1] || {};
  lensScale = typeof tune.lens_strength === 'number' ? Math.min(1, Math.max(0, tune.lens_strength)) : 1;

  const tier = TIERS.includes(params.tier) ? params.tier : settings.get('tier');
  engine = createEngine(canvas, { tier });
  resize();
  window.addEventListener('resize', resize);
  if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(stageEl);
  if (typeof tune.bloom_strength === 'number') {
    const k = Math.min(3, Math.max(0, tune.bloom_strength / 0.5));
    for (const name of Object.keys(engine.post.looks)) engine.post.looks[name].bloom *= k;
  }
  const looks = engine.post.looks;
  Object.assign(looks.bodycam, PICTURE.bodycam);
  Object.assign(looks.menu, PICTURE.bodycam);
  Object.assign(looks.cctv, PICTURE.cctv);
  Object.assign(looks.plain, PICTURE.plain);
  engine.post.setLook('bodycam');
  engine.post.params.lens = settings.get('lens') * lensScale;
  if (!settings.get('motionBlur')) engine.post.looks.bodycam.motionBlur = 0;
  try { menuScene = createMenuScene(engine); } catch (err) { console.warn('the menus\' lens is off: ' + (err && err.message)); }
  // the end-of-round line-up: the film look of the menus without its glitches, a little brighter
  looks.podium = Object.assign({}, looks.film || looks.cctv, { glitch: 0, lineJitter: 0, scanlines: 0, rollBand: 0, pictureRoll: 0, exposureBias: ((looks.film || {}).exposureBias || 0) + 0.25 });

  audio = createAudio();
  voices = createVoices(audio);
  audio.setVolume({
    master: settings.get('volMaster'), sfx: settings.get('volSfx'), ambience: settings.get('volAmbience') * ambienceScale(), ui: settings.get('volUi'),
    voice: settings.get('voiceVolume'), music: settings.get('musicVolume'),
  });
  audio.setEnabled(MB.soundOn());
  MB.onSound((on) => audio.setEnabled(on));
  // the first click or key once loading is done (the one that confirms the title) starts the music too
  const unlock = () => { audio.unlock(); if (state !== 'boot') audio.startMusic(); };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  window.addEventListener('touchstart', unlock, true);

  input = createInput(canvas, settings, { touchRoot: touchEl, noLock: AUTOPLAY || params.nolock === '1' });
  menu = createMenu(menuEl, {
    settings, input, mb: MB, audio, catalog: makeCatalog(), maps: makeMapList(), onlineAvailable: !!MB.live(), version: MB.build(),
    titleHold: typeof tune.title_hold_seconds === 'number' ? tune.title_hold_seconds : undefined, bindLabel, settingSpec,
    scene: menuScene,
  });
  menu.setProgress(0.02, 'Starting');
  wireMenu();
  MB.prefetchTown();
  try {
    platform = createPlatform({ settings, menu });
    registerPlatformScreens(menu, platform, settings, { ranked: () => ranked, mapName: (id) => (MAPS[id] && MAPS[id].name) || id });
  } catch (err) { console.warn('the mindblown screens are off: ' + (err && err.message)); }
  try {
    ranked = createRanked({
      mb: MB, maps: MAP_ORDER, allowed: () => MB.viewer().signedIn, name: () => MB.viewer().name, may: maySquad,
      squad: () => (squad ? squad.mates : []),
    });
    MB.onViewer(() => ranked.viewer());
    armoury = createArmoury({ mb: MB });
    menu.setArmoury(armoury);
    const back = (again) => {
      const was = session && session.match;
      leaveMatch();
      const p = ranked.profile;
      if (again && was) { ranked.search({ queue: was.queue, mode: p.mode, len: was.rounds === 7 ? 'long' : was.rounds ? 'short' : p.len, map: p.map }); menu.show('play'); }
    };
    rankedScreens = createRankedScreens({
      menu, ranked, maps: MAP_LIST, mapNew: MAP_NEW, root: menuEl, createBoard, sound: (n) => audio.ui(n), mapName: (id) => (MAPS[id] && MAPS[id].name) || id, viewer: () => MB.viewer(),
      onAgain: () => back(true), onMenu: () => back(false),
    });
    shop = createShop({ menu, armoury, engine, sound: (n) => audio.ui(n), reduced: !!(menuScene && menuScene.reduced) });
    news = createNews({ menu, armoury, sound: (n) => audio.ui(n), still: !!(menuScene && menuScene.reduced) });
    squad = createSquad({ mb: MB, me: () => { const m = ranked.me(); return { rank: m.shown, rp: m.rp }; } });
    squadUi = createSquadUi({ root: menuEl, squad, sound: (n) => audio.ui(n), toast: (t, ms) => menu.toast(t, ms) });
    wireSquad();
    ranked.onStart = (m) => (inSquad() ? startSquad : startOffline)({ map: m.map, mode: m.mode, teamSize: m.teamSize, botSkill: m.skill, skill: m.skill, goal: m.goal, rounds: m.rounds, health: m.health, match: m });
    // the map of a found match begins to load while its players are shown
    ranked.on((what) => { if (what === 'found' && state === 'main') startFeed(ranked.now.match.map); });
  } catch (err) { console.warn('Ranked is off: ' + (err && err.stack)); }
  makeLoadStrip();

  if (SHOW_STATS) makeStats();
  requestAnimationFrame(tick);

  // 'auto' measures the machine during the first second of frames; the textures wait for its answer
  if (tier === 'auto' && !engine.stats.software) {
    const t0 = performance.now();
    let frames = 0;
    while (performance.now() - t0 < 1500 && frames < 120) { await Promise.race([nextFrame(), sleep(200)]); frames++; }
  }
  menu.setProgress(0.06, 'Making surfaces');

  tex = createTextureLib(engine.renderer, { size: engine.quality.textureSize, anisotropy: engine.quality.anisotropy, packedSize: engine.quality.packedSize });
  mats = createMaterialLib(engine.renderer, tex, { detail: engine.quality.name !== 'low', wetness: 0.4 });
  const bootLibs = { engine, tex, mats, geo: G, audio, settings, mb: MB };
  // the soldiers' baked bodies come in the background: whoever is drawn before wears the one made in code
  setSoldierDetail(engine.quality.name);
  const modelOpts = { size: engine.quality.textureSize >= 2048 ? 0 : 1024, anisotropy: engine.quality.anisotropy };
  // a phone: the gun in the hands keeps its colours sharp, everything else of it and the soldiers come at half size
  const bodyOpts = HANDHELD ? { ...modelOpts, size: 512 } : modelOpts;
  if (HANDHELD) modelOpts.fineSize = 512;
  let art = null;
  // the baked guns first (the menu shows them), the bodies after
  const guns = loadGunModels(modelOpts).then(() => {
    gunsBuilt = 1;
    if (art) art.refresh();
    if (weapons) weapons.refresh();
    if (menu.refreshArt) menu.refreshArt();
    if (shop) shop.refresh();
  });
  guns.then(() => loadSoldierModels(bodyOpts));
  try { art = createWeaponArt(engine, { mats, geo: G }); menu.setArt(art); if (shop) shop.setArt(art, { mats, geo: G }); } catch (err) { console.warn('weapon pictures are drawings: ' + (err && err.message)); }
  hud = createHud(hudEl, { input, settings });
  killFeedback = createKillFeedback(hud, settings, play);
  hud.setMode('off');
  specUi = createSpectate({
    root: hudEl, pick: (kind, i) => spectPick(kind, i),
    keys: () => ({ touch: input.device === 'touch', next: input.device === 'pad' ? 'RT' : 'Click', prev: input.device === 'pad' ? 'LT' : 'Right click', auto: input.device === 'pad' ? 'A' : 'Space' }),
  });
  minimap = createMinimap(hudEl.querySelector('.h-root') || hudEl);
  bomb = createBombMode({
    root: hudEl, touchRoot: HANDHELD ? touchEl : null, scene: engine.scene, play, playAt, shake: (n) => { if (bodycam && state === 'play') bodycam.shake(n); }, screenOf,
    listener: () => listenPos, message: (text, ms) => hud.message(text, ms), useKey: useKeyName,
    // paving and painted signs lie this far over the floor the match knows
    lift: () => (stage.id === 'qanat' ? 0.034 : 0.018),
    bodyOf: (slot) => (session && session.soldiers[slot] ? session.soldiers[slot].soldier : null),
  });
  // the hit direction follows the shooter as the player turns
  hud.setHurtAim((slot) => {
    const s = session;
    const a = s && s.client ? s.client.actors[slot] : null;
    if (!a || !a.alive || !player) return NaN;
    return wrapPi(player.yaw - Math.atan2(-(a.x - player.body.x), -(a.z - player.body.z)));
  });
  outroLayer = createOutro(stageEl);
  stageEl.insertBefore(outroLayer.el, menuEl);
  MB.maskNames(() => (menu.screen ? menu.maskRects().concat(hud.maskRects()) : hud.maskRects()));

  online = createOnline(onlineHandlers);
  arrivedByLink = online.register() || arrivedByLink;

  libs = bootLibs;
  // the menu opens on Night Terminal (MAP_ORDER[0]) unless the link names a map
  const first = MAPS[params.map] ? params.map : MAP_ORDER[0];
  await wantStage(first, (f, text) => menu.setProgress(0.06 + f * 0.9, text));
  fx = createFx(engine, libs);       // after the first map: its textures were made with the map's
  fx.setWorld(() => stage.world);    // blood and holes in bodywork look at the map now shown
  fx.setBlood(settings.get('blood'));
  libs.fx = fx;
  // a body left lying goes (its soldier's sixth death after it): the blood of that life goes with it
  setCorpseHook((tag) => { if (fx) fx.releaseBlood(tag); });

  player = createPlayer(stage.world, settings);
  bodycam = createBodycam(settings);
  if (typeof tune.field_of_view === 'number' && settings.get('fov') === 120 && tune.field_of_view !== 120) settings.set('fov', tune.field_of_view);
  bodycam.onStep(onStep);
  viewmodel = createViewModel(engine, libs, { team: 0, shells: false });
  viewmodel.setVisible(false);
  weapons = createWeapons({ player, bodycam, viewmodel, fx, audio, input, settings, hud });
  // the player's own rounds on a body: blood round it and a wound on that body, as for everybody else's
  weapons.setBodyHit((slot, pos, dir, zone) => bodyBlood(slot, pos, dir, zone));
  weapons.setShotPath(shotThroughFallen);
  weapons.setSkins((id) => armoury.skinOf(id));
  settings.onChange(applySetting);
  menu.setProgress(0.98, 'Checking equipment');
  await Promise.race([guns, sleep(12000)]);
  await warmUp();
  menu.setProgress(1, 'Ready');

  const debug = makeDebug();
  window.__game = {
    get state() { return paused ? 'pause' : state; },
    get session() { return session; },
    get client() { return session ? session.client : null; },
    get room() { return session ? session.room : null; },
    get player() { return player; },
    get weapons() { return weapons; },
    get viewmodel() { return viewmodel; },
    get platform() { return platform; },
    engine, libs, input, menu, hud, stage, director, debug, online, audio, voices, ranked, armoury, squad,
    get shop() { return shop; },
  };

  if (AUTOPLAY) {
    const skillNames = ['Recruit', 'Regular', 'Veteran', 'Elite'];
    const tuned = skillNames.indexOf(tune.bot_skill);
    startOffline({
      map: first, teamSize: pNum('bots', settings.get('teamSize')), botSkill: pNum('skill', tuned >= 0 ? tuned : settings.get('botSkill')),
      goal: settings.get('endless') ? 0 : 30, stand: params.stand === '1', mode: params.mode === 'ffa' || params.mode === 'bomb' ? params.mode : 'tdm', rounds: pNum('rounds', 4),
    });
    menu.hide();
    session.client.setLoadout(session.lo);
    session.client.deploy();
    session.deployPending = true;
    input.lock();
  } else if (pendingChannel) {
    startOnline(pendingChannel, pendingInfo);
    pendingChannel = null;
  } else if (typeof params.squad === 'string' && params.squad && squad) {
    // a link from somebody's squad
    setState('main');
    squad.join(params.squad).then((why) => menu.toast(why || 'You joined the squad. Its leader picks the match, and you follow.', 5200));
  } else if (online.askPass) {
    // A link to a room with a password: ask for it over the online screen, then join through the list's path.
    startFeed(first);
    setState('online');
    menu.show('join', { room: online.askPass });
  } else if (arrivedByLink) {
    // A room link: that room's lobby is the first thing shown, never a title or a menu.
    setState('lobby');
  } else {
    startFeed(first);
    setState('title');
  }
}

boot().catch((err) => {
  console.error(err);
  const text = 'The game could not start: ' + String((err && err.message) || err).slice(0, 160);
  try {
    if (menu) menu.show('error', { text });
    else {
      const phase = document.getElementById('boot-phase');
      if (phase) phase.textContent = text;
    }
  } catch { /* nothing left to show it with */ }
});
