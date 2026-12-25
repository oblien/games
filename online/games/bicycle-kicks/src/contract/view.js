// View: everything one frame shows. The presenter (src/view/presenter.js) or the scripted feed (src/dev/fake.js) makes it, cameras, cast,
// scene, effects, sound and UI only read it. Frozen contract.
//
// Units: WORLD metres and world headings in radians (view/space.js), seconds, except fields that end in Ms or are named `now` and `t` of
// events: room time in milliseconds. My side always attacks +x (landscape) or -z (portrait).

/** @typedef {'load'|'title'|'joining'|'lobby'|'countdown'|'play'|'results'} Screen */
/**
 * @typedef {object} View
 * @property {number} now            room time, ms
 * @property {number} dt             seconds since the last frame, at most 0.1
 * @property {Screen} screen
 * @property {string} mode           street | heads | keepup | warmup
 * @property {string} phase          PHASES in protocol.js
 * @property {number} clock          seconds left. nextgoal: seconds played
 * @property {boolean} light         last light: everything counts double
 * @property {number} dusk           0 afternoon .. 1 evening, already eased
 * @property {[number,number]} score by sim side: teal, orange
 * @property {0|1|-1} side           my side, -1 when I only watch (then the view is side 0's)
 * @property {ReturnType<import('../view/space.js').createSpace>} space
 * @property {ReturnType<import('../data.js').fieldFor>} field   sizes and physics of this pitch
 * @property {{ size:string, place:string, twist:string, mods: typeof import('../data.js').MODS }} rules
 * @property {{ mine:{x:number,z:number}, theirs:{x:number,z:number}, open:[boolean,boolean], half:number, height:number }} goals   centres of the goal lines, half width (they grow in nextgoal)
 * @property {KidView[]} kids        at most 8
 * @property {KidView|null} me
 * @property {KeeperView[]} keepers
 * @property {BallView|null} ball    @property {BallView|null} ball2
 * @property {RingView|null} ring
 * @property {FreezeView|null} freeze
 * @property {{ x:number, z:number, yaw:number, lean:number, pop:number, by:number, roll:number }|null} bike   by: slot or 15, roll: angle of the wheels
 * @property {number} wind           -1..1 along +x of the world
 * @property {object|null} extra     SharedPlay.extra of the mode
 * @property {ViewEvent[]} events    what becomes visible in this frame, each once
 * @property {number} slow           time scale of everything that is only show: 1 normal, 0 in a freeze, 0.35 in a goal replay
 */
/**
 * @typedef {object} KidView
 * @property {number} slot           0..7, place on the pitch, `i` in events. actors.body(slot) is the body in the cast buffers
 * @property {string} id             seat id, 'bot-<slot>' for bots   @property {string} name   @property {string} color
 * @property {0|1} side              sim side      @property {boolean} mine   on my side
 * @property {boolean} me            @property {boolean} bot   @property {boolean} away
 * @property {number} kid            index in KIDS @property {boolean} alt   second palette   @property {string} party
 * @property {number} x @property {number} z @property {number} yaw
 * @property {number} speed          m/s           @property {number} vx @property {number} vz
 * @property {string} st             KID_STATES    @property {number} t   seconds in it. For a leap 0 is the press
 * @property {number} contact        seconds from the start of the state to the ball contact, 0 without one
 * @property {0|1|2|3} q             quality of the strike, known from the start of the leap
 * @property {number} hold           charge or lob time 0..1, KICK is gold between CHARGE.gold / CHARGE.full
 * @property {number} cool           burst cooldown left 0..1
 * @property {boolean} has           has the ball at the feet
 * @property {boolean} wheels        training wheels on the name tag
 * @property {number} style
 */
/**
 * @typedef {object} KeeperView
 * @property {number} slot           8 or 9: keeper of side 0 or 1
 * @property {0|1} side              @property {boolean} mine
 * @property {string} who            key of KEEPER
 * @property {number} x @property {number} z @property {number} yaw
 * @property {string} st             KEEPER_STATES @property {number} t
 * @property {-1|0|1} dir            dive to HIS left, middle, right   @property {number} h   height of the hands 0..1 of the goal
 * @property {boolean} has
 */
/**
 * @typedef {object} BallView
 * @property {number} x @property {number} y @property {number} z   centre
 * @property {number} vx @property {number} vy @property {number} vz
 * @property {number} r              drawn radius
 * @property {number} ax @property {number} ay   rolled angles for the pattern
 * @property {'air'|'roll'|'feet'|'hands'|'boot'|'away'} st   boot: stuck to the boot in a freeze or hit-stop. away: the neighbour has it, do not draw
 * @property {number} own            slot, 8 / 9 for the keepers of side 0 / 1, 15 nobody
 * @property {number} by             who touched it last
 * @property {string} kind           LAUNCHES      @property {number} q
 * @property {number} heat           0..3
 * @property {number} age            seconds since it left the last boot
 */
/**
 * @typedef {object} RingView        where a high ball comes down. One ring, the same for everybody, `press` is meant for me
 * @property {number} x @property {number} z @property {number} sx @property {number} sz   sx, sz: where the ball comes from
 * @property {number} left           seconds until the ideal press of `kind` (negative: too late)
 * @property {number} land           seconds until the ball passes strike height
 * @property {number} grow           radius of the closing outer ring in metres, 0 when it sits on the ring
 * @property {boolean} gold          press now for PERFECT
 * @property {string} kind           what KICK would do for me: bicycle | volley | header | bikebike
 * @property {boolean} mine          I can reach it
 * @property {boolean} hidden        B.I.K.E. moonball: only the shadow shows
 */
/**
 * @typedef {object} FreezeView
 * @property {number} id @property {number} by @property {0|1} side   slot and side of the kicker
 * @property {'kicker'|'mate'|'defender'|'watcher'} role
 * @property {boolean} gold          chip and stay are allowed
 * @property {number} t              seconds since everything stopped
 * @property {number} open @property {number} close @property {number} reveal @property {number} result   seconds
 * @property {{ o:0|1|2, dir:-1|0|1, x:number, y:number, z:number }[]} options   dir: -1 left, 1 right ON MY SCREEN, 0 chip / stay. x y z: spot in the goal mouth
 * @property {number|null} my        my choice
 * @property {Record<number, number>} votes   defenders: what my side votes so far, slot -> o. After the reveal everybody's
 * @property {{ pick:number, dive:number, how:'goal'|'tips'|'denied' }|null} outcome   from `reveal` on
 */
/**
 * @typedef {object} ViewEvent
 * @property {string} name           EVENTS in protocol.js, or one of LOCAL below
 * @property {number} t              room ms
 * @property {boolean} [mine]        I did it or it happened to me
 * Payload as in protocol.js, places (x, z) turned into world space, `side` stays the sim side.
 */
/**
 * @typedef {object} Frame   what main.js hands to every part of the client in this order: cameras, actors, scene, engine, fx, sound, ui
 * @property {View} V @property {number} dt @property {number} w @property {number} h   CSS pixels of the canvas
 * @property {{ top:number, right:number, bottom:number, left:number }} insets   ONVO's bar and the notch
 * @property {Awaited<ReturnType<import('../engine/index.js').createEngine>>} engine   engine.screen(x, y, z) -> CSS pixels
 * @property {ReturnType<import('../cast/index.js').createActors>} actors
 * @property {ReturnType<import('../view/camera.js').createCameras>} cameras   cameras.shake(power), cameras.kind
 * @property {import('../engine/lens.js').Camera} cam
 */
/** Events that only exist on this machine, at once, before the host answers. */
export const LOCAL = {
  press: '{ button: kick|pass|flick|burst }   finger down',
  early: '{}                                  KICK far too early: WAIT',
  leap: '{ kind, q }                          my own strike begins (prediction). A `strike` event of my own kid is swallowed',
  bounce: '{ x, y, z, power, kind }           marks of the flight: bounce, fence, net',
  touchdown: '{ i, x, z }                     a kid lands after a leap',
  step: '{ i, x, z, power }                   a boot meets the ground (for grass sounds and tufts)',
  pose: '{ screen }                           another screen begins',
};
/** A View with nothing in it, for loading and tests. */
export const emptyView = (space, field, rules) => ({
  now: 0, dt: 0.016, screen: 'load', mode: 'street', phase: 'kickoff', clock: 180, light: false, dusk: 0, score: [0, 0], side: 0, space, field, rules,
  goals: { mine: { ...space.toWorld({ x: space.side ? field.halfLen : -field.halfLen, z: 0 }) }, theirs: { ...space.toWorld({ x: space.side ? -field.halfLen : field.halfLen, z: 0 }) }, open: [true, true], half: field.goalHalf, height: field.goalH },
  kids: [], me: null, keepers: [], ball: null, ball2: null, ring: null, freeze: null, bike: null, wind: 0, extra: null, events: [], slow: 1,
});
