import { createView } from './view.js';
import { connect } from './network.js';
import { interfaceFor } from './interface.js';
import { controls } from './controls.js';
import { cityAudio } from './sound.js';
import { profile } from './profile.js';
import { objective } from './rules.js';
import { setupFor } from './rounds.js';
import { STEP } from './match.js';

export function mount(root, game) {
  const hud = interfaceFor(root);
  const view = createView(hud.canvas),
    audio = cityAudio();
  const wardrobe = profile(game, hud.el.coat, hud.message);
  const network = connect(game, (action, id, other) => {
    const mine = id === game.snapshot.self;
    if (mine || ['start', 'go', 'end', 'tag', 'turn', 'light'].includes(action)) audio.play(action);
    if (action === 'tag')
      hud.message(mine ? 'Caught!' : other === game.snapshot.self ? 'Tagged!' : 'A hider was caught');
    if (action === 'turn')
      hud.message(
        mine
          ? 'Caught! You’re a seeker now'
          : other === game.snapshot.self
            ? 'Tagged! Your pack grew'
            : 'Another cat joined the pack',
        1700,
      );
    if (action === 'light') hud.message(mine ? 'You lit a lantern!' : 'Lantern lit!', 1300);
    if (action === 'recover' && mine) hud.message('Back on the roof');
    if (mine && action === 'empty') hud.message('Empty · Try another spot', 1300);
    if (mine && action === 'full') hud.message('Someone’s already inside', 1250);
    if (mine && action === 'glide') hud.message('Wings tired · Landing', 1250);
  });
  const pad = controls(hud.canvas, root, network, audio);
  const setup = setupFor(hud.el, network, pad);
  const resetCamera = () => {
    pad.view.yaw = 0;
    pad.view.pitch = 0.055;
    pad.clear();
  };
  for (const mode of ['seek', 'hide']) {
    hud.el[mode].onclick = () => {
      network.start(mode === 'seek');
      syncSession();
      setup.update(game.snapshot);
      hud.canvas.focus({ preventScroll: true });
    };
  }
  let confirmReturn;
  function cancelReturn() {
    clearTimeout(confirmReturn);
    confirmReturn = undefined;
    hud.el.again.classList.remove('confirm');
  }
  hud.el.again.onclick = () => {
    if (!confirmReturn) {
      hud.message('Tap again to return to the lobby', 2200);
      hud.el.again.classList.add('confirm');
      confirmReturn = setTimeout(cancelReturn, 2200);
    } else {
      cancelReturn();
      network.lobby();
    }
  };
  let frames = 0,
    statsTime = 0;
  let dtAcc = 0,
    last = performance.now(),
    prevPhase = '',
    lastRound = -1,
    previousSession = '',
    lastRender = 0,
    participated = false;
  // A room event may be followed by a tap before the next WebGL frame.
  // Never apply a stale session reset after the new input has started.
  function syncSession() {
    const s = game.snapshot,
      w = network.world;
    if (previousSession === s.session && lastRound === w.round) return;
    resetCamera();
    cancelReturn();
    previousSession = s.session;
    lastRound = w.round;
    participated = false;
  }
  syncSession();
  setup.update(game.snapshot);
  function simulate() {
    syncSession();
    const now = performance.now(),
      elapsed = Math.max(0, Math.min(0.5, (now - last) / 1000));
    last = now;
    dtAcc += elapsed;
    const cmd = pad.read(elapsed);
    while (dtAcc >= STEP) {
      network.step(cmd, STEP);
      dtAcc -= STEP;
    }
    network.send(cmd);
  }
  let interactive = true;
  function render() {
    simulate();
    const now = performance.now();
    // Continue hosting and processing input at their own cadence. Pause
    // expensive drawing between updates under ONVO's open panels.
    if (!interactive && now - lastRender < 80) {
      requestAnimationFrame(render);
      return;
    }
    const dt = Math.max(0.001, Math.min(0.3, (now - lastRender) / 1000));
    lastRender = now;
    const s = game.snapshot,
      w = network.world,
      mine = network.mine();
    if (mine && (w.phase === 'hide' || w.phase === 'hunt')) participated = true;
    if (prevPhase !== w.phase) {
      prevPhase = w.phase;
      cancelReturn();
      if (w.phase === 'end' || w.phase === 'roam') pad.release();
      if (w.phase === 'end' && participated && mine) {
        wardrobe.record(!mine.converted && (w.winner === 'seek') === mine.seek);
        participated = false;
      }
    }
    const all = network.display(dt);
    const me = all.find((c) => c.id === s.self && !c.out) ?? all.find((c) => c.seek) ?? all[0];
    if (me) {
      const waiting = w.phase === 'hide' && (!mine || mine.seek);
      view.render({
        all: waiting ? all.filter((c) => c.seek) : all,
        me,
        yaw: pad.view.yaw,
        pitch: pad.view.pitch,
        t: now * 0.001,
        dt,
        interactive,
        coat: wardrobe.coat,
        beacon: objective(w),
      });
      setup.update(s);
      hud.paint(network, s, me, wardrobe.stats);
      if (!hud.el.fps.hidden) {
        frames++;
        if (now - statsTime >= 600) {
          hud.el.fps.textContent = Math.round((1000 * frames) / (now - statsTime)) + ' FPS';
          statsTime = now;
          frames = 0;
        }
      }
    }
    requestAnimationFrame(render);
  }
  // The host keeps the game running while its ONVO panel has focus.
  setInterval(simulate, 1000 / 30);
  requestAnimationFrame(render);
  return {
    change(old) {
      network.changed(old);
      syncSession();
      setup.update(game.snapshot);
      if (!game.snapshot.connected) pad.clear();
      wardrobe.change(old);
    },
    event: network.event,
    signal: network.signal,
    roomDataChanged: wardrobe.changed,
    viewport({ insets }) {
      for (const [k, v] of Object.entries(insets)) root.style.setProperty('--' + k[0], v + 'px');
    },
    graphicsOptions: ['resolution', 'reflections', 'rain', 'fps'],
    graphics(options) {
      view.graphics(options);
      hud.el.fps.hidden = !options.fps;
      frames = 0;
      statsTime = performance.now();
    },
    focus(value) {
      interactive = value;
      if (!value) {
        setup.close();
        cancelReturn();
      }
      pad.focus(value);
    },
    sound: audio.toggle,
    look: pad.invert,
  };
}
