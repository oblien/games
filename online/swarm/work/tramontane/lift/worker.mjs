// What does each section of the worker need from the others?
import { cut, idents } from './lift.mjs';
const S = { helpers: [22, 54], data: [55, 3412], placeTree: [3414, 3466], consts: [3467, 3481], kernel: [4010, 4036], decor: [4038, 4322], cut2: [4323, 4332], terrain: [4333, 4658], cut3: [4659, 4684], grass: [4685, 4851] };
const decl = {};
for (const [k, [a, b]] of Object.entries(S)) {
  let code = cut('o', a, b).replace(/,\s*$/, ';');
  if (k === 'consts' || k === 'cut2' || k === 'cut3' || k === 'data') code = code;
  try { const i = idents(code); decl[k] = i; console.log(k, 'NEEDS', i.free.join(' ')); } catch (e) { console.log(k, 'parse', e.message); }
}
