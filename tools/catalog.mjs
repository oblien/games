import assert from 'node:assert/strict';
import { constants } from 'node:fs';
import { access, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const catalog = join(root, 'catalog.json');
const readme = join(root, 'README.md');
const games = JSON.parse(await readFile(catalog, 'utf8'));
const [action, ...args] = process.argv.slice(2);
const labels = {
  offline: { untested: 'Untested', 'needs-work': 'Needs work', ready: '🟢 Ready' },
  release: {
    unconfirmed: 'Unconfirmed',
    unpublished: 'Unpublished',
    'in-review': 'In review',
    ready: 'Ready to publish',
    published: 'Published',
    retired: 'Retired',
  },
  online: {
    'not-started': 'Not started',
    'not-planned': 'Not planned',
    'in-progress': 'In progress',
    testing: 'Testing',
    live: '🟢 Live',
  },
};

function validate(id, game) {
  assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) && !/^\d+$/.test(id), 'Invalid game ID ' + id);
  assert(
    typeof game.title === 'string' && game.title.trim() && !/[\r\n]/.test(game.title),
    'Missing or invalid title for ' + id,
  );
  for (const [field, choices] of Object.entries(labels)) {
    assert(
      Object.hasOwn(choices, game[field]),
      id + ' has invalid ' + field + ' status. Choose ' + Object.keys(choices).join(', '),
    );
  }
  for (const raw of [game.source, game.publishedUrl]) {
    if (raw == null) continue;
    const url = new URL(raw);
    assert(/^https?:$/.test(url.protocol) && !url.username && !url.password, 'Invalid URL for ' + id);
  }
  if (game.publishedUrl)
    assert(game.release === 'published', 'Only a published game can have a publishedUrl · ' + id);
}

function escape(value) {
  return value.replace(/[&<>"|`\[\]*_~\\]/g, (c) => '&#' + c.charCodeAt(0) + ';');
}

async function add(id, title, source) {
  assert(
    args.length === 2 || args.length === 3,
    'Usage: node tools/catalog.mjs add <game-id> "Title" [source-url]',
  );
  assert(!Object.hasOwn(games, id), 'Already registered · ' + id);
  const entry = { title, source, offline: 'untested', release: 'unconfirmed', online: 'not-started' };
  validate(id, entry);
  const dir = join(root, 'games', id);
  assert((await stat(join(dir, 'index.html'))).isFile(), 'Create the game directory with index.html first');
  const launcher = join(dir, 'Open Offline.command');
  const body = '#!/bin/sh\nset -eu\ncd "$(dirname "$0")/../.."\nexec ./Play.command ' + id + '\n';
  try {
    await writeFile(launcher, body, { flag: 'wx', mode: 0o755 });
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    assert.equal(await readFile(launcher, 'utf8'), body, 'An existing launcher refers to a different game');
  }
  games[id] = entry;
}

async function checkGamePage(dir, id) {
  const html = await readFile(join(dir, 'index.html'), 'utf8');
  const head = html.split(/<\/head\s*>/i, 1)[0].replace(/<!--[\s\S]*?-->/g, '');
  const promotion = /<meta\s[^>]*\b(?:name|property)\s*=\s*["']?(?:og|twitter|agent):/i;
  assert(!promotion.test(head), 'Review hosting or social metadata · ' + id);
  const appDir = await stat(join(dir, '__mb', 'app')).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
  assert(!appDir?.isDirectory(), 'Review hosting files in __mb/app · ' + id);
}

async function generate() {
  assert(!action || action === '--check' || action === 'add', 'Use --check, add, or no arguments');
  if (action === 'add') await add(...args);
  const items = Object.entries(games).sort(([, a], [, b]) =>
    a.title.localeCompare(b.title, 'en', { numeric: true }),
  );
  const total = (field, value) => items.filter(([, g]) => g[field] === value).length;
  const lines = [
    '<!-- catalog:start -->',
    '**' +
      items.length +
      ' games** · ' +
      total('offline', 'ready') +
      ' ready offline · ' +
      total('release', 'published') +
      ' confirmed releases · ' +
      total('online', 'live') +
      ' live online',
    '',
    '| Gameplay | Game | Offline | Oblien release | Online |',
    '| :--- | :--- | :--- | :--- | :--- |',
  ];
  const images = new Set(
    (await readdir(join(root, 'screenshots'))).filter((name) => name.endsWith('.jpg')),
  );
  for (const [id, game] of items) {
    validate(id, game);
    const dir = join(root, 'games', id);
    assert((await stat(join(dir, 'index.html'))).isFile(), 'Missing index.html · ' + id);
    await access(join(dir, 'Open Offline.command'), constants.X_OK);
    if (action === '--check') await checkGamePage(dir, id);
    const name = escape(game.title);
    const path = 'screenshots/' + id + '.jpg';
    let preview = 'Pending';
    if (images.delete(id + '.jpg')) {
      const data = await readFile(join(root, path));
      assert(
        data.length > 4 && data.readUInt16BE(0) === 0xffd8 && data.readUInt16BE(data.length - 2) === 0xffd9,
        'Invalid JPEG · ' + path,
      );
      preview =
        '<a href="' + path + '"><img src="' + path + '" width="192" alt="' + name + ' gameplay"></a>';
    } else {
      assert(game.offline !== 'ready' && game.release !== 'published', 'Missing screenshot · ' + id);
    }
    const title = '<a href="games/' + id + '"><strong>' + name + '</strong></a><br><code>' + id + '</code>';
    let release = labels.release[game.release];
    if (game.publishedUrl)
      release = '<a href="' + escape(new URL(game.publishedUrl).href) + '">' + release + '</a>';
    lines.push(
      '| ' +
        [preview, title, labels.offline[game.offline], release, labels.online[game.online]].join(' | ') +
        ' |',
    );
  }
  assert(!images.size, 'Unregistered screenshots · ' + [...images].join(', '));
  if (action === '--check') {
    for (const entry of await readdir(join(root, 'games'), { withFileTypes: true })) {
      if (entry.isDirectory() && !entry.name.startsWith('.'))
        assert(Object.hasOwn(games, entry.name), 'Unregistered game · ' + entry.name);
    }
  }
  lines.push('<!-- catalog:end -->');
  const current = await readFile(readme, 'utf8');
  const block = /<!-- catalog:start -->[\s\S]*?<!-- catalog:end -->/;
  assert(block.test(current), 'Missing catalog markers in README.md');
  const next = current.replace(block, () => lines.join('\n'));
  if (action === '--check')
    assert(next === current, 'README.md needs an update. Run node tools/catalog.mjs');
  else {
    if (action === 'add') await writeFile(catalog, JSON.stringify(games, null, 2) + '\n');
    if (next !== current) await writeFile(readme, next);
  }
  console.log(items.length + ' games · catalog ' + (action === '--check' ? 'checked' : 'updated'));
}
generate().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
