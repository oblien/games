import { clamp } from '../island.js';

// Touch controls keep separate pointers for the camera, steering and pedals.
// Capture ends on panel changes, otherwise a hidden accelerator can stay down.
export function controls(ui, view, resume) {
  const keys = new Set(),
    pointers = new Map(),
    fingers = new Map();
  const stick = ui.el('stick'),
    lens = ui.el('lens'),
    nub = stick.firstElementChild;
  let stickId,
    radius,
    cx,
    cy,
    sx = 0,
    sz = 0,
    lookX = 1,
    lookY = 1,
    heldJump = false;
  function steer(e) {
    if (e.pointerId !== stickId) return;
    const dx = e.clientX - cx,
      dz = e.clientY - cy;
    const length = Math.max(radius, Math.hypot(dx, dz));
    sx = dx / length;
    sz = dz / length;
    nub.style.transform = 'translate(' + sx * radius + 'px,' + sz * radius + 'px)';
  }
  function releaseStick() {
    stickId = undefined;
    sx = sz = 0;
    nub.style.transform = '';
  }
  stick.onpointerdown = (e) => {
    if (stickId !== undefined || e.button !== 0) return;
    e.preventDefault();
    stickId = e.pointerId;
    stick.setPointerCapture(stickId);
    const r = stick.getBoundingClientRect();
    radius = r.width * 0.338;
    cx = r.left + r.width * 0.5;
    cy = r.top + r.height * 0.5;
    steer(e);
  };
  stick.onpointermove = steer;
  stick.onpointerup =
    stick.onpointercancel =
    stick.onlostpointercapture =
      (e) => {
        if (e.pointerId === stickId) releaseStick();
      };
  for (const button of ui.controls.querySelectorAll('[data-hold]')) {
    button.onpointerdown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, button);
      button.classList.add('cb-held');
      if (button.dataset.hold === 'jump') heldJump = true;
    };
    button.onpointerup =
      button.onpointercancel =
      button.onlostpointercapture =
        (e) => {
          pointers.delete(e.pointerId);
          for (const b of pointers.values()) if (b === button) return;
          button.classList.remove('cb-held');
        };
  }
  const span = () => {
    const [a, b] = fingers.values();
    return Math.max(10, Math.hypot(a.x - b.x, a.y - b.y));
  };
  lens.oncontextmenu = (e) => e.preventDefault();
  lens.onpointerdown = (e) => {
    if (fingers.size >= 2) return;
    e.preventDefault();
    lens.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  lens.onpointermove = (e) => {
    const v = view(),
      f = fingers.get(e.pointerId);
    if (!v || !f) return;
    const prev = fingers.size > 1 ? span() : 0;
    const dx = e.clientX - f.x,
      dy = e.clientY - f.y;
    f.x = e.clientX;
    f.y = e.clientY;
    if (prev) v.zoom = clamp((v.zoom * prev) / span(), 0.56, 1.95);
    else {
      v.yaw += dx * (e.pointerType === 'touch' ? 0.008 : 0.005) * lookX;
      v.tilt = clamp(v.tilt + dy * 0.005 * lookY, -0.36, 0.74);
    }
    v.free = 1.65;
  };
  lens.onpointerup = lens.onpointercancel = lens.onlostpointercapture = (e) => fingers.delete(e.pointerId);
  lens.onwheel = (e) => {
    e.preventDefault();
    if (view()) view().zoom = clamp(view().zoom + e.deltaY * 0.00092, 0.56, 1.95);
  };
  function reset() {
    keys.clear();
    heldJump = false;
    releaseStick();
    fingers.clear();
    for (const b of pointers.values()) b.classList.remove('cb-held');
    pointers.clear();
  }
  ui.box.addEventListener('pointerdown', resume, { capture: true });
  addEventListener('blur', reset);
  addEventListener('keyup', (e) => keys.delete(e.code));
  const held = (a, b, hold) => {
    if (keys.has(a) || keys.has(b)) return 1;
    if (hold) for (const b of pointers.values()) if (b.dataset.hold === hold) return 1;
    return 0;
  };
  return {
    reset,
    look(x, y) {
      lookX = x;
      lookY = y;
    },
    press(code) {
      keys.add(code);
      if (code === 'Space') heldJump = true;
    },
    sample(driving, dt) {
      const v = view();
      const turn = held('KeyL') - held('KeyJ');
      if (turn) {
        v.yaw += dt * turn * 1.9;
        v.free = 1.45;
      }
      const up = held('Space', null, 'jump'),
        accelerate = held('KeyW', 'ArrowUp', 'gas'),
        reverse = held('KeyS', 'ArrowDown', 'reverse'),
        shift = held('ShiftLeft', 'ShiftRight', 'boost');
      const jump = !!(heldJump || up);
      heldJump = false;
      return {
        x: sx + held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
        z: driving && (accelerate || reverse) ? (reverse ? 1 : -1) : sz + reverse - accelerate,
        yaw: v.yaw,
        jump,
        boost: !!shift || (!driving && Math.hypot(sx, sz) > 0.94),
        slide: !!held('Space', null, 'slide'),
        vertical: up - Number(!!(shift || held('KeyQ', null, 'vertical'))),
      };
    },
  };
}
