// Runs the wardrobe of the original game in Node: loads its skeleton, clips and bodies, dresses an archer and hands everything over.
// Only what is needed of a DOM is faked, no browser and no GPU. The original files stay untouched, a bundle of them goes to a temporary folder.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { library } from '../../../../shared/build.mjs';

const req = createRequire(import.meta.url), esbuild = req('esbuild');
export const ORIGINAL = resolve(library('archery/index.html'), '..');
const three = resolve(dirname(req.resolve('three')), '..');

function fakeDom() {
  const grad = { addColorStop() {} };
  const pixels = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h });
  const ctx2d = () => new Proxy({ measureText: (s) => ({ width: String(s).length * 7 }), createLinearGradient: () => grad, createRadialGradient: () => grad, createPattern: () => ({}), getImageData: (x, y, w, h) => pixels(w, h), createImageData: pixels }, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => ((o[k] = v), true) });
  class El {
    constructor(tag) { Object.assign(this, { tagName: tag.toUpperCase(), style: {}, dataset: {}, l: {}, width: 300, height: 150, classList: { add() {}, remove() {}, toggle() {}, contains: () => false } }); }
    getContext(k) { return k === '2d' ? (this.c ??= ctx2d()) : null; }
    addEventListener(k, f) { (this.l[k] ??= []).push(f); }
    removeEventListener(k, f) { this.l[k] = (this.l[k] ?? []).filter((x) => x !== f); }
    append() {} appendChild() {} remove() {} setAttribute() {} getAttribute() { return null; } querySelector() { return null; } querySelectorAll() { return []; }
    set src(v) { this.s = v; if (this.tagName === 'IMG') { this.width = this.height = this.naturalWidth = this.naturalHeight = 1024; this.complete = true; setTimeout(() => (this.l.load ?? []).forEach((f) => f.call(this)), 0); } }
    get src() { return this.s; }
  }
  const g = globalThis;
  g.window = g; g.self = g;
  g.document = Object.assign(new El('document'), { createElement: (t) => new El(t), createElementNS: (n, t) => new El(t), getElementById: () => null, body: new El('body'), documentElement: new El('html'), hidden: false, fonts: { load: async () => [] } });
  g.location = { search: '', href: 'http://localhost/', origin: 'http://localhost', pathname: '/', hostname: 'localhost', hash: '', protocol: 'http:' };
  g.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  Object.assign(g, { addEventListener() {}, removeEventListener() {}, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, requestAnimationFrame: (f) => setTimeout(f, 0), HTMLImageElement: El, HTMLCanvasElement: El, Image: class extends El { constructor() { super('img'); } }, Path2D: class { addPath() {} moveTo() {} lineTo() {} arc() {} closePath() {} }, ProgressEvent: class { constructor(t, o) { Object.assign(this, { type: t }, o); } }, Request: class { constructor(u) { this.url = String(u); } } });
  g.fetch = async (r) => {
    const f = join(ORIGINAL, 'assets', String(r.url ?? r).replace(/[?#].*/, '').replace(/^.*?assets\//, ''));
    return existsSync(f) ? new Response(readFileSync(f)) : new Response(null, { status: 404 });
  };
}

/** @returns {Promise<any>} exports of the original's characters.js and cosmetics, three.js included */
export async function openOriginal() {
  fakeDom();
  const out = join(process.env.BAKE_TMP ?? join(tmpdir(), 'archery-bake'), 'original.mjs');
  mkdirSync(dirname(out), { recursive: true });
  const plugin = { name: 'original', setup(b) {
    b.onResolve({ filter: /^three$/ }, () => ({ path: three + '/build/three.module.js' }));
    b.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: three + '/examples/jsm/' + a.path.slice(13) }));
    b.onResolve({ filter: /\?v=/ }, (a) => ({ path: resolve(a.resolveDir, a.path.replace(/\?.*/, '')) }));
    b.onLoad({ filter: /src\/shared\/three\.js$/ }, () => ({ resolveDir: join(ORIGINAL, 'src/shared'), contents: "import * as THREE from 'three'; import { FBXLoader } from 'three/addons/loaders/FBXLoader.js'; import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js'; export const filesPending = () => 0; export { THREE, FBXLoader, SkeletonUtils }; export default THREE;" }));
    // The parts of characters.js we need are private: add them to its exports.
    b.onLoad({ filter: /src\/shared\/characters\.js$/ }, (a) => ({ resolveDir: dirname(a.path), contents: readFileSync(a.path, 'utf8') + '\nexport { templates, clipsFor, groundCurves, sampleLift, liftFor, groundLift };\n' }));
  } };
  await esbuild.build({ stdin: { resolveDir: join(ORIGINAL, 'src'), contents: `
    export { default as THREE } from './shared/three.js';
    export * from './shared/characters.js';
    export { createCosmetics } from './cosmetics/index.js';
    export { createProfile } from './profile.js';
    export { bus } from './shared/events.js';
    export { comfort } from './fx/comfort.js';` }, bundle: true, format: 'esm', platform: 'neutral', target: 'es2022', outfile: out, plugins: [plugin], logLevel: 'error' });
  const X = await import(pathToFileURL(out).href);
  const ctx = { THREE: X.THREE, bus: X.bus };
  ctx.profile = X.createProfile(X.bus, null);
  const cosmetics = X.createCosmetics(ctx);
  await X.loadCharacters();
  return { ...X, cosmetics };
}
