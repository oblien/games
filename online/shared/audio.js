/**
 * audio.js - complete game audio on WebAudio: mixer, generated and packaged sounds, spatial falloff, music.
 *
 *   const audio = createAudio({ music: { lobby: 'sunny', match: 'battle' } });
 *   audio.play('coin');                                  // one of 150+ ready sounds
 *   audio.music.play('match', { intensity: 0.4 });       // generated songs, see music-engine.js
 *   return { sound: audio.enabled };                     // ONVO's sound switch
 *
 * No asset files are needed. Sounds are synthesised in a blob worker (or in short slices on the main thread where
 * workers are refused) and then played as plain buffers, so a busy scene costs almost nothing.
 * Safe to call from Node: without WebAudio every method is a no-op that returns the same shapes.
 * Full guide: docs/audio.md
 */
import { synthKernel, library, groups, aliases } from './audio-library.js';
import { instrumentKernel, songs, createSongPlayer } from './music-engine.js';

/** Reverbs for the world, see `audio.space()`. */
export const spaces = {
  none: null,
  open: { seconds: 0.8, damp: 0.8, early: 0.25, delay: 0.018, size: 1.5, mix: 0.09 },
  room: { seconds: 0.5, damp: 0.6, early: 0.8, delay: 0.003, size: 0.5, mix: 0.16 },
  hall: { seconds: 2, damp: 0.55, early: 0.4, delay: 0.02, size: 1.6, mix: 0.22 },
  arena: { seconds: 1.6, damp: 0.6, early: 0.5, delay: 0.035, size: 2.4, mix: 0.2 },
  street: { seconds: 1, damp: 0.5, early: 1, delay: 0.012, size: 1.7, mix: 0.16 },
  forest: { seconds: 0.9, damp: 0.9, early: 0.3, delay: 0.03, size: 2.2, mix: 0.13 },
  cave: { seconds: 2.8, damp: 0.35, early: 0.6, delay: 0.022, size: 2, mix: 0.34 },
  water: { seconds: 2, damp: 0.92, early: 0.2, delay: 0.01, size: 1, mix: 0.36 },
};

const BUSES = ['sfx', 'ui', 'music', 'ambience'];
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'keydown', 'click'];
const simple = (name) => String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const clock = () => performance.now();
/** A finite number, or the default. One NaN on an AudioParam would throw in the middle of a game's frame. */
const num = (v, otherwise) => (Number.isFinite(v) ? v : otherwise);
const isPath = (s) => /[./]/.test(s) || /^(data|blob):/i.test(s);
const isBytes = (v) => v instanceof ArrayBuffer || ArrayBuffer.isView(v);
const isBuffer = (v) => !!v && typeof v.getChannelData === 'function';

/** {x, y, z}, [x, y, z] or a three.js object -> a copy of its coordinates. */
function point(p) {
  if (!p) return null;
  const m = p.isObject3D && p.matrixWorld?.elements;
  if (m) return { x: m[12], y: m[13], z: m[14] };
  return p.length > 1 ? { x: p[0], y: p[1], z: p[2] ?? 0 } : { x: p.x ?? 0, y: p.y ?? 0, z: p.z ?? 0 };
}

/** Moves a gain without clicks and always knows where it is: not every browser reports the value of a moving parameter. */
function fader(param, value) {
  let from = value, to = value, start = 0, end = 0, tau = 0;
  const at = (t) => (t <= start ? from : tau ? to + (from - to) * Math.exp((start - t) / tau) : t >= end ? to : from + ((to - from) * (t - start)) / (end - start));
  const turn = (goal, t) => {
    from = at(t);
    to = goal;
    start = t;
    param.cancelScheduledValues(t);
    param.setValueAtTime(from, t);
  };
  return {
    /** Straight line that ends exactly on the goal. */
    line(goal, t, seconds) {
      turn(goal, t);
      tau = 0;
      end = t + Math.max(0.005, seconds);
      param.linearRampToValueAtTime(goal, end);
    },
    /** Soft approach, for values that change all the time. */
    glide(goal, t, seconds) {
      turn(goal, t);
      tau = Math.max(0.005, seconds / 3);
      param.setTargetAtTime(goal, t, tau);
    },
  };
}

/** The handle returned when a sound is not played (muted, too far, rate limited). Safe to use like a real one. */
const DEAD = Object.freeze({ name: '', playing: false, volume: 0, stop() {}, fade: () => DEAD, set: () => DEAD });

const catalog = new Map(); // simplified name -> [name, recipe]
function lookup(key) {
  if (!catalog.size) {
    for (const [group, set] of Object.entries(library)) for (const [name, recipe] of Object.entries(set)) catalog.set(simple(name), [name, { group, ...groups[group], ...recipe }]);
    for (const [from, to] of Object.entries(aliases)) if (!catalog.has(simple(from))) catalog.set(simple(from), catalog.get(simple(to)));
  }
  return catalog.get(key);
}

/** Names of all ready-made sounds, by group. */
export function soundNames() {
  return Object.fromEntries(Object.entries(library).map(([group, set]) => [group, Object.keys(set)]));
}

/** Runs DSP jobs, most urgent first, in a worker when the page allows it. */
function createFarm(allowWorker) {
  const queue = [], flying = new Map();
  let worker = null, up = false, broken = !allowWorker || !workerAllowed(), id = 0, timer = 0, local = null, closed = false, watchdog = 0;

  function workerAllowed() {
    if (typeof Worker !== 'function' || typeof Blob !== 'function' || typeof URL.createObjectURL !== 'function') return false;
    // The strict script packaging has a policy without worker-src: asking anyway would only log a violation.
    const policy = globalThis.document?.querySelector?.('meta[http-equiv="Content-Security-Policy" i]')?.content;
    return !policy || /worker-src[^;]*blob:/.test(policy);
  }
  function kernels() {
    if (!local) {
      const dsp = synthKernel(), band = instrumentKernel(dsp);
      local = { sound: dsp.steps, impulse: dsp.impulse, note: band.render };
    }
    return local;
  }
  function giveUp() {
    broken = true;
    clearTimeout(watchdog);
    worker?.terminate();
    worker = null;
    queue.push(...flying.values());
    flying.clear();
    pump();
  }
  function hire() {
    try {
      const code = `const dsp=(${synthKernel})(),band=(${instrumentKernel})(dsp),run={sound:dsp.render,impulse:dsp.impulse,note:band.render};` +
        'onmessage=(e)=>{const{id,kind,args}=e.data;try{const out=run[kind](...args);postMessage({id,out},out.channels.map((c)=>c.buffer))}' +
        'catch(x){postMessage({id,error:String((x&&x.message)||x)})}};postMessage({up:1})';
      const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
      worker = new Worker(url);
      watchdog = setTimeout(giveUp, 4000);
      worker.onerror = (e) => {
        e.preventDefault?.();
        giveUp();
      };
      worker.onmessage = ({ data }) => {
        if (data.up) {
          up = true;
          clearTimeout(watchdog);
          URL.revokeObjectURL(url);
          return pump();
        }
        const job = flying.get(data.id);
        flying.delete(data.id);
        if (job) data.error ? job.reject(Error(data.error)) : job.resolve(data.out);
        pump();
      };
    } catch {
      giveUp();
    }
  }
  const urgent = (job) => job.priority >= 100;
  function next() {
    let best = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i].priority > queue[best].priority) best = i;
    return queue.splice(best, 1)[0];
  }
  function pump() {
    if (closed || !queue.length) return;
    if (!broken) {
      if (!worker) hire();
      while (up && queue.length && flying.size < 2) {
        const job = next();
        flying.set(job.id, job);
        try {
          worker.postMessage({ id: job.id, kind: job.kind, args: job.args });
        } catch (error) { // a recipe that cannot be cloned
          flying.delete(job.id);
          job.reject(error);
        }
      }
      if (!broken && (up || !queue.some(urgent))) return; // while the worker starts, urgent sounds are made right here
    }
    if (timer && !queue.some(urgent)) return;
    clearTimeout(timer); // something is wanted right now: do not wait for the next slice
    timer = setTimeout(function slice() {
      timer = 0;
      const from = clock();
      while (!closed && queue.length && (broken || queue.some(urgent)) && clock() - from < 3) {
        const job = next();
        try { // long sounds come as generators: do one piece, then look again what is most urgent
          const out = job.steps ? job.steps.next() : kernels()[job.kind](...job.args);
          if (typeof out.next === 'function') {
            job.steps = out;
            job.priority += 0.5; // finish what was started before beginning its equals
          } else if (!job.steps || out.done) job.resolve(job.steps ? out.value : out);
          if (job.steps && !out.done) queue.push(job);
        } catch (error) {
          job.reject(error);
        }
      }
      if (!closed && queue.length && (broken || queue.some(urgent))) timer = setTimeout(slice, clock() - from > 6 ? 20 : 4);
      else pump();
    }, 0);
  }
  return {
    /** @returns {{promise: Promise<object>, priority: number}} */
    add(kind, args, priority = 0) {
      const job = { id: ++id, kind, args, priority };
      job.promise = new Promise((resolve, reject) => {
        job.resolve = resolve;
        job.reject = reject;
      });
      job.promise.catch(() => {});
      queue.push(job);
      pump();
      return job;
    },
    /** Call after raising a priority. */
    hurry: pump,
    get waiting() {
      return queue.length + flying.size;
    },
    get threaded() {
      return !broken;
    },
    close() {
      closed = true;
      clearTimeout(timer);
      clearTimeout(watchdog);
      worker?.terminate();
      worker = null;
    },
  };
}

/**
 * Create the game's audio. Call it once, early. It opens the device by itself on the first tap, click or key.
 *
 * @param {object} [options]
 * @param {Object<string, string|string[]|ArrayBuffer|AudioBuffer|object>} [options.sounds] Your names. A value is a packaged
 *   file ('./assets/hit.mp3'), several files used as random variants, bytes, a ready-made sound name, a recipe, or
 *   `{ url, volume, bus, loop, fallback, ... }`.
 * @param {Object<string, string|object>} [options.music] Your names for songs: a preset ('sunny'), a file path, a song object or
 *   `{ url, volume, loopStart, loopEnd, stream }`.
 * @param {number} [options.volume=0.9] Master volume 0..1.
 * @param {{sfx?: number, ui?: number, music?: number, ambience?: number}} [options.volumes] Start volume per bus.
 * @param {string[]} [options.preload] Sound or group names to synthesise right away (others are made on first use).
 * @param {{near?: number, far?: number, rolloff?: number, width?: number}} [options.spatial] In your world units.
 *   Full volume inside `near`, silence at `far`. Defaults suit metres: near 5, far 70.
 * @param {string} [options.space='open'] World reverb, see `spaces`.
 * @param {number} [options.voices=32] Sounds at once (20 on weak phones).
 * @param {'auto'|'high'|'low'} [options.quality='auto'] 'low' shortens reverbs and thins chords. 'auto' picks it on phones with little memory.
 * @param {'mute'|'play'} [options.background='mute'] What happens while the tab is hidden.
 * @param {boolean} [options.worker=true] Set false to force synthesis on the main thread.
 * @param {BaseAudioContext} [options.context] Bring your own context (tests, offline rendering).
 */
export function createAudio(options = {}) {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  const supported = !!(options.context || Context);
  const offline = typeof options.context?.startRendering === 'function';
  const field = { near: 5, far: 70, rolloff: 1, width: 0.85 }, level = { master: num(options.volume, 0.9), sfx: 1, ui: 1, music: 1, ambience: 1 };
  for (const key in field) field[key] = num(options.spatial?.[key], field[key]);
  for (const bus of BUSES) level[bus] = num(options.volumes?.[bus], 1);
  const farm = supported ? createFarm(options.worker !== false) : null;
  const entries = new Map(), voices = new Set(), held = new Set(), warned = new Set();
  const ear = { x: 0, y: 0, z: 0, yaw: 0 };
  let ctx = null, graph = null, on = true, disposed = false, moved = 0, asked = -1e9, sleep = 0, duckEnd = 0, duckDeep = 1, muffled = 0;
  let spaceName = options.space ?? 'open';
  const lite = options.quality === 'low' || (options.quality !== 'high' && weakDevice()), limit = options.voices ?? (lite ? 20 : 32);

  const hidden = () => options.background !== 'play' && !!globalThis.document?.hidden;
  const live = () => on && !disposed && !hidden();
  const audible = () => !!ctx && live() && (offline || ctx.state === 'running');
  const warn = (key, text) => {
    if (warned.has(key)) return;
    warned.add(key);
    console.warn('[audio] ' + text);
  };

  // ---------------------------------------------------------------- device and mixer

  function open() {
    if (ctx || !supported || disposed) return;
    try {
      ctx = options.context || new Context({ latencyHint: 'interactive' });
    } catch {
      return;
    }
    const gain = (value, to) => {
      const g = ctx.createGain();
      g.gain.value = value;
      if (to) g.connect(to);
      return g;
    };
    const master = gain(level.master, ctx.destination);
    // Limiter, then a soft ceiling that can never pass 1.0
    const ceiling = ctx.createWaveShaper();
    ceiling.curve = ceilingCurve();
    ceiling.connect(master);
    const makeup = gain(LIMITER_TRIM, ceiling);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.14;
    limiter.connect(makeup);
    const muffle = ctx.createBiquadFilter();
    muffle.type = 'lowpass';
    muffle.frequency.value = 20000;
    muffle.Q.value = 0.5;
    muffle.connect(limiter);
    const duckMusic = gain(1, muffle), duckAmbience = gain(1, muffle);
    const buses = { sfx: gain(level.sfx, muffle), ui: gain(level.ui, limiter), music: gain(level.music, duckMusic), ambience: gain(level.ambience, duckAmbience) };
    const send = gain(1);
    graph = { master, limiter, muffle, duckMusic, duckAmbience, buses, send, reverb: null };
    buses.sfx.connect(send);
    if (!offline) {
      ctx.onstatechange = () => ctx?.state === 'running' && wake();
      try { // old iOS only opens up when something is started inside the gesture
        const blip = ctx.createBufferSource();
        blip.buffer = ctx.createBuffer(1, 1, 22050);
        blip.connect(ctx.destination);
        blip.start(0);
      } catch {}
    }
    setSpace(spaceName);
    if (muffled) setMuffle(muffled, 0);
    if (!live()) master.gain.value = 0;
    wake();
  }

  /** Start everything that was asked for before the device was open. */
  function wake() {
    for (const v of [...held]) {
      held.delete(v);
      if (!v.over) launch(v);
    }
    music.sync();
  }

  function refresh() {
    if (!ctx || offline || disposed) return;
    clearTimeout(sleep);
    const t = ctx.currentTime;
    graph.master.gain.cancelScheduledValues(t);
    if (live()) {
      if (ctx.state !== 'running') ctx.resume?.()?.catch?.(() => {});
      graph.master.gain.setTargetAtTime(level.master, t, 0.03);
    } else {
      graph.master.gain.setTargetAtTime(0, t, 0.025);
      sleep = setTimeout(() => {
        if (ctx && !live() && ctx.state === 'running') ctx.suspend?.()?.catch?.(() => {});
      }, 160);
    }
  }

  /**
   * Open the audio device. Runs by itself on the first gesture, so calling it is optional.
   * @returns {Promise<boolean>} true when sound can be heard
   */
  function unlock() {
    if (!supported || disposed) return Promise.resolve(false);
    asked = clock();
    open();
    if (!ctx || offline || !live() || ctx.state === 'running') return Promise.resolve(!!ctx && live());
    refresh();
    return Promise.resolve(ctx.resume?.()).then(() => ctx?.state === 'running', () => false);
  }
  const onGesture = () => {
    if (globalThis.navigator?.userActivation?.isActive === false) return; // a finger that goes down does not count yet
    if (!ctx || (ctx.state !== 'running' && live())) void unlock();
  };
  const onVisible = () => refresh();
  if (supported && !options.context && globalThis.addEventListener) {
    for (const type of GESTURES) addEventListener(type, onGesture, { capture: true, passive: true });
    globalThis.document?.addEventListener('visibilitychange', onVisible);
    addEventListener('pageshow', onVisible);
  }

  // ---------------------------------------------------------------- sounds

  /** Turn any accepted value into an entry. */
  function makeEntry(name, value) {
    const e = { name, spec: {}, recipe: null, files: [], buffers: [], jobs: [], ready: null, last: -1e9, lastPick: -1, failed: false, volume: 1 };
    if (typeof value === 'string' && !isPath(value)) {
      const found = lookup(simple(value));
      if (!found) {
        warn('lib:' + value, 'there is no ready-made sound called "' + value + '"');
        return null;
      }
      value = found[1];
    }
    if (typeof value === 'string' || isBytes(value) || isBuffer(value)) e.files = [value];
    else if (Array.isArray(value)) e.files = value.slice();
    else if (value && typeof value === 'object') {
      if (typeof value.volume === 'number') { // loudness of the finished sound. Inside a recipe it would be normalised away
        e.volume = num(value.volume, 1);
        const { volume, ...rest } = value;
        value = rest;
      }
      if (value.use) {
        const found = lookup(simple(value.use));
        if (!found) {
          warn('lib:' + value.use, 'there is no ready-made sound called "' + value.use + '"');
          return null;
        }
        value = { ...found[1], ...value };
      }
      if (value.url || value.data) e.files = [].concat(value.url ?? value.data);
      else e.recipe = value;
      e.spec = value;
    } else return null;
    const { bus, priority, max, gap, vary } = e.spec;
    e.bus = BUSES.includes(bus) ? bus : 'sfx';
    e.priority = num(priority, 5);
    e.max = num(max, 4);
    e.gap = num(gap, 0.04) * 1000;
    e.vary = Array.isArray(vary) ? [num(vary[0], 0), num(vary[1], 0)] : vary === undefined || vary === true ? [60, 0.1] : [num(vary, 0), 0];
    e.loop = !!e.spec.loop;
    return e;
  }

  function entry(name) {
    let e = entries.get(name);
    if (e !== undefined) return e;
    const key = simple(name);
    for (const [other, value] of entries) if (value && simple(other) === key) e = value;
    if (!e) {
      const found = lookup(key);
      if (found) e = entries.get(found[0]) || makeEntry(found[0], found[1]);
      if (e) entries.set(e.name, e);
      else warn('name:' + name, 'unknown sound "' + name + '"');
    }
    entries.set(name, e || null);
    return e || null;
  }

  function toBuffer({ channels, sampleRate }) {
    const length = channels[0].length;
    let buffer;
    if (ctx) buffer = ctx.createBuffer(channels.length, length, sampleRate);
    else if (typeof AudioBuffer === 'function') {
      try {
        buffer = new AudioBuffer({ numberOfChannels: channels.length, length, sampleRate });
      } catch {}
    }
    buffer ??= new Offline(1, 1, 44100).createBuffer(channels.length, length, sampleRate);
    channels.forEach((data, i) => (buffer.copyToChannel ? buffer.copyToChannel(data, i) : buffer.getChannelData(i).set(data)));
    return buffer;
  }

  /** Read and decode one packaged file. Accepts paths, data: URLs, bytes and ready buffers. */
  async function decode(source) {
    if (isBuffer(source)) return source;
    let bytes;
    if (typeof source === 'string') {
      if (/^data:/i.test(source)) { // fetch refuses data: URLs in the strict packaging
        const raw = atob(source.slice(source.indexOf(',') + 1));
        bytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        bytes = bytes.buffer;
      } else {
        const r = await fetch(source); // must stay a plain string: the ONVO packaging only resolves strings
        if (!r.ok) throw Error('HTTP ' + r.status);
        bytes = await r.arrayBuffer();
      }
    } else bytes = ArrayBuffer.isView(source) ? source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength) : source.slice(0);
    const decoder = ctx && !offline ? ctx : new Offline(1, 1, ctx?.sampleRate || 44100);
    return new Promise((resolve, reject) => { // old Safari only knows the callback form
      const p = decoder.decodeAudioData(bytes, resolve, reject);
      p?.then?.(resolve, reject);
    });
  }

  /** One item of a list of variants: a file, bytes, a buffer, or the name or recipe of a generated sound. */
  async function variant(e, source, priority) {
    if (isBytes(source) || isBuffer(source) || (typeof source === 'string' && isPath(source))) return [await decode(source)];
    const made = makeEntry(e.name, source);
    if (!made) throw Error('neither a file nor a sound');
    await load(made, priority);
    await made.all;
    return made.buffers;
  }

  /** Make sure a sound is being prepared. Resolves with the first usable buffer. */
  function load(e, priority) {
    if (e.ready) {
      if (e.jobs[0]?.priority < priority) {
        e.jobs.forEach((job, i) => (job.priority = Math.max(job.priority, priority - (i ? 5 + i : 0))));
        farm.hurry();
      }
      return e.ready;
    }
    if (e.files.length) {
      let first;
      const usable = new Promise((resolve) => (first = resolve));
      const all = e.files.map((source) => variant(e, source, priority).then(
        (buffers) => {
          e.buffers.push(...buffers);
          first();
        },
        (error) => warn('file:' + String(source).slice(0, 80), 'cannot load ' + String(source).slice(0, 80) + ': ' + (error?.message || error)),
      ));
      e.all = Promise.all(all).then(() => {
        if (e.buffers.length) return;
        e.failed = true;
        const spare = e.spec.fallback && entry(e.spec.fallback);
        if (!spare || spare === e) return;
        return load(spare, priority).then(() => {
          e.buffers = spare.buffers;
          e.failed = false;
        });
      });
      e.ready = Promise.race([e.all, usable]);
      return e.ready;
    }
    const count = e.loop ? 1 : clamp(e.spec.variants ?? 2, 1, 6);
    const { group, bus, priority: p, max, gap, vary, duck, tonal, variants, ...recipe } = e.recipe;
    for (let i = 0; i < count; i++) {
      const job = farm.add('sound', [recipe, 44100, i + 1], priority - (i ? 5 + i : 0));
      e.jobs.push(job);
      job.done = job.promise.then((out) => {
        e.buffers.push(toBuffer(out));
      }, (error) => {
        e.failed = true;
        warn('recipe:' + e.name, 'cannot render "' + e.name + '": ' + (error?.message || error));
      });
    }
    e.ready = e.jobs[0].done;
    e.all = Promise.all(e.jobs.map((job) => job.done));
    return e.ready;
  }

  function pick(e) {
    const n = e.buffers.length;
    if (!n) return null;
    let i = n > 1 ? (Math.random() * n) | 0 : 0;
    if (n > 1 && i === e.lastPick) i = (i + 1) % n;
    e.lastPick = i;
    return e.buffers[i];
  }

  /**
   * Add or replace a sound. Same values as `options.sounds`.
   * @param {string} name
   * @param {string|string[]|ArrayBuffer|AudioBuffer|object} value
   */
  function define(name, value) {
    const e = makeEntry(name, value);
    if (!e) return;
    for (const [other, old] of entries) if (old === null || simple(other) === simple(name)) entries.delete(other);
    entries.set(name, e);
    if (supported) load(e, 20);
  }

  /**
   * Prepare sounds ahead of time. Names, group names ('ui', 'combat', ...) or arrays of both.
   * @returns {Promise<void>} resolves when everything is ready to play
   */
  function preload(...names) {
    if (!supported || disposed) return Promise.resolve();
    const list = names.flat(3).flatMap((name) => (library[name] ? Object.keys(library[name]) : [name]));
    return Promise.all(list.map((name) => {
      const e = entry(name);
      if (e) return load(e, 30) && e.all;
    })).then(() => {});
  }

  // ---------------------------------------------------------------- voices

  function place(v) {
    const p = v.follow?.isObject3D ? point(v.follow) : v.follow || v.pos;
    const dx = (p.x ?? 0) - ear.x, dy = (p.y ?? 0) - ear.y, dz = (p.z ?? 0) - ear.z;
    const d = Math.hypot(dx, dy, dz), { near, far } = v;
    if (!Number.isFinite(d)) return (v.space = { gain: 0, pan: 0, cut: 500, wet: 0 }); // nowhere: silent until it has a place
    let g = near / (near + field.rolloff * Math.max(0, d - near));
    g *= clamp((far - d) / (far * 0.35), 0, 1);
    const sin = Math.sin(ear.yaw), cos = Math.cos(ear.yaw);
    const side = dx * cos - dz * sin, front = -dx * sin - dz * cos;
    const back = d > near && front < 0 && (p.z ?? 0) !== ear.z ? -front / d : 0; // a little duller behind you
    v.space = {
      gain: g * (1 - 0.18 * back),
      pan: clamp(side / Math.max(d, near), -1, 1) * field.width,
      cut: 18500 * 0.13 ** clamp(d / far, 0, 1) * (1 - 0.35 * back),
      wet: Math.sqrt(g) * Math.min(1, 0.45 + d / far),
    };
    return v.space;
  }

  const rateOf = (v) => clamp(v.rate * 2 ** ((v.detune + v.drift) / 1200), 0.05, 16);

  function begin(v, buffer) {
    const e = v.entry, t = ctx.currentTime + v.delay;
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = buffer;
    src.playbackRate.value = rateOf(v);
    if (v.loop) {
      src.loop = true;
      if (e.spec.loopStart || e.spec.loopEnd) {
        src.loopStart = e.spec.loopStart || 0;
        src.loopEnd = e.spec.loopEnd || buffer.duration;
      }
    }
    const target = v.volume * v.trim;
    gain.gain.value = v.fadeIn ? 0 : target;
    v.level = fader(gain.gain, gain.gain.value);
    if (v.fadeIn) v.level.line(target, t, v.fadeIn);
    const bus = graph.buses[v.bus];
    v.nodes = [src, gain];
    if (v.pos || v.follow) {
      const s = place(v), cut = ctx.createBiquadFilter(), dist = ctx.createGain();
      cut.channelCount = 1; // one point in the world: fold stereo sounds, then pan
      cut.channelCountMode = 'explicit';
      cut.type = 'lowpass';
      cut.Q.value = 0.3;
      cut.frequency.value = Math.min(s.cut, ctx.sampleRate * 0.45);
      dist.gain.value = s.gain;
      src.connect(cut);
      cut.connect(gain);
      gain.connect(dist);
      v.nodes.push(cut, dist);
      v.cut = cut;
      v.dist = dist;
      let last = dist;
      if (ctx.createStereoPanner) {
        v.pan = ctx.createStereoPanner();
        v.pan.pan.value = s.pan;
        dist.connect(v.pan);
        last = v.pan;
        v.nodes.push(v.pan);
      }
      last.connect(bus);
      if (graph.reverb) { // far sounds keep more of the room than of themselves
        v.wet = ctx.createGain();
        v.wet.gain.value = s.wet - s.gain > 0 ? s.wet - s.gain : 0;
        gain.connect(v.wet);
        v.wet.connect(graph.send);
        v.nodes.push(v.wet);
      }
    } else if ((v.side !== undefined || v.loop) && ctx.createStereoPanner) {
      v.pan = ctx.createStereoPanner();
      v.pan.pan.value = clamp(v.side ?? 0, -1, 1);
      src.connect(gain);
      gain.connect(v.pan);
      v.pan.connect(bus);
      v.nodes.push(v.pan);
    } else {
      src.connect(gain);
      gain.connect(bus);
    }
    v.src = src;
    v.gain = gain;
    v.ends = v.loop ? Infinity : clock() + (v.delay + buffer.duration / rateOf(v)) * 1000 + 400;
    src.onended = () => finish(v);
    src.start(t, v.offset ?? (v.loop && !offline ? entrance(v, buffer) : 0));
    const duckBy = v.duck;
    if (duckBy) Array.isArray(duckBy) ? duck(duckBy[0], duckBy[1], v.delay) : duck(duckBy, 0.4, v.delay);
  }

  /** Generated loops may start anywhere. A file starts at its beginning, unless a copy of it is already running: two in step sound hollow. */
  function entrance(v, buffer) {
    const e = v.entry, from = num(e.spec.loopStart, 0), to = num(e.spec.loopEnd, buffer.duration) || buffer.duration;
    let twin = e.loop && !!e.recipe;
    for (const other of voices) if (other !== v && other.entry === e && other.loop && other.src) twin = true;
    return twin ? from + Math.random() * Math.max(0, to - from) * 0.98 : 0;
  }

  function finish(v) {
    if (v.over) return;
    v.over = true;
    voices.delete(v);
    held.delete(v);
    if (v.src) v.src.onended = null;
    if (v.nodes) for (const node of v.nodes) node.disconnect();
    v.nodes = null;
  }

  function cut(v, seconds) {
    if (v.over || v.leaving) return;
    if (!v.src) return finish(v);
    v.leaving = true;
    const t = ctx.currentTime, tail = Math.max(0.012, num(seconds, 0.05));
    v.level.line(0, t, tail);
    try {
      v.src.stop(t + tail + 0.02);
    } catch {}
    v.ends = clock() + tail * 1000 + 300;
    if (ctx.state !== 'running' && !offline) finish(v);
  }

  function launch(v) {
    const e = v.entry, buffer = pick(e);
    if (buffer) return begin(v, buffer);
    const asked = clock();
    load(e, 100).then(() => {
      if (v.over || disposed) return;
      const late = clock() - asked, made = pick(e);
      // a one-shot that arrives late is worse than none
      if (!made || !ctx || (!v.loop && !offline && late > (e.spec.late ?? (e.priority > 8 ? 900 : 240)))) return finish(v);
      begin(v, made);
    });
  }

  /** Free a slot for a newcomer. Returns false when everything playing is more important. */
  function makeRoom(e, loud) {
    const now = clock();
    let same = 0, oldest = null, count = 0, weakest = null, worst = Infinity;
    for (const v of voices) {
      if (v.ends < now) {
        finish(v);
        continue;
      }
      if (v.leaving) continue;
      count++;
      if (v.entry === e && !v.loop) {
        same++;
        if (!oldest || v.at < oldest.at) oldest = v;
      }
      const worth = v.priority + (v.loop ? 2 : 0) + clamp(v.volume * (v.space?.gain ?? 1), 0, 1) * 1.5 - clamp((now - v.at) / 1500, 0, 1);
      if (worth < worst) {
        worst = worth;
        weakest = v;
      }
    }
    if (same >= e.max && oldest) cut(oldest, 0.03);
    else if (count >= limit) {
      if (worst > e.priority + loud * 1.5) return false;
      cut(weakest, 0.02);
    }
    return true;
  }

  /**
   * Play a sound.
   * @param {string} name A name from `options.sounds`, `audio.define()` or the library ('coin', 'swordHit', ...).
   * @param {object} [o]
   * @param {number} [o.volume=1]
   * @param {number} [o.rate=1] Playback speed, also changes pitch.
   * @param {number} [o.detune=0] Cents. 100 is one semitone: `detune: 100 * combo`.
   * @param {number} [o.pan] -1 left .. 1 right.
   * @param {{x:number,y?:number,z?:number}|number[]} [o.pos] World position, copied. Gives falloff and panning.
   * @param {{x:number,y?:number,z?:number}} [o.follow] Live object such as `mesh.position` or a mesh, read on every `listener()` call.
   * @param {number} [o.near] @param {number} [o.far] Override the falloff for this sound.
   * @param {number} [o.delay=0] Seconds.
   * @param {boolean} [o.loop] Loop until stopped. Names ending in Loop do it by themselves.
   * @param {number} [o.fadeIn=0] Seconds.
   * @param {number} [o.offset] Where in the sound to start, seconds.
   * @param {number} [o.priority] 0..10
   * @param {boolean} [o.vary=true] false switches the random variation off.
   * @returns {{name: string, playing: boolean, volume: number, stop: (fade?: number) => void,
   *   fade: (volume: number, seconds?: number) => object, set: (changes: object, seconds?: number) => object}}
   */
  function play(name, o) {
    if (!supported || disposed) return DEAD;
    const e = entry(name);
    if (!e || e.failed) return DEAD;
    o ??= {};
    const loop = !!(o.loop ?? e.loop), delay = Math.max(0, num(o.delay, 0));
    // the very tap that opens the device may already want a sound: the browser needs a moment to start it
    if (!loop && !audible() && !(ctx && live() && clock() - asked < 300)) return DEAD;
    const now = clock() + delay * 1000;
    if (!loop && Math.abs(now - e.last) < e.gap) return DEAD;
    const pos = point(o.pos), wild = o.vary !== false && !loop;
    const v = {
      entry: e, loop, delay, pos, follow: o.follow || null, side: num(o.pan, undefined), at: now, ends: Infinity, over: false, leaving: false,
      near: Math.max(0.001, num(o.near, num(e.spec.near, field.near))), far: Math.max(0.01, num(o.far, num(e.spec.far, field.far))),
      volume: Math.max(0, num(o.volume, 1)), rate: num(o.rate, 1), detune: num(o.detune, 0), fadeIn: Math.max(0, num(o.fadeIn, loop ? 0.06 : 0)),
      offset: o.offset >= 0 && Number.isFinite(o.offset) ? o.offset : undefined,
      trim: e.volume * (wild ? 1 - Math.random() * e.vary[1] : 1),
      drift: (wild ? (Math.random() * 2 - 1) * e.vary[0] : 0) + (e.spec.tonal ? keyShift() * 100 : 0),
      priority: num(o.priority, e.priority), bus: BUSES.includes(o.bus) ? o.bus : e.bus, duck: o.duck ?? e.spec.duck,
    };
    const loud = v.volume * (pos || v.follow ? place(v).gain : 1);
    if (!loop && (loud < 0.004 || !makeRoom(e, loud))) return DEAD;
    if (!loop) e.last = now;
    voices.add(v);
    if (ctx) launch(v);
    else held.add(v);
    return handle(v);
  }

  function handle(v) {
    const h = {
      get name() {
        return v.entry.name;
      },
      get playing() {
        return !v.over && !v.leaving;
      },
      get volume() {
        return v.volume;
      },
      stop(fade = 0.05) {
        cut(v, fade);
      },
      fade(volume, seconds) {
        v.volume = Math.max(0, num(volume, v.volume));
        if (v.src && !v.leaving && !v.over) v.level.line(v.volume * v.trim, ctx.currentTime, num(seconds, 0.3));
        return h;
      },
      set(c, seconds) {
        if (v.over || v.leaving || !c) return h;
        const t = ctx?.currentTime ?? 0, time = num(seconds, 0.06), tau = Math.max(0.005, time / 3), { rate, detune, volume } = v;
        v.rate = num(c.rate, rate);
        v.detune = num(c.detune, detune);
        if (v.src && (v.rate !== rate || v.detune !== detune)) v.src.playbackRate.setTargetAtTime(rateOf(v), t, tau);
        v.volume = Math.max(0, num(c.volume, volume));
        if (v.src && v.volume !== volume) v.level.glide(v.volume * v.trim, t, time);
        if (Number.isFinite(c.pan)) {
          v.side = c.pan;
          if (v.pan && !v.pos && !v.follow) v.pan.pan.setTargetAtTime(clamp(c.pan, -1, 1), t, tau);
        }
        v.near = Math.max(0.001, num(c.near, v.near));
        v.far = Math.max(0.01, num(c.far, v.far));
        if (c.pos) {
          v.pos = point(c.pos);
          v.follow = null;
          move(v, tau);
        }
        return h;
      },
    };
    return h;
  }

  function move(v, tau = 0.03) {
    if (!v.dist || v.over) return;
    const s = place(v), t = ctx.currentTime;
    v.dist.gain.setTargetAtTime(s.gain, t, tau);
    v.cut.frequency.setTargetAtTime(Math.min(s.cut, ctx.sampleRate * 0.45), t, tau);
    v.pan?.pan.setTargetAtTime(s.pan, t, tau);
    v.wet?.gain.setTargetAtTime(Math.max(0, s.wet - s.gain), t, tau);
  }

  /**
   * Tell the mixer where the ears are. Call it every frame; it does real work about 30 times a second.
   * For 3D use the player's position and the camera's yaw (three.js convention: 0 looks along -Z, right is +X).
   * For 2D pass the camera centre `{x, y}`. A three.js camera or mesh can be passed as it is.
   * @param {{x?: number, y?: number, z?: number, yaw?: number}} p
   */
  function listener(p) {
    if (!p) return;
    if (p.isObject3D) {
      const m = p.matrixWorld.elements;
      ear.x = m[12];
      ear.y = m[13];
      ear.z = m[14];
      ear.yaw = Math.atan2(-m[2], m[0]);
    } else {
      ear.x = num(p.x, ear.x);
      ear.y = num(p.y, ear.y);
      ear.z = num(p.z, ear.z);
      ear.yaw = num(p.yaw, ear.yaw);
    }
    const now = clock();
    if (now - moved < 32 || !ctx) return;
    moved = now;
    for (const v of voices) if (v.dist) move(v);
  }

  /** Stop every playing sound of one name, or all sounds (music keeps playing). */
  function stop(name, fade = 0.08) {
    const all = name === undefined || name === null, e = all ? null : entry(name);
    for (const v of [...voices]) if (all || v.entry === e) cut(v, fade);
  }

  // ---------------------------------------------------------------- mix controls

  /** Semitones that move a sound written in C into the key of the song that is playing. */
  function keyShift() {
    const key = music.key;
    if (key == null) return 0;
    const d = ((key % 12) + 12) % 12;
    return d > 6 ? d - 12 : d;
  }

  /**
   * Read or change a volume (0..1). `audio.volume(0.5)` is the master, `audio.volume('music', 0.4)` one bus.
   * @param {number|'master'|'sfx'|'ui'|'music'|'ambience'} bus
   * @param {number} [value]
   * @param {number} [seconds]
   */
  function volume(bus = 'master', value, seconds = 0.1) {
    if (typeof bus === 'number') [bus, value] = ['master', bus];
    if (!(bus in level)) return 0;
    if (value === undefined) return level[bus];
    level[bus] = clamp(num(+value, level[bus]), 0, 2);
    if (graph) {
      const p = bus === 'master' ? graph.master.gain : graph.buses[bus].gain;
      if (bus !== 'master' || live()) p.setTargetAtTime(level[bus], ctx.currentTime, Math.max(0.005, num(seconds, 0.1) / 3));
    }
    return level[bus];
  }

  /**
   * Pull music and ambience down for a big moment. Loud library sounds do this by themselves.
   * @param {number} [amount=0.5] 0..1
   * @param {number} [seconds=0.6] How long it stays down.
   */
  function duck(amount, seconds, delay) {
    if (!graph) return;
    const t = ctx.currentTime + num(delay, 0), end = t + num(seconds, 0.6), deep = clamp(1 - num(amount, 0.5), 0, 1);
    if (t < duckEnd && deep > duckDeep) return; // something bigger is already in charge
    duckEnd = t < duckEnd ? Math.max(end, duckEnd) : end;
    duckDeep = deep;
    for (const [node, g] of [[graph.duckMusic, deep], [graph.duckAmbience, 1 - (1 - deep) * 0.6]]) {
      node.gain.cancelScheduledValues(t);
      node.gain.setTargetAtTime(g, t, 0.035);
      node.gain.setTargetAtTime(1, duckEnd, 0.3);
    }
  }

  /**
   * Put the whole world (not the UI) behind a wall: knocked out, under water, pause menu.
   * @param {number} [amount=1] 0 is clear, 1 is very dull.
   * @param {number} [seconds=0.3]
   */
  function setMuffle(amount = 1, seconds = 0.3) {
    muffled = clamp(num(amount, muffled), 0, 1);
    if (graph) graph.muffle.frequency.setTargetAtTime(20000 * (320 / 20000) ** muffled, ctx.currentTime, Math.max(0.005, num(seconds, 0.3) / 3));
  }

  /**
   * Choose the reverb of the world: 'none' 'open' 'room' 'hall' 'arena' 'street' 'forest' 'cave' 'water'.
   * @param {string} name
   */
  function setSpace(name) {
    if (!(name in spaces)) return warn('space:' + name, 'unknown space "' + name + '"');
    spaceName = name;
    if (!graph) return;
    const old = graph.reverb, o = spaces[name] && (lite ? { ...spaces[name], seconds: Math.min(0.8, spaces[name].seconds) } : spaces[name]);
    graph.reverb = null;
    const retire = () => {
      if (!old) return;
      try {
        graph.send.disconnect(old.input);
      } catch {}
      setTimeout(() => old.input.disconnect(), 3000);
    };
    if (!o) return retire();
    const input = ctx.createConvolver(), out = ctx.createGain();
    input.normalize = false;
    out.gain.value = o.mix;
    input.connect(out);
    out.connect(graph.muffle);
    graph.reverb = { input, name };
    graph.wait = farm.add('impulse', [o, ctx.sampleRate, 11], 50).promise.then((r) => {
      if (disposed || graph.reverb?.input !== input) return;
      try {
        input.buffer = toBuffer(r);
        graph.send.connect(input);
      } catch {}
      retire();
    }, () => {});
  }

  /**
   * Wire this to ONVO's `sound` handler. Without an argument it returns the current state.
   * @param {boolean} [value]
   */
  function enabled(value) {
    if (value === undefined) return on;
    on = !!value;
    refresh();
    if (on && ctx?.state === 'running') wake();
    return on;
  }

  // ---------------------------------------------------------------- music

  const music = createMusic();
  function createMusic() {
    const tracks = new Map();
    let wanted = null, current = null, sounding = null, heat = 0.5, pace = 1; // `current` may still be loading while the last one is `sounding`

    function find(name) {
      const value = tracks.get(name) ?? tracks.get([...tracks.keys()].find((k) => simple(k) === simple(name)));
      if (value) return value;
      const preset = Object.keys(songs).find((k) => simple(k) === simple(name));
      if (preset) return { song: songs[preset] };
      if (typeof name === 'string' && isPath(name)) return { url: name };
      warn('song:' + name, 'unknown music "' + name + '"');
      return null;
    }
    function filePlayer(track, o) {
      const out = ctx.createGain(), base = num(track.volume, 1) * num(o.volume, 1), loud = fader(out.gain, 0);
      out.gain.value = 0;
      out.connect(graph.buses.music);
      let src = null, element = null, dead = false, blobUrl = '';
      const ready = (async () => {
        if (track.stream && track.url && !/^data:/i.test(track.url) && typeof Audio === 'function' && !offline) {
          const r = await fetch(track.url); // only fetch knows packaged paths. The bytes stay compressed in memory
          if (!r.ok) throw Error('HTTP ' + r.status);
          const blob = await r.blob();
          if (dead) return;
          blobUrl = URL.createObjectURL(blob);
          element = new Audio(blobUrl);
          element.loop = track.loop !== false;
          src = ctx.createMediaElementSource(element);
          src.connect(out);
          return;
        }
        track.buffer ??= decode(track.url ?? track.data);
        const buffer = await track.buffer;
        if (dead) return;
        src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = track.loop !== false;
        src.loopStart = track.loopStart ?? 0;
        src.loopEnd = track.loopEnd ?? buffer.duration;
        src.connect(out);
      })();
      return {
        ready,
        key: track.key ?? null,
        start(fade) {
          const t = ctx.currentTime;
          element ? element.play().catch(() => {}) : src?.start(t);
          loud.line(base, t, Math.max(0.03, fade));
        },
        stop(fade) {
          dead = true;
          loud.line(0, ctx.currentTime, Math.max(0.03, fade));
          setTimeout(() => {
            if (element) {
              element.pause();
              element.removeAttribute('src');
              URL.revokeObjectURL(blobUrl);
            } else {
              try {
                src?.stop();
              } catch {} // never started
            }
            out.disconnect();
          }, fade * 1000 + 200);
        },
        intensity() {},
        tempo() {},
      };
    }
    function songPlayer(track, o) {
      return createSongPlayer({
        ctx, song: track.song, out: graph.buses.music, seed: o.seed, volume: num(track.volume, 1) * num(o.volume, 1), intensity: heat, tempo: pace, offline, lite,
        render: (kind, args, priority) => farm.add(kind, args, priority).promise, toBuffer,
      });
    }
    /** Bring what is playing in line with what is wanted. */
    function sync() {
      if (!ctx || disposed || !wanted || current?.wish === wanted) return;
      const wish = wanted, track = wish.track;
      const broken = (error) => warn('music:' + wish.name, 'cannot play "' + wish.name + '": ' + (error?.message || error));
      let player;
      try {
        player = track.song ? songPlayer(track, wish.o) : filePlayer(track, wish.o);
      } catch (error) { // a song with a mistake in it must not take the game down
        return broken(error);
      }
      player.wish = wish;
      current = player;
      player.settled = player.ready.then(() => true, broken).then((fine) => {
        if (current !== player || disposed) return player.stop(0); // overtaken by a newer wish
        const old = sounding;
        old?.stop(num(wish.o.fade, 1.2));
        sounding = fine ? player : null;
        if (fine) player.start(num(wish.o.fade, old ? 1.2 : 0.6));
        else player.stop(0);
      });
    }

    const api = {
      /**
       * Start a song, cross-fading from the previous one. Asking for the song that already plays changes nothing.
       * @param {string} name A name from `options.music`, a preset name or a file path.
       * @param {{fade?: number, intensity?: number, volume?: number, restart?: boolean, seed?: number}} [o]
       */
      play(name, o) {
        o ??= {};
        if (o.intensity !== undefined) api.intensity(o.intensity);
        if (wanted?.name === name && !o.restart) return api;
        const track = find(name);
        if (!track) return api;
        wanted = { name, track, o };
        sync();
        return api;
      },
      /** Fade the music out. */
      stop(fade) {
        for (const player of new Set([current, sounding])) player?.stop(num(fade, 1.2));
        wanted = current = sounding = null;
        return api;
      },
      /**
       * How exciting the music is right now, 0 calm .. 1 everything. Generated songs add and drop instruments on the next beat.
       * @param {number} [value]
       */
      intensity(value) {
        if (!Number.isFinite(value)) return heat;
        heat = clamp(value, 0, 1);
        current?.intensity(heat);
        return heat;
      },
      /** Speed factor for generated songs, 0.5..1.6. */
      tempo(value) {
        if (!Number.isFinite(value)) return pace;
        pace = clamp(value, 0.5, 1.6);
        current?.tempo(pace);
        return pace;
      },
      /** Name a track. Same values as `options.music`. */
      define(name, value) {
        if (typeof value === 'string') {
          const track = !isPath(value) ? find(value) : { url: value };
          if (track) tracks.set(name, track);
        } else if (value?.song) tracks.set(name, typeof value.song === 'string' ? { ...find(value.song), volume: value.volume } : value);
        else if (value?.tracks) tracks.set(name, { song: value });
        else if (value) tracks.set(name, isBytes(value) || isBuffer(value) ? { data: value } : value);
      },
      /** Resolves when the requested song is audible. */
      get ready() {
        return current?.settled ?? Promise.resolve();
      },
      /** Name of the song that was asked for last, or ''. */
      get name() {
        return wanted?.name ?? '';
      },
      /** Pitch class (0 is C) of the major key the current song sits in, or null. */
      get key() {
        return (sounding ?? current)?.key ?? null;
      },
      /** Names of all generated songs. */
      get presets() {
        return Object.keys(songs);
      },
      /** Sample memory of the current generated song. */
      get bytes() {
        return current?.bytes ?? 0;
      },
      sync,
      /** Offline rendering only: write all notes up to this time. */
      fill(seconds) {
        current?.fill?.(seconds);
      },
    };
    for (const [name, value] of Object.entries(options.music || {})) api.define(name, value);
    return api;
  }

  // ---------------------------------------------------------------- life cycle

  /** Stop everything and release the device, the worker and all listeners. */
  function dispose() {
    if (disposed) return;
    music.stop(0);
    stop(undefined, 0);
    disposed = true;
    clearTimeout(sleep);
    farm?.close();
    if (globalThis.removeEventListener && supported && !options.context) {
      for (const type of GESTURES) removeEventListener(type, onGesture, { capture: true });
      globalThis.document?.removeEventListener('visibilitychange', onVisible);
      removeEventListener('pageshow', onVisible);
    }
    if (ctx && !options.context) {
      ctx.onstatechange = null;
      void ctx.close?.()?.catch?.(() => {});
    }
    ctx = graph = null;
    entries.clear();
    voices.clear();
    held.clear();
  }

  for (const [name, value] of Object.entries(options.sounds || {})) {
    const e = makeEntry(name, value);
    if (e) entries.set(name, e);
  }
  if (supported) {
    if (options.context || globalThis.navigator?.userActivation?.hasBeenActive) open();
    for (const e of entries.values()) load(e, 20);
    void preload(options.preload || []);
  }

  return {
    play, stop, define, preload, unlock, enabled, listener, volume, duck, muffle: setMuffle, space: setSpace, music, dispose,
    /** The AudioContext, or null before the first gesture. */
    get context() {
      return ctx;
    },
    /** True while sound can actually be heard. */
    get running() {
      return audible();
    },
    /** Resolves when everything requested so far has been synthesised or loaded. */
    async settled() {
      await Promise.all([...new Set(entries.values())].map((e) => e?.all));
      await graph?.wait;
      await music.ready;
    },
    /** Numbers for a debug overlay. */
    stats() {
      let bytes = 0;
      for (const e of new Set(entries.values())) if (e) for (const b of e.buffers) bytes += b.length * b.numberOfChannels * 4;
      bytes += music.bytes;
      return { state: ctx?.state ?? 'closed', voices: voices.size, waiting: farm?.waiting ?? 0, worker: farm?.threaded ?? false, megabytes: +(bytes / 1048576).toFixed(1) };
    },
  };
}

/** Phones that stutter under a big mix: little memory behind a touch screen, or two cores. */
function weakDevice() {
  const n = globalThis.navigator;
  return !!n && ((n.hardwareConcurrency ?? 8) <= 2 || ((n.deviceMemory ?? 8) <= 4 && !!globalThis.matchMedia?.('(pointer: coarse)').matches));
}

// The compressor adds make-up gain by itself (about 0.6 x its maximum reduction). This cancels it for quiet signals.
const LIMITER_TRIM = 0.783;

function ceilingCurve() {
  const n = 4097, curve = new Float32Array(n), knee = 0.72, room = 0.25;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1, m = Math.abs(x);
    curve[i] = Math.sign(x) * (m <= knee ? m : knee + room * Math.tanh((m - knee) / room));
  }
  return curve;
}

/**
 * Render a scene to an AudioBuffer without a sound card. For tests and for baking files.
 * @param {(audio: ReturnType<typeof createAudio>) => (void|Promise<void>)} scene Call `play` with `delay` to spread sounds over time.
 * @param {{seconds?: number, sampleRate?: number, options?: object}} [setup]
 * @returns {Promise<AudioBuffer>}
 */
export async function renderOffline(scene, { seconds = 5, sampleRate = 44100, options = {} } = {}) {
  const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  const live = typeof Offline.prototype.suspend === 'function', chunk = 0.5;
  // A fresh limiter is too eager at first. Let it settle on silence and cut that off afterwards.
  const lead = live ? Math.ceil((0.8 * sampleRate) / 128) * 128 : 0, start = lead / sampleRate, end = start + seconds;
  const context = new Offline(2, lead + Math.ceil(seconds * sampleRate), sampleRate);
  const audio = createAudio({ ...options, context });
  let failed = null;
  const begin = async () => {
    await scene(audio);
    await audio.settled();
    audio.music.fill(live ? start + chunk + 0.3 : end);
  };
  if (!live) await begin();
  else {
    context.suspend(start).then(begin).catch((error) => (failed = error)).then(() => context.resume());
    for (let t = start + chunk; t < end; t += chunk) { // write notes as they come up, like a real session does
      context.suspend(t).then(() => {
        audio.music.fill(Math.min(end, t + chunk + 0.3));
        return context.resume();
      }).catch(() => {});
    }
  }
  const all = await new Promise((resolve, reject) => {
    context.oncomplete = (e) => resolve(e.renderedBuffer);
    const p = context.startRendering();
    p?.then?.(resolve, reject);
  });
  audio.dispose();
  if (failed) throw failed;
  if (!lead) return all;
  const out = context.createBuffer(all.numberOfChannels, all.length - lead, sampleRate);
  for (let c = 0; c < all.numberOfChannels; c++) out.copyToChannel(all.getChannelData(c).subarray(lead), c);
  return out;
}
