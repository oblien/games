// ACTORS. Everything alive, everything carried, homes and stations. This file only joins the parts, each part owns one kind of thing.
import { createThings } from './things.js';
import { createPeople } from './people.js';
import { createHerd } from './herd.js';
import { createPack } from './pack.js';

/** @param {import('../world/world.js').World} world */
export function createActors(world) {
  const { ink } = world, things = createThings(ink), people = createPeople(ink, things), herd = createHerd(ink, things), pack = createPack(ink, things);
  let clock = 0;
  return {
    /** @param {import('../net/client.js').View} view @param {number} dt seconds, 0 while the picture is frozen */
    update(view, dt) {
      clock += dt;
      things.begin();
      people.update(view, dt, clock);
      herd.update(view, dt, clock, people);
      pack.update(view, dt, clock);
      people.flush();
      herd.flush();
      pack.flush();
      things.end();
    },
    /** @param {string} name one of EVENTS @param {any} data @param {import('../net/client.js').View} view */
    event(name, data, view) {
      people.event(name, data, clock);
      herd.event(name, data);
    },
    /** Head of a villager in the world, for name tags and bubbles */
    head(row, view, out = {}) {
      if (!people.head(row, out)) {
        out.x = row.x;
        out.y = view.ground.walk(row.x, row.z, view.el) + row.up + 2.2;
        out.z = row.z;
      }
      return out;
    },
    quality(level) {},
    /** Triangles and parts per batch, for tests */
    report: () => Object.fromEntries([...people.batches, ...herd.batches, ...pack.batches].map((b) => [b.mesh.name, [b.triangles, b.coarse, b.parts, b.mesh.geometry.instanceCount]])),
  };
}
/** @typedef {ReturnType<typeof createActors>} Actors */
