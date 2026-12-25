// Every option and method named in the docs must exist in the code it belongs to.
import { readFileSync } from 'node:fs';
const S = '/home/games/online/shared/';
for (const mod of ['gfx', 'assets']) {
  const code = readFileSync(S + mod + '.js', 'utf8');
  const docs = readFileSync(S + 'docs/' + mod + '.md', 'utf8');
  const parts = {}; // export name -> source with its JSDoc
  const heads = [...code.matchAll(/^export (?:async )?(?:function|const) (\w+)/gm)];
  heads.forEach((m, i) => { const doc = code.lastIndexOf('/**', m.index); const prevEnd = i ? heads[i - 1].index : 0; parts[m[1]] = code.slice(doc > prevEnd ? doc : m.index, heads[i + 1]?.index ?? code.length); });
  const missing = [];
  for (const m of docs.matchAll(/\b(\w+)\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g)) {
    const [, name, args] = m;
    if (!parts[name]) continue;
    for (const block of args.matchAll(/\{([^{}]*)\}/g))
      for (const word of block[1].split(',')) {
        const key = word.trim().match(/^(\w+)\b/)?.[1];
        if (key && !new RegExp('\\b' + key + '\\b').test(parts[name])) missing.push(name + ': ' + key);
      }
  }
  console.log(mod, 'names in docs but not in code:', [...new Set(missing)]);
  console.log(mod, 'exports not in docs:', Object.keys(parts).filter((name) => !new RegExp('\\b' + name + '\\b').test(docs)));
}
