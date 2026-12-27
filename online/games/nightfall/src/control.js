import { clamp } from './layout.js';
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
// Rooms accept about 20 messages a second. Stay below that so none are discarded.
const PACE = 55;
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
    walkingTo = false,
    stopId = 0,
    stopped = 0,
    retries = 0;
  const walk = () => {
    const id = send('walk', x, y, stage.where(read()?.me));
    stopId = x || y ? 0 : id;
    stopped = performance.now();
    return id;
  };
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
    retries = 0;
    stage.intent(x, y, walk());
  }
  function set(u, v) {
    const mag = Math.max(1, Math.hypot(u, v)),
      oldX = aimX,
      oldY = aimY;
    aimX = Math.round((u / mag) * 100) / 100;
    aimY = Math.round((v / mag) * 100) / 100;
    changed = true;
    const now = performance.now();
    // Update local prediction on every finger change. Throttle only the packets. Compare with the last direction here,
    // not with the last one sent: a tap shorter than a packet would leave the diver walking by itself.
    if (aimX !== oldX || aimY !== oldY) stage.intent(aimX, aimY, -1);
    if (now - last >= PACE) transmit(now);
  }
  function release() {
    if (touch && el.world.hasPointerCapture(touch.id)) el.world.releasePointerCapture(touch.id);
    touch = null;
    pad.classList.remove('dragging');
    pad.style.removeProperty('left');
    pad.style.removeProperty('top');
    knob.style.transform = '';
  }
  // `keep`: a correction of the place. The finger is still down, so the walk goes on from there.
  function reset(stop = true, keep = false) {
    const held = x || y || aimX || aimY || walkingTo;
    walkingTo = false;
    down.clear();
    if (!keep) release();
    x = y = aimX = aimY = 0;
    changed = false;
    last = 0;
    retries = 0;
    stopId = 0;
    stage.intent(0, 0, stop && held ? walk() : 0);
  }
  function move(point) {
    if (!allowed() || !point) return;
    reset(false);
    walkingTo = true;
    stage.destination(point, send('go', point.x, point.y, stage.where(read().me)));
  }
  function keys() {
    let u = 0,
      v = 0;
    for (const k of down) {
      u += axes[k][0];
      v += axes[k][1];
    }
    set(clamp(u, -1, 1), clamp(v, -1, 1));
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
    touch.aim = [dx, dy];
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
    holding: (k) => down.has(k),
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
      // Corrected in the middle of a walk, with the finger still pointing somewhere.
      if (touch?.aim && !aimX && !aimY && (touch.aim[0] || touch.aim[1])) set(...touch.aim);
      if ((changed && now - last >= PACE) || ((x || y) && now - last >= 205)) transmit(now);
      // A stop is sent once. Repeat it if the referee never confirmed it, or the
      // diver would carry on walking there after the key was released.
      else if (stopId && read().ack >= stopId) stopId = 0;
      else if (stopId && !walkingTo && retries < 6 && now - Math.max(last, stopped) >= 260) {
        last = now;
        retries++;
        stage.intent(0, 0, walk());
      }
    },
  };
}
