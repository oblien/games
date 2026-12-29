import { Tour } from './tour.js';
import { hud } from './hud.js';
import { controls } from './controls.js';
import { icon, badge } from './icons.js';
import { destinations, dock } from './routes.js';
import { logbook } from './logbook.js';
import { nameOf } from './garage.js';
import { cartographer } from './chart.js';
import { landscape } from './render.js';
import { showroom } from './studio.js';
import { convoy } from './convoy.js';
import { cue } from './foley.js';
import postcard from './cover.webp';

const qualities = ['auto', 'high', 'balanced', 'lite'];
const tick = 1 / 60;

export function clover({
  root,
  game,
  graphics,
  renderer,
  $,
  before,
  after,
  homeSkin,
  customize,
  audio,
  motor,
  say,
}) {
  const book = logbook(game.storage, storageError);
  const o = book.options,
    ui = hud(root, o, act);
  const gl = renderer.getContext();
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const software =
    !!ext && /swiftshader|llvmpipe|software renderer/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
  const mobile = document.body.classList.contains('mobile');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const detail = () => ({ high: 2, balanced: 1, lite: 0, auto: software ? 0 : mobile ? 1 : 2 })[o.quality];
  const seat = () => Math.max(0, game.snapshot.seats.indexOf(game.snapshot.self));
  let sim,
    world,
    atlas,
    studio,
    draft = o.skin,
    ready = false,
    loading = false;
  let accumulated = 0,
    last = 0,
    stale = true,
    unavailable = false,
    focused = true,
    suspended = false,
    finishAt = 0,
    travelId = 0;
  const sound = () => (o.sound && focused && !document.hidden ? audio() : null);
  const input = controls(ui, () => world?.view, sound);
  const room = convoy(game, () => sim, ui.notify);
  const { peers } = room;
  const active = () => loading || !!sim || !!ui.current;
  const save = book.save;
  // The offline device store is asynchronous. Let it restore the previous
  // preset before the first crossing or an arena change takes precedence.
  const shareQuality = () => graphics.bindGraphics(o, save);
  if (book.open) book.open.then(shareQuality);
  else shareQuality();
  function storageError() {
    if (!unavailable) {
      unavailable = true;
      ui.notify('Storage unavailable · Progress lasts until you close the game', 3900);
    }
  }
  function reset() {
    input.reset();
    motor(null);
    accumulated = last = 0;
    stale = true;
  }
  function camera() {
    if (world) Object.assign(world.view, { yaw: sim.p.yaw, tilt: 0.015, zoom: 1, snap: true, free: 0 });
  }
  function feedback(id) {
    if (['camera', 'park', 'board', 'land', 'fly'].includes(id)) camera();
    if (id === 'camera') return;
    cue(sound(), id);
    switch (id) {
      case 'beep':
        room.honk();
        break;
      case 'miss':
        ui.notify(
          mobile ? 'Missed gate · Tap reset to try again' : 'Missed gate · Q returns to the last gate',
          2400,
        );
        break;
      case 'collect':
        save();
        ui.notify(
          sim.unlocked.size === 12
            ? 'All twelve stamps found!'
            : 'Stamp ' + sim.unlocked.size + ' / 12 · Full boost',
        );
        break;
      case 'arrive':
        ui.notify('You reached your pin');
        break;
      case 'blocked':
        ui.notify('Road blocked · Steer around the obstacle');
        break;
      case 'job':
        ui.notify(sim.job.name + ' · ' + sim.target.name, 2300);
        break;
      case 'pickup':
        ui.notify(
          sim.task === 1
            ? sim.stop === 1
              ? 'One duck on board'
              : sim.stop + ' ducks on board'
            : sim.job.flight
              ? 'Through the ring · ' + sim.stop + ' / ' + sim.job.stops.length
              : 'Warm pie on board',
        );
        break;
      case 'delivered':
        save();
        ui.notify('Delivery complete!  ·  ' + o.done.length + ' / 3 jobs', 3100);
        break;
      case 'finish':
        finishAt = reduced.matches ? 0 : last + 1140;
        save();
        break;
      case 'lap':
        ui.notify('Final lap!');
        break;
      case 'launch':
        if (!sim.race) ui.notify('Airborne!', 820);
        break;
      case 'reset':
        ui.notify('Back on track', 970);
        break;
    }
  }
  function show(type) {
    const from = ui.current;
    if (type !== from) {
      reset();
      studio?.dispose();
      studio = null;
      ui.notice.hidden = true;
    }
    if (type === 'garage' && from !== type) draft = sim ? o.skin : (homeSkin() ?? o.skin);
    ui.show(type, sim, atlas, draft, peers);
    root.classList.toggle('cb-active', active());
    if (type === 'garage') studio ??= showroom(renderer, ui.panel.querySelector('.cb-platform'));
    if (!type) {
      if (sim && world && detail() !== world.quality) cross(false);
      if (!sim && from) after();
    }
  }
  // Give the browser a frame to show the ferry before building a new scene.
  // The main island and the garage share one WebGL context with the bay.
  function cross(first) {
    reset();
    const visit = ++travelId;
    ready = false;
    loading = true;
    ui.box.hidden = false;
    ui.controls.hidden = true;
    ui.el('crossing').hidden = false;
    root.classList.add('cb-active');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!loading || visit !== travelId) return;
        const view = world?.view;
        try {
          world?.dispose();
          world = null;
          world = landscape(renderer, sim, ui.el('labels'), seat(), detail(), software);
          if (view) Object.assign(world.view, view, { snap: true });
          atlas ??= cartographer(sim);
          world.draw(0, peers);
          ready = true;
          loading = false;
          show('');
          ui.render(sim, world, performance.now(), atlas, peers, room.near());
          ui.el('crossing').hidden = true;
          if (first) cue(sound(), 'ferry');
        } catch (err) {
          console.error('Clover Bay loading failed', err);
          if (o.quality !== 'lite') {
            graphics.setQuality('lite');
            cross(first);
            return;
          }
          home();
          say('Could not load Clover Bay. Try reopening the game.', 4700);
        }
      }),
    );
  }
  function enter(pier = false) {
    if (book.open) return book.open.then(() => enter(pier));
    if (active() || !focused || !before(true)) return;
    sound();
    sim = new Tour(o, seat(), book.records);
    if (pier) {
      sim.snap({ ...dock, yaw: 0.53 });
      sim.park();
      sim.car.yaw = dock.yaw;
    }
    sim.emit = feedback;
    cross(true);
  }
  function home() {
    loading = ready = false;
    reset();
    room.leave();
    world?.dispose();
    sim = world = atlas = null;
    ui.el('crossing').hidden = true;
    const menu = ui.current;
    show('');
    if (!menu) after();
    cue(sound(), 'ferry');
  }
  function mainPanel(type) {
    if (book.open) return book.open.then(() => mainPanel(type));
    if (active() || !focused || !before(false)) return;
    show(type);
  }
  function close() {
    if (sim?.race) {
      if (ui.current === 'settings') return show('pause');
      if (ui.current === 'race' && sim.phase === 'result') {
        Object.assign(o, { course: sim.course, laps: sim.laps, pro: sim.pro });
        save();
        return show('result');
      }
      if (sim.phase === 'result') sim.roam();
    }
    show('');
  }
  function act(id) {
    if (loading || !focused) return;
    const current = ui.current;
    if (!current && sim?.phase === 'result') {
      finishAt = 0;
      return show('result');
    }
    const m = /^([a-z]+)([0-9])$/.exec(id);
    if (m) {
      const index = Number(m[2]);
      switch (m[1]) {
        case 'model':
          draft = (draft % 8) + index * 8;
          break;
        case 'paint':
          draft = (draft & ~7) + index;
          break;
        case 'course':
          o.course = index;
          break;
        case 'laps':
          o.laps = index + 1;
          break;
        case 'level':
          o.pro = !!index;
          break;
        case 'quality':
          graphics.setQuality(qualities[index]);
          return show(current);
        case 'dragon':
          o.dragon = index;
          break;
        case 'dusk':
          o.dusk = !!index;
          world.light(o.dusk);
          stale = true;
          break;
        case 'job':
          show('');
          if (sim.task !== index) sim.startJob(index);
          return;
        case 'to':
          sim.travel(index);
          show('');
          ui.notify(destinations[index].name);
          return;
      }
      if (current !== 'garage') save();
      return show(current);
    }
    if (id === 'sound' || id === 'fps') {
      o[id] = !o[id];
      if (id === 'sound' && o.sound) cue(sound(), 'gate');
      save();
      return show(current);
    }
    if (id === 'favorite') {
      draft = o.skin;
      return show('garage');
    }
    if (id === 'apply') {
      o.skin = draft;
      save();
      if (!sim) customize(draft);
      show('');
      if (sim) ui.notify(nameOf(draft));
      return;
    }
    if (id === 'close') return close();
    if (!sim) return;
    const together = sim.rider || sim.passenger;
    if (together && ['garage', 'race', 'start', 'jobs', 'dock', 'fly', 'dragon'].includes(id))
      return ui.notify('Exit the car to travel separately');
    if (id === 'settings' || id === 'pause') return show(id);
    if (id === 'map') return show(sim.race ? 'pause' : 'map');
    if (id === 'again' || id === 'start' || id === 'ghost') {
      const again = id === 'again';
      const began = again
        ? sim.begin(sim.course, sim.laps, sim.pro, !!sim.ghost)
        : sim.begin(o.course, o.laps, o.pro, id === 'ghost');
      if (began) show('');
      return;
    }
    if (id === 'roam') {
      sim.roam();
      return show('');
    }
    if (id === 'race' && sim.phase === 'result') return show('race');
    if (sim.race && !['reset', 'view', 'horn', 'cruise'].includes(id)) return;
    switch (id) {
      case 'garage':
        if (sim.driving) show(id);
        break;
      case 'jobs':
      case 'return':
      case 'race':
        show(id);
        break;
      case 'cancel':
        sim.startJob(-1);
        show('');
        break;
      case 'unpin':
        sim.cruise = false;
        sim.nav = null;
        show('map');
        break;
      case 'home':
        home();
        break;
      case 'dock':
        sim.snap(dock);
        show('');
        break;
      case 'car':
        sim.board();
        break;
      case 'fly':
        sim.fly(sim.p.flying ? sim.p.dragon : -1);
        break;
      case 'dragon':
        sim.fly(o.dragon);
        break;
      case 'dash':
        sim.dash();
        break;
      case 'reset':
        if (sim.driving) sim.reset();
        break;
      case 'horn':
        if (sim.driving) sim.horn();
        break;
      case 'ride':
        room.ride();
        break;
      case 'exit':
        if (sim.passenger) room.detach();
        else if (sim.park()) room.detach();
        else ui.notify('Wait for the wheels to touch down');
        break;
      case 'view':
        world.view.wide = !world.view.wide;
        camera();
        break;
      case 'cruise':
        if (sim.cruise) sim.cruise = false;
        else if (!sim.race && sim.job?.flight) ui.notify('Ride a dragon to deliver sky mail');
        else if (!sim.cruiseOn())
          ui.notify(sim.race ? 'Pro racing uses manual steering' : 'Move closer to the road to cruise');
        else if (!sim.race && sim.target) ui.notify('Following route · Steer or brake to take over');
        break;
    }
  }
  function key(e) {
    if (e.repeat || loading) return;
    if (ui.current) {
      if (e.code === 'Escape' || e.code === 'KeyM' || (e.code === 'KeyG' && ui.current === 'garage'))
        act('close');
      if (e.code === 'Enter' && !ui.panel.contains(document.activeElement)) {
        const action = {
          race: 'start',
          garage: 'apply',
          result: 'again',
          pause: 'close',
          settings: 'close',
          return: 'home',
        }[ui.current];
        if (action) {
          e.preventDefault();
          act(action);
        }
      }
      return;
    }
    if (!sim || !ready) return;
    sound();
    input.press(e.code);
    const p = sim.p;
    switch (e.code) {
      case 'KeyE':
        if (sim.atFerry && !sim.driving && !sim.passenger) return act('return');
        if (p.flying) return act('dash');
        if (room.near()) return act('ride');
      // E and V both operate the doors, just as on the main island.
      case 'KeyV':
        return act(p.vehicle >= 0 ? 'exit' : 'car');
      case 'KeyI':
        return act('return');
      case 'KeyF':
        return act(sim.driving ? 'race' : 'fly');
      case 'KeyT':
        return act('dragon');
      case 'KeyB':
        return act('dash');
      case 'KeyH':
        return act('horn');
      case 'KeyR':
        return act('cruise');
      case 'KeyQ':
        return act('reset');
      case 'KeyG':
        return act('garage');
      case 'KeyM':
        return act('map');
      case 'KeyZ':
        return act('view');
      case 'Escape':
        return act(sim.race ? 'pause' : 'settings');
    }
  }
  function frame(now, dt, connected) {
    if (!ready && sim) return;
    if (sim) room.step(now, dt);
    if (!focused || !connected || document.hidden) {
      if (last) reset();
      return;
    }
    if (studio) {
      studio.render(dt, draft);
      return;
    }
    if (!sim) return;
    if (ui.current) {
      if (stale) {
        world.draw(0, peers);
        stale = false;
      }
      return;
    }
    const seconds = last ? (now - last) * 0.001 : 0;
    last = now;
    accumulated += seconds ? dt : 0;
    while (accumulated >= tick) {
      sim.step(tick, input.sample(sim.driving, tick));
      accumulated -= tick;
    }
    const p = sim.p;
    const finished = sim.phase === 'result';
    if (finished && now < finishAt) {
      // The scoring clock has stopped. Let the confetti land and orbit the
      // car a little before the results card appears. Any action skips it.
      const progress = 1 - (finishAt - now) / 1140;
      const ease = progress * (2 - progress);
      world.view.free = 1;
      world.view.yaw = p.yaw + ease * 0.94;
      world.view.zoom = 1 - ease * 0.16;
      world.view.tilt = -ease * 0.11;
    }
    world.draw(dt, peers);
    world.measure(seconds, Math.abs(p.speed) > 0.3 || p.runSpeed > 0.15 || p.flying);
    ui.render(sim, world, now, atlas, peers, room.near());
    motor(!finished && p.vehicle >= 0 ? sound() : null, p, !sim.driveMode.paved);
    if (finished && now >= finishAt) show('result');
  }
  $('royale').insertAdjacentHTML(
    'afterend',
    '<button id="bayTrip" title="Clover Bay (I)">' + badge + '<span>Clover Bay</span><kbd>I</kbd></button>',
  );
  $('battleTravel').insertAdjacentHTML(
    'afterend',
    '<button id="bayTravel"><span><small>ISLAND FERRY</small><b>Clover Bay</b><small>Races and deliveries</small></span></button>',
  );
  $('bayTravel').style.setProperty('--bay-art', 'url(' + postcard + ')');
  $('driveTools').insertAdjacentHTML(
    'afterbegin',
    '<button id="garageKey" aria-label="Garage" title="Garage (G)">' +
      icon('garage') +
      '<kbd>G</kbd></button>',
  );
  $('controls').insertAdjacentText(
    'beforebegin',
    'Visit Clover Bay from the ferry near the boathouse or the map. Customize any car while driving.' +
      (mobile ? '' : ' Press I to visit the bay or G to open the garage in your car.'),
  );
  $('bayTrip').onclick = $('bayTravel').onclick = () => enter();
  $('garageKey').onclick = () => mainPanel('garage');
  $('graphics').onclick = () => mainPanel('settings');
  addEventListener('resize', () => {
    stale = true;
  });
  document.addEventListener('visibilitychange', reset);
  addEventListener('blur', reset);
  return {
    get active() {
      return active();
    },
    key,
    enter,
    frame,
    garage: () => mainPanel('garage'),
    look: input.look,
    focus(v) {
      focused = v;
      reset();
      // The room host can open the arena while a guest is driving here.
      // Release the shared WebGL state before it switches scenes. Preserve
      // the guest's position, race timer and car for the return trip.
      if (root.hidden && !v && active()) {
        loading = ready = false;
        if (ui.current) {
          studio?.dispose();
          studio = null;
          ui.show('', sim, atlas, draft, peers);
        }
        if (sim) {
          room.leave();
          world?.dispose();
          world = null;
          suspended = true;
        } else {
          root.classList.remove('cb-active');
          after();
        }
      } else if (!root.hidden && suspended && v) {
        suspended = false;
        cross(false);
      }
    },
    change: room.change,
    away: room.away,
    sync: room.sync,
    event: room.event,
    back: room.remove,
  };
}
