import assert from 'node:assert/strict';
import { openLab } from '/home/games/online/testkit/lab.mjs';
const out = process.cwd() + '/shots/', t = Date.now(), T = (m) => console.log(((Date.now() - t) / 1000).toFixed(1) + 's', m);
const solo = await openLab({ game: process.cwd(), players: 1, room: false, seconds: 30, draw: 'first' });
try { await solo.host.until(() => window.__screen?.() === 'title'); await solo.host.shot(out + 'title.jpg'); T('title in solo'); solo.assertClean(); } catch (e) { console.log('FAIL solo', e.message); process.exitCode = 1; } await solo.close();

