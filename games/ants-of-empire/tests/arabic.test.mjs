// Checks that every text of the game has an Arabic version.
// Run from the repository folder: node --test games/ants-of-empire/tests/arabic.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { arabic, names } from '../assets/arabic.js';
import { info } from '../assets/rules.js';
import { reason } from '../assets/lobby.js';

const read = (name) => readFileSync(new URL('../assets/' + name, import.meta.url), 'utf8');
const hasArabic = (text) => /[\u0600-\u06ff]/.test(text);
console.warn = () => {};

// l('English', 'French') in the menus and y('English', 'French') in the battle.
function texts(source, call) {
  const found = new Set();
  const pattern = new RegExp(`(?<![\\w$.])${call}\\(\\s*('(?:[^'\\\\\\n]|\\\\.)*')\\s*,\\s*'(?:[^'\\\\\\n]|\\\\.)*'\\s*,?\\s*\\)`, 'g');
  for (const [, text] of source.matchAll(pattern)) found.add(text.slice(1, -1).replace(/\\'/g, "'"));
  return [...found].filter((text) => /[a-z]{2}|[A-Z]/.test(text));
}

test('every menu and battle text is translated', () => {
  const all = [...texts(read('index-Cm8bdb08.js') + read('lobby.js'), 'l'), ...texts(read('game-DLOMsln0.js') + read('phone.js'), 'y')];
  assert.ok(all.length > 200, 'found ' + all.length);
  assert.deepEqual(all.filter((text) => !hasArabic(arabic(text)) && text !== 'Esc / P'), []);
});

test('every message of the rules is translated', () => {
  const all = [...(read('rules.js') + read('fence.js')).matchAll(/(?:return|\?|:|message:|,)\s*'([A-Z][a-z]+ [^'\n]*[a-z!])'/g)]
    .map(([, text]) => text)
    .filter((text) => !/\.$/.test(text) && !Object.keys(names).some((kind) => kind !== 'imperial' && info(kind).name === text));
  const dynamic = ['Requires Age II', 'Requires Age III', 'Ready in 12s', 'Your colony reached Age II',
    'The rival colony reached Age III', 'Nursery complete', 'Thorn Tower reached level III', 'Leafcutters researched', 'Fence complete'];
  const parts = ['Your colony', 'The rival colony', 'Advance to Age II', 'Advance to Age III'];
  assert.ok(all.length > 30, 'found ' + all.length);
  assert.deepEqual([...all, ...dynamic].filter((text) => !parts.includes(text) && !hasArabic(arabic(text))), []);
});

test('every unit, building and upgrade has a name and a description', () => {
  for (const [kind, [name, description]] of Object.entries(names)) assert.ok(hasArabic(name) && hasArabic(description), kind);
});

// What the rules say about people and bots depends on the colony.
test('people and bots have their Arabic messages', () => {
  for (const who of ['Your ally', 'The rival colony', 'The teal colony', 'The red colony', 'The violet colony', 'The white colony'])
    for (const what of [' is played by a bot now', ' is played by a person now', ' has fallen!'])
      if (who !== 'The rival colony' || !what.includes('fallen')) assert.ok(hasArabic(arabic(who + what)), who + what);
  for (const what of ['host', 'lost', 'copy', 'catch', 'start'])
    assert.ok(reason({ what }, (en) => en).length > 5 && hasArabic(reason({ what }, arabic)), what);
  assert.ok(reason({ what: 'away', left: 42 }, arabic).includes('42'));
});

test('numbers keep their place', () => {
  assert.equal(arabic('Squad 3 saved'), 'تم حفظ الفرقة 3');
  assert.equal(arabic('22 damage · 8.5 range'), '22 ضرر · مدى 8.5');
});
