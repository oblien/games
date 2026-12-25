// Operator-side only. No account credentials or platform code enter game.js.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPlatform } from 'onvo';
import { builtFiles, listing } from './listings.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2);
const id = resolve('.') === resolve(root) ? args.shift() : basename(process.cwd());
const entry = listing(id);
const { game, ...fields } = entry.manifest;
if (game !== id) throw Error('Manifest ID must match its folder');
const [command, ...input] = args;
const { ONVO_ENDPOINT: endpoint, ONVO_ACCESS_TOKEN: token } = process.env;
if (!endpoint || !token)
  throw Error('Set ONVO_ENDPOINT including /v3 and provide ONVO_ACCESS_TOKEN to this process');
const api = createPlatform({ endpoint, getAccessToken: () => token });
const hash = (text) => createHash('sha256').update(text).digest('hex');
const print = (data) => console.log(JSON.stringify(data, null, 2));
const version = Number(input[0]);

async function checked(version, digest) {
  if (!Number.isSafeInteger(version) || version < 1 || !/^[0-9a-f]{64}$/.test(digest ?? ''))
    throw Error('Supply the version number and the full SHA-256 printed at staging');
  const release = await api.preview(game, version);
  if (
    release.game !== game ||
    release.version !== version ||
    release.sha256 !== digest ||
    !release.archive || hash(JSON.stringify(release.archive)) !== digest
  )
    throw Error('The stored build does not match the selected release');
}

async function run() {
  switch (command) {
    case 'register':
      return api.register({ game, ...fields });
    case 'draft':
      return api.draft(game);
    case 'update': {
      const current = await api.draft(game);
      return api.update(game, { ...fields, expected_update: current.updated_at });
    }
    case 'images': {
      // The first file is the cover. Replace the full gallery in one revision.
      const current = await api.draft(game);
      const paths = input.length ? input : [join(entry.dir, entry.dist, 'cover.jpg')];
      if (paths.length > 8) throw Error('Pass up to eight image paths');
      const files = await Promise.all(
        paths.map(async (path) => {
          const type = {
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.webp': 'image/webp',
            '.png': 'image/png',
          }[extname(path).toLowerCase()];
          if (!type) throw Error('Use JPEG, WebP or PNG');
          const image = new Blob([await readFile(path)], { type });
          if (!image.size || image.size > 6 * 1024 * 1024) throw Error('Images must be at most 6 MiB');
          return { image, name: basename(path) };
        }),
      );
      const image_ids = [];
      for (const { image, name } of files) image_ids.push((await api.uploadImage(image, name)).file_id);
      const result = await api.update(game, { image_ids, expected_update: current.updated_at });
      return { game, images: result.images.length };
    }
    case 'stage': {
      // One game.js, or index.html with its files. Both use the same encrypted upload.
      const files = await Promise.all(
        builtFiles(entry).map(async ({ path, file }) => ({ path, data: new Blob([await readFile(file)]) })),
      );
      const build = await api.stageFiles(game, files);
      await checked(build.version, build.sha256);
      return {
        game,
        version: build.version,
        sha256: build.sha256,
        preview: '/games/' + game + '/preview/' + build.version,
      };
    }
    case 'versions':
      return api.versions(game, { limit: 50, offset: Number(input[0] ?? 0) });
    case 'impact':
      return api.impact(game);
    case 'review': {
      if (!Number.isSafeInteger(version) || version < 1) throw Error('Supply the staged version number');
      return api.review(game, version);
    }
    case 'link': {
      await checked(version, input[1]);
      const link = await api.goLive(game, version);
      if (link.version !== version) throw Error('Unexpected link version');
      return { game, version, path: '/games/share/' + link.id, guests: link.guests };
    }
    case 'publish': {
      await checked(version, input[1]);
      const impact = await api.impact(game);
      const reload = input[2] === '--reload-from';
      if (input.length !== 2 && !(reload && input.length === 4 && /^[1-9][0-9]*$/.test(input[3])))
        throw Error('To restart players, pass --reload-from and the live version you confirmed with impact');
      if (reload && (Number(input[3]) !== impact.live || impact.live === version))
        throw Error('Check the live version again before restarting players');
      if (reload)
        console.error('Restarting after 15 seconds. Connected room players', impact.players ?? 'unknown');
      const result = await api.publish(game, version, {
        expectedLive: impact.live,
        onUpdate: reload ? 'reload' : 'notify',
      });
      if (result.notified === null) console.error('Published. Player notification could not be confirmed.');
      const live = await api.get(game);
      if (live.version !== version || live.sha256 !== input[1])
        throw Error('Verify the live listing before making further changes');
      return {
        game,
        version,
        sha256: live.sha256,
        listing: '/games/' + game,
        player: '/games/' + game + '/play',
      };
    }
    case 'unlink':
    case 'unpublish':
      if (input[0] !== game) throw Error('Repeat the game ID to confirm removal');
      return command === 'unlink' ? api.takeOffline(game) : api.unpublish(game);
    default:
      throw Error(
        'Choose register, draft, update, images, stage, versions, impact, review, link, unlink, publish or unpublish',
      );
  }
}
try {
  const result = await run();
  print(result);
  if (command === 'review' && result.decision !== 'approved') process.exitCode = 2;
} catch (error) {
  console.error(game, command, error.status ?? '', error.code ?? '', error.message);
  process.exitCode = 1;
}
