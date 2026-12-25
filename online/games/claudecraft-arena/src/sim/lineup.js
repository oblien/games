// Where everybody stands outside of a round. In title, lobby, countdown and results frame.units holds this line-up:
// fighters around x = 0, z = 0 looking along +z into the camera. Pure, used by the real session, the mock and the camera.

/**
 * @param {{ team: number, me: boolean }[]} crew in slot order @param {'title'|'lobby'|'results'} screen @param {boolean} ffa @param {number|null} winner team, or slot in free-for-all
 * @returns {{ x: number, z: number, yaw: number, act: string, form: string }[]} same order
 */
export function lineup(crew, screen, ffa, winner = null) {
  const out = crew.map(() => null);
  if (screen === 'results') {
    // Winners in front, dancing. Everybody else watches as poultry.
    const won = crew.map((c, i) => (winner == null ? true : ffa ? i === winner : c.team === winner));
    const best = crew.flatMap((_, i) => (won[i] ? [i] : [])), rest = crew.flatMap((_, i) => (won[i] ? [] : [i]));
    best.forEach((i, n) => (out[i] = { x: (n - (best.length - 1) / 2) * 1.9, z: 0.4, yaw: 0, act: 'win', form: 'fighter' }));
    rest.forEach((i, n) => (out[i] = { x: (n - (rest.length - 1) / 2) * 1.15, z: 2.1, yaw: Math.PI, act: 'none', form: 'chicken' }));
    return out;
  }
  if (screen === 'title' || ffa) {
    const order = crew.map((_, i) => i).sort((a, b) => crew[b].me - crew[a].me);
    order.forEach((i, n) => {
      const step = Math.ceil(n / 2) * (n % 2 ? 1 : -1);
      out[i] = { x: step * 1.75, z: -Math.abs(step) * 0.85, yaw: -step * 0.1, act: 'none', form: 'fighter' };
    });
    return out;
  }
  // Two teams left and right of the middle. I stand in front of my team.
  for (const team of [0, 1]) {
    const side = team ? 1 : -1, group = crew.flatMap((c, i) => (c.team === team ? [i] : [])).sort((a, b) => crew[b].me - crew[a].me);
    group.forEach((i, n) => (out[i] = { x: side * (1.25 + n * 1.45), z: -n * 0.8, yaw: -side * 0.22, act: 'none', form: 'fighter' }));
  }
  return out;
}
