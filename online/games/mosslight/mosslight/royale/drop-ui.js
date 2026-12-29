import { choosing, dropTime, nearestSite, occupied } from './deployment.js';
import { drawMap, mapPoint } from './map-view.js';
import { distance } from './map.js';

// The room clock owns the briefing. Rejoining a room never restarts it.
export function dropUI($, net, online, touch, controls, set) {
  const panel = $('deployment'),
    map = $('dropMap'),
    progress = $('dropProgress').firstElementChild;
  let active = false,
    drawn = '',
    fade,
    unavailable = 0;
  function reset() {
    active = false;
    fade?.cancel();
    panel.hidden = true;
    panel.classList.remove('leaving');
    drawn = '';
    unavailable = 0;
  }
  function finish() {
    active = false;
    $('hud').hidden = false;
    controls.init(net.local());
    panel.classList.add('leaving');
    fade = panel.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 570,
      easing: 'ease-in-out',
      fill: 'forwards',
    });
    fade.onfinish = () => {
      if (!active) panel.hidden = true;
    };
  }
  function open(s) {
    if (!choosing(s) || active) return;
    active = true;
    $('hud').hidden = true;
    $('jumpNow').hidden = online();
    panel.hidden = false;
    // Keep an opaque background through the first terrain render. Fade
    // only the content so the camera never flashes under the briefing.
    for (const node of panel.children)
      node.animate([{ opacity: 0.75 }, { opacity: 1 }], { duration: 270, easing: 'ease-out' });
  }
  function update(s, p) {
    if (!choosing(s)) {
      if (active) finish();
      return true;
    }
    open(s);
    const local = net.local(),
      a = nearestSite(s.field, p);
    const left = dropTime - s.time;
    set('dropClock', 'Drop in ' + Math.ceil(left) + 's');
    set('dropName', a.name);
    set(
      'dropHelp',
      !local
        ? 'Watching a team land'
        : s.time < unavailable
          ? 'Another team has this district. Pick a white marker.'
          : (touch ? 'Tap' : 'Click') +
            ' a district on the map. ' +
            (s.duos ? 'Your teammate lands with you.' : 'Your parachute opens automatically.'),
    );
    progress.style.transform = 'scaleX(' + left / dropTime + ')';
    const key = [
      p.index,
      a.name,
      ...s.players.filter((q) => !q.bot).map((q) => Math.round(q.x) + '/' + Math.round(q.z)),
      innerWidth,
      innerHeight,
    ].join();
    if (key === drawn) return false;
    drawn = key;
    drawMap(map, s, p, true, s.mode, true);
    if (local) controls.init(local);
    return true;
  }
  function pick(a) {
    const s = net.state,
      p = net.local();
    if (!p || !choosing(s)) return;
    if (occupied(s, p.team, a)) {
      unavailable = s.time + 1.6;
      return;
    }
    unavailable = 0;
    net.action('site', s.field.sites.indexOf(a));
  }
  map.onclick = (e) => {
    const f = net.state?.field;
    if (!f || !active) return;
    const pos = mapPoint(map, f, e),
      a = nearestSite(f, pos);
    if (distance(a, pos) < 58) pick(a);
  };
  function cycle(step) {
    const s = net.state,
      p = net.local();
    if (!p || !choosing(s)) return;
    const sites = s.field.sites,
      i = sites.indexOf(nearestSite(s.field, p));
    for (let n = 1; n < sites.length; n++) {
      const a = sites[(i + n * step + sites.length) % sites.length];
      if (!occupied(s, p.team, a)) {
        pick(a);
        return;
      }
    }
  }
  $('prevSite').onclick = () => cycle(-1);
  $('nextSite').onclick = () => cycle(1);
  $('jumpNow').onclick = () => {
    if (!active || online()) return;
    net.skipDrop();
    finish();
    controls.capture();
  };
  addEventListener('keydown', (e) => {
    if (!active || e.repeat || e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') cycle(e.code === 'ArrowLeft' ? -1 : 1);
    else if (!online() && (e.code === 'Space' || e.code === 'Enter')) $('jumpNow').click();
    else return;
    e.preventDefault();
  });
  return {
    open,
    update,
    reset,
    get active() {
      return active;
    },
  };
}
