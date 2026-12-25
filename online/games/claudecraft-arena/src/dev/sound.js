// Demo: every sound of the game on a page of buttons, and a check of everything that needs a real browser (decoding, trimming, loops, music).
//   node tools/preview.mjs sound --assets sound --run "__demo.check()"
import { createAssets } from '../../../../shared/assets.js';
import { createMockSession } from './mock.js';
import { createSound } from '../sound/index.js';
import { SYNTH } from '../sound/map.js';
import { EVENTS } from '../protocol.js';

export function mount(root, game) {
  const session = createMockSession(game), assets = createAssets({ base: './assets/' }), settings = { music: 1, effects: 1 };
  const ctx = { root, game, assets, settings, session, engine: { camera: { position: { x: 0, y: 6, z: -12 } } }, parts: { fx: { rig: { yaw: 0 } }, fighters: {} } }, sound = createSound(ctx);
  session.onEvent((event, frame) => sound.onEvent(event, frame));
  const demo = (window.__demo = Object.assign(session.demo, { sound, ready: false, played: {} }));
  const { audio, bank } = sound.debug, play = audio.play;
  audio.play = (name, o) => {
    const h = play(name, o);
    (demo.played[name] ??= [0, 0])[h.playing ? 0 : 1]++;
    return h;
  };
  const box = Object.assign(document.createElement('div'), { style: 'position:fixed;inset:60px 0 0;overflow:auto;padding:12px;display:flex;flex-wrap:wrap;gap:6px;background:#1a100a;font:13px sans-serif' });
  const button = (text, fn, color = '#3a2a20') => {
    const b = Object.assign(document.createElement('button'), { textContent: text, onclick: fn, style: `padding:6px 9px;border:0;border-radius:6px;color:#f6e9cf;background:${color}` });
    box.append(b);
  };
  sound.preload().then(async () => {
    for (const name of ['title', 'lobby', 'countdown', 'play', 'draft', 'results']) button('screen ' + name, () => session.demo.screen(name), '#7a2a12');
    for (const id of session.demo.order) button(id, () => session.demo.play(id), '#1b4c86');
    for (const name of Object.keys(EVENTS)) button(name, () => session.demo.fire(name, { by: 0, to: 1, what: 'warrior.strike', amount: 80 }), '#3b2070');
    for (const name of bank.names()) button(name, () => bank.want(name).then(() => audio.play(name)));
    for (const name of SYNTH) button(name, () => audio.play(name), '#0f5a57');
    demo.ready = true;
  });
  root.append(box);
  /** Decodes everything and reports what is odd. */
  demo.check = async () => {
    await sound.preload();
    await audio.unlock();
    const bad = [], t0 = performance.now();
    for (const name of bank.names()) if (!(await bank.want(name))) bad.push(name);
    const decode = Math.round(performance.now() - t0), music = [];
    for (const name of ['kamp1', 'kamp1_slag', 'kamp2', 'forberedelse', 'seier']) music.push(name + ':' + (await bank.music(name)));
    session.demo.screen('play');
    const heard = {};
    for (const name of Object.keys(EVENTS)) {
      await new Promise((r) => setTimeout(r, 90));
      const before = audio.stats().voices;
      session.demo.fire(name, { by: 0, to: 1, what: 'warrior.strike', amount: 120, ms: 400, x: 1, z: 1, vx: 6, vz: 3, on: 1, ok: 1, mark: 'cracked', owner: 2, r: 3 });
      heard[name] = audio.stats().voices - before;
    }
    const { loops, music: piece } = sound.debug;
    return { state: audio.stats(), bad, decode, music, heard, loops: [...loops.values()].map((l) => l.name + (l.handle?.playing ? '+' : '-')), piece: piece && { name: piece.name, base: piece.base?.playing, drums: piece.drums?.playing } };
  };
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.max(0.001, Math.min(0.1, (now - last) / 1000));
    last = now;
    session.update(dt);
    sound.update(session.frame, dt);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return { sound: sound.enabled };
}
