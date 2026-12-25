// Types only, for editors and for people. Nothing here runs.
// Axes everywhere: x east, y up, z south, metres. Times: seconds, except names with Ms and everything called at, t, from, until, ends (ms of simulation time).

/**
 * What a player's hands do in one frame. ui/input.js makes it, net/client.js reads it.
 * @typedef {object} Controls
 * @property {number} mx right +            @property {number} my down +, as in the DOM (W gives -1)
 * @property {number} lookX radians, right +  @property {number} lookY radians, down +
 * @property {boolean} draw held: draw the bow. Letting go shoots
 * @property {boolean} [tap] pressed and released within one frame   @property {boolean} [cancel] lower the bow without shooting
 * @property {boolean} roll  @property {boolean} special  @property {boolean} ult  @property {boolean} tip  edges, true for one frame
 * @property {'keyboard'|'touch'|'gamepad'} [device]
 */

/**
 * What an archer wants in one step, in world axes. Bots return it, the client makes it from Controls.
 * @typedef {object} Intent
 * @property {number} mx @property {number} mz ground direction, length up to 1
 * @property {number} yaw @property {number} pitch where the bow points
 * @property {boolean} [draw] @property {boolean} [tap] @property {boolean} [cancel] @property {boolean} [roll] @property {boolean} [special] @property {boolean} [ult] @property {boolean} [tip]
 */

/**
 * A moving body (sim/move.js).
 * @typedef {{x:number,y:number,z:number,vx:number,vy:number,vz:number,kx:number,kz:number,yaw:number,pitch:number,act:number,t:number,
 *   sx:number,sy:number,sz:number,ex:number,ey:number,ez:number,len:number,rollAt:number,teeter:boolean,step:number,peel:number}} Body
 *   y: height of the feet. kx kz: push velocity. act: ACT, t: seconds in it
 * @typedef {{map:import('./data/maps.js').GameMap,cut:number,mods:any,now:number,status:number,zones:Zone[],slot:number,team:number|null,walk:number,peels?:{id:number,x:number,y:number,z:number}[]}} MoveEnv
 *   peels: banana peels of rivals
 * @typedef {{drawAt:number,drawing:boolean,shotAt:number,armed:''|'special'|'ult',nonce:number,tipAt:number,holdTo:number}} Pilot holdTo: ms, hands busy after an ultimate
 * @typedef {MoveEnv & {view?:number,special:boolean,ult:boolean,hold?:number}} PilotEnv view: time of the picture the shooter sees. special, ult: ready. hold: ms the hands are busy after an ultimate
 */

/** @typedef {{id:number,k:number,o:number}} HatOnHead k: index in HATS, o: slot of the archer it belongs to (15: nobody) */

/**
 * A patch on the ground or in the air. Public in shared.zones. k: 'ice' 'bramble' 'flare' 'hedge' 'cloud' 'rift' 'dragon' 'beam' ...
 * @typedef {{id:number,k:string,x:number,y:number,z:number,r:number,from:number,until:number,by:number,team:number|null,[k:string]:any}} Zone
 */

/**
 * An archer on the host (sim/world.js addArcher).
 * @typedef {object} Archer
 * @property {number} slot place in w.archers and `i` on the wire. Stable for a whole match, also when a bot or another person takes over
 * @property {string|null} seat ONVO seat that plays him, null: nobody left, the bot code plays
 * @property {string} name @property {0|1|null} team @property {string} hero @property {string} hat @property {number} look
 * @property {boolean} person a person plays him  @property {boolean} trusted bot or the host's own player: no waiting for his input  @property {boolean} away the bot plays for a silent person
 * @property {number} x @property {number} y @property {number} z @property {number} yaw @property {number} pitch @property {number} act @property {number} actTime @property {number} ep
 * @property {number} hp @property {boolean} alive @property {boolean} out heckler, not in this round  @property {number} respawnAt @property {number} safeUntil
 * @property {number} ball id of the snowball he is rolled up in, 0: free
 * @property {number} drawing 0..1 @property {string} armed @property {number} coolAt special ready again  @property {string|null} lent special from a crate @property {number} ult 0..100
 * @property {Record<string,number>} st status name to end time  @property {HatOnHead[]} hats bottom to top
 * @property {Counters} c
 * @typedef {{shots:number,hits:number,heads:number,longHead:number,defeats:number,downs:number,airDefeats:number,falls:number,banked:number,robbed:number,saved:number,popped:number,
 *   lost:number,lostNearHome:number,rolledOff:number,taken:number,damage:number,tallest:number,baldTime:number,tomatoes:number,streak:number}} Counters
 */

/**
 * @typedef {object} World the match on the host. Only data and w.mode, w.rng, w.map
 * @property {number} time ms, the clock of everything  @property {number} cut fallen Aqueduct pairs
 * @property {{teams:boolean,save:boolean,damage:number,hp:number,respawn:number|null,maxHats:number,ownHat:boolean,plain:boolean,sameBow:boolean}} rules
 *   set by the mode. save: hats of the own colour are saved. respawn null: out until the round ends. plain: no specials and ultimates
 * @property {{gravity:number,grip:number,roll:number,pad:number,head:number,boom:number,boomBlast:any,oneHit:boolean}} mods set by decrees and twists. Clients get what differs from the default
 * @property {Archer[]} archers @property {any[]} arrows @property {any[]} pending @property {any[]} loose @property {Zone[]} zones @property {Mover[]} movers
 * @property {{team:number,x:number,z:number,open:boolean,hats:HatOnHead[]}[]} stands  @property {{id:number,k:'pie'|'crate',x:number,z:number,on:boolean,back:number}[]} pickups
 * @property {[string,any][]} events since the last step  @property {any} mode @property {any} m state of the mode  @property {any} result set by the mode when it is over
 * @property {[number,number]} cheer ultimate speed per team  @property {number} made @property {number} lost hats created and removed
 * @typedef {{id:number,k:string,by:number,x:number,y:number,z:number,yaw?:number,hp?:number,hpMax?:number,n?:number,hats?:HatOnHead[],[k:string]:any}} Mover
 */

/**
 * One archer as everybody draws him. For the local player the body is the present, for others the recent past.
 * @typedef {object} ArcherView
 * @property {number} i slot @property {string|null} seat @property {string} name @property {0|1|null} team @property {string} hero @property {number} look @property {number} hat own hat
 * @property {{hat?:string,look?:number,trail?:string,tip?:string,level?:number}} wear @property {boolean} bot @property {boolean} me @property {boolean} alive @property {boolean} out
 * @property {number} x @property {number} y @property {number} z @property {number} yaw @property {number} pitch @property {number} hp @property {number} draw 0..1
 * @property {number} act ACT @property {number} actTime seconds in it @property {number} flags FLAG bits @property {number} ult 0..100 @property {number} cool seconds until the special is ready
 * @property {{k:number,o:number}[]} hats bottom to top @property {number} vx @property {number} vz ground speed as drawn, m/s @property {string|null} lent id of the special from a crate, instead of the hero's own
 */

/**
 * Everything visuals, HUD and sound need for one frame. Do not keep references, do not change it.
 * @typedef {object} ViewState
 * @property {number} dt @property {number} time ms, moment at which others are drawn @property {number} host ms, best guess of the host's present: use it for clocks
 * @property {boolean} ready positions of the current world have arrived @property {number} n world number, changes with every match, round or event
 * @property {'solo'|'joining'|'live'|'reconnecting'|'host-away'} phase @property {any} lobby lobby.view() @property {string} mode 'warmup' or the mode id @property {any} status public state of the mode
 * @property {import('./data/maps.js').GameMap} map @property {number} cut @property {any} mods @property {any} rules
 * @property {ArcherView|null} me @property {Body} body own body @property {{yaw:number,pitch:number}} look camera direction @property {number} holding ms drawn @property {string} armed
 * @property {ArcherView[]} archers
 * @property {{id:number,n:number,i:number,k:string,golden:boolean,mine:boolean,age:number,x:number,y:number,z:number,vx:number,vy:number,vz:number,landed:boolean}[]} arrows in flight
 * @property {{id:number,k:number,o:number,x:number,y:number,z:number,f:number,s:number}[]} loose s 0: still flying from the head of archer f, 1: lies, 2: blinks
 * @property {Mover[]} movers @property {Zone[]} zones @property {{team:number,x:number,z:number,open:boolean,hats:[number,number][]}[]} stands
 * @property {{id:number,k:string,x:number,z:number,on:0|1,back:number}[]} pickups @property {(number[]|null)[]} board per slot: defeats, downs, banked, robbed, saved, heads
 * @property {GameEvent[]} events due in this frame. protocol.js EVENTS plus LOCAL ones: my:shot my:spark my:roll my:pad my:vault my:land my:air my:fall
 * @typedef {{name:string,time:number,i?:number,by?:number,[k:string]:any}} GameEvent
 */

/**
 * @typedef {object} ViewContext shared by scenery, actors, camera and effects
 * @property {typeof import('three')} THREE @property {import('three').WebGLRenderer} renderer @property {import('three').Scene} scene @property {import('three').PerspectiveCamera} camera
 * @property {any} assets shared/assets.js, paths relative to ./assets/
 * @property {{phone:boolean,tier:0|1|2,reducedMotion:boolean}} settings tier 0 low phone, 1 phone, 2 desktop
 * @property {(slot:number,out:import('three').Vector3)=>boolean} head point above a head  @property {(slot:number,out:import('three').Vector3)=>boolean} bow point where the arrow leaves the bow
 * @property {(kind:string,x:number,y:number,z:number,o?:{color?:string,n?:number,size?:number})=>void} burst one-off effect, see view/fx/index.js
 * @property {(k:number)=>void} shake 0..1  @property {(degrees:number)=>void} punch zoom kick
 *
 * @typedef {object} View
 * @property {HTMLCanvasElement} canvas @property {{x:number,y:number,z:number,dx:number,dy:number,dz:number}} eye @property {Promise<void>} ready
 * @property {(view:ViewState,dt:number)=>void} render @property {(x:number,y:number,z:number)=>{x:number,y:number,behind:boolean}} project CSS pixels
 * @property {(slot:number,out:any)=>boolean} head @property {()=>void} resize @property {(map:any)=>Promise<void>|undefined} prepare @property {object} handlers @property {()=>any} stats @property {()=>void} dispose
 *
 * @typedef {object} UI
 * @property {()=>void} refresh menus follow net.shared.lobby and net.phase @property {(dt:number)=>Controls} controls @property {(view:ViewState,dt:number)=>void} update
 * @property {(v:any)=>void} viewport @property {(active:boolean)=>void} focus @property {(x:number,y:number)=>void} look @property {(on:boolean)=>any} sound @property {string} screen
 * @property {(part:number|null,label?:string)=>void} loading @property {()=>void} dispose
 */
export {};
