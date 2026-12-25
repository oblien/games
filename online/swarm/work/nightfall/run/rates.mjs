// ../../../onvo-pin/apps/api/src/modules/play/room-policy.ts
function plan(values) {
  return { ...values, voiceIncluded: values.audioBitrate > 0 };
}
var benefits = {
  free: plan({
    hostedRooms: 2,
    playSessions: 4,
    lifetimeSeconds: 2 * 60 * 60,
    prioritySeconds: 0,
    audioBitrate: 0,
    rates: { playerHz: 15, roomHz: 120, playerEvents: 20, roomEvents: 160 }
  }),
  plus: plan({
    hostedRooms: 8,
    playSessions: 12,
    lifetimeSeconds: null,
    prioritySeconds: 30,
    audioBitrate: 64e3,
    rates: { playerHz: 30, roomHz: 240, playerEvents: 40, roomEvents: 320 }
  })
};
var admissionPolicy = {
  // Many people may share an exit. Keep these separate from session limits.
  grantsPerIpPerMinute: 30,
  creationsPerIpPerMinute: 30,
  // A bounded head start for Plus lets older Free requests progress.
  queuePressure: 1.1,
  stressedCreatesPerWorkerPerSecond: 4,
  queuePollMs: 3e3,
  queueMaxPollMs: 12e3,
  queueFront: 64,
  queueIdleMs: 2e4,
  maxWaiting: 5e4,
  ownerClaimSeconds: 120,
  // Keep the host seat and both quotas while the host is away. Only an
  // explicit transfer changes the host. End room always closes immediately.
  hostReturnSeconds: 60,
  approvalSeconds: 60,
  reservationGraceSeconds: 30,
  recoverySeconds: 75,
  grantSeconds: 3600,
  renewBeforeSeconds: 600,
  warningSeconds: 300
};
var ingressPolicy = {
  defaultConnections: 1024,
  reconnectPercent: 10,
  observationMs: 2e4,
  ticketMs: 8e3,
  rpcBudgetMs: 5e3,
  observationLagMs: 3e3,
  retryMs: 3e3,
  maxListeners: 128,
  maxFleets: 32,
  // Projections use measured startup time once a VM has become ready.
  initialStartupMs: 3e4,
  forecastHoldMs: 1e4,
  highWater: 0.9
};
var valid = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
function validateIngressPolicy(p) {
  if (!valid(p.defaultConnections, 1, 1e6) || !valid(p.reconnectPercent, 0, 99) || !valid(p.observationMs, 1e3, 6e4) || !valid(p.ticketMs, 5e3, 6e4) || !valid(p.rpcBudgetMs, 5e3, 6e4) || !valid(p.observationLagMs, 0, 6e4) || !valid(p.retryMs, 1e3, 15e3) || !valid(p.maxListeners, 1, 128) || !valid(p.maxFleets, 1, p.maxListeners) || !valid(p.initialStartupMs, 5e3, 12e4) || !valid(p.forecastHoldMs, 1e3, 12e4) || !(p.highWater > 0 && p.highWater <= 1))
    throw Error("Invalid gameplay ingress policy");
}
validateIngressPolicy(ingressPolicy);
for (const b of Object.values(benefits)) {
  if (!valid(b.hostedRooms, 1, 100) || !valid(b.playSessions, b.hostedRooms, 200) || !valid(b.prioritySeconds, 0, 3600) || b.audioBitrate !== 0 && !valid(b.audioBitrate, 16e3, 128e3) || b.lifetimeSeconds !== null && !valid(b.lifetimeSeconds, 1, 365 * 86400)) {
    throw Error("Invalid room benefits");
  }
}
var voiceProtection = {
  holdLoad: 1.05,
  emergencyLoad: 1.2,
  holdSeconds: 30,
  emergencySeconds: 60,
  restoreLoad: 0.75,
  restoreSeconds: 120
};
function validateRoomPolicy(p, v) {
  if (!valid(p.grantsPerIpPerMinute, 1, 6e4) || !valid(p.creationsPerIpPerMinute, 1, 6e4) || !Number.isFinite(p.queuePressure) || p.queuePressure <= 0 || !valid(p.stressedCreatesPerWorkerPerSecond, 1, 1e4) || !valid(p.queuePollMs, 1e3, 15e3) || !valid(p.queueMaxPollMs, p.queuePollMs, 15e3) || !valid(p.queueIdleMs, p.queueMaxPollMs + 251, 36e5) || !valid(p.maxWaiting, 1, 1e6) || !valid(p.queueFront, 1, 1e6) || !valid(p.recoverySeconds, 1, 90) || !valid(p.grantSeconds, 60, 86400) || !valid(p.renewBeforeSeconds, 10, p.grantSeconds - 10) || !valid(p.ownerClaimSeconds, 1, p.grantSeconds) || !valid(p.hostReturnSeconds, 1, p.grantSeconds) || !valid(p.approvalSeconds, 1, p.grantSeconds) || !valid(p.reservationGraceSeconds, 1, 3600) || !valid(p.warningSeconds, 0, 365 * 86400))
    throw Error("Invalid room admission policy");
  if (![v.restoreLoad, v.holdLoad, v.emergencyLoad].every((n) => Number.isFinite(n) && n > 0) || v.restoreLoad >= v.holdLoad || v.holdLoad >= v.emergencyLoad || ![v.holdSeconds, v.emergencySeconds, v.restoreSeconds].every((n) => valid(n, 1, 86400)))
    throw Error("Invalid voice protection policy");
}
validateRoomPolicy(admissionPolicy, voiceProtection);

// ../../../onvo-pin/apps/api/src/modules/play/rates.ts
var defaults = { free: benefits.free.rates, plus: benefits.plus.rates };
var ceilings = { playerHz: 30, roomHz: 480, playerEvents: 60, roomEvents: 960 };
function roomProfiles(setting = process.env.ONVO_ROOM_RATES) {
  const profiles = { free: { ...defaults.free }, plus: { ...defaults.plus } };
  const invalid = () => {
    throw Error("Invalid ONVO_ROOM_RATES");
  };
  const data = setting ? JSON.parse(setting) : defaults;
  if (!data || typeof data !== "object" || Array.isArray(data)) invalid();
  for (const [tier, overrides] of Object.entries(data)) {
    if (tier !== "free" && tier !== "plus") return invalid();
    if (!overrides || typeof overrides !== "object" || Array.isArray(overrides)) return invalid();
    for (const [key, n] of Object.entries(overrides)) {
      const k = key;
      if (!Object.hasOwn(ceilings, k) || !Number.isInteger(n) || n < 1 || n > ceilings[k]) invalid();
      profiles[tier][k] = n;
    }
  }
  return profiles;
}
var Bucket = class {
  constructor(rate, burstMs) {
    this.rate = rate;
    this.tokens = this.burst = Math.max(1, Math.ceil(rate * burstMs / 1e3));
  }
  rate;
  at = 0;
  tokens;
  burst;
  ready(now) {
    this.tokens = Math.min(this.burst, this.tokens + Math.max(0, now - this.at) * this.rate / 1e3);
    this.at = now;
    return this.tokens >= 1;
  }
  spend() {
    this.tokens--;
  }
};
var Budget = class {
  movement;
  events;
  last = 0;
  constructor(r, room = false) {
    this.movement = new Bucket(room ? r.roomHz : r.playerHz, room ? 200 : 150);
    this.events = new Bucket(room ? r.roomEvents : r.playerEvents, room ? 200 : 100);
  }
};
var RoomBudget = class {
  constructor(rates) {
    this.rates = rates;
    this.room = new Budget(rates, true);
  }
  rates;
  room;
  players = /* @__PURE__ */ new Map();
  nextSweep = 0;
  take(subject, kind, now = performance.now()) {
    let p = this.players.get(subject);
    if (!p) this.players.set(subject, p = new Budget(this.rates));
    p.last = now;
    if (!p[kind].ready(now) || !this.room[kind].ready(now)) return false;
    p[kind].spend();
    this.room[kind].spend();
    return true;
  }
  sweep(now) {
    if (!this.players.size || now < this.nextSweep) return;
    this.nextSweep = now + 1e3;
    for (const [id, p] of this.players) if (now - p.last > 2e3) this.players.delete(id);
  }
};
export {
  RoomBudget,
  roomProfiles
};
