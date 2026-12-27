// Small tools for building things out of simple shapes. Everything of one object is melted
// into one mesh with colours on its corners, because few big meshes are much faster to draw
// than many small ones.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, Euler, LatheGeometry, LinearMipmapLinearFilter,
  Matrix4, MeshLambertMaterial, Quaternion, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3,
} from './three.js';

const M = new Matrix4(),
  Q = new Quaternion(),
  E = new Euler();

export const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new Matrix4().compose(new Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)).clone(), new Vector3(sx, sy, sz));

export const ball = (r, w = 14, h = 10) => new SphereGeometry(r, w, h);
export const dome = (r, part = 0.5, w = 14, h = 7) => new SphereGeometry(r, w, h, 0, Math.PI * 2, 0, Math.PI * part);
export const box = (x, y, z) => new BoxGeometry(x, y, z);
export const pill = (r, length, w = 8, h = 4) => new CapsuleGeometry(r, length, h, w);
export const tube = (top, bottom, height, w = 14, open = false) => new CylinderGeometry(top, bottom, height, w, 1, open);
export const ring = (r, thick, w = 20, h = 8, part = Math.PI * 2) => new TorusGeometry(r, thick, h, w, part);
export const turned = (points, w = 18) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), w);

// parts: [geometry, colour, matrix, paint(x, y, z, colour)]. paint may change the colour of
// a corner by where it is.
export function melt(parts) {
  let corners = 0,
    faces = 0;
  for (const [g] of parts) ((corners += g.attributes.position.count), (faces += g.index ? g.index.count : g.attributes.position.count));
  const position = new Float32Array(corners * 3),
    normal = new Float32Array(corners * 3),
    colour = new Float32Array(corners * 3),
    index = corners > 65535 ? new Uint32Array(faces) : new Uint16Array(faces),
    v = new Vector3(),
    c = new Color();
  let a = 0,
    b = 0;
  for (const [g, tint, matrix, paint] of parts) {
    const { position: p, normal: n } = g.attributes,
      base = new Color(tint);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      c.copy(base);
      paint?.(v.x, v.y, v.z, c);
      matrix && v.applyMatrix4(matrix);
      position.set([v.x, v.y, v.z], (a + i) * 3);
      v.fromBufferAttribute(n, i);
      matrix && v.applyMatrix4(M.copy(matrix).invert().transpose().setPosition(0, 0, 0)).normalize();
      normal.set([v.x, v.y, v.z], (a + i) * 3);
      colour.set([c.r, c.g, c.b], (a + i) * 3);
    }
    // A mirrored part would be inside out.
    const flip = matrix && matrix.determinant() < 0,
      count = g.index ? g.index.count : p.count;
    for (let i = 0; i < count; i++) {
      const j = flip ? i - (i % 3) + [0, 2, 1][i % 3] : i;
      index[b + i] = a + (g.index ? g.index.getX(j) : j);
    }
    a += p.count;
    b += count;
    g.dispose();
  }
  const out = new BufferGeometry();
  out.setAttribute('position', new BufferAttribute(position, 3));
  out.setAttribute('normal', new BufferAttribute(normal, 3));
  out.setAttribute('color', new BufferAttribute(colour, 3));
  out.setIndex(new BufferAttribute(index, 1));
  return out;
}

// Soft clay with a bright edge, as if a street lamp stands behind everything.
export function clay({ rim = 0.32, rimColour = '#ffcf9a', ...more } = {}) {
  const m = new MeshLambertMaterial({ vertexColors: true, ...more }),
    edge = new Color(rimColour).multiplyScalar(rim);
  m.onBeforeCompile = (s) => {
    s.uniforms.edge = { value: edge };
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', 'uniform vec3 edge;\nvoid main() {')
      .replace(
        '#include <opaque_fragment>',
        `float e = 1.0 - clamp( dot( normalize( normal ), normalize( vViewPosition ) ), 0.0, 1.0 );
        outgoingLight += edge * e * e * e * ( 0.4 + 0.6 * clamp( normal.y + 0.4, 0.0, 1.0 ) ) * ( 0.35 + diffuseColor.rgb );
        #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'clay';
  return m;
}

// A picture made with code.
export function drawn(width, height, draw, { smooth = 4 } = {}) {
  const canvas = document.createElement('canvas');
  ((canvas.width = width), (canvas.height = height));
  draw(canvas.getContext('2d'), width, height);
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = smooth;
  t.minFilter = LinearMipmapLinearFilter;
  return t;
}
