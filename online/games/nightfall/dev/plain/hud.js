// Stand-in for the HUD: every action of the game with plain buttons, so the other parts can be tried in a real round. Contract: client/parts.js.
// Keys: WASD, E do (hold), Q kill, R report, F kit, G second kit, 1-4 sabotage, H dash, M meeting button, V emote.
import { createStage } from '../../../../shared/stage.js';
import { createInput } from '../../../../shared/input.js';
import { lobby } from '../../src/sim/state.js';
import { linkedHatches } from '../../src/sim/reach.js';
import { ACCUSE, sentence } from '../../src/data/claims.js';
import { KITS, SIDES } from '../../src/data/kits.js';
import { SABOTAGES } from '../../src/data/sabotage.js';
import { COLORS } from '../../src/data/looks.js';
import { TITLE, HOW, PHASE, ACT, HOWS, errorText } from '../../src/data/strings.js';

export function createHud(root, { game, session, model, actors, sound, jobs, progress, world }) {
  const stage = createStage(root, { game, title: TITLE.name, tagline: TITLE.tagline, skin: 'soft', art: { background: 'scene' }, sound: (n) => sound.ui(n), vars: { '--st-accent': '#ffda3a', '--st-on': '#071733', '--st-bg': '#071d3d', '--st-panel': '#0b2a52', '--st-ink': '#ffffff' } });
  const input = createInput(world.gfx.canvas, {
    layer: stage.layer('world'),
    actions: {
      use: { keys: ['KeyE', 'Space'], pad: 'A', button: { slot: 'a', icon: 'hand', label: 'Do', hold: true } }, kill: { keys: ['KeyQ'], pad: 'X', button: { slot: 'b', icon: 'skull', label: 'Kill', color: '#ff627b', visible: false } },
      report: { keys: ['KeyR'], pad: 'B', button: { slot: 'c', icon: 'horn', label: 'Report', visible: false } }, kit: { keys: ['KeyF'], pad: 'Y', button: { slot: 'd', icon: 'star', label: 'Kit' } },
      kit2: { keys: ['KeyG'] }, dash: { keys: ['KeyH'] }, one: { keys: ['1'] }, two: { keys: ['2'] }, three: { keys: ['3'] }, four: { keys: ['4'] },
    },
    axes: { move: {}, look: { mouse: 'none', stick: false } },
  });
  const css = document.createElement('style');
  css.textContent = '.pl{position:absolute;inset:0;pointer-events:none;font:700 15px/1.35 system-ui,sans-serif;color:#fff}.pl>*{position:absolute;pointer-events:auto;background:#071d3dd9;border-radius:14px;padding:10px 14px}.pl .s{left:50%;top:8px;transform:translateX(-50%);text-align:center;pointer-events:none}.pl .r{left:10px;top:64px;pointer-events:none}.pl .m{left:50%;bottom:12px;transform:translateX(-50%);max-width:min(620px,96%);max-height:62%;overflow:auto}.pl .j{left:50%;top:50%;transform:translate(-50%,-50%);min-width:300px;min-height:300px}.pl button{font:inherit;color:#071733;background:#ffda3a;border:0;border-radius:10px;padding:8px 12px;margin:3px}.pl [hidden]{display:none}';
  const box = document.createElement('div');
  box.className = 'pl';
  box.innerHTML = '<div class="s"></div><div class="r"></div><div class="m" hidden></div><div class="j" hidden></div>';
  root.append(css, box);
  const [status, role, meet, sheet] = box.children, touch = { value: false };
  let panel = null, open = null, frame = null, said = '', busy = false;
  const act = (name, data) => session.act(name, data).catch((e) => void stage.toast(errorText(e.message), { tone: 'warn' }));
  const text = (el, value) => el.textContent !== value && (el.textContent = value);
  const button = (label, fn) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = fn;
    return b;
  };
  function close() {
    panel?.close();
    panel = open = null;
    sheet.hidden = true;
    model.stopWalk();
  }
  function show(type, what, seed, extra = {}) {
    close();
    open = { type, what, ...extra };
    sheet.hidden = false;
    const host = document.createElement('div');
    sheet.replaceChildren(host, button('Leave', () => leave()));
    panel = jobs.openJob(host, {
      type, what, seed, ...extra, act: (n, d) => session.act(n, d), sound, touch: touch.value, calm: false, step: (n) => act('step', { n }),
      done: async (proof) => (await session.act('job', { id: extra.id, proof }).catch((e) => void stage.toast(errorText(e.message))), close()),
    });
  }
  function leave() {
    if (open?.type === 'solo') act('work', { id: -1 });
    if (open?.type === 'watch') act('watch', { eye: 0 });
    close();
  }
  function use(c) {
    if (c.act === 'job') {
      const job = frame.mine.jobs.find((j) => j.id === c.id);
      act('work', { id: c.id });
      show('solo', job.kind, job.seed, { id: job.id });
    } else if (c.act === 'duo') act('duo', { id: c.id, part: c.part });
    else if (c.act === 'fix') act('fix', { v: 0 });
    else if (c.act === 'hatch') act('hatch', { to: c.id });
    else if (c.act === 'button') act('button');
    else if (c.act === 'watch') show('watch', 'cameras', 0), act('watch', { eye: 1 });
    else if (c.act === 'vitals') session.act('read', { what: 'vitals' }).then((r) => stage.toast(r.alive.filter(Boolean).length + ' alive'), () => {});
    else if (c.act === 'ride') act('ride', { id: c.id });
  }
  function meeting(f) {
    const m = f.shared.meet, key = JSON.stringify([f.phase, m, f.mine.i]);
    if (key === said) return;
    said = key;
    const names = { name: model.nameOf, room: (r) => f.deck.rooms[r].name, kit: (k) => KITS[k]?.name }, rows = [];
    const p = (t) => Object.assign(document.createElement('div'), { textContent: t });
    if (f.phase === 'alibi' && f.me.alive) {
      const truth = f.mine.truth ?? { r: 0, w: -1 };
      rows.push(p('Where were you?'), button('The truth: ' + names.room(truth.r), () => act('say', { c: { k: 'alibi', r: truth.r, w: truth.w } })));
      for (const a of f.mine.alibis) if (a.kind !== 'true') rows.push(button(a.kind + ': ' + names.room(a.r), () => act('say', { c: { k: 'alibi', r: a.r, w: a.w } })));
    }
    if (f.phase === 'floor' || f.phase === 'reveal') {
      for (const [i, c] of Object.entries(m.alibis ?? {})) rows.push(p(names.name(Number(i)) + ': ' + sentence(c, names)));
      for (const x of m.strings) rows.push(p('RED STRING  ' + names.name(x.a) + ' <-> ' + names.name(x.b) + ' ' + x.why));
      for (const x of m.log.slice(-5)) rows.push(p('> ' + names.name(x.i) + ': ' + sentence(x.c, names)));
      if (f.phase === 'floor' && f.me.alive) {
        for (const c of f.shared.cast) if (!c.gone && c.i !== f.mine.i) rows.push(button('Accuse ' + names.name(c.i), () => act('say', { c: { k: 'accuse', t: c.i, y: ACCUSE.length - 1 } })), button('Vote ' + names.name(c.i), () => act('vote', { t: c.i })));
        if (m.kind !== 'last') rows.push(button('Skip', () => act('vote', { t: -1 })));
      }
      if (m.result) rows.push(p(m.result.out < 0 ? 'Nobody leaves' : names.name(m.result.out) + ' leaves ' + (m.result.side ?? '')));
    }
    meet.replaceChildren(...rows);
  }
  const flow = () => stage.flow({
    net: session, def: lobby.def, title: { ...{ meta: TITLE.meta }, how: HOW, soloLabel: 'Play with wind-ups', onSolo: () => model.enter(true) },
    results: (r) => ({ title: r.title, subtitle: HOWS[r.how], rows: r.rows.map((x) => ({ ...x, id: x.seat ?? 'bot' + x.i, name: model.nameOf(x.i), color: COLORS[x.color].hex, score: x.pearls })), columns: [{ key: 'side', label: 'Side' }, { key: 'kit', label: 'Kit' }, { key: 'pearls', label: 'Pearls' }], awards: r.awards.map((a) => ({ ...a, player: r.rows.find((x) => x.i === a.i)?.seat ?? undefined })) }),
  });
  return {
    stage, input,
    poll(dt) {
      const p = input.poll(dt), f = frame;
      touch.value = p.device === 'touch';
      const intent = { x: open && p.move.mag < 0.3 ? 0 : p.move.x, y: open && p.move.mag < 0.3 ? 0 : p.move.y, hold: false };
      if (!f || busy) return intent;
      if (open && p.move.mag > 0.5) leave();
      const best = f.choices[0];
      if (best?.hold) intent.hold = p.down('use');
      if (p.pressed('use') && best && !best.hold) use(best);
      if (f.me.tunnel && p.pressed('use')) act('hatch', { to: f.me.hatch });
      if (p.pressed('kill') && f.me.target >= 0) act('kill', { t: f.me.target });
      if (p.pressed('report') && f.body) act('report', { b: f.body.i });
      if (p.pressed('kit')) act('kit', { n: 0 });
      if (p.pressed('kit2')) act('kit', { n: 1 });
      if (p.pressed('dash')) act('dash');
      for (const [key, k] of [['one', 'pressure'], ['two', 'blackout'], ['three', 'kraken'], ['four', 'slam']]) if (p.pressed(key) && !f.me.tunnel) act('sabo', { k });
      if (f.me.tunnel) ['one', 'two', 'three', 'four'].forEach((key, n) => p.pressed(key) && act('hatch', { to: linkedHatches(f.deck, f.plan, f.me.hatch, f.shared.lab.weld)[n] ?? -1 }));
      if (p.tap && !f.choices.length) {
        const to = world.pick(p.tap.x, p.tap.y);
        model.walkTo(to.x, to.y);
      }
      return intent;
    },
    frame(f) {
      frame = f;
      const screen = flow();
      input.enabled(screen === 'play' && !busy);
      box.hidden = screen !== 'play' || busy;
      if (!f) return;
      const best = f.choices[0], s = f.shared, side = SIDES[f.me.side], alarm = s.alarm;
      text(status, `${PHASE[f.phase] ?? ''} ${f.phase === 'tide' ? s.round.tide + '/3' : ''}  ${Math.ceil(f.left)} s  charge ${s.work.charge}%${alarm ? '  ' + SABOTAGES[alarm.kind].name + ' ' + Math.ceil((alarm.until - f.time) / 1000) + ' s' : ''}${s.run ? '  aboard ' + s.run.exits.flatMap((e) => e.aboard).length + '/' + s.run.need : ''}`);
      text(role, `${side ? side.name + ' ' + f.me.kits.map((k) => KITS[k].name).join(' + ') : 'Watching'}${f.me.alive ? '' : ' (ghost, plankton ' + (f.mine.ghost?.motes ?? 0) + ')'}\n${f.guide ? f.guide.kind + ' ' + Math.round(f.guide.meters) + ' m' : ''}${f.me.side === 'lurker' ? '  kill ' + f.me.kill + '  sabotage ' + f.me.sabo : ''}  kit ${f.me.kit}`);
      input.setButton('use', { label: f.me.tunnel ? 'Climb out' : best ? ACT[best.act] : 'Do', disabled: !best && !f.me.tunnel, charge: f.me.hold });
      input.setButton('kill', { visible: f.me.side === 'lurker' && f.me.alive, disabled: f.me.target < 0 || f.me.kill > 0, cooldown: f.me.kill });
      input.setButton('report', { visible: !!f.body });
      input.setButton('kit', { visible: !!KITS[f.me.kits[0]]?.button && f.me.alive, cooldown: f.me.kit });
      meet.hidden = f.screen !== 'meeting';
      if (!meet.hidden) meeting(f);
      if (open && (f.phase !== 'tide' || !f.me.alive)) close();
      for (const c of f.cues) {
        if (c.k === 'duo') show('duo', c.kind, f.mine.duo.seed, { part: c.part });
        if (c.k === 'duoEnd' && open?.type === 'duo') close();
        if (c.k === 'dealt') stage.announce(SIDES[c.side].name, { sub: c.kits.map((k) => KITS[k].card).join('. '), tone: c.side === 'lurker' ? 'bad' : 'good' });
        if (c.k === 'phase' && c.to === 'masks') stage.announce('MASKS OFF. RUN!', { tone: 'bad' });
        if (c.k === 'flood') stage.announce('The sea takes the ' + c.wing + ' wing');
        if (c.k === 'emote') {
          const h = actors.head(c.i), p = h && world.project(h.x, h.height, h.y);
          if (p) stage.bubble(p.x, p.y, '!', { id: 'e' + c.i });
        }
        if (c.k === 'results') progress.round(c.tally, f.mine.i);
      }
      panel?.frame(f);
    },
    cinema(on) {
      busy = on;
      if (on) close();
    },
    loading: (v, label) => stage.loading(v, label), viewport: (v) => (stage.viewport(v), input.viewport(v)), focus: (on) => input.focus(on),
    dispose: () => (close(), input.dispose(), stage.dispose(), box.remove(), css.remove()),
  };
}
