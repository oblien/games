import { colors } from './layout.js';
// What everybody is called: the name they play under in ONVO. A view only has a short code for each seat.
// Somebody who just lost the connection keeps their name. Computer players have none and keep their colour.
const code = (seat) => seat.slice(-4).toUpperCase().replace(/[^A-Z0-9]/g, '');
const tidy = (name) => (typeof name === 'string' ? name.replace(/[\p{Cc}\p{Cf}]+/gu, '').replace(/\s+/g, ' ').trim() : '');
export function roster(game) {
  const known = new Map();
  return (players) => {
    for (const p of game.players ?? []) {
      const name = tidy(p.name ?? p.displayName);
      if (name) known.set(code(p.id), name);
    }
    const names = players.map((p) => known.get(p.alias) ?? colors[p.i]);
    // Two people with the same name: the colour tells them apart.
    return names.map((name, i) => (names.some((n, j) => j !== i && n === name) ? name + ' (' + colors[i] + ')' : name));
  };
}
// Above a head there is only room for a short one.
export const short = (name) => {
  const letters = [...name];
  return letters.length > 13 ? letters.slice(0, 12).join('').trim() + '…' : name;
};
const marks = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
// People choose their names. In a page they are only ever text, in their own direction.
export const safe = (name) => '<bdi>' + name.replace(/[&<>"']/g, (c) => marks[c]) + '</bdi>';
