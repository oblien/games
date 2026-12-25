// Joins all parts of a group that share a material into one piece. A plane has over 60 parts, and every part drawn alone costs time.
function join(T, group) {
  const sets = new Map();
  for (const part of group.children.filter(child => child.isMesh)) {
    const { geometry, material } = part; part.updateMatrix(); geometry.applyMatrix4(part.matrix); group.remove(part);
    if (!geometry.index) geometry.setIndex(Array.from({ length: geometry.attributes.position.count }, (_, i) => i));
    if (sets.has(material)) sets.get(material).push(geometry); else sets.set(material, [geometry]);
  }
  for (const [material, list] of sets) group.add(new T.Mesh(T.mergeGeometries(list), material));
}

export function createOrnithopter(T, detailed = false) {
  const root = new T.Group(), wings = [], canopy = new T.Group(), interior = new T.Group();
  const metal = new T.MeshStandardMaterial({ color: 0x34342f, metalness: .65, roughness: .61 });
  const trim = new T.MeshStandardMaterial({ color: 0x6d6755, metalness: .72, roughness: .47 });
  const dark = new T.MeshStandardMaterial({ color: 0x141716, roughness: .82, metalness: .2 });
  const glass = new T.MeshStandardMaterial({ color: 0x314148, metalness: .55, roughness: .16, transparent: true, opacity: .58 });
  const mesh = (geometry, material, x = 0, y = 0, z = 0, parent = root) => {
    const object = new T.Mesh(geometry, material); object.position.set(x, y, z); parent.add(object); return object;
  };
  const beam = (a, b, radius = .06, material = trim, parent = root) => {
    const start = new T.Vector3(...a), end = new T.Vector3(...b), direction = end.clone().sub(start);
    const object = mesh(new T.CylinderGeometry(radius, radius, direction.length(), 6), material, 0, 0, 0, parent);
    object.position.copy(start).add(end).multiplyScalar(.5);
    object.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize()); return object;
  };
  if (detailed) {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#b9b7a8'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      const x = (i * 127.13) % 256, y = (i * 83.71) % 256;
      ctx.fillStyle = i % 3 ? '#8b8a7a' : '#dfd6b6'; ctx.globalAlpha = .15;
      ctx.fillRect(x, y, i % 4 ? 1 : 13, .6);
    }
    ctx.globalAlpha = 1; ctx.strokeStyle = '#6d6c60'; ctx.lineWidth = 2;
    for (let y = 16; y < 256; y += 64) { ctx.strokeRect(8, y, 240, 52); }
    const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace;
    texture.wrapS = texture.wrapT = T.RepeatWrapping; texture.repeat.set(2, 2); metal.map = texture;
  }
  const hull = mesh(new T.CylinderGeometry(.72, 1.26, detailed ? 6.7 : 9, 10), metal, 0, -.14, detailed ? -.9 : 0);
  hull.rotation.x = Math.PI / 2;
  root.add(canopy, interior);
  const glassMesh = mesh(new T.SphereGeometry(1.75, 8, 6), glass, 0, .27, 3.4, canopy);
  glassMesh.scale.set(.8, .8, 1.32);
  for (const side of [-1, 1]) {
    beam([side * 1.15, -.65, 2], [side * 1.15, -.65, 4.3], .11);
    beam([side * 1.15, -.65, 2], [side * .96, 1.25, 3.25], .075);
    beam([side * .96, 1.25, 3.25], [side * .65, .5, 5.35], .065);
    beam([side * .65, .5, 5.35], [side * 1.15, -.65, 4.3], .075);
    beam([side * 1.15, -.65, 4.3], [0, -.6, 5.6], .08);
    beam([side * .96, 1.25, 3.25], [0, 1.35, 3.45], .05);
    const engine = mesh(new T.CylinderGeometry(.44, .57, 4.8, 12), metal, side * 1.65, -.1, -.8);
    engine.rotation.x = Math.PI / 2;
    const nozzle = mesh(new T.CylinderGeometry(.36, .3, .6, 12, 1, true), dark, side * 1.65, -.1, -3.45);
    nozzle.rotation.x = Math.PI / 2;
    for (let k = 0; k < (detailed ? 7 : 2); k++) {
      const collar = mesh(new T.TorusGeometry(.49, .045, 4, 12), trim, side * 1.65, -.1, -2.8 + k * .55);
      collar.rotation.x = 0;
    }
    for (const z of [-1.8, 1.1]) {
      const wing = new T.Group(); wing.position.set(side * 1.28, .8, z);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute([0,0,0,side*15.2,.1,-2.4,side*17.5,0,-3.2,0,0,0,side*17.5,0,-3.2,side*1.2,0,-1.2], 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1], 2)); geo.computeVertexNormals();
      const skinMaterial = metal.clone(); skinMaterial.side = T.DoubleSide;
      mesh(geo, skinMaterial, 0, 0, 0, wing);
      beam([0,0,0], [side * 17.5, .07, -3.2], .075, trim, wing);
      beam([side * 1.2,0,-1.2], [side * 17.5, .04, -3.2], .045, trim, wing);
      for (let k = 1; k < (detailed ? 11 : 5); k++) {
        const d = k * (detailed ? 1.45 : 2.9);
        beam([side * d, .07, -d * .158], [side * d, .07, -.95 - d * .135], .025, trim, wing);
      }
      root.add(wing); wings.push({ wing, side, phase: z });
      if (detailed) {
        beam([side * .85, .7, z - .1], [side * 1.45, 1.32, z], .14);
        mesh(new T.SphereGeometry(.23, 8, 6), trim, side * 1.28, .8, z);
      }
    }
    beam([side * .3, 0, -4], [side * 3.2, .2, -7], .13, metal);
    mesh(new T.BoxGeometry(2.6, .1, 1.1), metal, side * 2.4, .2, -6.8);
    if (detailed) {
      beam([side * .7, -.55, 1.9], [side * 1.3, -1.55, .1], .075, dark);
      beam([side * 1.3, -1.55, .1], [side * 1.25, -1.55, 3.3], .09, metal);
      const rack = mesh(new T.CapsuleGeometry(.26, 1.7, 4, 8), dark, side * 1.15, -1.05, -.1); rack.rotation.x = Math.PI / 2;
    }
  }
  for (let k = 0; k < 8; k++) mesh(new T.BoxGeometry(1.65, .13, .32), trim, 0, 1, -3.5 + k * .63);
  let screen = null, screenContext = null;
  if (detailed) {
    mesh(new T.BoxGeometry(2.15, .2, 3.8), dark, 0, -.58, 3.1, interior);
    mesh(new T.BoxGeometry(.75, .7, .25), dark, 0, -.12, 2.3, interior);
    const seat = mesh(new T.BoxGeometry(.9, 1.2, .25), dark, 0, .07, 2.1, interior); seat.rotation.x = -.15;
    mesh(new T.BoxGeometry(1.75, .68, .3), dark, 0, .03, 5.22, interior);
    beam([0,-.4,3.8], [0,.1,3.75], .055, trim, interior);
    beam([-.25,.1,3.75], [.25,.1,3.75], .06, dark, interior);
    const display = document.createElement('canvas'); display.width = 512; display.height = 160;
    screenContext = display.getContext('2d'); screen = new T.CanvasTexture(display); screen.colorSpace = T.SRGBColorSpace;
    const panel = mesh(new T.PlaneGeometry(1.4, .44), new T.MeshBasicMaterial({ map: screen, side: T.DoubleSide, toneMapped: false }), 0, .35, 5.05, interior);
    panel.rotation.set(-.12, Math.PI, 0);
    for (const side of [-1, 1]) for (let k = 0; k < 3; k++) {
      mesh(new T.CylinderGeometry(.027, .027, .06, 6), trim, side * (.76 + k * .075), .31, 5.04, interior).rotation.x = Math.PI / 2;
    }
  }
  for (const group of [root, canopy, interior, ...wings.map(w => w.wing)]) join(T, group);
  root.scale.setScalar(1.75);
  root.traverse(child => { if (child.isMesh) { child.castShadow = true; child.receiveShadow = true; } });
  let lastScreen = -1;
  return {
    root, wings,
    update(time, run, cockpit = false) {
      canopy.visible = !cockpit;
      for (const w of wings) w.wing.rotation.z = w.side * (.12 + Math.sin(time * (run?.surging ? 43 : 34) + w.phase) * .22);
      if (!screen || time - lastScreen < .15) return;
      lastScreen = time;
      const c = screenContext; c.fillStyle = '#101b19'; c.fillRect(0, 0, 512, 160);
      c.fillStyle = '#a6b69d'; c.font = '16px monospace'; c.fillText('AIR SPEED', 18, 28); c.fillText('ALTITUDE', 210, 28); c.fillText('HULL', 404, 28);
      c.font = '42px monospace'; c.fillText(String(Math.round(run.speed * 3.6)), 18, 80); c.fillText(String(Math.round(run.offset)), 210, 80);
      c.font = '22px monospace'; c.fillText(String(Math.ceil(run.health)), 404, 72);
      c.strokeStyle = '#638374'; c.beginPath(); c.moveTo(18, 105); c.lineTo(494, 105); c.stroke();
      c.fillStyle = run.ammo ? '#c5b57b' : '#b36b4c'; c.font = '18px monospace'; c.fillText(`BOMBS ${'▪ '.repeat(run.ammo)}     ${run.surging ? 'BOOST' : 'CRUISE'}`, 18, 138);
      screen.needsUpdate = true;
    }
  };
}
