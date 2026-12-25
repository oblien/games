import { boot } from './boot.mjs';
try { await boot({ storage: 'throws' }); console.log('boot ok'); } catch (e) { console.log('BOOT DIES:', e.name, e.message.slice(0, 120)); console.log((e.stack || '').split('\n').filter(l => /game\.mjs/.test(l)).slice(0, 2).join('\n')); console.log('window.__gameReady =', globalThis.__gameReady, ' render loop armed =', !!globalThis.__state); }
