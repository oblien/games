import { createHash } from 'node:crypto';
import { access, readFile, readdir } from 'node:fs/promises';
import { constants } from 'node:fs';
import { resolve } from 'node:path';
import { launch } from './browser.mjs';
import { root, games, serve, offline } from './site.mjs';

const digest = (body) => createHash('sha256').update(body).digest('hex');

// Decode each image and font without starting any game or loading a remote page.
async function checkMedia(byGame, issues) {
  const browser = await launch({ offline: true });
  let checked = 0;
  try {
    for (const [id, files] of byGame) {
      if (!files.length) continue;
      const { context, origin } = await offline(browser, id, (msg) => issues.push(id + ' ' + msg));
      try {
        const page = await context.newPage();
        const sandbox = origin + '/__offline_asset_check__';
        await page.route(sandbox, (r) =>
          r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Local checks</title>' }),
        );
        await page.goto(sandbox);
        const bad = await page.evaluate(async (names) => {
          const failed = [];
          for (const name of names) {
            // Playwright drops requests ending in /favicon.ico before routing.
            const uri =
              '/' +
              name.split('/').map(encodeURIComponent).join('/') +
              (name.endsWith('favicon.ico') ? '?v=1' : '');
            try {
              if (/\.woff2?$/i.test(name)) {
                const font = new FontFace('verify', 'url("' + uri + '")');
                await font.load();
              } else {
                const img = new Image();
                img.src = uri;
                await img.decode();
                if (!img.naturalWidth) throw Error('Invalid image width');
              }
            } catch (e) {
              failed.push(name + ' ' + e.message);
            }
          }
          return failed;
        }, files);
        issues.push(...bad.map((message) => id + '/' + message));
        checked += files.length;
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log('Checked', checked, 'images and fonts in offline Chromium');
}

export async function verify() {
  const sums = new Map();
  for (const line of (await readFile(resolve(root, 'games.sha256'), 'utf8')).trimEnd().split('\n')) {
    if (!/^[0-9a-f]{64}  games\//.test(line)) throw Error('Invalid checksum entry');
    sums.set(line.slice(66), line.slice(0, 64));
  }
  const issues = [];
  const media = new Map();
  let files = 0,
    served = 0,
    bytes = 0;
  for (const id of Object.keys(games)) {
    media.set(id, []);
    const folder = resolve(root, 'games', id);
    const site = await serve(id);
    const before = issues.length;
    let count = 0;
    try {
      const entries = await readdir(folder, { recursive: true, withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isFile() || entry.name === '.DS_Store') continue;
        const filename = resolve(entry.parentPath, entry.name);
        const relative = filename.slice(folder.length + 1);
        const name = 'games/' + id + '/' + relative;
        try {
          const data = await readFile(filename);
          const sha = digest(data);
          if (sums.get(name) !== sha) issues.push(name + (sums.has(name) ? ' changed' : ' added'));
          sums.delete(name);
          files++;
          bytes += data.length;
          if (relative === 'Open Offline.command') {
            await access(filename, constants.X_OK);
            continue;
          }
          if (
            /\.(webp|png|svg|jpe?g|woff2?|ico|gif)$/i.test(relative) ||
            (id === 'bicycle-kicks' && relative === 'card')
          )
            media.get(id).push(relative);
          const url = site.origin + '/' + relative.split('/').map(encodeURIComponent).join('/');
          const res = await fetch(url, { redirect: 'error' });
          if (res.status !== 200 || sha !== digest(Buffer.from(await res.arrayBuffer()))) {
            throw Error('local response differs from disk, HTTP ' + res.status);
          }
          served++;
          count++;
        } catch (error) {
          issues.push(name + ' ' + error.message);
        }
      }
    } finally {
      site.close();
    }
    console.log(issues.length === before ? 'Checked' : 'Review', id, count, 'local web files');
  }
  for (const file of sums.keys()) issues.push(file + ' missing');
  await checkMedia(media, issues);
  for (const issue of issues) console.error(issue);
  console.log(files, 'files,', served, 'local web responses,', bytes, 'bytes,', issues.length, 'issues');
  if (issues.length) process.exitCode = 1;
}
