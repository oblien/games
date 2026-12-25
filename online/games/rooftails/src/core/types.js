// Shapes shared by all packages. Documentation only, no code. Lengths in metres, angles in radians (layout files: degrees where noted),
// times in host milliseconds unless a name says seconds. Direction convention: core/math.js.

/**
 * ------------------------------------------------------------------ WORLD
 * @typedef {object} World  worlds/<id>/index.js
 * @property {string} id
 * @property {string} title
 * @property {Layout} layout  plain data, loads in Node
 * @property {Kit} kit        plain geometry, loads in Node
 * @property {Look} look      light, weather, colours. May import three
 * @property {Theme} theme    words, UI variables, sound
 *
 * @typedef {object} Layout  what exists and where. No colours, no meshes, no rules
 * @property {string} id
 * @property {[number,number,number,number]} bounds  x0 z0 x1 z1, inside -24..24
 * @property {number} killY  below this a cat is put back on its last safe spot
 * @property {Zone[]} zones  exactly six. Rounds open some of them
 * @property {Floor[]} floors
 * @property {Room[]} rooms  interiors. Walls, doorways and ceilings become solid by themselves (space.js roomPieces)
 * @property {Solid[]} solids  fixed scenery that stops cats and water
 * @property {Place[]} places  furniture scenes (vignettes.js)
 * @property {Object<string, {wall?:boolean, fixtures?:object[], pieces:any[]}>} [scenes]  scenes only this world has, format of vignettes.js
 * @property {Single[]} singles  extra props
 * @property {[number,number][][]} lanes  polylines people walk along. The fit rating and bot patrols use them
 * @property {Shutter[]} shutters  solid only while one of its zones is closed
 * @property {{x:number,y:number,z:number,zone:number}[]} warm  one warm spot per zone (heater, oven, hearth). Hiders dry faster here
 * @property {{x:number,y:number,z:number,yaw:number,zone:number}[]} bells  three escape bells, in different zones. y = floor
 * @property {{patrol:Spot[], hiders:Spot[]}} gates  at least 4 and 11 spawn spots
 * @property {{x:number,y:number,z:number,r:number}} yard  lobby warm-up area
 * @property {[number,number][][]} paths  closed loops for wanderers, walkable, at least 6
 * @property {Lamp[]} lamps  every light source that should brighten the baked light field
 * @property {Object<string, any>} [extra]  whatever only this world's kit needs
 *
 * @typedef {{x:number,y:number,z:number,yaw:number}} Spot  yaw in degrees in layout files
 * @typedef {{id:string,name:string,rect:[number,number,number,number],y:number}} Zone  rect x0 z0 x1 z1
 * @typedef {{rect:[number,number,number,number], y:number, y1?:number, axis?:'x'|'z', surface:string}} Floor
 *   walkable. With y1 it is a ramp: height goes from y at the small end of `axis` to y1 at the large end. Steps are drawn, ramps are walked
 * @typedef {{id:string,name:string,zone:number,x:number,z:number,y:number,w:number,d:number,h?:number,t?:number,openings:Opening[],style?:string}} Room
 *   x z = middle, w d = inside size, h = ceiling (2.9), t = wall thickness (0.16)
 * @typedef {{side:'n'|'s'|'e'|'w', at:number, w:number, kind:'door'|'window'|'arch', y?:number, h?:number}} Opening
 *   n = -z wall, s = +z, e = +x, w = -x. at = offset from the wall's middle along +x or +z. Doors are 1.9 high.
 *   Windows: y = sill (0.85), h = height (0.8). Cats and water pass through every opening
 * @typedef {{x:number,y:number,z:number,w:number,h:number,d:number,yaw?:number,tag:string}} Solid
 *   x z = middle, y = bottom, yaw in degrees. tag 'roof' sheds cats, 'rail' stops cats but not water, anything else is standable
 * @typedef {{v:string,x:number,z:number,yaw:number,y?:number}} Place  v = vignette. y only when the floor is not unique there
 * @typedef {{kind:string,x:number,z:number,yaw:number,y?:number,hook?:boolean}} Single
 * @typedef {Solid & {zones:number[]}} Shutter
 * @typedef {{x:number,y:number,z:number,color:string,power:number,range:number,flicker?:number}} Lamp
 *
 * @typedef {object} Kit
 * @property {(kind:string, color:number, detail:0|1) => Mesh} prop  origin = middle of the base, front = -z, size = tables KINDS within 4 cm.
 *   detail 1 = far version, at most 35% of the triangles, same silhouette
 * @property {(skin:string, w:number, h:number, d:number) => Mesh} fixture  counter, ledge. Origin = middle of the base
 * @property {(layout:Layout) => Chunk[]} scene  all architecture and nature, split by zone (zone -1 = everywhere / background)
 * @property {(layout:Layout, shutter:Shutter) => Mesh} shutter  origin = middle of the base
 * @property {(layout:Layout) => Moving[]} moving  bells, mill wheel, signs: drawn alone because they move
 * @typedef {{name:string, zone:number, mesh:Mesh, cast?:boolean, far?:boolean}} Chunk  cast = throws shadow (true). far = backdrop
 * @typedef {{id:string, mesh:Mesh, x:number, y:number, z:number, yaw:number, spin?:[number,number,number], swing?:[number,number,number]}} Moving
 *   spin = rad/s around x y z, swing = largest angle around x y z. ids 'bell0' 'bell1' 'bell2' ring on the bell events
 *
 * @typedef {object} Mesh  result of kit/mesh.js build()
 * @property {Float32Array} pos  @property {Float32Array} normal  @property {Uint8Array} color sRGB bytes
 * @property {Uint8Array} finish FINISH id per vertex  @property {Uint32Array} index  @property {number} triangles
 * @property {[number,number,number]} min  @property {[number,number,number]} max
 *
 * ------------------------------------------------------------------ ROUND
 * @typedef {{id:number, kind:number, color:number, x:number, y:number, z:number, yaw:number, zone:number, on:number, hook:boolean}} Prop
 *   one innocent. id = index in the dressing (9 bits). kind = index in KINDS. on = id of the prop it stands on or -1
 * @typedef {{key:string, world:World, open:boolean[], seed:number, props:Prop[], space:import('./space.js').Space}} Round
 *   everything that follows from world + seed + open zones. Every device builds the same
 *
 * ------------------------------------------------------------------ FRAME: the only thing view, HUD and sound ever read
 * @typedef {object} Frame
 * @property {number} dt  real seconds since the last frame
 * @property {number} clock  seconds since mount, for idle motion
 * @property {number} time  host ms at which everybody else is shown
 * @property {Round|null} round
 * @property {Match} match
 * @property {Me} me
 * @property {Actor[]} actors  every cat that may be drawn, own cat included. During 'hide' the Patrol gets no hiders at all
 * @property {Mover[]} movers  every disguised hider and every decoy. NOTHING here says which is which
 * @property {Map<number,PropPose>} moved  innocents that are not where they were dressed. gone:true = broken, do not draw
 * @property {Map<number,number>} drips  who drips: innocent id, or MOVER + mover id -> host ms until it is dry
 * @property {Map<number,number>} crew  mover id -> seat index. Filled for hiders and ghosts, EMPTY for the Patrol
 * @property {SeatView[]} seats  by score, best first
 * @property {Item[]} items  gadgets lying around
 * @property {GameEvent[]} events  what became visible since the last frame, in order
 * @property {Camera} camera  final aim camera. The view may add shake and roll, never change the direction
 *
 * @typedef {object} Match
 * @property {'lobby'|'role'|'hide'|'hunt'|'tail'|'reveal'|'score'|'podium'} phase
 * @property {string} world  @property {string} mode
 * @property {number} round 1-based  @property {number} rounds
 * @property {number} left  seconds until the phase ends  @property {number} total  its full length in seconds
 * @property {boolean[]} open  zones
 * @property {number} hiders dry hiders left  @property {number} hidersMax
 * @property {{seat:number, bell:number, ring:number}|null} tail  last hider, lit bell, ring progress 0..1
 * @property {{id:string, until:number}|null} event  running world event
 * @property {RevealStop[]|null} reveal
 * @property {any} result  round score table or podium, see RESULT in wire.js
 * @property {boolean} golden
 * @property {string} net  'solo'|'joining'|'live'|'reconnecting'|'host-away'
 * @property {any} lobby  lobby.view() of shared/lobby.js
 * @typedef {{seat:number, kind:number, color:number, x:number, y:number, z:number, yaw:number, walked:number, looked:number, by:number}} RevealStop
 *   walked = times a hunter passed within 3 m, looked = seconds aimed at, by = seat that did it most
 *
 * @typedef {object} Me
 * @property {number} seat index  @property {string} id
 * @property {'yard'|'hider'|'patrol'|'ghost'|'watch'} role
 * @property {number} x @property {number} y @property {number} z  feet
 * @property {number} yaw body  @property {number} lookYaw  @property {number} lookPitch
 * @property {number} mover  own mover id or -1  @property {number} kind own disguise or -1  @property {number} color
 * @property {boolean} locked  @property {number} dry 0..1  @property {number} nerve 0..1 towards the next refill
 * @property {number} soaked seconds left  @property {boolean} gliding
 * @property {{kind:number, name:string, id:number, mover:boolean, x:number, y:number, z:number, ok:boolean, why:string}|null} target
 *   what the main button would do now: prop to become, prop to haunt
 * @property {{paws:0|1|2|3, tip:string}|null} fit  only for hiders, only while not locked
 * @property {number} watched 0..1  a hunter looks at you  @property {number} danger 0..1  a hunter is near
 * @property {Object<string, Tool>} tools  by action name: become bolt burst decoy hairball taunt fire stomp gadget swat twitch hop whistle
 * @property {{blaster:number, gadget:number, perk:number}} gear
 * @property {number} tank @property {number} tankMax @property {number} reload 0..1 progress, 1 = ready  @property {number} charge 0..1
 * @property {number} energy ghost pips  @property {{at:number, seconds:number}|null} hopCue  closing circle: seconds until the perfect hop
 * @property {number} taunt chosen taunt  @property {string|null} say
 * @typedef {{ready:boolean, wait:number, of:number, left:number, max:number, show:boolean}} Tool
 *   wait = seconds until ready, of = full cooldown, left/max = charges (max 0 = no charges), show = belongs on the HUD now
 *
 * @typedef {{seat:number, me:boolean, form:'patrol'|'cat'|'ghost', x:number, y:number, z:number, yaw:number, pitch:number, speed:number,
 *   pose:string, wet:boolean, tank:number, blaster:number, looks:number[], name:string|null, alpha:number}} Actor
 *   pose = one of POSES in wire.js. name is null when this player may not know it
 * @typedef {{id:number, kind:number, color:number, x:number, y:number, z:number, yaw:number, act:string, speed:number, me:boolean}} Mover
 *   act = one of ACTS in wire.js. Paws and tail are drawn while act is walk, run, air, or up to 0.5 s after
 * @typedef {{x:number, y:number, z:number, yaw:number, gone?:boolean}} PropPose
 * @typedef {{seat:number, id:string, name:string, color:string, score:number, gain:number, role:string, alive:boolean, connected:boolean, isBot:boolean, isHost:boolean, me:boolean, looks:number[], title:string}} SeatView
 * @typedef {{id:number, type:string, x:number, y:number, z:number, until:number, seat:number}} Item
 * @typedef {{x:number, y:number, z:number, yaw:number, pitch:number, fov:number, zoom:number, boom:number}} Camera  fov vertical degrees
 * @typedef {{type:string, time:number, [key:string]:any}} GameEvent  types and fields: EVENTS in wire.js
 *
 * ------------------------------------------------------------------ CONTROLS: what ui.controls(dt) returns every frame
 * @typedef {object} Controls
 * @property {{x:number,y:number,mag:number}} move  +y is down, as shared/input.js
 * @property {{dx:number,dy:number}} look  radians, yaw -= dx, pitch -= dy
 * @property {boolean} run  @property {boolean} jump pressed  @property {boolean} jumpHeld
 * @property {boolean} main pressed  @property {boolean} mainHeld  @property {boolean} mainUp released  (become / fire / twitch)
 * @property {boolean} lock pressed  @property {number} turn radians to turn the disguise
 * @property {boolean} zoom held  @property {boolean} decoy  @property {boolean} hairball  @property {boolean} stomp  @property {boolean} swat
 * @property {boolean} gadget  @property {boolean} reload  @property {boolean} hop  @property {boolean} whistle  @property {boolean} follow next cat
 * @property {number} taunt -1 or taunt index  @property {number} say -1 or line index  @property {boolean} touch
 */
export {};
