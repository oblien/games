import { readFileSync, writeFileSync } from 'node:fs';
const m = JSON.parse(readFileSync('courses.json'));
const list = [
  ['cedar', 'Cedar Loops', 'Two jumps, a bump line and a wall of cedars.', 'whistler', 1, 6, 1],
  ['canyon', 'Dry Canyon', 'Red rock, one big drop, one huge jump.', 'moab', 12, 17, 2],
  ['redmoon', 'Red Moon', 'Night ride. Two jumps between the rocks.', 'andorre', 11, 16, 2],
  ['evening', 'Evening Pass', 'Golden light and long rollers.', 'morzine', 21, 26, 1],
  ['moor', 'Rain Moor', 'Two hairpins, then the longest jumps of all.', 'fortwilliam', 16, 20, 3],
  ['cellar', 'Root Cellar', 'Steep, dark, and everything is a root.', 'valdisole', 7, 14, 3],
];
const J = (v) => JSON.stringify(v).replace(/"([a-zA-Z_]\w*)":/g, '$1: ').replace(/,/g, ', ').replace(/"/g, "'").replace(/\{/g, '{ ').replace(/\}/g, ' }');
let out = `// The six trails. Each one is a stretch of about 500 m cut out of a 2 to 3 km course of the original, with its light, ground and plants.
// sections: [heading in degrees, metres, { rayon turn radius, releve banking 0..1, saut jump height, table gap length, bosses number of rollers, marche drop height,
//   pierres rocks 0..1, racines roots 0..1, large extra half width in m, foret forest density -1..1, fete spectators and flags 0..1 }]
// Half width of the trail = 1.16 + large. The original has 0 to 0.7. We need room to pass, so nothing is below WIDE.
export const WIDE = 1.1;
const wide = (rows) => rows.map(([a, m, o = {}]) => [a, m, { ...o, large: Math.max(WIDE, o.large ?? 0) }]);

/** @typedef {{ id: string, name: string, blurb: string, level: 1|2|3, sections: [number, number, object][], versant: number, relief: number, lumiere: object, sol: object, vegetal: object, couleurs: object }} Trail */
/** @type {Trail[]} */
export const TRAILS = [
`;
for (const [id, name, blurb, src, a, b, level] of list) {
  const c = m[src], { sections, nom, pays, phrase, niveau, fleurs, mini, tenue, ...look } = c;
  look.lumiere = { ...look.lumiere, ciel: 'soir' };
  delete look.couleurs.mot; delete look.couleurs.fond;
  out += `  {\n    id: '${id}', name: '${name}', blurb: '${blurb}', level: ${level},\n    sections: wide([\n${sections.slice(a, b + 1).map((r) => '      ' + J(r)).join(',\n')},\n    ]),\n`;
  for (const [k, v] of Object.entries(look)) out += `    ${k}: ${J(v)},\n`;
  out += '  },\n';
}
out += `];
export const trailById = (id) => TRAILS.find((t) => t.id === id) ?? TRAILS[0];
`;
writeFileSync('/home/games/online/games/tramontane/src/sim/trails.js', out);
