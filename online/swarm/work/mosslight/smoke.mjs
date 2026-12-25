import { Page, Room, clock, load } from './fake.mjs';
const { stats, importMs, realNow } = await load();
let t = realNow();
const room = new Room({ online: false });
const c = await room.add(new Page());
console.log('import ms', importMs.toFixed(0), 'mount ms', (realNow() - t).toFixed(0));
for (let i = 0; i < 30; i++) await room.tick(1 / 60);
console.log('spawn', JSON.stringify(stats.last));
console.log('hud', c.page.ids.qty.textContent, '|', c.page.ids.routeText?.textContent, '| errors', room.errors.length);
