import fs from 'node:fs'; import { t as AB, r as AU } from '../node/abilities-BijQv1Pl.js'; import { t as CL } from '../node/classes-BBJhPp0P.js';
const R = process.argv[2]; const has = (p) => fs.existsSync(R + '/ui/icons/' + p + '.webp');
const ids = new Set(['auto', 'gift', 'skolesperre', 'dod', 'or', 'tilfeldig', ...Object.keys(AB), ...Object.values(AU).map(a => a.icon).filter(Boolean)]);
console.log('abilities', Object.keys(AB).length, 'auras', Object.keys(AU).length, 'classes', Object.keys(CL).length);
console.log('icon ids', ids.size, 'missing full:', [...ids].filter(i => !has(i)).join(' ') || '-', '| missing liten:', [...ids].filter(i => !has('liten/' + i)).length);
const files = fs.readdirSync(R + '/ui/icons').filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5)); console.log('files not an ability/aura id:', files.filter(f => !ids.has(f)).join(' '));
const by = {}; for (const a of Object.values(AB)) (by[a.klass] ??= []).push(a.id); for (const k in by) console.log(k, by[k].length, by[k].join(' '));
