// Clay for everything alive or movable: the MeshBuilder of the engine plus a dye slot and a "fine detail" mark per vertex,
// and part kits that build every geometry once and hand out light copies.
import { BufferAttribute, Mesh, MeshBasicMaterial, Object3D } from 'three';
import { MeshBuilder } from '../engine/kit.js';

export class Sculpt extends MeshBuilder {
  /** Colour slot of the next vertices, 0 = own pigment. Dyed vertices are modelled in greys, 0x808080 shows the pure dye. */
  dye = 0;
  /** Eyes, buttons, seams: drawn in the picture, left out of the shadow pass. */
  fine = false;
  dyes = [];
  fines = [];
  vertex(p, colour, normal) {
    this.dyes.push(this.dye);
    this.fines.push(this.fine ? 1 : 0);
    return super.vertex(p, colour, normal);
  }
  stamp(from, ...where) {
    super.stamp(from, ...where);
    for (let i = 0; i < from.pos.length / 3; i++) {
      this.dyes.push(from.dyes?.[i] ?? 0);
      this.fines.push(from.fines?.[i] ?? 0);
    }
    return this;
  }
  /** Do something with other settings and put the old ones back. */
  with(o, draw) {
    const old = { dye: this.dye, fine: this.fine, finish: this.finish };
    Object.assign(this, o);
    draw(this);
    return Object.assign(this, old);
  }
  /** Skin over rings of points (same count each), closed at both ends. colour: number, list per band or (band, column, upper) => number */
  loft(rings, colour, closed = true) {
    const pick = typeof colour === 'function' ? colour : typeof colour === 'number' ? () => colour : (r) => colour[Math.min(r, colour.length - 1)];
    this.surface(rings, pick);
    if (closed) {
      this.cap(rings[0], pick(0, 0, false));
      this.cap(rings[rings.length - 1], pick(rings.length - 2, 0, true));
    }
    return this;
  }
  /** Ring in the x-y plane. Loft hoops from the front (+z) to the back. */
  hoop(z, rx, ry = rx, x = 0, y = 0, n = 12) {
    return Array.from({ length: n }, (_, i) => [x + rx * Math.sin((i / n) * Math.PI * 2), y + ry * Math.cos((i / n) * Math.PI * 2), z]);
  }
  /** Tapering tube along points. radii: one per point */
  tube(points, radii, colour, n = 6) {
    for (let i = 1; i < points.length; i++) this.rod(points[i - 1], points[i], radii[i - 1], radii[i], colour, n);
    return this;
  }
  geometry() {
    const g = super.geometry();
    g.setAttribute('dye', new BufferAttribute(new Uint8Array(this.dyes), 1));
    g.setAttribute('fine', new BufferAttribute(new Uint8Array(this.fines), 1));
    return g;
  }
  /** Geometry for ordinary and instanced meshes, without the two extra attributes. */
  plain() {
    return super.geometry();
  }
}
/** Grey for dyed vertices: 1 is the pure dye, above is lighter, below darker. */
export const grey = (k) => {
  const v = Math.max(0, Math.min(255, Math.round(128 * k)));
  return (v << 16) | (v << 8) | v;
};
const nothing = new MeshBasicMaterial();
export function node(parent, x = 0, y = 0, z = 0) {
  const o = new Object3D();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
/** part(parent, name, draw, x, y, z): one movable part. The same name is built once per cache. */
export function partKit(cache) {
  return function part(parent, name, draw, x = 0, y = 0, z = 0) {
    let g = cache.get(name);
    if (!g) {
      const s = new Sculpt();
      draw(s);
      cache.set(name, (g = s.geometry()));
    }
    const mesh = new Mesh(g, nothing);
    mesh.name = name;
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
}
