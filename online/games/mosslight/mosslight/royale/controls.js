import { input } from './match.js';
import { clamp, delta } from './map.js';
import { gunOf, cameraPose, trace } from './combat.js';
import { mounted } from './kinetics.js';
import { HUNT } from './island-field.js';

// Follow the dragon's chest, leaving the head shot to manual aim. Correct
// for the over-shoulder camera, the zoom position and nearby scenery.
export function followBoss(s, p, i, dt) {
  const b = s.boss;
  if (!b?.hp) return;
  let yaw = i.yaw,
    pitch = i.pitch;
  const x = b.x + Math.sin(b.yaw) * 0.81 * b.scale,
    z = b.z - Math.cos(b.yaw) * 0.81 * b.scale;
  for (let n = 0; n < 3; n++) {
    const cam = cameraPose(p, yaw, pitch, (i.first && !mounted(p)) || i.aim ? 1 : 0, s.field);
    yaw = Math.atan2(x - cam.x, cam.z - z);
    pitch = clamp(Math.atan2(b.y - cam.y, Math.hypot(x - cam.x, z - cam.z)), -1.34, 1.31);
  }
  const f = 1 - Math.exp(-dt * 12.8);
  const a = i.yaw + delta(yaw, i.yaw) * f;
  i.yaw = Math.atan2(Math.sin(a), Math.cos(a));
  i.pitch += (pitch - i.pitch) * f;
}

// The marker uses the same camera and solid cover as an aimed shot. A
// skyward tap still gives the team a reachable point inside the coastline.
export function aimPin(s, p, i) {
  const close = (i.first && !mounted(p)) || i.aim;
  const cam = cameraPose(p, i.yaw, p.chute ? Math.min(-0.18, i.pitch) : i.pitch, close ? 1 : 0, s.field);
  const max = s.field.island ? 56 : 119;
  const { x, z } = trace(s.players, p, cam, cam.d, max, s);
  const k = Math.min(1, max / Math.max(1, Math.hypot(x, z)));
  return { x: x * k, z: z * k };
}

export function controller($, net, ui, touch, sounds) {
  const canvas = $('battle'),
    state = input(),
    keys = new Set();
  let dx = 0,
    dz = 0,
    dive = false,
    tracking = false,
    aimingFrag = false,
    lift = false,
    sliding = false,
    flying = false,
    kick = 0,
    climb = 0,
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
    aimingFrag =
      lift =
      sliding =
      flying =
      dive =
      crouch =
      mouseAim =
      fire =
      drag =
      touchAim =
      state.pressed =
        false;
    $('pad').firstChild.style.transform = '';
    release();
  }
  function turn(x, y, phone = false) {
    if (!active()) return;
    if (tracking && Math.hypot(x, y) > (phone ? 2.8 : 1)) tracking = false;
    const g = net.local() ? gunOf(net.local()) : null;
    const speed =
      (ui.sensitivity() * (phone ? 2.45 / Math.max(345, Math.min(innerHeight, innerWidth)) : 0.00255)) /
      ((touchAim || mouseAim) && g ? (mounted(net.local()) ? 1.33 : g.zoom) : 1);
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
    aimingFrag = false;
    fire = state.pressed = true;
  };
  function mark() {
    if (!canPlay()) return;
    const { x, z } = aimPin(net.state, net.local(), state);
    net.action('pin', x, z);
    sounds.click();
  }
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onmousedown = (e) => {
    if (!active() || touch) return;
    if (e.button === 0) {
      capture();
      trigger();
      drag = true;
    } else if (e.button === 1) {
      e.preventDefault();
      mark();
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
            stop(e);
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
  function prepare() {
    const p = net.local();
    if (canPlay() && p.frag && !p.chute && !p.cut && !mounted(p)) {
      aimingFrag = true;
      fire = state.pressed = false;
    }
  }
  function toss() {
    if (aimingFrag && canPlay()) net.action('frag', state.yaw, state.pitch);
    aimingFrag = false;
  }
  let fragX = 0,
    fragY = 0;
  hold(
    $('frag'),
    (e) => {
      fragX = e.clientX;
      fragY = e.clientY;
      prepare();
    },
    (e) => {
      if (aimingFrag) turn(e.clientX - fragX, e.clientY - fragY, true);
      fragX = e.clientX;
      fragY = e.clientY;
    },
    (e) => {
      if (e.type === 'pointerup') toss();
      else aimingFrag = false;
    },
  );
  // Support keyboard activation of the focused button as well.
  $('frag').onclick = (e) => {
    if (!e.detail) {
      prepare();
      toss();
    }
  };
  $('ads').onclick = () => (touchAim = !touchAim);
  $('kneel').onclick = () => (crouch = !crouch);
  hold(
    $('hop'),
    () => {
      lift = true;
      net.action('jump');
    },
    () => {},
    () => {
      lift = false;
    },
  );
  $('track').onclick = () => {
    if (canPlay()) tracking = !tracking;
  };

  for (const [id, action] of Object.entries({
    heal: 'med',
    reload: 'reload',
    weapon: 'slot',
    pickup: 'get',
    wall: 'wall',
    bloom: 'bloom',
    blade: 'cut',
    ride: 'ride',
    cycleDragon: 'cycle',
  }))
    $(id).onclick = () => net.action(action);
  const commands = {
    KeyE: 'get',
    KeyH: 'med',
    Digit1: 'primary',
    Digit2: 'secondary',
    KeyR: 'reload',
    Space: 'jump',
    KeyT: 'ride',
    Digit3: 'cycle',
    KeyB: 'wall',
    KeyX: 'bloom',
    KeyZ: 'cut',
  };
  addEventListener('keydown', (e) => {
    if (net.screen === 'island' || !ui.focused() || e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.repeat) {
      if (e.code === 'Space') e.preventDefault();
      return;
    }
    sounds.unlock();
    if (e.code === 'Escape' || (e.code === 'KeyP' && net.screen === 'play')) {
      e.preventDefault();
      ui.toggle('pauseMenu');
      return;
    }
    if (e.code === 'Tab' && net.screen === 'play' && (!ui.panel() || ui.panel() === 'scores')) {
      e.preventDefault();
      ui.toggle('scores');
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
    if (e.code === 'KeyG') prepare();
    if (e.code === 'KeyN') mark();
    if (e.code === 'KeyV') $('perspective').click();
    if (e.code === 'KeyC') crouch = !crouch;
    if (e.code === 'KeyF') trigger();
    if (e.code === 'KeyY' && net.state?.boss?.hp) $('track').click();
    if (e.code === 'KeyQ') touchAim = !touchAim;
  });
  addEventListener('keyup', (e) => {
    if (e.code === 'KeyG') toss();
    keys.delete(e.code);
    if (e.code === 'KeyF') fire = dive = false;
  });
  addEventListener('blur', reset);
  const down = (...k) => Number(k.some((c) => keys.has(c)));
  return {
    state,
    get tracking() {
      return tracking;
    },
    get aimingFrag() {
      return aimingFrag;
    },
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
      kick = climb = 0;
      tracking = touch && net.state?.mode === HUNT;
    },
    recoil(g) {
      const bump = g.kick * (state.crouch ? 0.65 : 1) * (state.aim ? 0.8 : 1);
      // Keep short weapon kick separate from sustained muzzle climb.
      // Feed the recoverable part into aim so the next round follows it.
      kick = Math.min(0.09, kick + bump * 0.84);
      const next = clamp(state.pitch + bump * 0.32, -1.34, 1.31);
      climb = Math.min(0.046, climb + next - state.pitch);
      state.pitch = next;
    },
    frame(dt, p) {
      const on = canPlay();
      if (!on || mounted(p) || !p?.frag || p.cut) aimingFrag = false;
      state.narrow = innerWidth < innerHeight * 0.86;
      state.first = $('perspective').textContent === 'TPP' && !mounted(p);
      if (on) {
        turn(
          (down('ArrowRight') - down('ArrowLeft')) * dt * 660,
          (down('ArrowDown') - down('ArrowUp')) * dt * 440,
        );
      }
      kick *= Math.exp(-dt * 18);
      const recover = climb * (1 - Math.exp(-dt * (fire ? 4.7 : 11.2)));
      if (!tracking) state.pitch = clamp(state.pitch - recover, -1.34, 1.31);
      climb -= recover;
      state.x = on ? clamp(dx + down('KeyD') - down('KeyA'), -1, 1) : 0;
      state.z = on ? clamp(dz + down('KeyW') - down('KeyS'), -1, 1) : 0;
      state.fast = on && !!(dive || down('ShiftLeft', 'ShiftRight') || Math.hypot(dx, dz) > 0.93);
      state.aim = on && !aimingFrag && !p?.cut && !p?.chute && (mouseAim || touchAim);
      if ((sliding && !p?.slide) || flying !== mounted(p)) crouch = false;
      flying = mounted(p);
      sliding = !!p?.slide;
      state.crouch = on && crouch;
      state.lift = on && !!(lift || down('Space'));
      if (on && tracking) followBoss(net.state, p, state, dt);
      state.assist = touch;
      state.fire = on && !aimingFrag && fire && !!p && (mounted(p) || gunOf(p).tag !== 'SEMI');
      if (!on || aimingFrag) state.pressed = false;
      $('ads').classList.toggle('active', state.aim);
      $('kneel').classList.toggle('active', crouch);
      return kick;
    },
  };
}
