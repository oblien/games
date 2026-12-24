// previews.js: the map cards' moving pictures, made by tools/gen_previews.mjs into assets/previews/.
// A card shows its still; while it is hovered or chosen it plays: an animated WebP, or a JPEG sheet of
// frames drawn on a canvas on the wall clock. Without the files (an old build, a failed fetch) the card
// keeps a plain dark plate and nothing breaks.
//
// Exported API
//   loadPreviews() -> Promise<manifest | null>     fetched once (assets/previews/index.json)
//   createPreview(id) -> preview     a map, or one of tools/gen_modes.mjs: 'mode_bomb' 'mode_tdm' 'mode_ffa' 'any_mode' 'any_map'
//     preview.el                 the element to put in a card (.m-prev; class 'none' while there is no picture)
//     preview.play(on)           true: plays; false: back to the still
//     preview.dispose()

const BASE = new URL('../../assets/previews/', import.meta.url);
let manifest = null;
let loading = null;

export function loadPreviews() {
  if (!loading) {
    loading = (typeof fetch === 'function' ? fetch(new URL('index.json', BASE), { cache: 'no-cache' }) : Promise.reject(new Error('no fetch')))
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((m) => { manifest = m && m.maps ? m : null; return manifest; });
  }
  return loading;
}

export function createPreview(mapId) {
  const el = document.createElement('div');
  el.className = 'm-prev none';
  const still = document.createElement('img');
  still.className = 'st';
  still.alt = '';
  still.draggable = false;
  still.decoding = 'async';
  el.append(still);
  let entry = null;
  let anim = null;           // <img> or <canvas>
  let sheet = null;          // Image of the frame grid
  let playing = false;
  let raf = 0;
  let t0 = 0;
  let lastFrame = -1;

  loadPreviews().then((m) => {
    entry = (m && (m.maps[mapId] || (m.modes && m.modes[mapId]))) || null;
    if (!entry || !entry.still) return;
    still.onload = () => el.classList.remove('none');
    still.src = new URL(entry.still, BASE).href;
    if (playing) start();
  });

  function start() {
    if (!entry) return;
    if (entry.anim) {
      if (!anim) {
        anim = document.createElement('img');
        anim.className = 'an';
        anim.alt = '';
        anim.draggable = false;
        anim.decoding = 'async';
        anim.onload = () => { if (playing) el.classList.add('playing'); };
        anim.src = new URL(entry.anim, BASE).href;
        el.append(anim);
      } else if (anim.complete && anim.naturalWidth) el.classList.add('playing');
      return;
    }
    if (entry.sheet) {
      if (!anim) {
        anim = document.createElement('canvas');
        anim.className = 'an';
        el.append(anim);
        sheet = new Image();
        sheet.decoding = 'async';
        sheet.src = new URL(entry.sheet, BASE).href;
      }
      t0 = performance.now();
      lastFrame = -1;
      if (!raf) raf = requestAnimationFrame(drawSheet);
    }
  }
  function drawSheet(now) {
    raf = 0;
    if (!playing || !entry || !sheet) return;
    raf = requestAnimationFrame(drawSheet);
    if (!sheet.complete || !sheet.naturalWidth) return;
    const fps = (manifest && manifest.fps) || 10;
    const n = entry.frames || 1;
    const f = Math.floor(((now - t0) / 1000) * fps) % n;
    if (f === lastFrame) return;
    lastFrame = f;
    const cols = entry.cols || 8;
    const fw = sheet.naturalWidth / cols;
    const fh = sheet.naturalHeight / (entry.rows || Math.ceil(n / cols));
    if (anim.width !== Math.round(fw)) { anim.width = Math.round(fw); anim.height = Math.round(fh); }
    const g = anim.getContext('2d');
    g.drawImage(sheet, (f % cols) * fw, Math.floor(f / cols) * fh, fw, fh, 0, 0, anim.width, anim.height);
    el.classList.add('playing');
  }
  function play(on) {
    on = !!on;
    if (on === playing) return;
    playing = on;
    if (on) start();
    else {
      el.classList.remove('playing');
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
  }
  function dispose() { play(false); el.remove(); }
  return { el, play, dispose };
}
