// Takes of the captured original and the music, decoded when somebody needs them. sfx.bin holds complete MP3 files back to back.
//
//   const bank = createBank(assets, audio);
//   await bank.open();                 reads the index, decodes nothing
//   bank.want('horn')                  Promise<boolean>, defines the sound in the mixer when it is decoded
//   bank.ready('horn')                 true when play() works
//   bank.music('kamp1')                Promise<boolean>. Two pieces stay in memory, older ones are dropped
import LOUD from './levels.js';

/** Seconds, from the original's musikk.json: the piece runs over the end into its own beginning. */
export const MUSIC = {
  meny: { loopStart: 0.25, loopEnd: 110.316375 }, kamp1: { loopStart: 0.25, loopEnd: 97.038125 }, kamp1_slag: { loopStart: 0.25, loopEnd: 97.038125 }, kamp2: { loopStart: 0.25, loopEnd: 80.223458 }, kamp2_slag: { loopStart: 0.25, loopEnd: 80.223458 },
  forberedelse: { loopStart: 0.25, loopEnd: 32.530875 }, seier: null, tap: null,
};
const Offline = () => globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
let decoder = null;
/** The files are 32 kHz: decoding at that rate halves the memory. Old Safari refuses it. */
function context() {
  if (decoder) return decoder;
  const Context = Offline();
  if (!Context) return null;
  for (const rate of [32000, 44100]) {
    try {
      return (decoder = new Context(1, 1, rate));
    } catch {}
  }
  return null;
}
const decode = (bytes) =>
  new Promise((done, fail) => {
    const c = context();
    if (!c) return fail(Error('No audio in this browser'));
    c.decodeAudioData(bytes, done, fail)?.catch?.(fail);
  });
/** MP3 puts a few silent milliseconds in front. A blow has to be heard when it is seen. */
export function trim(buffer) {
  const data = buffer.getChannelData(0), most = Math.min(data.length, buffer.sampleRate * 0.09);
  let first = 0;
  while (first < most && Math.abs(data[first]) < 0.004) first++;
  first = Math.max(0, first - 24);
  if (first < 48) return buffer;
  const out = context().createBuffer(1, data.length - first, buffer.sampleRate);
  out.getChannelData(0).set(data.subarray(first));
  return out;
}

export function createBank(assets, audio) {
  const jobs = new Map(), done = new Set(), pieces = [];
  let bin = null, sfx = {}, loops = {}, queue = Promise.resolve();
  const slice = ([offset, bytes]) => bin.slice(offset, offset + bytes);

  async function make(name) {
    const level = LOUD[name] ?? {};
    if (loops[name]) {
      const [, , loopStart, loopEnd] = loops[name];
      audio.define(name, { data: [await decode(slice(loops[name]))], loop: true, loopStart, loopEnd, bus: level.bus ?? 'sfx', volume: level.volume ?? 0.6, max: 6, priority: level.priority ?? 5 });
    } else if (sfx[name]) {
      const takes = await Promise.all(sfx[name].map((row) => decode(slice(row)).then(trim)));
      audio.define(name, { data: takes, volume: level.volume ?? 0.6, bus: level.bus ?? 'sfx', vary: level.vary ?? [70, 0.12], max: level.max ?? 3, gap: level.gap ?? 0.045, priority: level.priority ?? 5, late: 0.2 });
    } else return false;
    done.add(name);
    return true;
  }
  const bank = {
    async open() {
      const [raw, index, circles] = await Promise.all([assets.bytes('sound/sfx.bin'), assets.json('sound/sfx.json'), assets.json('sound/loops.json')]);
      bin = raw instanceof ArrayBuffer ? raw : raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
      sfx = index;
      loops = circles;
    },
    has: (name) => !!(sfx[name] || loops[name]),
    ready: (name) => done.has(name),
    want(name) {
      if (!bin || (!sfx[name] && !loops[name])) return Promise.resolve(false);
      if (!jobs.has(name)) jobs.set(name, make(name).catch(() => false));
      return jobs.get(name);
    },
    /** One after the other in the background, so that a phone keeps drawing. */
    prepare(names) {
      for (const name of names) if (!jobs.has(name)) queue = queue.then(() => bank.want(name)).then(() => new Promise((next) => setTimeout(next, 4)));
      return queue;
    },
    music(name) {
      const key = 'music.' + name, used = pieces.indexOf(name);
      if (used >= 0) pieces.push(...pieces.splice(used, 1)); // the piece that was not heard for the longest time goes first
      if (jobs.has(key)) return jobs.get(key);
      const layer = name.endsWith('_slag'), job = (async () => {
        const data = await decode(await assets.bytes('sound/' + name + '.mp3').then((raw) => (raw instanceof ArrayBuffer ? raw.slice(0) : raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength))));
        audio.define(key, { data: [data], bus: 'music', loop: !!MUSIC[name], ...MUSIC[name], volume: 1, priority: 10, max: 2, vary: [0, 0] });
        done.add(key);
        if (!layer) pieces.push(name);
        while (pieces.length > 2) {
          const old = pieces.shift();
          for (const k of ['music.' + old, 'music.' + old + '_slag']) {
            if (!done.delete(k)) continue;
            jobs.delete(k);
            audio.stop(k, 0.5);
            audio.define(k, { data: [context().createBuffer(1, 64, 32000)], bus: 'music' }); // frees the memory
          }
        }
        return true;
      })().catch(() => (jobs.delete(key), false));
      jobs.set(key, job);
      return job;
    },
    names: () => [...Object.keys(sfx), ...Object.keys(loops)],
  };
  return bank;
}
