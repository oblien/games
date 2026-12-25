// Child process of lab.mjs. Real ONVO player, room worker and encrypted game archive, all on loopback.
import { createServer } from 'node:https';
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const config = JSON.parse(process.env.LAB_CONFIG!);
const from = (path: string) => import(pathToFileURL(join(config.repo, path)).href);
const { startLab } = await from('apps/api/scripts/room-lab.ts');
const { renderPlayer } = await from('packages/onvo/preview.mjs');
const { packGame, gameFolder } = await from('packages/onvo/dist/upload.js');

const manifest = JSON.parse(readFileSync(config.manifest, 'utf8'));
const dir = join(tmpdir(), 'onvo-testkit');
mkdirSync(dir, { recursive: true });
let cdn, archive, bundle, packed;
if (config.files.length === 1 && config.files[0].path === 'game.js') bundle = readFileSync(config.files[0].file, 'utf8');
else {
  const files = gameFolder(config.files.map((f: any) => ({ path: f.path, data: new Blob([readFileSync(f.file)]) })));
  const { blob, key, declaration } = await packGame(files);
  packed = join(dir, 'pack-' + process.pid + '.zip');
  writeFileSync(packed, new Uint8Array(await blob.arrayBuffer()));
  const cert = join(dir, 'cert.pem'), pem = join(dir, 'key.pem');
  if (!existsSync(cert) || !existsSync(pem) || Date.now() - statSync(cert).mtimeMs > 20 * 86400e3)
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '30', '-subj', '/CN=cdn.onvo.me', '-keyout', pem, '-out', cert], { stdio: 'ignore' });
  cdn = createServer({ key: readFileSync(pem), cert: readFileSync(cert) }, (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.url !== '/game.zip') return void res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Length': blob.size });
    createReadStream(packed!).pipe(res);
  });
  await new Promise<void>((r) => cdn.listen(0, '127.0.0.1', r));
  const { key_sha256, ...rest } = declaration;
  archive = { ...rest, key, url: 'https://cdn.onvo.me/game.zip' };
}
// No release version: the loopback fixture only accepts guests of an unversioned game.
const game = { guests: true, online: true, ...manifest };
const pages = new Map<string, string>();
pages.set(manifest.game, await renderPlayer(game, { bundle, archive, logo: '/logo.svg' }));
pages.set(manifest.game + '-solo', await renderPlayer(game, { bundle, archive, logo: '/logo.svg', locale: 'en' }));
let lab: any;
for (let tries = 1; !lab; tries++)
  try {
    lab = await startLab({ pages, tier: config.tier, workers: 1, graceMs: config.graceMs });
  } catch (error: any) {
    // ONVO gives a room worker 12 seconds to start. A computer shared by many teams can need longer.
    if (tries >= 4 || !/startup timed out/.test(String(error?.message))) throw error;
    console.error('[lab] the room worker did not start in time on this busy computer, trying again');
  }
process.send!({ origin: lab.origin, cdnPort: cdn ? (cdn.address() as any).port : null, game: manifest.game });
let closing = false;
async function close() {
  if (closing) return;
  closing = true;
  setTimeout(() => process.exit(0), 1500).unref();
  cdn?.close();
  cdn?.closeAllConnections();
  try {
    if (packed) (await import('node:fs')).unlinkSync(packed);
  } catch {}
  await lab.close().catch(() => {});
  process.exit(0);
}
process.on('message', async (m: any) => {
  if (m === 'close') return close();
  if (m === 'metrics') process.send!({ metrics: await lab.metrics() });
});
process.on('disconnect', close);
process.on('SIGTERM', close);
