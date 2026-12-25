// Paper model, not the game's code: numbers copied from defs/TUNING.
const need = (l) => Math.round(55 + 45 * l ** 1.5), hp = (l) => 320 + 45 * (l - 1), atk = (l) => 42 + 7 * (l - 1);
const crit = 1 + 0.18 * 0.8;
const xpFor = (a, b) => { let s = 0; for (let l = a; l < b; l++) s += need(l); return s; };
console.log('xp 1-3', xpFor(1, 3), '3-5', xpFor(3, 5), '5-7', xpFor(5, 7), '7-9', xpFor(7, 9));
for (const l of [3, 5, 7, 9]) { const hit = atk(l) * 1.1 * crit, pvp = hit * 0.15; console.log('lv', l, 'hp', hp(l), 'beast dps', (hit / 0.36).toFixed(0), 'pvp hit', pvp.toFixed(1), 'basic-only time to KO', (hp(l) / pvp * 0.36).toFixed(1), 's'); }
const tune = Number(process.argv[2] ?? 1);
for (const [tier, h, xp] of [[1, 200, 12], [1, 95, 10], [2, 220, 14], [3, 170, 20]]) { const wave = 1 + (tier - 1) * 4.5, H = h * 1.3 * (1 + 0.1 * (wave - 1)) * tune; const lv = tier * 2 + 1; console.log('tier', tier, 'beast hp', H.toFixed(0), 'secs at lv', lv, (H / (atk(lv) * 1.1 * crit / 0.36)).toFixed(1), 'xp now', (xp * 1.55 * (1 + 0.85 * (tier - 1))).toFixed(0), 'xp at xpMul 4', (xp * 4 * (1 + 0.85 * (tier - 1))).toFixed(0)); }
for (const n of [4, 6, 8]) console.log(n, 'heroes on a circle of 24:', (2 * 24 * Math.sin(Math.PI / n)).toFixed(1), 'units apart,', (2 * 24 * Math.sin(Math.PI / n) / 7.6).toFixed(1), 's walk');
const camps = [[34, 12, 1], [40, 82, 1], [62, 14, 2], [14, 60, 2], [96, 22, 3], [50, 60, 3], [84, 50, 4], [70, 100, 5]]; for (const [x, z, t] of camps) console.log('camp', x, z, 'tier', t, 'distance from centre', Math.hypot(x, z).toFixed(0), 'from original spawn (0,-104)', Math.hypot(x, z - 104).toFixed(0));
