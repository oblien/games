import { icon, badge } from './icons.js';
import {
  paint,
  clock,
  ordinal,
  delta,
  dist,
  tracks,
  deliveries,
  destinations,
  keyFor,
  quay,
} from './routes.js';
import { styles, paints, enamel, nameOf } from './garage.js';
import { dragons } from '../dragon-lands.js';
import { height } from './map.js';
import { mapPoint } from './chart.js';
import { pin } from './navigation.js';
import css from './clover.css';

const make = (id, label, picture = '', text = '', cls = '') =>
  '<button type="button" class="' +
  cls +
  '" data-bay="' +
  id +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  (picture ? icon(picture) : '') +
  text +
  '</button>';
const btn = (id, label, ico, primary = false) =>
  make(id, label, ico, '<span>' + label + '</span>', primary ? 'cb-primary' : '');
const hot = (code, label) => '<kbd>' + code + '</kbd>' + label;
const pad = (id, title, pic) =>
  '<button data-hold="' + id + '" aria-label="' + title + '">' + (pic ? icon(pic) : title) + '</button>';
const info = (name, detail, tail = '') =>
  '<span><b>' + name + '</b><small>' + detail + '</small></span>' + tail;
const toggles = (name, list, selected, kind = '') =>
  '<div class="cb-choices ' +
  kind +
  '">' +
  list
    .map(
      (label, i) =>
        '<button data-bay="' +
        name +
        i +
        '" aria-pressed="' +
        (i === selected) +
        '">' +
        label +
        '</button>',
    )
    .join('') +
  '</div>';
const text = (el, value) => {
  if (el.textContent !== value) el.textContent = value;
};
export function hud(root, o, act) {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  const box = document.createElement('section');
  box.id = 'clover';
  box.hidden = true;
  box.innerHTML = `
 <div id="cb-controls">
  <div id="cb-lens" aria-label="Look around"></div>
  <div id="cb-labels"></div>
  <div class="cb-top">
   <button id="cb-home" data-bay="map" aria-label="Clover Bay map">${badge}<span>Clover Bay<small id="cb-area"></small></span></button>
   <div id="cb-tools">
    ${make('race', 'Race (F)', 'flag', '<b>Race</b>', 'cb-primary')}
    ${make('jobs', 'Island post', 'post')}${make('garage', 'Garage (G)', 'garage')}${make('settings', 'Settings', 'settings')}
    ${make('pause', 'Pause race', 'pause')}
   </div>
  </div>
  <div id="cb-position"><b></b><span></span><strong></strong></div>
  <div id="cb-direction">${icon('arrow')}<span></span></div>
  <div id="cb-go"></div>
  <div id="cb-notice" role="status" hidden></div>
  <div id="cb-status">
   <button id="cb-mini" data-bay="map" title="Island map (M)" aria-label="Island map"><canvas width="248" height="248"></canvas>${icon('map')}</button>
   <span id="cb-stamps">${icon('stamp')}<b></b></span>
  </div>
  <div id="cb-gauge"><div><strong>0</strong><small>km/h</small></div><div id="cb-tank">${icon('bolt')}<span><i></i></span></div></div>
  <div id="cb-actions"></div>
  <div id="cb-touch">
   <div id="cb-stick" aria-label="Steering"><i></i></div>
   <div id="cb-pedals">
     ${pad('slide', 'Drift')}${pad('boost', 'Boost', 'bolt')}${pad('reverse', 'Brake or reverse', 'down')}${pad('gas', 'Accelerate', 'up')}
   </div>
   <div id="cb-feet">${pad('boost', 'Sprint', 'boost')}${pad('vertical', 'Descend', 'down')}${pad('jump', 'Jump or ascend', 'jump')}</div>
  </div>
  <div id="cb-guide"></div>
  <span id="cb-fps"></span>
 </div>
 <div id="cb-panel" hidden role="dialog" aria-modal="true" aria-labelledby="cb-heading"></div>
 <div id="cb-crossing" hidden>${badge}<div><small>ISLAND FERRY</small><b>Clover Bay</b></div></div>`;
  root.append(box);
  const $ = (s) => box.querySelector(s),
    el = (id) => $('#cb-' + id);
  const panel = el('panel'),
    controls = el('controls'),
    area = el('area'),
    notice = el('notice'),
    gauge = el('gauge'),
    meter = gauge.querySelector('strong'),
    units = gauge.querySelector('small'),
    fuel = el('tank').querySelector('i'),
    position = el('position'),
    direction = el('direction'),
    go = el('go'),
    stamps = el('stamps'),
    guide = el('guide'),
    stats = el('fps'),
    actions = el('actions'),
    menuButtons = [...el('tools').children];
  let layout = '',
    until = 0,
    lastDraw = 0,
    current = '',
    focusFrom = null;
  const mobile = document.body.classList.contains('mobile');
  function notify(message, ms = 1750) {
    text(notice, message);
    until = performance.now() + ms;
    notice.hidden = false;
  }
  function render(sim, world, now, atlas, peers, canRide) {
    const p = sim.p,
      driving = sim.driving,
      pass = !!sim.passenger,
      ride = p.vehicle >= 0,
      race = sim.race;
    const type = ride ? 'drive' : p.dragon >= 0 ? 'dragon' : p.flying ? 'wings' : 'walk';
    const far = dist(p, sim.car) > 5;
    const ferry = sim.atFerry;
    const state = [type, race, far, pass, !!sim.rider, !!canRide, ferry, sim.cruise, !!sim.job].join();
    if (layout !== state) {
      layout = state;
      controls.dataset.mode = type;
      controls.classList.toggle('is-race', race);
      controls.classList.toggle('is-passenger', pass);
      for (const node of menuButtons) {
        const key = node.dataset.bay;
        node.hidden =
          key === 'pause'
            ? !race
            : race || (key !== 'settings' && (pass || !!sim.rider)) || (key === 'garage' && !ride);
      }
      const title = race
        ? sim.line.name
        : sim.job
          ? sim.job.name
          : pass
            ? 'Passenger'
            : sim.rider
              ? 'Two aboard'
              : 'Free roam';
      text(area, title);
      position.hidden = !race;
      stamps.hidden = race;
      gauge.hidden = !ride && !p.flying;
      el('pedals').hidden = !driving;
      el('feet').hidden = ride;
      el('stick').hidden = pass;
      el('feet').querySelector('[data-hold=vertical]').hidden = !p.flying;
      el('feet').querySelector('[data-hold=boost]').hidden = p.flying;
      const tools = [];
      const tool = (key, name, pic, primary = false) =>
        tools.push(
          make(key, name, pic, primary ? '<span>' + name + '</span>' : '', primary ? 'cb-primary' : ''),
        );
      if (!race) {
        if (ferry) tool('return', 'Ferry', 'ferry', true);
        if (ride) {
          if (!pass) tool('horn', 'Honk (H)', 'horn');
          if (!pass && !sim.job?.flight)
            tool(
              'cruise',
              sim.cruise ? 'Stop cruise' : sim.target ? 'Follow route (R)' : 'Cruise (R)',
              'cruise',
            );
          tool('view', 'Camera (Z)', 'camera');
          tool('exit', 'Exit', 'exit', !ferry);
        } else if (p.flying) {
          tool('dash', 'Boost', 'bolt', true);
          tool('fly', 'Land', 'down', true);
          tool('view', 'Camera (Z)', 'camera');
        } else {
          tool('fly', 'Fly (F)', 'fly');
          tool('dragon', 'Ride dragon (T)', 'dragon');
          if (canRide) tool('ride', 'Ride', 'car', true);
          tool('car', far ? 'Find car' : 'Drive', 'car', !ferry && !canRide);
        }
      } else if (!sim.pro) tool('cruise', sim.cruise ? 'Stop cruise' : 'Cruise (R)', 'cruise');
      if (driving) tool('reset', 'Back on track (Q)', 'reset');
      actions.innerHTML = tools.join('');
      if (sim.cruise) actions.querySelector('[data-bay=cruise]')?.setAttribute('aria-pressed', 'true');
      const words = pass
        ? [
            ['E', 'Exit'],
            ['M', 'Map'],
          ]
        : ride
          ? race
            ? [
                ['WASD', 'Drive'],
                ['Shift', 'Boost'],
                ['Space', 'Drift'],
                ['Q', 'Reset'],
              ]
            : [
                ['WASD', 'Drive'],
                ['Shift', 'Boost'],
                ['E', 'Exit'],
                sim.target && !sim.job?.flight
                  ? ['R', sim.cruise ? 'Stop cruise' : 'Follow route']
                  : ['M', 'Map'],
              ]
          : p.flying
            ? [
                ['WASD', 'Fly'],
                ['Space', 'Climb'],
                ['Q', 'Descend'],
                ['B', 'Boost'],
                ['F', 'Land'],
              ]
            : [
                ['WASD', 'Move'],
                ['Shift', 'Run'],
                ['V', 'Car'],
                ['F', 'Fly'],
                ['T', 'Dragon'],
              ];
      guide.innerHTML = words.map((w) => hot(...w)).join('');
    }
    if (now - lastDraw >= 77 || lastDraw === 0) {
      atlas(el('mini').firstElementChild, false, null, peers);
      lastDraw = now;
    }
    if (ride) text(meter, String(Math.round(Math.abs(p.speed) * 3.6)));
    else if (p.flying) text(meter, String(Math.round(p.y - height(p.x, p.z))));
    const charging = driving && sim.charge;
    text(units, charging ? sim.charge + ' +' : ride ? 'km/h' : 'm up');
    gauge.classList.toggle('cb-charge', !!charging);
    el('tank').hidden = pass;
    fuel.style.transform = 'scaleX(' + (ride ? sim.fuel : Math.max(0, 1 - p.cooldown / 3.2)) + ')';
    gauge.classList.toggle('cb-fast', sim.boosting || p.boost > 0);
    text(stamps.lastElementChild, sim.unlocked.size + ' / 12');
    const target = sim.target;
    const finished = sim.phase === 'result';
    const start = race && (finished || sim.phase === 'countdown' || sim.elapsed < 0.65);
    direction.hidden = !target || start;
    if (target && !start) {
      const path = sim.directions(),
        aim = path?.next ?? target;
      const angle = Math.atan2(aim.x - p.x, p.z - aim.z);
      direction.firstElementChild.style.transform = 'rotate(' + delta(world.view.yaw, angle) + 'rad)';
      const title = race ? (sim.next === 9 ? 'Finish' : 'Gate ' + (sim.next + 1)) : target.name;
      const rise = target.y === undefined ? 0 : Math.round(target.y - p.y - 2);
      text(
        direction.lastElementChild,
        title +
          ' · ' +
          Math.round(path?.distance ?? dist(p, target)) +
          ' m' +
          (Math.abs(rise) > 3 ? (rise > 0 ? ' ↑ ' : ' ↓ ') + Math.abs(rise) + ' m' : ''),
      );
    }
    if (race) {
      const gap = sim.split;
      text(
        position.firstElementChild,
        sim.ghost ? (gap === null ? 'Ghost' : (gap > 0 ? '+' : '') + gap.toFixed(2)) : ordinal(sim.place),
      );
      position.classList.toggle('cb-behind', gap !== null && gap > 0.005);
      text(position.children[1], 'Lap ' + sim.lap + ' / ' + sim.laps + '  ·  ' + (sim.next + 1) + '/10');
      text(position.lastElementChild, clock(sim.elapsed));
    }
    go.hidden = !start;
    if (start) {
      const value = finished
        ? sim.ghost
          ? 'Finish!'
          : ordinal(sim.place) + '!'
        : sim.startIn
          ? String(Math.ceil(sim.startIn))
          : 'GO!';
      if (go.textContent !== value) {
        text(go, value);
        go.animate(
          [
            { opacity: 0.3, transform: 'scale(1.3)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 270 },
        );
      }
    }
    if (!notice.hidden && now >= until) notice.hidden = true;
    stats.hidden = !o.fps;
    if (o.fps) {
      const s = world.stats();
      text(
        stats,
        (s.fps > 0 ? s.fps + ' fps · ' : '') +
          ['Lite', 'Balanced', 'High'][s.quality] +
          ' · ' +
          s.width +
          '×' +
          s.height,
      );
    }
  }
  function show(type, sim, atlas, skin, peers) {
    const entering = !current;
    if (entering && type) focusFrom = document.activeElement;
    const previous = panel.querySelector('.cb-sheet');
    const same = type === current;
    const scroll = same ? previous?.scrollTop : 0;
    const focused = same ? document.activeElement?.dataset.bay : null;
    current = type;
    panel.hidden = !type;
    controls.hidden = !sim || !!type;
    box.hidden = !type && !sim;
    if (!type) {
      layout = '';
      lastDraw = 0;
      go.textContent = '';
      panel.replaceChildren();
      if (focusFrom?.isConnected && focusFrom.matches(':focus-visible'))
        focusFrom.focus({ preventScroll: true });
      return;
    }
    panel.dataset.panel = type;
    const close = make('close', 'Close', 'close', '', 'cb-close');
    const head = (title, sub = 'CLOVER BAY') =>
      '<header><div><small>' +
      sub +
      '</small><h2 id="cb-heading">' +
      title +
      '</h2></div>' +
      close +
      '</header>';
    const ending = (...buttons) => '<footer>' + buttons.join('') + '</footer>';
    const mapBack = btn('map', 'Map', 'map');
    const selected = o.course;
    const lock = sim?.passenger || sim?.rider;
    let content = '';
    if (type === 'garage') {
      if (!same) {
        panel.innerHTML =
          '<div class="cb-bench"><div class="cb-platform" aria-label="Car preview, drag to rotate"><span>Drag to rotate</span></div><article class="cb-sheet"></article></div>';
      }
      const model = skin >> 3,
        s = skin % 8;
      content =
        head('Garage', sim ? 'CLOVER BAY' : 'MOSSLIGHT') +
        '<h3>' +
        styles[model] +
        '</h3><p>' +
        [
          'Vintage curves, a leather suitcase and a tiny bit of wanderlust.',
          'The longboard is packed. All you need is a wave.',
          'Fresh fruit and one passenger who insists on riding in the back.',
          'A Mosslight classic with spotlights and a racing stripe.',
        ][model] +
        '</p>' +
        toggles('model', styles, model, 'cb-cars') +
        '<div class="cb-paint-label">Paint <span>' +
        paints[s] +
        '</span></div><div class="cb-paints">' +
        enamel
          .map(
            (c, i) =>
              '<button data-bay="paint' +
              i +
              '" title="' +
              paints[i] +
              '" aria-label="' +
              paints[i] +
              '" aria-pressed="' +
              (s === i) +
              '" style="--paint:' +
              paint(c) +
              '">' +
              (s === i ? icon('check') : '') +
              '</button>',
          )
          .join('') +
        '</div>' +
        ending(
          !sim && skin !== o.skin ? btn('favorite', 'My Bay car', 'clover') : '',
          btn('apply', 'Take this car', 'car', true),
        );
      panel.querySelector('article').innerHTML = content;
    } else if (type === 'race') {
      content =
        head('Choose a circuit', 'CLOVER BAY · LOCAL RIVALS') +
        '<div class="cb-columns"><aside><canvas width="540" height="540" aria-label="Race circuit"></canvas><p>Race Pip, Mochi and Basil. All three are local computer drivers.</p></aside><div class="cb-right">';
      tracks.forEach((track, i) => {
        const best = o.best[keyFor(i, o.laps, o.pro)];
        const title = [
          'Old Town and orchard lanes',
          'Clifftops and fishing boats',
          'Pines and mountain turns',
        ][i];
        content +=
          '<button class="cb-row" data-bay="course' +
          i +
          '" aria-pressed="' +
          (i === selected) +
          '"><i>0' +
          (i + 1) +
          '</i>' +
          info(
            track.name,
            Math.round(track.total * o.laps) + ' m · ' + (best ? 'Best ' + clock(best) : title),
            o.wins.includes(i) ? icon('trophy') : icon('flag'),
          ) +
          '</button>';
      });
      content +=
        toggles('laps', ['1 lap', '2 laps'], o.laps - 1) +
        toggles('level', ['Easy', 'Pro'], +o.pro) +
        '<p>' +
        (o.pro
          ? 'Manual steering. Drift through bends to refill boost.'
          : 'Steering assist follows the route. Accelerate and boost to pass rivals.') +
        '</p>' +
        ending(
          sim.savedRun ? btn('ghost', 'Race my best', 'ghost') : '',
          btn('start', 'Start race', 'flag', true),
        ) +
        '</div></div>';
    } else if (type === 'result') {
      const board = [
        { name: 'You', color: enamel[o.skin % 8], finish: sim.elapsed, travel: Infinity },
        ...(sim.ghost ? [{ name: 'Previous best', color: 0x159eaa, finish: sim.ghost.time }] : []),
        ...sim.drivers,
      ].sort((a, b) => (a.finish || Infinity) - (b.finish || Infinity) || b.travel - a.travel);
      const report = sim.personalBest
        ? 'New personal best'
        : 'Best ' + clock(o.best[keyFor(sim.course, sim.laps, sim.pro)]);
      content =
        head(
          sim.ghost
            ? sim.personalBest
              ? 'You beat the ghost!'
              : 'Time trial'
            : ordinal(sim.place) + ' place!',
          sim.line.name.toUpperCase(),
        ) +
        '<div class="cb-record">' +
        icon('trophy') +
        '<b>' +
        clock(sim.elapsed) +
        '</b>' +
        report +
        '</div>' +
        '<ol>' +
        board
          .map(
            (d, i) =>
              '<li class="' +
              (d.name === 'You' ? 'cb-you' : '') +
              '">' +
              ordinal(i + 1) +
              '<span style="--paint:' +
              paint(d.color) +
              '"></span><b>' +
              d.name +
              '</b><strong>' +
              (d.finish
                ? clock(d.finish)
                : Math.max(1, Math.ceil(sim.laps * sim.line.total - d.travel)) + ' m left') +
              '</strong></li>',
          )
          .join('') +
        '</ol>' +
        (!sim.ghost && sim.savedRun ? ending(btn('ghost', 'Race my best', 'ghost')) : '') +
        ending(
          btn('roam', 'Free roam', 'clover'),
          btn('race', 'Circuits', 'flag'),
          btn('again', 'Again', 'reset', true),
        );
    } else if (type === 'pause') {
      content =
        head('Race paused', sim.line.name.toUpperCase()) +
        '<p>Pass each pair of flags in order. Drift or follow close behind a rival to refill boost. Reset returns you to the last gate.</p>' +
        ending(btn('roam', 'Leave race', 'exit'), btn('again', 'Restart', 'reset')) +
        ending(btn('settings', 'Settings', 'settings'), btn('close', 'Resume', 'go', true));
    } else if (type === 'settings') {
      content =
        head('Settings', sim ? 'CLOVER BAY' : 'MOSSLIGHT') +
        '<h3>Graphics</h3>' +
        toggles(
          'quality',
          ['Auto', 'High', 'Balanced', 'Lite'],
          ['auto', 'high', 'balanced', 'lite'].indexOf(o.quality),
        ) +
        '<p>' +
        {
          auto: 'Adapts the resolution as you play.',
          high: 'Full detail. Adds soft shadows and focus blur in Clover Bay.',
          balanced: 'Lower resolution and simpler shadows in Clover Bay.',
          lite: 'Fewer details and no scenery shadow pass in Clover Bay. Called Performance in the arena.',
        }[o.quality] +
        '</p>' +
        (sim
          ? '<h3>Time of day</h3>' +
            toggles('dusk', ['Daylight', 'Golden hour'], +o.dusk) +
            '<h3>Dragon</h3>' +
            toggles(
              'dragon',
              dragons.map((d) => d.name),
              o.dragon,
            ) +
            '<div class="cb-choices"><button data-bay="sound" aria-pressed="' +
            o.sound +
            '">' +
            icon('sound') +
            ' Sound</button><button data-bay="fps" aria-pressed="' +
            o.fps +
            '">' +
            icon('cruise') +
            ' Frame rate</button></div>'
          : '') +
        ending(
          sim && !sim.race ? btn('return', 'Mosslight', 'ferry') : '',
          btn('close', 'Done', 'check', true),
        );
    } else if (type === 'jobs') {
      content =
        head('Island post', o.done.length + ' OF 3 DELIVERIES') +
        '<p>Follow the gold markers. On road jobs, ' +
        (mobile ? 'tap the cruise control' : 'press R') +
        ' to follow your route.</p>';
      for (const [i, d] of deliveries.entries()) {
        const active = i === sim.task;
        content +=
          '<button class="cb-row" data-bay="job' +
          i +
          '" aria-pressed="' +
          active +
          '">' +
          icon(['car', 'wave', 'dragon'][i]) +
          info(
            d.name,
            active ? 'In progress · ' + sim.stop + ' / ' + d.stops.length + ' stops' : d.detail,
          ) +
          icon(o.done.includes(i) ? 'check' : 'go') +
          '</button>';
      }
      content += ending(
        mapBack,
        sim.job ? btn('cancel', 'End job', 'close') : btn('close', 'Explore', 'clover', true),
      );
    } else if (type === 'map') {
      content =
        head(
          'Island map',
          sim.job
            ? sim.target.name.toUpperCase()
            : lock
              ? 'CLOVER BAY'
              : '<span class="cb-pin-tip">Tap the map to set a pin</span>',
        ) +
        '<div class="cb-columns"><aside><canvas width="700" height="700" aria-label="Clover Bay atlas"></canvas>' +
        (!sim.job && !lock && sim.nav ? btn('unpin', 'Clear pin', 'close') : '') +
        '</aside><div class="cb-right">' +
        '<div class="cb-record"><span>' +
        icon('stamp') +
        sim.unlocked.size +
        '/12</span><span>' +
        icon('trophy') +
        o.wins.length +
        '/3</span><span>' +
        icon('post') +
        o.done.length +
        '/3</span></div>';
      if (!lock) {
        content +=
          ending(btn('race', 'Race', 'flag', true), btn('jobs', 'Island post', 'post')) +
          '<h3>Fast travel</h3><div class="cb-links">' +
          destinations.map((d, i) => btn('to' + i, d.name, 'go')).join('') +
          btn('dock', 'Ferry pier', 'ferry') +
          '</div>';
      } else
        content +=
          '<p>You’re travelling together. Exit the car to start a race, take a job or fast travel.</p>';
      content +=
        ending(btn('settings', 'Settings', 'settings'), btn('return', 'Mosslight', 'ferry', true)) +
        '</div></div>';
    } else if (type === 'return') {
      content =
        head('Back to Mosslight', 'ISLAND FERRY') +
        '<p>Your stamps, medals, deliveries and race times stay on this device. Return to your spot on the main island.</p>' +
        ending(btn('close', 'Stay here', 'clover'), btn('home', 'Take ferry', 'ferry', true));
    }
    if (type !== 'garage') panel.innerHTML = '<article class="cb-sheet">' + content + '</article>';
    const paper = panel.querySelector('canvas');
    if (paper && atlas) atlas(paper, true, type === 'race' ? tracks[selected] : null, peers);
    if (type === 'map' && !sim.job && !lock) {
      paper.style.cursor = 'crosshair';
      paper.onclick = (e) => {
        const point = pin(...mapPoint(paper, e));
        if (!point) {
          text(panel.querySelector('.cb-pin-tip'), 'Choose a point on the island');
          return;
        }
        sim.nav = point;
        act('close');
      };
    }
    const sheet = panel.querySelector('article');
    if (scroll) sheet.scrollTop = scroll;
    if (focused) panel.querySelector('[data-bay="' + focused + '"]')?.focus({ preventScroll: true });
  }
  box.addEventListener('click', (e) => {
    const button = e.target.closest('[data-bay]');
    if (button) act(button.dataset.bay);
    else if (e.target === panel) act('close');
  });
  return {
    box,
    controls,
    notice,
    panel,
    show,
    render,
    notify,
    el,
    get current() {
      return current;
    },
  };
}
