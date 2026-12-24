// Town, arena and co-op share a public appearance. Never send unspent currency,
// mastery points, the weekly score or the player's crown visibility setting.
export function playerName(profile) {
  const name = String(profile?.name || '').trim();
  return name && name.toLowerCase() !== 'you' ? name : null;
}

const tier = (value, limit) => Number.isInteger(value) && value > 0 ? Math.min(value, limit) : 0;
export function playerLook(ctx) {
  const p = ctx.profile?.get(), eq = p?.equipped || {};
  const level = tier(p?.stats?.level, 30) || 1;
  return {
    n: playerName(p), c: eq.character || null, o: eq.outfit || null, b: eq.bow || null,
    r: eq.race || 'human', s: eq.skin || 0, h: eq.hair || 0, helmet: !!eq.helmet,
    level, cape: level >= 7 && !!p?.prefs?.cape,
    mastery: tier(ctx.cosmetics?.masteryTier?.(eq.bow), 3),
    crests: p?.prefs?.hideCrown ? 0 : tier(ctx.cosmetics?.crestCount?.(p), 5),
  };
}
