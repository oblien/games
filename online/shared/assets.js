/**
 * assets.js - load the files that ship inside an ONVO package.
 *
 * Works in three places without any change in the game:
 *  - the packaged `html` format (sandboxed opaque origin, only `fetch('./plain/string')` resolves),
 *  - the strict `script` format (nothing can be fetched, pass files through `embedded`),
 *  - a plain dev server.
 *
 * import { createAssets, installStorageShim } from '../../shared/assets.js';
 *
 * Tree-shakeable, no side effects on import. `createAssets2D` never pulls three into the bundle.
 * Docs: docs/assets.md
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

const MIME = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif',
  svg: 'image/svg+xml', ktx2: 'image/ktx2', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4',
  mp4: 'video/mp4', webm: 'video/webm', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf',
  glb: 'model/gltf-binary', gltf: 'model/gltf+json', json: 'application/json', txt: 'text/plain', css: 'text/css',
  js: 'text/javascript', wasm: 'application/wasm',
};
const KIND = {
  glb: 'glb', gltf: 'glb', json: 'json', txt: 'text', csv: 'text', glsl: 'text', css: 'text', svg: 'image',
  png: 'image', jpg: 'image', jpeg: 'image', webp: 'image', avif: 'image', gif: 'image',
};
// 1x2 PNG, red above blue. Tells whether this browser honours imageOrientation: 'flipY'.
const FLIP_PROBE = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAACCAIAAAAW4yFwAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADUlEQVR42mP4zwAC/wEIAAH/Bs6pJQAAAABJRU5ErkJggg==';

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const extension = (path) => (/\.([a-z0-9]+)(?:[?#].*)?$/i.exec(path)?.[1] ?? '').toLowerCase();
const isAddress = (path) => /^(?:[a-z][\w+.-]*:|\/|\.{1,2}\/)/i.test(path);

/** @param {string} path @returns {string} the MIME type for a file name, `application/octet-stream` when unknown. */
export function mimeType(path) {
  return MIME[extension(path)] ?? 'application/octet-stream';
}

function base64Bytes(text) {
  const raw = atob(text.replace(/\s+/g, ''));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/**
 * Decode a `data:` URL without fetch, which the strict script format refuses.
 * @param {string} url
 * @returns {{ mime: string, bytes: Uint8Array }}
 */
export function decodeDataUrl(url) {
  const comma = url.indexOf(',');
  if (!/^data:/i.test(url) || comma < 0) throw Error('Not a data: URL');
  const head = url.slice(5, comma);
  const body = url.slice(comma + 1);
  const bytes = /;base64/i.test(head) ? base64Bytes(body) : new TextEncoder().encode(decodeURIComponent(body));
  return { mime: head.split(';')[0] || 'text/plain', bytes };
}

/** @param {ArrayBuffer|Uint8Array} bytes @param {string} mime @returns {string} a base64 `data:` URL. */
export function encodeDataUrl(bytes, mime = 'application/octet-stream') {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let raw = '';
  for (let i = 0; i < view.length; i += 0x8000) raw += String.fromCharCode.apply(null, view.subarray(i, i + 0x8000));
  return 'data:' + mime + ';base64,' + btoa(raw);
}

const exactBuffer = (bytes) =>
  bytes instanceof ArrayBuffer
    ? bytes
    : bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
      ? bytes.buffer
      : bytes.slice().buffer;

// ---------------------------------------------------------------- browser features, probed once and only on demand

let blobUrls, bitmapFlip;

function loadElement(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(Error('the browser could not decode this image'));
    image.src = url;
  });
}

/** Resolves false where the page refuses blob: images (the strict script format). */
function canUseBlobUrls() {
  return (blobUrls ??= (async () => {
    if (typeof Image === 'undefined' || typeof URL?.createObjectURL !== 'function') return false;
    // The script format states its policy in the page. Reading it keeps a refused request out of the console.
    const images = /img-src([^;]*)/.exec(document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content ?? '')?.[1];
    if (images && !images.includes('blob:')) return false;
    const url = URL.createObjectURL(new Blob([base64Bytes(FLIP_PROBE)], { type: 'image/png' }));
    try {
      await Promise.race([loadElement(url), sleep(2000).then(() => Promise.reject(Error('timeout')))]);
      return true;
    } catch {
      return false;
    } finally {
      URL.revokeObjectURL(url);
    }
  })());
}

/** Older Safari and Firefox accept createImageBitmap but ignore its options. Test the pixels, not the user agent. */
function canFlipBitmaps() {
  return (bitmapFlip ??= (async () => {
    try {
      const blob = new Blob([base64Bytes(FLIP_PROBE)], { type: 'image/png' });
      const bitmap = await createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 2;
      const pen = canvas.getContext('2d', { willReadFrequently: true });
      pen.drawImage(bitmap, 0, 0);
      bitmap.close();
      const top = pen.getImageData(0, 0, 1, 1).data;
      return top[2] > 200 && top[0] < 60;
    } catch {
      return false;
    }
  })());
}

/**
 * Decode PNG, JPEG, WebP, AVIF, GIF or SVG bytes.
 * @param {ArrayBuffer|Uint8Array} bytes
 * @param {string} mime
 * @param {{ flip?: boolean, maxSize?: number }} [options] flip is only honoured by the ImageBitmap result.
 * @returns {Promise<ImageBitmap|HTMLImageElement>}
 */
export async function decodeImage(bytes, mime, { flip = false, maxSize = 0 } = {}) {
  if (mime !== 'image/svg+xml' && (await canFlipBitmaps())) {
    const options = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
    if (flip) options.imageOrientation = 'flipY';
    try {
      const bitmap = await createImageBitmap(new Blob([bytes], { type: mime }), options);
      const largest = Math.max(bitmap.width, bitmap.height);
      if (!maxSize || largest <= maxSize) return bitmap;
      const small = await createImageBitmap(bitmap, {
        resizeWidth: Math.max(1, Math.round((bitmap.width * maxSize) / largest)),
        resizeHeight: Math.max(1, Math.round((bitmap.height * maxSize) / largest)),
        resizeQuality: 'high',
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none',
      });
      bitmap.close();
      return small;
    } catch {
      // Fall through. An <img> element understands a few files that createImageBitmap refuses.
    }
  }
  if (await canUseBlobUrls()) {
    const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
    try {
      return await loadElement(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return loadElement(encodeDataUrl(bytes, mime));
}

// ---------------------------------------------------------------- files

/**
 * @typedef {object} Progress
 * @property {number} ratio 0..1, never goes backwards, 1 only when everything is decoded
 * @property {number} loaded bytes received
 * @property {number} total bytes expected (exact once every file has answered or `sizes` was given)
 * @property {number} done finished files
 * @property {number} count all files
 * @property {string} path file that just moved
 */

/**
 * File loader without three.js, for 2D games. Same as `createAssets` minus texture(), glb() and clone().
 * @param {object} [options]
 * @param {string} [options.base] folder put in front of bare paths, e.g. './assets/'. Paths starting with ./ ../ / or a scheme stay as they are.
 * @param {(p: Progress) => void} [options.onProgress] default listener for preload()
 * @param {Record<string, string|Uint8Array|ArrayBuffer>} [options.embedded] files bundled into the script: data: URLs, bytes or plain text
 * @param {Record<string, number>} [options.sizes] known byte sizes for exact totals from the first frame
 * @param {number} [options.maxTextureSize] shrink larger images while decoding, e.g. 1024 on phones. 0 keeps them
 * @param {number} [options.retries] extra attempts after a failed read, default 1
 * @param {number} [options.concurrency] parallel files in preload(), default 6
 */
export function createAssets2D(options = {}) {
  const { base = '', onProgress = null, embedded = null, sizes = null, maxTextureSize = 0, retries = 1, concurrency = 6 } = options;
  const cache = new Map();
  const ready = new Map();
  const cleanups = new Set();
  const trackers = new Map();
  let disposed = false;

  const resolve = (path) => (isAddress(path) ? path : base + path);
  const embeddedFile = (path) => embedded?.[path] ?? embedded?.[resolve(path)];

  async function drain(response, report) {
    const size = Number(response.headers?.get?.('content-length')) || 0;
    if (!report || !response.body?.getReader) {
      const buffer = await response.arrayBuffer();
      report?.(buffer.byteLength, buffer.byteLength);
      return buffer;
    }
    report(0, size);
    const reader = response.body.getReader();
    let out = new Uint8Array(size || 1 << 16);
    let length = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.byteLength > out.byteLength) {
        // Unknown or compressed length: grow geometrically.
        const bigger = new Uint8Array(Math.max(out.byteLength * 2, length + value.byteLength));
        bigger.set(out.subarray(0, length));
        out = bigger;
      }
      out.set(value, length);
      length += value.byteLength;
      report(length, Math.max(size, length));
    }
    report(length, length);
    return length === out.byteLength ? out.buffer : out.buffer.slice(0, length);
  }

  /** Raw read with one retry. Never cached: decoded results are. */
  async function read(path) {
    if (disposed) throw Error('assets were disposed');
    const report = trackers.get(path);
    const inline = embeddedFile(path);
    if (inline !== undefined) {
      const bytes =
        typeof inline !== 'string' ? inline : /^data:/i.test(inline) ? decodeDataUrl(inline).bytes : new TextEncoder().encode(inline);
      report?.(bytes.byteLength, bytes.byteLength);
      return exactBuffer(bytes);
    }
    if (/^data:/i.test(path)) return exactBuffer(decodeDataUrl(path).bytes);
    const url = resolve(path);
    let reason;
    for (let attempt = 0; attempt <= retries; attempt++) {
      if (attempt) await sleep(250 * attempt);
      try {
        // A plain string on purpose. The packaged frame does not resolve Request objects.
        const response = await fetch(url);
        if (!response.ok) {
          reason = 'HTTP ' + response.status;
          if (response.status === 404) break;
          continue;
        }
        return await drain(response, report);
      } catch (error) {
        reason = error?.message ?? String(error);
      }
    }
    throw Object.assign(
      Error('Could not load "' + url + '" (' + reason + '). Is the file copied into dist/ by build.mjs, with the same upper and lower case?'),
      { path, code: 'asset_missing' },
    );
  }

  /** Share one promise per key and forget failures, so a later call can try again. */
  function once(key, make) {
    let job = cache.get(key);
    if (!job) {
      job = Promise.resolve().then(make);
      cache.set(key, job);
      job.then(
        (value) => cache.get(key) === job && ready.set(key, value),
        () => cache.get(key) === job && cache.delete(key),
      );
    }
    return job;
  }

  const bytes = (path) => once('bytes:' + path, () => read(path));
  const text = (path) => once('text:' + path, async () => new TextDecoder().decode(await read(path)));
  const json = (path) =>
    once('json:' + path, async () => {
      const source = new TextDecoder().decode(await read(path));
      try {
        return JSON.parse(source);
      } catch (error) {
        throw Error('"' + path + '" is not valid JSON: ' + error.message);
      }
    });
  const url = (path) =>
    once('url:' + path, async () => {
      const data = await read(path);
      const mime = mimeType(path);
      if (!(await canUseBlobUrls())) return encodeDataUrl(data, mime);
      const address = URL.createObjectURL(new Blob([data], { type: mime }));
      cleanups.add(() => URL.revokeObjectURL(address));
      return address;
    });
  const image = (path) =>
    once('image:' + path, async () => {
      const picture = await decodeImage(await read(path), mimeType(path), { maxSize: maxTextureSize }).catch((error) => {
        throw error.path ? error : Error('"' + path + '": ' + error.message);
      });
      if (picture.close) cleanups.add(() => picture.close());
      return picture;
    });

  const loaders = { bytes, text, json, url, image };

  /**
   * Load many files with smooth, byte-accurate progress.
   * @param {(string|{path: string, as?: string, optional?: boolean, bytes?: number, [option: string]: any})[]} list
   *   Strings pick the loader from the extension (glb/gltf, json, txt, images, everything else as bytes).
   *   Objects choose it: `{ path: 'grass.webp', as: 'texture', repeat: 8 }`. `optional: true` resolves to null when missing.
   * @param {(p: Progress) => void} [listener] replaces onProgress for this call
   * @returns {Promise<Record<string, any>>} loaded values by path
   */
  async function preload(list, listener = onProgress) {
    const jobs = list.map((entry) => {
      const item = typeof entry === 'string' ? { path: entry } : { ...entry };
      item.as ??= KIND[extension(item.path)] ?? 'bytes';
      if (!loaders[item.as]) throw Error('assets.preload: unknown type "' + item.as + '" for ' + item.path);
      item.size = item.bytes ?? sizes?.[item.path] ?? 0;
      item.got = 0;
      item.done = false;
      return item;
    });
    const count = jobs.length;
    const out = {};
    let done = 0;
    let shown = 0;
    function report(path) {
      if (!listener) return;
      let known = 0;
      let knownCount = 0;
      let loaded = 0;
      for (const job of jobs) {
        if (job.size) {
          known += job.size;
          knownCount++;
        }
        loaded += job.got;
      }
      const average = knownCount ? known / knownCount : 1;
      const total = known + average * (count - knownCount);
      let decoded = 0;
      for (const job of jobs) if (job.done) decoded += job.size || average;
      const ratio = done === count ? 1 : Math.min(0.995, (loaded * 0.8 + decoded * 0.2) / (total || 1));
      shown = Math.max(shown, ratio);
      listener({ ratio: shown, loaded, total: Math.round(total), done, count, path });
    }
    report('');
    let next = 0;
    let failure = null;
    async function worker() {
      while (next < count && !failure) {
        const job = jobs[next++];
        trackers.set(job.path, (got, size) => {
          job.got = got;
          if (size) job.size = size;
          report(job.path);
        });
        try {
          out[job.path] = await loaders[job.as](job.path, job);
        } catch (error) {
          if (!job.optional) failure ??= error;
          out[job.path] = null;
        } finally {
          trackers.delete(job.path);
        }
        job.done = true;
        job.size ||= job.got;
        job.got = job.size;
        done++;
        report(job.path);
      }
    }
    await Promise.all(Array.from({ length: Math.min(concurrency, count) }, worker));
    if (failure) throw failure;
    return out;
  }

  return {
    /** @type {(path: string) => Promise<ArrayBuffer>} raw file, shared between callers: copy before changing it */
    bytes,
    /** @type {(path: string) => Promise<string>} */
    text,
    /** @type {(path: string) => Promise<any>} */
    json,
    /** @type {(path: string) => Promise<string>} blob: URL, or a data: URL where blobs are refused. For <audio>, CSS, <img> */
    url,
    /** @type {(path: string) => Promise<ImageBitmap|HTMLImageElement>} ready for drawImage */
    image,
    preload,
    /**
     * A value that already finished loading, without await. Throws when it was not preloaded.
     * @param {string} path
     * @param {string} [as] loader name, only needed when one file was loaded in two ways ('image' and 'texture')
     */
    get(path, as) {
      const find = (loader) => {
        for (const [key, value] of ready) if (key === loader + ':' + path || key.startsWith(loader + ':' + path + '|')) return { value };
      };
      const usual = KIND[extension(path)] ?? 'bytes';
      const found = as ? find(as) : [usual, ...Object.keys(loaders)].reduce((hit, loader) => hit ?? find(loader), undefined);
      if (!found) throw Error('"' + path + '"' + (as ? ' (' + as + ')' : '') + ' is not loaded yet. Preload it first.');
      return found.value;
    },
    /** Free URLs, bitmaps, textures and models created here. */
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const free of cleanups) free();
      cleanups.clear();
      cache.clear();
      ready.clear();
    },
    // Building blocks for createAssets, useKTX2 and useDraco.
    _: { read, once, resolve, cleanups, loaders, maxTextureSize, plugins: {} },
  };
}

function folderOf(path) {
  const slash = path.lastIndexOf('/');
  return slash < 0 ? '' : path.slice(0, slash + 1);
}

function freeModel(root) {
  const seen = new Set();
  root.traverse((node) => {
    if (node.geometry) seen.add(node.geometry);
    if (node.skeleton) seen.add(node.skeleton);
    for (const material of [node.material].flat()) {
      if (!material) continue;
      seen.add(material);
      for (const key in material) if (material[key]?.isTexture) seen.add(material[key]);
    }
  });
  for (const item of seen) item.dispose?.();
}

/**
 * Everything a three.js game loads: bytes, json, text, url, image, texture, glb, clone, preload, get, dispose.
 * Takes the same options as `createAssets2D`.
 *
 * @example
 * const assets = createAssets({ base: './assets/', onProgress: (p) => (bar.style.width = p.ratio * 100 + '%') });
 * await assets.preload(['hero.glb', 'level.json', { path: 'grass.webp', as: 'texture', repeat: 8 }]);
 * const hero = assets.clone(assets.get('hero.glb'));
 * scene.add(hero.scene);
 */
export function createAssets(options = {}) {
  const assets = createAssets2D(options);
  const { read, once, cleanups, loaders, maxTextureSize, plugins } = assets._;
  let meshopt;

  /**
   * @param {string} path
   * @param {object} [opt]
   * @param {boolean} [opt.srgb] true for colour maps (default), false for normal/roughness/height data
   * @param {boolean|number|[number, number]} [opt.repeat] true wraps, a number or pair also sets the repeat count
   * @param {number} [opt.anisotropy] default 4
   * @param {boolean} [opt.flipY] default true, like THREE.TextureLoader. Use false for glTF UVs
   * @param {boolean} [opt.mipmaps] default true
   * @param {boolean} [opt.pixelated] nearest filtering for pixel art
   * @returns {Promise<THREE.Texture>} shared between callers. Clone it to change its settings
   */
  function texture(path, opt = {}) {
    const { srgb = true, repeat = false, anisotropy = 4, flipY = true, mipmaps = true, pixelated = false } = opt;
    const key = ['texture:' + path, srgb, repeat, anisotropy, flipY, mipmaps, pixelated].join('|');
    return once(key, async () => {
      const mime = mimeType(path);
      const data = await read(path);
      let map;
      if (mime === 'image/ktx2') {
        if (!plugins.ktx2) throw Error('"' + path + '" is a KTX2 file. Call useKTX2(assets, renderer) first.');
        map = await parseKTX2(plugins.ktx2, data);
      } else {
        const picture = await decodeImage(data, mime, { flip: flipY, maxSize: maxTextureSize }).catch((error) => {
          throw Error('"' + path + '": ' + error.message);
        });
        map = new THREE.Texture(picture);
        // WebGL ignores flipY for ImageBitmap uploads, so those pixels were flipped while decoding.
        map.flipY = flipY && !picture.close;
        map.generateMipmaps = mipmaps;
        map.minFilter = mipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
      }
      map.name = path;
      map.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      map.anisotropy = anisotropy;
      if (pixelated) {
        map.magFilter = THREE.NearestFilter;
        map.minFilter = mipmaps ? THREE.NearestMipmapLinearFilter : THREE.NearestFilter;
      }
      if (repeat) {
        map.wrapS = map.wrapT = THREE.RepeatWrapping;
        if (repeat !== true) map.repeat.set(...(Array.isArray(repeat) ? repeat : [repeat, repeat]));
      }
      map.needsUpdate = true;
      cleanups.add(() => map.dispose());
      return map;
    });
  }

  function decoderFor(path) {
    return (meshopt ??= import('three/examples/jsm/libs/meshopt_decoder.module.js').then(async ({ MeshoptDecoder }) => {
      await MeshoptDecoder.ready;
      return MeshoptDecoder;
    })).catch(() => {
      throw Error('"' + path + '" uses meshopt compression, which needs WebAssembly. The single-file script format refuses it: use the html format or an uncompressed GLB.');
    });
  }

  /**
   * Load a .glb (or .gltf with files next to it). Embedded PNG, JPEG, WebP and AVIF textures decode without any URL,
   * meshopt and quantised meshes work out of the box, KTX2 and Draco after `useKTX2` / `useDraco`.
   * @param {string} path
   * @param {{ shadows?: boolean }} [opt] shadows (default true) makes every mesh cast and receive
   * @returns {Promise<{ scene: THREE.Group, animations: THREE.AnimationClip[] }>} shared: use clone() for more than one copy
   */
  function glb(path, { shadows = true } = {}) {
    return once('glb:' + path, async () => {
      const data = await read(path);
      const view = new DataView(data);
      const binary = data.byteLength > 20 && view.getUint32(0, true) === 0x46546c67;
      const source = new TextDecoder().decode(binary ? new Uint8Array(data, 20, Math.min(view.getUint32(12, true), data.byteLength - 20)) : data);
      if (!binary && !/^\s*\{/.test(source)) throw Error('"' + path + '" is not a glTF file');
      const loader = new GLTFLoader();
      if (source.includes('EXT_meshopt_compression')) loader.setMeshoptDecoder(await decoderFor(path));
      if (source.includes('KHR_draco_mesh_compression')) {
        if (!plugins.draco) throw Error('"' + path + '" uses Draco. Call useDraco(assets) first, or re-export it with meshopt compression.');
        loader.setDRACOLoader(plugins.draco);
      }
      if (source.includes('KHR_texture_basisu')) {
        if (!plugins.ktx2) throw Error('"' + path + '" has KTX2 textures. Call useKTX2(assets, renderer) first, or re-export it with WebP textures.');
        loader.setKTX2Loader(plugins.ktx2);
      }
      const folder = folderOf(path);
      loader.register((parser) => {
        // Replace the two places where GLTFLoader goes through URLs, which the packaged frame does not resolve.
        parser.loadBuffer = async (index) => {
          const def = parser.json.buffers[index];
          if (def.uri === undefined) return parser.extensions.KHR_binary_glTF.body;
          return read(/^data:/i.test(def.uri) ? def.uri : folder + decodeURIComponent(def.uri));
        };
        parser.loadImageSource = (index) => {
          const known = parser.sourceCache[index];
          if (known) return known.then((map) => map.clone());
          return (parser.sourceCache[index] = readImage(parser, index));
        };
        return { name: 'ONVO_package_files' };
      });
      async function readImage(parser, index) {
        const def = parser.json.images[index];
        const inline = def.uri && /^data:/i.test(def.uri);
        const mime = def.mimeType || (inline ? decodeDataUrl(def.uri).mime : mimeType(def.uri ?? ''));
        try {
          const pixels =
            def.bufferView !== undefined
              ? await parser.getDependency('bufferView', def.bufferView)
              : await read(inline ? def.uri : folder + decodeURIComponent(def.uri));
          let map;
          if (mime === 'image/ktx2') map = await parseKTX2(plugins.ktx2, pixels);
          else {
            map = new THREE.Texture(await decodeImage(pixels, mime, { maxSize: maxTextureSize }));
            map.needsUpdate = true;
          }
          map.userData.mimeType = mime;
          return map;
        } catch (error) {
          console.warn('assets: texture ' + index + ' of "' + path + '" failed: ' + error.message);
          throw error;
        }
      }
      const gltf = await loader.parseAsync(data, folder).catch((error) => {
        throw Error('Could not read "' + path + '": ' + (error?.message ?? error));
      });
      if (shadows)
        gltf.scene.traverse((node) => {
          if (node.isMesh) node.castShadow = node.receiveShadow = true;
        });
      cleanups.add(() => freeModel(gltf.scene));
      return { scene: gltf.scene, animations: gltf.animations, userData: gltf.userData };
    });
  }

  /**
   * Independent copy of a loaded model. Skinned meshes get their own skeleton. Geometry and materials stay shared.
   * @param {{ scene: THREE.Object3D, animations?: THREE.AnimationClip[] }|THREE.Object3D} gltf
   * @param {{ materials?: boolean }} [opt] materials: true also copies materials, to recolour one instance
   * @returns {{ scene: THREE.Object3D, animations: THREE.AnimationClip[] }}
   */
  function clone(gltf, { materials = false } = {}) {
    const source = gltf.isObject3D ? gltf : gltf.scene;
    const scene = cloneSkinned(source);
    if (materials) {
      const copies = new Map();
      const copy = (material) => {
        if (!copies.has(material)) copies.set(material, material.clone());
        return copies.get(material);
      };
      scene.traverse((node) => {
        if (node.material) node.material = Array.isArray(node.material) ? node.material.map(copy) : copy(node.material);
      });
    }
    return { scene, animations: gltf.animations ?? source.animations ?? [] };
  }

  loaders.texture = texture;
  loaders.glb = glb;
  return Object.assign(assets, { texture, glb, clone });
}

function parseKTX2(loader, data) {
  // The transcoder takes ownership of its buffer.
  return Promise.race([loader.broken, new Promise((resolve, reject) => loader.parse(data.slice(0), resolve, reject))]);
}

// The Basis transcoder writes its bindings as source text and runs it with `new Function`, which ONVO's player refuses.
// These closures do the same work without generated code.
const PLAIN_BINDINGS = [
  [
    'var invokerFn=newFunc(Function,args)(...closureArgs);',
    `var invokerFn=function(...given){
      if(given.length!==argCount-2)throwBindingError('function '+humanName+' called with '+given.length+' arguments, expected '+(argCount-2));
      var stack=needsDestructorStack?[]:null;
      var self=isClassMethodFunc?argTypes[1]['toWireType'](stack,this):undefined;
      var wired=given.map((value,n)=>argTypes[n+2]['toWireType'](stack,value));
      var result=isClassMethodFunc?cppInvokerFunc(cppTargetFunc,self,...wired):cppInvokerFunc(cppTargetFunc,...wired);
      if(needsDestructorStack)runDestructors(stack);
      else for(var n=isClassMethodFunc?1:2;n<argCount;++n)if(argTypes[n].destructorFunction!==null)argTypes[n].destructorFunction(n===1?self:wired[n-2]);
      if(returns)return argTypes[0]['fromWireType'](result);
    };`,
  ],
  [
    'var invokerFunction=newFunc(Function,params)(...args);',
    `var invokerFunction=function(obj,func,destructorsRef,packed){
      var values=[];
      for(var n=0,at=0;n<argCount;at+=types[n]['argPackAdvance'],++n)values.push(types[n].readValueFromPointer(packed+at));
      var result=kind===1?new func(...values):kind===0?func.call(obj,...values):func.call(...values);
      if(!retType.isVoid)return emval_returnValue(retType,destructorsRef,result);
    };`,
  ],
];

/**
 * Enable KTX2/Basis textures. Ship `basis_transcoder.js` and `basis_transcoder.wasm`
 * (three/examples/jsm/libs/basis) in `folder`. Needs WebAssembly and blob workers: html format only.
 * @param {ReturnType<typeof createAssets>} assets
 * @param {THREE.WebGLRenderer} renderer
 * @param {string} [folder]
 */
export async function useKTX2(assets, renderer, folder = './assets/basis/') {
  const { KTX2Loader } = await import('three/examples/jsm/loaders/KTX2Loader.js');
  const { read, plugins, cleanups } = assets._;
  const [script, wasm] = await Promise.all([read(folder + 'basis_transcoder.js'), read(folder + 'basis_transcoder.wasm')]);
  const loader = new KTX2Loader();
  // Hand the files over directly. The loader itself would ask for them with a Request.
  loader.detectSupport(renderer);
  const worker = KTX2Loader.BasisWorker.toString();
  const transcoder = PLAIN_BINDINGS.reduce((text, [from, to]) => text.replace(from, () => to), new TextDecoder().decode(script));
  // A worker that cannot start never answers. Without this, loading would wait forever.
  let fail;
  loader.broken = new Promise((_, reject) => (fail = reject));
  loader.broken.catch(() => {});
  const body = [
    'let _EngineFormat = ' + JSON.stringify(KTX2Loader.EngineFormat),
    'let _EngineType = ' + JSON.stringify(KTX2Loader.EngineType),
    'let _TranscoderFormat = ' + JSON.stringify(KTX2Loader.TranscoderFormat),
    'let _BasisFormat = ' + JSON.stringify(KTX2Loader.BasisFormat),
    transcoder,
    "addEventListener('unhandledrejection', (event) => setTimeout(() => { throw event.reason; }));",
    worker.substring(worker.indexOf('{') + 1, worker.lastIndexOf('}')),
  ].join('\n');
  loader.workerSourceURL = URL.createObjectURL(new Blob([body], { type: 'text/javascript' }));
  loader.transcoderBinary = wasm;
  loader.workerPool.setWorkerLimit(2);
  loader.workerPool.setWorkerCreator(() => {
    const thread = new Worker(loader.workerSourceURL);
    thread.onerror = (event) => fail(Error('the KTX2 transcoder did not start (' + (event.message || 'worker refused') + ')'));
    const transcoderBinary = wasm.slice(0);
    thread.postMessage({ type: 'init', config: loader.workerConfig, transcoderBinary }, [transcoderBinary]);
    return thread;
  });
  loader.transcoderPending = Promise.resolve();
  plugins.ktx2 = loader;
  cleanups.add(() => loader.dispose());
  return assets;
}

/**
 * Enable Draco meshes. Ship `draco_wasm_wrapper.js` and `draco_decoder.wasm` (three/examples/jsm/libs/draco/gltf)
 * in `folder`. Html format only. Prefer re-exporting with meshopt: `gltf-transform meshopt in.glb out.glb`.
 * @param {ReturnType<typeof createAssets>} assets
 * @param {string} [folder]
 */
export async function useDraco(assets, folder = './assets/draco/') {
  const { DRACOLoader } = await import('three/examples/jsm/loaders/DRACOLoader.js');
  const { read, plugins, cleanups } = assets._;
  const loader = new DRACOLoader();
  loader.setWorkerLimit(2);
  loader._loadLibrary = async (name, type) => {
    const data = await read(folder + name);
    return type === 'text' ? new TextDecoder().decode(data) : data;
  };
  loader.preload();
  plugins.draco = loader;
  cleanups.add(() => loader.dispose());
  return assets;
}

// ---------------------------------------------------------------- localStorage for captured code

const STORAGE_LIMIT = 124 * 1024; // One ONVO document holds 128 KiB of JSON.
const TEMPORARY = ['offline', 'timeout', 'rate_limited', 'rate_limit', 'storage_unavailable'];

/**
 * Give captured code a working `localStorage` / `sessionStorage` inside the opaque frame, where touching the real one throws.
 * Installs synchronously. Values live in memory and are written to `game.storage` (one document) shortly after each change.
 *
 * @example
 * mount(root, game) {
 *   installStorageShim(game).ready.then(() => startOriginalGame(root));
 * }
 *
 * @param {{ storage?: { get: Function, set: Function } }} game ONVO context. Without storage the shim is memory only
 * @param {object} [options]
 * @param {string} [options.key] document name in game.storage
 * @param {number} [options.delay] ms to wait for more changes before writing
 * @param {number} [options.wait] ms to wait for the saved values. Later answers are ignored and nothing is saved in this session,
 *   because a game that started without its values would write defaults over real progress
 * @param {object} [options.target] window to patch
 * @returns {{ ready: Promise<{persisted: boolean}>, local: Storage, session: Storage, flush: () => Promise<void>, uninstall: () => void }}
 *   `ready` resolves once saved values are in place (at the latest after `wait`) and never rejects
 */
export function installStorageShim(game, { key = 'local-storage', delay = 800, wait = 4000, target = globalThis } = {}) {
  const storage = game?.storage ?? null;
  const dirty = new Map(); // key -> string, or null for a removal, since the last successful write
  let revision = null;
  let loaded = false;
  let healthy = !!storage;
  let timer = 0;
  let writing = null;
  let failures = 0;
  let warned = false;
  let removed = false;

  const localData = new Map();
  const local = storageFace(localData, (name, value) => {
    dirty.set(name, value);
    schedule(delay);
  });
  const session = storageFace(new Map(), () => {});

  const reasonOf = (error) => String(error?.code ?? error?.message ?? error);
  function stop(reason) {
    if (healthy) console.warn('storage shim: ' + reason + ', changes stay in memory only');
    healthy = false;
  }

  function schedule(ms) {
    if (ms < 0 || !healthy || !loaded || removed || timer || !dirty.size) return;
    timer = setTimeout(() => {
      timer = 0;
      void flush();
    }, ms);
  }

  function snapshot() {
    const items = Object.fromEntries(localData);
    if (new TextEncoder().encode(JSON.stringify(items)).length <= STORAGE_LIMIT) return items;
    if (!warned) console.warn('storage shim: more than 124 KiB in localStorage, not saved until it is smaller');
    warned = true;
    return null;
  }

  /** Take over the stored document. Keys changed here since the last save keep our value. */
  async function read() {
    const saved = await storage.get(key);
    if (!healthy) return;
    const items = saved ? saved.value?.items : {};
    if (!items || typeof items !== 'object') throw Error('unknown format of "' + key + '"');
    revision = saved?.revision ?? null;
    for (const name of [...localData.keys()]) if (!dirty.has(name) && !Object.hasOwn(items, name)) localData.delete(name);
    for (const [name, value] of Object.entries(items)) if (!dirty.has(name) && typeof value === 'string') localData.set(name, value);
  }

  async function load() {
    for (let attempt = 1; healthy; attempt++) {
      try {
        await read();
        loaded = healthy;
        return;
      } catch (error) {
        const reason = reasonOf(error);
        if (attempt === 3 || !TEMPORARY.includes(reason)) return stop('could not read saved values (' + reason + ')');
        await sleep(250 * attempt);
      }
    }
  }

  /** @returns {Promise<number>} ms until the next look at `dirty`, -1: only a new change needs another write */
  async function write() {
    for (let attempt = 0; attempt < 3; attempt++) {
      const items = snapshot();
      if (!items) return -1;
      const sent = new Map(dirty);
      let reason;
      try {
        const saved = await storage.set(key, { schema: 1, items }, revision);
        revision = saved?.revision ?? revision;
        for (const [name, value] of sent) if (dirty.get(name) === value) dirty.delete(name);
        failures = 0;
        return delay;
      } catch (error) {
        reason = reasonOf(error);
      }
      if (reason === 'conflict') {
        // Another tab or device saved first, or our last write arrived after a timeout.
        try {
          await read();
          continue;
        } catch (error) {
          reason = reasonOf(error);
        }
      }
      if (TEMPORARY.includes(reason)) return Math.min(4000 * 2 ** failures++, 60000);
      stop('saving failed (' + reason + ')');
      return -1;
    }
    return 4000;
  }

  /** Write now. Resolves after the attempt, never rejects. */
  function flush() {
    clearTimeout(timer);
    timer = 0;
    if (writing) return writing.then(flush);
    if (!healthy || !loaded || !dirty.size) return Promise.resolve();
    writing = write().then((next) => {
      writing = null;
      schedule(next);
    });
    return writing;
  }

  let limit = 0;
  const ready = storage
    ? Promise.race([load(), new Promise((done) => (limit = setTimeout(done, wait)))]).then(() => {
        clearTimeout(limit);
        if (!loaded) stop('saved values did not arrive in time');
        schedule(delay);
        return { persisted: healthy };
      })
    : Promise.resolve({ persisted: false });

  const previous = {};
  for (const [name, value] of [['localStorage', local], ['sessionStorage', session]]) {
    previous[name] = Object.getOwnPropertyDescriptor(target, name);
    Object.defineProperty(target, name, { configurable: true, enumerable: true, get: () => value });
  }
  const doc = target.document;
  let cookies = false;
  if (doc) {
    try {
      void doc.cookie;
    } catch {
      // Reading document.cookie throws in the opaque frame too.
      Object.defineProperty(doc, 'cookie', { configurable: true, get: () => '', set: () => {} });
      cookies = true;
    }
  }
  const leaving = () => {
    if (!doc || doc.visibilityState === 'hidden') void flush();
  };
  doc?.addEventListener?.('visibilitychange', leaving);
  target.addEventListener?.('pagehide', flush);

  return {
    ready,
    local,
    session,
    flush,
    uninstall() {
      void flush();
      removed = true;
      doc?.removeEventListener?.('visibilitychange', leaving);
      target.removeEventListener?.('pagehide', flush);
      for (const name of ['localStorage', 'sessionStorage']) {
        delete target[name];
        if (previous[name]) Object.defineProperty(target, name, previous[name]);
      }
      if (cookies) delete doc.cookie;
    },
  };
}

/** The Storage interface over a Map, including `localStorage.name = value` style access. */
function storageFace(data, changed) {
  const api = {
    getItem: (name) => data.get(String(name)) ?? null,
    setItem(name, value) {
      name = String(name);
      value = String(value);
      if (data.get(name) === value) return;
      data.set(name, value);
      changed(name, value);
    },
    removeItem(name) {
      name = String(name);
      if (data.delete(name)) changed(name, null);
    },
    clear() {
      for (const name of [...data.keys()]) api.removeItem(name);
    },
    key: (index) => [...data.keys()][index] ?? null,
  };
  return new Proxy(api, {
    get(_, name) {
      if (name === 'length') return data.size;
      if (name in api) return api[name];
      return typeof name === 'string' ? data.get(name) : undefined;
    },
    set(_, name, value) {
      api.setItem(name, value);
      return true;
    },
    has: (_, name) => name in api || data.has(name),
    deleteProperty(_, name) {
      api.removeItem(name);
      return true;
    },
    ownKeys: () => [...data.keys()],
    getOwnPropertyDescriptor: (_, name) =>
      data.has(name) ? { value: data.get(name), writable: true, enumerable: true, configurable: true } : undefined,
  });
}
