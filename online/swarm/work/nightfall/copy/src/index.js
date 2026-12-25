import { nearStation } from './deck.js';
import { hud } from './ui.js';
import { scene } from './scene.js';
import { steering } from './control.js';
import { connect } from './link.js';
import { audio } from './audio.js';
import { record } from './record.js';
import { stations } from './layout.js';

export function mount(root, game) {
  const ui = hud(root),
    { el } = ui,
    stage = scene(el.world),
    music = audio(),
    book = record(game);
  let state,
    loaded = false,
    focused = true,
    top = 64,
    bottom = 0,
    auto = -1,
    autoRepair = false,
    dirty = true;
  const allowed = () => loaded && focused && state && !net.status;
  const canWalk = () =>
    allowed() &&
    state.me >= 0 &&
    !ui.menu &&
    !state.work &&
    !state.intro &&
    (state.phase === 'lobby' || state.phase === 'play');
  const pad = steering(
    el,
    stage,
    () => state,
    canWalk,
    (...args) => {
      auto = -1;
      return net.send(...args);
    },
  );
  function clear() {
    auto = -1;
    autoRepair = false;
    pad.reset();
  }
  const net = connect(game, (s) => {
    const prev = state,
      p = s.players[s.me],
      was = prev?.players[prev.me];
    if (
      !prev ||
      s.token !== prev.token ||
      s.phase !== prev.phase ||
      p?.dead !== was?.dead ||
      s.work?.id !== prev.work?.id ||
      p?.transition !== was?.transition
    ) {
      auto = -1;
      pad.reset(false);
      ui.reset();
      if (s.phase === 'result') {
        book.complete(s);
        music.play(s.final.crew ? 587 : 220, 0.4, 1);
      } else if (s.phase === 'vote') {
        music.play(784, 0.4, 0.4);
        music.play(394, 0.4, 0.7, 0.21);
      } else if (p?.dead && !was?.dead && s.phase === 'play') {
        music.play(102, 0.5, 0.5, 0, 'triangle');
        ui.toast('Ghost channel · Keep working on your tasks.', 3600);
      } else if (s.finished && prev?.work && prev.finished !== s.finished) {
        music.play(622, 0.26, 0.38);
        music.play(932, 0.26, 0.52, 0.11);
        ui.toast(s.role === 'killer' ? 'Task faked' : 'Task complete');
      }
    }
    if (s.work && prev?.work?.bad < s.work.bad) music.play(132, 0.28, 0.18);
    if (s.work && prev?.work?.step < s.work.step) music.ring(s.work.step % 4);
    if (s.flash >= 0 && s.flash !== prev?.flash) music.play(94, 0.45, 0.28, 0, 'sawtooth');
    if (s.leak && !prev?.leak) {
      music.play(380, 0.32, 0.4);
      music.play(240, 0.4, 0.32, 0.2);
      ui.toast(s.role === 'killer' ? 'Flood started · Guard the valves' : 'Pressure breach · Tap To valve');
    } else if (!s.leak && prev?.leak && s.phase === 'play') ui.toast('Pressure restored');
    if (s.scan && !prev?.scan) {
      music.play(1200, 0.5, 0.28);
      ui.toast('Sonar · Room counts on your map');
    }
    if (s.dark && !prev?.dark) ui.toast('Lights out', 1400);
    if (s.intro === 0 && prev?.intro && s.phase === 'play') music.play(440, 0.3, 0.22);
    stage.receive(s);
    state = s;
    dirty = true;
    if (autoRepair && !s.leak?.sites.includes(auto)) {
      auto = -1;
      autoRepair = false;
    }
    if (auto !== -1 && p && !p.move && !p.busy && nearStation(p) === auto) {
      auto = -1;
      net.send(autoRepair ? 'seal' : 'task');
      autoRepair = false;
    }
  });
  function show(menu) {
    clear();
    ui.open(menu);
    dirty = true;
  }
  function click(btn) {
    if (!btn || btn.disabled || btn.hidden || btn.closest('[hidden]') || !focused) return;
    music.play(420, 0.09, 0.11);
    const key = btn.id,
      d = btn.dataset,
      s = state;
    dirty = true;
    if (key === 'join' || (key === 'start' && s?.count === 1)) {
      if (game.openRoom) game.openRoom();
      else el.fallback.hidden = false;
      return;
    }
    if (!allowed()) return;
    const send = net.send;
    if (key === 'discuss') {
      game.openChat?.();
      return;
    }
    if (key === 'donePlan') {
      show('');
      return;
    }
    if (d.rule) {
      send('set', d.rule, d.rule === 'radio' ? d.choice : Number(d.choice));
      return;
    }
    if (key === 'objective' && s.phase === 'lobby') {
      show('plan');
      return;
    }
    if (key === 'start' || key === 'replay') {
      send('begin');
      return;
    }
    if (key === 'back') {
      send('lobby');
      return;
    }
    if (key === 'close') {
      if (s.work) send('exit');
      else show('');
      return;
    }
    if (d.tile !== undefined && s.work) {
      let n = +d.tile;
      if (s.work.i === 2) {
        if (n < 4) {
          ui.plug(n);
          return;
        }
        if (ui.wire < 0) {
          ui.toast('Choose a plug on the left first');
          return;
        }
        n = ui.wire * 4 + n - 4;
        ui.plug(-1);
      }
      send('key', s.work.id, n);
      return;
    }
    if (d.vote !== undefined && s.vote) {
      ui.choose(+d.vote);
      return;
    }
    if (key === 'confirm' && s.vote && ui.choice !== null) {
      send('ballot', ui.choice, s.vote.id);
      return;
    }
    if (d.station !== undefined) {
      show('');
      pad.approach(+d.station);
      return;
    }
    if (d.exit !== undefined) {
      show('');
      send('hatch', +d.exit);
      return;
    }
    if (!canWalk()) return;
    if (key === 'map' || key === 'hatch') {
      show(key === 'map' ? 'map' : 'tunnel');
      return;
    }
    if (key === 'objective' && +d.route < 0) {
      show('map');
      return;
    }
    if (key === 'objective' || key === 'work') {
      const i = key === 'work' ? +d.goal : +d.route;
      const repair = s.leak?.sites.includes(i) && s.role === 'crew' && !s.players[s.me].dead;
      if (i === nearStation(s.players[s.me])) {
        clear();
        send(repair ? 'seal' : 'task');
      } else if (stations[i]) {
        pad.approach(i);
        auto = i;
        autoRepair = !!repair;
        ui.toast('Walking to ' + stations[i].name, 1120);
      }
      return;
    }
    if (key === 'kill') send(key, s.victim);
    if (['call', 'report', 'dark', 'sonar', 'breach'].includes(key)) send(key);
  }
  root.addEventListener('pointerdown', music.arm, { passive: true });
  root.addEventListener('click', (e) => click(e.target.closest('button')));
  addEventListener('keydown', (e) => {
    if (!allowed() || e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
    const k = e.code;
    music.arm();
    if (k === 'Escape' && (state.work || ui.menu)) {
      click(el.close);
      return;
    }
    if (k === 'KeyM' && ui.menu === 'map') {
      show('');
      return;
    }
    if (state.intro && state.me >= 0 && pad.press(k)) {
      e.preventDefault();
      return;
    }
    if (!canWalk()) return;
    if (pad.press(k)) {
      e.preventDefault();
      return;
    }
    if (/^Digit[1-8]$/.test(k)) {
      pad.approach(+k[5] - 1);
      return;
    }
    const action = {
      KeyM: 'map',
      KeyQ: 'kill',
      KeyE: 'work',
      KeyR: 'report',
      KeyZ: 'dark',
      KeyC: 'sonar',
      KeyX: 'breach',
      KeyF: 'hatch',
      KeyV: 'call',
    }[k];
    if (action) click(el[action]);
  });
  for (const k of ['blur', 'pagehide', 'resize']) addEventListener(k, clear);
  document.addEventListener('visibilitychange', clear);
  function change(old) {
    if (game.snapshot.session !== old?.session) {
      pad.reset(false);
      state = null;
      ui.idle();
      dirty = true;
    }
    net.change();
  }
  change();
  stage.ready
    .then(() => {
      loaded = true;
      el.hud.dataset.loaded = '1';
    })
    .catch(() => {
      el.waiting.hidden = false;
      el.waiting.textContent = 'Lab unavailable. Reload to try again.';
    });
  let last = 0,
    check = 0,
    lastMix = 0,
    frames = 0,
    stats = 0,
    quality = 1,
    adaptive = true,
    stableWindows = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (!loaded || !game.snapshot.online) return;
    net.advance(now);
    pad.update(now);
    if (!state || net.status) {
      el.waiting.hidden = false;
      el.waiting.textContent = net.status || 'Entering the lab…';
      return;
    }
    if (dirty || now - check > 170) {
      ui.draw(state, book.text, now);
      check = now;
      dirty = false;
    }
    // Optional distance mixing goes only to the local player. The game never sees audio or tokens.
    if (game.snapshot.voiceRange && now - lastMix >= 100 && state.players[state.me]?.x != null) {
      const positions = {};
      for (const seat of game.snapshot.players) {
        const alias = seat.slice(-4).toUpperCase();
        const p = state.players.find((q) => q.alias === alias);
        if (p?.x != null) positions[seat] = [p.x, p.y];
      }
      game.positions?.(positions);
      lastMix = now;
    }
    const covered = !focused || !el.sheet.hidden;
    if (covered || !last || now - last > 500) {
      stats = now;
      frames = 0;
    }
    const elapsed = now - last;
    if (document.hidden || elapsed < (covered ? 138 : 10) || state.players[state.me]?.x == null) return;
    stage.paint(state, now / 1000, Math.min(0.091, elapsed / 1000), top, bottom);
    last = now;
    frames++;
    if (now - stats > 960) {
      const fps = Math.round((1000 * frames) / (now - stats));
      if (!el.fps.hidden) el.fps.textContent = fps + ' FPS';
      // Keep UI text at CSS resolution. Scale only the world. Require sustained
      // headroom before growing the framebuffer to avoid oscillation on phones.
      if (adaptive && frames >= 4) {
        const floor = Math.max(0.68, 0.81 / Math.min(1.35, Math.max(1, devicePixelRatio)));
        const previous = quality;
        stableWindows = fps >= 57 ? stableWindows + 1 : 0;
        if (fps < 50) quality = Math.max(floor, quality - (fps < 42 ? 0.14 : 0.08));
        if (stableWindows >= 8) {
          stableWindows = 0;
          quality = Math.min(1, quality + 0.07);
        }
        if (previous !== quality) stage.configure(quality);
      }
      stats = now;
      frames = 0;
    }
  }
  requestAnimationFrame(loop);
  return {
    change,
    event: net.event,
    focus(on) {
      focused = on;
      if (!on) clear();
      music.focus(on);
    },
    viewport({ insets }) {
      top = insets.top;
      bottom = insets.bottom;
      for (const [k, v] of Object.entries(insets)) root.style.setProperty('--' + k[0], v + 'px');
    },
    sound: music.enable,
    graphicsOptions: ['resolution', 'fps'],
    graphics(o) {
      el.fps.hidden = !o.fps;
      if (adaptive && o.resolution === 'auto') return;
      adaptive = o.resolution === 'auto';
      stableWindows = 0;
      quality = { low: 0.65, balanced: 0.83, high: 1 }[o.resolution] ?? 1;
      stage.configure(quality);
    },
  };
}
