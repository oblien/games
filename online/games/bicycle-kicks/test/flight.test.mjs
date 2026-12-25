import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fieldFor, FLICK, PASS, STRIKE, MODS, twistById } from '../src/data.js';
import { plan, at, fallsTo, lobTo, shotTo } from '../src/sim/flight.js';

const field = fieldFor('S', 'park');
const launch = (p, v) => ({ id: 1, t0: 0, p, v, kind: 'flick', by: 0, q: 0 });
const near = (a, b, e, text) => assert.ok(Math.abs(a - b) <= e, `${text ?? ''} ${a} should be ${b} +- ${e}`);

test('the path never jumps and stays above the grass', () => {
  for (const v of [[0, 7.8, 0], [12, 0.5, 3], [22, 6, -8], [-26, 4, 1], [9, 9, 9], [3, 0, 0], [0.4, 12, 0.1]]) {
    const p = plan(launch([1, 0.3, -2], v), field);
    let last = at(p, 0);
    last = { ...last };
    for (let t = 0; t < 12; t += 1 / 120) {
      const b = at(p, t);
      assert.ok(Math.hypot(b.x - last.x, b.y - last.y, b.z - last.z) < 0.32, 'jump at ' + t.toFixed(2) + ' for ' + v);
      assert.ok(b.y >= field.r - 1e-3);
      last = { ...b };
    }
    assert.equal(p.marks.at(-1).kind, 'rest', 'comes to rest');
    assert.ok(p.segs.length < 40);
  }
});
test('flick: presses at the moments the design asks for', () => {
  const p = plan(launch([0, FLICK.from, 0], [0, FLICK.still, 0]), field);
  near(fallsTo(p, STRIKE.bicycle.best).t, 1.07, 0.02, 'bicycle contact');
  near(fallsTo(p, STRIKE.bicycle.best).t - STRIKE.bicycle.wind, 0.77, 0.02, 'bicycle press');
  near(fallsTo(p, STRIKE.header.best).t - STRIKE.header.wind, 0.83, 0.03, 'header press');
  near(fallsTo(p, STRIKE.volley.best).t - STRIKE.volley.wind, 1.03, 0.03, 'volley press');
});
test('lob lands where it should', () => {
  const g = field.g, apex = PASS.apex0 + PASS.apexPerM * 10, l = lobTo([-4, 0.2, 0], [6, 1.75, 2], apex, g), p = plan(launch([-4, 0.2, 0], l.v), field), f = fallsTo(p, 1.75);
  near(f.t, 1.38, 0.08, '10 m lob to contact');
  near(f.x, 6, 0.02); near(f.z, 2, 0.02);
});
test('goal, post, bar, wide, out of the park', () => {
  const kinds = (p, v) => plan(launch(p, v), field).marks.map((m) => m.kind);
  const shot = (to, speed = 22) => shotTo([5, 1.75, 0], to, speed, field.g);
  assert.equal(kinds([5, 1.75, 0], shot([13, 1, 1]))[0], 'goal');
  assert.equal(kinds([5, 1.75, 0], shot([13, 1, field.goalHalf]))[0], 'post');
  assert.equal(kinds([5, 1.75, 0], shot([13, field.goalH, 0]))[0], 'bar');
  assert.ok(!kinds([5, 1.75, 0], shot([13, 1, 4])).includes('goal'), 'wide');
  assert.ok(kinds([5, 1.75, 0], [14, 9, 0]).includes('out'), 'over the fence');
  const g = plan(launch([5, 0.2, 0], shotTo([5, 0.2, 0], [13, 0.4, -1], 20, field.g)), field).marks[0];
  assert.equal(g.side, 1);
  near(g.z, -1, 0.05); near(g.t, 8 / 20, 0.03);
  assert.equal(plan(launch([-5, 0.2, 0], [-18, 1, 0]), field).marks.find((m) => m.kind === 'goal').side, -1);
});
test('a rolling ball slows down and stops', () => {
  const p = plan(launch([0, field.r, 0], [6, 0, 0]), field), rest = p.marks.at(-1);
  near(rest.x, 36 / (2 * field.roll), 0.05);
});
test('twists change the flight', () => {
  const beach = fieldFor('S', 'park', { ...MODS, ...twistById.beach.mod });
  assert.ok(fallsTo(plan(launch([0, 0.3, 0], [0, 7.8, 0]), beach), 1.75).t > 1.8);
});
