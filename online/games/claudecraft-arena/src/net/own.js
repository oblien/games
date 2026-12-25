// My own body on my own device: moves at frame rate with the rules of the host, answers every press at once, and is pulled gently to what the host says.
// All times are net.time() in ms: the newest moment I know about. My inputs reach the host one round trip later, so everything the host does to me is shortened by that.
import { createSelf } from '../../../../shared/interp.js';
import { ability } from '../data/abilities.js';
import { CLASSES } from '../data/classes.js';
import { CHICKEN, COMBAT, HYPE } from '../data/rules.js';
import { BOON } from '../data/boons.js';
import { has } from '../protocol.js';
import { sight } from '../sim/arena.js';
import { bumps, planDash, reach, steer } from '../sim/allow.js';
import { driveLength, makeDrive, stepBody } from '../sim/body.js';
import { angleOff, angleTo, gap, gate, holdGate, KNOCK, knockDrive, pace, PUNT, stillPhase } from '../sim/kit.js';

export function createOwn({ fire, expect }) {
  const body = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, radius: 0.45, drive: null };
  const self = createSelf({ ignore: 0.12, snap: 3.5, gain: 0.15 });
  let until = {}, act = 'none', actAt = 0, actEnd = 0, castAt = 0, castMs = 0, form = 'out', busy = 0, strikeAt = 0, step = 0, dashedAt = -1e9, chargeAt = -1e9, chase = null, wantsPlace = true, sure = 0, flexing = false;
  const hold = {}; // cooldowns I know before the host confirms them: button -> [until I trust myself, ready at]

  function set(name, ms, now) {
    act = name;
    actAt = now;
    actEnd = now + ms;
  }
  const doing = (now) => (now < actEnd ? act : 'none');
  const later = (key, t) => (until[key] = Math.max(until[key] ?? 0, t));
  /** A move of the host that is already `age` ms old: same landing place, less time. */
  function flight(drive, age) {
    const left = Math.max(0.16, drive.time - age / 1000), share = drive.time / left;
    return { ...drive, vx: drive.vx * share, vz: drive.vz * share, time: left, left };
  }

  return {
    body,
    get act() {
      return act;
    },
    /** What the screen shows for my body. The host's word counts for everything I did not start myself. */
    pose(now, row) {
      const mine = doing(now);
      if (mine !== 'none') return [mine, (now - actAt) / 1000];
      return row && ['win', 'lose', 'pose', 'eat', 'grab', 'throw', 'fall', 'dizzy'].includes(row.act) ? [row.act, row.actT] : ['none', 0];
    },
    casting: (now) => (doing(now) === 'cast' || doing(now) === 'channel' ? castMs : 0),
    facts: (now) => ({ held: until.stun > now || until.down > now, root: until.root > now, casting: castAt > 0, busy: busy > now || (!!body.drive && ['knock', 'slip', 'flutter'].includes(body.drive.kind)) }),
    /** Seconds until a button is ready, mine or the host's. */
    cooldown(button, now, fromHost) {
      const h = hold[button];
      return h && now < h[0] ? Math.max(0, (h[1] - now) / 1000) : fromHost;
    },
    /** New round, new life, new slot: stand where the host says. */
    replace() {
      wantsPlace = true;
    },
    reset() {
      until = {};
      act = 'none';
      actEnd = castAt = busy = 0;
      chargeAt = -1e9;
      flexing = false;
      body.drive = null;
      for (const key in hold) delete hold[key];
      wantsPlace = true;
    },
    /** @param {object} row my newest row @param {number} at sim ms of the row @param {number} lag ms between an input and its result */
    settle(row, now, lag, cls) {
      if (row.form !== form) {
        const reborn = form === 'out' || form === 'egg' || (form === 'chicken' && row.hp > 0 && row.form === 'fighter');
        form = row.form;
        body.radius = form === 'chicken' ? CHICKEN.radius : CLASSES[cls].radius;
        if (reborn) wantsPlace = true;
        if (form === 'egg') act = 'none';
      }
      if (wantsPlace) {
        wantsPlace = false;
        Object.assign(body, { x: row.x, y: row.y, z: row.z, yaw: row.yaw, vx: 0, vz: 0, drive: null });
        self.reset();
        sure = now + lag;
        return true;
      }
      if (now < sure) return false;
      const fix = self.correct({ x: row.x, z: row.z }, now, lag);
      // Right after a dash both clocks disagree a little about where I am. Wait until it matters.
      const error = Math.hypot(fix.x, fix.z) / (fix.snapped ? 1 : 0.15);
      if (now - dashedAt < 450 + lag && error < 2.4) return false;
      body.x += fix.x;
      body.z += fix.z;
      return fix.snapped;
    },
    /** Something happened to me. e.at is the time on the host, rtt the round trip. */
    feel(e, now, rtt, units) {
      const age = Math.min(400, Math.max(0, now - e.at) + rtt), end = e.at + (e.ms ?? 0) - rtt;
      if (e.name === 'cc') {
        if (e.kind === 'immune') return;
        if (e.kind === 'chicken') return void (castAt = 0, set('none', 0, now));
        const key = { stun: 'stun', down: 'down', root: 'root', slow: 'slow' }[e.kind];
        if (!key) return;
        later(key, Math.max(now + 60, end));
        if (key === 'stun' || key === 'down') {
          castAt = busy = 0;
          flexing = false;
          set(key, Math.max(60, end - now), now);
          if (body.drive && ['dash', 'leap', 'push'].includes(body.drive.kind)) body.drive = null;
        }
      } else if (e.name === 'knock' || e.name === 'punt') {
        const ms = e.name === 'punt' ? PUNT.time * 1000 : e.ms, d = knockDrive(e.vx, e.vz, ms, e.name === 'punt' ? PUNT.hop : KNOCK.hop);
        if (e.name === 'knock') {
          // Land where the host lands me, not where I happen to stand.
          const far = driveLength(d), n = Math.hypot(e.vx, e.vz) || 1, x = e.x + (e.vx / n) * far, z = e.z + (e.vz / n) * far, dist = Math.hypot(x - body.x, z - body.z);
          const left = Math.max(0.16, (ms - age) / 1000), v = Math.min(45, dist / (left * 0.6));
          Object.assign(d, { vx: ((x - body.x) / (dist || 1)) * v, vz: ((z - body.z) / (dist || 1)) * v, time: left, left });
          body.drive = d;
          if (!castAt && doing(now) !== 'stun' && far >= 1.5) set('down', left * 1000, now);
        } else {
          body.drive = flight(d, age);
          later('dizzy', e.at + CHICKEN.punt.dizzy * 1000 - rtt);
          set('dizzy', CHICKEN.punt.dizzy * 1000 - rtt, now);
        }
        dashedAt = now;
      } else if (e.name === 'slip') {
        const speed = Math.hypot(body.vx, body.vz), yaw = speed > 1 ? Math.atan2(body.vx, body.vz) : body.yaw;
        if (!has(units, 'immune')) (body.drive = flight(makeDrive('slip', Math.sin(yaw), Math.cos(yaw), CHICKEN.egg.slip, 0.5), age)), (dashedAt = now);
      } else if (e.name === 'fall') {
        this.reset();
        wantsPlace = false;
        set('fall', 900, now);
      } else if (e.name === 'hatch') {
        this.reset();
        Object.assign(body, { x: e.x, z: e.z, y: 0, vx: 0, vz: 0 });
        self.reset();
        wantsPlace = false;
        sure = now + rtt + 120;
        form = e.as === 'chicken' ? 'chicken' : 'fighter';
        set('hatch', 450, now);
      }
    },
    castOver(how, now) {
      castAt = 0;
      set(how === 'done' ? 'release' : 'none', how === 'done' ? 420 : 0, now);
    },

    /**
     * I pressed a button and the rules allow it. Show it now, the host confirms later.
     * @param {{ cls: string, slot: number, boons: string[], form: string, hp: number, arena: string, breaks: boolean, rtt: number }} me
     */
    act_(button, me, foe, want, now) {
      const { cls, slot, boons, rtt } = me, trust = now + rtt + 260;
      const cool = (key, seconds) => (hold[key] = [trust, now + seconds * 1000]);
      const say = (name, data) => (fire(name, data), expect(name, data.what, slot));
      const start = { x: body.x, z: body.z };
      if (me.breaks) {
        until = {};
        cool('break', boons.includes('stubborn') ? BOON.stubborn.cd : COMBAT.breakCd);
        set('break', 350, now);
        busy = 0;
        return say('free', { by: slot });
      }
      if (me.form === 'chicken') {
        const stick = Math.hypot(want.x, want.z) > 0.25, yaw = stick ? Math.atan2(want.x, want.z) : body.yaw;
        if (button === 'hush') cool('hush', CHICKEN.bawk.cd), set('bawk', 500, now), say('bawk', { by: slot });
        if (button === 'mark') cool('mark', boons.includes('goose') ? BOON.goose.eggCd : CHICKEN.egg.cd), set('lay', 450, now);
        if (button === 'smash') cool('smash', foe ? CHICKEN.peck.every : 0.5), set('peck', 300, now), say('peck', { by: slot, to: foe?.slot ?? null });
        if (button === 'dash') {
          body.yaw = yaw;
          body.drive = makeDrive('flutter', Math.sin(yaw), Math.cos(yaw), CHICKEN.flutter.distance, 0.45, { hop: CHICKEN.flutter.height });
          cool('dash', CHICKEN.flutter.cd);
          set('flutter', 450, now);
          dashedAt = now;
          say('use', { by: slot, what: cls + '.dash', to: null, ...start, yaw });
        }
        return;
      }
      const a = ability(cls, button), to = foe?.slot ?? null, ms = a.windup * 1000;
      if (foe && button !== 'dash' && button !== 'ult' && gap(body, foe) < 26) body.yaw = angleTo(body, foe);
      const base = { by: slot, what: a.id, to, ...start, yaw: body.yaw };
      const lunge = () => {
        const d = foe ? gap(body, foe) : 0, far = reach(cls, button, boons);
        if (foe && a.range < 5 && a.shape === 'target' && d > far * 0.86 && !body.drive && !(until.root > now)) body.drive = makeDrive('push', foe.x - body.x, foe.z - body.z, Math.min(COMBAT.stepIn, d - far * 0.8), 0.12, { drag: 0 });
      };
      flexing = false;
      if (button === 'mark') {
        cool('mark', a.cd);
        busy = now + ms + 60;
        set('mark', ms + 260, now);
        say('use', base);
        lunge();
      } else if (button === 'smash') {
        const far = reach(cls, 'smash', boons);
        cool('smash', a.cd);
        busy = now + ms + 90;
        set('smash', ms + 240, now);
        say('use', base);
        if (a.shape !== 'target') say('zone', { id: 1023, by: slot, what: a.id, shape: a.shape, ...start, yaw: body.yaw, r: far, angle: ((a.cone ?? 0) * Math.PI) / 180, ms: ms + rtt });
        lunge();
      } else if (button === 'big') {
        castAt = now;
        castMs = (a.channel ? a.channel.time + (boons.includes('tornado') ? BOON.tornado.time : 0) : a.cast) * 1000;
        set(a.channel ? 'channel' : 'cast', castMs + COMBAT.castGrace * 1000 + 700 + rtt, now);
        say('cast', { by: slot, what: a.id, to, ms: castMs });
      } else if (button === 'hush') {
        cool('hush', a.cd);
        busy = now + 120;
        set('hush', 380, now);
        say('use', base);
        if (a.speed) say('shot', { by: slot, to, what: a.id, ms: Math.max(60, (gap(body, foe) / a.speed) * 1000) + rtt });
        lunge();
      } else if (button === 'ult') {
        busy = now + ms;
        set('ult', ms + 150, now);
        say('use', base);
      } else if (button === 'dash') {
        if (castAt) {
          castAt = 0;
          fire('castEnd', { by: slot, what: cls + '.big', to: null, how: 'cancel' });
          expect('castEnd', cls + '.big', slot);
        }
        const plan = planDash(cls, body, want, foe, me.arena), quick = me.raging ? ability(cls, 'ult').dashCd : 0;
        // With two charges the second press has to wait for the clock of the first.
        const wait = quick || a.cd, spare = boons.includes('doubledash') && now - chargeAt >= wait * 1000;
        cool('dash', spare ? 0.2 : boons.includes('doubledash') ? Math.max(0.2, wait - (now - chargeAt) / 1000) : wait);
        if (spare) chargeAt = now;
        body.yaw = plan.yaw;
        body.vx = body.vz = 0;
        say('use', { ...base, yaw: plan.yaw });
        if (plan.blink) {
          Object.assign(body, plan.blink, { drive: null });
          set('dash', 260, now);
        } else {
          body.drive = plan.drive;
          chase = a.stun && foe && gap(body, foe) < a.range + 4 && angleOff(plan.yaw, angleTo(body, foe)) < 0.5 ? foe.slot : null;
          set('dash', plan.drive.time * 1000 + 60, now);
        }
        dashedAt = now;
      }
    },
    /** The host never answered: take it back. */
    undo(name, now) {
      if (name === 'cast' && castAt) {
        castAt = 0;
        set('none', 0, now);
        return true;
      }
      return false;
    },

    /**
     * One frame of my body.
     * @param {{ x: number, z: number, yaw: number, strike: boolean, flex: boolean }} want
     * @param {{ slot: number, cls: string, boons: string[], form: string, hp: number, hype: number, row: object, arena: string, phase: string, since: number, clock: number, foe: object|null, foes: object[], rtt: number }} me
     */
    step(want, me, now, dt) {
      const { cls, row } = me, held = until.stun > now || until.down > now, ult = has(row, 'ult') ? ability(cls, 'ult') : null;
      // Flex: hold it. The host decides whether it counts.
      const pose = want.flex && !held && !castAt && busy < now && !body.drive && me.form === 'fighter' && !stillPhase(me.phase) && me.phase !== 'intro';
      if (pose && !flexing && doing(now) !== 'flex') (flexing = true), set('flex', (me.boons.includes('showoff') ? BOON.showoff.time : HYPE.flexTime) * 1000, now);
      if (!want.flex) {
        if (flexing && act === 'flex') actEnd = 0;
        flexing = false;
      }
      const door = gate(me.phase, me.since, me.clock, body.z);
      const speed = pace({ cls, form: me.form, act: doing(now), boons: me.boons, held: held || (until.dizzy > now && !!body.drive), root: until.root > now, slow: until.slow > now, dizzy: until.dizzy > now, still: stillPhase(me.phase) });
      if (door === 2) holdGate(body);
      const dash = body.drive?.kind === 'dash' ? body.drive : null, a = ability(cls, 'dash');
      if (dash && chase != null) steer(body, me.foes.find((v) => v.slot === chase), dt);
      stepBody(me.arena, body, want, speed, dt, door > 0);
      if (door === 2) holdGate(body);
      // A charge ends at the first enemy, here as on the host.
      if (dash && a.stun && !me.boons.includes('bowling')) for (const v of me.foes) if (v.form === 'fighter' && bumps(body, v, 0.4) && (v.x - body.x) * dash.vx + (v.z - body.z) * dash.vz > -0.2) (body.drive = a.carry ? body.drive : null), (dashedAt = now);
      if (ult?.float && !body.drive) body.y = Math.min(ult.float, body.y + 12 * dt);
      self.record(now, { x: body.x, z: body.z });
    },
    /** Held strikes run here in the rhythm of the host, so the arm moves with the finger. */
    strike(want, me, now) {
      const s = CLASSES[me.cls].strike, v = me.foe;
      if (!want.strike || !v || v.form !== 'fighter' || me.form !== 'fighter' || !(me.hp > 0) || me.phase !== 'fight' || castAt || flexing || busy > now || now < strikeAt || until.stun > now || until.down > now || (body.drive && body.drive.kind !== 'push')) return;
      const far = reach(me.cls, 'strike', me.boons), d = gap(body, v);
      if (d > far + (s.ranged ? 0.3 : COMBAT.stepIn - 0.1) || (s.ranged && !sight(me.arena, body.x, body.z, v.x, v.z))) return;
      const every = s.every * (me.cls === 'warrior' && me.hp < 0.35 ? 1 - CLASSES.warrior.passive.haste : 1) * 1000;
      if (now - strikeAt > 900) step = 0;
      strikeAt = now + every;
      body.yaw = angleTo(body, v);
      set('strike' + (1 + (step++ % 3)), every, now);
      const what = me.cls + '.strike', base = { by: me.slot, to: v.slot, what };
      fire('use', { ...base, x: body.x, z: body.z, yaw: body.yaw });
      if (s.ranged) fire('shot', { ...base, ms: Math.max(60, (d / s.speed) * 1000) + me.rtt * 0.7 });
      else if (d > far * 0.86 && !(until.root > now)) body.drive = makeDrive('push', v.x - body.x, v.z - body.z, Math.min(COMBAT.stepIn, d - far * 0.8), 0.12, { drag: 0 });
    },
  };
}
