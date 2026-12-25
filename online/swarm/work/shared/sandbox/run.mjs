// node run.mjs html|script : builds, runs in the real player, prints the report
import { build } from '/home/games/online/shared/build.mjs';
import { openLab } from '/home/games/online/testkit/lab.mjs';
const format = process.argv[2];
const dir = import.meta.dirname;
const three = '/home/games/node_modules/three/examples/jsm/libs/';
await build({ dir, format, entry: format === 'html' ? 'src/main.js' : 'src/script.js', ...(format === 'html' ? { files: { 'assets/': 'files/', 'assets/draco/draco_wasm_wrapper.js': three + 'draco/gltf/draco_wasm_wrapper.js', 'assets/draco/draco_decoder.wasm': three + 'draco/gltf/draco_decoder.wasm', 'assets/basis/basis_transcoder.js': three + 'basis/basis_transcoder.js', 'assets/basis/basis_transcoder.wasm': three + 'basis/basis_transcoder.wasm', 'assets/broken/basis_transcoder.js': three + 'basis/basis_transcoder.js', 'assets/broken/basis_transcoder.wasm': 'files/notes.txt' } } : {}) });
const lab = await openLab({ game: dir, players: 1, room: false, draw: true, seconds: 75, label: 'shared assets ' + format });
try {
  const player = lab.players[0];
  await player.until(() => window.__done, null, { timeout: 58000, label: 'checks to finish' }).catch((e) => console.log('NOT FINISHED', e.message.slice(0, 300)));
  for (const r of (await player.eval(() => window.__report)) ?? []) console.log((r.ok ? 'ok   ' : 'FAIL ') + r.name + ' (' + r.ms + ' ms) ' + (r.detail === undefined ? '' : typeof r.detail === 'string' ? r.detail : JSON.stringify(r.detail)));
  console.log('result:', await player.eval(() => window.__done));
  if (format === 'script') await player.page.screenshot({ path: dir + '/script.png', timeout: 25000 }).then(() => console.log('picture taken'), (e) => console.log('no picture: ' + e.message.slice(0, 80)));
  const noise = player.logs.filter((l) => /^(error|warning)/.test(l) && !/ReadPixels|Performance/.test(l));
  if (noise.length) console.log('console:\n  ' + [...new Set(noise)].slice(0, 12).join('\n  '));
} finally {
  await lab.close();
}
process.exit();
