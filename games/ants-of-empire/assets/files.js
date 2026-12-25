// Where a file of the game really is.
//
// ONVO gives every file a new address when the game starts. It puts the new addresses into
// the page, the styles and `image.src = …`, but it does not see addresses in a text that
// becomes a part of the page later. So such a text asks here first.
const known = new Map();
export function file(path) {
  if (!known.has(path)) {
    // This element is never shown and loads nothing. It only tells what ONVO makes of the address.
    const s = document.createElement('source');
    ((s.src = path), known.set(path, s.getAttribute('src') ?? path));
  }
  return known.get(path);
}
