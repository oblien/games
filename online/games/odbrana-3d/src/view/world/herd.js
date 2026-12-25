// Everything that is drawn as instances (people, buildings, pads, props) in ONE draw call per pass, however many models there are.
// All models share one vertex buffer, all matrices of a frame lie in one float texture:
//   put(key, matrix, builder)  bakes the model of `key` on first use and adds one instance
//   pack()                     once per frame, before the first pass
//   view(pass, material)       a mesh for a scene that draws only the models of that pass
// With WEBGL_multi_draw a pass is a single GL call. Without it (old Firefox, software GPUs in tests) it is a tight loop of
// drawElementsInstanced that changes nothing but one integer.
import { BufferAttribute, BufferGeometry, DataTexture, FloatType, Mesh, RGBAFormat } from 'three';

/** What a model is. Same order as in the draw list, so that every pass is one run of neighbours */
export const FIGURE = 0; // people: own shadow every frame, silhouettes behind trees
export const MOVER = 1; // sheep, horses, carts: own shadow every frame
export const STILL = 2; // buildings, pads: shadow in the static map, which is redrawn only when one of them changes
export const GLOW = 3; // flames, sparks, coins: no shadow
/** pass -> [first order, last order] */
const RUNS = { all: [FIGURE, GLOW], figures: [FIGURE, FIGURE], casters: [FIGURE, MOVER], stills: [STILL, STILL] };

const PER_ROW = 512, WIDTH = PER_ROW * 3, HEAD = 2; // matrices per texture row, texels per row, rows with the first matrix of every draw
const SIN = [Math.sin(0.55), Math.sin(0.73)], COS = [Math.cos(0.55), Math.cos(0.73)]; // camera pitch, lowest and highest
export const YAW = 0.55; // models turned less than this leave out the triangles nobody can see from the front

/** Materials with only one layer of triangles: cloth, grass, flags, flames, water. Both sides matter */
export const THIN = new Set([4, 5, 6, 8, 9, 10, 15, 16, 18, 22, 23, 24, 25, 26, 27, 28]);

/** Which triangles of a model can face the camera when it is turned by -YAW..YAW. The camera never goes round the valley */
export function frontFirst(b, order) {
  const front = [], back = [], v = b.vertices, n = b.normals, c = b.colors;
  const seen = (x, y, z) => {
    const side = Math.sqrt(x * x + z * z), flat = side * Math.cos(Math.max(0, Math.abs(Math.atan2(x, z)) - YAW)), slack = -0.03 * Math.sqrt(side * side + y * y);
    return Math.max(y * SIN[0] + flat * COS[0], y * SIN[1] + flat * COS[1]) > slack;
  };
  for (let i = 0; i < order.length; i += 3) {
    const p = order[i] * 3, q = order[i + 1] * 3, r = order[i + 2] * 3;
    const ax = v[q] - v[p], ay = v[q + 1] - v[p + 1], az = v[q + 2] - v[p + 2], bx = v[r] - v[p], by = v[r + 1] - v[p + 1], bz = v[r + 2] - v[p + 2];
    // the winding is not always right in the original models, their normals are
    const keep = THIN.has(c[order[i] * 4 + 3]) || seen(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) || seen(n[p], n[p + 1], n[p + 2]) || seen(n[q], n[q + 1], n[q + 2]) || seen(n[r], n[r + 1], n[r + 2]);
    (keep ? front : back).push(order[i], order[i + 1], order[i + 2]);
  }
  const visible = front.length;
  for (const k of back) front.push(k);
  return { order: front, visible };
}

export class Herd {
  /** @param {{ builder: () => object, uniform: { value: any }, ext: object|null }} o builder: makes an empty geometry builder (Rd). uniform: receives the matrix texture. ext: WEBGL_multi_draw or null */
  constructor({ builder, uniform, ext }) {
    Object.assign(this, { builder, uniform, ext });
    /** @type {Map<string, {order:number, start:number, count:number, visible:number, turned:boolean, rows:Float32Array, used:number}>} */
    this.models = new Map();
    this.list = [];
    this.views = [];
    this.places = new WeakMap();
    this.vertices = this.indices = 0;
    this.edge = [0, 0, 0, 0, 0];
    this.starts = new Int32Array(WIDTH);
    this.counts = new Int32Array(WIDTH);
    this.whole = new Int32Array(WIDTH);
    this.instances = new Int32Array(WIDTH);
    this.bases = new Int32Array(WIDTH);
    this.geometry = null;
    this.texture = null;
    this.gate = null; // tests: () => false skips the drawing
    this.reserve(40000, 120000);
    this.room(1024);
  }
  reserve(v, n) {
    const old = this.geometry, g = new BufferGeometry(), keep = (name, type, size, count, normalized) => {
      const a = new type(count * size);
      if (old) a.set(name ? old.attributes[name].array : old.index.array);
      return new BufferAttribute(a, size, normalized);
    };
    g.setAttribute('position', keep('position', Float32Array, 3, v, false));
    g.setAttribute('normal', keep('normal', Int16Array, 4, v, true));
    g.setAttribute('paint', keep('paint', Uint8Array, 4, v, true));
    g.setIndex(keep('', Uint32Array, 1, n, false));
    g.setDrawRange(0, 0); // three.js prepares program and buffers, flush() draws
    this.geometry = g;
    for (const m of this.views) m.geometry = g;
    old?.dispose();
  }
  room(matrices) {
    const height = HEAD + Math.ceil(matrices / PER_ROW);
    if (this.texture && this.texture.image.height >= height) return;
    this.texture?.dispose();
    const h = Math.ceil(height * 1.5);
    this.texture = new DataTexture(new Float32Array(WIDTH * h * 4), WIDTH, h, RGBAFormat, FloatType);
    this.texture.needsUpdate = true;
    this.uniform.value = this.texture;
  }
  /** Build a model before it is needed. Call it in quiet moments to avoid a hitch later */
  bake(key, builder, order = MOVER) {
    let m = this.models.get(key);
    if (m) return m;
    const b = this.builder();
    builder(b);
    let order_ = b.cutouts.length ? b.order.concat(b.cutouts) : b.order, visible = order_.length;
    if (order === STILL) ({ order: order_, visible } = frontFirst(b, order_));
    const nv = b.vertices.length / 3, ni = order_.length, g = this.geometry;
    if (this.vertices + nv > g.attributes.position.count || this.indices + ni > g.index.count) this.reserve(Math.max((this.vertices + nv) * 1.6, g.attributes.position.count) | 0, Math.max((this.indices + ni) * 1.6, g.index.count) | 0);
    const { position, normal, paint } = this.geometry.attributes, index = this.geometry.index, at = this.vertices;
    position.array.set(b.vertices, at * 3);
    paint.array.set(b.colors, at * 4);
    for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) normal.array[(at + i) * 4 + k] = Math.round(b.normals[i * 3 + k] * 32767);
    for (let i = 0; i < ni; i++) index.array[this.indices + i] = order_[i] + at;
    for (const [a, from, n] of [[position, at * 3, nv * 3], [normal, at * 4, nv * 4], [paint, at * 4, nv * 4], [index, this.indices, ni]]) {
      a.addUpdateRange(from, n);
      a.needsUpdate = true;
    }
    m = { key, order, start: this.indices * 4, count: ni, visible, turned: false, rows: new Float32Array(48), used: 0 };
    this.vertices += nv;
    this.indices += ni;
    this.models.set(key, m);
    return m;
  }
  put(key, matrix, builder, order) {
    const m = this.models.get(key) ?? this.bake(key, builder, order), at = m.used++ * 12, e = matrix.elements;
    if (at === m.rows.length) {
      const more = new Float32Array(at * 2);
      more.set(m.rows);
      m.rows = more;
    }
    const r = m.rows;
    r[at] = e[0]; r[at + 1] = e[4]; r[at + 2] = e[8]; r[at + 3] = e[12];
    r[at + 4] = e[1]; r[at + 5] = e[5]; r[at + 6] = e[9]; r[at + 7] = e[13];
    r[at + 8] = e[2]; r[at + 9] = e[6]; r[at + 10] = e[10]; r[at + 11] = e[14];
    // the front-only index is right only for models that look roughly at the camera and stand upright
    if (m.order === STILL && !m.turned && (e[10] < Math.cos(YAW) * Math.hypot(e[8], e[9], e[10]) || e[5] < 0.96 * Math.hypot(e[4], e[5], e[6]))) m.turned = true;
  }
  clearFrame() {
    for (const m of this.models.values()) m.used = 0;
  }
  /** Lay out the matrices of this frame. @returns {number} checksum of the buildings: a new value = the static shadow is out of date */
  pack() {
    const list = this.list;
    list.length = 0;
    let total = 0, sum = 7;
    for (const m of this.models.values()) if (m.used) {
      list.push(m);
      total += m.used;
    }
    list.sort((a, b) => a.order - b.order);
    this.room(total);
    const data = this.texture.image.data;
    this.edge.fill(list.length);
    let at = 0;
    for (let i = 0; i < list.length; i++) {
      const m = list[i], n = m.used * 12;
      for (let k = m.order; k >= 0 && this.edge[k] > i; k--) this.edge[k] = i;
      data.set(n === m.rows.length ? m.rows : m.rows.subarray(0, n), (HEAD * WIDTH + at * 3) * 4);
      data[i * 4] = at;
      if (m.order === STILL) {
        data[(WIDTH + i - this.edge[STILL]) * 4] = at;
        sum = Math.imul(sum ^ m.start, 16777619);
        for (let k = 0; k < n; k++) sum = Math.imul(sum ^ Math.round(m.rows[k] * 8), 16777619);
      }
      this.bases[i] = at;
      this.starts[i] = m.start;
      this.whole[i] = m.count;
      this.counts[i] = m.turned ? m.count : m.visible;
      this.instances[i] = m.used;
      at += m.used;
    }
    // upload only the rows in use
    const rows = HEAD + Math.ceil(total / PER_ROW), t = this.texture;
    if (t.version > 1 || t.uploaded) for (let y = 0; y < rows; y++) t.addUpdateRange(y * WIDTH * 4, WIDTH * 4);
    t.uploaded = true;
    t.needsUpdate = true;
    return sum;
  }
  /** A mesh that draws one pass: 'all' | 'figures' | 'casters' | 'stills' */
  view(pass, material) {
    const m = new Mesh(this.geometry, material), [first, last] = RUNS[pass];
    m.frustumCulled = false;
    m.matrixAutoUpdate = false;
    m.onAfterRender = (renderer, scene, camera, geometry, used) => this.flush(renderer, used, this.edge[first], this.edge[last + 1], pass === 'stills');
    this.views.push(m);
    return m;
  }
  flush(renderer, material, from, to, stills) {
    if (to <= from || (this.gate && !this.gate())) return;
    const gl = renderer.getContext(), { program } = renderer.properties.get(material).currentProgram, counts = stills ? this.whole : this.counts;
    let where = this.places.get(program);
    if (where === undefined) this.places.set(program, (where = gl.getUniformLocation(program, 'drawBase')));
    if (this.ext) {
      gl.uniform1i(where, stills ? 1 : 0);
      this.ext.multiDrawElementsInstancedWEBGL(gl.TRIANGLES, counts, from, gl.UNSIGNED_INT, this.starts, from, this.instances, from, to - from);
      let n = 0;
      for (let i = from; i < to; i++) n += counts[i] * this.instances[i];
      renderer.info.update(n, gl.TRIANGLES, 1);
      return;
    }
    for (let i = from; i < to; i++) {
      gl.uniform1i(where, this.bases[i]);
      gl.drawElementsInstanced(gl.TRIANGLES, counts[i], gl.UNSIGNED_INT, this.starts[i], this.instances[i]);
      renderer.info.update(counts[i], gl.TRIANGLES, this.instances[i]);
    }
  }
  /** After a lost context: same data, new buffers */
  revive(ext) {
    this.ext = ext;
    this.places = new WeakMap();
    if (this.texture) {
      this.texture.uploaded = false;
      this.texture.clearUpdateRanges();
    }
  }
  /** Forget all models, e.g. when the detail changes */
  clear() {
    this.models.clear();
    this.vertices = this.indices = 0;
    this.edge.fill(0);
    this.list.length = 0;
  }
}

/** GLSL of the vertex shaders: mat4 herdMatrix() */
export const HERD_GLSL = `
#ifdef HERD
uniform highp sampler2D herd;
uniform int drawBase;
mat4 herdMatrix(){
 #ifdef MULTI
 int i=int(texelFetch(herd,ivec2(gl_DrawID,drawBase),0).x)+gl_InstanceID;
 #else
 int i=drawBase+gl_InstanceID;
 #endif
 ivec2 p=ivec2((i%${PER_ROW})*3,${HEAD}+i/${PER_ROW});
 return transpose(mat4(texelFetch(herd,p,0),texelFetch(herd,p+ivec2(1,0),0),texelFetch(herd,p+ivec2(2,0),0),vec4(0.,0.,0.,1.)));
}
#endif
`;
