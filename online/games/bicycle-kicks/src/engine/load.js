// Fetches the engine's files with one progress number. Paths are plain strings: nothing else resolves inside the ONVO frame.
const PACKED = ['puppet.wasm', 'Town', 'TownFaces', 'TownNear', 'Forward', 'Triangles', 'Voices', 'Forward.shader', 'Pitch.shader', 'Optics.shader', 'Viewfinder.shader'];
/** Download size by name in KB, only for the progress bar. */
const KB = { 'puppet.wasm': 299, Town: 1498, TownFaces: 555, TownNear: 59, Forward: 485, Triangles: 217, Voices: 20, 'Forward.shader': 244, 'Pitch.shader': 192, 'Optics.shader': 30, 'Viewfinder.shader': 58, Park: 978, Floodlit: 919 };

async function raw(path, step) {
  let last;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(path);
      if (!r.ok) throw Error(path + ' ' + r.status);
      if (!r.body) return new Uint8Array(await r.arrayBuffer());
      const reader = r.body.getReader(), parts = [];
      let n = 0;
      for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); n += value.length; step(n); }
      const out = new Uint8Array(n);
      let at = 0;
      for (const p of parts) { out.set(p, at); at += p.length; }
      return out;
    } catch (e) { last = e; await new Promise((f) => setTimeout(f, 400 * (attempt + 1))); }
  }
  throw last;
}
export async function unzip(bytes) {
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes; // a server already unpacked it
  if (typeof DecompressionStream === 'function') return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const { gunzipSync } = await import('three/examples/jsm/libs/fflate.module.js');
  return gunzipSync(bytes);
}
/** @returns {Promise<{ files: Record<string, Uint8Array>, images: Record<string, ImageBitmap> }>} */
export async function loadEngineFiles(base, onProgress = () => {}) {
  const got = {}, total = Object.values(KB).reduce((a, b) => a + b, 0), files = {}, images = {};
  const step = (name) => (n) => { got[name] = Math.min(KB[name], n / 1024); onProgress(Object.values(got).reduce((a, b) => a + b, 0) / total); };
  await Promise.all([
    ...PACKED.map(async (name) => { files[name] = await unzip(await raw(base + name + '.gz', step(name))); }),
    ...['Park', 'Floodlit'].map(async (name) => {
      const blob = new Blob([await raw(base + name + '.jpg', step(name))], { type: 'image/jpeg' });
      images[name] = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    }),
  ]);
  return { files, images };
}
