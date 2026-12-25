// Makes the folder that can be uploaded to ONVO, and checks ONVO's limits.
// It only copies files on this computer. It does not connect to anything.
// Run from the repository folder: node games/ants-of-empire/onvo/pack.mjs
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)),
  game = resolve(here, '..');
export const upload = join(here, 'upload');
const LIMITS = { files: 256, bytes: 250 * 1024 * 1024 };
// The guide, the tests and the offline launcher stay at home.
const parts = ['index.html', 'mark.svg', 'art', 'assets', 'audio', 'forest'];

const license = `Ants of Empire uses three.js (https://threejs.org), under the MIT License.

Copyright (c) 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
`;

export async function pack() {
  await rm(upload, { recursive: true, force: true });
  await mkdir(upload, { recursive: true });
  // Every browser that can run the game reads .woff2, so the old .woff copies stay behind.
  for (const part of parts)
    await cp(join(game, part), join(upload, part), { recursive: true, filter: (f) => !['.woff', '.py'].includes(extname(f)) && !f.includes('__pycache__') });
  await writeFile(join(upload, 'LICENSE-three.txt'), license);
  const files = (await readdir(upload, { recursive: true, withFileTypes: true }))
    .filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name));
  const problems = [];
  let bytes = 0;
  for (const file of files) {
    const name = relative(upload, file).split(sep).join('/');
    if (name.endsWith('.css')) {
      const css = await readFile(file, 'utf8');
      await writeFile(file, css.replace(/,\s*url\([^)]*\.woff\)\s*format\('woff'\)/g, ''));
    }
    bytes += (await stat(file)).size;
    if (!/\.(html|js|css)$/.test(name) || name.includes('three-')) continue;
    const text = await readFile(file, 'utf8');
    for (const [found] of text.matchAll(/["'`(]\/(art|assets|audio|forest|mark)[^"'`)]*/g))
      problems.push(name + ': address must not start with a slash: ' + found.slice(1));
    for (const [found] of text.matchAll(/https?:\/\/(?!www\.w3\.org\/)[^"'`\s)]+/g))
      problems.push(name + ': ONVO blocks other sites: ' + found);
    if (name.endsWith('.css'))
      for (const [, url] of text.matchAll(/url\(["']?(?!data:|#)([^"')]+)/g))
        await stat(resolve(dirname(file), url)).catch(() => problems.push(name + ': missing ' + url));
  }
  if (files.length > LIMITS.files) problems.push(files.length + ' files, the limit is ' + LIMITS.files);
  if (bytes > LIMITS.bytes) problems.push(bytes + ' bytes, the limit is ' + LIMITS.bytes);
  return { files: files.length, bytes, problems };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { files, bytes, problems } = await pack();
  console.log(`${upload}\n${files} files, ${bytes} bytes`);
  if (problems.length) (console.error(problems.join('\n')), (process.exitCode = 1));
}
