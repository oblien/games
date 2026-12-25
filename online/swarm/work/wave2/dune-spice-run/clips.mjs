import fs from 'node:fs';
const j = JSON.parse(fs.readFileSync('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/league-of-football/assets/soma_clips_v22.json', 'utf8'));
console.log('joints', JSON.stringify(j.joints));
for (const [k, c] of Object.entries(j.clips)) { const f = c.frames; console.log(k.padEnd(20), 'loop', c.loop, 'fps', c.fps, 'speed', c.baseSpeed, 'frames', Array.isArray(f) ? f.length : typeof f, 'per frame', Array.isArray(f) ? JSON.stringify(f[0]).slice(0, 70) : String(f).slice(0, 40), 'other keys', Object.keys(c).filter(x => !['loop', 'fps', 'baseSpeed', 'frames'].includes(x)).join(',')); }
