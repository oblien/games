import { readFileSync } from 'node:fs';
const [,, root] = process.argv;
const js = readFileSync(root + '/odbrana/3d/game.js', 'utf8');
let i = -1, n = 0;
while ((i = js.indexOf('onBeforeCompile', i + 1)) !== -1 && n < 6) { const s = js.slice(i, i + 2600); if (/fragmentShader|vertexShader/.test(s)) { console.log('--- onBeforeCompile @' + i); console.log(s.replace(/\\n/g, '\n')); n++; } }
for (const re of [/toneMapping(?:Exposure)?=[^,;]{1,40}/g, /new \w+\.?\w*\((?:16|0x)[^)]{3,40}\)/g, /fov[:=][^,;]{1,20}/g, /new [\w.]*(?:HemisphereLight|DirectionalLight|FogExp2|Fog)\([^)]{1,80}\)/g]) console.log(re.source.slice(0, 28), [...new Set(js.match(re) || [])].slice(0, 24).join(' | '));
function glb(p) { const b = readFileSync(p); const l = b.readUInt32LE(12); const j = JSON.parse(b.subarray(20, 20 + l).toString('utf8')); return { kb: Math.round(b.length / 1024), meshes: (j.meshes || []).length, names: (j.nodes || []).map((x) => x.name).filter(Boolean).slice(0, 70).join(', '), images: (j.images || []).length, ext: j.extensionsUsed }; }
for (const p of ['archery/assets/props/props.glb', 'archery/assets/props/shops.glb']) console.log(p, JSON.stringify(glb(root + '/' + p)));
