import { build, context } from 'esbuild';
import { mkdir, readFile, copyFile, writeFile, rename } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
const license = (
  await Promise.all(
    [
      'node_modules/three/LICENSE',
      'mosslight/royale/art/Barlow-OFL.txt',
      'mosslight/royale/art/Archivo-OFL.txt',
    ].map((f) => readFile(f, 'utf8')),
  )
).join('\n');
const options = {
  entryPoints: ['mosslight/game.js'],
  format: 'iife',
  globalName: 'OnvoGame',
  minify: true,
  bundle: true,
  target: 'es2022',
  write: false,
  metafile: true,
  loader: { '.css': 'text', '.webp': 'dataurl', '.woff2': 'dataurl' },
  legalComments: 'inline',
  banner: { js: '/*\n' + license + '\n*/' },
  outfile: 'dist/game.js',
  plugins: [
    {
      name: 'game-artifacts',
      setup(builder) {
        builder.onEnd(async (result) => {
          if (result.errors.length) return;
          if (
            Object.keys(result.metafile.inputs).some((path) =>
              /(?:^|\/)(?:onvo|livekit-client)(?:\/|$)/.test(path),
            )
          )
            throw Error('ONVO supplies the game runtime');
          const bundle = result.outputFiles[0].text;
          if (
            Buffer.byteLength(bundle) > 1_500_000 ||
            Buffer.byteLength(JSON.stringify({ bundle })) > 2_000_000
          )
            throw Error('Game exceeds ONVO size limit');
          await copyFile('mosslight/cover.jpg', 'dist/cover.jpg');
          await writeFile('dist/.bundle', bundle);
          await rename('dist/.bundle', 'dist/game.js');
          console.log('Built game.js', Buffer.byteLength(bundle), 'bytes');
        });
      },
    },
  ],
};
if (process.argv.includes('--watch')) await (await context(options)).watch();
else await build(options);
