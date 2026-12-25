// Everything that flashes: particles, comic words, shake, hit-stop, throw ring, highlight, red dotted line, tip-meter creaks. SKELETON, owned by people.
/** Listens to model.on(...) and draws model.hands and model.point. @param {{scene3:any, model:any}} o */
export function createFx({ scene3, model }) {
  const off = [
    model.on('timber', (d) => (scene3.shake(0.5), scene3.particles.emit('dust', { x: d.x, y: 0.3, z: d.z }))),
    model.on('hit', (d) => scene3.particles.emit('stars', { x: d.x, y: 1.4, z: d.z })),
  ];
  return { update(dt, time) {}, dispose: () => off.forEach((f) => f()) };
}
