import T from '../shared/three.js';

// One rigid draw for the entire crown. Coordinates match the fitted armor's
// bind space, so this works at every character scale and in animated poses.
const crowns = new Map(), heights = new WeakMap();
const finish = new T.MeshStandardMaterial({
  vertexColors: true, roughness: .31, metalness: .38, side: T.DoubleSide,
  emissive: 0x291706,
});

function forge(stage) {
  const positions = [], colors = [];
  const color = hex => new T.Color(hex);
  const edge = color([0xfff1b3, 0xe6fdff, 0xfff4da][stage]);
  const gold = color([0xffc34f, 0xffd882, 0xffdf95][stage]);
  const amber = color(0xc07819), shadow = color(0x99541d);
  const gem = color([0xff7531, 0x23bcff, 0xad65ff][stage]);
  const light = color([0xffec7d, 0xa7faff, 0xffd0ff][stage]);
  const enamel = color([0x76290b, 0x0e4576, 0x362163][stage]);
  const tri = (a, b, c, tint) => {
    positions.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) colors.push(tint.r, tint.g, tint.b);
  };
  const point = (angle, radius, y) => [radius * Math.sin(angle), y, radius * Math.cos(angle)];
  // Hammered gold binding with recessed enamel and a rolled lower edge.
  const section = [[11.7,0], [12.8,0], [13.3,.55], [13,1.03], [13,2.1], [13.45,2.5], [13,3], [11.7,3]];
  const shades = [shadow, amber, gold, enamel, gold, edge, gold, amber];
  const step = Math.PI / 16;
  for (let i = 0; i < 32; i++) {
    const a = i * step, b = a + step;
    for (let j = 0; j < section.length; j++) {
      const v = section[j], w = section[(j + 1) % section.length];
      const A = point(a,...v), B = point(b,...v), C = point(b,...w), D = point(a,...w);
      tri(A,B,C,shades[j]); tri(A,C,D,shades[j]);
    }
  }
  // Eight folded leaf points read from both sides. The central jewel faces
  // the player in the third-person camera as well as on the wardrobe stand.
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, major = i % 2 === 0;
    const h = (major ? 10.4 : 7.5) + stage * 1.1;
    const tip = point(a,15.2,h), ridge = point(a,14.4,4.45);
    const left = point(a-2*step,12.9,2.62), right = point(a+2*step,12.9,2.62);
    const base = point(a,13.55,2.45), inner = point(a,12,2.72);
    tri(left,base,ridge,amber); tri(base,right,ridge,gold);
    tri(left,ridge,tip,!major && stage ? light : gold); tri(ridge,right,tip,edge);
    tri(left,tip,inner,gold); tri(inner,tip,right,amber);
    if (major || stage > 0) {
      const k = major ? 1 : .67;
      const top = point(a,14.85,3.55+3.2*k), bottom = point(a,13.7,3.55-3.1*k);
      const l = point(a-.145*k,14.15,3.55), r = point(a+.145*k,14.15,3.55);
      const center = point(a,15.38,3.75);
      tri(top,l,center,light); tri(top,center,r,gem);
      tri(l,bottom,center,gem); tri(center,bottom,r,enamel);
      const seat = point(a,12.6,3);
      tri(top,seat,l,amber); tri(top,r,seat,gold);
      tri(l,seat,bottom,shadow); tri(seat,r,bottom,amber);
    }
    if (major && stage === 2) {
      for (const s of [-1,1]) {
        const p = point(a+s*.23,13,2.7), q = point(a+s*.3,15.8,8.9);
        const f = point(a+s*.14,14.2,3.9);
        tri(p,q,f,light); tri(f,q,point(a+s*.1,13.9,5.6),gem);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  return geo;
}

// Seat the band just over the hair. Keep high crests inside the open
// center and let tall armor plumes frame the outside instead of lifting it.
function crownSeat(geometry,z) {
  if (heights.has(geometry)) return heights.get(geometry);
  const { position, skinIndex } = geometry.attributes;
  let top = 0, rim = 0;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    if (y < 230 || skinIndex.getX(i) !== 7) continue;
    const d2 = position.getX(i)**2 + (position.getZ(i)-z)**2;
    if (d2 > 15**2) continue;
    if (d2 >= 10**2) rim = Math.max(rim,y);
    top = Math.max(top,y);
  }
  const seat = Math.max(top - 5, rim - .8);
  heights.set(geometry,seat);
  return seat;
}

export function applyCrest(model, crests) {
  const data = model.userData, body = data.fitted?.mesh;
  let mount = data.crest;
  if (!body || !Number.isSafeInteger(crests) || crests < 1) {
    mount?.removeFromParent();
    data.crest = null;
    return;
  }
  const stage = crests >= 5 ? 2 : crests >= 3 ? 1 : 0;
  if (!crowns.has(stage)) crowns.set(stage, forge(stage));
  if (!mount) {
    // The wardrobe hides original FBX meshes directly attached to Head.
    mount = data.crest = new T.Group();
    mount.name = 'Weekly crown';
    mount.matrixAutoUpdate = false;
    mount.add(new T.Mesh(crowns.get(stage),finish));
    body.skeleton.bones[7].add(mount);
  }
  mount.children[0].geometry = crowns.get(stage);
  const z = body.name.startsWith('Elf_') ? 3 : body.name.startsWith('Orc_') ? 4 : -1;
  let seat = crownSeat(body.geometry,z);
  for (const piece of body.children) if (piece.isSkinnedMesh) seat = Math.max(seat,crownSeat(piece.geometry,z));
  mount.matrix.makeTranslation(0,seat,z).premultiply(body.skeleton.boneInverses[7]);
  mount.matrixWorldNeedsUpdate = true;
}
