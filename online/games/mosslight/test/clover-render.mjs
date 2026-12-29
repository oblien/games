// Standalone renderer fixture. No timers or diagnostic hooks are included in
// the game bundle. Compare like-for-like on real Three WebGL resources.
import { build } from 'esbuild';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const { outputFiles } = await build({
  stdin: {
    contents: `
import * as T from 'three';
import {Tour} from './mosslight/clover/tour.js';
import {landscape} from './mosslight/clover/render.js';
import {showroom} from './mosslight/clover/studio.js';
const renderer=new T.WebGLRenderer({antialias:true});
document.body.append(renderer.domElement);
const labels=document.createElement('div');
const region=document.createElement('div');
region.style.cssText='position:fixed;inset:0';
document.body.append(labels,region);
const peers=new Map(),memory=()=>({...renderer.info.memory,programs:renderer.info.programs.length,labels:labels.children.length});
const step=1/60;
let current;
window.cycle = (quality)=>{
  const start=performance.now();
  const sim=new Tour();
  const world=landscape(renderer,sim,labels,0,quality,true);
  const created=performance.now()-start;
  world.draw(step,peers);
  const drive={...world.stats(),memory:memory()};
  world.draw(step,peers);
  const cached=world.stats();
  world.light(true);
  world.draw(step,peers);
  const relit=world.stats();
  sim.park();world.draw(step,peers);
  sim.fly(1);
  for(let i=0;i<80;i++)sim.step(step);
  world.draw(step,peers);
  const flying={...world.stats(),memory:memory()};
  const studio=showroom(renderer,region);
  const garage=[];
  for(const skin of [1,2,10,19,24,0]){
    studio.render(step,skin);
    garage.push(memory());
  }
  studio.dispose();
  sim.board();
  world.light(true);
  world.draw(step,peers);
  world.dispose();
  return {created,drive,cached,relit,flying,garage,after:memory(),shadow:renderer.shadowMap.enabled,reset:renderer.info.autoReset};
};
window.trace=()=>{
  const sim=new Tour(),world=landscape(renderer,sim,labels,0,0,true);
  sim.begin(0,2);
  const samples=[];
  for(let i=0;i<60;i++){
    const start=performance.now();
    for(let n=0;n<40;n++)sim.step(step,{z:-1,boost:true});
    const cost=performance.now()-start;
    world.draw(.12,peers);
    samples.push({...world.stats(),cost});
  }
  world.dispose();
  return {samples,memory:memory(),phase:sim.phase};
};
`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'iife',
  write: false,
});
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
});
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 520, height: 328 } });
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 330));
  });
  await page.addScriptTag({ content: outputFiles[0].text });
  const results = [];
  for (const tier of [0, 1, 2, 0, 0]) {
    const result = await page.evaluate((q) => window.cycle(q), tier);
    console.log(
      ['Lite', 'Balanced', 'High'][tier],
      Math.round(result.created) + 'ms to assemble',
      JSON.stringify(result.drive),
      'after disposal',
      JSON.stringify(result.after),
    );
    results.push(result);
    assert.equal(result.reset, true);
    assert.equal(result.shadow, false);
    assert.equal(result.after.labels, 0);
    assert.equal(result.after.textures, 0);
    assert.deepEqual(result.garage[0], result.garage[1]);
    if (tier) {
      console.log(
        'Reusing the scenery shadow',
        result.cached.calls,
        'calls',
        result.cached.triangles,
        'triangles',
      );
      assert.ok(result.cached.triangles < result.drive.triangles * 0.9);
      assert.ok(result.relit.triangles > result.cached.triangles);
    }
  }
  assert.deepEqual(
    results.at(-1).after,
    results.at(-2).after,
    'Retained WebGL assets increased on revisit',
  );
  assert.ok(results[0].drive.triangles < results[2].drive.triangles * 0.55);
  assert.ok(results[0].drive.calls <= 65);
  const { samples, phase, memory } = await page.evaluate(() => window.trace());
  const max = (k) => Math.max(...samples.map((s) => s[k]));
  const ms = samples.reduce((n, s) => n + s.cost, 0) / (samples.length * 40);
  console.log(
    'Orchard Run sampled over two laps',
    max('calls'),
    'peak calls',
    max('triangles'),
    'peak triangles',
    ms.toFixed(3),
    'ms per simulation tick',
    memory,
  );
  assert.equal(phase, 'result');
  assert.ok(max('calls') < 100);
  assert.ok(memory.geometries <= results.at(-1).after.geometries);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
