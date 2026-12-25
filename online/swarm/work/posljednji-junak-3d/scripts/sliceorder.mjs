// Same slice order twice -> same geometry? And does the one-block build equal the sliced one? Compare hashes of every static mesh.
import { load } from './load.mjs'; import { fakes } from './fakedom.mjs'; import crypto from 'node:crypto';
const session = () => { const { g, el } = fakes(); const X = load(['wc','Bl','n2','Sx','ec','Vo','i1','Ug'], g); X.wc(); X.Bl = true; X.n2(); X.Vo(); const book = X.Ug(); book.stars.fill(3); book.joined = true; const v = X.ec(), fixed0 = Object.getPrototypeOf(v).fixed;
  const hash = () => { const h = crypto.createHash('sha256'); let tris = 0; for (const m of v.decoration) { const geo = m.geometry; tris += geo.index.count / 3; for (const k of ['position', 'paint']) { const a = geo.attributes[k]?.array; if (a) h.update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); } } return h.digest('hex').slice(0, 10) + ' tris ' + tris + ' meshes ' + v.decoration.length; };
  return (id, sliced) => { const t = X.i1(book, 'campaign', id, false, 77); const hud = el('canvas'); hud.parentElement = el('div'); delete v.fixed; const q = []; if (sliced) v.fixed = fn => { q.push(() => fixed0.call(v, fn)); }; new X.Sx(hud, 1440, 900, t); q.forEach(f => f()); delete v.fixed; return hash(); }; };
const a = session(), b = session();
for (const id of [0, 17]) { console.log(`map ${id + 1}`); console.log('  sliced, client A ', a(id, true)); console.log('  sliced, client B ', b(id, true)); }
const c = session(), d = session(); console.log('map 1 one block, client C', c(0, false)); console.log('map 1 one block, client D', d(0, false));
const e = session(); e(17, true); console.log('map 1 sliced after another map', e(0, true));
