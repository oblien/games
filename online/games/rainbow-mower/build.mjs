// node build.mjs            the real package in dist/
// node build.mjs --dev      the same with window.__rm debug handles kept (screenshots, tests)
import { build, library } from '../../shared/build.mjs';

const fonts = 'rainbow-mower/assets/';
await build({
  dir: import.meta.dirname,
  format: 'html',
  entry: 'src/main.js',
  css: 'src/style.css',
  background: '#7cc451',
  maxMB: 25,
  files: {
    'fonts/lilita.woff2': library(fonts + 'lilita-one-latin-400-normal-87r-Z-Re.woff2'),
    'fonts/nunito-800.woff2': library(fonts + 'nunito-latin-800-normal-Dz8SOQK_.woff2'),
    'fonts/nunito-900.woff2': library(fonts + 'nunito-latin-900-normal-BVB1fGs6.woff2'),
  },
});
