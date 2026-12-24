import T from '../shared/three.js';
import { makeArrow } from '../shared/characters.js';

const forward = new T.Vector3(0,0,1);
const point = new T.Vector3(), v = new T.Vector3(), dir = new T.Vector3();
const inverse = new T.Matrix4(), transform = new T.Matrix4();
let projected = new Float32Array(0);

// Precompose the pose and shot projection once per bone. Three's generic
// getVertexPosition path recomputes each bone matrix at every vertex.
const palette = [], joint = new T.Matrix4();
const indices = new T.Vector4(), weights = new T.Vector4(), base = new T.Vector3();
function projectMesh(mesh, view) {
  const {geometry:g, skeleton} = mesh;
  const {position,skinIndex,skinWeight} = g.attributes;
  const n = position.count;
  if (projected.length < n*3) projected = new Float32Array(n*3);
  transform.multiplyMatrices(view, mesh.matrixWorld);
  if (!mesh.isSkinnedMesh || g.morphAttributes.position?.length) {
    for (let i=0; i<n; i++) mesh.getVertexPosition(i, v).applyMatrix4(transform).toArray(projected, i*3);
    return;
  }
  transform.multiply(mesh.bindMatrixInverse);
  for (let j=0; j<skeleton.bones.length; j++) {
    joint.multiplyMatrices(skeleton.bones[j].matrixWorld, skeleton.boneInverses[j]);
    const m = palette[j] ??= new T.Matrix4();
    m.multiplyMatrices(transform, joint).multiply(mesh.bindMatrix);
  }
  for (let i=0; i<n; i++) {
    base.fromBufferAttribute(position,i);
    indices.fromBufferAttribute(skinIndex,i);
    weights.fromBufferAttribute(skinWeight,i);
    let x=0, y=0, z=0, total=0;
    for (let k=0; k<4; k++) {
      const w=weights.getComponent(k);
      if (!w) continue;
      v.copy(base).applyMatrix4(palette[indices.getComponent(k)]);
      x+=v.x*w; y+=v.y*w; z+=v.z*w; total+=w;
    }
    // A normalized weight sum may be slightly off one in imported rigs.
    projected[i*3]=x+transform.elements[12]*(1-total);
    projected[i*3+1]=y+transform.elements[13]*(1-total);
    projected[i*3+2]=z+transform.elements[14]*(1-total);
  }
}


// Project the posed triangles along the incoming shaft once, when a new hit
// arrives. The origin of this projection is the entry point on the hit volume.
// Store the first surface's barycentric coordinates so the hit follows the skin.
function bind(A, pin) {
  const pitch = pin.pitch ?? 0, flat = Math.cos(pitch);
  dir.set(Math.cos(pin.ang)*flat, Math.sin(pitch), Math.sin(pin.ang)*flat);
  point.set(A.root.position.x+(pin.dx ?? 0), pin.z, A.root.position.z+(pin.dy ?? 0));
  const rotation = new T.Quaternion().setFromUnitVectors(dir, forward);
  const view = new T.Matrix4().makeRotationFromQuaternion(rotation);
  view.setPosition(v.copy(point).applyQuaternion(rotation).negate());
  let depth = Infinity, near = Infinity, hit, fallback;
  const meshes = A.skin ?? [];
  if (!A.skin) { // Procedural character, before the animated model is available.
    for (const o of A.body.children) if (o.isMesh) meshes.push(o);
    for (const leg of A.legs) meshes.push(...leg.children);
  }
  for (const mesh of meshes) {
    if (!mesh.visible) continue;
    const g = mesh.geometry, n = g.attributes.position.count, index = g.index?.array;
    projectMesh(mesh,view);
    const p = projected;
    // The forgiving game volume includes gaps between limbs. Retain the
    // closest posed vertex as a fallback until a real face is intersected.
    if (!hit) {
      let closest = -1;
      for (let i=0; i<n*3; i+=3) {
        const d=p[i]*p[i]+p[i+1]*p[i+1];
        if (d<near) { near=d; closest=i/3; }
      }
      if (closest>=0) fallback={mesh, ids:[closest], weights:[1]};
    }
    const count = index ? index.length : n;
    for (let i=0; i<count; i+=3) {
      const a = index ? index[i]*3 : i*3, b = index ? index[i+1]*3 : a+3, c = index ? index[i+2]*3 : a+6;
      const ax=p[a], bx=p[b], cx=p[c];
      if (Math.min(ax,bx,cx)>0 || Math.max(ax,bx,cx)<0) continue;
      const ay=p[a+1], by=p[b+1], cy=p[c+1];
      if (Math.min(ay,by,cy)>0 || Math.max(ay,by,cy)<0) continue;
      const wa=bx*cy-by*cx, wb=cx*ay-cy*ax, wc=ax*by-ay*bx, area=wa+wb+wc;
      if (Math.abs(area)<1e-12 || wa*area<0 || wb*area<0 || wc*area<0) continue;
      const z=(wa*p[a+2] + wb*p[b+2] + wc*p[c+2])/area;
      if (z < depth) {
        depth=z;
        hit={mesh, ids:[a/3,b/3,c/3], weights:[wa/area,wb/area,wc/area]};
      }
    }
  }
  const surface = hit ?? fallback;
  let frame = A.pins;
  if (surface) {
    const {mesh,ids,weights} = surface;
    frame = mesh;
    // A rigid shaft inherits rotation from the dominant bone. Using the
    // triangle normal here would make the shaft twitch as cloth deforms.
    if (mesh.isSkinnedMesh) {
      const {skinIndex,skinWeight} = mesh.geometry.attributes;
      const influence = new Map();
      let best = 0;
      ids.forEach((id,i)=>{
        for(let k=0;k<4;k++){
          const j=skinIndex.getComponent(id,k);
          const w=(influence.get(j) ?? 0)+weights[i]*skinWeight.getComponent(id,k);
          influence.set(j,w);
          if(w>best){best=w; frame=mesh.skeleton.bones[j];}
        }
      });
    }
  }
  return {id:pin.id, surface, frame, localDir:dir.clone().transformDirection(transform.copy(frame.matrixWorld).invert()),
    localPoint:point.clone().applyMatrix4(inverse), contact:new T.Vector3()};
}

export function syncPins(A, player, eventId) {
  const pins = player.pins, arrows = A.pins.children;
  if (!pins.length) { if (arrows.length) A.pins.clear(); return; }
  for (let i=arrows.length-1; i>=0; i--) {
    const arrow=arrows[i];
    if (!pins.some(p=>p.id===arrow.anchor.id)) A.pins.remove(arrow);
  }
  A.root.updateMatrixWorld(true);
  inverse.copy(A.pins.matrixWorld).invert();
  let contact;
  for (const pin of pins) {
    let arrow = arrows.find(m=>m.anchor.id===pin.id);
    if (!arrow) {
      arrow=makeArrow(player.color);
      arrow.anchor=bind(A,pin);
      arrow.scale.setScalar(.9);
      A.pins.add(arrow);
    }
    const a = arrow.anchor;
    if (a.surface) {
      const {mesh,ids,weights}=a.surface;
      point.set(0,0,0);
      for (let i=0; i<ids.length; i++) point.addScaledVector(mesh.getVertexPosition(ids[i],v),weights[i]);
      a.contact.copy(point).applyMatrix4(mesh.matrixWorld);
    } else a.contact.copy(a.localPoint).applyMatrix4(A.pins.matrixWorld);
    dir.copy(a.localDir).transformDirection(a.frame.matrixWorld).transformDirection(inverse);
    arrow.position.copy(a.contact).applyMatrix4(inverse).addScaledVector(dir,.036);
    arrow.quaternion.setFromUnitVectors(forward,dir);
    if (eventId===pin.id) contact=a.contact;
  }
  return contact;
}
