// One small note at a time. It goes away as soon as the player has done it, and never comes back.
import { HINTS } from '../data/strings.js';
import { CS } from '../protocol.js';
import { NPC } from '../data/people.js';
import { THING, WET } from '../data/goods.js';
import { el, keyed, play, show } from './dom.js';
import { hintDone, nextHint } from './logic.js';

export function createCoach(ctx) {
  const { model, net, root, profile, off } = ctx;
  const box = el('div', 'sc-hint', root), line = el('p', '', box);
  box.setAttribute('role', 'status');
  show(box, false);
  let now = null, age = 0, walked = 0, last = null, think = 0, hold = 0;
  const seen = () => profile.data.seen;
  const learned = (id) => {
    if (!id || seen()[id]) return;
    seen()[id] = true;
    profile.save();
    if (now === id) (hold = 0.5), play(box, [{ scale: 1 }, { scale: 1.12 }, { scale: 0.6, opacity: 0 }], 460, 'ease-in');
  };
  ctx.learned = learned;
  off(model.on('*', (d, late, name) => {
    const id = hintDone(name, d, model.meId);
    if (id) learned(id);
    if (id === 'restock' || id === 'mop' || id === 'help' || (name === 'sale' && d.by === model.meId)) (seen().jobs = Math.min(99, (seen().jobs ?? 0) + 1)), profile.save();
  }));
  const close = (o, d) => Math.hypot(o.x - model.me.x, o.z - model.me.z) < d;
  function situation(screen) {
    const me = model.me, h = me.hold, mates = [...model.clerks.values()].filter((c) => c.id !== model.meId);
    return {
      screen, holds: !!h && h.k !== THING.MOP, box: h?.k === THING.BOX, mop: (h?.k === THING.MOP && model.spills.some((s) => s.k !== WET)) || model.spills.some((s) => s.k !== WET && close(s, 2.5)),
      near: model.hands.kind === 'take' || model.hands.kind === 'lift', friend: !h && mates.some((c) => close(c, 1.6)), scanning: !!ctx.scanning, others: mates.length > 0,
      boss: [...model.npcs.values()].some((n) => n.kind === NPC.BOSS), asks: h && [...model.npcs.values()].some((n) => n.want === h.k + 1 && n.ask), queue: model.jobs.some((j) => j.k === 'till' && !j.by?.length),
      room: net.phase !== 'solo', ready: !!model.lobby?.seats?.[model.people.get(model.meId)?.seat]?.ready,
    };
  }
  return {
    learned,
    update(dt, screen) {
      const me = model.me, on = me && profile.data.settings.hints && (screen === 'break' || screen === 'play') && !ctx.modal() && me.st === CS.WALK;
      if (me) {
        if (last) walked += Math.min(1, Math.hypot(me.x - last.x, me.z - last.z));
        last = { x: me.x, z: me.z };
        if (walked > 2.5) learned('move');
      }
      if (hold > 0 && (hold -= dt) > 0) return;
      age += dt;
      if ((think -= dt) > 0) return;
      think = 0.25;
      const id = on ? nextHint(situation(screen), seen()) : null;
      if (id !== now && (id === null || now === null || age > 1.6)) {
        now = id, age = 0;
        show(box, !!id);
        if (id) play(box, [{ transform: 'translate(-50%,18px) rotate(3deg) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,0) rotate(-1.5deg) scale(1)', opacity: 1 }], 320);
      }
      if (now) keyed(line, HINTS[now][ctx.device() === 'touch' ? 'touch' : 'key'].replace(/\[(\w+)\]/g, (all, k) => '[' + ctx.key(k) + ']'));
      // Notes about a moment must not hang around for ever when nobody follows them.
      if (now && now !== 'move' && age > 14) learned(now);
    },
  };
}
