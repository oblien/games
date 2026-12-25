import { openLab } from '/home/games/online/testkit/lab.mjs';
const lab = await openLab({ game: process.cwd(), variant: 'night', players: 1, room: false, seconds: 40 });
await lab.host.until(() => window.__screen?.() === 'title');
console.log('player shows:', await lab.host.page.title(), '|', lab.url.split('/').pop()); lab.assertClean(); await lab.close();
