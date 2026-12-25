// The world as the movement rules see it during an event: extra decks, and no player-built blocks around event objects.
// Host, Locals and every client build the same field from the same shared data.

/**
 * const field = createField();
 * field(world, event)  ->  world itself, or a copy with .decks and fewer .blocks. Cached until an input changes.
 * event.doc.clear = [[x, z, r], ...]  blocks inside are hidden and passable. event.decks = [{ x, z, r, y }] from def.decks()
 */
export function createField() {
  let world, clear, decks, result;
  return (w, ev, moving) => {
    const c = ev?.clear ?? null, d = moving ?? null;
    if (w === world && c === clear && d === decks) return result;
    if (!c && !d) result = w;
    else {
      const blocks = w === world && c === clear && result ? result.blocks : c ? w.blocks.filter(([x, z]) => !c.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r)) : w.blocks;
      result = { ...w, blocks, decks: d ?? undefined };
    }
    world = w;
    clear = c;
    decks = d;
    return result;
  };
}
