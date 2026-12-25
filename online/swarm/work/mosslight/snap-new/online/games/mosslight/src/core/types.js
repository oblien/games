// Shapes shared by all packages. No code, only JSDoc.
//
// SLOTS. Everywhere outside SimState.seats a traveller is a slot 0..7, never an ONVO seat id. The sim gives out the slots and
// publishes them in `people[slot].id`. When a person takes over a Local, or a Local takes over for a person who left, the slot
// stays: same place, side, score, colour. Do not use net.me.index or seat.index of net.js.

/**
 * Shared key `fest`: the day. Written by sim/director.js, read by everybody.
 * @typedef {object} FestDoc
 * @property {'island'|'festival'|'rivals'} mode
 * @property {import('./tempo.js').PHASES[number]} phase
 * @property {number} t0 start of the phase, sim ms
 * @property {number} t1 end of the phase, 0 = open
 * @property {number} no events finished today
 * @property {number} of events of the day without the finale
 * @property {string[]} plan events of today so far, the running one last
 * @property {string|null} next event id while it is announced (phase pick, call)
 * @property {{by:number, cards:string[], until:number}|null} pick somebody chooses the next event right now. Runs during `inter` (everybody keeps playing), in Rivals as its own phase `pick`
 * @property {string|null} twist key of TWISTS
 * @property {string} hour key of HOURS: the sky the day wants now, on the Open Island from the host's night switch. Views read only this
 * @property {Record<string, any>} opts values of OPTIONS
 * @property {number} crown slot that wears the day's crown, -1
 * @property {{name:string, color:string, wins:number}|null} champ whose light burns in the lighthouse
 * @property {{event:string, rows:{i:number, place:number, gain:number, points:number}[], note?:string}|null} last result of the last event
 * @property {{award:string, i:number, n:number}[]} medals shown one by one during the ceremony
 * @property {{award:string, i:number, n:number}[]} titles a joke for everybody
 * @property {{event:string, at:number, until:number, who:number[]}|null} call an open island call
 * @property {{t0:number, ms:number, rows:number[][]}|null} fly cannon flight, see core/arc.js
 * @property {number[]} votes slots that want another day
 * @property {number[]} rivals wins per side in Rivals
 * @property {number} speed tempo scale of the host, 1 in real life
 */

/**
 * Shared key `people`: { [slot]: PersonRow }. Compact, changes rarely.
 * @typedef {{id:string, name:string, look:string, glow:number, team:number, local:number, ready:boolean, level:number, wins:number, away?:boolean, auto?:number}} PersonRow
 * local: index of LOCALS or -1. away: connection lost.
 * auto: index of the Local who plays for this person right now (idle 25 s in an event, or 4 s without connection). The person keeps id, name, slot and score.
 *   Their own client then shows the host's copy of the body and sends motion with busy: true. The first real input sends busy: false:
 *   the host warps them to where the body is and gives it back.
 */

/**
 * Shared key `event`: everything a client needs to draw and play the running event. Written by the event in setup() and rarely later.
 * @typedef {object} EventDoc
 * @property {string} id
 * @property {number} seed
 * @property {number} t0 GO, sim ms
 * @property {number} t1 end
 * @property {number} golden start of the Golden Rush, 0 = none
 * @property {number[]} who slots that take part. Others are free on the island
 * @property {Record<number, number>} [teams] slot -> team 1..4
 * @property {'car'|'dragon'|'wings'|'foot'} [ride] what bodies sit on after a warp
 * @property {Record<number, number>} [mounts] slot -> car id or dragon id
 * @property {[number, number, number][]} [clear] [x, z, r] without player-built blocks
 * @property {{gravity?:number, jump?:number}} [rules]
 * @property {{x:number, z:number, yaw?:number, y?:number}[]} [starts] landing place per position in `who`. y only for decks and sky islands. Without it people land in a circle around the site
 */

/**
 * One thing in the world, see KINDS. On the host `kind` is the number, in Frame.ents and HudView.ents it is the NAME ('crate').
 * @typedef {{id:number, kind:number|string, x:number, y:number, z:number, yaw:number, state:number, value:number, owner:number}} Entity
 */

/**
 * Host-side state of one seat. Created by sim/master.js.
 * @typedef {object} SeatState
 * @property {number} i slot 0..7
 * @property {string} id seat id, 'bot-3' for a Local
 * @property {number} local index of LOCALS, -1 for a person
 * @property {string} name
 * @property {any} body core/body.js. People: newest accepted frame. Locals: simulated
 * @property {any} st Status, see protocol.js
 * @property {any} m newest accepted Motion
 * @property {{cool:number, idle:number, wet:number, duck:number, fluff:number, hold:number, dry:number, regrow:number}} clock seconds left
 * @property {Record<string, number>} stats see STATS
 * @property {string} look
 * @property {number} glow
 * @property {number} team
 * @property {boolean} [dry] an event sets it: the tank does not refill (six shots of a shepherd). Cleared after the event
 * @property {boolean} here in the room and awake
 */

/**
 * What an event gets in every call. Implemented by sim/master.js, the same object for the whole event.
 * All positions in metres, times in seconds unless the name says ms.
 * @typedef {object} G
 * @property {EventDoc} doc shared with all clients. Change it seldom and call g.touch() afterwards
 * @property {any} e private to the host. Plain JSON with slots and entity ids, never objects of seats or entities: it is saved as it is (see keep)
 * @property {number} now sim ms
 * @property {number} time seconds since GO, negative before
 * @property {number} left seconds until the end
 * @property {boolean} golden Golden Rush: points count double (g.score does it)
 * @property {'sleepy'|'cheerful'|'feisty'} mood key of MOODS: how good the Locals are, already resolved when the host chose "auto"
 * @property {'island'|'festival'|'rivals'} mode Rivals has its own numbers in some events
 * @property {number} humans people among `all`, without Locals
 * @property {(i:number, ms:number) => {x:number,y:number,z:number,vy:number,grounded:boolean}} past where a body was at a sim time by its owner's own clock.
 *   Fair for "did you jump the wave" and "did you hop in time": ask 250 ms after the moment, then the frame has arrived
 * @property {any} rnd seeded random: rnd(), rnd.int, rnd.range, rnd.pick, rnd.shuffle, rnd.chance
 * @property {number[]} nums counters in every snapshot, read by hud(). At most 16
 * @property {SeatState[]} people seats that take part and are not `out`
 * @property {SeatState[]} all seats that take part, also the ones that are out
 * @property {(i:number) => SeatState} seat
 * @property {(x:number, z:number, y?:number) => number} ground footing at a place, y: look from this height (default 60)
 * @property {(x:number, z:number, r:number, list?:SeatState[]) => SeatState[]} near nearest first
 * @property {(i:number, x:number, z:number, yaw?:number, y?:number) => void} place warp a body and seat it on doc.ride
 * @property {(i:number, x:number, y:number, z:number, by?:number) => void} push shove in m/s, y up
 * @property {(i:number, by:number, drops?:number) => boolean} splash one hit by the rulebook. true when it made a duck
 * @property {(i:number, by:number, seconds?:number) => void} duck
 * @property {(i:number, form:string, patch?:object) => void} form change what a body is
 * @property {(i:number, factor?:number, why?:string) => void} pace named speed factor of a body, 1 removes it. Factors multiply
 * @property {(i:number, bits?:number, why?:string) => void} lock named LOCK bits, 0 removes them
 * @property {(i:number, quiet?:boolean) => void} fluff duck back to traveller
 * @property {(i:number) => void} toss throw the carried duck now
 * @property {(i:number) => void} drop lose what is in the hands
 * @property {(x:number,y:number,z:number,dx:number,dy:number,dz:number,far:number) => number} clear free distance along a ray, stops at ground, trees and blocks
 * @property {any} field the world as the movement rules see it now
 * @property {string|null} twist
 * @property {(i:number, points:number, why?:string) => void} score event points, doubled in the Golden Rush. Shows a number
 * @property {(i:number) => void} out no longer scores
 * @property {(kind:string, row?:Partial<Entity>) => Entity} spawn
 * @property {(ent:Entity, pop?:boolean) => void} remove
 * @property {(kind:string) => Entity[]} ents
 * @property {(id:number) => Entity|undefined} ent
 * @property {(spots:[number, number][] | [number, number, number][]) => void} pods prank pods at these places
 * @property {(i:number, what:string) => boolean} carry put something into both hands ('' drops it silently)
 * @property {(name:string, ...args:any[]) => void} fx see FX
 * @property {(line:number, who?:number) => void} mayor
 * @property {(ms:number) => void} endIn finish the event this many ms from now, or earlier if it already ends
 * @property {() => void} touch doc changed, send it
 * @property {(i:number) => import('../sim/mind.js').Mind} mind helpers for Locals
 */

/**
 * An event is one object in src/events/<id>.js. Only setup, step, hud and result are required.
 * setup() runs when the event is called (people still fly), start() at GO.
 * @typedef {object} EventDef
 * @property {string} id
 * @property {(g:G) => void} setup fill g.doc (starts, teams, clear, ride, seed data) and g.e, spawn entities
 * @property {(g:G) => void} [start]
 * @property {(g:G, dt:number) => void} step 30 times per second while it runs
 * @property {(g:G, who:SeatState) => boolean} [grab] the grab button. Return true when the event used it
 * @property {(g:G, who:SeatState, victim:SeatState|null, hit:{x:number,y:number,z:number,ent:Entity|null}) => boolean} [splash] a shot arrived. Return true to skip the rulebook drop
 * @property {(g:G, x:number, y:number, z:number, dx:number, dy:number, dz:number, reach:number) => {ent:Entity, d:number}|null} [target] entities a shot can hit
 * @property {(g:G, who:SeatState, by:SeatState|null) => void} [ducked]
 * @property {(g:G, who:SeatState) => void} [fluffed]
 * @property {(g:G, who:SeatState, x:number, z:number, by:number) => void} [landed] a thrown duck touched the ground
 * @property {(g:G, who:SeatState) => void} [dropped] what somebody carried (g.carry) was knocked out of the hands
 * @property {string[]} [pranks] ids of PRANKS that pods may give in this event. Left out: all of them. [] : none
 * @property {(g:G, who:number, data:any) => any} [action] net.act('event', data)
 * @property {(g:G, who:SeatState) => void} [join] somebody joined while it runs. Default: takes over a Local or watches
 * @property {(g:G, who:SeatState) => void} [leave]
 * @property {(g:G, who:SeatState, dt:number) => Intent} [think] a Local's intent for this step
 * @property {(g:G) => EventResult} result
 * @property {(v:HudView) => HudModel} hud pure, runs on every client every frame
 * @property {(doc:EventDoc, now:number, out:Entity[]) => void} [scene] pure: things that follow from seed and clock. ids from 64 up
 * @property {(doc:EventDoc, now:number) => {x:number,z:number,r:number,y:number}[]|null} [decks] pure: extra platforms. Return the same array while nothing changed
 * @property {{distance?:number, pitch?:number, fov?:number, height?:number}} [camera]
 * @property {(g:G) => any} [keep] JSON for the checkpoint, at most 600 bytes. Left out: g.e itself
 * @property {(g:G, kept:any) => void} [back] continue on another host or after a reload: things and scores are already back. Left out: Object.assign(g.e, kept)
 */
/** @typedef {{rows:{i:number, points:number, place?:number}[], teams?:{team:number, points:number}[], note?:string, record?:string}} EventResult better first */

/**
 * What somebody wants to do in one step. The controller makes it from the buttons, a Local's mind makes it from the world.
 * @typedef {{x:number, z:number, jump?:boolean, hold?:boolean, up?:number, gas?:number, wheel?:number, brake?:boolean, cruise?:boolean,
 *   fire?:boolean, aim?:number, pitch?:number, grab?:boolean, prank?:boolean, emote?:number, yaw?:number}} Intent
 */

/**
 * One traveller as the views see it, smoothed for display. `me` is predicted locally, others are interpolated.
 * @typedef {object} Actor
 * @property {number} i
 * @property {string} id
 * @property {string} name plain text, at most 12 characters
 * @property {string} color
 * @property {boolean} me
 * @property {boolean} local true for a Local
 * @property {boolean} away
 * @property {number} x
 * @property {number} y
 * @property {number} z
 * @property {number} yaw
 * @property {number} aim
 * @property {number} pitch
 * @property {number} vx
 * @property {number} vy
 * @property {number} vz
 * @property {number} speed horizontal m/s
 * @property {number} ground height of the ground below
 * @property {string} mode MODES
 * @property {boolean} grounded
 * @property {boolean} fire water comes out right now
 * @property {boolean} armed
 * @property {boolean} boost
 * @property {boolean} cast
 * @property {number} emote index of EMOTES
 * @property {number} bank
 * @property {number} walk phase of the feet in radians
 * @property {{id:number, steer:number, slip:number, brake:boolean, speed:number, spin:number}|null} car
 * @property {number} dragon -1 or 0..2
 * @property {any} st Status
 * @property {string} look
 * @property {number} glow
 * @property {number} rank place by glow, 1 is the leader, 0 without glow
 * @property {number} team
 * @property {boolean} seen has a pose. Do not draw it before
 */

/**
 * One jet of water (or dragon breath) that starts in this frame. Cast draws it, audio plays it, the HUD ticks the reticle when i is me and on >= 0.
 * The host decides about the hit, fx 'hit' and 'duck' confirm it.
 * @typedef {{i:number, gun:number, breath:number, from:[number,number,number], dir:[number,number,number], far:number, on:number}} Shot
 * gun: index of SPLASHERS, breath: dragon 0..2 or -1, far: length in metres, on: slot it seems to hit or -1
 */

/**
 * Made once per rendered frame by play/session.js, reused between frames: do not keep references.
 * @typedef {object} Frame
 * @property {number} dt seconds, clamped
 * @property {number} clock seconds since boot
 * @property {number} now synced sim ms (net.time())
 * @property {Actor|null} me
 * @property {Actor[]} actors all seats, me included
 * @property {Entity[]} ents dynamic and derived things, smoothed
 * @property {Shot[]} shots jets that start in this frame
 * @property {number[]} nums
 * @property {any} world island document of src/rules (blocks, picked, fleet ...)
 * @property {any} field the same with event decks and without covered blocks
 * @property {FestDoc|null} fest
 * @property {EventDoc|null} event
 * @property {EventDef|null} def
 * @property {Record<number, PersonRow>} people
 * @property {HudModel} hud
 * @property {{x:number,y:number,z:number,yaw:number,pitch:number,fov:number}} view where the camera is
 * @property {{x:number, z:number, height:number, ok:boolean, type:number}|null} spot aimed tile while building
 * @property {string} phase net phase: solo joining live reconnecting host-away
 * @property {number} ping
 */

/**
 * What the HUD shows for an event. Texts are short. Everything is optional.
 * @typedef {object} HudModel
 * @property {string} [title]
 * @property {string} [goal] what do I do now, at most six words. Changes with my role
 * @property {number|null} [seconds]
 * @property {boolean} [golden]
 * @property {{team:number, score:number, max?:number}[]} [teams]
 * @property {{i:number, score:number|string, dead?:boolean}[]} [list] best first
 * @property {{text:string, tone?:'good'|'bad'|'warn'|'info'|'accent'}|null} [banner]
 * @property {string|null} [hint] key of STRINGS.hints
 * @property {{id:string, x:number, y:number, z:number, icon:string, color?:string, label?:string, always?:boolean}[]} [marks] world points, arrows at the edge when off screen
 * @property {{key:string, label:string, value:number, max:number, tone?:string}[]} [bars]
 * @property {{label:string, icon?:string, send?:any}|null} [main] face of the big button. Default: Splash with the tank as a ring, Quack as a duck.
 *   With `send` a press sends net.act('event', send) instead of splashing
 * @property {{label:string, icon?:string, send?:any}|null} [act] a second button above it (Baa, Bank, Bark). Without `send` it is the grab press.
 *   Default: Grab next to a duck or a thing, Throw with full hands
 * @property {{id:string, title:string, items:{label:string, icon?:string}[], until?:number, picked?:number}|null} [cards] a choice. The pick goes to net.act('event', { card: index, id })
 * @property {string|null} [word] secret word, only for its builders
 * @property {boolean} [paint] show the block palette of Mystery Build
 * @property {'danger'|'gold'|null} [edge] tint of the screen edge
 */
/**
 * @typedef {{me:Actor|null, actors:Actor[], ents:Entity[], nums:number[], doc:EventDoc, fest:FestDoc, now:number, left:number, time:number, golden:boolean,
 *   actor:(i:number)=>Actor|undefined, name:(i:number)=>string}} HudView left and time in seconds
 */

/**
 * Interfaces of the view packages. main.js creates them in this order and calls update(frame) in the same order.
 * saddle(i): Object3D of the seat in the car or on the dragon that slot i uses, after island.update(). The cast puts the body there. null: no seat.
 * gfx, particles, fx (createCameraFx: shake, fovKick, punch) and quality come from shared/gfx.js and exist from the start.
 * @typedef {{canvas:HTMLCanvasElement, scene:any, camera:any, gfx:any, particles:any, fx:any, quality:any, handlers:object, night:number,
 *   load:(progress:(ratio:number, label?:string)=>void)=>Promise<void>, update:(f:Frame)=>void, render:(f:Frame)=>void,
 *   event:(name:string, args:any[], f:Frame)=>void, saddle:(i:number)=>any|null, dispose:()=>void}} IslandView src/world/index.js createIsland({ root, game })
 * @typedef {{load:(progress:(ratio:number)=>void)=>Promise<void>, update:(f:Frame)=>void, event:(name:string, args:any[], f:Frame)=>void,
 *   portrait:(look:string, color:string, size?:number)=>HTMLCanvasElement, dispose:()=>void}} CastView src/cast/index.js createCast({ island })
 * @typedef {{update:(f:Frame)=>void, event:(name:string, args:any[], f:Frame)=>void, ui:(name:string)=>void, enable:(on:boolean)=>void, dispose:()=>void}} SoundView src/audio/index.js createSound({ game })
 * @typedef {{update:(f:Frame)=>void, event:(name:string, args:any[], f:Frame)=>void, viewport:(v:any)=>void, blocked:()=>boolean, dispose:()=>void}} UiView src/ui/index.js createUi({ root, game, session, island, cast, sound, defs }). It also has `stage` and `layer`, the element for the touch controls
 */
export {};
