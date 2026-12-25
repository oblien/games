// Writes src/data/maps.js from the map blocks of docs/DESIGN.md, so no row is copied by hand.
import fs from 'node:fs';
const G = '/home/games/online/games/store-clerk/';
const md = fs.readFileSync(G + 'docs/DESIGN.md', 'utf8');
const grids = Object.fromEntries([...md.matchAll(/```(?:map|room):([a-z-]+)\n([\s\S]*?)```/g)].map((m) => [m[1], m[2].trimEnd()]));
grids['break-room'] = grids['break-room'].replace(/K/g, 'k'); // K is stock floor in the stores
const meta = {
  'break-room': { name: 'Break Room', short: 'Break', goods: ['cereal'], theme: 'break', twist: null, modes: [] },
  'corner-shop': { name: 'Corner Shop', short: 'Corner', goods: ['milk', 'cereal', 'jam', 'tp', 'soda'], theme: 'corner', twist: null, modes: ['team', 'month'], news: 'A small shop. What could go wrong?' },
  'big-box': { name: 'Big Box', short: 'Big Box', goods: ['milk', 'cereal', 'eggs', 'jam', 'soda', 'tp', 'cheese', 'chips'], theme: 'retail', twist: null, modes: ['team', 'month'], news: 'Eight aisles. Two metres apart. Nobody measured.' },
  'the-hatch': { name: 'The Hatch', short: 'Hatch', goods: ['milk', 'eggs', 'cereal', 'soda', 'cheese', 'tp'], theme: 'arcade', twist: 'gate', modes: ['team', 'month'], news: 'The stockroom door opens when it feels like it. Throw things.' },
  'deep-freeze': { name: 'Deep Freeze', short: 'Freeze', goods: ['milk', 'soda', 'jam', 'cereal', 'eggs', 'tp'], theme: 'ice', twist: 'ice', modes: ['team', 'month'], news: 'The floor is ice. The ice is a floor. Good luck.' },
  'the-ferry': { name: 'The Ferry', short: 'Ferry', goods: ['cereal', 'soda', 'milk', 'cheese', 'tp', 'jam'], theme: 'sea', twist: 'waves', modes: ['team', 'month'], news: 'Shelves are bolted down. You are not.' },
  'night-shift': { name: 'Night Shift', short: 'Night', goods: ['soda', 'chips', 'milk', 'cereal', 'cheese', 'tp'], theme: 'night', twist: 'power', modes: ['team', 'month'], news: 'The lights have been "fixed".' },
  'main-street': { name: 'Main Street', short: 'Main St', goods: ['milk', 'cereal', 'eggs', 'soda', 'tp'], theme: 'street', twist: 'bus', modes: ['rival'], news: "Henrietta's and Foxley's. One street. No mercy." },
  'twin-mall': { name: 'Twin Mall', short: 'Mall', goods: ['milk', 'jam', 'cereal', 'cheese', 'soda'], theme: 'mall', twist: 'shared', modes: ['rival'], news: 'One stockroom for two stores. Head office calls it synergy.' },
};
let out = `// Stores as text. One character is one metre, a column is +x, a row is +z. The camera looks from the bottom right,
// so the top left corner of the text is the far corner of the store. src/sim/layout.js turns a grid into a Layout.
//
// # wall   . floor   1-8 shelf (4 cells, product = goods[digit - 1])   T till   t clerk spot   q head of the queue
// E door and EXIT mat   D delivery door   B office door   P pallet   K stock floor   M mop   C cart   F freezer (fish)
// V melon bin   Y ketchup pyramid   H hatch counter   X timed door   ~ ice   w shop window   = street   o spawn
// Break Room only: A apron rack   k time clock   U bin to score in   J television
//
// twist: gate (X opens 5 s every 16 s) | ice | waves | power (cuts) | bus | shared (one stockroom for both teams)

export const MAPS = {\n`;
for (const [id, m] of Object.entries(meta)) {
  if (!grids[id]) throw Error('no grid for ' + id);
  out += `  '${id}': {\n    name: ${JSON.stringify(m.name)}, short: ${JSON.stringify(m.short)}, theme: '${m.theme}', twist: ${JSON.stringify(m.twist)}, modes: ${JSON.stringify(m.modes)},\n    news: ${JSON.stringify(m.news ?? '')},\n    goods: ${JSON.stringify(m.goods)},\n    grid: \`\n${grids[id]}\`,\n  },\n`;
}
out += `};\nexport const MAP_IDS = Object.keys(MAPS);\n`;
fs.writeFileSync(G + 'src/data/maps.js', out);
console.log(Object.keys(grids).join(' '), out.length);
