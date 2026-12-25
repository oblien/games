// Host tab hidden (no rAF): do guest actions still resolve? Also: do bot-style ids survive validation?
import { Page, Room, load } from './fake.mjs';
const { stats } = await load(); stats.skip = true;
const room = new Room({ online: true }); for (let i = 0; i < 3; i++) await room.add(new Page());
for (let i = 0; i < 60; i++) await room.tick(1/60);
const host = room.clients[0].page; host.frame = () => {}; // browser stops rAF in a hidden tab
const g = room.clients[1].page; g.key('keydown', 'KeyE'); g.key('keyup', 'KeyE');
for (let i = 0; i < 60; i++) await room.tick(1/60);
console.log('hidden host: guest gathered shard ->', JSON.stringify(room.data?.picked), 'saves', room.tx.save);
const { valid, empty } = await import('/home/games/online/games/mosslight/mosslight/island.js'); const { countyValid, garage } = await import('/home/games/online/games/mosslight/mosslight/drive.js');
console.log("bot id 'bot1' in tags accepted:", countyValid({ ...empty(), tags: [['bot1', 3]] }), '| in wounds:', valid({ ...empty(), wounds: [['bot1', null, null, null]] }), '| 20-hex bot id in tags:', countyValid({ ...empty(), tags: [['b07'.padEnd(20, '0'), 3]] }), '| extra field festival accepted:', valid({ ...empty(), festival: { any: 1 } }) && countyValid({ ...empty(), festival: { any: 1 } }));
