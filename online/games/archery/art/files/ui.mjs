// Files taken unchanged from the captured game while building. Package path -> library path. Fonts, music, sounds, key art.
// Everything you made yourself (baked, shrunk, encoded) goes to art/export/audio/ instead and is packed by itself as ./assets/audio/...
/** @param {(path: string): string} library e.g. library('archery/assets/sky/clouds.webp') */
export default (library) => ({
  'assets/ui/cinzel.woff2': library('archery/assets/fonts/cinzel.woff2'),
  'assets/ui/source.woff2': library('archery/assets/fonts/source.woff2'),
  'assets/ui/source-bold.woff2': library('archery/assets/fonts/source-bold.woff2'),
  'assets/ui/impact.woff2': library('archery/assets/fonts/impact.woff2'),
  'assets/ui/key.webp': library('archery/assets/loading.webp'),
});
