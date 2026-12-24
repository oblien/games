import { createHash } from 'node:crypto';
import { access, readFile, readdir } from 'node:fs/promises';
import { constants } from 'node:fs';
import { resolve } from 'node:path';
import { root, games, serve } from './site.mjs';

const digest = (body) => createHash('sha256').update(body).digest('hex');

export async function verify() {
  const sums = new Map();
  for (const line of (await readFile(resolve(root, 'games.sha256'), 'utf8')).trimEnd().split('\n')) {
    if (!/^[0-9a-f]{64}  games\//.test(line)) throw Error('Invalid checksum entry');
    sums.set(line.slice(66), line.slice(0, 64));
  }
  const issues = [];
  let files = 0,
    served = 0,
    bytes = 0;
  for (const id of Object.keys(games)) {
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
  for (const issue of issues) console.error(issue);
  console.log(files, 'files,', served, 'local web responses,', bytes, 'bytes,', issues.length, 'issues');
  if (issues.length) process.exitCode = 1;
}
