import { connect } from '../copy/src/link.js';
// A normal ONVO room without an operator referee: rooms.ts throws rules_unavailable for '@rules'.
let hellos = 0, views = 0; const game = { snapshot: { online: true, connected: true, session: 's1', rulesOnly: false }, emit: async (m, to) => { if (to === '@rules') { hellos++; throw Object.assign(Error('rules_unavailable'), { code: 'rules_unavailable' }); } } };
const real = performance.now.bind(performance); let skew = 0; performance.now = () => real() + skew;
const net = connect(game, () => views++); net.change(); await 0; await 0;
for (let i = 0; i < 10; i++) { skew += 2000; net.advance(performance.now()); await new Promise((r) => setTimeout(r, 1)); }
console.log('20 s in a room without referee: hello attempts', hellos, 'views received', views, 'status shown:', JSON.stringify(net.status), 'send() returns', net.send('begin'));
