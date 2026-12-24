// Operator-side only. No account credentials or platform code enter game.js.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPlatform } from 'onvo';

const root = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2);
const id = resolve('.') === resolve(root) ? args.shift() : basename(process.cwd());
if (!['mosslight', 'rooftails', 'nightfall'].includes(id)) throw Error('Choose a game folder');
const dir = join(root, 'games', id);
const { game, ...fields } = JSON.parse(await readFile(join(dir, 'onvo.game.json'), 'utf8'));
if (game !== id) throw Error('Manifest ID must match its folder');
const [command, ...input] = args;
const { ONVO_ENDPOINT: endpoint, ONVO_ACCESS_TOKEN: token } = process.env;
if (!endpoint || !token)
  throw Error('Set ONVO_ENDPOINT including /v3 and provide ONVO_ACCESS_TOKEN to this process');
const api = createPlatform({ endpoint, getAccessToken: () => token });
const hash = (text) => createHash('sha256').update(text).digest('hex');
const print = (data) => console.log(JSON.stringify(data, null, 2));
const version = Number(input[0]);

async function checked(digest) {
  if (!Number.isSafeInteger(version) || version < 1 || !/^[0-9a-f]{64}$/.test(digest ?? ''))
    throw Error('Supply the version number and the full SHA-256 printed at staging');
  const release = await api.preview(game, version);
  if (
    release.game !== game ||
    release.version !== version ||
    release.sha256 !== digest ||
    hash(release.bundle) !== digest
  )
    throw Error('The stored build does not match the reviewed release');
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
      const paths = input.length ? input : [join(dir, 'dist/cover.jpg')];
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
      const bundle = await readFile(join(dir, 'dist/game.js'), 'utf8');
      const digest = hash(bundle);
      const build = await api.stage(game, bundle);
      if (build.sha256 !== digest) throw Error('Unexpected staged digest');
      const preview = await api.preview(game, build.version);
      if (hash(preview.bundle) !== digest) throw Error('Downloaded build differs from the submitted file');
      return {
        game,
        version: build.version,
        sha256: digest,
        preview: '/game/' + game + '?preview=' + build.version,
      };
    }
    case 'versions':
      return api.versions(game, { limit: 50, offset: Number(input[0] ?? 0) });
    case 'review': {
      if (!Number.isSafeInteger(version) || version < 1) throw Error('Supply the staged version number');
      return api.review(game, version);
    }
    case 'link':
    case 'publish': {
      await checked(input[1]);
      const review = await api.review(game, version);
      if (review.decision !== 'approved') throw Error('Review issues — ' + review.issues.join(', '));
      if (command === 'link') {
        const link = await api.goLive(game, version);
        if (link.version !== version) throw Error('Unexpected link version');
        return { game, version, path: '/game/' + link.id };
      }
      await api.publish(game, version);
      const live = await api.get(game);
      if (live.version !== version || live.sha256 !== input[1])
        throw Error('Verify the live listing before making further changes');
      return { game, version, sha256: live.sha256, listing: '/games/' + game, player: '/game/' + game };
    }
    case 'unlink':
    case 'unpublish':
      if (input[0] !== game) throw Error('Repeat the game ID to confirm removal');
      return command === 'unlink' ? api.takeOffline(game) : api.unpublish(game);
    default:
      throw Error(
        'Choose register, draft, update, images, stage, versions, review, link, unlink, publish or unpublish',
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
