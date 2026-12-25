import fs from 'node:fs';
const root = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games';
for (const p of ['relic-runner/assets/motion.json', 'league-of-football/assets/soma_clips_v22.json']) {
  const s = fs.readFileSync(`${root}/${p}`, 'utf8'), j = JSON.parse(s);
  console.log('==', p, s.length, 'bytes; top keys', Object.keys(j).slice(0, 20));
  const show = (v, d, k) => { if (d > 3) return; if (Array.isArray(v)) { console.log(' '.repeat(d * 2) + k + ': array ' + v.length, typeof v[0] === 'object' ? '' : JSON.stringify(v.slice(0, 5))); if (v[0] && typeof v[0] === 'object') show(v[0], d + 1, '[0]'); } else if (v && typeof v === 'object') { const ks = Object.keys(v); console.log(' '.repeat(d * 2) + k + ': {' + ks.slice(0, 40).join(', ') + (ks.length > 40 ? ' ...' + ks.length : '') + '}'); for (const q of ks.slice(0, d === 0 ? 8 : 2)) show(v[q], d + 1, q); } else console.log(' '.repeat(d * 2) + k + ': ' + String(v).slice(0, 80)); };
  show(j, 0, 'root');
}
