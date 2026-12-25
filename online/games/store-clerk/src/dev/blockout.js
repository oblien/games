// Grey boxes for a layout. Demo pages of people and ui use it as a stand-in for the real store.
export function blockout({ THREE, scene }, layout) {
  const group = new THREE.Group(), box = new THREE.BoxGeometry(1, 1, 1);
  const colors = { wall: '#e4f3ef', inner: '#cfe3dd', kerb: '#1fa7a0', till: '#ffc83d', freezer: '#b8e4ff', bin: '#9be15d', pyramid: '#ff6f5e', pallet: '#c98e55', window: '#8fd3e8', delivery: '#c98e55', office: '#ff4f9a', hatch: '#ffc83d', prop: '#4fc3ff', rack: '#ff9cc6' };
  const add = (b, h, color) => {
    const m = new THREE.Mesh(box, new THREE.MeshLambertMaterial({ color }));
    m.scale.set(b.x1 - b.x0, h, b.z1 - b.z0);
    m.position.set((b.x0 + b.x1) / 2, h / 2, (b.z0 + b.z1) / 2);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
  };
  add({ x0: 0, z0: 0, x1: layout.w, z1: layout.d }, 0.02, '#fff4de');
  for (const s of layout.solids) add(s, s.h, colors[s.kind] ?? '#dddddd');
  for (const r of layout.racks) if (r.kind === 'shelf') add({ x0: r.x - r.w / 2, x1: r.x + r.w / 2, z0: r.z - r.d / 2, z1: r.z + r.d / 2 }, 1.35, colors.rack);
  scene.add(group);
  return { dispose: () => (group.removeFromParent(), box.dispose()) };
}

/** Coloured capsules for everybody in the model, a box for what they hold. Stand-in for the real people. */
export function pawns({ THREE, scene }, model) {
  const group = new THREE.Group(), body = new THREE.CapsuleGeometry(0.28, 0.8, 4, 10), nose = new THREE.BoxGeometry(0.16, 0.16, 0.3), crate = new THREE.BoxGeometry(0.5, 0.4, 0.5);
  const seen = new Map();
  scene.add(group);
  const make = (color) => {
    const g = new THREE.Group(), m = new THREE.Mesh(body, new THREE.MeshLambertMaterial({ color })), n = new THREE.Mesh(nose, new THREE.MeshLambertMaterial({ color: '#17161c' })), h = new THREE.Mesh(crate, new THREE.MeshLambertMaterial({ color: '#c98e55' }));
    m.position.y = 0.7, n.position.set(0, 1.05, 0.28), h.position.set(0, 0.9, 0.5);
    m.castShadow = true;
    g.add(m, n, h);
    g.userData.held = h;
    group.add(g);
    return g;
  };
  return {
    update() {
      const live = new Set();
      const put = (key, r, color, lying) => {
        live.add(key);
        if (!seen.has(key)) seen.set(key, make(color));
        const g = seen.get(key);
        g.position.set(r.x, r.y, r.z);
        g.rotation.set(lying ? Math.PI / 2 : 0, r.yaw, 0, 'YXZ');
        g.userData.held.visible = !!r.hold && r.hold.k < 24;
      };
      for (const [id, c] of model.clerks) put('c' + id, c, model.color(id), c.st === 3 || c.st === 4);
      for (const [id, n] of model.npcs) put('n' + id, n, n.kind >= 5 ? '#ff4f9a' : '#fff4de', n.st === 9 || n.st === 10);
      for (const [key, g] of seen) if (!live.has(key)) g.removeFromParent(), seen.delete(key);
    },
    dispose: () => group.removeFromParent(),
  };
}
