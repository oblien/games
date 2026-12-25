// node smoke.mjs <id>: does the built game start in the real ONVO player, alone in a room with a guest, without page errors?
import { openLab } from './lab.mjs';
const id = process.argv[2], out = process.argv[3] || '.';
const lab = await openLab({ game: id, players: 2, view: ['desktop', 'phone'], draw: ['first', 'first'], seconds: 100 });
let ok = true;
try {
  const [a, b] = lab.players;
  await new Promise((r) => setTimeout(r, 15000));
  await a.shot(out + '/' + id + '-desktop.jpg');
  await b.shot(out + '/' + id + '-phone.jpg');
  lab.assertClean();
  console.log(id, 'SMOKE OK');
} catch (e) { ok = false; console.log(id, 'SMOKE FAIL', String(e?.message ?? e).slice(0, 600)); }
finally { await lab.close(); }
process.exit(ok ? 0 : 1);
