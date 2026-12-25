import fs from 'node:fs'; import path from 'node:path';
const root = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games';
const head = p => { const fd = fs.openSync(p, 'r'), h = Buffer.alloc(20); fs.readSync(fd, h, 0, 20, 0); if (h.toString('ascii', 0, 4) !== 'glTF') { fs.closeSync(fd); return null; } const jl = h.readUInt32LE(12), j = Buffer.alloc(jl); fs.readSync(fd, j, 0, jl, 20); fs.closeSync(fd); return JSON.parse(j.toString()); };
const by = {};
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.glb$/i.test(e.name)) { try { const g = head(p); if (g?.animations?.length) { const dir = path.relative(root, d); (by[dir] ??= []).push(`${e.name}[${Math.round(fs.statSync(p).size / 1024)}KB ${g.animations.map(a => a.name + ':' + a.channels.length).join('|').slice(0, 90)}]`); } } catch {} } } })(root);
for (const [k, v] of Object.entries(by)) console.log(k, v.length, '\n   ', v.slice(0, 80).join('\n    '));
for (const p of ['relic-runner/assets/runner.glb', 'league-of-football/assets/hero_kira.glb']) { const g = head(path.join(root, p)); console.log(p, g.skins[0].joints.map(i => g.nodes[i].name).join(',')); }
