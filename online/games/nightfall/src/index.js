import { nearStation } from './deck.js';
import { hud, toWin } from './ui.js';
import { scene } from './scene.js';
import { steering } from './control.js';
import { connect } from './link.js';
import { audio } from './audio.js';
import { record } from './record.js';
import { closet } from './closet.js';
import { roster } from './names.js';
import { deaths } from './deaths.js';
import { SCREENS } from './layout.js';

export function mount(root, game) {
  let dressed = 0;
  const wardrobe = closet(game, () => (dressed = 0)),
    ui = hud(root, wardrobe),
    { el } = ui,
    stage = scene(el.world),
    music = audio(),
    book = record(game),
    called = roster(game),
    death = deaths(el.death, el.endDeath, music, game);
  let state,
    loaded = false,
    focused = true,
    top = 64,
    bottom = 0,
    resume = '',
    dirty = true;
  const allowed = () => loaded && focused && state && !net.status;
  const canWalk = () =>
    allowed() &&
    state.me >= 0 &&
    !ui.menu &&
    !death.on &&
    !state.work &&
    !state.watch &&
    !state.intro &&
    !(state.inside >= 0) &&
    (state.phase === 'lobby' || state.phase === 'play');
  const pad = steering(
    el,
    stage,
    () => state,
    canWalk,
    (...args) => net.send(...args),
  );
  function clear() {
    pad.reset();
  }
  const net = connect(game, (s) => {
    const prev = state,
      p = s.players[s.me],
      was = prev?.players[prev.me];
    s.names = called(s.players);
    // Killed just now, and not voted out: show how. The killer is known to the dead, and to all when the round ends.
    const by = s.danger ?? s.final?.killer ?? -1,
      killed =
        prev?.phase === 'play' && prev.token === s.token && was && !was.dead && p?.dead && by >= 0 && by !== s.me;
    // News that has to wait until the scene is over.
    let after = null;
    if (death.on && (s.token !== prev?.token || s.phase === 'lobby')) death.stop();
    if (
      !prev ||
      s.token !== prev.token ||
      s.phase !== prev.phase ||
      p?.dead !== was?.dead ||
      s.work?.id !== prev.work?.id ||
      s.watch !== prev.watch ||
      p?.transition !== was?.transition
    ) {
      const same = s.token === prev?.token && s.phase === prev.phase && p?.dead === was?.dead;
      pad.reset(false, same && !s.work && !s.watch && !(s.inside >= 0));
      ui.reset();
      if (s.phase === 'result') {
        book.complete(s);
        after = () => music.play(s.final.crew ? 587 : 220, 0.4, 1);
        if (!killed && !death.on) after();
      } else if (s.phase === 'vote') {
        music.play(784, 0.4, 0.4);
        music.play(394, 0.4, 0.7, 0.21);
      } else if (p?.dead && !was?.dead && s.phase === 'play') {
        after = () =>
          state?.phase === 'play' &&
          ui.toast('You’re a ghost · You can still fix tasks. ' + s.names[s.danger] + ' is the killer.', 6000);
        if (!killed) after();
      } else if (s.finished && prev?.work && prev.finished !== s.finished) {
        music.play(622, 0.26, 0.38);
        music.play(932, 0.26, 0.52, 0.11);
        if (s.role === 'killer') ui.toast('Task faked');
        else {
          stage.fixed(prev.work.i);
          ui.toast(s.phase === 'play' ? '✓ Fixed · ' + toWin(s) + ' more to win' : '✓ Fixed', 2400);
        }
      }
    }
    if (s.work && prev?.work?.bad < s.work.bad) music.play(132, 0.28, 0.18);
    if (s.work && prev?.work?.step < s.work.step) music.ring(s.work.step % 4);
    if (s.flash >= 0 && s.flash !== prev?.flash) music.play(94, 0.45, 0.28, 0, 'sawtooth');
    if (s.leak && !prev?.leak) {
      music.play(380, 0.32, 0.4);
      music.play(240, 0.4, 0.32, 0.2);
      ui.toast(s.role === 'killer' ? 'Flood started · Guard the valves' : 'Pressure breach · Run to the red valves');
    } else if (!s.leak && prev?.leak && s.phase === 'play') ui.toast('✓ Flood stopped');
    if (prev?.leak && s.phase === 'play' && s.role === 'crew')
      for (const i of prev.leak.sites) if (!s.leak?.sites.includes(i)) stage.fixed(i);
    const inside = s.inside ?? -1,
      before = prev?.inside ?? -1;
    if (inside !== before && s.phase === 'play')
      music.play(inside < 0 ? 210 : before < 0 ? 150 : 180, 0.3, 0.28);
    if (s.scan && !prev?.scan) {
      music.play(1200, 0.5, 0.28);
      ui.toast('Sonar · Room counts on your map');
    }
    if (s.dark && !prev?.dark) ui.toast('Lights out', 1400);
    if (s.intro === 0 && prev?.intro && s.phase === 'play') music.play(440, 0.3, 0.22);
    stage.receive(s);
    state = s;
    dirty = true;
    if (killed) {
      clear();
      const who = (i) => ({ i, look: s.looks[i], name: s.names[i] });
      death.play({
        killer: who(by),
        victim: who(s.me),
        done() {
          dirty = true;
          after?.();
        },
      });
    }
    if (prev?.watch && !s.watch) {
      // Walked away from the screens: carry on with the key that is still down.
      if (resume && canWalk()) pad.press(resume);
      resume = '';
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
      send('set', d.rule, ['radio', 'meetings'].includes(d.rule) ? d.choice : Number(d.choice));
      return;
    }
    if (key === 'dress' && s.phase === 'lobby') {
      show('look');
      return;
    }
    if (key === 'doneLook') {
      show('');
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
      if (s.work || s.watch) send('exit');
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
    if (s.inside >= 0) {
      if (d.pipe !== undefined) send('hatch', +d.pipe);
      else if (key === 'hatch') send('climb');
      else if (key === 'dark' || key === 'breach') send(key);
      return;
    }
    if (!canWalk()) return;
    // Nothing walks for you: the map and the line under the progress bar only show where to go.
    if (key === 'map' || key === 'objective') {
      show('map');
      return;
    }
    if (key === 'hatch') {
      clear();
      send('hatch', s.vent);
      return;
    }
    if (key === 'work') {
      const i = nearStation(s.players[s.me]);
      const repair = s.leak?.sites.includes(i) && s.role === 'crew' && !s.players[s.me].dead;
      clear();
      send(repair ? 'seal' : i === SCREENS ? 'watch' : 'task');
      return;
    }
    if (key === 'kill') send(key, s.victim);
    if (['call', 'report', 'dark', 'sonar', 'breach'].includes(key)) send(key);
  }
  root.addEventListener('pointerdown', music.arm, { passive: true });
  let touched = null,
    touchedAt = 0;
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    // Already done by the touch below.
    if (btn && btn === touched && e.timeStamp - touchedAt < 600) return;
    click(btn);
  });
  // An iPhone makes no click while another finger is down. With one thumb on the stick, the buttons
  // around the lab would do nothing, so they act on the touch itself, each finger alone.
  root.addEventListener(
    'touchstart',
    (e) => {
      const btn = e.target.closest?.('#play button');
      if (!btn) return;
      // No click after this one, and two thumbs do not zoom the page or cancel the stick.
      if (e.cancelable) e.preventDefault();
      touched = btn;
      touchedAt = e.timeStamp;
      if (!btn.disabled)
        btn.animate?.([{ transform: 'scale(.93)' }, { transform: 'none' }], { duration: 160, easing: 'ease-out' });
      click(btn);
    },
    { passive: false },
  );
  // Safari zooms with its own event, whatever the touches were told.
  addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
  addEventListener('keydown', (e) => {
    if (!allowed() || e.metaKey || e.altKey || e.ctrlKey) return;
    const k = e.code;
    if (e.repeat) {
      // Still holding a direction after a menu, a meeting or a correction. Carry on
      // walking instead of waiting for the key to be released and pressed again.
      if (canWalk() && !pad.holding(k)) pad.press(k);
      return;
    }
    music.arm();
    if (death.on) {
      if (['Escape', 'Space', 'Enter'].includes(k)) {
        e.preventDefault();
        death.stop();
      }
      return;
    }
    if (k === 'Escape' && (state.work || ui.menu)) {
      click(el.close);
      return;
    }
    if (state.watch) {
      // Leave the screens, or simply walk off. A held direction carries on from here.
      if (/^(Key[WASDE]|Arrow|Escape)/.test(k)) click(el.close);
      if (/^(Key[WASD]|Arrow)/.test(k)) resume = k;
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
    if (state.inside >= 0) {
      const pipe = /^Digit[1-5]$/.test(k) && el.pipes.querySelector('[data-pipe="' + (k[5] - 1) + '"]');
      const button = pipe || { KeyF: el.hatch, KeyX: el.breach, KeyZ: el.dark }[k];
      if (button) click(button);
      else if (/^(Key[WASD]|Arrow)/.test(k)) ui.toast('Press F to climb out first', 1200);
      return;
    }
    if (!canWalk()) return;
    if (pad.press(k)) {
      e.preventDefault();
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
      KeyL: 'dress',
    }[k];
    if (action) click(el[action]);
  });
  addEventListener('keyup', (e) => {
    if (e.code === resume) resume = '';
  });
  for (const k of ['blur', 'pagehide', 'resize']) addEventListener(k, clear);
  document.addEventListener('visibilitychange', clear);
  function change(old) {
    if (game.snapshot.session !== old?.session) {
      pad.reset(false);
      state = null;
      death.stop();
      ui.idle();
      dirty = true;
    }
    net.change();
  }
  change();
  game.onPlayersChanged?.(() => {
    if (!state) return;
    state.names = called(state.players);
    dirty = true;
  });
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
    stableWindows = 0,
    patience = 8,
    raisedAt = -Infinity;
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
    // Tell the room what you wear until it knows: after joining, and after every change.
    if (
      wardrobe.look &&
      state.wears &&
      now - dressed > 900 &&
      String(wardrobe.look) !== String(state.wears)
    ) {
      dressed = now;
      net.send('dress', wardrobe.look);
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
    if (death.on) {
      death.paint(now, { top, bottom });
      stats = last = now;
      frames = 0;
      return;
    }
    const covered = !focused || (!el.sheet.hidden && !state.watch);
    if (covered || !last || now - last > 500) {
      stats = now;
      frames = 0;
    }
    const elapsed = now - last;
    if (document.hidden || elapsed < (covered ? 138 : 10) || state.players[state.me]?.x == null) return;
    stage.paint(
      state,
      now / 1000,
      Math.min(0.091, elapsed / 1000),
      top,
      bottom,
      state.watch && root.querySelector('#cctv'),
    );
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
        if (fps < 50) {
          quality = Math.max(floor, quality - (fps < 42 ? 0.14 : 0.08));
          // It was too much. Every change is a hitch of its own, so wait longer before the next try.
          if (now - raisedAt < 15000) patience = Math.min(120, patience * 3);
        }
        if (stableWindows >= patience && quality < 1) {
          stableWindows = 0;
          raisedAt = now;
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
