import { clamp, approachPoint } from './layout.js';
const axes = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};
// A tap chooses a path. A drag becomes a floating joystick from that contact.
// A second finger can always use the action bar.
export function steering(el, stage, read, allowed, send) {
  const down = new Set(),
    pad = el.stick,
    knob = pad.firstChild;
  let touch = null,
    x = 0,
    y = 0,
    last = 0,
    aimX = 0,
    aimY = 0,
    changed = false,
    walkingTo = false;
  function transmit(now) {
    if (!allowed()) return;
    if (x === aimX && y === aimY && now - last < 205) {
      changed = false;
      return;
    }
    walkingTo = false;
    x = aimX;
    y = aimY;
    last = now;
    changed = false;
    stage.intent(x, y, send('walk', x, y));
  }
  function set(u, v, urgent = false) {
    const mag = Math.max(1, Math.hypot(u, v));
    aimX = Math.round((u / mag) * 100) / 100;
    aimY = Math.round((v / mag) * 100) / 100;
    changed = true;
    const now = performance.now();
    // Update local prediction on every finger change. Throttle only the packets.
    if (!urgent && x * x + y * y > 0 && (aimX !== x || aimY !== y)) stage.intent(aimX, aimY, -1);
    if (urgent || now - last >= 50 || (!x && !y) || (!aimX && !aimY)) transmit(now);
  }
  function release() {
    if (touch && el.world.hasPointerCapture(touch.id)) el.world.releasePointerCapture(touch.id);
    touch = null;
    pad.classList.remove('dragging');
    pad.style.removeProperty('left');
    pad.style.removeProperty('top');
    knob.style.transform = '';
  }
  function reset(stop = true) {
    const held = x || y || walkingTo;
    walkingTo = false;
    down.clear();
    release();
    x = y = aimX = aimY = 0;
    changed = false;
    last = 0;
    stage.intent(0, 0, stop && held ? send('walk', 0, 0) : 0);
  }
  function move(point) {
    if (!allowed() || !point) return;
    reset(false);
    walkingTo = true;
    stage.destination(point, send('go', point.x, point.y));
  }
  function approach(i) {
    move(approachPoint(read().me, i));
  }
  function keys() {
    let u = 0,
      v = 0;
    for (const k of down) {
      u += axes[k][0];
      v += axes[k][1];
    }
    set(clamp(u, -1, 1), clamp(v, -1, 1), true);
  }
  function press(k) {
    if (!axes[k]) return false;
    release();
    down.add(k);
    keys();
    return true;
  }
  addEventListener('keyup', (e) => {
    if (down.delete(e.code)) keys();
  });
  el.world.addEventListener('pointerdown', (e) => {
    if (!allowed() || touch || e.button !== 0) return;
    e.preventDefault();
    el.world.focus({ preventScroll: true });
    const { clientX: u, clientY: v } = e;
    const rect = pad.getBoundingClientRect(),
      a = rect.x + rect.width / 2,
      b = rect.y + rect.height / 2;
    const stick = rect.width > 0 && Math.hypot(u - a, v - b) <= rect.width * 0.65;
    touch = { id: e.pointerId, x: stick ? a : u, y: stick ? b : v, stick, drag: false };
    el.world.setPointerCapture(e.pointerId);
    if (stick) drag(e);
  });
  function drag(e) {
    if (!touch || e.pointerId !== touch.id || !allowed()) return;
    const u = e.clientX - touch.x,
      v = e.clientY - touch.y,
      len = Math.hypot(u, v);
    if (!touch.drag && len < 8 && !touch.stick) return;
    if (!touch.drag) {
      touch.drag = true;
      down.clear();
      pad.classList.add('dragging');
      pad.style.left = touch.x + 'px';
      pad.style.top = touch.y + 'px';
    }
    const radius = (touch.radius ??= pad.offsetWidth * 0.32);
    const strength = clamp((len - 5) / Math.max(14, radius - 4), 0, 1);
    const dx = len ? (u / len) * strength : 0,
      dy = len ? (v / len) * strength : 0;
    knob.style.transform = 'translate(' + dx * radius + 'px,' + dy * radius + 'px)';
    set(dx, dy);
  }
  el.world.addEventListener('pointermove', drag);
  el.world.addEventListener('pointerup', (e) => {
    if (e.pointerId !== touch?.id) return;
    if (touch.drag || touch.stick) {
      reset();
      return;
    }
    const p = stage.point(e.clientX, e.clientY);
    release();
    if (e.clientX >= 0 && e.clientX <= innerWidth && e.clientY >= 0 && e.clientY <= innerHeight) move(p);
  });
  for (const k of ['pointercancel', 'lostpointercapture'])
    el.world.addEventListener(k, (e) => {
      if (touch?.id === e.pointerId) reset();
    });
  return {
    press,
    approach,
    move,
    reset,
    update(now) {
      if (!allowed()) {
        // The player can hold a direction during their role card. Keyup
        // and focus loss still cancel it before the first playable frame.
        if (read()?.intro && down.size) return;
        if (touch || x || y || down.size) reset();
        return;
      }
      if ((changed && now - last >= 50) || ((x || y) && now - last >= 205)) transmit(now);
    },
  };
}
