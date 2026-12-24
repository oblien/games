// OWNER: architect. Raw keyboard / mouse / touch state shared by town and war.
// Modes read intents (move axes, look yaw/pitch, draw held, dodge) instead of DOM events.
// Emits on the bus: 'input:key' {code, down, repeat}  (not emitted while typing in a text field)
import { isTouch, clamp } from './constants.js';
import { audioInit } from './audio.js';
import { bus } from './events.js';

export const SENS = 0.0022, TOUCH_SENS = 0.0065;
let sensK = 1; // look sensitivity multiplier (profile prefs.sensitivity, 0.4..2), set by main.js
export function setSensitivity(k) { sensK = Math.max(0.2, Math.min(3, Number.isFinite(+k) ? +k : 1)); }
export const keys = {};
// scale: look speed multiplier set by the active camera (zoomed in = slower, so the crosshair covers the same
// screen distance per mouse move at any zoom). 1 = normal.
export const look = { yaw: 0, pitch: 0, minPitch: -1.25, maxPitch: 1.25, scale: 1 };
export const touch = { move: null, look: null, fire: null };
let ultimatePresses = 0, releaseId = 0, pendingRelease = 0; // a new press drops an unread tap, or it would shoot before the draw
let sampled = false;
// Only synthesize a tap when the press was never seen by a game tick.
// Sampled draws already release through the normal held -> up transition.
function released() {
  if (!sampled) pendingRelease = ++releaseId;
  sampled = false;
}
export function consumeRelease() {
  const id = pendingRelease;
  pendingRelease = 0;
  sampled = !id && isDrawHeld();
  return id;
}
let surface = null, active = false, mouseDown = false, dodgeLatch = false;
// Touch buttons are hit-tested here; the mode that draws them supplies their geometry: () => {x,y,r} | null
let buttons = { fire: null, dodge: null };

const typing = e => { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable); };

export function initInput(canvas) {
  surface = canvas;
  addEventListener('keydown', e => {
    if (typing(e)) return;
    keys[e.code] = true;
    if (active && buttons.ultimate && e.code === 'KeyQ' && !e.repeat && !e.ctrlKey && !e.metaKey) ultimatePresses++;
    if (active && (e.code === 'Space' || e.code === 'ShiftLeft')) { dodgeLatch = true; e.preventDefault(); }
    bus.emit('input:key', { code: e.code, down: true, repeat: e.repeat });
  });
  addEventListener('keyup', e => { keys[e.code] = false; if (!typing(e)) bus.emit('input:key', { code: e.code, down: false, repeat: false }); });
  surface.addEventListener('mousedown', e => {
    audioInit(); if (!active) return;
    lockMouse();
    if (e.button === 0) { mouseDown = true; pendingRelease = 0; } if (e.button === 2) dodgeLatch = true;
  });
  addEventListener('mouseup', e => { if (e.button === 0 && mouseDown) { mouseDown = false; released(); } });
  addEventListener('mousemove', e => {
    if (!active || isTouch) return;
    const k = SENS * sensK * look.scale;
    look.yaw += e.movementX * k; look.pitch = clamp(look.pitch - e.movementY * k, look.minPitch, look.maxPitch);
  });
  addEventListener('blur', releaseAll);
  surface.addEventListener('contextmenu', e => e.preventDefault());
  surface.addEventListener('touchstart', e => {
    e.preventDefault(); audioInit(); if (!active) return;
    const W = innerWidth;
    for (const t of e.changedTouches) {
      const f = buttons.fire && buttons.fire(), d = buttons.dodge && buttons.dodge();
      const o = { id: t.identifier, sx: t.clientX, sy: t.clientY, x: t.clientX, y: t.clientY };
      const u = buttons.ultimate?.();
      if (u && Math.hypot(t.clientX - u.x, t.clientY - u.y) <= u.r) ultimatePresses++;
      else if (f && Math.hypot(t.clientX - f.x, t.clientY - f.y) < f.r + 12 && !touch.fire) { touch.fire = o; pendingRelease = 0; }
      else if (d && Math.hypot(t.clientX - d.x, t.clientY - d.y) < d.r + 10) dodgeLatch = true;
      else if (t.clientX < W * 0.4 && !touch.move) touch.move = o;
      else if (!touch.look) touch.look = o;
    }
  }, { passive: false });
  surface.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      for (const k of ['look', 'fire']) {
        const o = touch[k]; if (!o || o.id !== t.identifier) continue;
        const s = TOUCH_SENS * sensK * look.scale;
        look.yaw += (t.clientX - o.x) * s; look.pitch = clamp(look.pitch - (t.clientY - o.y) * s, look.minPitch, look.maxPitch);
        o.x = t.clientX; o.y = t.clientY;
      }
      if (touch.move && touch.move.id === t.identifier) { touch.move.x = t.clientX; touch.move.y = t.clientY; }
    }
  }, { passive: false });
  const touchEnd = e => { for (const t of e.changedTouches) for (const k of ['move', 'look', 'fire']) if (touch[k] && touch[k].id === t.identifier) {
    if (k === 'fire' && e.type === 'touchend') released();
    touch[k] = null;
  } };
  surface.addEventListener('touchend', touchEnd); surface.addEventListener('touchcancel', touchEnd);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
}
function releaseAll() { sampled = false; pendingRelease = ultimatePresses = 0; mouseDown = false; for (const k in keys) keys[k] = false; touch.move = touch.look = touch.fire = null; }

/** Gameplay input on/off. Off = UI on top: releases held buttons and the pointer lock. */
export function setActive(on) {
  if (active === !!on) return;
  active = !!on;
  if (!active) { sampled = false; pendingRelease = ultimatePresses = 0; mouseDown = false; dodgeLatch = false; touch.move = touch.look = touch.fire = null; unlockMouse(); }
}
export const isActive = () => active;
export function setTouchButtons(b) { sampled = false; pendingRelease = ultimatePresses = 0; buttons = { fire: null, dodge: null, ...b }; }
export function lockMouse() { if (isTouch || !surface || document.pointerLockElement === surface) return; try { const r = surface.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
export function unlockMouse() { try { if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); } catch (e) {} }
export const isLocked = () => !!surface && document.pointerLockElement === surface;
/** Movement axes in view space: f = forward, r = right, each -1..1 (keyboard or left touch stick). */
export function readMoveAxes() {
  let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  let r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  if (touch.move) { r = clamp((touch.move.x - touch.move.sx) / 55, -1, 1); f = clamp(-(touch.move.y - touch.move.sy) / 55, -1, 1); }
  return { f, r };
}
export const isDrawHeld = () => mouseDown || !!touch.fire;
export function consumeUltimate(oneAtATime = false) {
  if (!ultimatePresses) return false;
  ultimatePresses = oneAtATime ? ultimatePresses - 1 : 0;
  return true;
}
export function consumeDodge() { const d = dodgeLatch; dodgeLatch = false; return d; }
