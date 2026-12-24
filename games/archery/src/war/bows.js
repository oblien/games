// OWNER: gameplay. Bow BALANCE (sim parameters). Cosmetics owns names, prices and looks in src/cosmetics/catalog.js;
// the ids must match. Bows are trade-offs, not upgrades. An empty object = sim defaults (CFG + tuning).
// Fields (all optional): drawMin, drawFull (s), vMin, vMax (legacy speeds for knockback only), damage, headDamage (health points of 100, at full
// draw; a tap does CFG.TAP_DMG of it), moveSpeedDrawing (m/s)
export const BOW_STATS = {
  hunting: {},
  long: { drawFull: 0.25, vMin: 80, vMax: 145, damage: 32, headDamage: 88, moveSpeedDrawing: 3.6 },
  recurve: { drawFull: 0.10, vMin: 60, vMax: 100, damage: 29, headDamage: 58, moveSpeedDrawing: 4.8 },
  heavy: { drawFull: 0.40, vMin: 53, vMax: 96, damage: 50, headDamage: 80, moveSpeedDrawing: 2.8 },
  frost: { drawFull: 0.30, vMin: 90, vMax: 195, damage: 41, headDamage: 66, moveSpeedDrawing: 3.5 },
  wild: { drawFull: 0.20, vMin: 52, vMax: 92, damage: 31, headDamage: 63, moveSpeedDrawing: 5.7 },
  storm: { drawFull: 0.25, vMin: 65, vMax: 110, damage: 32, headDamage: 64, moveSpeedDrawing: 4.1 },
  void: { drawFull: 0.35, vMin: 50, vMax: 90, damage: 37, headDamage: 72, moveSpeedDrawing: 3.1 },
};
export const bowStats = id => (BOW_STATS[id] ? { id, ...BOW_STATS[id] } : undefined);
