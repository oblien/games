// Clerks, shoppers, Mr. Crumb, animals: the rig of the original, drawn as a crowd (see crowd.js), and what hangs around them:
// soft shadows, my ring and pointer, product bubbles, stars, Zzz, exclamation marks, name tags.
import { ACT, CS, FX, NS } from '../../protocol.js';
import { GOODS, SPILLS } from '../../data/goods.js';
import { NPC, isBoss, isShopper } from '../../data/people.js';
import { goodsCanvas } from '../world/goods.js';
import { MARK, createDecals } from '../fx/decals.js';
import { INK, createStickers, stickerText } from '../fx/stickers.js';
import { C } from './rig.js';
import { createCrowd } from './crowd.js';
import { createStudio } from './portrait.js';

const round = (g, x, y, w, h, r) => (g.beginPath(), g.roundRect(x, y, w, h, r));
function bubble(g, w, h, fill, ink = INK) {
  g.lineJoin = 'round';
  const path = () => {
    g.beginPath();
    g.roundRect(10, 10, w - 20, h - 40, 30);
    g.moveTo(w * 0.36, h - 36), g.lineTo(w * 0.5, h - 8), g.lineTo(w * 0.64, h - 36);
  };
  g.strokeStyle = ink, g.lineWidth = 14, path(), g.stroke();
  g.fillStyle = fill, path(), g.fill();
}
const star = (g, x, y, r, k = 0.46) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) g.lineTo(x + Math.sin((i * Math.PI) / 5) * (i % 2 ? r * k : r), y - Math.cos((i * Math.PI) / 5) * (i % 2 ? r * k : r));
  g.closePath();
};
const inked = (g, fill, width = 12) => ((g.lineJoin = 'round'), (g.strokeStyle = INK), (g.lineWidth = width), g.stroke(), (g.fillStyle = fill), g.fill());

/** Pictures around people. Bubbles: calm white, hurried yellow, shouting red */
const CELLS = [
  { id: 'arrow', w: 96, h: 96, draw: (g) => (g.beginPath(), g.moveTo(14, 20), g.lineTo(82, 20), g.lineTo(48, 78), g.closePath(), (g.lineJoin = 'round'), (g.strokeStyle = INK), (g.lineWidth = 16), g.stroke(), (g.strokeStyle = g.fillStyle = '#ffffff'), (g.lineWidth = 5), g.stroke(), g.fill()) },
  { id: 'star', w: 64, h: 64, draw: (g) => (star(g, 32, 33, 24), inked(g, '#ffd84a', 9)) },
  { id: 'heart', w: 64, h: 64, draw: (g) => (g.beginPath(), g.moveTo(32, 54), g.bezierCurveTo(-2, 30, 14, 4, 32, 20), g.bezierCurveTo(50, 4, 66, 30, 32, 54), inked(g, '#ff4f7b', 9)) },
  { id: 'bang', w: 64, h: 96, draw: (g, w, h) => stickerText(g, '!', w * 1.15, h, { color: '#ff3b3b', size: 82, turn: 0.08 }) },
  { id: 'huh', w: 80, h: 96, draw: (g, w, h) => stickerText(g, '?', w, h, { color: '#4fc3ff', size: 76, turn: 0.1 }) },
  { id: 'zzz', w: 144, h: 96, draw: (g, w, h) => stickerText(g, 'Zzz', w, h, { color: '#9bd9ff', size: 62, turn: -0.16 }) },
  { id: 'puff', w: 96, h: 96, draw: (g) => { for (const [x, y, r] of [[34, 56, 20], [60, 58, 19], [48, 38, 22]]) g.beginPath(), g.arc(x, y, r, 0, 7), inked(g, '#ffffff', 8); for (const [x, y, r] of [[34, 56, 18], [60, 58, 17], [48, 38, 20]]) (g.fillStyle = '#ffffff'), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(); } },
  { id: 'crown', w: 96, h: 80, draw: (g) => (g.beginPath(), [[12, 66], [8, 22], [30, 40], [48, 10], [66, 40], [88, 22], [84, 66]].forEach(([x, y]) => g.lineTo(x, y)), g.closePath(), inked(g, '#ffc21f', 10)) },
  { id: 'cash', w: 96, h: 96, draw: (g) => (g.beginPath(), g.arc(48, 48, 34, 0, 7), inked(g, '#ffc83d', 12), stickerText(g, '$', 96, 96, { color: '#fff6d8', size: 48 })) },
  ...[['calm', '#ffffff'], ['soon', '#ffe27a'], ['now', '#ff7a6b']].map(([id, fill]) => ({ id: 'bubble-' + id, w: 128, h: 144, draw: (g, w, h) => bubble(g, w, h, fill) })),
  ...GOODS.map((_, t) => ({ id: 'good' + t, w: 96, h: 96, draw: (g, w, h) => { try { g.drawImage(goodsCanvas(t, 0, 96), 0, 0, w, h); } catch { stickerText(g, GOODS[t].name[0].toUpperCase(), w, h, {}); } } })),
  ...['heart', 'laugh', 'angry', 'cry'].map((e, i) => ({ id: 'mood' + i, w: 96, h: 96, draw: (g) => {
    g.beginPath(), g.arc(48, 48, 34, 0, 7), inked(g, ['#ff8fb8', '#ffd84a', '#ff6b57', '#8fd0ff'][i], 11);
    g.strokeStyle = g.fillStyle = INK, g.lineWidth = 6, g.lineCap = 'round';
    for (const s of [-1, 1]) g.beginPath(), g.arc(48 + s * 13, 44, i === 1 ? 7 : 4.5, i === 1 ? Math.PI : 0, i === 1 ? Math.PI * 2 : 7), i === 1 ? g.stroke() : g.fill();
    g.beginPath(), g.arc(48, i > 1 ? 70 : 54, 12, i > 1 ? Math.PI * 1.15 : 0.15, i > 1 ? Math.PI * 1.85 : Math.PI - 0.15), g.stroke();
  } })),
];

/**
 * Reads model.clerks, npcs, people (name, colour, apron, hat), hands. Draws what clerks hold with world/goods.js.
 * @param {{scene3:any, model:any}} o
 */
export function createPeopleView({ scene3, model }) {
  const { THREE, scene, labels } = scene3, crowd = createCrowd({ scene3, model }), studio = createStudio(scene3);
  const marks = createDecals(scene, { max: 160, order: 3 }), signs = createStickers(scene, CELLS, { size: 1024, max: 110, order: 40 });
  const tags = new Map(), prints = [], off = [];
  let time = 0, calm = 0;

  // ------------------------------------------------------------------ what happened: a push for the springs
  const fresh = (late) => late < 400;
  const on = (name, fn) => off.push(model.on(name, (d, late) => fresh(late ?? 0) && fn(d ?? {})));
  const clerk = (id) => (id >= 0 ? crowd.clerk(id)?.p : null), npc = (id) => (id >= 0 ? crowd.npc(id)?.p : null);
  const victim = (d) => clerk(d.who ?? -1) ?? npc(d.npc ?? -1);
  const near = (x, z, r, fn) => {
    for (const q of crowd.people.values()) {
      const d = Math.hypot(q.x - x, q.z - z);
      if (d < r) fn(q.p, 1 - d / r, q);
    }
  };
  const hop = (p, k) => (p.kick(C.LIFT, 2.6 * k), p.kick(C.HOP, 3.4 * k), p.kick(C.SQ, 1.6 * k), p.kick(C.BROW_Y, 4 * k));
  const start = (name, act) => on(name, (d) => clerk(d.by)?.start(act));
  start('shove', ACT.SHOVE), start('slap', ACT.SLAP), start('throw', ACT.THROW), start('yeet', ACT.THROW), start('place', ACT.PLACE);
  on('catch', (d) => clerk(d.by) && (clerk(d.by).start(ACT.CATCH), hop(clerk(d.by), 0.5)));
  on('swish', (d) => clerk(d.by) && hop(clerk(d.by), 0.8));
  on('take', (d) => clerk(d.by) && (clerk(d.by).kick(C.SQ, 1.7), clerk(d.by).kick(C.HOP, 1)));
  on('lift', (d) => clerk(d.by) && clerk(d.by).kick(C.SQ, -3));
  on('scan', (d) => clerk(d.by) && (clerk(d.by).start(ACT.SCAN), d.q === 2 && hop(clerk(d.by), 0.4)));
  on('five', (d) => [clerk(d.a), clerk(d.b)].forEach((p) => p && p.start(ACT.FIVE)));
  on('hit', (d) => {
    const p = victim(d);
    if (!p) return;
    p.flash = 1, p.kick(C.SQ, d.how === 'slap' ? -3 : -5), p.kick(C.HOP, 4), p.kick(C.HZ, d.how === 'slap' ? 11 : 5), p.kick(C.SWAY, 4);
  });
  on('bump', (d) => [clerk(d.a), clerk(d.b)].forEach((p) => p && (p.kick(C.SQ, -3.4), p.kick(C.HOP, 2.4), (p.flash = 0.35))));
  on('land', (d) => victim(d) && (victim(d).kick(C.SQ, -6), near(d.x, d.z, 2.6, (p, k) => p !== victim(d) && hop(p, k * 0.7))));
  on('thud', (d) => near(d.x, d.z, 2.2, (p, k) => hop(p, k * 0.35)));
  on('timber', (d) => near(d.x, d.z, 6, (p, k) => hop(p, 0.35 + k * 0.8)));
  on('bigDrop', (d) => near(d.x, d.z, 4, (p, k) => hop(p, 0.3 + k * 0.6)));
  on('star', () => { for (const q of crowd.people.values()) if (q.clerk) q.p.start(ACT.CHEER), hop(q.p, 0.6); });
  on('blamed', (d) => clerk(d.who) && (clerk(d.who).flash = 1));
  on('sale', (d) => npc(d.npc) && hop(npc(d.npc), 0.7));
  // ketchup on the soles: a line of red footprints
  on('slip', (d) => {
    const q = crowd.clerk(d.who) ?? crowd.npc(d.npc);
    if (q && SPILLS[d.k]?.footprints) q.wet = 5, (q.wetColor = SPILLS[d.k].color);
  });
  const say = new Map();
  on('emote', (d) => say.set(d.by, { e: d.e, t: 0 }));

  // ------------------------------------------------------------------ around the people
  function around(dt) {
    const me = model.meId, shadow = scene3.quality?.current?.shadows === false || scene3.sun?.light?.castShadow === false ? 0.42 : 0.2;
    marks.begin(dt), signs.begin();
    for (const f of prints) marks.put(MARK.FOOT, f.x, 0.012, f.z, 0.06, 0.13, f.yaw, f.c, Math.min(1, (f.end - time) * 0.5) * 0.85);
    while (prints.length && prints[0].end < time) prints.shift();
    for (const q of crowd.people.values()) {
      const r = q.clerk ? model.clerks.get(q.id) : model.npcs.get(q.id);
      if (!r) continue;
      if (q.wet > 0) step(q, r);
      if (!q.on) continue;
      const p = q.p, up = Math.max(0, q.y + Math.max(0, p.x[C.LIFT])), low = 1 / (1 + up * 1.6), lying = Math.abs(Math.sin(p.x[C.TIP]));
      const wide = (q.body === 'boss' || q.body === 'hen' ? 0.58 : q.body === 'raccoon' || q.body === 'goose' ? 0.32 : 0.4) * (0.7 + 0.3 * low);
      if (r.st !== CS.CARRIED || !q.clerk) marks.put(MARK.BLOB, q.x, 0.014, q.z, wide * 1.25, wide * (1.25 + lying * 0.9), p.place.yaw, INK, (shadow + 0.16) * low);
      if (q.clerk) aroundClerk(q, r, p, me);
      else aroundNpc(q, r, p, dt);
      if (p.eyes === 3 || ((r.st === CS.DOWN && q.clerk) || (r.st === NS.DOWN && !q.clerk))) dizzy(q, p);
    }
    marks.end(), signs.end();
  }
  function aroundClerk(q, r, p, me) {
    if (r.st === CS.AWAY) return;
    const mine = q.id === me, own = q.look?.accent ?? '#ffffff', top = q.hy + (q.body === 'hen' ? 0.55 : 0.52);
    if (mine) {
      const beat = 1 + Math.sin(time * 5) * 0.03, moving = Math.min(1, p.speed / 4);
      marks.put(MARK.RING, q.x, 0.03, q.z, 0.56 * beat, 0.56 * beat, 0, own, 0.95, 0.035);
      marks.put(MARK.ARROW, q.x + Math.sin(r.yaw) * (0.78 + moving * 0.05), 0.03, q.z + Math.cos(r.yaw) * (0.78 + moving * 0.05), 0.15, 0.13, r.yaw, own, 0.95);
      if (r.st !== CS.CARRIED && r.st !== CS.FLY && !(r.hold?.k >= 24)) signs.put('arrow', q.hx, top + 0.2 + Math.sin(time * 4.2) * 0.05, q.hz, 0.3, 1, 0, 1, 1 + Math.sin(time * 4.2) * 0.06, 0, 0, own);
      // the bar of a wind-up fills around the ring
      const w = model.hands?.wind ?? 0;
      if (w > 0.02 && r.hold) marks.put(MARK.PIE, q.x, 0.035, q.z, 0.72, 0.72, r.yaw, w > 0.97 && Math.sin(time * 40) > 0 ? '#ffffff' : '#ffc83d', 0.95, w);
    }
    if (r.work > 0.01 && r.st !== CS.NAP) marks.put(MARK.PIE, q.x, 0.035, q.z, 0.74, 0.74, 0, '#9be15d', 0.95, r.work);
    if (r.st === CS.NAP || r.fx & FX.AFK) {
      const u = (time * 0.55 + q.id * 0.3) % 1;
      signs.put('zzz', q.hx, q.hy + 0.35 + u * 0.55, q.hz, 0.26 + u * 0.2, Math.sin(u * Math.PI), Math.sin(u * 6) * 0.15, 1, 1, 0.2 + u * 0.22);
    }
    if (r.fx & FX.GOLD) signs.put('crown', q.hx, top + (mine ? 0.52 : 0.12) + Math.sin(time * 2.5) * 0.03, q.hz, 0.28);
    else if (r.fx & FX.FAVOURITE) signs.put('heart', q.hx, top + (mine ? 0.5 : 0.1) + Math.sin(time * 2.5) * 0.03, q.hz, 0.26);
    const m = say.get(q.id);
    if (m) {
      m.t += 1 / 60;
      const u = m.t / 1.6;
      if (u > 1) say.delete(q.id);
      else signs.put('mood' + (((m.e | 0) % 4) + 4) % 4, q.hx, top + 0.28 + Math.min(1, u * 5) * 0.12, q.hz, 0.42 * Math.min(1, u * 7) * (1 + Math.sin(Math.min(1, u * 5) * 3.14) * 0.25), Math.min(1, (1 - u) * 5), Math.sin(time * 9) * 0.1);
    }
  }
  function aroundNpc(q, r, p, dt) {
    if (!isShopper(r.kind)) {
      if (r.kind === NPC.BOSS && r.st === NS.POINT && p.stAge < 0.4) for (const s of [-1, 1]) signs.put('puff', q.hx, q.hy + 0.25, q.hz, 0.2 + p.stAge * 0.9, 1 - p.stAge * 2.2, 0, 1, 1, s * (0.34 + p.stAge * 0.9), p.stAge * 0.3);
      return;
    }
    // what somebody is looking for
    const want = r.want > 0 && r.st !== NS.DOWN && r.st !== NS.FLY && r.st !== NS.CARRIED && r.st !== NS.SLIP && r.st !== NS.FIGHT && r.st !== NS.HAPPY && r.st !== NS.LAUGH && r.st !== NS.STORM;
    const show = want ? (r.ask ? 1 : r.st === NS.QUEUE || r.st === NS.PAY ? 0 : 0.62) : 0;
    q.bubble += (show - q.bubble) * Math.min(1, dt * 9);
    if (r.want > 0) q.good = r.want - 1;
    const steam = r.mood < 1 || r.st === NS.RAGE;
    if (q.bubble > 0.04) {
      const hop = r.ask ? Math.abs(Math.sin(time * 6 + q.id)) : 0, h = 0.86 * q.bubble, y = q.hy + 0.5 + hop * 0.14 + h * 0.4, tilt = Math.sin(time * (r.ask ? 12 : 2) + q.id) * (r.ask ? 0.09 : 0.03);
      signs.put(r.ask ? (r.mood < 3 ? 'bubble-now' : 'bubble-soon') : 'bubble-calm', q.hx, y, q.hz, h, 1, tilt, 1 - hop * 0.05, 1 + hop * 0.07);
      signs.put('good' + q.good, q.hx, y, q.hz, h * 0.6, 1, tilt, 1, 1, 0, h * 0.075);
    } else if (r.st === NS.HAPPY) signs.put('heart', q.hx, q.hy + 0.52 + Math.min(1, p.stAge) * 0.3, q.hz, 0.3, Math.max(0, 1 - Math.max(0, p.stAge - 0.7) * 2), Math.sin(time * 8) * 0.2);
    if (steam && r.st !== NS.DOWN)
      for (let i = 0; i < 2; i++) {
        const u = (time * 1.6 + i * 0.5 + q.id * 0.37) % 1;
        signs.put('puff', q.hx, q.hy + 0.05 + u * 0.3, q.hz, 0.12 + u * 0.16, 0.95 * (1 - u), 0, 1, 1, (i ? 1 : -1) * (0.26 + u * 0.24));
      }
    void isBoss;
  }
  function dizzy(q, p) {
    for (let i = 0; i < 3; i++) {
      const a = time * 4.4 + i * 2.094;
      signs.put('star', q.hx + Math.cos(a) * 0.36, q.hy + 0.36 + Math.sin(a * 2) * 0.03, q.hz + Math.sin(a) * 0.36, 0.2, 1, a);
    }
    void p;
  }
  /** Leaves a footprint every 0.4 m */
  function step(q, r) {
    const dx = q.x - (q.fx ?? q.x), dz = q.z - (q.fz ?? q.z);
    if (q.fx === undefined || dx * dx + dz * dz > 0.16) {
      q.fx = q.x, q.fz = q.z, q.foot = !q.foot, q.wet -= 0.25;
      const s = q.foot ? 0.1 : -0.1;
      if (prints.length < 60) prints.push({ x: q.x + Math.cos(r.yaw) * s, z: q.z - Math.sin(r.yaw) * s, yaw: r.yaw, c: q.wetColor, end: time + 7 });
    }
  }
  /** Names: over everybody in the break room and when they come in, otherwise quiet */
  function names() {
    const all = model.round?.phase === 'break' || model.round?.phase === 'vote' || model.round?.phase === 'results';
    for (const [id, c] of model.clerks) {
      const who = model.people.get(id), want = who && id !== model.meId && (all || (who && !who.bot)) && c.st !== CS.AWAY;
      let t = tags.get(id);
      if (t && (!want || t.name !== who.name || t.color !== who.color)) t.tag.remove?.(), tags.delete(id), (t = null);
      if (want && !t) {
        const at = new THREE.Vector3(c.x, 0, c.z);
        tags.set(id, { name: who.name, color: who.color, at, tag: labels.tag(who.name, { follow: at, height: 1.72, color: who.color, size: 0.24 }) });
      }
      const q = crowd.clerk(id), k = tags.get(id);
      if (q && k) k.at.set(q.x, q.y + (q.body === 'hen' ? 0.55 : 0), q.z);
    }
    for (const [id, t] of tags) if (!model.clerks.has(id)) t.tag.remove?.(), tags.delete(id);
  }

  return {
    crowd,
    update(dt) {
      time += dt;
      if (!model.ready) return;
      crowd.update(dt);
      around(dt);
      if ((calm -= dt) < 0) calm = 0;
      names();
    },
    /**
     * Picture of a clerk for cards, awards and the locker. @param {{apron:string, color:string, hat:number, pose?:'stand'|'cheer'|'point'|'sad'}} look
     * @returns {string} data URL, square, transparent, cached per look
     */
    portrait: (look, size = 192) => studio.portrait(look, size),
    dispose() {
      off.forEach((f) => f());
      for (const t of tags.values()) t.tag.remove?.();
      crowd.dispose(), marks.dispose(), signs.dispose(), studio.dispose();
    },
  };
}
void round;
