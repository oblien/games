// The complete game (src/main.js) in an in-memory room, fast forward, without the ONVO lab.
//   node dev/shot.mjs out.jpg "at=12&flat=1" 960x600 live        plays 12 s of a solo match with bots, then takes the picture
//   screen=title|lobby|play|results  at: seconds of play  do: JavaScript that runs before the picture, g = window.__game
import { fakeRoom } from '../../../testkit/fake-room.mjs';
import { mount } from '../src/main.js';
import css from '../src/style.css';

const q = new URL(location.href).searchParams, get = (k, d) => q.get(k) ?? d;
globalThis.Buffer = { byteLength: (s) => new TextEncoder().encode(s).length };
window.__QA__ = true;
if (get('flat') === '1') window.__qaMode = false;
document.head.appendChild(document.createElement('style')).textContent = css;
const root = document.body.appendChild(document.createElement('div'));
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (fn, ms = 180000) => { const end = Date.now() + ms; while (!fn()) { if (Date.now() > end) throw Error('waited too long for ' + fn); await wait(50); } };
try {
  const room = fakeRoom({ seats: 1, solo: true, names: ['Mia'] }), [game] = room.games, handlers = mount(root, game);
  room.attach(game, handlers);
  let real = Date.now();
  const keep = setInterval(() => { const n = Date.now(); room.advance(Math.min(100, n - real)); real = n; }, 16);
  await until(() => window.__game);
  const g = window.__game, screen = get('screen', 'play');
  if (screen !== 'title') {
    await until(() => g.net.shared?.lobby);
    if (screen === 'lobby') [...document.querySelectorAll('button')].find((b) => /practi|solo|bots/i.test(b.textContent))?.click();
    else {
      g.net.act('start');
      await until(() => g.net.shared.lobby.phase === 'play');
      clearInterval(keep);
      for (let ms = 0; ms < Number(get('at', 5)) * 1000; ms += 50) await room.advance(50);
      if (screen === 'results') { g.net.state.W.clock = 0.2; for (let i = 0; i < 60 && g.net.shared.lobby.phase !== 'results'; i++) await room.advance(100); }
      real = Date.now();
      setInterval(() => { const n = Date.now(); room.advance(Math.min(100, n - real)); real = n; }, 16);
    }
  }
  if (get('do')) new Function('g', get('do'))(g);
  await wait(Number(get('wait', 1500)));
  console.log('screen ' + window.__screen() + ' phase ' + g.presenter.view.phase + ' engine ' + g.engine.kind + ' ' + JSON.stringify(g.engine.stats) + (room.errors.length ? ' ERRORS ' + room.errors.map((e) => e.error?.stack).join('\n') : ''));
} catch (e) { console.log('FAILED ' + (e.stack ?? e)); }
window.done = true;
