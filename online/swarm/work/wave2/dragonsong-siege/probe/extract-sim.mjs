// Cuts the arena simulation (one contiguous block) out of the captured entry file and writes it as a normal ES module.
// Usage: node extract-sim.mjs <library assets folder> <output file>
// Text processing only. Nothing from the captured game is executed here.
import fs from 'node:fs';
import path from 'node:path';
const [assets, out] = process.argv.slice(2);
const src = fs.readFileSync(path.join(assets, 'index-C08LgS1x.js'), 'utf8');
const between = (from, to) => { const a = src.indexOf(from), z = src.indexOf(to, a); if (a < 0 || z < 0 || src.indexOf(from, a + 1) >= 0) throw Error('Anchor not found exactly once: ' + from); return src.slice(a, z); };
const block = between('const Ott = Math.SQRT2;', '\nQr({\n  en: {\n    \'game.defence\': Fy.en.defence');
const need = { OI: 1, Lt: 1, SR: 1, aS: 1, f8: 1, jn: 1, Xp: 1, w2t: 1, Vft: 1, _E: 1, j0t: 1, EI: 1, K0t: 1, Y0t: 1, u8: 1, PI: 1, U0t: 1, X0t: 1, y9: 1, u1: 1 };
const imports = [];
for (const m of src.matchAll(/^import \{([^}]*)\} from '\.\/([^']+)';/gm)) {
  const keep = m[1].split(',').map((s) => s.trim()).filter(Boolean).filter((s) => need[s.split(' as ').at(-1).trim()] && delete need[s.split(' as ').at(-1).trim()]);
  if (keep.length) imports.push(`import { ${keep.join(', ')} } from ${JSON.stringify(path.join(assets, m[2]))};`);
}
if (Object.keys(need).length) throw Error('Missing imports: ' + Object.keys(need));
const names = { Wdt: 'ArenaSim', oWt: 'ArenaBot', Vt: 'TUNING', Ntt: 'KITS', pI: 'NavGrid', Idt: 'arenaMap', Az: 'pvpAllowed', fw: 'zoneAt', uw: 'HERO_ID', Ftt: 'BOT_ID', JGt: 'RING_BOSSES', Wtt: 'BOT_NAMES' };
fs.writeFileSync(out, imports.join('\n') + '\n\n' + block + '\nexport { ' + Object.entries(names).map(([a, b]) => a + ' as ' + b).join(', ') + ' };\n');
console.log('block lines', block.split('\n').length, '| first', JSON.stringify(block.slice(0, 26)), '| last', JSON.stringify(block.trimEnd().slice(-60)), '| Math.random', (block.match(/Math\.random/g) ?? []).length);
