// WORLD. Dust, hay, stars, water, breath, light: everything that flies for a moment. SKELETON: shake and hit-stop only.
// docs/PLAN.md section 5.4 has the table event -> effect and the budget (one pooled mesh per blend, 220 pieces on a phone).

/** @param {import('../world/world.js').World} world */
export function createFx(world) {
  return {
    /** @param {string} name one of EVENTS @param {any} data @param {import('../net/client.js').View} view */
    event(name, data, view) {
      if (name === 'hit' && view.me && Math.hypot(data.x - view.me.x, data.z - view.me.z) < 9) {
        const mine = data.b === view.myId || data.t === view.myId;
        world.camera.shake(mine ? 0.22 : 0.08);
        if (mine) world.freeze(60);
      }
    },
    update(view, dt) {},
    quality(level) {},
  };
}
