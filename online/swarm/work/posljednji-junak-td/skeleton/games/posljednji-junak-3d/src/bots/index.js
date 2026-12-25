// Bots press the same five buttons as people. SKELETON: walk to the nearest foe, strike, parry when a blow comes, help friends up.
// Package "modes" replaces the insides. The signature stays.
import { NEUTRAL, angleTo, dist } from '../protocol.js';
import { crew, isDown, nearestFoe } from '../sim/index.js';

/**
 * Called every tick for every bot slot. Must only use what a player can see.
 * @returns {{frame: import('../protocol.js').InputFrame, presses: {name:string, data:{t:number, a:number, v:number}}[]}}
 */
export function think(world, hero) {
  const now = world.now, memo = (hero.memo ??= { next: 0, frame: { ...NEUTRAL } }), presses = [];
  const press = (name, a) => presses.push({ name, data: { t: now, a, v: now } });
  if (now >= memo.next && hero.hp > 0) {
    memo.next = now + 180;
    const friend = crew(world).find((h) => h !== hero && isDown(h)), foe = nearestFoe(world, hero, 700), to = friend ?? foe;
    let x = 0, y = 0, a = hero.a;
    if (to) {
      a = angleTo(hero, to);
      const far = dist(hero, to);
      if (far > (friend ? 30 : 70)) { x = Math.cos(a); y = Math.sin(a); }
      const threat = world.foes.find((f) => f.state === 'wind' && f.target === hero.slot && f.until - now < 240);
      if (threat) press('parry', angleTo(hero, threat));
      else if (!friend && far < 90) press('strike', a);
    }
    memo.frame = { ...NEUTRAL, x, y, a };
  }
  return { frame: { ...memo.frame, t: now, q: hero.q, px: hero.x, py: hero.y }, presses };
}
