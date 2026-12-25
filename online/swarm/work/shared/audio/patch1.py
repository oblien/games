p='/home/games/online/shared/audio.js'; s=open(p).read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: raise SystemExit(str(s.count(a))+' x '+a[:120])
    s=s.replace(a,b)

# ---- helpers
rep("""const clock = () => performance.now();
const isPath""","""const clock = () => performance.now();
/** A finite number, or the default. One NaN on an AudioParam would throw in the middle of a game's frame. */
const num = (v, otherwise) => (Number.isFinite(v) ? v : otherwise);
const isPath""")
rep("""/** The handle returned when""","""/** {x, y, z}, [x, y, z] or a three.js object -> a copy of its coordinates. */
function point(p) {
  if (!p) return null;
  const m = p.isObject3D && p.matrixWorld?.elements;
  if (m) return { x: m[12], y: m[13], z: m[14] };
  return p.length > 1 ? { x: p[0], y: p[1], z: p[2] ?? 0 } : { x: p.x ?? 0, y: p.y ?? 0, z: p.z ?? 0 };
}

/** The handle returned when""")

# ---- options
rep("""  const field = { near: 5, far: 70, rolloff: 1, width: 0.85, ...options.spatial };
  const level = { master: options.volume ?? 0.9, sfx: 1, ui: 1, music: 1, ambience: 1, ...options.volumes };
""","""  const field = { near: 5, far: 70, rolloff: 1, width: 0.85 }, level = { master: num(options.volume, 0.9), sfx: 1, ui: 1, music: 1, ambience: 1 };
  for (const key in field) field[key] = num(options.spatial?.[key], field[key]);
  for (const bus of BUSES) level[bus] = num(options.volumes?.[bus], 1);
""")

# ---- entries
rep("""    const e = { name, spec: {}, recipe: null, files: [], buffers: [], jobs: [], ready: null, last: -1e9, lastPick: -1, failed: false };
""","""    const e = { name, spec: {}, recipe: null, files: [], buffers: [], jobs: [], ready: null, last: -1e9, lastPick: -1, failed: false, volume: 1 };
""")
rep("""    else if (value && typeof value === 'object') {
      if (value.use) {""","""    else if (value && typeof value === 'object') {
      if (typeof value.volume === 'number') { // loudness of the finished sound. Inside a recipe it would be normalised away
        e.volume = num(value.volume, 1);
        const { volume, ...rest } = value;
        value = rest;
      }
      if (value.use) {""")
rep("""      if (value.url || value.data) e.files = [].concat(value.url ?? value.data);
      else e.recipe = value;
      e.spec = value;
    } else return null;
    e.volume = e.files.length ? e.spec.volume ?? 1 : 1;
    e.bus = BUSES.includes(e.spec.bus) ? e.spec.bus : 'sfx';
    e.priority = e.spec.priority ?? 5;
    e.max = e.spec.max ?? 4;
    e.gap = (e.spec.gap ?? 0.04) * 1000;
    e.vary = e.spec.vary ?? [60, 0.1];
""","""      if (value.url || value.data) e.files = [].concat(value.url ?? value.data);
      else e.recipe = value;
      e.spec = value;
    } else return null;
    const { bus, priority, max, gap, vary } = e.spec;
    e.bus = BUSES.includes(bus) ? bus : 'sfx';
    e.priority = num(priority, 5);
    e.max = num(max, 4);
    e.gap = num(gap, 0.04) * 1000;
    e.vary = Array.isArray(vary) ? [num(vary[0], 0), num(vary[1], 0)] : vary === undefined || vary === true ? [60, 0.1] : [num(vary, 0), 0];
""")

# ---- variants may be files, names or recipes
rep("""      const all = e.files.map((source) => decode(source).then(
        (buffer) => {
          e.buffers.push(buffer);
          first();
        },""","""      const all = e.files.map((source) => variant(e, source, priority).then(
        (buffers) => {
          e.buffers.push(...buffers);
          first();
        },""")
rep("""  /** Make sure a sound is being prepared. Resolves with the first usable buffer. */
""","""  /** One item of a list of variants: a file, bytes, a buffer, or the name or recipe of a generated sound. */
  async function variant(e, source, priority) {
    if (isBytes(source) || isBuffer(source) || (typeof source === 'string' && isPath(source))) return [await decode(source)];
    const made = makeEntry(e.name, source);
    if (!made) throw Error('neither a file nor a sound');
    await load(made, priority);
    await made.all;
    return made.buffers;
  }

  /** Make sure a sound is being prepared. Resolves with the first usable buffer. */
""")

# ---- place
rep("""    const p = v.follow || v.pos;
    const dx = (p.x ?? 0) - ear.x, dy = (p.y ?? 0) - ear.y, dz = (p.z ?? 0) - ear.z;
    const d = Math.hypot(dx, dy, dz), { near, far } = v;
""","""    const p = v.follow?.isObject3D ? point(v.follow) : v.follow || v.pos;
    const dx = (p.x ?? 0) - ear.x, dy = (p.y ?? 0) - ear.y, dz = (p.z ?? 0) - ear.z;
    const d = Math.hypot(dx, dy, dz), { near, far } = v;
    if (!Number.isFinite(d)) return (v.space = { gain: 0, pan: 0, cut: 500, wet: 0 }); // nowhere: silent until it has a place
""")

# ---- begin: where a loop starts
rep("""    src.onended = () => finish(v);
    src.start(t, v.offset || (v.loop && !offline ? Math.random() * buffer.duration * 0.98 : 0));
""","""    src.onended = () => finish(v);
    src.start(t, v.offset ?? (v.loop && !offline ? entrance(v, buffer) : 0));
""")
rep("""  function finish(v) {
    if (v.over) return;""","""  /** Generated loops may start anywhere. A file starts at its beginning, unless a copy of it is already running: two in step sound hollow. */
  function entrance(v, buffer) {
    const e = v.entry, from = num(e.spec.loopStart, 0), to = num(e.spec.loopEnd, buffer.duration) || buffer.duration;
    let twin = e.loop && !!e.recipe;
    for (const other of voices) if (other !== v && other.entry === e && other.loop && other.src) twin = true;
    return twin ? from + Math.random() * Math.max(0, to - from) * 0.98 : 0;
  }

  function finish(v) {
    if (v.over) return;""")
rep("""    const t = ctx.currentTime, tail = Math.max(0.012, seconds);
""","""    const t = ctx.currentTime, tail = Math.max(0.012, num(seconds, 0.05));
""")

# ---- play
rep("""   * @param {{x:number,y?:number,z?:number}|number[]} [o.pos] World position, copied. Gives falloff and panning.
   * @param {{x:number,y?:number,z?:number}} [o.follow] Live object such as `mesh.position`, read on every `listener()` call.
""","""   * @param {{x:number,y?:number,z?:number}|number[]} [o.pos] World position, copied. Gives falloff and panning.
   * @param {{x:number,y?:number,z?:number}} [o.follow] Live object such as `mesh.position` or a mesh, read on every `listener()` call.
""")
rep("""   * @param {number} [o.fadeIn=0] Seconds.
   * @param {number} [o.priority] 0..10
""","""   * @param {number} [o.fadeIn=0] Seconds.
   * @param {number} [o.offset] Where in the sound to start, seconds.
   * @param {number} [o.priority] 0..10
""")
rep("""  function play(name, o = {}) {
    if (!supported || disposed) return DEAD;
    const e = entry(name);
    if (!e || e.failed) return DEAD;
    const loop = o.loop ?? e.loop, delay = Math.max(0, o.delay || 0);
""","""  function play(name, o) {
    if (!supported || disposed) return DEAD;
    const e = entry(name);
    if (!e || e.failed) return DEAD;
    o ??= {};
    const loop = !!(o.loop ?? e.loop), delay = Math.max(0, num(o.delay, 0));
""")
rep("""    const pos = Array.isArray(o.pos) ? { x: o.pos[0] ?? 0, y: o.pos[1] ?? 0, z: o.pos[2] ?? 0 } : o.pos ? { x: o.pos.x ?? 0, y: o.pos.y ?? 0, z: o.pos.z ?? 0 } : null;
    const wild = o.vary !== false && !loop;
    const v = {
      entry: e, loop, delay, pos, follow: o.follow || null, side: o.pan, at: now, ends: Infinity, over: false, leaving: false,
      near: o.near ?? e.spec.near ?? field.near, far: o.far ?? e.spec.far ?? field.far,
      volume: Math.max(0, o.volume ?? 1), rate: o.rate ?? 1, detune: o.detune ?? 0, fadeIn: o.fadeIn ?? (loop ? 0.06 : 0), offset: o.offset,
""","""    const pos = point(o.pos), wild = o.vary !== false && !loop;
    const v = {
      entry: e, loop, delay, pos, follow: o.follow || null, side: num(o.pan, undefined), at: now, ends: Infinity, over: false, leaving: false,
      near: Math.max(0.001, num(o.near, num(e.spec.near, field.near))), far: Math.max(0.01, num(o.far, num(e.spec.far, field.far))),
      volume: Math.max(0, num(o.volume, 1)), rate: num(o.rate, 1), detune: num(o.detune, 0), fadeIn: Math.max(0, num(o.fadeIn, loop ? 0.06 : 0)),
      offset: o.offset >= 0 && Number.isFinite(o.offset) ? o.offset : undefined,
""")
rep("""      priority: o.priority ?? e.priority, bus:""","""      priority: num(o.priority, e.priority), bus:""")

# ---- handle
rep("""      fade(volume, seconds = 0.3) {
        v.volume = Math.max(0, volume);
""","""      fade(volume, seconds) {
        v.volume = Math.max(0, num(volume, v.volume));
""")
rep("""          p.linearRampToValueAtTime(v.volume * v.trim, t + Math.max(0.01, seconds));
""","""          p.linearRampToValueAtTime(v.volume * v.trim, t + Math.max(0.01, num(seconds, 0.3)));
""")
rep("""      set(c, seconds = 0.06) {
        if (v.over || v.leaving) return h;
        const t = ctx?.currentTime ?? 0, tau = Math.max(0.005, seconds / 3);
        if (c.rate !== undefined) v.rate = c.rate;
        if (c.detune !== undefined) v.detune = c.detune;
        if (v.src && (c.rate !== undefined || c.detune !== undefined)) v.src.playbackRate.setTargetAtTime(rateOf(v), t, tau);
        if (c.volume !== undefined) {
          v.volume = Math.max(0, c.volume);
""","""      set(c, seconds) {
        if (v.over || v.leaving || !c) return h;
        const t = ctx?.currentTime ?? 0, tau = Math.max(0.005, num(seconds, 0.06) / 3), pitch = v.rate + ' ' + v.detune;
        v.rate = num(c.rate, v.rate);
        v.detune = num(c.detune, v.detune);
        if (v.src && v.rate + ' ' + v.detune !== pitch) v.src.playbackRate.setTargetAtTime(rateOf(v), t, tau);
        if (Number.isFinite(c.volume)) {
          v.volume = Math.max(0, c.volume);
""")
rep("""        if (c.pan !== undefined) {
          v.side = c.pan;""","""        if (Number.isFinite(c.pan)) {
          v.side = c.pan;""")
rep("""        if (c.near !== undefined) v.near = c.near;
        if (c.far !== undefined) v.far = c.far;
        if (c.pos) {
          const p = Array.isArray(c.pos) ? { x: c.pos[0], y: c.pos[1], z: c.pos[2] } : c.pos;
          v.pos = { x: p.x ?? 0, y: p.y ?? 0, z: p.z ?? 0 };
          v.follow = null;""","""        v.near = Math.max(0.001, num(c.near, v.near));
        v.far = Math.max(0.01, num(c.far, v.far));
        if (c.pos) {
          v.pos = point(c.pos);
          v.follow = null;""")

# ---- listener, stop
rep("""      ear.x = p.x ?? ear.x;
      ear.y = p.y ?? ear.y;
      ear.z = p.z ?? ear.z;
      ear.yaw = p.yaw ?? ear.yaw;
""","""      ear.x = num(p.x, ear.x);
      ear.y = num(p.y, ear.y);
      ear.z = num(p.z, ear.z);
      ear.yaw = num(p.yaw, ear.yaw);
""")
rep("""  function stop(name, fade = 0.08) {
    const e = name === undefined ? null : entry(name);
    for (const v of [...voices]) if (!e || v.entry === e) cut(v, fade);
  }""","""  function stop(name, fade = 0.08) {
    const all = name === undefined || name === null, e = all ? null : entry(name);
    for (const v of [...voices]) if (all || v.entry === e) cut(v, fade);
  }""")

# ---- mix controls
rep("""    level[bus] = clamp(+value || 0, 0, 2);
""","""    level[bus] = clamp(num(+value, level[bus]), 0, 2);
""")
rep("""Math.max(0.005, seconds / 3));
    }
    return level[bus];""","""Math.max(0.005, num(seconds, 0.1) / 3));
    }
    return level[bus];""")
rep("""  function duck(amount = 0.5, seconds = 0.6, delay = 0) {
    if (!graph) return;
    const t = ctx.currentTime + delay, end = t + seconds, deep = clamp(1 - amount, 0, 1);
""","""  function duck(amount, seconds, delay) {
    if (!graph) return;
    const t = ctx.currentTime + num(delay, 0), end = t + num(seconds, 0.6), deep = clamp(1 - num(amount, 0.5), 0, 1);
""")
rep("""    muffled = clamp(amount, 0, 1);
    if (graph) graph.muffle.frequency.setTargetAtTime(20000 * (320 / 20000) ** muffled, ctx.currentTime, Math.max(0.005, seconds / 3));
""","""    muffled = clamp(num(amount, muffled), 0, 1);
    if (graph) graph.muffle.frequency.setTargetAtTime(20000 * (320 / 20000) ** muffled, ctx.currentTime, Math.max(0.005, num(seconds, 0.3) / 3));
""")

# ---- music
rep("""      const out = ctx.createGain(), base = (track.volume ?? 1) * (o.volume ?? 1);
""","""      const out = ctx.createGain(), base = num(track.volume, 1) * num(o.volume, 1);
""")
rep("""volume: (track.volume ?? 1) * (o.volume ?? 1), intensity: heat""","""volume: num(track.volume, 1) * num(o.volume, 1), intensity: heat""")
rep("""      const wish = wanted, track = wish.track, player = track.song ? songPlayer(track, wish.o) : filePlayer(track, wish.o);
      player.wish = wish;
      const old = current;
      current = player;
      const swap = () => {
        old?.stop(wish.o.fade ?? 1.2);
        if (current === player && !disposed) player.start(wish.o.fade ?? (old ? 1.2 : 0.6));
        else player.stop(0);
      };
      player.settled = player.ready.then(swap, (error) => {
        warn('music:' + wish.name, 'cannot play "' + wish.name + '": ' + (error?.message || error));
        swap();
      });
""","""      const wish = wanted, track = wish.track, old = current;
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
        old?.stop(num(wish.o.fade, 1.2));
        if (fine && current === player && !disposed) player.start(num(wish.o.fade, old ? 1.2 : 0.6));
        else player.stop(0);
      });
""")
rep("""      play(name, o = {}) {
        if (o.intensity !== undefined) api.intensity(o.intensity);""","""      play(name, o) {
        o ??= {};
        if (o.intensity !== undefined) api.intensity(o.intensity);""")
rep("""      stop(fade = 1.2) {
        wanted = null;
        const old = current;
        current = null;
        old?.stop(fade);
        return api;""","""      stop(fade) {
        wanted = null;
        const old = current;
        current = null;
        old?.stop(num(fade, 1.2));
        return api;""")
rep("""        if (value === undefined) return heat;
        heat = clamp(value, 0, 1);""","""        if (!Number.isFinite(value)) return heat;
        heat = clamp(value, 0, 1);""")
rep("""        if (value === undefined) return pace;
        pace = clamp(value, 0.5, 1.6);""","""        if (!Number.isFinite(value)) return pace;
        pace = clamp(value, 0.5, 1.6);""")
open(p,'w').write(s)
