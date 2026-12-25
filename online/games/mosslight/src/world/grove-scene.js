import * as T from 'three';
import { Batch } from '../core/mesh.js';
import { forest, random } from '../rules/island.js';
import { burnAge, burnLimit, burnTime, contactFires, patchLimit } from '../rules/groves.js';

export function tether(scene, paint, q) {
  const tree = forest[q.post];
  if (!tree) return;
  const b = new Batch();
  const dx = tree.x - q.x,
    dz = tree.z - q.z;
  const d = Math.hypot(dx, dz);
  // Braided, sagging line from the near harness ring to the hitch knot.
  const point = (k) => {
    const progress = Math.min(0.46, 2.4 / Math.max(0.5, d));
    const u = progress + (1 - progress) * k;
    return [
      q.x + dx * u,
      q.y + 2.55 + (tree.y + 1.42 - q.y - 2.55) * k - 0.96 * Math.sin(k * Math.PI),
      q.z + dz * u,
    ];
  };
  for (let i = 0; i < 30; i++)
    b.pole(point(i / 30), point((i + 1) / 30), 0.093, 0.093, i % 2 ? 0xf9cd7e : 0xca8739, 5);
  for (const [x, y, z] of [point(0), point(1)])
    b.pole([x, y - 0.15, z], [x, y + 0.15, z], 0.41, 0.4, 0xffdb76, 9);
  return b.mount(scene, paint.solid);
}

// All active fires, embers and smoke share a single points draw. Slots are
// reused when a tree burns out, is restored, or leaves the active region.
function firePool(scene, paint) {
  const n = 114;
  const geo = new T.BufferGeometry();
  const anchors = new T.BufferAttribute(new Float32Array((burnLimit + patchLimit) * n * 3), 3);
  const seed = new T.BufferAttribute(new Float32Array((burnLimit + patchLimit) * n * 3), 3);
  const rng = random(12);
  for (let i = 0; i < seed.count; i++) seed.setXYZ(i, rng(), rng(), rng());
  geo.setAttribute('position', anchors);
  geo.setAttribute('seed', seed);
  const material = new T.ShaderMaterial({
    uniforms: { clock: { value: 0 }, pixelScale: paint.uniforms.pixelScale },
    transparent: true,
    depthWrite: false,
    vertexShader: `
    uniform float clock,pixelScale;
    attribute vec3 seed;
    varying vec4 tint;
    void main(){
      float t=fract(clock*(.54+seed.x*.26)+seed.y);
      bool smoke=seed.z>.79;
      bool spark=seed.z<.26;
      float w=smoke?2.8+t*2.7:spark?.19:1.32+seed.x*1.97;
      float a=seed.x*63.+clock*1.8;
      vec3 pos=position;
      pos.y+=smoke?3.+t*9.:t*(6.3+seed.z*4.4);
      pos.xz+=vec2(cos(a),sin(a))*(.47+seed.y*2.8)*(1.-t*.38);
      pos.x+=t*t*(smoke?2.5:.66);
      vec3 flame=mix(vec3(1.,1.,.42),vec3(1.,.105,.018),t*t);
      tint=vec4(smoke?vec3(.24,.18,.23):spark?vec3(1.,.87,.21):flame,
             (smoke?.33:.92)*(1.-smoothstep(.42,1.,t))*smoothstep(0.,.17,t));
      vec4 view=modelViewMatrix*vec4(pos,1.);
      gl_Position=projectionMatrix*view;
      gl_PointSize=clamp(pixelScale*w/max(.1,-view.z),1.,138.);
    }`,
    fragmentShader: `
      varying vec4 tint;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.12,1.,r)));
      }`,
  });
  const points = new T.Points(geo, material);
  points.frustumCulled = false;
  points.renderOrder = 12;
  scene.add(points);
  let signature = '';
  return (list, t) => {
    material.uniforms.clock.value = t;
    points.visible = list.length > 0;
    const key = list.map((v) => v.id ?? v.until).join(',');
    if (signature === key) return;
    signature = key;
    list.forEach((item, index) => {
      for (let j = 0; j < n; j++)
        anchors.setXYZ(
          index * n + j,
          item.x,
          item.y + (item.h ? Math.min(item.h * 0.36, 3.8) : -0.28),
          item.z,
        );
    });
    anchors.needsUpdate = true;
    geo.setDrawRange(0, n * list.length);
  };
}
function setCut(paint, id, cut) {
  for (const span of paint.groves?.get(id) ?? []) {
    const attr = span.batch.positions?.attributes.position;
    if (!attr || Boolean(span.original) === cut) continue;
    if (cut) {
      span.original = attr.array.slice(span.start, span.end);
      attr.array.fill(-500, span.start, span.end);
    } else {
      attr.array.set(span.original, span.start);
      span.original = null;
    }
    attr.addUpdateRange(span.start, span.end - span.start);
    attr.needsUpdate = true;
  }
}
function remains(scene, paint, id) {
  const { x, y, z, h, kind } = forest[id];
  const b = new Batch();
  if (kind !== 'crate') {
    const w = 0.065 * h;
    b.pole([x, y - 0.8, z], [x, y + 0.8, z], w * 1.2, w, 0x382935, 7);
    b.pole([x, y + 0.8, z], [x, y + 0.84, z], w * 0.86, w * 0.86, 0xb26843, 7);
  }
  for (let i = 0; i < 9; i++) {
    b.box(
      x + Math.cos(i * 3) * 1.3,
      y + 0.1,
      z + Math.sin(i * 2.3),
      0.25,
      0.25,
      0.72,
      i % 2 ? 0x442939 : 0x663b36,
      i * 4.4,
    );
  }
  return b.mount(scene, paint.solid);
}
export function groveEffects(scene, paint) {
  const gone = new Map();
  let fire,
    patches = [];
  const update = (data, p, now, t) => {
    if (!data.burns?.length && !gone.size && !fire && !patches.length) return;
    if (patches.length && patches[0].until <= t) patches = patches.filter((v) => v.until > t);
    const list = patches.filter((v) => Math.hypot(v.x - p.x, v.z - p.z) < 122);
    for (const [id] of data.burns ?? []) {
      const age = burnAge(data, id, now);
      if (age < 0) continue;
      if (age >= burnTime) {
        setCut(paint, id, true);
        if (!gone.has(id)) gone.set(id, remains(scene, paint, id));
      } else if (Math.hypot(p.x - forest[id].x, p.z - forest[id].z) < 122) list.push(forest[id]);
    }
    for (const [id, mesh] of gone) {
      if (burnAge(data, id, now) >= burnTime) continue;
      setCut(paint, id, false);
      scene.remove(mesh);
      mesh.geometry.dispose();
      gone.delete(id);
    }
    if (list.length) fire ??= firePool(scene, paint);
    fire?.(list, t);
  };
  return {
    update,
    impact(event, t) {
      patches = contactFires(patches, event, t);
    },
    clear() {
      patches = [];
    },
  };
}
