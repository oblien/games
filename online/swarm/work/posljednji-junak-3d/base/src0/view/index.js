// The picture: the original 3D renderer driven by the ViewState of src/protocol.js.
// SKELETON: works, but builds a map in one block (3 to 6 s), shows Grahovo as camp and as Megdan floor, and has one quality.
// Package "world" owns this file. Package "actors" owns src/view/actors/index.js and everything it draws.
import { theStage } from './engine/stage.js';
import { Overlay } from './fx/overlay.js';
import { buildMap, heightOf, lightOf, rivers } from './world/map.js';
import { createActors } from './actors/index.js';
import { MAPS } from '../data/maps.js';
import { openPlace } from '../protocol.js';

/**
 * @typedef {Object} View
 * @property {(width:number, height:number, insets:{top:number,right:number,bottom:number,left:number})=>void} resize   CSS px
 * @property {(place:string, options?:{seed?:number})=>void} enter   start building 'map:3', 'camp', 'ring:guvno' in slices. Same place again = nothing happens
 * @property {(place:string, options?:{seed?:number})=>void} [prepare]   build this place ahead, a few ms per frame, while another one is on screen. enter() of it is then instant
 * @property {number} ready                      0 to 1. draw() always works: what is not built yet is simply missing. Ground and road come first
 * @property {(state:import('../protocol.js').ViewState, dt:number)=>void} draw
 * @property {(sx:number, sy:number)=>{x:number,y:number}} pick              world point under a CSS pixel
 * @property {(x:number, y:number, z?:number)=>{x:number,y:number,on:boolean}} project   CSS pixel of a world point
 * @property {(tier:number)=>void} quality       0 phone low, 1 phone, 2 desktop, 3 desktop high
 * @property {()=>{calls:number, triangles:number, scale:number}} stats
 * @property {(name:string, data:object, state:object)=>void} [event]         reliable events: ring-out camera, sabre arc, sunrise ...
 * @property {object} [handlers]                 extra ONVO handlers, for example graphics
 * @property {()=>void} dispose
 */
/** @returns {View} */
export function createView({ root, canvas, overlay }) {
  const stage = theStage();
  stage.gl.info.autoReset = false;
  canvas.replaceWith(stage.canvas); // the stage brings its own canvas
  stage.canvas.style.cssText = canvas.style.cssText;
  const ink = new Overlay(overlay, stage), actors = createActors(stage, ink);
  let w = 1, h = 1, place = '', scene = null, fires = null, x = 0, y = 0, scale = 0, ground = 0, stats = { calls: 0, triangles: 0, scale: 1 };
  return {
    ready: 1,
    resize(width, height) { w = width; h = height; stage.resize(w, h); ink.resize(); },
    enter(next) {
      if (next === place) return;
      place = next;
      const p = openPlace(place), map = MAPS[p.kind === 'map' ? p.id : 0];
      // The map functions still take the original description of a mission.
      scene = { quest: { id: map.id }, climate: map.weather, zones: map.zones.map((z) => ({ ...z, kind: z.kind === 'embers' ? 'coal' : z.kind, cool: 0 })) };
      stage.mount(root, w, h, place, lightOf(scene), heightOf(scene), (s) => { fires = buildMap(s, scene); });
      scale = 0;
      actors.reset();
    },
    draw(state, dt) {
      if (!scene) return;
      const me = state.heroes[state.watch] ?? state.heroes[0], snap = scale === 0 || dt <= 0, k = snap ? 1 : 1 - Math.exp(-dt * 9.1);
      const want = w < h ? Math.max(Math.min(w / 438, h / 631), h / 1180) : Math.min(w / 740, h / 449);
      scale += (want - scale) * k; x += (me.x - x) * k; y += (me.y - y) * k; ground += (stage.groundY(x, y) + 30 - ground) * k;
      stage.gl.info.reset();
      stage.start(state.now / 1000, x + actors.shake.x, ground, y + actors.shake.y, scale, 0.616);
      ink.reset();
      fires?.light(stage);
      rivers.get(scene)?.animate(stage);
      actors.draw(state, dt);
      ink.weather(scene.climate, state.now / 1000);
      stage.end(dt);
      stats = { calls: stage.gl.info.render.calls, triangles: stage.gl.info.render.triangles, scale: stage.image.width / w };
    },
    pick: (sx, sy) => stage.pick(sx, sy),
    project(px, py, z = 0) { const p = stage.xy(px, stage.groundY(px, py) + z, py); return { ...p, on: p.x > 0 && p.y > 0 && p.x < w && p.y < h }; },
    quality(tier) { actors.quality(tier); },
    stats: () => stats,
    dispose() { stage.clear(); stage.canvas.remove(); },
  };
}
