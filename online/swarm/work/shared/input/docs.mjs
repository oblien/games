// Runs the copy-and-paste example of docs/input.md as it is printed, with the real stage.js and a stand-in for net.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { withBrowser, open, bundle } from './bench.mjs';
import { checker, wait } from './check.mjs';
const c = checker('docs');
const md = readFileSync('/home/games/online/shared/docs/input.md', 'utf8');
const block = md.match(/```js\n(import \{ createInput[\s\S]*?)```/)[1].replace("'../../../shared/input.js'", "'/home/games/online/shared/input.js'").replace('export function mount', 'function example');
writeFileSync('docs-example.js', `import { createStage } from '/home/games/online/shared/stage.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)); let yaw = 0, pitch = 0, dashSecondsLeft = 3, stage; const did = [];
const net = { handlers: { change() {} }, sendInput: (v) => (did.sent = v), press: (n) => did.push('press ' + n), dispose() {} };
const startDrawing = () => did.push('draw'), lowerBow = () => did.push('lower'), loose = () => did.push('loose');
${block.replace('  return {\n    ...net.handlers', '  window.T = { frames: 0, input, hud: stage.layer("world"), did, frame, canvas, look: () => [yaw, pitch] };\n  return {\n    ...net.handlers')}
export function mount(root) {
  const game = { snapshot: { connection: 'solo', self: 'a', host: 'a', players: ['a'], seats: ['a'], session: 's' }, player: { id: 'a', displayName: 'Mina' }, players: [], onConnectionChanged: () => () => {}, onPlayersChanged: () => () => {} };
  stage = createStage(root, { game, title: 'Demo', skin: 'glass', auto: false });
  const handlers = example(root, game); T.handlers = handlers;
  handlers.viewport({ width: innerWidth, height: innerHeight, insets: { top: 56, right: 0, bottom: 21, left: 0 } });
  const step = () => { T.frames++; T.frame(0.016); requestAnimationFrame(step); }; step(); return handlers;
}`);
const code = await bundle('/tmp/claude-0/s/473610495019/scratchpad/work/shared/input/docs-example.js');
await withBrowser(async (browser) => {
  const t = await open(browser, { width: 844, height: 390, scale: 1, code });
  const did = async () => { await t.frames(4); return t.ev(() => ({ did: T.did.splice(0), sent: T.did.sent, look: T.look() })); };
  await did();
  await t.down(1, 110, 300); await t.move([1, 110, 235]);
  let s = await did();
  c.ok(s.sent.z < -0.95 && Math.abs(s.sent.x) < 0.01 && s.sent.run, 'stick up to the rim: run forward, away from the camera', s.sent);
  await t.down(2, 500, 160); await t.move([2, 540, 150]);
  s = await did();
  c.ok(s.look[0] < -0.2 && s.look[1] > 0.04, 'drag right turns right, drag up looks up', s.look);
  c.ok(s.sent.x > 0.2 && s.sent.z < 0, 'and forward now follows the camera', s.sent);
  const [x, y] = await t.spot('shoot'); await t.down(3, x, y); s = await did(); c.eq(s.did, ['draw'], 'bow drawn while running and looking');
  await t.up(3); s = await did(); c.eq(s.did, ['loose'], 'and loosed');
  await t.down(4, x, y); await did(); await t.ev(() => T.handlers.focus(false)); s = await did(); c.eq(s.did, ['lower'], 'a lost focus lowers it instead');
  await t.ev(() => T.handlers.focus(true)); await t.up(1, 2, 4);
  await t.ev(() => T.handlers.look(-1, 1)); const before = (await did()).look; await t.down(5, 500, 160); await t.move([5, 540, 160]); s = await did();
  c.ok(s.look[0] - before[0] > 0.2, 'ONVO look inversion works', [before, s.look]); await t.up(5);
  const jump = await t.spot('jump'); await t.down(6, jump[0], jump[1]); await t.up(6); s = await did(); c.eq(s.did, ['press jump'], 'jump is sent once');
  await t.ev(() => T.handlers.dispose()); c.eq(t.errors, [], 'no errors, also after dispose');
  await t.close();
}, { seconds: 50 });
c.done();
