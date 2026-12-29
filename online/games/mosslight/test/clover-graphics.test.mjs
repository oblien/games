import test from 'node:test';
import assert from 'node:assert/strict';
import { playerOptions, pixelScale } from '../mosslight/resolution.js';
import { profile } from '../mosslight/clover/routes.js';

test('The journal, bay and arena share quality without changing other device settings', () => {
  let stored = { graphics: 2, speed: 3, cues: 1 },
    writes = 0;
  const prefs = playerOptions({
    readMosslightOptions: () => stored,
    saveMosslightOptions: (value) => (stored = value),
  });
  const o = profile();
  prefs.bindGraphics(o, () => writes++);
  assert.equal(o.quality, 'lite');
  assert.equal(prefs.label('graphics'), 'Performance');
  assert.equal(writes, 1);
  prefs.setQuality('balanced');
  assert.equal(o.quality, 'balanced');
  assert.equal(prefs.preset, 3);
  assert.equal(pixelScale(prefs.preset, 0.61, 980, 550, 1), 0.79);
  assert.deepEqual(stored, { graphics: 3, speed: 3, cues: 1 });
  assert.equal(prefs.label('graphics'), 'Balanced');
  for (const [name, bay] of [
    ['Auto', 'auto'],
    ['High', 'high'],
    ['Performance', 'lite'],
    ['Auto', 'auto'],
  ]) {
    assert.equal(prefs.cycle('graphics'), name);
    assert.equal(o.quality, bay);
  }
  assert.equal(writes, 6);
  assert.equal(prefs.hints, false);
  assert.equal(prefs.sensitivity, 1.72);
  prefs.setQuality('wrong');
  assert.equal(writes, 6);
});
test('Offline presets restore without a WiFi profile. A newer arena choice wins a delayed read', () => {
  const prefs = playerOptions({});
  const o = profile({ quality: 'balanced' });
  prefs.bindGraphics(o, () => {});
  assert.equal(prefs.preset, 3);
  prefs.setQuality('lite');
  assert.equal(o.quality, 'lite');
  const other = playerOptions({});
  assert.equal(other.cycle('graphics'), 'High');
  other.bindGraphics(o, () => {});
  assert.equal(o.quality, 'high');
  assert.equal(other.preset, 1);
});
