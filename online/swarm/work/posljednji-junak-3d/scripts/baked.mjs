// BAKED=1: play on the maps players really see (view-added colliders included).
import fs from 'node:fs';
export function bake(X) { if (process.env.BAKED) { const list = JSON.parse(fs.readFileSync(new URL('../baked-rocks.json', import.meta.url))); X._e.forEach((m, i) => m.rocks.splice(0, m.rocks.length, ...list[i])); } console.log('colliders in use:', X._e.map(m => m.rocks.length).join(' ')); }
