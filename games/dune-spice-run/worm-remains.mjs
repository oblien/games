import { clamp, heightAt, trailPoint } from './rules.mjs';

function createSite(enemy) {
  const center = trailPoint(enemy.trail, enemy.traveled - 104), bones = [];
  function point(along) {
    const p = trailPoint(enemy.trail, enemy.traveled - along);
    const front = trailPoint(enemy.trail, enemy.traveled - along + 5);
    const back = trailPoint(enemy.trail, enemy.traveled - along - 5);
    return { ...p, heading: Math.atan2(front.x - back.x, front.z - back.z), y: heightAt(p.x, p.z) };
  }
  for (let i = 0; i < 7; i++) {
    const p = point(76 + i * 9.5), scale = .9 + Math.sin(i * 4.3 + enemy.slot) * .1;
    const acrossX = Math.cos(p.heading) * 9, acrossZ = -Math.sin(p.heading) * 9;
    const slope = Math.atan2(heightAt(p.x + acrossX, p.z + acrossZ) - heightAt(p.x - acrossX, p.z - acrossZ), 18);
    for (let side = 0; side < 2; side++) {
      if ((i * 2 + side + enemy.slot) % 6 === 0) continue;
      bones.push({ kind: 'rib', x: p.x, y: p.y - .65, z: p.z, heading: p.heading + side * Math.PI,
        scale, roll: slope * (side ? -1 : 1) + Math.sin(i * 2.7) * .035, pitch: Math.cos(i * 3.2) * .06 });
    }
  }
  for (let i = 0; i < 13; i++) {
    if (i === 9) continue;
    const p = point(76 + i * 4.75);
    bones.push({ kind: 'spine', x: p.x + Math.cos(p.heading) * Math.sin(i * 1.7) * .25,
      y: p.y + 4.1 + Math.sin(i * 2.15) * .35, z: p.z, heading: p.heading + Math.sin(i * 3.5) * .09,
      scale: .84 + Math.sin(i * 2.15) * .1, roll: Math.sin(i) * .12, pitch: Math.cos(i * 2.3) * .09 });
  }
  return { x: center.x, y: heightAt(center.x, center.z) + 3, z: center.z, bones,
    drop: Math.max(3, center.offset - 5), velocity: 0, settled: false };
}

export function createRemainsStore(capacity = 24) {
  const sites = Array(capacity).fill(null);
  let cursor = 0;
  return {
    sites,
    add(enemy) {
      const index = cursor++ % capacity, site = createSite(enemy);
      sites[index] = site;
      return { index, site };
    },
    step(delta, viewer) {
      const dt = clamp(delta, 0, .05), changed = [];
      sites.forEach((site, i) => {
        if (!site) return;
        if (viewer && Math.hypot(site.x - viewer.x, site.z - viewer.z) > 2600) {
          sites[i] = null; changed.push(i);
        } else if (!site.settled) {
          site.velocity += dt * 48;
          site.drop = Math.max(0, site.drop - site.velocity * dt);
          site.settled = site.drop === 0; changed.push(i);
        }
      });
      return changed;
    },
    reset() { sites.fill(null); cursor = 0; }
  };
}

export function createWormRemains({ T, scene, touch, onLand }) {
  const capacity = touch ? 12 : 24, store = createRemainsStore(capacity);
  const curve = new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => {
    const angle = .1 + i / 8 * 1.35;
    return new T.Vector3(Math.cos(angle) * 10, Math.sin(angle) * 5.6, Math.sin(i * .4) * .28);
  }));
  const ribGeometry = new T.TubeGeometry(curve, 18, .55, 7, false);
  const p = ribGeometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / 8) / 18, center = curve.getPointAt(t);
    const taper = .6 + Math.sin(t * Math.PI) * .4;
    p.setXYZ(i, center.x + (p.getX(i) - center.x) * taper,
      center.y + (p.getY(i) - center.y) * taper, center.z + (p.getZ(i) - center.z) * taper);
  }
  const spineGeometry = new T.LatheGeometry([
    new T.Vector2(.85, -1.9), new T.Vector2(1.5, -1.4), new T.Vector2(1.05, -.5),
    new T.Vector2(1.7, 0), new T.Vector2(1.05, .5), new T.Vector2(1.4, 1.4), new T.Vector2(.8, 1.9)
  ], 8);
  spineGeometry.rotateX(Math.PI / 2);
  for (const geometry of [ribGeometry, spineGeometry]) {
    const position = geometry.attributes.position, colors = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
      const grain = Math.sin(x * 13 + y * 8 + z * 11) * Math.sin(y * 17 - z * 5);
      position.setXYZ(i, x + grain * .035, y + grain * .035, z + grain * .035);
      const shade = .84 + grain * .13;
      colors.set([shade, shade * .97, shade * .9], i * 3);
    }
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3)); geometry.computeVertexNormals();
  }
  const material = new T.MeshStandardMaterial({ color: 0xe3cda5, roughness: .98, vertexColors: true, side: T.DoubleSide });
  const ribs = new T.InstancedMesh(ribGeometry, material, capacity * 14);
  const spine = new T.InstancedMesh(spineGeometry, material, capacity * 13);
  for (const mesh of [ribs, spine]) {
    mesh.name = 'Worm skeletal remains'; mesh.castShadow = mesh.receiveShadow = true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.frustumCulled = false; scene.add(mesh);
  }
  const matrix = new T.Object3D();
  function write(index) {
    const site = store.sites[index];
    for (const [kind, mesh, count] of [['rib', ribs, 14], ['spine', spine, 13]]) {
      const bones = site?.bones.filter(b => b.kind === kind) || [];
      for (let i = 0; i < count; i++) {
        const bone = bones[i];
        if (bone) {
          matrix.position.set(bone.x, bone.y + site.drop, bone.z);
          matrix.rotation.set(bone.pitch, bone.heading, bone.roll, 'YXZ'); matrix.scale.setScalar(bone.scale);
        } else matrix.scale.setScalar(0);
        matrix.updateMatrix(); mesh.setMatrixAt(index * count + i, matrix.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  function updateCount() {
    let end = store.sites.length;
    while (end && !store.sites[end - 1]) end--;
    ribs.count = end * 14; spine.count = end * 13;
  }
  function reset() { store.reset(); updateCount(); }
  reset();
  return {
    spawn(enemy) { const { index } = store.add(enemy); write(index); updateCount(); },
    update(dt, viewer) {
      const falling = store.sites.map(site => site && !site.settled);
      for (const index of store.step(dt, viewer)) {
        write(index);
        const site = store.sites[index];
        if (falling[index] && site?.settled) onLand?.(site);
      }
      updateCount();
    },
    reset,
    get state() {
      const sites = store.sites.filter(Boolean);
      return { count: sites.length, settled: sites.filter(s => s.settled).length, bones: sites.reduce((n, s) => n + s.bones.length, 0),
        sites: sites.map(({ x, y, z, drop, settled }) => ({ x, y, z, drop, settled })) };
    }
  };
}
