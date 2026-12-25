// Resolve hooks: 'three' -> counting stub (real three underneath), '.css' -> text module.
import { pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';
const real = pathToFileURL('/home/games/online/games/mosslight/node_modules/three/build/three.module.js').href;
const stub = new URL('./three-stub.mjs', import.meta.url).href;
export async function resolve(spec, ctx, next) {
  if (spec === 'three-real') return { url: real, shortCircuit: true };
  if (spec === 'three') return { url: ctx.parentURL?.includes('/build/three') ? real : stub, shortCircuit: true };
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (url.endsWith('.css'))
    return { format: 'module', shortCircuit: true, source: 'export default ' + JSON.stringify(await readFile(new URL(url), 'utf8')) };
  return next(url, ctx);
}
