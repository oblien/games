import { gameFolder, groupGames } from './library.mjs';
import { createInterface } from 'node:readline/promises';
import { games, serve, offline } from './site.mjs';
import { launch } from './browser.mjs';

const args = process.argv.slice(2);
const groups = groupGames(games);
const all = [...groups.keys()];

async function choose(prompt) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(prompt)).trim();
  } finally {
    rl.close();
  }
}

if (args.includes('--lotr-map')) {
  const { openAtlas } = await import('./atlas.mjs');
  await openAtlas(args.includes('--test'));
} else if (args.includes('--verify')) {
  const { verify } = await import('./verify.mjs');
  await verify();
} else if (args.includes('--test') || args.includes('--screenshots')) {
  const { validate } = await import('./validate.mjs');
  const ids = args.filter((s) => !s.startsWith('--')).flatMap((s) => groups.get(s)?.ids ?? [s]);
  await validate(ids, { screenshots: args.includes('--screenshots') });
} else {
  let id = args.find((s) => !s.startsWith('--'));
  if (!id || args.includes('--list')) {
    console.log('\n  Offline games\n');
    all.forEach((key, i) => {
      const { title, ids } = groups.get(key);
      const choices = ids.length > 1 ? '  (' + ids.join(', ') + ')' : '';
      console.log(String(i + 1).padStart(4) + '  ' + title.padEnd(29) + key + choices);
    });
    if (args.includes('--list')) process.exit(0);
    id = await choose('\nChoose a game number or ID > ');
    if (!id) process.exit(0);
  }
  if (/^\d+$/.test(id)) id = all[Number(id) - 1];
  const group = groups.get(id);
  if (group?.ids.length === 1) id = group.ids[0];
  else if (group) {
    group.ids.forEach((key, i) => console.log('  ' + (i + 1) + '  ' + games[key].title));
    const choice = (await choose('Choose an edition > ')).toLowerCase();
    if (!choice) process.exit(0);
    id = /^\d+$/.test(choice)
      ? group.ids[Number(choice) - 1]
      : group.ids.find((key) => key === choice || key === id + '-' + choice);
  }
  if (!Object.hasOwn(games, id)) throw Error('Unknown game. Use --list to see all games.');
  console.log('Opening ' + games[id].title + ' · edit games/' + gameFolder(id, games[id]) + '/ and reload to see changes.');
  if (args.includes('--serve')) {
    const site = await serve(id);
    console.log('Local preview ' + site.origin + '/ · Press Control+C to close');
    process.once('SIGINT', site.close);
    process.once('SIGTERM', site.close);
  } else {
    const browser = await launch({ headless: false, offline: true });
    try {
      const { context, origin } = await offline(browser, id, console.warn, null);
      const page = await context.newPage();
      page.on('close', () => browser.close().catch(() => {}));
      page.on('pageerror', (e) => console.error(e.message));
      for (let n = 0; ; n++) {
        try {
          const response = await page.goto(origin, { waitUntil: 'domcontentloaded', timeout: 45000 });
          if (!response?.ok()) throw Error('Failed to open index.html');
          break;
        } catch (e) {
          if (n >= 2 || !/interrupted.*about:blank/i.test(e.message)) throw e;
          await page.waitForTimeout(250);
        }
      }
      console.log('Offline browser · ' + origin + '/ · Close the game window to exit.');
    } catch (error) {
      await browser.close();
      throw error;
    }
  }
}
