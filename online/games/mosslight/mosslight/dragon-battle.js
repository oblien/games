import { dragons, onDragon } from './dragon-lands.js';

// One row per rider. Host timestamps let everyone show recovery without
// a stream of saves. Leaving a saddle does not heal that mount.
const recovery = 15;
const rowFor = (data, id, type) => data.wounds?.find((row) => row[0] === id)?.[type + 1];
export function validWounds(rows) {
  if (rows === undefined) return true;
  if (!Array.isArray(rows) || rows.length > 8) return false;
  const seen = new Set();
  for (const row of rows) {
    if (
      !Array.isArray(row) ||
      row.length !== 4 ||
      typeof row[0] !== 'string' ||
      !/^[a-f0-9]{20}$/.test(row[0]) ||
      seen.has(row[0])
    )
      return false;
    seen.add(row[0]);
    for (const entry of row.slice(1)) {
      if (entry === null) continue;
      if (!Array.isArray(entry) || entry.length !== 2) return false;
      const [hp, at] = entry;
      if (!Number.isInteger(hp) || hp < 0 || hp >= 100 || !Number.isSafeInteger(at) || at < 0 || at >= 1e13)
        return false;
    }
  }
  return true;
}
function remaining(row, now) {
  if (!row) return 100;
  const elapsed = Math.max(0, Math.floor((now - row[1]) / 1000));
  return row[0] === 0
    ? elapsed >= recovery
      ? 100
      : 0
    : Math.min(100, row[0] + Math.max(0, elapsed - 6) * 5);
}
export function health(data, id, type, now) {
  return remaining(rowFor(data, id, type), now);
}
export function restTime(data, id, type, now) {
  const row = rowFor(data, id, type);
  return row?.[0] === 0 ? Math.max(0, Math.ceil(recovery - (now - row[1]) / 1000)) : 0;
}
export function opponents(data, self, players, lookup, now) {
  const targets = [];
  for (const id of players) {
    if (id === self) continue;
    const q = lookup(id);
    if (!onDragon(q) || !health(data, id, q.dragon, now)) continue;
    targets.push({ id, q });
  }
  return targets;
}
export function damage(data, id, type, seats, now) {
  if (!seats.includes(id) || !dragons[type]) return;
  const current = health(data, id, type, now);
  if (!current) return;
  const wounds = (data.wounds ?? []).filter(
    (row) => seats.includes(row[0]) && row[0] !== id && row.slice(1).some((w) => remaining(w, now) < 100),
  );
  const next = dragons.map((_, i) => rowFor(data, id, i) ?? null);
  next[type] = [Math.max(0, current - 20), now];
  wounds.push([id, ...next]);
  return { ...data, wounds };
}
