// Writes src/data/maps.js from the JSON block of DESIGN.md, so the checked layout is copied exactly.
import { readFileSync, writeFileSync } from 'node:fs';
const root = '/home/games/online/games/nightfall/';
const text = readFileSync(root + 'docs/DESIGN.md', 'utf8');
const json = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(text)[1]);
const look = {
  reef: {
    control: ['#63f8e5', 'globe'], dock: ['#a480ff', 'sub'], aquarium: ['#ff8f6b', 'octopus tank'], pumps: ['#ff6148', 'valve wheels'], cargo: ['#ffc72f', 'crane'],
    sonar: ['#5dffa0', 'sonar wall'], galley: ['#ffb45c', 'noodle pot'], reactor: ['#ff9d3c', 'generator'], med: ['#8be9ff', 'scanner arch'], greenhouse: ['#b36bff', 'jungle'],
  },
  trench: {
    bridge: ['#63f8e5', 'panorama window'], moonpool: ['#3aa0ff', 'moonpool'], drill: ['#ffc72f', 'drill tower'], smelter: ['#ff7a2f', 'crucible'], winch: ['#c8a06a', 'cable drum'],
    specimens: ['#7dffb0', 'specimen jars'], servers: ['#5aa9ff', 'server towers'], med: ['#8be9ff', 'scanner arch'], mess: ['#ffb45c', 'lazy Susan table'], bunks: ['#ff8fc8', 'bunk beds'],
  },
};
const jobs = {
  reef: { control: ['scrub', 'dish'], dock: ['fill', 'weld'], aquarium: ['bubbles', 'inky'], pumps: ['steam', 'filter'], cargo: ['crates', 'sort'], sonar: ['signals', 'radio'], galley: ['noodles', 'filter'], reactor: ['wires', 'weld'], med: ['pulse', 'scan'], greenhouse: ['kelp', 'crabs'] },
  trench: { bridge: ['radio', 'dish'], moonpool: ['fill', 'scrub'], drill: ['drill', 'weld'], smelter: ['steam', 'wires'], winch: ['crates', 'filter'], specimens: ['sort', 'inky'], servers: ['signals', 'wires'], med: ['pulse', 'scan'], mess: ['noodles', 'crabs'], bunks: ['beds', 'bubbles'] },
};
const names = { reef: ['Reef Lab', { west: 'west wing', north: 'north wing', east: 'east wing' }, 'dock'], trench: ['Black Trench', { west: 'west wing', east: 'east wing', south: 'south wing' }, 'moonpool'] };
const line = (v) => JSON.stringify(v).replaceAll('],[', '], [');
let out = `// Both labs in metres. rect = [x, y, width, height], x grows east, y grows south (towards the camera). In 3D: x = x, z = y, y is up.
// The geometry was checked by script (no overlaps, every hall meets its two rooms, all seven flood states stay connected). Owner: core.
// accent and landmark are for the world package. jobs = kind of the station with the same index in stations[room].

/** @typedef {{id:string,name:string,size:number[],wings:Record<string,string>,lobby:string,rooms:Record<string,{name:string,wing:string,rect:number[],accent:string,landmark:string,jobs:string[],stations:number[][]}>,
 *  halls:{a:string,b:string,rect:number[]}[],solids:number[][],button:number[],table:number[],sub:number[],spawns:number[][],pods:Record<string,number[]>,hatches:Record<string,Record<string,number[]>>,
 *  tubes:{from:string,to:string,a:number[],b:number[]}[],breach:Record<string,number[]>,codeRed:{reader:number[],keypad:number[]},breakers:Record<string,number[]>,
 *  watch:{kind:'cameras'|'doorlog',console:number[],eyes:number[][]},vitals:number[],kraken:number[],duo:{crank:any[],crate:any[],keys:any[],claw:any[]}}} LabMap */

/** @type {Record<string, LabMap>} */
export const MAPS = {
`;
for (const [id, m] of Object.entries(json)) {
  out += `  ${id}: {\n    id: '${id}', name: '${names[id][0]}', size: ${line(m.size)}, wings: ${line(names[id][1])}, lobby: '${names[id][2]}',\n    rooms: {\n`;
  for (const [r, v] of Object.entries(m.rooms))
    out += `      ${r}: { name: '${v.name}', wing: '${v.wing}', rect: ${line(v.rect)}, accent: '${look[id][r][0]}', landmark: '${look[id][r][1]}', jobs: ${line(jobs[id][r])}, stations: ${line(m.stations[r])} },\n`;
  out += '    },\n    halls: [\n' + m.halls.map((h) => `      { a: '${h.a}', b: '${h.b}', rect: ${line(h.rect)} },\n`).join('') + '    ],\n';
  for (const key of ['solids', 'button', 'table', 'sub', 'spawns', 'pods', 'hatches', 'tubes', 'breach', 'codeRed', 'breakers', 'watch', 'vitals', 'kraken']) out += `    ${key}: ${line(m[key])},\n`;
  out += '    duo: {\n' + Object.entries(m.duo).map(([k, v]) => `      ${k}: ${line(v)},\n`).join('') + '    },\n  },\n';
}
out += '};\n';
writeFileSync(root + 'src/data/maps.js', out);
console.log(out.length, 'characters');
