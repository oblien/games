// Watches every car and turns state changes into effects and events.
// Original picture code. The number above each piece is its line in the captured game.js.
import { lens } from './camera.js';
import { TS, a9, ax, d7, dirtSpray, dustCloud, f5, f7, fS, g7, groundKind, ix, m7, n9, nS, o9, ox, p5, puff, tS, uS, wS } from './cars.js';
import { bO, cO, clash, dropPart, findTouch, iO, lO, lastScrape, nO, oO, rO, sO, scrape, set_lastScrape, slamHit, tO, touch, uO, wO } from './sparks.js';
import { bare, view } from '../model.js';
import { heightAt, isRoad } from '../../sim/fields.js';
import { EVENT, emitEvent, isSameMoment } from './hud.js';
import { MODE, SLAM } from '../../sim/const.js';
import { dD, recentHits, uD } from './damage.js';
import { TD } from './fleet.js';

// 10388
var EO = (e) => 0.85 * Math.min(1, 0.4 + e * 8) * Math.min(1, (1.1 - e) * 2.5);
// 10389
function ek() {
  let e = 4900,
    t = lens.camera?.position;
  if (((ox.value.w = 0), (set_lastScrape(lastScrape + view.delta)), t)) {
    if (view.mine && lastScrape < 1.1) {
      let { x: n, y: r, z: i } = view.mine.position;
      ((e = view.mine.position.distanceToSquared(t)), ox.value.set(n, r + 0.8, i, EO(lastScrape)));
    }
    for (let n of view.cars) {
      let r = iO.get(n)?.hitSeen ?? 99,
        i = r < 1.1 ? view.cars.find((e) => e.seat === n.shovedBy) : void 0;
      if (!i) continue;
      let a = n.position.distanceToSquared(t);
      a > e ||
        ((e = a), tO.lerpVectors(n.position, i.position, 0.5), ox.value.set(tO.x, tO.y + 0.8, tO.z, EO(r)));
    }
  }
}
// 10407
function stepCarEffects() {
  ((ix.value += view.delta), view.mine && ax.value.copy(view.mine.position).setY(view.mine.position.y + 0.8), ek());
  for (let e of view.cars) {
    let t = iO.get(e);
    for (
      t ||
        ((t = {
          isTumbling: !1,
          isRolling: !1,
          mode: e.mode,
          shovedAge: 99,
          slamAge: 99,
          debt: 0,
          torn: 0,
          rush: 0,
          slid: 0,
          hitSeen: 99,
          honkedAt: e.honkedAt,
          paint: e.paint,
          body: e.body,
        }),
        iO.set(e, t)),
        t.debt = cO(e, t.debt),
        t.torn = lO(e, t.torn),
        t.slid += wS(e) * view.delta * 150;
      t.slid >= 1;
      t.slid--
    ) {
      let t = Math.random() * view.delta;
      (tO
        .set(e.position.x - e.velocity.x * t, 0, e.position.z - e.velocity.z * t)
        .addScaledVector(rO.set(Math.cos(e.yaw), 0, -Math.sin(e.yaw)), Math.random() < 0.5 ? -0.88 : 0.88)
        .addScaledVector(nO.set(Math.sin(e.yaw), 0, Math.cos(e.yaw)), 1.4),
        n9(tO.x, heightAt(tO.x, tO.z), tO.z, sO, wS(e), groundKind(tO.x, tO.z)));
    }
    if (
      ((t.rush = scrape(e, t.rush)),
      dropPart(e),
      (t.hitSeen += view.delta),
      e.shovedAge >= 0 && e.shovedAge < 0.5 && t.shovedAge > e.shovedAge + 0.05)
    ) {
      t.hitSeen = 0;
      let n = view.cars.find((t) => t.seat === e.shovedBy);
      (slamHit(e),
        e.isRolling && n
          ? (clash(e, n), emitEvent({ kind: EVENT.Clashed, seat: n.seat, by: e.seat }))
          : emitEvent({ kind: EVENT.Slammed, seat: e.seat, by: e.shovedBy }));
    }
    if (t.hitSeen > 0 && t.hitSeen < 0.24) {
      let n = view.cars.find((t) => t.seat === e.shovedBy);
      n &&
        findTouch(e, n) < 3.4 &&
        (bO(e, Math.min(6, Math.round(view.delta * 190))),
        uS(touch.x, touch.y + 0.75, touch.z, touch.bx, touch.bz, touch.long, t.hitSeen < 0.1 ? 2.6 : 1.1, !1));
    }
    if (
      e.contactAge === 0 &&
      e.contactSpeed > 5 &&
      e.seat < e.contactSeat &&
      Math.min(e.blowAge, e.struckAge) > 0.3
    ) {
      let t = view.cars.find((t) => t.seat === e.contactSeat);
      t &&
        (findTouch(e, t),
        bO(e, Math.min(30, Math.round(e.contactSpeed * 2))),
        uS(touch.x, touch.y + 0.75, touch.z, touch.bx, touch.bz, touch.long, Math.min(2.6, e.contactSpeed * 0.2), !0));
    }
    if (
      (e.honkedAt > t.honkedAt &&
        !isSameMoment(e.honkedAt, t.honkedAt) &&
        ((t.honkedAt = e.honkedAt), e.honkAge < 1 && emitEvent({ kind: EVENT.Honked, seat: e.seat, by: e.seat })),
      (e.paint !== t.paint || e.body !== t.body) &&
        ((t.paint = e.paint), (t.body = e.body), emitEvent({ kind: EVENT.Changed, seat: e.seat, by: e.seat })),
      e.slamAge < SLAM.windUp &&
        t.slamAge > e.slamAge + 0.05 &&
        emitEvent({ kind: EVENT.WindUp, seat: e.seat, by: e.seat }),
      e.mode === MODE.Lifted &&
        t.mode !== MODE.Lifted &&
        (wO(e, 1.6), emitEvent({ kind: EVENT.Lifted, seat: e.seat, by: e.shovedAge < 3 ? e.shovedBy : -1 })),
      e.mode === MODE.Ground &&
        t.mode !== MODE.Ground &&
        t.isTumbling &&
        emitEvent({ kind: EVENT.Landed, seat: e.seat, by: -1 }),
      e.mode === MODE.Lifted)
    ) {
      let t = Math.max(0, 1 - e.modeAge / 1.5);
      for (let n = 0; n < 3; n++) {
        if (Math.random() > t * Math.min(1, view.delta * 75)) continue;
        let n = Math.random();
        puff(
          e.position.x - e.velocity.x * view.delta * n + oO(1.2),
          e.position.y + 0.3 + oO(0.6),
          e.position.z - e.velocity.z * view.delta * n + oO(1.6),
          e.velocity.x * 0.35 + oO(2.5),
          e.velocity.y * 0.25 - 1.5,
          e.velocity.z * 0.35 + oO(2.5),
          0.9 + Math.random() * 0.8,
          1.3 + Math.random(),
          0.22 + t * 0.3,
          0.25,
          0.5,
        );
      }
    }
    ((t.mode = e.mode),
      (t.isTumbling = e.isTumbling),
      (t.isRolling = e.isRolling),
      (t.shovedAge = e.shovedAge),
      (t.slamAge = e.slamAge));
  }
  for (let { car: e, x: t, y: n, z: r, hard: i, lost: a } of recentHits)
    (m7(t, n, r, e.velocity, i),
      e.isMine && i > 0.35 && (set_lastScrape(0)),
      tS(e, i),
      i > 0.35 && isRoad(t, r) && uO(t, n, r, e, 110 * i, 9),
      a && g7(a, e.position.x, e.position.y, e.position.z, e.velocity));
  recentHits.length = 0;
  for (let { car: e, side: t, isPane: n } of uD) o9(e, t, n);
  uD.length = 0;
  for (let { car: e, corner: t } of dD) a9(e, t);
  ((dD.length = 0),
    nS(view.delta, TD),
    TS(),
    (function (e) {
      for (let t of f7) t.step(e);
      (d7(bare.isBare), f5.flush(), p5.flush());
    })(view.delta),
    fS(view.delta),
    dustCloud.flush(),
    dirtSpray.flush());
}

export { stepCarEffects };
