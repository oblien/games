// Mouse, keys, touch and gamepad to presses and one control object. The buttons are our own elements, the same ones on every device. Owner: interface.
import { createInput, icons as INPUT_ICONS } from '../../../../shared/input.js';
import { heroOf } from '../data/heroes.js';
import { TEXT } from '../data/strings.js';
import { ULT } from '../data/tuning.js';
import { staticMods } from '../sim/body.js';
import { passTarget } from '../sim/play.js';
import { css, el, flag, kick, pic, show, svg, text } from './dom.js';
import { bigMeaning, createThumbs, dragShot, passMeaning, pointDistance, shotWindow, smartAim, statusOf, stickShot, tackleAim } from './logic.js';

const SETS = {
  mouse: { move: undefined, shoot: { mouse: 0, keys: ['KeyJ'] }, pass: { mouse: 2, keys: ['KeyK'] }, hop: ['Space'], skill: ['KeyE'], ult: ['KeyQ'], sprint: ['Shift'], caps: { shoot: 'L', pass: 'R', hop: 'Space', skill: 'E', ult: 'Q' } },
  classic: { move: { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'] }, shoot: { keys: ['KeyD'] }, pass: { keys: ['KeyS'] }, hop: ['Space'], skill: ['KeyF'], ult: ['KeyQ'], sprint: ['Shift', 'KeyE'], caps: { shoot: 'D', pass: 'S', hop: 'Space', skill: 'F', ult: 'Q' } },
};
const PADS = { shoot: 'B', pass: 'A', hop: 'LB', skill: 'X', ult: 'Y' };
const ACTS = ['shoot', 'pass', 'skill', 'ult', 'hop'];
const DPAD = { 0: 'Up', 1: 'Right', 2: 'Down', 3: 'Left' };
const yawTo = (d) => Math.atan2(d.x, d.z);

/**
 * @param {{ stage:any, view:any, canvas:HTMLElement, press:(name:string,data?:any)=>void, on:(what:string,data?:any,more?:any)=>void }} o
 *   on('denied', kind), on('done', { what, data }) for the first prompts, on('emote', index), on('camera'),
 *   on('menu', 'digit' | 'left' | 'right' | 'ok', index) while no body listens: cards, replay, jumping in
 */
export function createControls({ stage, view, canvas, press, on }) {
  const layer = stage.layer('world'), box = el('div.lf-pad'), aimSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  aimSvg.setAttribute('class', 'lf-aim'); aimSvg.innerHTML = '<path class="lf-aim-l"/><ellipse class="lf-aim-e"/>';
  const meter = el('div.lf-meter', {}, el('i.lf-meter-g'), el('i.lf-meter-v')), reticle = el('div.lf-reticle', {}, el('i'), el('b'));
  layer.append(aimSvg, meter, reticle, box);
  const buttons = Object.fromEntries(ACTS.map((name) => {
    const b = { node: el(`div.lf-btn.lf-${name}`, { role: 'button', 'aria-label': TEXT.buttons[name] }), ring: el('i.lf-ring'), icon: el('span.lf-ico'), label: el('span.lf-lab'), key: el('kbd.lf-key'), cool: el('i.lf-cool'), sec: el('b.lf-sec') };
    b.node.append(el('i.lf-face'), b.ring, b.cool, b.icon, b.sec, b.label, b.key);
    box.append(b.node);
    return [name, b];
  }));
  const setIcon = (n, name) => { if (INPUT_ICONS[name]) { if (n.dataset.i !== name) { n.dataset.i = name; n.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + INPUT_ICONS[name] + '</svg>'; } } else { n.dataset.i = name; pic(n, name); } };

  let input = null, keys = 'mouse', left = false, live = false, focused = true, viewport = null, queued = null, state = { load: false, power: 0, lob: 0 }, now = 0, tilt = 0, wasLive = null;
  const drag = { on: false, x: 0, y: 0, sx: 0, sy: 0, mag: 0 }, control = { x: 0, z: 0, sprint: false, load: false, power: 0, aim: 0 }, aiming = { kind: null, a: 0, d: 0 }, point = {};
  const thumbs = createThumbs((name, data) => { press(name, data); on('done', { what: name, data }); }, {
    denied(kind) {
      const b = buttons[kind];
      if (b) kick(b.node, [{ translate: '-4px 0' }, { translate: '4px 0' }, { translate: '-2px 0' }, { translate: '0 0' }], { duration: 220 });
      on('denied', kind);
    },
  });
  const ctx = { live: false, status: 'none', big: null, pass: null, win: shotWindow(), shot: { a: null, h: null }, dir: null, target: -1, yaw: null, cast };

  // Dragging from SHOOT aims at a corner. Own listeners, so that a thumb that slips back never cancels the shot.
  const shoot = buttons.shoot.node;
  shoot.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; Object.assign(drag, { on: true, x: 0, y: 0, mag: 0, sx: e.clientX, sy: e.clientY }); });
  shoot.addEventListener('pointermove', (e) => { if (!drag.on) return; const s = 52 * (parseFloat(getComputedStyle(box).getPropertyValue('--bs')) || 1), x = (e.clientX - drag.sx) / s, y = (e.clientY - drag.sy) / s, m = Math.hypot(x, y); drag.mag = m < 0.32 ? 0 : Math.min(1, m); const k = m > 1 ? 1 / m : 1; drag.x = x * k; drag.y = y * k; });
  for (const type of ['pointerup', 'pointercancel']) shoot.addEventListener(type, () => { drag.on = false; });

  function build() {
    const device = input?.device;
    input?.dispose();
    const k = SETS[keys];
    input = createInput(canvas, {
      layer, mirror: left, axes: { move: { ring: 'sprint', ...(k.move ? { keys: k.move } : {}) }, look: false, aim: { pad: 'right', mouse: true } },
      css: ':host{--accent:#e0b25a}.base{border:2px solid rgb(224 178 90/.55)!important;background:radial-gradient(circle,rgb(10 16 32/.15) 45%,rgb(10 16 32/.5))!important}.knob{background:radial-gradient(circle at 40% 32%,#f7dfa4,#b98a37 70%)!important;border:0!important;box-shadow:0 3px 10px rgb(0 0 0/.5),inset 0 0 0 2px rgb(255 240 200/.6)!important}',
      actions: {
        shoot: { ...k.shoot, pad: PADS.shoot }, pass: { ...k.pass, pad: PADS.pass }, hop: { keys: k.hop, pad: PADS.hop }, skill: { keys: k.skill, pad: PADS.skill }, ult: { keys: k.ult, pad: PADS.ult },
        sprint: { keys: k.sprint, pad: ['RT', 'LT'] }, camera: { keys: ['KeyC'], pad: 'R3' },
        ...Object.fromEntries(TEXT.emotes.map((_, i) => ['emote' + i, { keys: ['Digit' + (i + 1)], pad: DPAD[i] ? [DPAD[i]] : [] }])),
      },
    });
    for (const name of ACTS) input.attach(buttons[name].node, name, name === 'skill' || name === 'ult' ? { aim: true, onAim: (x, y, cancel, done) => { if (done || cancel || Math.hypot(x, y) < 0.05) aiming.kind = null; else { aiming.kind = name; aiming.x = x; aiming.y = y; } } } : { hold: true });
    input.on('device', () => flagDevice());
    if (viewport) input.viewport(viewport);
    input.enabled(live); if (!focused) input.focus(false);
    flagDevice(device);
  }
  function flagDevice() { flag(box, 'data-dev', input.device); flag(layer, 'data-dev', input.device); }

  /** Where a skill or ultimate goes. Runs inside thumbs.step. */
  let last = null; // { f, me, hero, stick, mouse, reader }
  function cast(kind) {
    const { f, me, hero, stick, mouse, reader } = last, power = hero[kind];
    if (!power) return null;
    if (kind === 'skill' ? me.cd > 0.05 : me.ult < ULT.max) {
      if (kind === 'skill' && me.cd < 0.4) { queued = { kind, until: now + 500 }; return null; }
      return null;
    }
    const v = reader.aim, dragged = !mouse && v.mag > 0.2;
    if (dragged) { const d = view.toWorld(v.x, v.y); return { a: yawTo(d), d: Math.max(0.15, v.mag) }; }
    if (mouse) return { a: mouse.yaw, d: power.range ? Math.max(0.15, pointDistance(me, mouse.yaw, power.range, mouse.x, mouse.y, (x, y, z) => view.project(x, y, z, point)) / power.range) : 1 };
    return smartAim(power, f, me, stick);
  }

  /** Menus of a match with keys and gamepad. The mouse and fingers press the real buttons. */
  function menu(r) {
    const pad = input.device === 'gamepad', side = r.move.x > 0.6 ? 1 : r.move.x < -0.6 ? -1 : 0;
    if (side !== tilt) { tilt = side; if (side) on('menu', side > 0 ? 'right' : 'left'); }
    for (let i = 0; i < 4; i++) if (r.pressed('emote' + i)) { if (!pad) on('menu', 'digit', i); else if (i & 1) on('menu', i === 1 ? 'right' : 'left'); }
    if (r.pressed('hop') || (pad && (r.pressed('pass') || r.pressed('shoot')))) on('menu', 'ok');
  }

  const api = {
    get input() { return input; },
    /** Our button elements by action, for prompts */
    nodes: Object.fromEntries(ACTS.map((name) => [name, buttons[name].node])),
    pads: PADS,
    get control() { return control; },
    get device() { return input.device; },
    get state() { return state; },
    get keys() { return keys; },
    caps: () => SETS[keys].caps,
    /** { left, keys: 'mouse' | 'classic' } */
    options(o) {
      const swap = o.keys !== undefined && o.keys !== keys;
      if (o.keys !== undefined) keys = o.keys;
      if (o.left !== undefined && o.left !== left) { left = o.left; if (!swap) input.mirror(left); }
      flag(box, 'data-left', left);
      if (swap) build();
    },
    enabled(value) { live = value; input.enabled(value); if (!value) { thumbs.reset(); drag.on = false; aiming.kind = null; } },
    viewport(v) { viewport = v; input.viewport(v); },
    focus(value) { focused = value !== false; input.focus(value); if (!focused) { thumbs.reset(); drag.on = false; aiming.kind = null; queued = null; } },
    /** Once per rendered frame, before client.frame(). @returns the control object of net/client.js */
    poll(dt, f, playing) {
      const r = input.poll(dt), me = f.bodies[f.me] ?? null, dir = view.toWorld(r.move.x, r.move.y);
      now = performance.now();
      control.x = dir.x; control.z = dir.z; control.sprint = r.down('sprint');
      ctx.live = playing && !!me && !f.replay;
      if (r.pressed('camera')) on('camera');
      if (playing) for (let i = 0; i < TEXT.emotes.length; i++) if (r.pressed('emote' + i)) on('emote', i);
      if (ctx.live !== wasLive) { wasLive = ctx.live; input.setStick('move', { visible: ctx.live }); }
      if (!ctx.live) {
        thumbs.reset(); queued = null; aiming.kind = null; state = { load: false, power: 0, lob: 0 };
        control.x = control.z = control.power = 0; control.load = control.sprint = false;
        if (!playing) menu(r);
        return control;
      }
      const mods = staticMods(me.hero, me.boosts), hero = heroOf(me.hero), stick = r.move.mag > 0.3 ? yawTo(dir) : null;
      const pointing = input.device === 'keyboard' && keys === 'mouse' && r.pointer.over;
      const mouse = pointing ? { ...view.aim(r.pointer.nx, r.pointer.ny, me, f), x: r.pointer.x, y: r.pointer.y } : null;
      last = { f, me, hero, stick, mouse, reader: r };
      ctx.status = statusOf(me); ctx.big = bigMeaning(f, me, mods); ctx.pass = passMeaning(f, me); ctx.win = shotWindow(mods);
      const pad = input.device === 'gamepad' && r.aim.mag > 0.35;
      if (mouse) { ctx.shot.a = mouse.yaw; ctx.shot.h = mouse.h; } else if (input.device === 'touch' && drag.mag > 0) Object.assign(ctx.shot, dragShot(f, me, drag.x, drag.y)); else if (pad) Object.assign(ctx.shot, dragShot(f, me, r.aim.x, r.aim.y)); else { ctx.shot.a = stickShot(f, me, r.move.mag > 0.3 ? dir : null); ctx.shot.h = null; }
      ctx.dir = mouse ? tackleAim(f, me, mouse.yaw) : tackleAim(f, me, stick);
      ctx.yaw = mouse ? mouse.yaw : pad ? yawTo(view.toWorld(r.aim.x, r.aim.y)) : stick;
      const aimed = mouse || pad;
      ctx.target = aimed ? passTarget(f, me, ctx.yaw)?.slot ?? -1 : stick === null && f.target < 0 ? -1 : f.target;
      const edge = (name) => ({ pressed: r.pressed(name), released: r.released(name), cancelled: r.cancelled(name) });
      const k = { shoot: edge('shoot'), pass: edge('pass'), hop: edge('hop'), skill: edge('skill'), ult: edge('ult') };
      if (queued) { if (now > queued.until || ctx.status !== 'none') queued = null; else if (me.cd <= 0.05) { queued = null; k.skill = { pressed: true, released: true, cancelled: false }; } }
      state = { ...thumbs.step(now, ctx, k) };
      control.load = state.load; control.power = state.power; control.aim = ctx.yaw ?? me.yaw;
      if (r.move.mag > 0.3) on('done', { what: 'move', data: dt * Math.hypot(me.vx, me.vz) });
      return control;
    },
    /** Labels, rings, cooldowns, aim line. After the picture is drawn. */
    paint(f, playing) {
      const me = f.bodies[f.me] ?? null, on2 = playing && !!me && !f.replay;
      show(box, on2);
      if (!on2) { show(meter, false); show(reticle, false); flag(aimSvg, 'data-on', false); flag(canvas, 'data-aim', false); return; }
      const hero = heroOf(me.hero), T = TEXT.buttons, big = ctx.big, sprint = control.sprint, dev = input.device, caps = SETS[keys].caps, frozen = ctx.status === 'frozen';
      const b = buttons.shoot, slide = big === 'tackle' && sprint;
      text(b.label, frozen ? T.mash : T[big === 'tackle' ? (slide ? 'slide' : 'tackle') : big] ?? T.shoot);
      setIcon(b.icon, frozen ? 'tap' : big === 'tackle' ? (slide ? 'boot' : 'swap') : big === 'dive' ? 'hand' : 'kick');
      flag(b.node, 'data-mean', big); flag(b.node, 'data-gold', state.power >= ctx.win.from && state.power <= ctx.win.to && state.load); flag(b.node, 'data-hot', f.situation === 'mine' && f.ball?.charge >= 3);
      css(b.ring, '--v', state.power.toFixed(2)); css(b.ring, '--from', ctx.win.from.toFixed(3)); css(b.ring, '--to', ctx.win.to.toFixed(3));
      const p = buttons.pass; text(p.label, T[ctx.pass] ?? T.pass); setIcon(p.icon, ctx.pass === 'call' ? 'hand' : 'pass'); css(p.ring, '--v', state.lob.toFixed(2)); flag(p.node, 'data-mean', ctx.pass);
      const h = buttons.hop; text(h.label, me.keeper ? T.jump : sprint && me.flux >= 25 ? T.leap : T.hop); setIcon(h.icon, 'jump');
      for (const kind of ['skill', 'ult']) {
        const x = buttons[kind], power = hero[kind];
        show(x.node, !!power);
        if (!power) continue;
        setIcon(x.icon, power.icon); text(x.label, dev === 'touch' ? T[kind] : power.name);
        const ready = kind === 'skill' ? me.cd <= 0.05 : me.ult >= ULT.max, v = kind === 'skill' ? me.cd / power.cooldown : 1 - me.ult / ULT.max;
        css(x.cool, '--v', Math.max(0, Math.min(1, v)).toFixed(2)); css(x.node, '--el', `var(--el-${hero.element})`);
        flag(x.node, 'data-ready', ready);
        text(x.sec, ready ? '' : kind === 'skill' ? (me.cd < 1 ? me.cd.toFixed(1) : String(Math.ceil(me.cd))) : Math.floor(me.ult) + '');
      }
      for (const name of ACTS) { const cap = dev === 'keyboard' ? caps[name] : dev === 'gamepad' ? PADS[name] : ''; text(buttons[name].key, cap); flag(buttons[name].key, 'data-mouse', dev === 'keyboard' && cap.length === 1 && 'LR'.includes(cap) ? cap : null); }
      // Shot meter at my feet: the eyes are there.
      const loading = state.load && state.power > 0.14;
      show(meter, loading);
      if (loading) { view.project(me.x, 0, me.z, point); css(meter, 'translate', `${point.x.toFixed(1)}px ${(point.y + 16).toFixed(1)}px`); css(meter, '--v', state.power.toFixed(3)); css(meter, '--from', ctx.win.from.toFixed(3)); css(meter, '--to', ctx.win.to.toFixed(3)); flag(meter, 'data-gold', state.power >= ctx.win.from && state.power <= ctx.win.to); flag(meter, 'data-over', state.power > ctx.win.to); }
      const m = last?.mouse;
      show(reticle, !!m); flag(canvas, 'data-aim', !!m);
      if (m) { css(reticle, 'translate', `${m.x.toFixed(0)}px ${m.y.toFixed(0)}px`); flag(reticle, 'data-goal', m.h !== null && f.situation !== 'theirs'); css(reticle, '--v', state.power.toFixed(2)); flag(reticle, 'data-foe', big === 'tackle'); }
      aimLine(f, me, hero, m);
    },
    dispose() { input.dispose(); box.remove(); aimSvg.remove(); meter.remove(); reticle.remove(); },
  };
  /** Drag line of skills, ultimates and corner shots, drawn on the grass. */
  function aimLine(f, me, hero, mouse) {
    let a = null, d = 0, ring = 0, tone = 'gold';
    if (aiming.kind) {
      const w = view.toWorld(aiming.x, aiming.y), power = hero[aiming.kind], mag = Math.max(0.15, Math.hypot(aiming.x, aiming.y));
      a = yawTo(w); d = power.aim === 'point' ? mag * (power.range ?? 6) : power.distance ?? power.range ?? 6; ring = power.aim === 'point' ? power.radius ?? power.steal ?? 1.2 : 0; tone = hero.element;
    } else if (state.load && !mouse && drag.mag > 0 && ctx.shot.a !== null) { a = ctx.shot.a; d = 7; }
    flag(aimSvg, 'data-on', a !== null);
    if (a === null) return;
    css(aimSvg, '--el', tone === 'gold' ? 'var(--lf-gold)' : `var(--el-${tone})`);
    const ex = me.x + Math.sin(a) * d, ez = me.z + Math.cos(a) * d, p = view.project(me.x + Math.sin(a) * 0.7, 0.02, me.z + Math.cos(a) * 0.7, {}), q = view.project(ex, 0.02, ez, {});
    const [line, dot] = aimSvg.children, dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * 5, ny = (dx / l) * 5;
    line.setAttribute('d', `M${p.x + nx * 0.4} ${p.y + ny * 0.4}L${q.x + nx} ${q.y + ny}L${q.x + (dx / l) * 12} ${q.y + (dy / l) * 12}L${q.x - nx} ${q.y - ny}L${p.x - nx * 0.4} ${p.y - ny * 0.4}Z`);
    if (ring) { const s = view.project(ex + ring, 0.02, ez, {}), rx = Math.abs(s.x - q.x), u = view.project(ex, 0.02, ez + ring, {}); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); dot.setAttribute('rx', rx); dot.setAttribute('ry', Math.abs(u.y - q.y)); }
    dot.style.display = ring ? '' : 'none';
  }
  build();
  flag(box, 'data-left', left);
  return api;
}
