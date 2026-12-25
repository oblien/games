// OWNER: net (was gameplay). Mutable per-match client state shared by the war client modules (one local match at a time).
export const W = {
  state: null,
  demo: null,
  running: false,
  resultsShown: false,
  acc: 0,
  difficulty: 'normal',
  mode: 'ffa', // 'ffa' | 'team' (sim mode of the current match)
  online: false, // co-op match: W.state is decoded from room views (src/net/codec.js), no local Sim
  room: null, // co-op: { code, seat, team }
  // feel / feedback timers
  hurtFlash: 0,
  hitMark: 0,
  headMark: 0,
  kickT: 0,
  lastKiller: null,
  deathAt: null,
  floaters: [],
  // juice (feel.js): shake trauma 0..1, hit-stop seconds left, FOV punch (deg), hit-marker pop, centre call-outs,
  // floating damage numbers, incoming-hit direction arcs, bot taunt lines, multi-kill / match-point / timer bookkeeping
  trauma: 0,
  hitStop: 0,
  fovPunch: 0,
  hitPop: 0,
  callouts: [],
  dmgPops: [],
  hurtDirs: [],
  chatLines: [],
  lastKillAt: -99,
  multi: 0,
  matchPoint: {},
  timeMarks: {},
  camera: null,
  // juice pass 2 (feel.js / camera.js / hud.js): slow-mo (real seconds left, speed, length), camera recoil + hurt jolt springs,
  // seconds held at full draw, string vibration, kill marker, coins flying to the match-coin chip, arrows-in-view on hurt,
  // match-end moment (endT seconds since over, endWon), heartbeat pulse, HEADSHOT pop, bow trail colours by player id
  slowT: 0,
  slowK: 1,
  slowDur: 0,
  recoil: 0,
  recoilV: 0,
  joltY: 0,
  joltYV: 0,
  joltZ: 0,
  joltZV: 0,
  fullHold: 0,
  vibT: 0,
  killMark: 0,
  coinFly: [],
  matchCoins: 0,
  coinBump: 0,
  hurtArrows: [],
  endT: -1,
  endWon: null,
  beat: 0,
  headPop: 0,
  trailOf: {},
  // smooth aim (camera.js): zoom speed (deg/s), eased FOV punch, roll FOV push, draw 0..1 as shown this frame
  fovV: 0,
  fovShown: 0,
  fovRoll: 0,
  drawF: 0,
  // health bar as drawn (eased) and its slower "just lost" chunk; hits taken this life [{by, dmg, head}] and how far
  // away the killer stood, for the death recap
  hpShown: 1,
  hpLag: 1,
  hitsTaken: [],
  deathDist: 0,
  charOf: {}, // player id -> character name
  lookOf: {}, // player id -> { outfit, bow } cosmetic ids
  onArcher: null, // hook (A, p) after an archer is created; used to apply cosmetics
};