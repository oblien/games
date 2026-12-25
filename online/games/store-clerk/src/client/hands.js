// One big GRAB button and what it means right now. Turns button edges into presses and fills model.hands for the views. SKELETON, owned by core.
import { TUNE } from '../data/tune.js';
import { bestTarget, throwSpot } from '../sim/target.js';

/** @param {{model:any, self:any, press:(name:string, data:any)=>void}} o */
export function createHands({ model, self, press }) {
  let held = 0, down = false, shoveCd = 0, slapCd = 0;
  return {
    /** c: Controls from ui/controls.js */
    update(dt, c) {
      const me = model.me, h = model.hands;
      shoveCd = Math.max(0, shoveCd - dt);
      slapCd = Math.max(0, slapCd - dt);
      if (!me) return;
      const t = bestTarget(model, me, model.layout);
      Object.assign(h, t, { shoveCd, slapCd });
      if (c.grab && !down) {
        down = true;
        held = 0;
        if (!me.hold) press('grab', [...self.at(), t.k, t.i]);
      }
      if (down) held += dt;
      h.wind = me.hold && down && held > TUNE.throw.tap ? Math.min(1, (held - TUNE.throw.tap) / (TUNE.throw.full - TUNE.throw.tap)) : 0;
      h.ring = h.wind > 0 ? throwSpot(model, me, model.layout, me.yaw, h.wind) : null;
      if (!c.grab && down) {
        down = false;
        if (me.hold && !c.cancelled) press(held > TUNE.throw.tap ? 'throw' : 'place', held > TUNE.throw.tap ? [...self.at(), h.wind] : [...self.at(), t.k, t.i]);
      }
      if (c.shove && !shoveCd) (shoveCd = TUNE.shove.cd), press('shove', self.at());
      if (c.slap && !slapCd) (slapCd = TUNE.slap.cd), press('slap', self.at());
      if (c.call >= 0) press('call', [...self.at(), c.call]);
    },
    get grabbing() {
      return down;
    },
  };
}
