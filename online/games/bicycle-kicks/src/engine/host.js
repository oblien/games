// Runs the original game module as a puppet: no rules, no poses, no HUD, no sound. It builds the painted street, the grass and the
// light for the camera that we write into it, and calls our WebGL backend. Addresses come from docs/CODEMAP.md sections 3 to 7.
// The module's garbage collector moves objects: every pointer is read again in every frame.
const MESHES = ['Town', 'TownFaces', 'TownNear', 'Forward', 'Triangles', 'Voices'];
const LENS_BYTES = 496;

export async function createPuppet({ backend, files }) {
  let ex, clock = 0, handle = 0, view = null, camera = null;
  const mem = () => ex.memory.buffer;
  const dv = () => (view && view.buffer === ex.memory.buffer ? view : (view = new DataView(ex.memory.buffer)));
  const u8 = (p, n) => new Uint8Array(mem(), p, n);
  const I = (p) => dv().getInt32(p, true), wi = (p, v) => dv().setInt32(p, v, true), wf = (p, v) => dv().setFloat64(p, v, true);
  const list = (p) => Array.from({ length: I(p + 12) }, (_, i) => I(I(p + 4) + i * 4));
  const str = (p, n) => { const b = u8(p, n); return n > 1 && b[1] === 0 ? String.fromCharCode(...new Uint16Array(b.slice().buffer)) : new TextDecoder().decode(b.slice()); };
  const base = (s) => s.replace(/^\//, '');
  const fill = (p, n, values, put) => { for (let i = 0; i < n; i++) put(p + i * 4, values[i] ?? 0); };
  const f32 = (p, v) => dv().setFloat32(p, v, true), u32 = (p, v) => dv().setUint32(p, v, true);
  const args = { mode: 'demo', hud: 'off' };

  const gpu = backend.imports(mem, str);
  const game = () => ex.scriptInstance(object);
  // The first host call of a frame: the module has just written its own camera and has not used it yet.
  const resize = gpu.canvas_resize;
  gpu.canvas_resize = (...a) => {
    if (camera) {
      const p = I(I(game() + 64) + 20), c = camera;
      wf(p + 40, c.dusk);
      wf(p + 248, c.x); wf(p + 256, c.z); wf(p + 264, c.ppm); wf(p + 272, c.sinPitch); wf(p + 280, c.cosPitch); wf(p + 288, c.dist); wf(p + 304, c.anchor); wf(p + 312, c.cosYaw); wf(p + 320, c.sinYaw);
    }
    return resize(...a);
  };
  const upload = gpu.buffer_update;
  gpu.buffer_update = (id, off, p, n) => {
    if (n === LENS_BYTES) { const l = new Float32Array(mem(), p, 124); backend.own.editLens?.(l); backend.own.lens = l.slice(); }
    return upload(id, off, p, n);
  };
  const blob = (p, n) => files[base(str(p, n))] ?? new Uint8Array(0);
  const known = {
    rive_gpu_v1: gpu,
    rive_blob_v1: {
      asset_bytes: (c, p, n, out, cap) => { const b = blob(p, n); if (cap) u8(out, Math.min(cap, b.length)).set(b.subarray(0, cap)); return b.length; },
      asset_read: (c, p, n, off, out, cap) => { const b = blob(p, n); u8(out, cap).set(b.subarray(off, off + cap)); return b.length; },
    },
    rive_rt_v1: {
      now: () => clock, random: () => (Math.random() * 4294967296) >>> 0,
      arg: (p, n, out, cap) => { const v = args[str(p, n)]; if (v == null) return -1; const b = new Uint8Array(new Uint16Array([...v].map((c) => c.charCodeAt(0))).buffer); u8(out, Math.min(cap, b.length)).set(b.subarray(0, cap)); return b.length; },
    },
    rive_audio_v1: { sample_rate: () => 48000, time: () => clock / 1000, source_duration: () => 1, sound_completed: () => 1 },
    rive_image_v1: { from_asset: (c, p, n) => backend.add(backend.picture(base(str(p, n)))), width: () => 2172, height: () => 724, release: () => {} },
    rive_font_v1: { metrics: (f, p, n) => fill(p, n, [0.95, -0.25, 0, 0.7, 0.5], f32), glyph_verbs: () => 0, glyph_points: () => 0 },
    rive_text_v1: { lines: (t, p, n) => { fill(p, n, [], u32); return 9; }, runs: () => 0, glyphs: () => 0 }, // nine zero words are one empty line
    rive_artboard_v1: { node_transform: (n, p, c) => fill(p, c, [1, 0, 0, 1, 0, 0], f32), node_bounds: (a, b, p, n) => fill(p, n, [0, 0, 100, 20], f32), advance: () => 1, node_live: () => 1 },
    rive_data_v1: { string_get: () => 0, boolean_get: () => 0, number_get: () => 0, string_changed: () => 0, blob_changed: () => 0 },
    rive_socket_v1: { state: () => 3 }, rive_datagram_v1: { state: () => 3, has: () => 0 }, rive_path_v1: { points: () => 0, verbs: () => 0 },
    env: { 'console.log': () => {}, 'console.warn': () => {} },
  };
  const module = await WebAssembly.compile(files['puppet.wasm']), imports = {};
  for (const i of WebAssembly.Module.imports(module)) (imports[i.module] ??= {})[i.name] = known[i.module]?.[i.name] ?? (/release$/.test(i.name) ? () => {} : () => ++handle);
  ex = (await WebAssembly.instantiate(module, imports)).exports;
  if (MESHES.some((n) => !files[n])) throw Error('engine files are incomplete');

  const z16 = (s) => { const p = ex.malloc(s.length * 2 + 2); for (let i = 0; i <= s.length; i++) dv().setUint16(p + i * 2, i < s.length ? s.charCodeAt(i) : 0, true); return p; };
  const state = ex.host_newstate();
  ex.host_register_embedded(state);
  ex.host_require(state, z16('Game'));
  const object = ex.host_obj_instantiate(state, ex.host_ref(state), 0), context = ex.host_obj_context(state);
  for (const n of ['letterRig', 'passRig', 'menuRig']) ex.host_obj_set_artboard(state, object, ex.host_obj_input_slot(state, object, z16(n)), ++handle);
  ex.host_obj_set_node_ref(state, object, ex.host_obj_input_slot(state, object, z16('nameLine')), ++handle, 12);
  if (ex.host_obj_user_init(state, object, context) !== 1) throw Error('the original module did not start');

  let tick = 200;
  /** The module only draws bodies near its view: its eight players stand around the focus so that it always issues the calls we replace. */
  function pose(c) {
    const match = I(game() + 96), players = list(I(match + 4)), teams = list(I(match + 8));
    wi(match + 12, tick); wi(match + 24, 0); wi(match + 96, -1); wi(match + 100, 0); wi(match + 104, -1);
    wf(match + 48, c.x); wf(match + 56, c.z); wf(match + 64, 1); for (const o of [72, 80, 88]) wf(match + o, 0);
    players.forEach((a, i) => { wf(a, c.x + (i % 4) * 0.4 - 0.6); wf(a + 8, c.z + (i > 3 ? 0.4 : -0.4)); wf(a + 16, 0); wf(a + 24, 0); wf(a + 32, 1); wi(a + 64, 0); wi(a + 84, 0); wi(a + 108, 0); });
    teams.forEach((t, i) => { wi(t, i ? 3 : 0); wi(t + 20, 0); });
  }
  let failed = 0;
  return {
    /** Layout size: the module's canvas gets twice as many pixels, at most 2560 wide. */
    resize: (w, h) => ex.host_obj_layout_resize_v2(state, object, w, h, 1),
    /** One frame. c: see toModule() in lens.js. act: only for tools/clips.mjs, moves the module's own players to record their poses. */
    frame(c, dt, act) {
      camera = c;
      tick++;
      clock += dt * 1000;
      const write = () => { pose(c); if (act) { const match = I(game() + 96); act({ match, players: list(I(match + 4)), teams: list(I(match + 8)), cast: list(I(I(I(game() + 64) + 20) + 24)), wi, wf }); } };
      write();
      ex.host_obj_advance(state, object, Math.min(0.1, dt));
      ex.__riveFrameMinor();
      write();
      try { ex.host_obj_draw(state, object, 1); failed = 0; }
      catch (e) { if (++failed > 3) throw e; } // its 2D HUD is stubbed. The 3D picture is finished before that point
    },
    memoryMB: () => ex.memory.buffer.byteLength / 1048576,
  };
}
