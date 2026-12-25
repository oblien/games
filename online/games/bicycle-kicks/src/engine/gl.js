// WebGL2 backend for the original game module: implements its `rive_gpu_v1` imports. Our own bodies, uniforms and layers hook in here.
// The module speaks WebGPU, its shaders were translated by naga: y is flipped (so winding is mirrored) and depth goes from 0 to 1.
import { split, patch } from './patches.js';

export const RIG_FLOATS = 2052; // 8 bodies: joint mat4[120], lineup, idleWind[2], sleeves[4], fabric[16], hair[8], bike, rolling
const RIG_BYTES = RIG_FLOATS * 4, LENS_BYTES = 496;
const FORMATS = (gl) => ({ 1: [2, gl.FLOAT, false], 2: [3, gl.FLOAT, false], 3: [4, gl.FLOAT, false], 6: [4, gl.UNSIGNED_BYTE, true], 10: [2, gl.UNSIGNED_SHORT, true], 16: [1, gl.UNSIGNED_INT, 'int'] });

export function createBackend(gl, { bundles, images }) {
  const sources = {};
  for (const [name, bytes] of Object.entries(bundles)) Object.assign(sources, split(name, bytes));
  const shaders = patch(sources);
  gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('OES_texture_float_linear');
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const FMT = FORMATS(gl), objects = new Map(), fbos = new Map(), programs = new Map(), pictures = {};
  let nextId = 100000, texId = 0, cur = null, screen = null;

  // ---- handles. The module releases what it no longer needs. As in WebGPU, a bind group keeps its buffers, views and samplers alive.
  const add = (v) => { v.refs = (v.refs ?? 0) + 1; objects.set(++nextId, v); return nextId; };
  const get = (id) => objects.get(id);
  function drop(v) {
    if (!v || --v.refs > 0) return;
    if (v.group) for (const o of [...Object.values(v.b).map((e) => e[0]), ...Object.values(v.t), ...Object.values(v.s)]) drop(o);
    if (v.keep) return;
    if (v.tex) dropTexture(v);
    if (v.b instanceof WebGLBuffer) gl.deleteBuffer(v.b);
    if (v.s instanceof WebGLSampler) gl.deleteSampler(v.s);
  }
  function dropTexture(v) {
    for (const [key, f] of fbos) if (key.split(/[,|]/).includes(String(v.tid))) { gl.deleteFramebuffer(f); fbos.delete(key); }
    gl.deleteTexture(v.tex);
  }
  const release = (id) => { const v = objects.get(id); objects.delete(id); drop(v); };

  function sampler(mag, min, wrap, cmp) {
    const s = gl.createSampler();
    gl.samplerParameteri(s, gl.TEXTURE_MAG_FILTER, mag);
    gl.samplerParameteri(s, gl.TEXTURE_MIN_FILTER, min);
    gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, wrap);
    gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, wrap);
    if (cmp) { gl.samplerParameteri(s, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.samplerParameteri(s, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
    return s;
  }
  const linear = sampler(gl.LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE, false), nearest = sampler(gl.NEAREST, gl.NEAREST, gl.CLAMP_TO_EDGE, false), compare = sampler(gl.LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE, true);
  function target(w, h, depth) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, depth ? gl.DEPTH_COMPONENT32F : gl.RGBA8, w, h);
    return { tex, tid: ++texId, w, h, depth };
  }
  function picture(name) {
    if (pictures[name]) return pictures[name];
    const im = images[name], tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (im) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([160, 190, 120, 255]));
    return (pictures[name] = { tex, tid: ++texId, w: im?.width ?? 1, h: im?.height ?? 1, keep: true });
  }

  // ---- programs. begin() only starts the compiler, so that all of them compile side by side behind the loading screen.
  function begin(vsKey, fsKey) {
    const key = vsKey + '|' + (fsKey ?? '');
    let P = programs.get(key);
    if (P) return P;
    const make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; };
    const vs = shaders[vsKey], fs = fsKey ? shaders[fsKey] : '#version 300 es\nprecision highp float;void main(){}';
    const p = gl.createProgram(), a = make(gl.VERTEX_SHADER, vs), b = make(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    programs.set(key, (P = { p, key, vs, fs, a, b, ready: false, blocks: [], samplers: [], own: {} }));
    return P;
  }
  function finish(P) {
    if (P.ready) return P;
    const { p, vs, fs } = P;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('shader ' + P.key + ': ' + [gl.getShaderInfoLog(P.a), gl.getShaderInfoLog(P.b), gl.getProgramInfoLog(p)].join(' ').slice(0, 1500));
    gl.useProgram(p);
    const seen = new Set();
    for (const src of [vs, fs]) {
      for (const m of src.matchAll(/uniform (\w+) \{ \w+ _group_(\d)_binding_(\d+)_(?:vs|fs); \}/g)) {
        const index = gl.getUniformBlockIndex(p, m[1]);
        if (index === gl.INVALID_INDEX) continue;
        const slot = +m[2] * 8 + +m[3];
        gl.uniformBlockBinding(p, index, slot);
        P.blocks.push([+m[2], +m[3], slot]);
      }
      for (const m of src.matchAll(/uniform highp (sampler2D(?:Shadow)?) _group_(\d)_binding_(\d+)_(vs|fs);/g)) {
        const name = `_group_${m[2]}_binding_${m[3]}_${m[4]}`;
        if (seen.has(name)) continue;
        seen.add(name);
        const at = gl.getUniformLocation(p, name);
        if (!at) continue;
        const unit = P.samplers.length;
        gl.uniform1i(at, unit);
        P.samplers.push({ g: +m[2], b: +m[3] % 65536, shadow: m[1].endsWith('Shadow'), unit }); // binding >= 65536 is a raw read of a depth texture
      }
    }
    const first = gl.getUniformLocation(p, 'naga_vs_first_instance');
    if (first) gl.uniform1ui(first, 0);
    for (const n of ['bkPitch', 'bkMode', 'bkGoals', 'bkTarget', 'bkRing', 'bkRingB', 'bkBase', 'bkBike', 'bkCast', 'bkShirt', 'bkShort', 'bkSkin', 'bkHair']) { const at = gl.getUniformLocation(p, n); if (at) P.own[n] = at; }
    P.vs = P.fs = null;
    P.ready = true;
    return P;
  }

  // ---- what we add to a frame. engine/index.js fills this in before the module draws.
  const own = {
    lens: null, // Float32Array(124): replaces the module's camera, light, ball and contact uniform
    pitch: new Float32Array(4), mode: new Float32Array([0, 0, 0, 2]), goals: new Float32Array([1, 1, 0, 0]), target: new Float32Array([900, 900, 901, 901]), ring: new Float32Array(32), ringB: new Float32Array(32),
    cast: null, // CastBuffers (src/cast/buffers.js)
    outline: true,
    under: [], over: [], // fn(gl, lens) run inside the main pass, with its depth buffer: before the kids and after them
    lod: null, // { near, far, line, shadow }: { b, count } index buffers of the kid mesh, made by engine/index.js
    grass: 1, // share of the grass tiles that is drawn
    map: 2048, // size of the kid shadow texture
    parts: null, // { bag, bike }: { b, count }, the pieces of the mesh that the module never draws per kid
  };
  const vao = gl.createVertexArray(), rigs = [0, 1].map(() => { const b = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, b); gl.bufferData(gl.UNIFORM_BUFFER, RIG_BYTES, gl.DYNAMIC_DRAW); return { b, size: RIG_BYTES }; });
  const ids = gl.createBuffer();
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, ids);
  gl.bufferData(gl.ARRAY_BUFFER, new Uint32Array(16).map((_, i) => i), gl.STATIC_DRAW);
  const stats = { draws: 0, triangles: 0, passes: 0, frame: { draws: 0, triangles: 0, passes: 0 } };

  function bind(P, pipe, rig, firstId = 0) {
    gl.useProgram(P.p);
    gl.bindVertexArray(vao);
    for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    pipe.bufs.forEach((v, slot) => {
      const [b, off] = rig && slot === 1 ? [{ b: ids }, firstId * 4] : cur.vb[slot];
      gl.bindBuffer(gl.ARRAY_BUFFER, b.b);
      for (const [fmt, o, at] of v.at) {
        const [n, type, norm] = FMT[fmt];
        gl.enableVertexAttribArray(at);
        if (norm === 'int') gl.vertexAttribIPointer(at, n, type, v.stride, off + o); else gl.vertexAttribPointer(at, n, type, norm, v.stride, off + o);
        gl.vertexAttribDivisor(at, v.inst);
      }
    });
    for (const [g, b, slot] of P.blocks) {
      const e = cur.bg[g]?.b[b];
      if (e) gl.bindBufferBase(gl.UNIFORM_BUFFER, slot, rig && e[0].size === RIG_BYTES ? rig.b : e[0].b);
    }
    for (const s of P.samplers) {
      const g = cur.bg[s.g], t = g?.t[s.b], list = g?.s ?? {};
      gl.activeTexture(gl.TEXTURE0 + s.unit);
      gl.bindTexture(gl.TEXTURE_2D, t?.tex ?? null);
      let pick = s.shadow ? compare : t?.depth ? nearest : linear;
      if (s.shadow || !t?.depth) for (const k in list) if (list[k].cmp === s.shadow) { pick = list[k].s; break; }
      gl.bindSampler(s.unit, pick);
    }
    const u = P.own;
    if (u.bkPitch) gl.uniform4fv(u.bkPitch, own.pitch);
    if (u.bkMode) gl.uniform4fv(u.bkMode, own.mode);
    if (u.bkGoals) gl.uniform4fv(u.bkGoals, own.goals);
    if (u.bkTarget) gl.uniform4fv(u.bkTarget, own.target);
    if (u.bkRing) { gl.uniform4fv(u.bkRing, own.ring); gl.uniform4fv(u.bkRingB, own.ringB); }
    if (own.cast) {
      if (u.bkBike) gl.uniform4fv(u.bkBike, own.cast.bike);
      if (u.bkCast) gl.uniform4fv(u.bkCast, own.cast.info);
      if (u.bkShirt) { gl.uniform4fv(u.bkShirt, own.cast.shirt); gl.uniform4fv(u.bkShort, own.cast.shorts); gl.uniform4fv(u.bkSkin, own.cast.skin); gl.uniform4fv(u.bkHair, own.cast.hair); }
    }
    if (pipe.cull) { gl.enable(gl.CULL_FACE); gl.cullFace(pipe.cull === 1 ? gl.FRONT : gl.BACK); gl.frontFace(gl.CW); } else gl.disable(gl.CULL_FACE);
    if (pipe.depthFmt === 15) { gl.enable(gl.DEPTH_TEST); gl.depthFunc([0, gl.NEVER, gl.LESS, gl.EQUAL, gl.LEQUAL, gl.GREATER, gl.NOTEQUAL, gl.GEQUAL, gl.ALWAYS][pipe.cmp]); gl.depthMask(!!pipe.write); } else { gl.disable(gl.DEPTH_TEST); gl.depthMask(false); }
    const c = pipe.col[0];
    if (c?.[1]) {
      const B = [gl.ZERO, gl.ONE, gl.SRC_COLOR, gl.ONE_MINUS_SRC_COLOR, gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.DST_ALPHA, gl.ONE_MINUS_DST_ALPHA];
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(B[c[2]], B[c[3]], B[c[5]], B[c[6]]);
    } else gl.disable(gl.BLEND);
    if (c) gl.colorMask(!!(c[8] & 1), !!(c[8] & 2), !!(c[8] & 4), !!(c[8] & 8)); else gl.colorMask(false, false, false, false);
  }
  const count = (triangles) => { stats.draws++; stats.triangles += triangles; };

  /** Kids: the module's own draw is replaced by one draw per eight of our bodies. Ids 8 to 15 are the shadows of the second light at night. */
  function drawBodies(kind) {
    const pipe = cur.pipe, P = finish(pipe.prog), cast = own.cast, n = cast.count, lights = kind === 'shadow' && own.lens?.[11] > 0.005 ? 2 : 1;
    const part = (list, instances) => {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, list.b);
      gl.drawElementsInstanced(gl.TRIANGLES, list.count, gl.UNSIGNED_SHORT, 0, instances);
      count((list.count * instances) / 3);
    };
    for (let light = 0; light < lights; light++) {
      for (let base = 0; base < n; base += 8) {
        const instances = Math.min(8, n - base);
        bind(P, pipe, rigs[base >> 3], light * 8);
        if (P.own.bkBase) gl.uniform1i(P.own.bkBase, base);
        part(kind === 'shadow' ? own.lod.shadow : kind === 'outline' ? own.lod.line : base ? own.lod.far : own.lod.near, instances);
        if (cast.bags && own.parts?.bag) part(own.parts.bag, instances);
      }
      if (cast.bikes && own.parts?.bike) { bind(P, pipe, rigs[0], light * 8); part(own.parts.bike, 1); }
    }
  }
  function layers(list) {
    if (!list.length) return;
    gl.bindVertexArray(null);
    gl.colorMask(true, true, true, true);
    for (const fn of list) fn(gl, own.lens);
    gl.bindVertexArray(null);
  }
  // Vertex ranges of the module's `arena` buffer: ground 0..6, goals 6 and 9402, fireflies 18798, leaves 18804, replay net 20244, ball 21756.
  const GOALS = [6, 9402], GOAL_COUNT = 9396, LEAVES = 18804;
  const seen = {}; // the last pipeline and bindings of paint and outline
  function kids(name) {
    cur[name] = true;
    if (name === 'Forward.3') return drawBodies('shadow');
    if (name === 'Forward.0') { layers(own.under); return drawBodies('paint'); }
    if (own.outline) drawBodies('outline');
    return layers(own.over);
  }
  function draw(n, instances, first, go) {
    const pipe = cur.pipe, name = pipe.vs;
    if (name.startsWith('Forward.') && own.cast) {
      // The module draws dropped bags with a second rig in the same pass. We wear ours, so only the first call of each kind counts.
      if (cur[name]) return;
      seen[name] = { pipe, bg: { ...cur.bg }, ib: cur.ib, vb: { ...cur.vb } };
      return kids(name);
    }
    if (name === 'Pitch.0') {
      if (first >= GOALS[0] && first < GOALS[1] + GOAL_COUNT) return; // the module culls the goals at their old places, so we always draw them
      if (first === LEAVES) for (const k of ['Forward.0', 'Forward.1']) if (!cur[k] && seen[k]) { const { pipe: p, bg, ib, vb } = cur; Object.assign(cur, seen[k]); kids(k); Object.assign(cur, { pipe: p, bg, ib, vb }); }
    }
    bind(finish(pipe.prog), pipe, null);
    go();
    count((n * instances) / 3);
    if (name === 'Pitch.0' && first === 0) GOALS.forEach((at, i) => { if (own.goals[i] > 0) { gl.drawArraysInstanced(gl.TRIANGLES, at, GOAL_COUNT, 1); count(GOAL_COUNT / 3); } });
  }

  const words = (mem, p, n) => new Uint32Array(mem.slice(p, p + n * 4));
  /** The `rive_gpu_v1` import object. buffer() returns the module's current memory, str(p, n) reads a name. */
  function imports(buffer, str) {
    const U = (p, n) => words(buffer(), p, n), u8 = (p, n) => new Uint8Array(buffer(), p, n), free = (id) => release(id);
    const same = (id) => add(get(id));
    return {
      features: () => 0, shader_target: () => 1, target_view: () => 0, pass_finish: () => {},
      shader_asset_id: (c, p, n) => add({ name: str(p, n) }),
      shader_asset_bytes: (c, p, n, out, cap) => { const b = bundles[str(p, n).replace(/^\//, '')]; if (cap) u8(out, Math.min(cap, b.length)).set(b.subarray(0, cap)); return b.length; },
      shader_module_from_asset: (c, p, n, i) => add({ key: str(p, n).replace('/', '') + '.' + i }),
      bind_group_layout_from_shader: () => add({}), bind_group_layout_from_entries: () => add({}),
      shader_module_release: free, bind_group_layout_release: free, sampler_release: free, pipeline_release: free, texture_view_release: free, bind_group_release: free, texture_release: free, buffer_release: free, canvas_release: free, pass_release: free,
      buffer_new: (usage, size, imm, ptr, len) => {
        const t = [gl.ARRAY_BUFFER, gl.ELEMENT_ARRAY_BUFFER, gl.UNIFORM_BUFFER][usage], b = gl.createBuffer();
        gl.bindVertexArray(null);
        gl.bindBuffer(t, b);
        if (len) gl.bufferData(t, u8(ptr, len), gl.STATIC_DRAW); else gl.bufferData(t, size, gl.DYNAMIC_DRAW);
        return add({ b, t, size });
      },
      buffer_update: (id, off, ptr, len) => {
        const b = get(id);
        if (len === RIG_BYTES && own.cast) return; // the module's own kids
        gl.bindVertexArray(null);
        gl.bindBuffer(b.t, b.b);
        gl.bufferSubData(b.t, off, len === LENS_BYTES && own.lens ? own.lens : u8(ptr, len));
      },
      texture_new: (p) => { const d = U(p, 4), depth = d[3] === 15, k = depth && d[0] === d[1] && d[0] > own.map ? own.map / d[0] : 1; return add(target(d[0] * k, d[1] * k, depth)); },
      texture_view_new: same, image_view: same, canvas_color_view: same, canvas_image: same,
      sampler_new: (p) => { const d = U(p, 10), cmp = d[6] !== 0xffffffff; return add({ s: sampler(d[0] ? gl.LINEAR : gl.NEAREST, d[1] ? (d[2] ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR) : gl.NEAREST, [gl.REPEAT, gl.MIRRORED_REPEAT, gl.CLAMP_TO_EDGE][d[3]] ?? gl.CLAMP_TO_EDGE, cmp), cmp }); },
      canvas_new: (w, h) => add(w && h ? target(w, h, false) : {}),
      canvas_resize: (id, w, h) => {
        const c = get(id);
        if (c.w !== w || c.h !== h) { if (c.tex) dropTexture(c); Object.assign(c, target(w, h, false)); }
        screen = c;
        return add(c);
      },
      pipeline_new: (pA, nA, pB) => {
        const a = U(pA, 30), col = [], vb = [], at = [];
        let q = pB + a[2] + a[3], k = 0;
        for (let i = 0; i < a[4]; i++, q += 36) col.push(U(q, 9));
        for (let i = 0; i < a[5]; i++, q += 12) vb.push(U(q, 3));
        for (let i = 0; i < a[6]; i++, q += 12) at.push(U(q, 3));
        const vs = get(a[0]).key, fs = a[1] ? get(a[1]).key : null;
        const bufs = vb.map((v) => ({ stride: v[0], inst: v[1], at: at.slice(k, (k += v[2])) }));
        return add({ vs, fs, cull: a[10], depthFmt: a[12], cmp: a[13], write: a[14], col, bufs, get prog() { return begin(vs, fs); } });
      },
      bind_group_new: (l, pb, nb, pt, nt, ps, ns) => {
        const B = U(pb, nb / 4), T = U(pt, nt / 4), S = U(ps, ns / 4), g = { b: {}, t: {}, s: {}, group: true };
        for (let i = 0; i < B.length; i += 4) g.b[B[i]] = [get(B[i + 1]), B[i + 2], B[i + 3]];
        for (let i = 0; i < T.length; i += 2) g.t[T[i]] = get(T[i + 1]);
        for (let i = 0; i < S.length; i += 2) g.s[S[i]] = get(S[i + 1]);
        for (const o of [...Object.values(g.b).map((e) => e[0]), ...Object.values(g.t), ...Object.values(g.s)]) if (o) o.refs++;
        return add(g);
      },
      pass_begin: (pA, nA, pB) => {
        const a = U(pA, 9), f = new Float32Array(a.buffer), cols = [];
        for (let i = 0; i < a[0]; i++) { const c = U(pB + i * 32, 8); cols.push({ v: get(c[0]), load: c[2], rgba: new Float32Array(c.buffer).slice(4) }); }
        const d = a[1] ? get(a[1]) : null, key = cols.map((c) => c.v.tid).join() + '|' + (d ? d.tid : '');
        let fb = fbos.get(key);
        if (!fb) {
          fb = gl.createFramebuffer();
          gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
          cols.forEach((c, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, c.v.tex, 0));
          if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d.tex, 0);
          if (!cols.length) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
          fbos.set(key, fb);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        const s = cols[0]?.v ?? d;
        gl.viewport(0, 0, s.w, s.h);
        gl.disable(gl.SCISSOR_TEST);
        gl.colorMask(true, true, true, true);
        gl.depthMask(true);
        cols.forEach((c, i) => { if (c.load === 0) gl.clearBufferfv(gl.COLOR, i, c.rgba); });
        if (d && a[2] === 0) gl.clearBufferfv(gl.DEPTH, 0, [f[4]]);
        cur = { vb: {}, bg: {}, w: s.w, h: s.h, fb };
        stats.passes++;
        return add(cur);
      },
      pass_set_pipeline: (p, id) => { cur.pipe = get(id); },
      pass_set_vertex_buffer: (p, slot, b, off) => { cur.vb[slot] = [get(b), off]; },
      pass_set_index_buffer: (p, b, fmt, off) => { cur.ib = [get(b), off]; },
      pass_set_bind_group: (p, i, bg) => { cur.bg[i] = get(bg); },
      pass_draw: (p, n, instances, first) => draw(n, instances, first, () => gl.drawArraysInstanced(gl.TRIANGLES, first, n, instances)),
      pass_draw_indexed: (p, n, all, first) => { const instances = cur.pipe.vs === 'Pitch.2' ? Math.max(1, Math.round(all * own.grass)) : all; draw(n, instances, -1, () => { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cur.ib[0].b); gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, first * 2 + cur.ib[1], instances); }); },
    };
  }

  const blit = gl.createFramebuffer();
  return {
    gl, own, stats, picture, add,
    imports,
    /** Upload the bodies. Call before the module draws. */
    upload() {
      stats.frame = { draws: stats.draws, triangles: Math.round(stats.triangles), passes: stats.passes };
      stats.draws = stats.triangles = stats.passes = 0;
      if (!own.cast) return;
      for (let b = 0; b * 8 < own.cast.count; b++) { gl.bindBuffer(gl.UNIFORM_BUFFER, rigs[b].b); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, own.cast.rigs[b]); }
    },
    /** Copy the finished picture to the canvas (y is flipped here). */
    present(w, h) {
      if (!screen?.tex) return;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, blit);
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, screen.tex, 0);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      gl.disable(gl.SCISSOR_TEST);
      gl.blitFramebuffer(0, 0, screen.w, screen.h, 0, h, w, 0, gl.COLOR_BUFFER_BIT, screen.w === w && screen.h === h ? gl.NEAREST : gl.LINEAR);
    },
    /** 0..1, how many programs the driver has finished. Without the extension it answers 1 and the first frame waits. */
    compiled() {
      if (!parallel) return 1;
      let done = 0;
      for (const P of programs.values()) if (P.ready || gl.getProgramParameter(P.p, parallel.COMPLETION_STATUS_KHR)) done++;
      return programs.size ? done / programs.size : 0;
    },
    /** An index buffer for a reduced kid mesh. */
    indexBuffer(data) { const b = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data, gl.STATIC_DRAW); return { b, count: data.length }; },
    target: () => cur,
    /** Names of the programs in use, for the warm-up list. */
    programs: () => [...programs.keys()],
    warm: (keys) => { for (const k of keys) begin(...k.split('|').map((v) => v || undefined)); },
  };
}
