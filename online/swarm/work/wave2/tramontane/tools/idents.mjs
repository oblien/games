// Static text scan: which bundled three.js identifiers does the game part of the engine use, and what are they called in three 0.180?
import { readFileSync } from 'node:fs';
const lines = readFileSync(new URL('../moteur-CbFMVrrj.js', import.meta.url), 'utf8').split('\n');
const [A, B] = [24420, 26023];              // obstacles, track, bike, terrain material (up to BufferGeometryUtils / GLTFLoader)
const [C, D] = [27985, lines.length];       // meshopt, model loader, forest .. main loop
const inGame = (n) => (n >= A && n < B) || (n >= C && n < D);
const decl = new Map();
let open = false;
lines.forEach((l, i) => {
  const n = i + 1;
  let m = l.match(/^(?:async )?(?:class|function) (\w+|\$\w*)/) ?? l.match(/^(?:const|let|var) (\w+|\$\w*)\s*(?:=|,|;)/);
  if (m) decl.has(m[1]) || decl.set(m[1], n);
  if (/^(?:const|let|var) /.test(l)) open = true;
  m = open && l.match(/^  (\w+|\$\w*)(?: = |,$|;$)/);
  if (m) decl.has(m[1]) || decl.set(m[1], n);
  if (open && /;$/.test(l) && /^(\S|  \S)/.test(l)) open = false;
});
const used = new Map();
lines.forEach((l, i) => {
  if (!inGame(i + 1)) return;
  const clean = l.replace(/`[^`]*`/g, '').replace(/'[^']*'/g, '');
  for (const m of clean.matchAll(/(?<![.\w$'"])([A-Za-z_$][\w$]*)(?!\s*:)/g)) if (decl.has(m[1]) && !inGame(decl.get(m[1]))) {
    const u = used.get(m[1]) ?? { n: 0, neu: 0, ext: 0, first: i + 1 };
    u.n++; if (clean.includes(`new ${m[1]}(`)) u.neu++; if (clean.includes(`extends ${m[1]} `)) u.ext++;
    used.set(m[1], u);
  }
});
const describe = (name) => {
  const at = decl.get(name) - 1, block = lines.slice(at, at + 40).join('\n');
  const type = block.match(/this\.type = '(\w+)'/)?.[1] ?? block.match(/this\.is(\w+) = !0/)?.[1] ?? block.match(/\.prototype\.is(\w+) = !0/)?.[1];
  return `${type ?? ''} | ${lines[at].trim().slice(0, 90)}`;
};
for (const [name, u] of [...used].sort((a, b) => b[1].neu - a[1].neu || b[1].n - a[1].n))
  if (u.neu || u.ext || u.n >= 1) console.log(name.padEnd(5), `line ${decl.get(name)}`.padEnd(12), `uses ${u.n} new ${u.neu}`.padEnd(18), describe(name));
