// Run untrusted client code inside an isolated offline browser. All edits below
// affect just one browser context and disappear at the end of the experiment.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launch } from '../tools/browser.mjs';
import { offline, root } from '../tools/site.mjs';

const browser = await launch({ offline: true });
async function check(id, probe) {
  const issues = [];
  const { context, origin } = await offline(browser, id, (err) => issues.push(err));
  try {
    const page = await context.newPage();
    page.on('pageerror', (err) => issues.push(err.message));
    const blank = origin + '/__experiment__';
    await page.route(blank, (r) =>
      r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Offline experiment</title>' }),
    );
    await page.goto(blank);
    assert.equal(await page.evaluate(() => navigator.onLine), false);
    const result = await probe(page, origin);
    assert.deepEqual(issues, []);
    return result;
  } finally {
    await context.close();
  }
}

function editOnce(source, original, replacement) {
  assert.equal(source.split(original).length, 2, 'Expected exactly one match for ' + original);
  return source.replace(original, () => replacement);
}

// Change a gameplay rule, then compare the two versions under identical inputs.
async function spiceExperiment() {
  const code = await readFile(join(root, 'games/dune-spice-run/rules.mjs'), 'utf8');
  const edited = editOnce(
    code,
    'Math.min(field.remaining, dt * rate)',
    'Math.min(field.remaining, dt * rate * (run.surging ? 2 : 1))',
  );
  const results = await check('dune-spice-run', async (page, origin) => {
    await page.route(origin + '/variant.mjs', (r) =>
      r.fulfill({ contentType: 'text/javascript', body: edited }),
    );
    return page.evaluate(async () => {
      const modules = [await import('/rules.mjs'), await import('/variant.mjs')];
      return modules.map((m) =>
        [false, true].map((surging) => {
          const run = m.createRun(),
            field = { remaining: 1000 };
          run.surging = surging;
          for (let i = 0; i < 20; i++) m.collectSpice(run, field, 0.05, 72);
          return Math.round(run.spice);
        }),
      );
    });
  });
  assert.deepEqual(results, [
    [72, 72],
    [72, 144],
  ]);
  console.log('PASS  Dune Spice Run · one second of collection · normal 72 → 72 · surge 72 → 144');
}

// Test an edit inside a formatted production bundle. Observe the actual level
// constructor while the original browser entry page loads.
async function courseExperiment(change) {
  let source = await readFile(join(root, 'games/galop/game.js'), 'utf8');
  if (change) source = editOnce(source, 'speed: 330,', 'speed: 396,');
  const line = 'return { ...t, length: t.speed * t.duration, marks: d };';
  source = editOnce(
    source,
    line,
    'const result = ' +
      line.slice(7) +
      ' if (t.name === "Grahovo") globalThis.courseLengthForTest = result.length; return result;',
  );
  return check('galop', async (page, origin) => {
    await page.route(origin + '/game.js', (r) =>
      r.fulfill({ contentType: 'text/javascript', body: source }),
    );
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => Number.isFinite(globalThis.courseLengthForTest));
    return page.evaluate(() => globalThis.courseLengthForTest);
  });
}

// Local simulation only. No remote lobby, server or network transport.
async function matchExperiment() {
  const result = await check('special-ops', (page) =>
    page.evaluate(async () => {
      const rules = await import('/src/sim/rules_entry.js');
      const seats = [1, 2],
        random = () => 0.5;
      let state = rules.init(seats, random, { resources: {}, pool: '', local: { teamSize: 1 } });
      for (let i = 0; i < 20; i++) {
        state = rules.step(state, {}, 50, random, seats) ?? state;
        state = JSON.parse(JSON.stringify(state));
      }
      return seats.map((seat) => {
        const view = rules.view(state, seat);
        return { time: view.t, player: view.me };
      });
    }),
  );
  assert.deepEqual(result, [
    { time: 1000, player: 0 },
    { time: 1000, player: 1 },
  ]);
  console.log('PASS  Special Ops · two distinct player views after 20 local simulation ticks');
}

try {
  await spiceExperiment();
  const lengths = [await courseExperiment(false), await courseExperiment(true)];
  assert.deepEqual(lengths, [9900, 11880]);
  console.log(
    'PASS  Galop · changing the Grahovo speed from 330 to 396 changed course length from 9900 to 11880',
  );
  await matchExperiment();
} finally {
  await browser.close();
}
