/** Everybody in a row, neighbours from different houses */
export function lineUp(g) {
  const { bodies, houses } = g.m, rows = Array.from({ length: Math.max(1, houses) }, (_, h) => bodies.filter((b) => b.house === h)), out = [];
  for (let i = 0; out.length < rows.reduce((n, r) => n + r.length, 0); i++) for (const r of rows) if (r[i]) out.push(r[i]);
  return out;
}
