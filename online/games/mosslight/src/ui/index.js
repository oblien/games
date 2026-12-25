// Menus and HUD on top of shared/stage.js. First version: title, clock, ranking, feed and a bell menu for single events.
// The play package builds the real one: gathering, board, call, podium, picks, ceremony, results, journal, map, profile.
import { createStage } from '../../../../shared/stage.js';
import { STRINGS, fill } from './strings.js';
import { EVENTS, DECK, MAYOR, SPLASHERS } from '../core/content.js';
import { SITES } from '../core/sites.js';

/** @returns {import('../core/types.js').UiView} */
export function createUi({ root, game, session, sound, defs }) {
  const stage = createStage(root, { game, title: STRINGS.title, tagline: STRINGS.tagline, skin: 'soft', art: { background: 'scene' }, strings: { solo: 'Explore the island' }, sound: (n) => sound.ui(n), vars: { '--st-accent': '#ffb52e' } });
  let begun = false, phase = '', bell = null;
  const start = () => ((begun = true), stage.play());
  function ringBell(open) {
    bell?.remove();
    bell = null;
    if (!open) return;
    bell = document.createElement('div');
    bell.dataset.ui = '';
    bell.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;pointer-events:auto';
    const button = (label, fn) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.style.cssText = 'padding:12px 16px;border:0;border-radius:18px;background:#102a31;color:#fff5d9;font:800 16px ui-rounded,system-ui';
      b.onclick = () => fn().catch((e) => stage.toast(e.message));
      bell.append(b);
    };
    button(STRINGS.start, () => session.act('start', {}));
    for (const id of DECK) if (defs[id]) button(EVENTS[id].name, () => session.act('ring', { event: id }));
    stage.hud.add('bell', bell, 'top');
  }
  return {
    stage,
    layer: stage.layer('world'),
    blocked: () => !begun && game.snapshot.connection === 'solo',
    viewport: (v) => stage.viewport(v),
    loading: (ratio, label) => stage.loading(ratio >= 1 ? null : ratio, label, { tips: STRINGS.loading }),
    update(f) {
      if (game.snapshot.connection === 'solo' && !begun) stage.title({ onSolo: start, meta: ['1-8 players', '10 min'] });
      else if (stage.screen === 'title' || !begun) start();
      const fest = f.fest;
      if (!fest) return;
      if (fest.phase !== phase) {
        phase = fest.phase;
        ringBell(phase === 'free');
        if (phase === 'call') stage.announce(EVENTS[fest.next].name, { sub: EVENTS[fest.next].goal, ms: 3200 });
        if (phase === 'home' && fest.last) stage.announce(session.name(fest.last.rows.find((r) => r.place === 1)?.i ?? fest.last.rows[0].i) + ' wins!', { ms: 4000 });
      }
      const left = fest.t1 ? (fest.t1 - f.now) / 1000 : null, count = phase === 'call' && left <= 3 ? Math.ceil(left) : null;
      stage.countdown(count > 0 ? count : null);
      stage.hud.timer(f.hud.seconds ?? (left > 0 ? left : null));
      stage.banner(f.hud.goal ?? (phase === 'call' ? SITES[EVENTS[fest.next]?.site]?.name : null));
      stage.hud.score(f.hud.list ? { list: f.hud.list.map((r) => ({ id: r.i, name: session.name(r.i), color: session.actor(r.i)?.color, score: r.score, me: r.i === f.slot, dead: r.dead })) } : null);
      stage.hud.bar('tank', f.st ? { value: f.st.tank, max: SPLASHERS[f.st.gun].tank, icon: 'drop' } : null);
      stage.hud.vignette(f.hud.edge ? 0.6 : 0, f.hud.edge === 'danger' ? '#ff3b30' : '#ffd21f');
    },
    event(name, args) {
      const who = (i) => ({ name: session.name(i), color: session.actor(i)?.color });
      if (name === 'duck') stage.feed({ left: who(args[0]), icon: 'swap', right: who(args[1]) });
      if (name === 'bang') stage.announce(session.name(args[0]) + ' is out!', { ms: 1500, tone: 'warn' });
      if (name === 'mayor') stage.toast(fill(MAYOR[args[0]], { a: session.name(args[1]) }));
    },
    dispose: () => stage.dispose(),
  };
}
