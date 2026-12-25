// Small edits to modules of the original while they are bundled for baking. Every edit fails loudly when its anchor is gone.
import path from 'node:path';
const maps = path.resolve(import.meta.dirname, '../../src/data/maps.js');
const swap = (code, list) => {
  for (const [from, to] of list) {
    if (!code.includes(from)) throw Error('Anchor not found in the original: ' + from);
    code = code.replace(from, () => to);
  }
  return code;
};
export const patch = {
  // The walls of our own map data, in the shape the arena code expects.
  'sim.js': () => `import { getMap } from ${JSON.stringify(maps)};
    const map = getMap('sunCourt');
    export const CFG = { W: 64, H: 44 };
    export const WALLS = map.solids.map((s) => ({ x: s.x0, y: s.z0, w: s.x1 - s.x0, h: s.z1 - s.z0, ht: s.h }));
    export const SPAWNS = map.spawns.flat().map((p) => [p.x, p.z]);`,
  'war/arena.js': (code) => swap(code, [
    ['const kit = loadKit(scene, mats, standIn);', 'const kit = { flames: null };'],
    ['const updateFlags=mastFlags(scene);', 'const updateFlags=()=>{};'],
    ['landscape(mats,PATHS,WALLS,true,worn);', 'Object.assign(globalThis.__bake??={},{paths:PATHS,worn});landscape(mats,PATHS,WALLS,true,worn);'],
    ['leafyTrees(scene, trees, 17, visibleCover);', 'Object.assign(globalThis.__bake??={},{trees});'],
    ['animate = dressWorld(', 'animate = ((...a)=>()=>{})('],
    ['scene.add(cloth);', "cloth.name='cloth-'+matrices.indexOf(list);scene.add(cloth);"],
  ]).replace(/if\s*\(h\s*>=\s*3\.3\)/, 'if(h>=3.3&&house!==2)') + '\nexport { tournamentCloth, removeOldStandards, BRAZIERS, KEEP_OUT };',
  'war/horizon.js': (code) => swap(code, [
    ['skyDome(scene,330).position.set(cx,0,cz);', ''],
    ['if(STYLIZED)mountainRange(scene,cx,cz,{seed:5,light:comfort.coarse});', 'if(1);'],
  ]) + '\nexport { firAtlas };',
  // half the ivy leaves, a little larger
  'shared/vista.js': (code) => code.replace(/w\s*\*\s*7\)/, 'w*4.6)').replace(/length\s*\*\s*13\)/, 'length*9)').replace(/\.195\s*\+\s*\.077/, '.25+.09'),
  'town/woodland.js': (code) => code + '\nexport { woodlandAtlas, batch, grow };',
  'town/meadow.js': (code) => code + '\nexport { grassSprites, grassFan, herb };',
  'shared/spring.js': (code) => code + '\nexport { borderPlant };',
};
