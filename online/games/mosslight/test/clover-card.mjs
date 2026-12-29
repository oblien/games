// Render the journal illustration straight from the game's 3D models.
// Run from this package using node test/clover-card.mjs <target.webp>.
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';

const { outputFiles } = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
import * as T from 'three';
import {landscape} from './mosslight/clover/render.js';
import {Tour} from './mosslight/clover/tour.js';
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
const sim=new Tour();
const bay=landscape(renderer,sim,document.createElement('div'),0,2,true);
const original = renderer.render.bind(renderer);
const p=sim.p;
renderer.render=(scene,cam)=>{
 if(cam.isPerspectiveCamera){
   cam.setViewOffset(innerWidth,innerHeight,-innerWidth*.22,0,innerWidth,innerHeight);
   cam.lookAt(p.x,p.y+1.1,p.z);
   cam.updateMatrixWorld();
 }
 return original(scene,cam);
};
window.take=([yaw,tilt,zoom,x,z,day])=>{
 sim.snap({x,z,yaw:0});
 sim.drivers=[];
 bay.light(!day);
 Object.assign(bay.view,{yaw,tilt,zoom,snap:true});
 bay.draw(0,new Map());
 return renderer.domElement.toDataURL('image/webp',.81).split(',')[1];
};
`,
  },
  write: false,
  bundle: true,
  format: 'iife',
});
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 512, height: 160 } });
  await page.addScriptTag({ content: outputFiles[0].text });
  const view = [2.43, -0.23, 0.56, 0, 60, false];
  const data = await page.evaluate((opts) => window.take(opts), view);
  await writeFile(process.argv[2] ?? 'mosslight/clover/cover.webp', Buffer.from(data, 'base64'));
} finally {
  await browser.close();
}
