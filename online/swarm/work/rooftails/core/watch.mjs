// What do Patrol bots do all day? One round, printed
import { botTable } from '/home/games/online/games/rooftails/tools/balance.mjs';
import greybox from '/home/games/online/games/rooftails/src/worlds/greybox/index.js';
import { KINDS } from '/home/games/online/games/rooftails/src/core/tables.js';
import { MOVER } from '/home/games/online/games/rooftails/src/core/space.js';
const n = Number(process.argv[2] ?? 6), t = botTable(greybox, n, { level: Number(process.argv[4] ?? 1) }, Number(process.argv[3] ?? 1000)), g = t.rules.game;
g.enter(t.state, t.ctx); t.state.lobby.phase = 'play'; g.flow.startMatch();
t.state.round.endsAt = t.ctx.time;
while (t.state.round.phase !== 'hunt') t.step();
const r = t.state.round, begin = t.ctx.time;
t.log.length = 0;
for (const h of g.dryHiders()) console.log('hider', h.seat, KINDS[h.kind]?.id, h.mind.char, h.mind.state, h.locked, h.body.x.toFixed(1), h.body.z.toFixed(1), 'paws', h.lock?.paws);
let next = 0, where = {};
while (t.state.round === r && r.phase !== 'reveal') {
  t.step();
  if (t.ctx.time > next) {
    next = t.ctx.time + 5000;
    for (const p of g.patrol()) { const m = p.mind; console.log(((t.ctx.time - begin) / 1000).toFixed(0).padStart(4), 'P' + p.seat, p.body.x.toFixed(1), p.body.z.toFixed(1), 'dry', p.dry.toFixed(2), 'tank', p.tank, m.prey ? 'PREY ' + m.prey.seat : m.target >= 0 ? 'TARGET ' + m.target + ' ' + (m.sus.get(m.target)?.v ?? 0).toFixed(2) : m.heard ? 'HEARD' : 'place ' + m.place, 'stuck', m.stuck, 'sus', [...m.sus].filter(([, s]) => s.v > 0.2).map(([id, s]) => (id >= MOVER ? (r.movers.get(id - MOVER)?.owner >= 0 ? 'H' : 'D') : 'p') + s.v.toFixed(1)).join(' ')); }
  }
  for (const e of t.log.splice(0)) if (['shot', 'caught', 'soaked', 'bolt', 'burst', 'stomp', 'over', 'tail', 'decoyhit'].includes(e.name)) console.log(((e.clock - begin) / 1000).toFixed(1).padStart(6), e.name, e.name === 'shot' ? 's' + e.s + ' target ' + e.target + ' soak ' + e.soak + ' back ' + e.back : JSON.stringify({ s: e.s, m: e.m, by: e.by }));
}
