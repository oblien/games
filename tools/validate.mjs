import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { launch } from './browser.mjs';
import { games, offline, root } from './site.mjs';

const routes = [];
function test(id, scenario, steps, expected, required = [], entry = '/') {
  routes.push({ id, scenario, steps, expected, required, entry });
}
test('galop', 'Grahovo race', ['igraj', 1600, 'key:Space', 'hold:ArrowRight'], /MJESTO/i, [
  '/audio/track.mp3',
]);
test('vojvoda', 'Grahovo campaign', ['igraj', 1200, 'key:ArrowUp'], /Četa/i);
for (const edition of ['3d', 'pc']) {
  test('katun-' + edition, 'Start farm', ['start farm', 1400, 'hold:w'], /Graze the flock|Hay shed/i);
  test(
    'odbrana-' + edition,
    'First campaign wave',
    ['campaign', 'defend the pass', 1200, 'key:Space'],
    /Old mill/i,
  );
  test(
    'posljednji-junak-' + edition,
    'First campaign mission',
    ['campaign', 'start mission', 1200, 'hold:d'],
    /Gather the letters/i,
  );
}
test('relic-runner', 'Start run and jump', ['#start', 1900, 'key:Space'], /DISTANCE/i, [
  '/assets/runner.glb',
]);
for (const id of ['dune-spice-run', 'dune-spice-run-lite']) {
  test(id, 'Worm', ['#start', 2400, 'hold:w'], /STAMINA/i);
  test(id, 'Flight', ['#start-flight', 2700, 'hold:w'], /ROCKETS/i);
}
test(
  'league-of-football',
  'Local 3v3',
  [8000, 'Nova En', '#picker-secondary-btn', 5200, 'hold:ArrowUp'],
  /LOCAL 3V3/i,
  ['/assets/hero_kira.glb', '/assets/hero_nova.glb', '/assets/hero_zane.glb'],
);
test(
  'claudecraft-arena',
  'Tusk Ring training',
  ['^Training$', 'start training', 'ready', 5000, 'key:Tab', 'key:1'],
  /Tusk Ring/i,
  ['/assets/ui/kart.webp'],
);
test(
  'claudecraft-arena',
  'Lion Court bot match',
  [
    '.m-valg:has-text("Arena") button',
    '.rad-valg:has-text("Lion Court")',
    '^Fight$',
    'ready',
    7500,
    'key:Escape',
    1500,
  ],
  /Lion Court/i,
  ['/assets/world2/arena.glb', '/assets/ui/kart-lovegarden.webp'],
);
for (const [index, name] of ['Sunfall Glade', 'Moonveil Grove', 'Emberwood'].entries()) {
  test(
    'ants-of-empire',
    name + ' skirmish',
    ['new skirmish', name, '#tutorial-toggle', 'start battle', 2500],
    /Founding Age|Colony/i,
    ['/art/map-1.webp', '/art/map-2.webp', '/art/map-3.webp', '/art/radar-' + (index + 1) + '.webp'],
  );
}
test(
  'too-close',
  'Solo round with computer drivers',
  ['last truck', '^Teal$', 'start round', 6200, 'hold:w', 1700],
  /\d+:\d{2}[\s\S]*closest/i,
  ['/game.js', '/simulation.js', '/assets/wheel-CyIAZG06.bin', '/assets/land-ground.webp'],
);
// Sits down in the majlis. The first game shows the rules. Then the others arrive, everybody gets five cards, and it is my turn. Without a graphics card that takes a while.
test('kaddab', 'First deal', ['press:.home .spot:nth-child(3)', 900, 'press:.home .go', 900, 'press:.sheet .go', 35000], /Put down (1 to 3 )?(Kings|Queens|Aces)/i, [
  '/folk/camel.bin',
  '/places/majlis.webp',
]);
// Played only online, in ONVO rooms, so here only the first screen can be checked.
test('domino-buddies', 'First screen', [1500, 'How to play', 600, 'key:Escape', 600], /Open the game on ONVO/i);
test('store-clerk', 'Day 1 training', ['#playBtn', 1000, 'hold:w'], /TRAINING\s+\d+\/10/i);
test('archery', 'First battle', ['first battle', 1400, 'key:k', 3300, 'draw'], null, [
  '/assets/arena/arena.glb',
]);
test('bicycle-kicks', 'First touch', [8500, 'click', 'key:Space', 'hold:ArrowRight', 1500], null, [
  '/file.riv',
  '/vendor/rive_threads.wasm',
]);
for (const map of ['Qanat', 'Night Terminal', 'Container Yard', 'Duel Yard', 'Cold Store']) {
  test(
    'special-ops',
    map,
    ['practice with bots', map, 'deploy', '^Play$', 5200, 'hold:w'],
    /PLATES|\bHP\b/i,
  );
}

test(
  'nacre',
  'Solo reef swim',
  ['#commencer', 950, 'hold:z', 'key:f', 650],
  /Dormir/i,
  ['/assets/jeu-ChYnO-Pn.js', '/assets/moteur-DhIiCw-h.js'],
);
test(
  'formica',
  'Forage on the forest floor',
  ['#start', 1000, 'forage', 600],
  /GRAINE TRANSPORTÉE/i,
  ['/assets/ant/worker.glb', '/assets/ant/skin.bin', '/assets/forest_grove.hdr'],
);
for (const [map, name] of [
  ['truongbach', 'Mount Changbai'],
  ['daimac', 'Great Desert'],
  ['lamdu', 'Linyu Pass'],
  ['huyenco', 'Clockwork Hall'],
  ['daohoa', 'Peach Blossom Maze'],
]) {
  const play = ['.lq-solo', 7400, 'key:Space', 'key:q', 1100];
  const entry = map === 'truongbach' ? '/' : '/?game=defence&mod=poe2&lang=en&map=' + map;
  test(
    'dragonsong-siege',
    name + ' solo defense',
    play,
    /Wave 1\s*\/\s*(9|10|12)/i,
    ['/assets/index-C08LgS1x.js', ...(map === 'truongbach' ? ['/truongbach/cinder/minimap.webp'] : [])],
    entry,
  );
}
for (const course of ['Morzine', 'Whistler', 'Fort William', 'Andorre', 'Val di Sole', 'Moab']) {
  test(
    'tramontane',
    course + ' descent',
    // Course names follow the player's language: Andorre in French, Andorra in English.
    ['^' + (course === 'Andorre' ? 'Andorr[ae]' : course), 4500, 'hold:ArrowUp', 800, 'key:Space'],
    /[1-9]\d*\s*km\/h/i,
    ['/models/cockpit.bin', '/models/nature.bin', '/textures/nature.json', '/ciels/soir.webp'],
  );
}

for (const mode of ['Rally', 'Sprint']) {
  test('minus-34', mode + ' as guest', ['#driverSkip', '#choose' + mode, 'drive'],
    mode === 'Sprint' ? /[1-9]\d*\s*\/\s*2500 m/i : /ENDLESS RALLY/i);
}
test(
  'crystal-garden',
  'Grow and record a mineral over seven days',
  ['#updatesDone', '#enter', 800, '朝露', '種を植える', '湧き水', '鉄分', '銅分', 'マンガン', '硫黄', '湧き水', '鉄分', '#skip', 650],
  /1\s*\/\s*47[\s\S]*育成記録[\s\S]*次の種へ/,
  ['/game.js'],
);
test(
  'rainbow-mower',
  'Mow grass and fill the pack in First Mow',
  [800, 'key:Enter', 900, 'hold:w', 'hold:d', 'hold:w'],
  /\b[1-9]\d*%\s+[1-9]\d*\/108\s+Meadow/i,
  ['/assets/index-DtPeltCS.js', '/assets/index-DLQu_D11.css'],
);

for (const [code, title, players] of [
  ['okc', 'Oklahoma City', ['shai-gilgeous-alexander', 'chet-holmgren']],
  ['bos', 'Boston', ['jayson-tatum', 'derrick-white']],
]) {
  test(
    'rim-rush',
    title + ' vs San Antonio',
    ['tip-off', 'hold:d', 450],
    new RegExp(code + '[\\s\\S]*SAS', 'i'),
    [
      '/assets/game.js',
      '/lineups/nba/sas/dylan-harper.js',
      '/lineups/nba/sas/victor-wembanyama.js',
      ...players.map((name) => '/lineups/nba/' + code + '/' + name + '.js'),
    ],
    code === 'okc' ? '/' : '/?team=bos',
  );
}

async function run(browser, item, capture) {
  let preview;
  const { id, scenario, steps, expected, required } = item;
  const start = Date.now(),
    issues = new Set(),
    paths = new Set();
  const { context, origin } = await offline(browser, id, (m) => issues.add(String(m)));
  const p = await context.newPage();
  p.setDefaultTimeout(id === 'formica' ? 60000 : 30000);
  p.on('pageerror', (e) => issues.add(e.message.slice(0, 220)));
  p.on('response', (r) => {
    const u = new URL(r.url());
    if (r.status() >= 400) issues.add(r.status() + ' ' + u.pathname);
    else paths.add(u.pathname);
  });
  p.on('request', (r) => {
    const u = new URL(r.url());
    if (/^https?:$/.test(u.protocol) && u.origin !== origin)
      issues.add('External request to ' + u.hostname);
  });
  await context.exposeBinding('reportPolicy', (_, uri) => issues.add('Blocked by CSP: ' + uri));
  await context.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) =>
      window.reportPolicy(e.blockedURI).catch(() => {}),
    );
  });
  try {
    await p.goto(origin + item.entry, { waitUntil: 'domcontentloaded', timeout: 45000 });
    assert.equal(await p.evaluate(() => navigator.onLine), false);
    for (const step of steps) {
      if (typeof step === 'number') {
        await p.waitForTimeout(step);
        continue;
      }
      if (step === 'tip-off') {
        const prompt = p.getByText(/space for tip-off/i).first();
        await prompt.waitFor();
        await p.waitForTimeout(900);
        await p.keyboard.press('Space', { delay: 120 });
        await prompt.waitFor({ state: 'hidden' });
        await p.waitForFunction(() => Number(document.querySelector('#possession span').textContent) < 12);
      } else if (step === 'drive') {
        await p.locator('#meters').waitFor({ state: 'visible' });
        await p.keyboard.down('ArrowUp');
        try {
          await p.waitForFunction(() =>
            parseInt(document.querySelector('#meters').innerText, 10) >= 20 &&
            Number(document.querySelector('#kmh').innerText) >= 20,
          );
        } finally {
          await p.keyboard.up('ArrowUp');
        }
      } else if (step === 'forage') {
        await p.keyboard.down('w');
        try {
          await p.waitForFunction(() => document.querySelector('#hint')?.textContent.includes('Ramasser'));
        } finally {
          await p.keyboard.up('w');
        }
        await p.keyboard.press('e');
      } else if (step.startsWith('hold:')) {
        const key = step.slice(5);
        await p.keyboard.down(key);
        await p.waitForTimeout(650);
        await p.keyboard.up(key);
      } else if (step.startsWith('key:')) await p.keyboard.press(step.slice(4));
      // A button that never stands still cannot be clicked here, but the keyboard reaches it.
      else if (step.startsWith('press:')) await p.locator(step.slice(6)).first().press('Enter');
      else if (step === 'draw') {
        // Draw and release without moving the mouse and pitching the camera up.
        await p.mouse.down();
        await p.waitForTimeout(850);
        await p.mouse.up();
      } else if (step === 'click') await p.mouse.click(720, 450);
      else if (/^[#.]/.test(step)) await p.locator(step).first().click();
      else
        await p
          .getByRole('button', { name: new RegExp(step, 'i') })
          .first()
          .click();
      await p.waitForTimeout(450);
    }
    if (expected)
      await p.waitForFunction(
        ([s, flags]) => new RegExp(s, flags).test(document.body.innerText),
        [expected.source, expected.flags],
        { timeout: 12000 },
      );
    if (id === 'dragonsong-siege') {
      const place = scenario.replace(' solo defense', '');
      await p.waitForFunction((name) => document.body.innerText.includes(name), place, { timeout: 8000 });
      const map = p.locator('.pass-map-open').first();
      if (await map.isVisible()) {
        await map.click();
        await p.locator('.pass-sheet canvas').first().waitFor({ state: 'visible', timeout: 5000 });
        assert.ok(await p.locator('.pass-sheet canvas').first().evaluate((canvas) => {
          const rgba = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
          return rgba.some((v, i) => i % 4 === 3 && v > 0);
        }), 'Empty map terrain');
        await p.locator('.pass-sheet').first().click();
        await p.waitForTimeout(550);
      }
    }
    if (id === 'rim-rush') {
      // A canvas can be visible while the match is still waiting for player files.
      await p.waitForFunction(() =>
        Array.from(document.querySelectorAll('#scores .tally strong')).some((el) => Number(el.textContent) > 0),
      );
      await p.getByRole('button', { name: /^Pause game$/i }).click();
      await p.getByRole('button', { name: /^Resume$/i }).click();
      await p.waitForTimeout(1200);
    }
    if (id === 'archery')
      await p.getByRole('button', { name: /pause/i }).first().waitFor({ timeout: 6000 });
    const state = await p.evaluate(() => ({
      online: navigator.onLine,
      broken: [...document.images]
        .filter((x) => x.currentSrc && x.complete && !x.naturalWidth && x.getClientRects().length)
        .map((x) => x.currentSrc.slice(0, 120)),
      canvas: [...document.querySelectorAll('canvas')].some(
        (c) => c.width > 200 && c.height > 100 && c.getClientRects().length,
      ),
    }));
    assert.equal(state.online, false);
    assert.deepEqual(state.broken, []);
    if (!state.canvas && id !== 'ants-of-empire') throw Error('No rendered game canvas');
    for (const path of required) assert.ok(paths.has(path), 'Not loaded: ' + path);
    if (id === 'bicycle-kicks') assert.ok((await p.screenshot()).length > 75000, 'Blank Rive screen');
    if (capture) preview = await p.screenshot({ type: 'jpeg', quality: 86 });
  } catch (e) {
    issues.add(e.message.split('\n')[0].slice(0, 240));
    if (process.env.DEBUG_GAMES)
      console.error(
        await p
          .locator('body')
          .innerText({ timeout: 1800 })
          .then((t) => t.slice(0, 330))
          .catch(() => ''),
      );
  } finally {
    await context.close();
  }
  if (preview && !issues.size) {
    const folder = resolve(root, 'screenshots');
    await mkdir(folder, { recursive: true });
    await writeFile(resolve(folder, id + '.jpg'), preview);
  }
  return {
    id,
    scenario,
    files: paths.size,
    seconds: Math.round((Date.now() - start) / 100) / 10,
    issues: [...issues],
  };
}

export async function validate(ids = [], { screenshots = false } = {}) {
  const enabled = new Set(ids.length ? ids : Object.keys(games));
  const previews = new Set();
  for (const id of enabled) {
    assert.ok(Object.hasOwn(games, id), 'Unknown game ' + id);
    const scenarios = routes.filter((r) => r.id === id);
    assert.ok(scenarios.length, 'No test case for ' + id);
    if (screenshots) {
      const name = games[id].previewScenario;
      const preview = name ? scenarios.find((item) => item.scenario === name) : scenarios[0];
      assert.ok(preview, 'Unknown preview scenario for ' + id + ' · ' + name);
      previews.add(preview);
    }
  }
  const browser = await launch({ offline: true });
  const results = [];
  const selected = routes.filter((t) => enabled.has(t.id));
  try {
    for (const item of selected) {
      const result = await run(browser, item, previews.has(item));
      results.push(result);
      console.log(
        result.issues.length ? 'FAIL' : 'PASS',
        result.id,
        result.scenario,
        result.files + ' paths',
        result.seconds + 's',
        result.issues.join(' · '),
      );
    }
  } finally {
    await browser.close();
  }
  const dir = resolve(root, 'reports');
  await mkdir(dir, { recursive: true });
  await writeFile(
    resolve(dir, ids.length ? 'subset-' + ids.join('-') + '.json' : 'all.json'),
    JSON.stringify(results, null, 2) + '\n',
  );
  if (results.some((t) => t.issues.length)) process.exitCode = 1;
}
