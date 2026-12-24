// OWNER: architect. Boot, renderer, main loop and the game-mode manager.
// Modes: 'boot' | 'menu' | 'town' | 'war'. Each mode = { scene, camera, enter(opts), exit(), update(dt), afterRender(dt) }.
// Flow: boot -> menu -> (Play) town -> Arena Gate -> war -> results (menu mode, keepUI) -> town.   Emits 'mode:change' {from, to}.
// Co-op: net:start -> war (online). The loop falls back to setTimeout while the tab is hidden, and
// window.__game.test (step/snap/go/perf) drives frames by hand for background-tab tests (docs/ARCHITECTURE.md).
import { styleScene } from './shared/style.js';
import THREE, { filesPending } from './shared/three.js';
import { GAME_NAME, STORAGE_PREFIX, isTouch, ME } from './shared/constants.js';
import { bus } from './shared/events.js';
import * as input from './shared/input.js';
import {viewMode} from './shared/follow.js';
import * as audio from './shared/audio.js';
import { loadCharacters } from './shared/characters.js';
import { installProgress } from './progress/index.js';
import { createProfile } from './profile.js';
import { createCosmetics } from './cosmetics/index.js';
import { createUI } from './ui/index.js';
import { createWar } from './war/index.js';
import { W } from './war/ctx.js';            // read only: is the player dead / the match over (adaptive tier)
import { desatLevel } from './war/hud.js';   // low-HP colour drain level, handed to the post pass in tick()
import { createTown } from './town/index.js';
import { createChat } from './chat/index.js';
import { createNet } from './net/index.js';
import { createPost } from './shared/post.js?v=summit1';
import { gfx } from './shared/gfx.js';
import { skyDome } from './town/builder.js';
import { prepareOutfit } from './cosmetics/fantasy.js';
import { residents } from './town/actors.js';
import { TOWN } from './town/layout.js';

document.title = GAME_NAME;
const gl = document.getElementById('gl'), hud = document.getElementById('hud');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.info.autoReset = false; // reset once per frame in tick(): info then counts every pass (post-processing included)
// Perf: the sun's shadow map is redrawn every other frame (tick()); only characters and flags move in it, so
// a 30 Hz shadow is not visible, and the shadow pass was ~10-15% of the GPU frame (150k casting triangles into 2048^2).
// Mode switches and test snapshots redraw it at once.
renderer.shadowMap.autoUpdate = false;
let shadowFrame = 0; const shadowCam = new THREE.Vector3(); // camera position at the last frame (see tick)
const params = new URLSearchParams(location.search);
const TEST = false;
const bowPreview = TEST && params.get('test') === 'bows' && !params.has('room');
const auraPreview = TEST && params.get('test') === 'aura' && !params.has('room');
const dragonTest = TEST && params.get('test') === 'dragon' && !params.has('room');
// Boot is cut into pieces with a painted frame between them, so the loading screen (ui/boot.js) keeps moving. Tests skip the waits.
const boot = window.__boot || { set() {}, item() {}, done() {}, files: 1 };
const breathe = () => TEST ? Promise.resolve() : new Promise(r => {
  const t = setTimeout(r, 60); // hidden tabs get no animation frames
  requestAnimationFrame(() => { clearTimeout(t); setTimeout(r, 0); });
});
// Mindytown is this game's world. A portal arrival asks for it at once, so the platform's own Back button never shows;
// everyone else asks once the game is in, so its files do not compete with ours.
const prefetchMindytown = () => { try { window.mindblown?.prefetch?.('mindytown'); } catch (e) {} };
if (window.mindblown?.arrival?.from) prefetchMindytown();
const built = async f => { if (!TEST) { boot.set('town', f); await breathe(); } };
await built(0);

const view = { w: innerWidth, h: innerHeight, dpr: 1 };
const ctx = { THREE, renderer, dragonTest, view, hud: { canvas: hud, g: hud.getContext('2d') }, bus, input, audio, isTouch };
// ?profile=<name> keeps a separate saved profile (tests, a second tab in the shared town); default 'archery-profile'.
const shopTest = TEST && params.get('test') === 'shops' && !params.has('room');
const profileName = shopTest ? 'shop-preview' : bowPreview ? 'bows-preview' : dragonTest ? 'dragon-preview' : (params.get('profile') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24) || (TEST ? 'test' : '');
ctx.testMode = TEST;
ctx.profile = createProfile(bus, bowPreview || auraPreview ? null : undefined, STORAGE_PREFIX + 'profile' + (profileName ? '-' + profileName : ''));
ctx.progress = installProgress(ctx, { sandbox: TEST || !!profileName });
input.initInput(hud);
await ctx.progress.ready;
ctx.cosmetics = createCosmetics(ctx);
ctx.ui = createUI(ctx);
await built(.25);
ctx.town = createTown(ctx);
await built(.5);
ctx.war = createWar(ctx);
await built(.8);
ctx.chat = createChat(ctx);
ctx.net = createNet(ctx);
const { ui, war, town, chat } = ctx;
const post = ctx.post = createPost(renderer, ctx);
styleScene(war.scene); styleScene(town.scene);
// A soft sky for every surface to reflect: stone, wood and cloth get a sheen at shallow angles instead of flat paint.
// Kept dim, as the hemisphere light already carries the fill. On for weak desktop GPUs too: without it shade goes black
// (measured on a UHD 770: +2.5 ms of 34). Phones get a stronger plain fill light instead, which costs nothing.
if (isTouch) { for (const sc of [war.scene, town.scene]) sc.traverse(o => { if (o.isHemisphereLight) o.intensity *= 2.2; }); }
else {
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  skyDome(s, 50, '#286898', '#d1e2ea', '#8d8468');
  s.children[0].material.color?.setScalar(0.5);
  const env = pm.fromScene(s, 0.02).texture; pm.dispose();
  for (const sc of [war.scene, town.scene]) { sc.environment = env; sc.traverse(o => { if (o.isHemisphereLight) o.intensity *= 0.86; }); }
}

/* ---------- Modes ---------- */
// Menu-type screens (title, character, co-op, settings, how to play, results) sit over the live town plaza: the town
// scene with a slow showcase camera (town.showcaseEnter/updateShowcase/showcaseExit), no player, no town room, no HUD.
// The war scene is only rendered during matches. Boot shows the same plaza while the characters load (no walkers yet).
const overlayEl = document.getElementById('overlay');
// Where the main menu panel sits (ui.css): left column on wide screens, bottom on portrait. The showcase frames around it.
const menuFrame = () => {
  if (overlayEl.classList.contains('hidden') || overlayEl.dataset.layout !== 'side') return { sx: 0, sy: 0 };
  return view.w >= 760 && view.w >= view.h ? { sx: 0.16, sy: 0 } : view.w < view.h ? { sx: 0, sy: 0.2 } : { sx: 0, sy: 0 };
};
const clearHud = () => ctx.hud.g.clearRect(0, 0, view.w, view.h);
let finding = false, lastArena = false; // shared arena: looking for a place / the last match was there
let lastWarOpts = {}; // "Play again" from the results screen repeats the last local match (FFA or solo team)
const modes = {
  boot: { scene: town.scene, camera: town.camera, enter() { town.showcaseEnter({ actors: false }); }, exit() { town.showcaseExit(); },
    update: dt => town.updateShowcase(dt), afterRender() {} },
  menu: {
    get scene() { return town.stage.active ? town.stage.scene : town.scene; },
    get camera() { return town.stage.active ? town.stage.camera : town.camera; },
    // opts.keepUI: leave the current screen (results) on top instead of opening the main menu
    enter(opts) { town.showcaseEnter(); chat.show(false); if (!(opts && opts.keepUI)) ui.showMainMenu(); },
    exit() { town.showcaseExit(); },
    update: dt => town.stage.active ? town.stage.update(dt) : town.updateShowcase(dt, menuFrame()), afterRender: clearHud },
  town: { scene: town.scene, camera: town.camera,
    enter(opts) { ui.clear(); town.enter(opts); chat.show(true); ui.setCoinsVisible(true); },
    exit() { town.exit(); chat.show(false); ui.setCoinsVisible(false); },
    update: dt => town.update(dt), afterRender: dt => town.afterRender(dt) },
  war: { scene: war.scene, camera: war.camera,
    enter(opts) { ui.clear(); if (!(opts && opts.online)) lastWarOpts = { ...(opts || {}) }; war.enter(opts); },
    exit() { war.exit(); },
    update: dt => war.update(dt), afterRender: dt => war.afterRender(dt) },
};
let modeName = 'boot', mode = modes.boot;
mode.enter();
function setMode(name, opts) {
  const from = modeName; shadowFrame = 0;
  mode.exit(); modeName = name; mode = modes[name]; mode.enter(opts);
  // build the new scene's shader programs now (one stall at the switch) instead of a link on each first-seen material
  if (name === 'war') try { post.compile(mode.scene, mode.camera); } catch (e) { /* optimisation only */ }
  bus.emit('mode:change', { from, to: name });
}
ctx.setMode = setMode; ctx.getMode = () => modeName;

/* ---------- Flow wiring ---------- */
bus.on('ui:quick', () => {
  lastArena = false; audio.audioInit();
  setMode('war', { quick: true }); input.lockMouse();
});
// The sign-in was confirmed late and the account's own progress replaced the guest's: redraw what shows it, and skip
// character creation if this player already has a character.
bus.on('profile:switched', () => {
  const top = ui.screens.top()?.id;
  if (top === 'create' && ctx.profile.isCreated()) { ui.clear(); setMode('menu'); }
  else if (['menu', 'notice', 'journey', 'rankings', 'results'].includes(top)) ui.screens.refresh();
});
bus.on('ui:play', e => { audio.audioInit(); setMode('town', e?.at ? { at: e.at, precision: e.precision } : undefined); input.lockMouse(); });
function startTrial() {
  if (finding) return;
  lastArena = false;
  audio.audioInit();
  setMode('war', { difficulty: 'adaptive', showcase: ctx.progress.today().trial });
  input.lockMouse();
}
bus.on('ui:trial', startTrial);
// The town gate leads to the shared arena: everyone who enters meets in the same match, bots fill the empty places.
// Without a connection it is a local match against bots.
async function enterArena() {
  if (finding) return;
  finding = true; ui.toast('Finding a match…', 60);
  try { await ctx.net.arena(); }
  catch (e) {
    if (!finding) return;         // went elsewhere meanwhile
    finding = false; ui.toast(null);
    if (e && e.reason === 'LEFT') return;   // a co-op room was opened instead
    lastArena = true;
    console.warn('[arena] shared arena unavailable:', e && (e.reason || e.message));
    setMode('war', { difficulty: 'adaptive' }); input.lockMouse(); ui.toast('Could not reach other players. Fighting bots for now.', 4);
  }
}
bus.on('mode:change', () => { if (finding) { finding = false; ui.toast(null); ctx.net.leave(); } });
bus.on('ui:arena', () => {
  audio.audioInit();
  setMode('town');
  enterArena();
});
bus.on('town:interact', ({ npc, item }) => {
  if (npc === 'arena') enterArena();
  else if (npc === 'bowyer') ui.openShop('bows', item);
  else if (npc === 'tailor') ui.openShop('outfits', item);
  else if (npc === 'notice') ctx.progress.openNotice();
});
// Results sit over the plaza too: show the screen, then swap the arena for the showcase behind it (the war match is over).
bus.on('war:over', r => { ui.showResults(r); if (modeName === 'war') setMode('menu', { keepUI: true }); });
// Co-op: the net role emits net:start when a room's match begins (every seat present, or the local host started it).
bus.on('net:start', e => { if (finding) ui.toast(null); finding = false; lastArena = !!e.arena; audio.audioInit(); setMode('war', { online: true, ...e }); input.lockMouse(); });
bus.on('net:end', e => {
  if (e && e.reason !== 'over' && modeName === 'war') { setMode('town'); ui.toast(e.reason === 'left' ? 'You left the room' : 'The room closed', 3); }
});
bus.on('ui:results', ({ action }) => {
  if (action === 'again' && lastArena) enterArena();
  else if (action === 'again' && lastWarOpts.showcase) startTrial();
  else if (action === 'again') { setMode('war', lastWarOpts); input.lockMouse(); }
  else setMode('town');
});
bus.on('ui:pause', ({ action }) => {
  if (action === 'town') setMode('town');
  else if (action === 'menu') setMode('menu');
});
bus.on('input:key', e => {
  if (!e.down || e.repeat) return;
  const playing = (modeName === 'town' || (modeName === 'war' && war.isRunning())) && ui.depth() === 0;
  if (playing && !chatFocused && e.code==='KeyV') {
    viewMode.third=!viewMode.third;
    ui.toast(viewMode.third?'Third person':'First person',1.3);
  }
  if (playing && (e.code === 'Escape' || e.code === 'KeyP')) ui.openPause(modeName);
  if (playing && modeName === 'town' && (e.code === 'Enter' || e.code === 'KeyT')) chat.focus();
});
let chatFocused = false; bus.on('chat:focus', e => { chatFocused = e.focused; });

/* ---------- Settings (profile prefs written by the UI Settings screen) ---------- */
// volume 0..1 -> audio master gain; sensitivity 0.4..2 -> look speed; quality 'high'|'low' -> pixel ratio + shadow map size.
const prefs = () => ({ volume: 0.8, sensitivity: 1, quality: isTouch ? 'low' : 'high', ...(ctx.profile.get().prefs || {}) });
let quality = prefs().quality;
function applyShadowQuality() {
  post.setQuality(quality);
  const size = quality === 'low' || isTouch ? 1024 : gfx.tier === 2 ? 4096 : 2048;
  for (const sc of [war.scene, town.scene]) sc.traverse(o => {
    if (o.userData.lean) o.count = o.userData.lean[quality !== 'low' && gfx.tier === 2 ? 1 : 0];
    if (!o.isLight || !o.castShadow || !o.shadow || o.shadow.mapSize.x === size) return;
    o.shadow.mapSize.set(size, size); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } shadowFrame = 0;
  });
}
function applyPrefs() {
  const p = prefs();
  audio.setVolume(p.volume, p.music ?? 1, p.effects ?? 1); input.setSensitivity(p.sensitivity);
  const q = p.quality === 'low' ? 'low' : 'high';
  if (q !== quality) { quality = q; resize(); }
  applyShadowQuality();
}
bus.on('profile:change', e => { if (!e || !e.key || e.key === 'prefs' || e.key === 'reset' || e.key === 'all') applyPrefs(); });
bus.on('mode:change', applyShadowQuality);

/* ---------- Loop ---------- */
// Limit the 3D buffer by pixel count, independent of the CSS size and HUD.
// The lower bound scales with the display too, including ultrawide monitors.
let renderScale=1,lastPausedDraw=0;
function targetPixelRatio() {
  // Full tier draws up to 1.15x the display's own pixels and lets the browser scale down: calms grass, leaves and
  // fine stone that MSAA cannot reach.
  const full=quality!=='low'&&!isTouch&&gfx.tier===2, mid=quality!=='low'&&!isTouch&&gfx.tier===1;
  const pixels=quality==='low'?900000:isTouch?1250000:full?3700000:mid?2400000:1850000;
  const base=Math.min(full?view.dpr*1.15:view.dpr, quality==='low'?1:isTouch?1.25:full?2:1.5,
    Math.sqrt(pixels/Math.max(1,view.w*view.h)));
  return Math.max(Math.min(base,.5),base*renderScale);
}
function resizeScene(){
  renderer.setPixelRatio(targetPixelRatio());
  post.resize(view.w,view.h,renderer.getPixelRatio());
}
function resize() {
  view.w=innerWidth;view.h=innerHeight;view.dpr=Math.min(2,devicePixelRatio||1);
  renderer.setSize(view.w,view.h,false);
  resizeScene();
  hud.width=Math.round(view.w*view.dpr);hud.height=Math.round(view.h*view.dpr);
  ctx.hud.g.setTransform(view.dpr,0,0,view.dpr,0,0);
  war.resize(view.w,view.h);town.resize(view.w,view.h);
  shadowFrame=0;
}
let last = performance.now(), fps = 0, loopToken = 0, autoLoop = !TEST, booting = !TEST; // nothing is drawn behind the loading screen
function tick(dt) {
  const uiOpen = ui.depth() > 0;
  const live = (modeName === 'town' || (modeName === 'war' && war.isRunning())) && !uiOpen && !chatFocused;
  input.setActive(live);
  audio.landscape(live ? modeName : null, Math.hypot(mode.camera.position.x,mode.camera.position.z));
  // A local war match freezes while a menu (pause/settings) is on top; results/menu modes keep animating.
  // An online (co-op) match never freezes: the room keeps ticking for everyone.
  const frozen = modeName === 'war' && war.isRunning() && uiOpen && !(ctx.net && ctx.net.isOnline());
  renderer.info.reset();
  if(autoLoop && frozen && shadowFrame>0 && performance.now()-lastPausedDraw<400)return;
  if(frozen)lastPausedDraw=performance.now();
  if (!frozen) mode.update(dt);
  // Shadows are redrawn every 2nd or 3rd frame, but every frame while you move: a walking hero lit against a shadow
  // map from 2 frames ago is shaded by where the body was, which flickers on and around it (worst on phones).
  const cp = mode.camera.position, walking = (modeName === 'town' || modeName === 'war' && war.isRunning()) && shadowCam.distanceToSquared(cp) > 1e-6;
  shadowCam.copy(cp);
  renderer.shadowMap.needsUpdate = shadowFrame++ % (quality==='low'||renderScale<.85?3:2) === 0 || walking;
  post.setDesat(modeName === 'war' ? desatLevel() : 0); // never outside a match
  post.render(mode.scene, mode.camera);
  mode.afterRender(frozen ? 0 : dt);
}
// Exclude loading stalls and paused menus. Hysteresis lets a 60 Hz display
// recover detail after sustained headroom without continuously resizing.
// Nothing here changes the picture abruptly mid-fight: the effects tier (render targets are rebuilt, a hitch of its
// own) only drops while the player is dead, the match is over or no match is on; resolution adapts more quickly in a slow match
// and only comes back after 8 fast seconds in a row.
const adapt={sum:0,n:0,fast:0,slow:0,holdUntil:0,lastStep:-1e9,pendingTier:-1};
function resetWindow(){
  adapt.holdUntil=performance.now()+1100;
  adapt.sum=adapt.n=adapt.fast=adapt.slow=0;
}
bus.on('mode:change',resetWindow);
/** True when a tier change will not be seen mid-fight: no running match, match over, or the player is dead. */
function tierSafe(){
  if(modeName!=='war'||!war.isRunning())return true;
  const s=W.state; if(!s||s.over||!s.players)return true;
  for(let i=0;i<s.players.length;i++)if(s.players[i].id===ME)return !s.players[i].alive;
  return true;
}
function applyPendingTier(){
  if(adapt.pendingTier<0||!tierSafe())return;
  const t=adapt.pendingTier;adapt.pendingTier=-1;
  if(t>=gfx.tier||gfx.locked||quality==='low')return;
  gfx.tier=t;adapt.fast=0; // the expensive effects stay off for this session
  resizeScene();applyShadowQuality();resetWindow();
}
function adaptResolution(rawMs,now){
  applyPendingTier();
  if(document.hidden||!autoLoop||now<adapt.holdUntil||rawMs>250||rawMs<=0||
    (overlayEl.dataset.layout!=='stage'||overlayEl.classList.contains('hidden'))&&(ui.depth()||modeName==='boot'||modeName==='menu'))return; // character creation counts as play
  adapt.sum+=rawMs;adapt.n++;
  if(adapt.sum<950 || adapt.n<8)return;
  const avg=adapt.sum/adapt.n;
  adapt.sum=adapt.n=0;
  const old=renderScale;
  // A sustained 20-22 ms average already skips many frames on a 60 Hz
  // screen. React during a match while leaving menus and town alone.
  const playing = modeName==='war' && war.isRunning() && !ui.depth();
  const slow = avg > (playing ? 19.5 : 23);
  if(slow && gfx.tier>0 && !gfx.locked && quality!=='low' && adapt.pendingTier<0){
    if(++adapt.slow<(playing ? 2 : 3))return;
    // drop the expensive effects before touching resolution; applied now if safe, else at the next death / match end.
    // Until then the resolution steps below carry the load.
    adapt.pendingTier=avg>38?0:gfx.tier-1;adapt.slow=0;
    applyPendingTier();
    if(adapt.pendingTier<0)return;
  }
  adapt.slow=0;
  const canStep=now-adapt.lastStep>=(playing && slow ? 2200 : 4000);
  if(slow){
    adapt.fast=0;
    if(canStep)renderScale=Math.max(.64,renderScale-(playing && avg>30 ? .1 : .05));
  }else if(avg<17.6 && renderScale<1){
    if(++adapt.fast>=8 && canStep)renderScale=Math.min(1,renderScale+.05);
  }else adapt.fast=0;
  if(old!==renderScale){adapt.lastStep=now;resizeScene();resetWindow();}
}
function frame(now) {
  const raw = Math.max(0, now - last), dt = Math.min(0.1, raw / 1000); last = now;
  fps = fps ? fps * 0.95 + (dt > 0 ? 1 / dt : 0) * 0.05 : 60;
  if(document.hidden && !TEST){
    if(modeName==='war' && (!ui.depth() || ctx.net?.isOnline()))mode.update(dt);
    schedule();return;
  }
  adaptResolution(raw, now);
  try { tick(dt); } finally { schedule(); }
}
// rAF while visible; a 20 Hz timer while hidden (browsers throttle it to ~1 Hz, enough to keep booting/animating).
function schedule() {
  const tok = ++loopToken;
  if (!autoLoop || booting) return;
  if (document.hidden) setTimeout(() => { if (tok === loopToken) frame(performance.now()); }, 50);
  else requestAnimationFrame(now => { if (tok === loopToken) frame(now); });
}
document.addEventListener('visibilitychange',()=>{last=performance.now();resetWindow();shadowFrame=0;schedule();});
addEventListener('resize', resize);
resize(); applyPrefs(); schedule();

/* ---------- Background-tab test harness: window.__game.test (see docs/ARCHITECTURE.md) ---------- */
const errors = [];
if (TEST) addEventListener('error', e => errors.push(String(e.message || e.error)));
if (TEST) addEventListener('unhandledrejection', e => errors.push('unhandled: ' + String(e.reason && (e.reason.message || e.reason))));
let markReady; const ready = new Promise(r => { markReady = r; });
const glc = renderer.getContext(), px = new Uint8Array(4);
const syncGpu = () => glc.readPixels(0, 0, 1, 1, glc.RGBA, glc.UNSIGNED_BYTE, px); // blocks until the frame is drawn
const info = () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles });
const test = {
  ready, errors,
  /** Stop/resume the automatic loop (paused from the start with ?test=1). */
  pause(on = true) { autoLoop = !on; schedule(); return !autoLoop; },
  /** Advance the active mode n frames of dt seconds each (update + render + HUD), without rAF. */
  step(dt = 1 / 60, n = 1) { for (let i = 0; i < n; i++) tick(dt); return { mode: modeName, ...info() }; },
  /** Switch mode: 'menu' | 'town' | 'yard' (town at the training yard) | 'war' (opts -> war.enter). Waits for boot. */
  async go(name, opts = {}) {
    await ready; ui.clear();
    if (name === 'yard') setMode('town', { ...opts, at: 'yard' }); else setMode(name, opts);
    tick(1 / 60); tick(1 / 60);
    return modeName;
  },
  /** Render one frame to a JPEG. opts: { pos:[x,y,z], target:[x,y,z], fov, w, h (output size, default 640 wide),
   *  quality (0..1), hud (composite the 2D HUD) }. Positions are three.js world coords (y up). Without pos the
   *  active camera is used. Returns { url, calls, triangles, w, h }. */
  snap(opts = {}) {
    let cam = mode.camera;
    if (opts.pos) {
      cam = mode.camera.clone(); cam.matrixAutoUpdate = true; cam.position.set(...opts.pos); cam.quaternion.identity();
      if (opts.fov) cam.fov = opts.fov; cam.aspect = view.w / view.h;
      if (opts.target) cam.lookAt(...opts.target);
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    }
    renderer.info.reset(); renderer.shadowMap.needsUpdate = true; post.render(mode.scene, cam);
    const stats = info();
    const w = opts.w || 640, h = opts.h || Math.round(w * view.h / view.w);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.filter = gl.style.filter || 'none'; g.drawImage(gl, 0, 0, w, h); g.filter = 'none'; // CSS filter on the 3D canvas: the low-HP desaturation fallback when the post pass is off (post.js setDesat)
    if (opts.hud) g.drawImage(hud, 0, 0, w, h);
    return { url: c.toDataURL('image/jpeg', opts.quality || 0.8), ...stats, w, h };
  },
  /** snap(opts) and write it to <project>/.snaps/<name>.jpg via tools/serve.py (POST /__snap). Returns
   *  { file, calls, triangles }. Open the file with the Read tool instead of pasting data URLs into the chat. */
  async save(name, opts = {}) {
    const r = test.snap(opts), safe = String(name).replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, 76) + '.jpg';
    const res = await fetch('/__snap/' + safe, { method: 'POST', body: r.url });
    return { file: res.ok ? await res.text() : 'save failed: ' + res.status, calls: r.calls, triangles: r.triangles };
  },
  /** First-run path: wipe the (test) profile back to a new player and open character creation in menu mode.
   *  Use with ?profile=<name> so the real saved profile is not touched. */
  async create() {
    await ready; ctx.profile.reset(); setMode('menu', { keepUI: true }); ui.openCreate(); tick(1 / 60); return ui.depth();
  },
  /** Average ms per frame (update + render, GPU-synced) over n frames of dt. */
  perf(n = 60, dt = 1 / 60) {
    let sum = 0, max = 0;
    for (let i = 0; i < n; i++) { const t0 = performance.now(); tick(dt); syncGpu(); const ms = performance.now() - t0; sum += ms; max = Math.max(max, ms); }
    const ms = sum / n; return { ms: +ms.toFixed(2), max: +max.toFixed(2), fps: +(1000 / ms).toFixed(1), ...info() };
  },
};
// Debug handle for agents/tests (read-only use): window.__game
if (TEST) window.__game = { ctx, get mode() { return modeName; }, get fps() { return fps; }, get pixelRatio() { return renderer.getPixelRatio(); }, setMode, test };

boot.set('town', 1); boot.set('files', boot.files);
/** Wait for the rest of the town's pictures and models, at most a few seconds: a lost file must not keep anyone out. */
async function settle() {
  for (const t0 = performance.now(); filesPending() && performance.now() - t0 < 12000;) await new Promise(r => setTimeout(r, 50));
}
/** Everything the first frame needs, done behind the loading screen: shaders, then pictures one per frame. */
async function lightUp() {
  if (TEST) return;
  boot.set('light', 0); await breathe();
  try { await post.warm(mode.scene, mode.camera, async f => { boot.set('light', f * .6); await breathe(); }); } catch (e) { console.warn('warm-up skipped', e); }
  const maps = new Set();
  mode.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) if (m[k] && m[k].isTexture && m[k].image && !m[k].isRenderTargetTexture) maps.add(m[k]); });
  let i = 0, t0 = performance.now();
  for (const t of maps) {
    try { renderer.initTexture(t); } catch (e) { /* drawn later instead */ }
    i++; if (performance.now() - t0 > 12) { boot.set('light', .6 + .3 * i / maps.size); await breathe(); t0 = performance.now(); }
  }
  for (let n = 0; n < 4; n++) { tick(1 / 60); boot.set('light', .92 + n * .02); await breathe(); }
}
function reveal() { boot.done(); prefetchMindytown(); if (!booting) return; booting = false; last = performance.now(); resetWindow(); schedule(); }

loadCharacters({ file: (url, f) => boot.item(url, f), step: async f => { boot.set('archers', f * .6); await breathe(); } })
  .catch(e => { console.warn('Could not load character models, using simple archers', e); return false; })
  .then(async ok => {
    if (ok) {
      const people = [...TOWN.npcs.map(n => [n.id, n.outfit]), ...TOWN.walkers.map(w => [w.name, w.outfit])]; let n = 0;
      for (const [id, outfit] of people) { prepareOutfit(...(residents[id] || ['elf', 0]), outfit); boot.set('archers', .6 + .4 * ++n / people.length); await breathe(); }
    }
    if (!TEST) await settle();
    // First run (no saved profile yet): character creation in the observatory before entering play.
    const query = params;
    // This interactive preview has its own save. Keep the regular test harness paused.
    if (shopTest) {
      const visit=east=>town.teleport(east?18.38:-18.81,0,east?0:Math.PI);
      viewMode.third=false;
      setMode('town',{at:'spawn'});
      visit(params.get('shop')==='tailor');
      bus.on('input:key',e=>{
        if(e.down && !e.repeat && modeName==='town' && input.isActive() && !chatFocused && !ui.depth()){
          if(e.code==='Digit1'||e.code==='Digit2') visit(e.code==='Digit2');
        }
      });
      tick(1/60);reveal();markReady(true);last=performance.now();test.pause(false);
      return;
    }
    if (auraPreview) {
      // Local practice with stationary rivals so the streak survives inspection.
      ctx.profile.setRace('elf', 1, 0, false);
      ctx.profile.equip('outfit', 'suncrest');
      ctx.profile.grant('bows', 'long');
      ctx.profile.equip('bow', 'long');
      ctx.profile.setPref('tutorial', 'skip');
      viewMode.third = true;
      setMode('war', { difficulty: 'adaptive' });
      const state = war.getState();
      state.timeLimit = 15 * 60;
      for (const p of state.players) p.bot = null;
      const spots = [[5,12], [8.5,9.6], [8.5,14.9]];
      spots.forEach(([x,y], i) => Object.assign(state.players[i], {
        x, px:x, y, py:y, aimX:i ? -1 : 1, aimY:0, invulnT:0, streak:3, kills:3, best:3
      }));
      input.look.yaw = .10; input.look.pitch = -.16;
      tick(1/60); reveal(); markReady(true); last = performance.now(); test.pause(false);
      return;
    }
    if (bowPreview || dragonTest) {
      const play = () => setMode('war', { difficulty: 'easy' });
      if (bowPreview) {
        const outfit = params.get('outfit');
        if (ctx.cosmetics.catalog.outfits.some(o => o.id === outfit)) ctx.profile.equip('outfit', outfit);
        setMode('menu', { keepUI: true });
        ui.chooseBow(() => { audio.audioInit(); play(); input.lockMouse(); },
          { preview: true, selected: params.get('bow'), label: 'Start battle' });
      } else {
        const pick = ctx.cosmetics.catalog.bows.find(b => b.id === params.get('bow'));
        if (pick) { ctx.profile.grant('bows', pick.id); ctx.profile.equip('bow', pick.id); }
        play();
      }
      reveal(); markReady(true); last = performance.now(); test.pause(false);
      return;
    }
    const fresh = !ctx.profile.isCreated() && !query.get('room') && !query.has('coop') && !query.has('races');
    setMode('menu', fresh ? { keepUI: true } : undefined);
    if(query.has('races') && !query.get('room')) ui.openRace('elf');
    else if (fresh) ui.openCreate();
    else if(query.has('coop') && !query.get('room'))ui.openCoop();
    await lightUp(); reveal();
    markReady(true);
    // Invite links carry ?room=<code> (Mindblown and local rooms alike): join it straight away.
    const room = new URLSearchParams(location.search).get('room');
    if (room && ctx.net) ctx.net.join(room).catch(() => {});
  })
  .catch(e => { console.error('Start-up failed', e); reveal(); });

// Opt-in local benchmark. Uses a dedicated profile and the game's normal update and render path.
if (TEST && profileName==='renderbench' && location.hash==='#arena') {
  const report=document.createElement('output');
  report.style.cssText='position:fixed;top:12px;left:12px;padding:12px;color:white;background:#102033;z-index:99999';
  document.body.append(report);
  report.textContent='Loading arena…';
  test.ready.then(async()=>{
    await test.go('war');
    const sample=()=>{
      test.perf(4);
      const result=test.perf(16);
      report.textContent=gl.width+' × '+gl.height+' | '+result.ms+' ms/frame | '+result.fps+' fps | '+result.calls+' calls | '+result.triangles+' triangles';
    };
    report.textContent='Measuring local match…';
    setTimeout(sample,1800);
  });
}
