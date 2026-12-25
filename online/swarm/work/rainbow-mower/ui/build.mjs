import { build } from '/home/games/node_modules/esbuild/lib/main.js';
import { cpSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
const D = import.meta.dirname, out = D + '/out';
mkdirSync(out + '/fonts', { recursive: true });
await build({ entryPoints: [D + '/demo.js'], bundle: true, outfile: out + '/demo.js', format: 'iife', logLevel: 'warning', nodePaths: ['/home/games/node_modules'] });
cpSync('/home/games/online/games/rainbow-mower/src/style.css', out + '/style.css');
writeFileSync(out + '/index.html', '<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href=style.css><style>html,body{margin:0;height:100%;overflow:hidden;background:#7cc451}#root{position:fixed;inset:0}</style><div id=root></div><script src=demo.js></script>');
console.log('built', existsSync(out + '/demo.js'));
