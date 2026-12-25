// node build.mjs --dev ui      Owned by ui.
//   __demo.open({ phase, mode, map, clerks, names: 'long', guest: true })     __demo.title()     __demo.final('week' | 'rival' | 'month')     __demo.shut()     __demo.locker()     __demo.play('say', {...})
import { createStage } from '../../../../shared/stage.js';
import { mountDemo } from './harness.js';
import { STAGE } from '../ui/look.js';
import { createControls } from '../ui/controls.js';
import { createSounds } from '../ui/audio.js';
import { createUi } from '../ui/index.js';

const LONG = ['Maximiliane-Rose', 'Bartholomew III.', 'WWWWWWWWWWWWWWWW', 'Jo', 'Prinzessin Lilli', 'xX_ClerkSlayer_X', 'Annegret Schmidt', 'Tim der Grosse 9'];

export const mount = (root, game) => {
  let live = null, last = null;
  const demoPage = mountDemo(root, game, {
    ui(o) {
      const sounds = createSounds(o), stage = createStage(root, { ...STAGE, sound: sounds.ui }), controls = createControls({ canvas: o.scene3.gfx.canvas, stage, ...o });
      const ui = createUi({ ...o, stage, controls, sounds, client: null });
      live = { ui, stage, controls, sounds, ...o };
      if (last) stage.viewport(last), controls.input.viewport(last);
      return {
        update(dt) {
          controls.poll(dt), ui.update(dt), sounds.update(dt);
        },
        viewport: (v) => ((last = v), stage.viewport(v), controls.input.viewport(v)), focus: (a) => controls.input.focus(a),
        dispose: () => (ui.dispose(), controls.input.dispose(), sounds.dispose(), stage.dispose()),
      };
    },
  }, { map: 'corner-shop', clerks: 4 });
  const { open } = window.__demo, api = window.__demo;
  for (const k of ['ui', 'stage', 'controls', 'sounds']) Object.defineProperty(api, k, { get: () => live[k], configurable: true });
  Object.assign(api, {
    open(o = {}) {
      open(o);
      const { demo } = api;
      if (o.names === 'long') demo.players.forEach((p, i) => (p.name = LONG[i]));
      if (o.guest) demo.net.isHost = false, (demo.players[1].isHost = true);
      else demo.players[0].isHost = true;
      if (o.countdown) demo.S.lobby.phase = 'countdown', (demo.S.lobby.startsAt = demo.net.time() + 3500);
      if (o.watch) demo.model.setPeople = () => (demo.model.meId = -1);
      return true;
    },
    title() {
      api.open({ map: 'break-room', phase: 'break', clerks: 1 });
      api.demo.net.phase = 'solo';
    },
    /** Last page of a match */
    final(kind = 'week', o = {}) {
      api.open({ phase: 'results', mode: kind === 'week' ? 'team' : kind, ...o });
      const { demo } = api, r = { ...demo.result, final: true };
      if (kind === 'week') Object.assign(r, { title: 'SUPERVISOR', sub: '11 of 18 stars this week', week: [2, 3, 1, 2, 1, 2], stars: 2, missing: 0, lines: [['MON Corner Shop', '2 stars'], ['TUE Big Box', '3 stars'], ['WED The Hatch', '1 star'], ['THU Deep Freeze', '2 stars'], ['FRI The Ferry', '1 star'], ['SAT Night Shift', '2 stars']] });
      if (kind === 'rival') Object.assign(r, { title: "HENRIETTA'S OWNS THE STREET", sub: '2 : 1 days', winner: 0, totals: [2, 1], stars: 0, lines: [["Henrietta's", '2 days'], ["Foxley's", '1 day']] });
      if (kind === 'month') Object.assign(r, { title: 'MIA IS CLERK OF THE MONTH', stars: 0, missing: 0, lines: [['Shoppers served', '31'], ['The store made', '$1,240'], ['Lead over second place', '$70']] });
      demo.S.round.result = r;
      Object.assign(demo.S.lobby, { phase: 'results', results: r, endsAt: demo.net.time() + 25000, votes: { 'seat-1': true } });
    },
    shut() {
      api.open({ phase: 'results' });
      Object.assign(api.demo.result, { title: 'CLOSED BY CUSTOMER REQUEST', stars: 0, shut: true, missing: 0 });
    },
    locker: () => live.ui.parts.locker.show(), rules: () => live.ui.parts.room.rules.show(), settings: () => live.ui.openSettings(),
  });
  return demoPage;
};
