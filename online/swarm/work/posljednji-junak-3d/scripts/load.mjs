// Loads the beautified bundle in a vm context without booting it, exposes chosen identifiers.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
export function load(names, globals = {}, file = '3d.js') {
  let src = fs.readFileSync(path.join(here, '..', file), 'utf8');
  // 1. drop the top-level-await audio loader, 2. drop the boot tail, 3. export hook
  const iife = src.indexOf('(() => {', src.indexOf('localSoundEffects') >= 0 ? src.indexOf(');', src.indexOf('localSoundEffects')) : 0);
  src = src.slice(iife);
  const tail = src.lastIndexOf('  Dc();\n  wc();');
  if (tail < 0) throw Error('boot tail not found');
  src = src.slice(0, tail) + '  globalThis.__x = {' + names.map(n => `get ${JSON.stringify(n)}(){return ${n}}, set ${JSON.stringify(n)}(v){${n}=v}`).join(',') + '};\n})();';
  const ctx = vm.createContext({ console, AbortController, document: globalThis.document, self: {}, navigator: { userAgent: "node" }, Math, Date, Intl, structuredClone, performance, setTimeout, clearTimeout, localSoundEffects: Array(21).fill(''), ...globals });
  ctx.globalThis = ctx;
  vm.runInContext(src, ctx, { filename: file });
  return ctx.__x;
}
