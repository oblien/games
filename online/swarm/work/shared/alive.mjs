import { installStorageShim, createAssets, encodeDataUrl } from '/home/games/online/shared/assets.js';
const show = (label) => console.log(label, JSON.stringify(process.getActiveResourcesInfo()));
show('after import');
const storage = (() => { let row = null, n = 1, sets = 0; return { get sets() { return sets; }, async get() { return row; }, async set(k, value, r) { sets++; row = { value, revision: 'r' + n++ }; return row; } }; })();
const which = process.argv[2];
if (which === 'big') {
  const t = {}; const s = installStorageShim({ storage }, { delay: 5, target: t }); await s.ready;
  t.localStorage.setItem('huge', 'x'.repeat(130 * 1024)); await s.flush(); show('big');
} else if (which === 'broken') {
  let reads = 0;
  const t = {}; const s = installStorageShim({ storage: { get: async () => { reads++; throw Object.assign(Error('x'), { code: 'storage_unavailable' }); }, set: async () => { throw Error('no'); } } }, { delay: 5, target: t }); await s.ready;
  t.localStorage.setItem('k', 'v'); await new Promise((r) => setTimeout(r, 200)); show('broken'); console.log('reads', reads);
} else if (which === 'none') {
  await installStorageShim({}, { target: {} }).ready; show('none');
} else if (which === 'normal') {
  const t = {}; const s = installStorageShim({ storage }, { delay: 5, target: t }); await s.ready; t.localStorage.setItem('a', '1'); await s.flush(); show('normal');
}
const at = Date.now();
process.on('exit', () => console.log(which, 'exited after', Date.now() - at, 'ms, sets', storage.sets));
