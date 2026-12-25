import { build, context } from 'esbuild';
import { mkdir, writeFile, rename } from 'node:fs/promises';

import sharp from 'sharp';
await mkdir('dist', { recursive: true });

const names = ['chase', 'reef', 'equipment'];
const files = names.map((n) => 'art/' + n + '.png');
const options = {
  entryPoints: ['src/index.js'],
  format: 'iife',
  globalName: 'OnvoGame',
  minify: true,
  bundle: true,
  target: 'es2022',
  write: false,
  metafile: true,
  loader: { '.css': 'text' },
  outfile: 'dist/game.js',
  plugins: [
    {
      name: 'nightfall',
      setup(builder) {
        builder.onResolve({ filter: /^onboard:art$/ }, () => ({ path: 'reef', namespace: 'assets' }));
        builder.onLoad({ filter: /.*/, namespace: 'assets' }, async () => {
          // Pack the original artwork as self-contained WebP textures.
          const art = await Promise.all(
            files.map(async (file, i) => {
              const img = await sharp(file)
                .resize([1560, 1420, 1260][i])
                .webp({ quality: [88, 82, 94][i] })
                .toBuffer();
              return 'data:image/webp;base64,' + img.toString('base64');
            }),
          );
          return { contents: 'export default ' + JSON.stringify(art), watchFiles: files };
        });
        builder.onEnd(async (result) => {
          if (result.errors.length) return;
          if (
            Object.keys(result.metafile.inputs).some((path) =>
              /(?:^|\/)(?:referee\.mjs|rules\.js|onvo|livekit-client)(?:\/|$)/.test(path),
            )
          )
            throw Error('The game cannot package room rules or platform clients');
          const bundle = result.outputFiles[0].text;
          if (Buffer.byteLength(bundle) > 1500000 || Buffer.byteLength(JSON.stringify({ bundle })) > 2000000)
            throw Error('Oversize game');
          await sharp(files[0]).resize(1280, 720).jpeg({ quality: 90 }).toFile('dist/cover.jpg');
          await writeFile('dist/.next', bundle);
          await rename('dist/.next', 'dist/game.js');
          console.log('Undertow', Buffer.byteLength(bundle), 'bytes');
        });
      },
    },
  ],
};
if (process.argv.includes('--watch')) await (await context(options)).watch();
else await build(options);
