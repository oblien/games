// Catalog keys stay stable when the two editions move into a common directory.
const part = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function gameFolder(id, game) {
  const folder = game.folder ?? id;
  const pieces = folder.split('/');
  if (pieces.length > 2 || !pieces.every((p) => part.test(p)) || pieces.join('-') !== id)
    throw Error('Invalid game folder for ' + id);
  return folder;
}

export function groupGames(games) {
  const groups = new Map();
  for (const [id, game] of Object.entries(games)) {
    const [key, edition] = gameFolder(id, game).split('/');
    const title = edition ? game.title.slice(0, -edition.length - 1) : game.title;
    if (edition && (!title || !game.title.toLowerCase().endsWith(' ' + edition)))
      throw Error('Include the edition at the end of the title for ' + id);
    if (!groups.has(key)) groups.set(key, { title, ids: [] });
    const group = groups.get(key);
    if (group.title !== title || (group.ids.length && (!edition || group.ids.includes(key))))
      throw Error('Inconsistent game group ' + key);
    group.ids.push(id);
  }
  return groups;
}
