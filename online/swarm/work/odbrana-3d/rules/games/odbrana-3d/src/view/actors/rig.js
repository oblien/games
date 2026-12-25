// Puppets: many jointed bodies in ONE draw call per kind, whatever the number and the colours.
// The renderer of the original draws every arm, boot and hat as a batch of its own (about 15 per person). Here a whole body is one geometry. Every
// vertex knows its bone, the bones of all bodies of a frame lie in one small float texture and the colours (team, sash, extra) belong to the instance.
//
//   const at = R.add('straw:line', 8, buildPike);         one more body of this kind, at = its place in R.data or -1
//   bone(R.data, at + 12 * i, R.data, parent, x, y, z, yaw, pitch, roll, sx, sy, sz)        world matrix of bone i (see pose.js)
//   R.dye(team, sash, extra, hurt, ice)                   colours of the body added last. hurt = white flash 0..1, ice = frozen 0..1
//   R.finish()                                            once per frame, after the last body
//
// The bodies are ordinary batches of the renderer (v.batches), so shadows, silhouettes and clean-up work as for v.put. The vertex shaders get a
// prefix that computes `instanceMatrix` from the bone texture when the geometry has the attribute `rig`. Batches of v.put are not touched.
import { DataTexture, FloatType, InstancedMesh, NearestFilter, RGBAFormat, StreamDrawUsage, Uint8BufferAttribute } from 'three';
import { Rd } from '../engine/core.js';

const WIDE = 510, ROWS = 24; // 170 bones per row
/** Floats of one bone: 3 rows of a 3x4 matrix */
export const STEP = 12;

const HEAD = `
#ifdef USE_INSTANCING
attribute vec4 rig;
uniform highp sampler2D bones;
mat4 rigPose;
vec3 rigTint[3];
vec2 rigMood;
void rigStart(){
 rigPose=instanceMatrix;
 if(rig.x<.5)return;
 rigTint[0]=instanceMatrix[0].yzw;rigTint[1]=instanceMatrix[1].xyz;rigTint[2]=instanceMatrix[2].xyz;
 rigMood=instanceMatrix[3].xy;
 int s=int(instanceMatrix[0].x+.5)+(int(rig.x+.5)-1)*3;
 ivec2 p=ivec2(s%${WIDE},s/${WIDE});
 vec4 a=texelFetch(bones,p,0),b=texelFetch(bones,p+ivec2(1,0),0),c=texelFetch(bones,p+ivec2(2,0),0);
 rigPose=mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);
}
#define instanceMatrix rigPose
#endif
`;
const TAIL = `
#ifdef USE_INSTANCING
 if(rig.x>.5){
  if(rig.y>.5)base=min(vec3(1.),rigTint[int(rig.y+.5)-1]*paint.rgb*2.);
  base=mix(base,vec3(1.,.96,.86),rigMood.x*.72);
  base=mix(base,vec3(.62,.87,1.),rigMood.y*.66);
 }
#endif
`;
/** Teach a material of the renderer about bones. Only text around the shader changes, not the shader itself */
export function teach(material, uniforms) {
  if (!material || material.userData.bones) return;
  const dyed = /varying vec3[^;]*\bbase\b/.test(material.vertexShader);
  material.vertexShader = HEAD + material.vertexShader.replace(/void\s+main\s*\(\s*(void)?\s*\)/, 'void body()') + '\nvoid main(){\n#ifdef USE_INSTANCING\nrigStart();\n#endif\nbody();\n' + (dyed ? TAIL : '') + '}\n';
  Object.assign(material.uniforms, uniforms);
  material.userData.bones = true;
  material.needsUpdate = true;
}

let Builder = null;
/** The geometry builder of the engine plus bones, dyes and a simple version for phones. Made on first use, the engine sets itself up lazily */
export function builder() {
  return (Builder ??= class extends Rd {
    bone = 1;
    /** dye slot (1 team, 2 sash, 3 extra) for grey surfaces of cloth, tiles and paint. 0 = off */
    slot = 0;
    /** 1 = everything, below 1: fewer sides, no parts smaller than `least` */
    fine = 1;
    least = 0;
    rig = [];
    /** Everything fn draws moves with bone i */
    part(i, fn) {
      const old = this.bone;
      this.bone = i + 1;
      fn();
      this.bone = old;
    }
    /** Everything grey that fn draws takes this colour of the instance. 0x808080 = the plain colour, lighter and darker greys shade it */
    dyed(slot, fn) {
      const old = this.slot;
      this.slot = slot;
      fn();
      this.slot = old;
    }
    vertex(p, n, colour, material) {
      super.vertex(p, n, colour, material);
      let dye = 0;
      if (this.slot) {
        const r = colour >> 16, g = (colour >> 8) & 255, b = colour & 255;
        if (Math.abs(r - g) < 3 && Math.abs(g - b) < 3) dye = this.slot;
      }
      this.rig.push(this.bone, dye, 0, 0);
    }
    size(r) {
      return r * Math.cbrt(Math.abs(this.matrix.determinant()));
    }
    sides(n, low = 3) {
      return this.fine < 1 ? Math.max(low, Math.round(n * this.fine)) : n;
    }
    sculpt(rows, colour, material, n = 12, mod, caps = 3) {
      if (this.least && this.size(Math.max(...rows.map((r) => Math.max(r[1], r[2])))) * 2 < this.least) return;
      if (this.fine < 0.7 && rows.length > 5) rows = rows.filter((r, i) => i === 0 || i === rows.length - 1 || i % 2 === 0);
      super.sculpt(rows, colour, material, this.sides(n, 5), mod, caps);
    }
    loft(x, z, rows, colour, material, n = 8, turn = 0, caps = 3) {
      if (this.least && this.size(Math.max(...rows.map((r) => Math.max(r[1], r[2])), Math.abs(rows.at(-1)[0] - rows[0][0]) / 2)) * 2 < this.least) return;
      super.loft(x, z, rows, colour, material, this.sides(n, 4), turn, this.fine < 1 && caps === 3 ? 2 : caps);
    }
    round(x, y, z, rx, ry, rz, colour, material, l = 10, c = 6) {
      if (this.least && this.size(Math.max(rx, ry, rz)) * 2 < this.least) return;
      super.round(x, y, z, rx, ry, rz, colour, material, l, this.fine < 1 ? Math.max(3, Math.round(c * this.fine)) : c);
    }
    hewn(x, y, z, w, h, d, colour, bevel) {
      if (this.fine === 1) return super.hewn(x, y, z, w, h, d, colour, bevel);
      this.block(x, y, z, w - 0.5, h - 0.4, d, colour, 0, 0);
    }
    block(x, y, z, w, h, d, colour, material = 0, bevel = 0) {
      if (this.least && this.size(Math.max(w, h, d)) < this.least * 1.6) return;
      super.block(x, y, z, w, h, d, colour, material, this.fine < 1 ? 0 : bevel);
    }
    /** Torn edge: a ring of straw that ends in points. y0 -> y1, radius r0 -> r1 */
    straw(x, y0, z, r0, y1, r1, colour, n = 9, squash = 0.9, jag = 0.55) {
      const count = this.sides(n, 6), dy = y1 - y0;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * 6.2832, b = ((i + 1.25) / count) * 6.2832, m = (a + b) / 2, k = 1 - jag * ((i * 0.618) % 1) * 0.6;
        const p = [x + r0 * Math.cos(a), y0, z + r0 * squash * Math.sin(a)], q = [x + r0 * Math.cos(b), y0, z + r0 * squash * Math.sin(b)];
        const t = [x + r1 * Math.cos(m), y0 + dy * k, z + r1 * squash * Math.sin(m)], c = shade(colour, 0.78 + 0.42 * ((i * 0.38) % 1));
        dy < 0 ? this.tri(p, q, t, c, 20, [Math.cos(m), 0.35, Math.sin(m)]) : this.tri(q, p, t, c, 20, [Math.cos(m), 0.35, Math.sin(m)]);
      }
    }
    /** A few stalks that stick out from one point */
    tuft(x, y, z, dx, dy, dz, length, spread, n, colour) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4, s = spread * (0.5 + 0.5 * ((i * 0.618) % 1)), l = length * (0.7 + 0.45 * ((i * 0.73) % 1));
        const e = [x + dx * l + Math.cos(a) * s, y + dy * l + Math.sin(a * 1.7) * s * 0.7, z + dz * l + Math.sin(a) * s];
        this.rod([x + Math.cos(a) * 0.9, y, z + Math.sin(a) * 0.9], e, 0.75, shade(colour, 0.8 + 0.4 * ((i * 0.37) % 1)), 20, 0.1, 3);
      }
    }
    done() {
      const g = super.done();
      g.setAttribute('rig', new Uint8BufferAttribute(this.rig, 4));
      this.rig = [];
      return g;
    }
  });
}
export function shade(c, k) {
  return (Math.min(255, (c >> 16) * k) << 16) | (Math.min(255, ((c >> 8) & 255) * k) << 8) | Math.min(255, (c & 255) * k);
}

export class Rigs {
  constructor(v) {
    this.v = v;
    this.data = new Float32Array(WIDE * ROWS * 4);
    this.texture = new DataTexture(this.data, WIDE, ROWS, RGBAFormat, FloatType);
    this.texture.minFilter = this.texture.magFilter = NearestFilter;
    this.texture.generateMipmaps = false;
    this.uniforms = { bones: { value: this.texture } };
    this.next = 0;
    this.slotOf = null;
    this.index = 0;
    this.kinds = new Map(); // key -> { bones, triangles }
    teach(v.material, this.uniforms);
    teach(v.sunMaterial, this.uniforms);
  }
  begin() {
    this.next = 0;
  }
  /** @param {string} key same key = same geometry @param {number} bones @param {(g:object)=>void} build @param {{figure?:boolean, still?:boolean, fine?:number, least?:number}} [o] figure: also visible behind trees */
  add(key, bones, build, o = PLAIN) {
    const at = this.next;
    if (at + bones * STEP > this.data.length) return -1;
    const v = this.v;
    let b = v.batches.get(key);
    if (!b) {
      const g = new (builder())();
      if (o.fine) g.fine = o.fine;
      if (o.least) g.least = o.least;
      build(g);
      const triangles = g.count, mesh = this.mesh(g.done(), 4, o);
      v.batches.set(key, (b = { mesh, used: 0 }));
      this.kinds.set(key, { bones, triangles });
      v.actors.add(mesh);
    }
    if (b.used === b.mesh.instanceMatrix.count) {
      const old = b.mesh, mesh = this.mesh(old.geometry, b.used * 2, o);
      mesh.instanceMatrix.array.set(old.instanceMatrix.array);
      v.actors.remove(old);
      old.dispose();
      v.actors.add(mesh);
      b.mesh = mesh;
    }
    this.next = at + bones * STEP;
    this.slotOf = b.mesh.instanceMatrix.array;
    this.index = b.used++ * 16;
    const m = this.slotOf, i = this.index;
    m[i] = at / 4;
    m.fill(0.5, i + 1, i + 11);
    m.fill(0, i + 11, i + 16);
    return at;
  }
  mesh(geometry, count, o) {
    const mesh = new InstancedMesh(geometry, this.v.material, count);
    mesh.instanceMatrix.setUsage(StreamDrawUsage);
    mesh.frustumCulled = false;
    mesh.userData.still = !!o.still; // buildings: they never move, the static shadow map is enough for them
    if (o.figure) mesh.layers.enable(1);
    return mesh;
  }
  /** Colours (0xrrggbb) of the body added last */
  dye(team, sash = 0xffffff, extra = 0xffffff, hurt = 0, ice = 0) {
    const m = this.slotOf, i = this.index;
    m[i + 1] = (team >> 16) / 255;
    m[i + 2] = ((team >> 8) & 255) / 255;
    m[i + 3] = (team & 255) / 255;
    m[i + 4] = (sash >> 16) / 255;
    m[i + 5] = ((sash >> 8) & 255) / 255;
    m[i + 6] = (sash & 255) / 255;
    m[i + 8] = (extra >> 16) / 255;
    m[i + 9] = ((extra >> 8) & 255) / 255;
    m[i + 10] = (extra & 255) / 255;
    m[i + 12] = hurt;
    m[i + 13] = ice;
  }
  finish() {
    if (this.next) this.texture.needsUpdate = true;
    if (this.v.material.userData.bones !== true) teach(this.v.material, this.uniforms);
  }
}
const PLAIN = {};
