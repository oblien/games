// Check UI placement alone for many sizes, including all Dragon powers,
// without wading through a full 3D round at each resolution.
import { chromium } from 'playwright';
import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir = process.env.ONVO_GAME_CAPTURES;
if (dir) await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 980, height: 590 } });
const sizes = [
  [320, 568],
  [360, 640],
  [360, 740],
  [375, 667],
  [375, 812],
  [375, 812, 0, 34],
  [390, 844],
  [390, 844, 0, 34],
  [393, 852],
  [393, 852, 0, 34],
  [412, 860],
  [430, 932],
  [480, 800],
  [540, 720],
  [600, 800],
  [768, 1024],
  [820, 1180],
  [900, 1080],
  [912, 1368],
  [1024, 1366],
  [568, 320],
  [640, 360],
  [667, 375],
  [740, 360],
  [740, 360, 32, 18],
  [780, 360],
  [812, 375],
  [812, 375, 44, 21],
  [844, 390],
  [844, 390, 47, 21],
  [852, 393, 59, 21],
  [932, 430],
  [932, 430, 59, 21],
  [960, 480],
  [1024, 600],
  [1024, 768],
  [1180, 820],
  [1366, 1024],
  [720, 480],
  [800, 600],
  [920, 545],
  [980, 590],
  [1152, 648],
  [1280, 720],
  [1366, 768],
  [1440, 810],
  [1512, 982],
  [1680, 1050],
  [1920, 1080],
  [2560, 1440],
  [3440, 1440],
];
const script = await build({
  entryPoints: ['mosslight/royale/interface.js'],
  format: 'iife',
  globalName: 'ui',
  bundle: true,
  target: 'es2022',
  write: false,
  loader: { '.css': 'text', '.webp': 'dataurl', '.woff2': 'dataurl' },
});
const data = [];
try {
  await page.setContent('<!DOCTYPE html><body><div id="battleGame" style="--onvo-top:52px"></div></body>');
  await page.addScriptTag({ content: script.outputFiles[0].text });
  await page.evaluate(async () => {
    const r = document.querySelector('#battleGame').attachShadow({ mode: 'open' });
    const { ui } = window;
    r.innerHTML = ui.markup(true);
    const $ = (id) => r.getElementById(id);
    $('modeInfo').textContent = 'Battle royale  ·  12 rangers';
    $('objective').textContent =
      'Choose one of 18 districts. Find a dragon egg, outrun the storm and be the last ranger standing.';
    $('arena').setAttribute('aria-pressed', 'true');
    $('alive').textContent = '12';
    $('dropClock').textContent = 'Drop in 7s';
    $('dropHelp').textContent = 'Tap a district on the map. Your parachute opens automatically.';
    $('dropName').textContent = 'Blossom Bay';
    $('kills').textContent = '3';
    $('energy').hidden = $('blade').hidden = $('powers').hidden = false;
    $('life').lastElementChild.textContent = '100';
    $('shield').lastElementChild.textContent = '35';
    $('energy').lastElementChild.textContent = '85';
    $('bossName').textContent = 'Cinder';
    $('bossStep').textContent = 'Fury';
    $('bossHP').textContent = '230 / 405';
    $('bossLife').firstElementChild.style.width = '65%';
    $('bossLife').firstElementChild.style.background = '#ff8257';
    $('countdown').lastElementChild.textContent = 'STORM 0:21';
    $('partnerName').textContent = 'Brook';
    $('partnerRange').textContent = 'Rescuing';
    $('partner').hidden = $('bossBar').hidden = false;
    $('feed').innerHTML = '<div>Brook ' + ui.icon('gun') + ' Oat</div>';
    $('track').lastElementChild.textContent = 'Locked';
    $('ride').lastElementChild.textContent = 'Ride';
    $('cycleDragon').lastElementChild.textContent = 'Cinder';
    $('weapon').innerHTML =
      ui.silhouette(0) + '<div>Ember AR<span>Auto</span></div><strong>30</strong><small>/ 90</small>';
    $('pickup').innerHTML = ui.icon('hp') + ' Rescue teammate <b>20s</b>';
    $('pickup').hidden = false;
    $('ribbon').textContent = 'Dodge · 1.4s';
    await document.fonts.ready;
    window.mode = (mode, touch) => {
      $('front').hidden = mode !== 'home';
      $('deployment').hidden = mode !== 'drop';
      $('battle').hidden = $('hud').hidden = mode !== 'battle';
      $('shell').classList.toggle('touch', touch);
    };
    window.inspect = (mode, safeTop, side, bottom) => {
      const w = innerWidth,
        h = innerHeight;
      const style = r.host.style;
      style.setProperty('--onvo-top', safeTop + 'px');
      style.setProperty('--onvo-right', side + 'px');
      style.setProperty('--onvo-bottom', bottom + 'px');
      const elements = (
        mode === 'drop'
          ? 'dropMap dropName dropClock prevSite nextSite dropHelp jumpNow dropProgress'
          : mode === 'home'
            ? 'brand modeTitle modeSub setting objective arena hunt verdant solo paired friends classic atlas armory help difficulty mute'
            : 'counters partner feed compass bossBar ribbon expand countdown wall bloom ride cycleDragon track pad shoot ads hop kneel pickup energy life shield heal blade frag weapon reload'
      ).split(' ');
      const row = new Map();
      const bugs = [];
      for (const id of elements) {
        const el = $(id),
          r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (
          r.left < side - 2 ||
          r.right > w - side + 2 ||
          r.top < safeTop - 10 ||
          r.bottom > h - bottom + 3
        )
          bugs.push(id + ' edge');
        if (el.scrollWidth > el.clientWidth + 3 && el.clientWidth && !['feed', 'weapon'].includes(id))
          bugs.push(id + ' clipped');
        for (const [key, q] of row) {
          const overlapX = Math.min(q.right, r.right) - Math.max(q.left, r.left),
            overlapY = Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top);
          if (overlapX > 5 && overlapY > 3 && !(id === 'modeSub' && key === 'modeTitle'))
            bugs.push(key + '+' + id);
        }
        row.set(id, r);
      }
      return {
        bugs,
        rects: Object.fromEntries(
          [...row].map(([k, r]) => [k, [r.x, r.y, r.width, r.height].map(Math.round)]),
        ),
      };
    };
  });
  const pics = !!dir;
  for (const [width, height, side = 0, bottom = 0] of sizes) {
    const touch = width < 720 || width < height || height < 514 || [1024, 1180].includes(width);
    const key = width + 'x' + height + (bottom ? '-safe' : '');
    await page.setViewportSize({ width, height });
    for (const mode of ['home', 'battle', 'drop']) {
      await page.evaluate(([m, t]) => window.mode(m, t), [mode, touch]);
      for (const top of [52, 74]) {
        const row = await page.evaluate((args) => window.inspect(...args), [mode, top, side, bottom]);
        data.push({ key, width, height, touch, mode, top, side, bottom, ...row });
        if (row.bugs.length && top === 52) console.log(key, mode, row.bugs.join(' '));
        if (
          pics &&
          top === 52 &&
          [
            '320x568',
            '360x640',
            '390x844',
            '390x844-safe',
            '540x720',
            '768x1024',
            '568x320',
            '844x390',
            '844x390-safe',
            '740x360-safe',
            '1024x600',
            '1152x648',
            '1366x768',
          ].includes(key)
        ) {
          await page.screenshot({ path: dir + '/' + key + '-' + mode + '.jpg', quality: 90 });
        }
      }
    }
  }
  if (dir) await writeFile(dir + '/layout.json', JSON.stringify(data));
  const failures = data
    .filter((row) => row.bugs.length)
    .map(({ key, mode, top, bugs }) => ({ key, mode, top, bugs }));
  assert.deepEqual(failures, []);
  console.log(
    data.length,
    'menu, drop and combat layouts checked at',
    sizes.length,
    'sizes. All controls fit.',
  );
} finally {
  await browser.close();
}
