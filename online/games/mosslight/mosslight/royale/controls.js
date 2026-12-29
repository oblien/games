import { input } from './match.js';
import { clamp, delta } from './map.js';
import { gunOf, cameraPose, trace } from './combat.js';
import { mounted } from './kinetics.js';
import { lift as dropLift } from './deployment.js';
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
  const cam = cameraPose(
    p,
    i.yaw,
    p.chute && !s.field.wide ? Math.min(-0.18, i.pitch) : i.pitch,
    close ? 1 : 0,
    s.field,
  );
  const max = s.field.wide ? 440 : s.field.island ? 56 : 119;
  const { x, z } = trace(s.players, p, cam, cam.d, max, s);
  if (s.field.wide) {
    if (s.field.insideMap(x, z)) return { x, z };
    let lo = 0,
      hi = 1;
    for (let i = 0; i < 12; i++) {
      const m = (lo + hi) / 2;
      if (s.field.insideMap(p.x + (x - p.x) * m, p.z + (z - p.z) * m)) lo = m;
      else hi = m;
    }
    return { x: p.x + (x - p.x) * lo, z: p.z + (z - p.z) * lo };
  }
  const k = Math.min(1, max / Math.max(1, Math.hypot(x, z)));
  return { x: x * k, z: z * k };
}

export function controller($, net, ui, touch, sounds) {
  const canvas = $('battle'),
    pad = $('pad'),
    pointers = new Map(),
    state = input(),
    keys = new Set();
  let sprint = false,
    dx = 0,
    dz = 0,
    dive = false,
    tracking = false,
    aimingFrag = false,
    lift = false,
    sliding = false,
    flying = false,
    dropBias = 0,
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
    // Cancel ownership before releasing capture. Opening the map or switching
    // apps during a grenade hold must never throw it on return.
    for (const [el, id] of pointers) {
      pointers.delete(el);
      el.classList.remove('held');
      if (el.hasPointerCapture(id)) el.releasePointerCapture(id);
    }
    recenter();
    release();
  }
  function turn(x, y, phone = false) {
    if (!active()) return;
    if (tracking && Math.hypot(x, y) > (phone ? 2.8 : 1)) tracking = false;
    const g = net.local() ? gunOf(net.local()) : null;
    const speed =
      (ui.sensitivity() * (phone ? 2.45 / Math.max(345, Math.min(innerHeight, innerWidth)) : 0.00255)) /
      (!aimingFrag && (touchAim || mouseAim) && g ? (mounted(net.local()) ? 1.33 : g.zoom) : 1);
    state.yaw += x * speed * invertX;
    state.yaw = Math.atan2(Math.sin(state.yaw), Math.cos(state.yaw));
    state.pitch = clamp(state.pitch - y * speed * invertY * (phone ? 0.8 : 1), -1.34, 1.31);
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
    if (touch) return;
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
  // The thumbstick, view, trigger and jump each own a pointer. A second
  // contact must never steal the first or rely on a synthetic primary click.
  function hold(el, start, move, stop) {
    el.onpointerdown = (e) => {
      if (!active() || el.disabled || (!touch && el === canvas)) return;
      if (
        el === canvas &&
        e.pointerType !== 'mouse' &&
        e.clientX < Math.min(248, innerWidth * 0.43) &&
        e.clientY > innerHeight * 0.54 &&
        !pointers.has(pad)
      )
        return pad.onpointerdown(e);
      if (pointers.has(el)) return;
      e.preventDefault();
      e.stopPropagation();
      sounds.unlock();
      pointers.set(el, e.pointerId);
      el.setPointerCapture(e.pointerId);
      if (el !== canvas) el.classList.add('held');
      start(e);
    };
    el.onpointermove = (e) => {
      if (pointers.get(el) === e.pointerId) move?.(e);
    };
    el.onlostpointercapture =
      el.onpointercancel =
      el.onpointerup =
        (e) => {
          if (pointers.get(el) !== e.pointerId) return;
          pointers.delete(el);
          el.classList.remove('held');
          stop?.(e);
        };
  }
  function tap(id, action) {
    const el = $(id);
    if (touch) hold(el, action);
    el.onclick = (e) => {
      if (!touch || !e.detail) action(e);
    };
  }
  // Start responding on the first intentional movement. Filter finger
  // contact jitter only once, keeping slow, fine adjustments after it.
  function look(el, start, stop) {
    let x, y, moved;
    hold(
      el,
      (e) => {
        x = e.clientX;
        y = e.clientY;
        moved = false;
        start?.();
      },
      (e) => {
        const h = e.clientX - x,
          v = e.clientY - y;
        if (el === $('frag') && !aimingFrag) return;
        if (!moved && h * h + v * v < 4) return;
        moved = true;
        turn(h, v, true);
        x = e.clientX;
        y = e.clientY;
      },
      stop,
    );
  }
  look(canvas);
  look($('shoot'), trigger, () => {
    fire = dive = false;
  });
  let originX, originY, radius;
  function stickTo(e) {
    const x = e.clientX - originX,
      z = originY - e.clientY;
    const length = Math.hypot(x, z);
    const reach = clamp((length / radius - 0.12) / 0.88, 0, 1);
    const scale = reach / (length || 1);
    dx = x * scale;
    dz = z * scale;
    sprint = reach >= (sprint ? 0.79 : 0.94);
    pad.classList.toggle('sprint', sprint);
    pad.firstChild.style.transform = 'translate(' + dx * radius + 'px,' + -dz * radius + 'px)';
  }
  function recenter() {
    dx = dz = 0;
    sprint = false;
    pad.classList.remove('sprint');
    pad.style.transform = pad.firstChild.style.transform = '';
  }
  hold(
    pad,
    (e) => {
      // Read layout once per gesture. A touch on the visible stick keeps its
      // centre. Starting on spare ground to its side brings it to the thumb.
      const b = pad.getBoundingClientRect();
      originX = b.x + b.width / 2;
      originY = b.y + b.height / 2;
      radius = b.width * 0.35;
      if (e.currentTarget === canvas) {
        pad.style.transform = 'translate(' + (e.clientX - originX) + 'px,' + (e.clientY - originY) + 'px)';
        originX = e.clientX;
        originY = e.clientY;
      }
      stickTo(e);
    },
    stickTo,
    recenter,
  );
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
  look($('frag'), prepare, (e) => {
    if (e.type === 'pointerup') toss();
    else aimingFrag = false;
  });
  // Support keyboard activation of the focused button as well.
  $('frag').onclick = (e) => {
    if (!e.detail) {
      prepare();
      toss();
    }
  };
  const zoom = () => (touchAim = !touchAim);
  look($('ads'), zoom);
  $('ads').onclick = (e) => {
    if (!e.detail) zoom();
  };
  tap('kneel', () => (crouch = !crouch));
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
  tap('track', () => {
    if (canPlay()) tracking = !tracking;
  });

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
    tap(id, () => net.action(action));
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
  addEventListener('pagehide', reset);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
  });
  if (touch) matchMedia('(orientation: portrait)').addEventListener('change', reset);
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
    tap,
    capture,
    release,
    invert(x, y) {
      invertX = x;
      invertY = y;
    },
    init(p) {
      reset();
      state.yaw = p?.yaw ?? 0;
      dropBias = dropLift(p, net.state?.field) * 0.69;
      state.pitch = p?.chute ? (net.state.field.wide ? -0.085 - dropBias : -0.42) : (p?.pitch ?? 0);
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
        if (dropBias > 0) {
          const next = Math.min(dropBias, dropLift(p, net.state.field) * 0.69);
          const change = Math.min(dropBias - next, dt * 0.41);
          state.pitch = clamp(state.pitch + change, -1.34, 1.31);
          dropBias -= change;
        }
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
      state.fast = on && !!(dive || down('ShiftLeft', 'ShiftRight') || sprint);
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
