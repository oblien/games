import { clamp, dist, floor, turn, move, spots, sight, approach, exitPoint } from './district.js';
import { defaults, validRules, objective } from './rules.js';
import { brain } from './routes.js';

export const STEP = 1 / 60,
  HIDE = defaults.head,
  HUNT = defaults.chase;
export const isBot = (id) => id.startsWith('bot-');
const positions = [
  [0, 10],
  [-1.42, 10],
  [1.44, 10],
  [0, 11.3],
  [-1.46, 11.34],
  [1.48, 11.34],
  [-2.15, 9.12],
  [2.12, 9.1],
];
const hiding = [
  [0, 4],
  [-1.46, 4.32],
  [1.5, 4.27],
  [-1, 2.4],
  [1.09, 2.38],
  [0, 0.8],
  [-1.7, -0.23],
];
export function player(id, seek = false, index = 0, warm = false) {
  const [x, z] = (seek || warm ? positions : hiding)[
    index % (seek || warm ? positions.length : hiding.length)
  ];
  const y = floor(x, z);
  return {
    id,
    x,
    z,
    y,
    yaw: 0,
    vx: 0,
    vz: 0,
    vy: 0,
    stamina: 1,
    seek,
    out: false,
    grounded: true,
    hidden: -1,
    search: 0,
    checking: -1,
    stun: 0,
    cool: 0,
    flying: false,
    fuel: 1,
    lift: 0,
    tags: 0,
    gait: 0,

    grace: 0.11,
    safe: { x, y, z },
    converted: false,

    jumpQueue: 0,
    exhausted: false,
  };
}
export function practice(ids, round = 0, next = defaults) {
  const cats = ids.map((id, i) => player(id, i === 0, i, true));
  return { rules: defaults, next, lit: 0, phase: 'roam', time: 0, round, cats, winner: '', tick: 0 };
}
export function begin(ids, host, seek = true, round = 1, options = defaults) {
  const rules = validRules(options) ? { ...options } : defaults;
  const others = ids.filter((i) => i !== host);
  const offset = others.length ? (round - 1) % others.length : 0;
  const order = [host, ...others.slice(offset), ...others.slice(0, offset)];
  let members = order.slice();
  if (order.length === 1) members.push(...(seek ? ['bot-koi', 'bot-miso'] : ['bot-echo']));
  if (rules.mode === 2 && members.length === 2) members.push('bot-miso');
  const seekers = new Set((seek ? members : members.slice(1)).slice(0, Math.ceil(members.length / 3)));
  let s = 0,
    h = 0;
  const cats = members.map((id) => player(id, seekers.has(id), seekers.has(id) ? s++ : h++));
  return {
    rules,
    next: rules,
    lit: 0,
    phase: 'hide',
    time: rules.head,
    round,
    cats,

    winner: '',
    tick: 0,
  };
}
// Preserve disconnected seats until ONVO releases their reservation.
export function reconcile(g, ids) {
  if (!ids.length) return;
  if (g.phase === 'roam' || g.phase === 'end') {
    g.cats = g.cats.filter((c) => ids.includes(c.id) || (ids.length === 1 && isBot(c.id)));
    for (const id of ids)
      if (!g.cats.some((c) => c.id === id)) g.cats.push(player(id, false, g.cats.length, true));
    return;
  }
  const bots = g.cats.filter((c) => isBot(c.id));
  // A tiny Pack Hunt has an extra runner so the first conversion matters.
  // Never recreate a converted player when a room update arrives.
  if (
    bots.length &&
    g.cats.length - bots.length === ids.length &&
    ids.every((id) => g.cats.some((c) => c.id === id))
  )
    return;
  g.cats = g.cats.filter((c) => !isBot(c.id) && ids.includes(c.id));
  for (const id of ids)
    if (!g.cats.some((c) => c.id === id)) {
      const seek =
        !g.cats.some((c) => c.seek) ||
        (g.cats.filter((c) => c.seek).length < Math.ceil((g.cats.length + 1) / 3) &&
          g.cats.some((c) => !c.seek));
      g.cats.push(player(id, seek, g.cats.filter((c) => c.seek === seek).length));
    }
  if (g.rules.mode === 2 && g.cats.length === 2) {
    if (g.cats.every((c) => !c.seek)) g.cats.push(player('bot-echo', true));
    else g.cats.push(player('bot-miso', false, 2));
    return;
  }
  if (g.cats.length === 1) {
    const seek = !g.cats[0].seek;
    const existing = bots.filter((c) => c.seek === seek);
    g.cats.push(...(existing.length ? existing : [player(seek ? 'bot-echo' : 'bot-koi', seek)]));
  } else {
    if (g.cats.every((c) => !c.seek)) {
      const idx = Math.max(
        0,
        g.cats.findIndex((c) => c.out),
      );
      g.cats[idx] = player(g.cats[idx].id, true);
    }
    if (g.cats.every((c) => c.seek)) {
      const last = g.cats.at(-1);
      g.cats[g.cats.length - 1] = player(last.id, false);
    }
  }
}
export const SEARCH_TIME = 1.1;
export const isHidden = (c) => c.hidden !== -1;
export const UNKNOWN = -2;

// A seated cat is inside the prop, not standing invisibly at the doorway.
// Exit is explicit so a thumb still on the joystick cannot eject a hider.
export function conceal(c, index) {
  const o = spots[index],
    exit = exitPoint(index, c);
  if (!o || !exit) return false;
  Object.assign(c, {
    x: o.x,
    y: o.b,
    z: o.z,
    vx: 0,
    vy: 0,
    vz: 0,
    hidden: index,
    exit,
    grounded: true,
    flying: false,
    lift: 0,
    jumpQueue: 0,
  });
  return true;
}
function leave(c, cue) {
  if (c.hidden < 0) return;
  const p = c.exit ?? exitPoint(c.hidden);
  if (!p) return;
  Object.assign(c, p, { safe: { ...p }, hidden: -1, exit: undefined, cool: 1.55, jumpQueue: 0 });
  cue('leave', c);
}

function act(c, g, cue) {
  if (c.stun > 0 || c.cool > 0 || c.search > 0 || c.out) return;
  const i = approach(c);
  if (i < 0) {
    cue('range', c);
    return;
  }
  if (c.seek) {
    c.checking = i;
    c.search = SEARCH_TIME;
    c.vx = c.vz = 0;
    c.jumpQueue = 0;
    c.yaw = Math.atan2(spots[i].x - c.x, c.z - spots[i].z);
    cue('search', c);
  } else if (g.cats.some((v) => !v.out && v.hidden === i)) cue('full', c);
  else if (conceal(c, i)) cue('hide', c);
}

// Flight trades visibility for a fast path over the alleys. It has a
// separate meter, recharges on the roof and cannot restart in midair.
export function takeOff(c) {
  if (c.flying) {
    c.flying = false;
    c.lift = 0;
    c.vy = Math.min(-1, c.vy);
    return 'landNow';
  }
  if (c.stun > 0 || c.search > 0 || isHidden(c) || c.out || !c.grounded || c.fuel < 0.32 || c.y >= 6.8)
    return;
  c.flying = true;
  c.grounded = false;
  c.vy = 4.8;
  c.lift = 0.66;
  c.grace = 0;
  c.jumpQueue = 0;
  return 'fly';
}
export function locomotion(c, cmd, dt, scale = 1, flight = defaults.flight) {
  const dx = cmd.dx || 0,
    dz = cmd.dz || 0,
    amount = Math.min(1, Math.hypot(dx, dz));
  c.stun = Math.max(0, c.stun - dt);
  if (c.stamina >= 0.24) c.exhausted = false;
  if (c.flying) {
    c.lift = Math.max(0, c.lift - dt);
    c.fuel = Math.max(0, c.fuel - dt / flight);
    const v = cmd.down ? -4.6 : c.lift > 0 || cmd.up ? 4.8 : 0;
    c.vy += (v - c.vy) * (1 - Math.exp(-dt * 9));
    if (c.y + c.vy * dt > 6.85) c.vy = Math.min(c.vy, Math.max(0, (6.85 - c.y) / dt));
    if (!c.fuel) {
      c.flying = false;
      c.lift = 0;
      c.vy = Math.min(0, c.vy);
    }
  } else if (c.grounded) c.fuel = Math.min(1, c.fuel + dt * 0.11);
  const fast = cmd.sprint && amount > 0.18 && !c.exhausted && !c.flying && c.stun <= 0;
  c.stamina = clamp(c.stamina + (fast ? -0.285 : 0.175) * dt, 0, 1);
  if (c.stamina <= 0) c.exhausted = true;
  const speed = c.stun > 0 ? 0 : c.flying ? 7.3 : ((c.seek ? 4.12 : 3.88) + (fast ? 2.54 : 0)) * scale;
  const accel = 1 - Math.exp(-dt * (c.grounded ? 17 : c.flying ? 7.5 : 6));
  c.vx += (dx * speed - c.vx) * accel;
  c.vz += (dz * speed - c.vz) * accel;
  if (cmd.jump && !c.flying) c.jumpQueue = 0.15;
  if (!c.flying && c.jumpQueue > 0 && c.grace > 0 && c.stun <= 0) {
    const long = fast && c.stamina >= 0.22 && c.vx * c.vx + c.vz * c.vz > 9;
    if (long) {
      c.stamina -= 0.2;
      c.vx = dx * 7.85;
      c.vz = dz * 7.85;
    }
    c.vy = long ? 7.8 : 6.73;
    c.grounded = false;
    c.grace = 0;
    c.jumpQueue = 0;
  }
  c.jumpQueue = Math.max(0, c.jumpQueue - dt);
  if (amount > 0.05) c.yaw += turn(c.yaw, Math.atan2(dx, -dz)) * (1 - Math.exp(-dt * 17));
  c.yaw = turn(0, c.yaw);
  c.gait = (c.gait + dt * Math.hypot(c.vx, c.vz) * 5.9) % (Math.PI * 2);
  return move(c, dt);
}
export function score(g) {
  return {
    seekers: g.cats.filter((c) => c.seek).length,
    runners: g.cats.filter((c) => !c.seek && !c.out).length,
  };
}
function catchCat(g, s, h, cue) {
  if (h.hidden >= 0) leave(h, () => {});
  s.tags++;
  h.vx = h.vy = h.vz = h.lift = 0;
  h.flying = false;
  if (g.rules.mode === 2) {
    h.converted = true;
    h.seek = true;
    h.stun = 1.35;
    h.cool = 2.2;
    h.mind = undefined;
    cue('turn', h, s);
  } else {
    h.out = true;
    cue('tag', h, s);
  }
}
function inspect(c, g, dt, cue) {
  c.search = Math.max(0, c.search - dt);
  if (c.search > 0) return;
  const i = c.checking;
  c.checking = -1;
  // Never inspect an adjacent spot, even if it is occupied.
  const h = g.cats.find((v) => !v.out && !v.seek && v.hidden === i);
  if (h && approach(c) === i) {
    catchCat(g, c, h, cue);
    c.cool = 0.75;
  } else {
    cue('empty', c);
    c.cool = 1.3;
  }
}
export function advance(g, dt, commands, cue = () => {}) {
  if (g.phase === 'end') return;
  g.tick++;
  if (g.phase !== 'roam') {
    g.time -= dt;
    if (g.phase === 'hide' && g.time <= 0.00001) {
      g.phase = 'hunt';
      g.time = g.rules.chase;
      cue('go');
    }
  }
  for (const c of g.cats) {
    if (c.out || (g.phase === 'hide' && c.seek)) continue;
    const bot = isBot(c.id);
    const cmd = bot ? brain(c, g, dt) : (commands.get(c.id) ?? {});
    c.cool = Math.max(0, c.cool - dt);
    if (isHidden(c)) {
      if (cmd.power && c.hidden >= 0) leave(c, cue);
      continue;
    }
    if (c.search > 0) {
      inspect(c, g, dt, cue);
      continue;
    }
    if (cmd.power && g.phase !== 'roam') act(c, g, cue);
    if (isHidden(c) || c.search > 0) continue;
    if (cmd.fly) {
      const effect = takeOff(c);
      if (effect) cue(effect, c);
    }
    const standing = c.grounded,
      air = c.flying;
    const fell = locomotion(c, cmd, dt, bot ? (c.seek ? 0.86 : 0.8) : 1, g.rules.flight);
    if (fell) cue('recover', c);
    else if (!standing && c.grounded) cue('land', c);
    else if (air && !c.flying) cue('glide', c);
    else if (standing && !c.grounded && c.vy > 0) cue(c.vy > 7 ? 'pounce' : 'jump', c);
  }
  if (g.phase !== 'hunt') return;
  for (const s of g.cats)
    if (s.seek && s.stun <= 0 && s.search <= 0)
      for (const h of g.cats) {
        if (h.out || isHidden(h) || h.seek || dist(s, h) > 1.12 || Math.abs(s.y - h.y) > 0.9 || !sight(s, h))
          continue;
        catchCat(g, s, h, cue);
      }
  const goal = objective(g);
  if (goal) {
    const runner = g.cats.find(
      (c) =>
        !c.seek &&
        !c.out &&
        !isHidden(c) &&
        dist(c, goal) < 1.07 &&
        Math.abs(c.y - goal.y) < 1.45 &&
        sight(c, goal),
    );
    if (runner) {
      g.lit++;
      cue('light', runner);
    }
  }
  const runners = score(g).runners;
  if (!runners || g.time <= 0 || g.lit === 3) {
    g.winner = runners ? 'hide' : 'seek';
    g.phase = 'end';
    g.time = Math.max(0, g.time);
    cue('end');
  }
}
