import { clamp } from './district.js';

// Scale relative to the pad so small phones have the same useful range.
export function stickVector(x, y, radius) {
  const amount = Math.hypot(x, y),
    magnitude = clamp(amount / radius, 0, 1);
  if (magnitude < 0.16) return { x: 0, y: 0, sprint: false };
  const n = Math.min(1, (magnitude - 0.16) / 0.68) / amount;
  return { x: x * n, y: y * n, sprint: magnitude >= 0.95 };
}
export function controls(canvas, root, actions, audio) {
  const view = { yaw: 0, pitch: 0.055 };
  const keys = new Set(),
    pads = new Map();
  const joystick = root.querySelector('#pad'),
    knob = joystick.querySelector('i'),
    setup = root.querySelector('#setup');
  let focused = true,
    xSign = 1,
    ySign = 1,
    axis = stickVector(0, 0, 1),
    stick,
    drag;
  const allowed = () => focused && !setup.open;
  const release = () => {
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  };
  function resetStick() {
    stick = null;
    axis = stickVector(0, 0, 1);
    knob.style.transform = '';
    joystick.style.removeProperty('left');
    joystick.style.removeProperty('top');
    joystick.classList.remove('moving', 'running');
  }
  function clear() {
    resetStick();
    drag = null;
    keys.clear();
    pads.clear();
    for (const a of root.querySelectorAll('.down')) a.classList.remove('down');
    actions.cancelInput();
  }
  function look(mx, my, scale) {
    view.yaw += mx * xSign * scale;
    view.pitch = clamp(view.pitch + my * ySign * scale, -0.25, 1.08);
  }
  window.addEventListener('keydown', (e) => {
    if (!allowed() || e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.target instanceof HTMLButtonElement && ['Space', 'Enter'].includes(e.code)) return;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    audio.unlock();
    keys.add(e.code);
    if (e.code === 'KeyC') {
      if (document.pointerLockElement) release();
      else canvas.requestPointerLock?.()?.catch(() => {});
    }
    if (e.code === 'KeyE') actions.input('power');
    if (e.code === 'KeyF') actions.input('fly');
    if (e.code === 'Space' && !actions.mine()?.flying) actions.input('jump');
    if (e.code === 'Digit1') actions.start(true);
    if (e.code === 'Digit2') actions.start(false);
    if (e.code === 'KeyR') actions.lobby();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', clear);
  window.addEventListener('resize', clear);
  document.addEventListener('visibilitychange', clear);
  document.addEventListener('pointerlockchange', () =>
    root.classList.toggle('locked', !!document.pointerLockElement),
  );
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  root.addEventListener(
    'pointerdown',
    (e) => {
      audio.unlock();
      if (e.pointerType === 'touch') root.classList.add('touch');
    },
    true,
  );
  root.addEventListener('click', (e) => e.target.closest?.('button')?.blur());
  function steer(e) {
    if (stick?.id !== e.pointerId) return;
    axis = stickVector(e.clientX - stick.x, e.clientY - stick.y, stick.radius);
    knob.style.transform =
      'translate(' + axis.x * stick.radius * 0.69 + 'px,' + axis.y * stick.radius * 0.69 + 'px)';
    joystick.classList.toggle('running', axis.sprint);
  }
  function engage(e) {
    if (!allowed() || stick || joystick.hidden) return;
    const r = joystick.getBoundingClientRect();
    const base = e.currentTarget === joystick;
    const pad = r.width * 0.5;
    const x = base ? r.left + pad : clamp(e.clientX, r.left + pad, innerWidth * 0.45);
    const y = base ? r.top + pad : clamp(e.clientY, Math.min(innerHeight * 0.55, r.top + pad), r.top + pad);
    if (!base) {
      joystick.style.left = x - pad + 'px';
      joystick.style.top = y - pad + 'px';
    }
    stick = { id: e.pointerId, x: base ? x : e.clientX, y: base ? y : e.clientY, radius: pad * 0.81 };
    joystick.classList.add('moving');
    e.currentTarget.setPointerCapture(e.pointerId);
    steer(e);
  }
  joystick.onpointerdown = engage;
  joystick.onpointermove = steer;
  canvas.onpointerdown = (e) => {
    if (!allowed() || document.pointerLockElement) return;
    canvas.focus({ preventScroll: true });
    if (
      e.pointerType === 'touch' &&
      !joystick.hidden &&
      e.clientX < innerWidth * 0.45 &&
      e.clientY > innerHeight * 0.42
    ) {
      engage(e);
      return;
    }
    if (drag) return;
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      scale: e.pointerType === 'touch' ? clamp(2.6 / Math.min(innerHeight, innerWidth), 0.004, 0.008) : 0.005,
    };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!allowed() || document.pointerLockElement) return;
    if (stick?.id === e.pointerId) return steer(e);
    if (drag?.id !== e.pointerId) return;
    look(e.clientX - drag.x, e.clientY - drag.y, drag.scale);
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  document.addEventListener('mousemove', (e) => {
    if (allowed() && document.pointerLockElement === canvas) look(e.movementX, e.movementY, 0.0024);
  });
  function press(cmd) {
    if (cmd === 'down' || (cmd === 'jump' && actions.mine()?.flying)) return;
    actions.input(cmd);
  }
  for (const el of root.querySelectorAll('[data-cmd]')) {
    el.onpointerdown = (e) => {
      if (!allowed() || el.disabled) return;
      e.preventDefault();
      pads.set(e.pointerId, el);
      el.setPointerCapture(e.pointerId);
      el.classList.add('down');
      press(el.dataset.cmd);
    };
    el.onclick = (e) => {
      if (e.detail === 0 && allowed()) press(el.dataset.cmd);
    };
  }
  function end(e) {
    if (stick?.id === e.pointerId) resetStick();
    if (drag?.id === e.pointerId) drag = null;
    const el = pads.get(e.pointerId);
    pads.delete(e.pointerId);
    if (el && ![...pads.values()].includes(el)) el.classList.remove('down');
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    root.addEventListener(type, end, true);
  const held = (cmd) => {
    for (const el of pads.values()) if (el.dataset.cmd === cmd) return true;
    return false;
  };
  return {
    view,
    clear,
    release,
    focus(value) {
      focused = value;
      if (!value) {
        clear();
        release();
      }
    },
    invert(x, y) {
      xSign = x;
      ySign = y;
    },
    read(dt) {
      const key = (k) => Number(keys.has(k));
      view.yaw += (key('ArrowRight') - key('ArrowLeft')) * 2.35 * dt * xSign;
      const x = axis.x + key('KeyD') - key('KeyA'),
        z = -axis.y + key('KeyW') - key('KeyS') + key('ArrowUp') - key('ArrowDown');
      const n = Math.max(Math.hypot(x, z), 1),
        sin = Math.sin(view.yaw),
        cos = Math.cos(view.yaw);
      const c = actions.mine(),
        fly = c?.flying;
      if (c && (c.hidden !== -1 || c.search > 0 || c.out))
        return { dx: 0, dz: 0, up: false, down: false, sprint: false };
      return {
        dx: (x * cos + z * sin) / n,
        dz: (x * sin - z * cos) / n,
        up: !!(fly && (key('Space') || held('jump'))),
        down: !!(fly && (key('KeyQ') || held('down'))),
        sprint: !!(!fly && (key('ShiftLeft') || key('ShiftRight') || axis.sprint)),
      };
    },
  };
}
