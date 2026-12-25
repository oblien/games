// The contracts between the parts on screen. Types only, no code. Owner: the integrator. Changing a line here needs everybody, so add, never rename.
//
//   main.js       owns the loop: hud.poll -> model.update -> world.frame -> actors.frame -> hud.frame -> sound.frame -> the world draws
//   model.js      Frame, ActorFrame, Cue: all types of the picture live there. Parts read the Frame, never the session or the network
//   director.js   turns cues into full-screen scenes (how you died, exit, win) and tells everybody when one is running
//
// Every part has a stand-in in dev/plain. `node build.mjs --lab world` builds the game with the real world and stand-ins for the rest.

/** @typedef {import('./model.js').Frame} Frame @typedef {import('./model.js').ActorFrame} ActorFrame @typedef {import('./model.js').Dress} Dress */

/**
 * src/world/index.js: createWorldView(root, { game }) -> World. Renderer, both labs, light, camera, effects in the lab.
 * @typedef {object} World
 * @property {any} gfx shared/gfx.js renderer @property {import('three').Scene} scene @property {import('three').PerspectiveCamera} camera @property {any} quality @property {any} particles
 * @property {{patch:(material:any, options?:{mode?:'full'|'body'|'none'}) => any}} light call patch once on EVERY material that stands in the lab, also on actors and hats.
 *   It adds lamp light, caustics and darkness outside the sight polygon. mode body: characters (never darker than the floor under them). none: only fog
 * @property {(fn:(dt:number, clock:number, raw:number) => void) => (() => void)} loop the one loop of the page. The world draws after fn
 * @property {(f:Frame) => void} frame level, light, camera, things, effects from cues
 * @property {(scene:any, camera:any) => void} show draw this scene instead of the lab, both null = back. Post effects stay on
 * @property {(x:number, height:number, y:number, out?:{x:number,y:number,behind:boolean}) => {x:number,y:number,behind:boolean}} project map metres to CSS pixels inside root
 * @property {(px:number, py:number) => {x:number,y:number}} pick CSS pixels to the floor in map metres, for tap to walk
 * @property {(strength:number) => void} shake 0..1 @property {(degrees:number) => void} punch short zoom
 * @property {(view:any) => void} viewport @property {{graphics:Function, graphicsOptions?:any}} handlers returned by mount()
 * @property {(progress:(v:number) => void) => Promise<void>} warm build both labs, compile shaders @property {() => void} dispose
 */
/**
 * src/actors/index.js: createActors(world, { game }) -> Actors. Every axolotl, its body when it is out, crowd reactions, the three close-up scenes, portraits.
 * @typedef {object} Actors
 * @property {(f:Frame) => void} frame
 * @property {(dress:Dress, options?:{size?:number, face?:string, pose?:string, side?:'crew'|'lurker'|'drifter'|null, bust?:boolean}) => HTMLCanvasElement} portrait a picture for the HUD. Drawn at once from a cache, sharp enough for `size` CSS pixels
 * @property {(kind:'kill'|'exit'|'win', data:any) => Promise<void>} play runs in its own scene through world.show, resolves when it is over, always, also after stop()
 *   kill { killer:Dress, victim:Dress, style:number } 1.4 s    exit { out:Dress|null, map:'reef'|'trench', side:string|null } 5 s (2 s without anybody). Times: SCENES in data/looks.js    win { side:'crew'|'lurker', how:string, team:Dress[], others:Dress[], map } 5 s
 * @property {() => void} stop ends a running scene at once @property {boolean} playing
 * @property {(i:number) => {x:number, height:number, y:number}|null} head where the head of actor i is (bubbles, names), null when not visible
 * @property {() => Promise<void>} warm @property {() => void} dispose
 */
/**
 * src/hud/index.js: createHud(root, { game, session, model, world, actors, sound, jobs, progress }) -> Hud. All menus, all controls, all text. Creates stage.js and input.js.
 * @typedef {object} Hud
 * @property {(dt:number) => {x:number, y:number, hold:boolean}} poll read the controls. Also sends one-shot actions with session.act
 * @property {(f:Frame|null) => void} frame null while there is no state yet (title screen without a room, joining, lost connection)
 * @property {(on:boolean) => void} cinema a close-up scene runs: controls and HUD step aside
 * @property {(v:number, label?:string) => void} loading 0..1 @property {(view:any) => void} viewport @property {(active:boolean) => void} focus @property {() => void} dispose
 */
/**
 * src/jobs/index.js: openJob(host, options) -> Panel. Fills `host`, an empty element the HUD has placed (a sheet over the world, at least 280 x 280 CSS pixels, any shape).
 * @typedef {object} JobOptions
 * @property {'solo'|'duo'|'fix'|'watch'} type solo: data/jobs.js. duo: data/jobs.js DUOS. fix: what = codered or static (valves, breakers and the kraken are played in the world with the big button). watch: what = cameras, vitals or log
 * @property {string} what @property {number} seed @property {number} [part] end of a buddy job @property {any} [mate] Dress of the partner
 * @property {(n:number) => void} step progress for the ring over my head @property {(proof:any) => void} done jobs/logic.js check() has to accept the proof
 * @property {(name:string, data?:any) => Promise<any>} act one-shot actions (turn, spoil, fix, board, dash) @property {any} sound @property {boolean} touch @property {boolean} calm less motion, no flashing
 * @typedef {{frame:(f:Frame) => void, close:() => void}} Panel  frame: once per picture. close: also when the HUD takes it away in the middle
 */
/**
 * src/audio/index.js: createSound(game) -> Sound. The HUD and the jobs call play(), everything that happens in the lab is heard through frame(f) and its cues.
 * @typedef {object} Sound
 * @property {(name:string, options?:any) => any} play names of audio/sounds.js and of shared/audio.js @property {(name:string) => void} ui for stage.js @property {(f:Frame|null) => void} frame listener, loops, music, cues
 * @property {(on?:boolean) => any} enabled ONVO's sound switch @property {(v:{sfx?:number, music?:number}) => void} volumes @property {(scene:'kill'|'exit'|'win', data:any) => void} scene music and sound of a close-up @property {() => void} dispose
 */
export {};
