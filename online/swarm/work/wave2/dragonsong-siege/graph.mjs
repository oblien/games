import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2];
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
const all = fs.readdirSync(dir);
for (const f of files) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const stat = new Set(), dyn = new Set(), refs = new Set();
  for (const m of src.matchAll(/(?:^|[;}\s])(?:import|export)\s*(?:[\w*${},\s]+?from\s*)?["']\.\/([^"']+)["']/g)) stat.add(m[1]);
  for (const m of src.matchAll(/import\(\s*["'`]\.\/([^"'`]+)["'`]\s*\)/g)) dyn.add(m[1]);
  for (const a of all) if (!a.endsWith('.js') && src.includes(a)) refs.add(a);
  for (const m of src.matchAll(/new URL\(\s*["'`]([^"'`]+)["'`]\s*,\s*import\.meta\.url/g)) refs.add('URL:' + m[1]);
  const size = fs.statSync(path.join(dir, f)).size;
  console.log(`\n${f} ${size}\n  static: ${[...stat].join(' ')}\n  dynamic: ${[...dyn].join(' ')}\n  refs: ${[...refs].join(' ')}`);
}
