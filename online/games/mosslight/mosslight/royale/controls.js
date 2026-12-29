import { input } from './match.js';
import { clamp } from './map.js';
import { gunOf } from './combat.js';

export function controller($, net, ui, touch, sounds) {
  const canvas = $('battle'),
    state = input(),
    keys = new Set();
  let dx = 0,
    dz = 0,
    dive = false,
    kick = 0,
    vel = 0,
    mouseAim = false,
    fire = false,
    touchAim = false,
    crouch = false,
    invertX = 1,
    invertY = 1;
  let captured = false,
    drag = false;
  const active = () => net.screen === 'play' && !ui.panel() && ui.focused();
  const canPlay = () => active() && net.local()?.hp > 0 && net.state.winner === null;
  const locked = () => canvas.getRootNode().pointerLockElement === canvas;
  const release = () => {
    captured = false;
    if (locked()) document.exitPointerLock();
  };
  function capture() {
    if (!active() || touch || locked()) return;
    canvas.focus({ preventScroll: true });
    captured = true;
    try {
      canvas.requestPointerLock()?.catch(() => {});
    } catch {}
  }
  function reset() {
    keys.clear();
    dx = dz = 0;
    dive = crouch = mouseAim = fire = drag = touchAim = state.pressed = false;
    $('pad').firstChild.style.transform = '';
    release();
  }
  function turn(x, y, phone = false) {
    if (!active()) return;
    const g = net.local() ? gunOf(net.local()) : null;
    const speed =
      (ui.sensitivity() * (phone ? 2.45 / Math.max(345, Math.min(innerHeight, innerWidth)) : 0.00255)) /
      ((touchAim || mouseAim) && g ? g.zoom : 1);
    state.yaw += x * speed * invertX;
    state.yaw = Math.atan2(Math.sin(state.yaw), Math.cos(state.yaw));
    state.pitch = clamp(state.pitch - y * speed * invertY, -1.34, 1.31);
  }
  const trigger = () => {
    if (!canPlay()) return;
    if (net.local().chute) {
      dive = true;
      return;
    }
    fire = state.pressed = true;
  };
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onmousedown = (e) => {
    if (!active() || touch) return;
    if (e.button === 0) {
      capture();
      trigger();
      drag = true;
    } else if (e.button === 2) {
      mouseAim = true;
      capture();
    }
  };
  addEventListener('mouseup', (e) => {
    if (e.button === 0) {
      fire = drag = dive = false;
    }
    if (e.button === 2) mouseAim = false;
  });
  addEventListener('mousemove', (e) => {
    if (active() && !touch && (locked() || drag || (captured && e.target === canvas)))
      turn(e.movementX, e.movementY);
  });
  document.addEventListener('pointerlockchange', () => {
    if (locked() && !active()) release();
    if (!locked() && captured) {
      captured = false;
      fire = mouseAim = false;
    }
  });
  canvas.onwheel = (e) => {
    if (canPlay()) {
      net.action('slot');
      e.preventDefault();
    }
  };
  function hold(el, start, move, stop) {
    let track = null;
    el.onpointerdown = (e) => {
      if (!active() || track !== null || (!touch && el === canvas)) return;
      e.preventDefault();
      e.stopPropagation();
      sounds.unlock();
      track = e.pointerId;
      el.setPointerCapture(track);
      start(e);
    };
    el.onpointermove = (e) => {
      if (track === e.pointerId) move(e);
    };
    el.onlostpointercapture =
      el.onpointercancel =
      el.onpointerup =
        (e) => {
          if (e.pointerId === track) {
            track = null;
            stop();
          }
        };
  }
  for (const btn of [canvas, $('shoot')]) {
    let x = 0,
      y = 0;
    hold(
      btn,
      (e) => {
        x = e.clientX;
        y = e.clientY;
        if (btn !== canvas) trigger();
      },
      (e) => {
        turn(e.clientX - x, e.clientY - y, true);
        x = e.clientX;
        y = e.clientY;
      },
      () => {
        if (btn !== canvas) fire = dive = false;
      },
    );
  }
  function stickTo(e) {
    const b = $('pad').getBoundingClientRect(),
      r = b.width * 0.35;
    const x = e.clientX - b.x - b.width / 2,
      z = e.clientY - b.y - b.height / 2;
    const n = Math.max(Math.hypot(x, z), r);
    dx = x / n;
    dz = -z / n;
    $('pad').firstChild.style.transform = 'translate(' + dx * r + 'px,' + -dz * r + 'px)';
  }
  hold($('pad'), stickTo, stickTo, () => {
    dx = dz = 0;
    $('pad').firstChild.style.transform = '';
  });
  $('ads').onclick = () => (touchAim = !touchAim);
  $('kneel').onclick = () => (crouch = !crouch);
  $('hop').onclick = () => net.action('jump');
  for (const [id, action] of Object.entries({
    heal: 'med',
    frag: 'frag',
    reload: 'reload',
    weapon: 'slot',
    pickup: 'get',
  }))
    $(id).onclick = () => net.action(action);
  const commands = {
    KeyE: 'get',
    KeyG: 'frag',
    KeyH: 'med',
    Digit1: 'primary',
    Digit2: 'secondary',
    KeyR: 'reload',
    Space: 'jump',
  };
  addEventListener('keydown', (e) => {
    if (net.screen === 'island' || !ui.focused() || e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.repeat) {
      if (e.code === 'Space') e.preventDefault();
      return;
    }
    if (e.code === 'Escape' || (e.code === 'KeyP' && net.screen === 'play')) {
      e.preventDefault();
      ui.toggle('pauseMenu');
      return;
    }
    if (e.code === 'KeyM' && net.screen === 'play') {
      ui.toggle('chart');
      return;
    }
    if (!active()) return;
    e.preventDefault();
    keys.add(e.code);
    if (commands[e.code]) net.action(commands[e.code]);
    if (e.code === 'KeyV') $('perspective').click();
    if (e.code === 'KeyC') crouch = !crouch;
    if (e.code === 'KeyF') trigger();
    if (e.code === 'KeyQ') touchAim = !touchAim;
  });
  addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (e.code === 'KeyF') fire = dive = false;
  });
  addEventListener('blur', reset);
  const down = (...k) => Number(k.some((c) => keys.has(c)));
  return {
    state,
    reset,
    capture,
    release,
    invert(x, y) {
      invertX = x;
      invertY = y;
    },
    init(p) {
      reset();
      state.yaw = p?.yaw ?? 0;
      state.pitch = p?.chute ? -0.42 : (p?.pitch ?? 0);
      kick = vel = 0;
    },
    recoil(g) {
      const bump = g.kick * (state.crouch ? 0.65 : 1) * (state.aim ? 0.8 : 1);
      kick += bump;
      state.pitch = clamp(state.pitch + bump * 0.35, -1.31, 1.32);
      vel += bump * 9;
    },
    frame(dt, p) {
      const on = canPlay();
      state.narrow = innerWidth < innerHeight * 0.86;
      state.first = $('perspective').textContent === 'TPP';
      if (on) {
        turn(
          (down('ArrowRight') - down('ArrowLeft')) * dt * 660,
          (down('ArrowDown') - down('ArrowUp')) * dt * 440,
        );
      }
      vel -= dt * vel * 8;
      kick = clamp(kick + vel * dt - kick * dt * 12, 0, 0.14);
      state.x = on ? clamp(dx + down('KeyD') - down('KeyA'), -1, 1) : 0;
      state.z = on ? clamp(dz + down('KeyW') - down('KeyS'), -1, 1) : 0;
      state.fast = on && !!(dive || down('ShiftLeft', 'ShiftRight') || Math.hypot(dx, dz) > 0.93);
      state.aim = on && !p?.chute && (mouseAim || touchAim);
      state.crouch = crouch;
      state.assist = touch;
      state.fire = on && fire && !!p && gunOf(p).tag !== 'SEMI';
      if (!on) state.pressed = false;
      $('ads').classList.toggle('active', state.aim);
      $('kneel').classList.toggle('active', crouch);
      return kick;
    },
  };
}
