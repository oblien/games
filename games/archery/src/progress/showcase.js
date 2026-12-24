import { CFG } from '../sim.js';
import { ME } from '../shared/constants.js';

// Five bows and four rules cycle independently. Every pairing appears once
// in 20 days, with a different bow and a different rule on consecutive days.
const BOWS = ['heavy', 'wild', 'frost', 'void', 'storm'];
const RULES = [
  { rule: 'charge', name: 'Overcharge', description: 'One hit refills your ultimate.' },
  { rule: 'wind', name: 'Windrunner', description: 'Draw twice as fast and move at full speed.' },
  { rule: 'heal', name: 'Lifebloom', description: 'Each direct hit restores 20 HP.' },
  { rule: 'dodge', name: 'Phase Step', description: 'Dodge to arm your next arrow with an ultimate.' },
];

// day is the local calendar date (YYYYMMDD). UTC is only used here to
// count whole days, including across daylight-saving and month boundaries.
export function showcase(day) {
  if (!Number.isInteger(day) || day < 19700101 || day > 99991231) return null;
  const y = Math.floor(day / 10000), m = Math.floor(day / 100) % 100, d = day % 100;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  const n = date.getTime() / 86400000;
  return { day, bow: BOWS[n % BOWS.length], ...RULES[n % RULES.length] };
}

// Only the solo simulation owns these objects. No gear grants, changes to
// the shared bow stats, or special rules in the multiplayer input protocol.
export function beginShowcase(state, me, trial) {
  state.showcase = trial;
  state.timeLimit = 120;
  me.ult = CFG.ULT_MAX;
  if (trial.rule === 'wind') {
    me.bow.drawFull = (me.bow.drawMin + me.bow.drawFull) / 2;
    me.bow.moveSpeedDrawing = CFG.SPEED;
  }
}

// Run once after each local simulation step. Only an actual dodge (not
// pressing the key while on cooldown) or a direct arrow hit can trigger it.
export function stepShowcase(state) {
  const rule = state.showcase.rule;
  if (rule === 'wind' || !state.events.length || state.over) return;
  const me = state.players.find(p => p.id === ME);
  if (!me.alive) return;
  if (rule === 'dodge') {
    // Finish checking this tick's inputs before queuing the resulting arm event.
    if (!me.armed && state.events.some(event => event.type === 'dodge' && event.id === ME)) {
      me.ult = CFG.ULT_MAX;
      me.armed = true;
      state.events.push({ type: 'arm', id: ME });
    }
    return;
  }
  for (const event of state.events) {
    if (event.type !== 'hit' || event.by !== ME || event.id === ME || event.arc) continue;
    if (rule === 'charge') me.ult = CFG.ULT_MAX;
    if (rule === 'heal') me.hp = Math.min(CFG.HP, me.hp + 20);
  }
}
