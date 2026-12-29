import { build, context } from 'esbuild';
import { mkdir, readFile, copyFile, writeFile, rename } from 'node:fs/promises';
import { staticAssets } from './build-assets.mjs';

await mkdir('dist', { recursive: true });
const notices = await Promise.all(
  [
    'node_modules/three/LICENSE',
    'node_modules/fflate/LICENSE',
    'mosslight/clover/Inch-Away-LICENSE.txt',
    'mosslight/royale/art/Barlow-OFL.txt',
    'mosslight/royale/art/Archivo-OFL.txt',
  ].map((f) => readFile(f, 'utf8')),
);
// Both font files contain their own attribution followed by the same OFL.
// Share the body only when it is identical and keep both copyright notices.
const barlow = notices.at(-2),
  archivo = notices.at(-1);
const terms = 'This Font Software is licensed under the SIL Open Font License';
const cut = barlow.indexOf(terms);
if (cut > 0 && archivo.endsWith(barlow.slice(cut))) notices[notices.length - 2] = barlow.slice(0, cut);
const license = notices.join('\n');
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
    staticAssets,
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
