import { createInterface } from 'node:readline/promises';
import { games, serve, offline } from './site.mjs';
import { launch } from './browser.mjs';

const args = process.argv.slice(2);
const all = Object.keys(games);
if (args.includes('--verify')) {
  const { verify } = await import('./verify.mjs');
  await verify();
} else if (args.includes('--test') || args.includes('--screenshots')) {
  const { validate } = await import('./validate.mjs');
  await validate(
    args.filter((s) => !s.startsWith('--')),
    { screenshots: args.includes('--screenshots') },
  );
} else {
  let id = args.find((s) => !s.startsWith('--'));
  if (!id || args.includes('--list')) {
    console.log('\n  Offline games\n');
    all.forEach((key, i) =>
      console.log(String(i + 1).padStart(4) + '  ' + games[key].title.padEnd(29) + key),
    );
    if (args.includes('--list')) process.exit(0);
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    try {
      id = (await rl.question('\nChoose a game number or folder name > ')).trim();
    } finally {
      rl.close();
    }
    if (!id) process.exit(0);
  }
  if (/^\d+$/.test(id)) id = all[Number(id) - 1];
  if (!Object.hasOwn(games, id)) throw Error('Unknown game. Use --list to see all games.');
  console.log('Opening ' + games[id].title + ' · edit games/' + id + '/ and reload to see changes.');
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
