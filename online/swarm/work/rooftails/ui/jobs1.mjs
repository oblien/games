// The same tour through every screen for one size. node jobs1.mjs <prefix> <size> <world> [filter regex] > file.json
import { writeFileSync } from 'node:fs';
const [, , file, ...specs] = process.argv, groups = [];
for (const spec of specs) {
  const [pre, size, world, only = '.', seats = '8'] = spec.split('/'), want = new RegExp('^(' + only + ')$'), touch = size !== 'desktop';
  const all = [
    { out: 'title', wait: 900 },
    { out: 'dock', debug: { screen: 'dock' }, patch: { match: { net: 'live' } }, wait: 500 },
    { out: 'more', steps: [{ click: '.rt-opts > .rt-bt' }], wait: 400 },
    { out: 'guest', patch: { match: { net: 'live' }, seats: { 0: { isHost: false }, 1: { isHost: true } } }, wait: 400 },
    { out: 'count', debug: { screen: null }, patch: { match: { net: 'live', left: 2.4 }, lobby: { phase: 'countdown' } }, wait: 600 },
    { out: 'role', debug: { screen: '' }, patch: {}, set: { role: 'hider', phase: 'role', script: false }, wait: 700 },
    { out: 'roleP', set: { role: 'patrol', phase: 'role' }, wait: 700 },
    { out: 'case', set: { role: 'patrol', phase: 'hide' }, wait: 2300 },
    { out: 'hide', set: { role: 'hider', phase: 'hide' }, wait: 1100 },
    { out: 'prop', set: { phase: 'hunt', kind: 'barrel' }, patch: { me: { fit: { paws: 2, tip: 'company' } } }, wait: 2300 },
    { out: 'locked', set: { locked: true }, patch: { me: { watched: 0.9, danger: 0.8, fit: null } }, wait: 900 },
    { out: 'hop', patch: { me: { fit: null, hopCue: { at: 0.35, seconds: 0.8 } } }, play: [{ type: 'taunt', at: [6, 0, 3], n: 3, auto: 1, m: 5 }, { type: 'you.nerve', n: 5, why: 'hop' }], wait: 260 },
    { out: 'taunt', patch: { me: { fit: null } }, debug: { wheel: 'taunt' }, wait: 400 },
    { out: 'patrol', debug: { wheel: '' }, patch: { me: { tank: 5, reload: 1 } }, set: { role: 'patrol', phase: 'hunt', script: true }, play: [0, 6, 8], wait: 1900 },
    { out: 'soaked', patch: { me: { tank: 0, reload: 0.4, soaked: 3 } }, play: [{ type: 'say', s: 1, n: 0, side: 'patrol', mark: '?' }], wait: 500 },
    { out: 'ghost', patch: {}, set: { role: 'ghost', phase: 'hunt', script: false }, wait: 2200 },
    { out: 'tail', patch: { match: { tail: { seat: 0, bell: 0, ring: 0 } } }, set: { role: 'hider', phase: 'tail' }, wait: 900 },
    { out: 'over', patch: { match: { hiders: 3 } }, play: [{ type: 'over', winner: 'hiders' }], wait: 500 },
    { out: 'reveal', patch: {}, set: { role: 'hider', phase: 'reveal' }, wait: 1200 },
    { out: 'score', set: { role: 'hider', phase: 'score' }, wait: 2200 },
    { out: 'podium', set: { role: 'hider', phase: 'podium' }, wait: 1500 },
    { out: 'away', set: { role: 'hider', phase: 'hunt' }, patch: { match: { net: 'host-away' }, seats: { 0: { isHost: false }, 1: { isHost: true } } }, wait: 600 },
    { out: 'pause', patch: { match: { net: 'live' } }, debug: { open: 'pause' }, wait: 400 },
    { out: 'looks', set: { role: 'yard', phase: 'lobby' }, patch: {}, steps: [{ click: '.rt-pause .rt-go' }], debug: { screen: 'title', open: 'looks' }, wait: 600 },
  ];
  const keep = [], carry = {};
  for (const s of all) {
    // A skipped shot still leaves its state behind, without a picture and without waiting
    if (want.test(s.out)) keep.push({ ...s, out: pre + '-' + s.out });
    else keep.push({ ...s, out: undefined, wait: 60, steps: (s.steps ?? []).filter(() => false) });
  }
  void carry;
  // The looks window opens over the title: the pause menu has to be closed first
  for (const s of keep) if (s.debug?.open === 'looks') s.steps = [];
  groups.push({ size, scale: 1, start: { world, seats: +seats }, shots: keep.filter((s, i) => i <= keep.findLastIndex((v) => v.out)) });
  void touch;
}
writeFileSync(file, JSON.stringify(groups));
console.log(file, groups.map((g) => g.shots.filter((s) => s.out).length).join(' + '), 'pictures');
