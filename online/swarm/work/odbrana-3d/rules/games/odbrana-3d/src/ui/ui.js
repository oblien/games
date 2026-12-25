// HUD, screens and everything the player taps. Owner: package "ui". SKELETON: title, lobby and results from the shared stage, plain buttons for the battle.
// The interface to main.js is final: createUi(root, { game, match, board, sound }) -> { stage, menus(), frame(ms), events(list), say(...), cover(), viewport(view), focus(on), dispose(), select }
import { createStage } from '../../../../shared/stage.js';
import { createInput } from '../../../../shared/input.js';
import { BARN, BUILDINGS, HEROES, PRANKS, VILLAGES } from '../sim/data.js';
import { blocked, levelCap, price } from '../sim/forts.js';
import { barnBlocked, barnPrice } from '../sim/barn.js';

export function createUi(root, { game, match, board, sound }) {
  const stage = createStage(root, { game, title: 'Odbrana', tagline: 'Two villages, one river, nobody apologises', skin: 'parchment', art: { background: 'scene' }, sound: (n) => sound.ui(n) });
  const input = createInput(board.element, { layer: stage.layer('world'), axes: { look: {} }, actions: { shove: { keys: ['Space'] }, skill: { keys: ['KeyQ'] }, prank: { keys: ['KeyE'] } } });
  const bar = document.createElement('div');
  bar.className = 'od-bar';
  stage.layer('hud').append(bar);
  /** @type {import('../view/board.js').Select} what board.paint() highlights */
  const select = { pad: -1, order: null, aim: null, variant: -1, hover: -1 };
  let screen = '', shown = '';
  const tell = (error) => stage.toast(error?.message ?? String(error), { icon: 'warn', tone: 'warn' });
  const act = (...a) => match.act(...a).catch(tell);

  function menus() {
    screen = stage.flow({ net: match.net, def: match.room.def, title: { meta: ['1-8 players', '6 minutes'], how: [{ icon: 'hammer', title: 'Build', text: 'Tap a pad on your road.' }, { icon: 'heart', title: 'Steal sheep', text: 'Tap a sheep, your hero runs.' }] }, results: (r) => ({ ...r, columns: [{ key: 'score', label: 'Points' }, { key: 'kills', label: 'Straw' }] }) });
    input.enabled(screen === 'play');
  }
  /** Buttons for the current selection. Rebuilt only when the text changes */
  function buttons() {
    const b = match.battle, me = match.slot, list = [];
    if (screen === 'play' && b && me && !b.over) {
      const base = b.bases[select.pad];
      if (select.pad >= 0 && !base) BUILDINGS.forEach((t, v) => list.push([t.name + ' ' + price(b, me, v), () => act('build', select.pad, v), !!blocked(b, me, v) || me.gold < price(b, me, v)]));
      if (base && base.side === me.side) {
        if (base.level < levelCap(b)) for (const fork of base.level === 2 ? [0, 1] : [0]) list.push([(base.level === 2 ? BUILDINGS[base.variant].forks[fork].name : 'Level ' + (base.level + 1)) + ' ' + price(b, me, base.variant, base.level), () => act('raise', base.index, fork), me.gold < price(b, me, base.variant, base.level)]);
        list.push(['Cheer', () => act('cheer', base.index), me.cheer > 0]);
        if (base.owner === me.index) list.push(['Sell', () => act('sell', base.index)]);
      }
      if (select.pad < 0) {
        const u = me.unit, p = [Math.round(u.x), Math.round(u.y)];
        list.push([HEROES[me.hero].skill + (me.skill > 0 ? ' ' + Math.ceil(me.skill) : ''), () => act('skill', ...p), me.skill > 0]);
        list.push([(me.carry ? 'Throw' : 'Shove') + (me.shove > 0 ? ' ' + Math.ceil(me.shove) : ''), () => act('shove', p[0] + (me.side ? -60 : 60), p[1]), me.shove > 0]);
        list.push(['Rockfall', () => (select.order = 'slide'), b.sides[me.side].slide > 0], ['Recruits', () => (select.order = 'aid'), b.sides[me.side].aid > 0]);
        list.push([me.card < 0 ? 'Prank ' + Math.floor(me.spite * 100) + '%' : PRANKS[me.card].name, () => act('prank'), me.card < 0]);
        if (b.duel) BARN.forEach((x, i) => !barnBlocked(b, me, i) && list.push([x.name + ' ' + barnPrice(b, i), () => act('buy', i), me.gold < barnPrice(b, i)]));
        else list.push(['Next wave', () => act('send'), !b.callable]);
      }
    }
    const key = list.map((x) => x[0] + (x[2] ? '-' : '+')).join('|');
    if (key === shown) return;
    shown = key;
    bar.replaceChildren(...list.map(([label, fn, off]) => Object.assign(document.createElement('button'), { textContent: label, disabled: !!off, onclick: fn })));
  }
  function tap(p) {
    const me = match.slot, b = match.battle;
    if (!b || !me) return;
    const at = board.world(p);
    if (select.order) {
      act(select.order, Math.max(0, at.x), Math.max(0, at.y));
      select.order = null;
      return;
    }
    const hit = board.pick(p).find((x) => x.kind !== 'purse' && x.kind !== 'hero' && (x.kind !== 'sheep' || b.duel));
    if (hit?.kind === 'sheep') return void act('grab', hit.id);
    if (hit && b.field.sites[hit.id].side === me.side) return void (select.pad = select.pad === hit.id ? -1 : hit.id);
    if (select.pad >= 0) return void (select.pad = -1);
    act('move', Math.max(0, at.x), Math.max(0, at.y));
  }
  return {
    stage,
    select,
    /** redraw the menus: match.onChange */
    menus,
    get screen() {
      return screen;
    },
    frame(ms) {
      const f = input.poll(ms / 1000), b = match.battle, me = match.slot;
      if (f.tap && screen === 'play') tap(f.tap);
      if (screen !== 'play' || !b) return buttons();
      if (f.zoom !== 1 || f.look.px || f.look.py) board.look(board.view.zoom * (f.zoom || 1), board.view.x + f.look.px, board.view.y + f.look.py);
      if (me && f.pressed('skill')) act('skill', me.unit.x, me.unit.y);
      if (me && f.pressed('prank')) act('prank');
      stage.hud.timer(b.countdown, { warnAt: 5, label: b.warmup ? 'Build' : 'Wave ' + b.wave + '/' + b.waves });
      if (b.duel) stage.hud.score({ teams: [match.side, 1 - match.side].map((side) => ({ name: VILLAGES[side].name, color: VILLAGES[side].color, score: b.points(side), me: side === match.side })) });
      else stage.hud.counter('hearts', { value: b.sides[0].hearts, icon: 'heart', at: 'top-right' });
      if (me) stage.hud.counter('gold', { value: Math.floor(me.gold), icon: 'coin', at: 'top-left' });
      buttons();
    },
    events(list) {
      for (const e of list) {
        if (e.kind === 'wave') stage.announce('Wave ' + e.value);
        if (e.kind === 'stolen') stage.toast(match.nameOf(e.slot) + ' steals a sheep!', { icon: 'warn', tone: e.side === match.side ? 'bad' : 'good' });
      }
    },
    /** a shout, ping or bond wish of a player: slot, kind (SAY), value, map x, y */
    say() {},
    /** CSS px of the map that the HUD covers right now, without ONVO's insets. Keep it stable during a battle: every change moves the camera */
    cover: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    viewport(view) {
      stage.viewport(view);
      input.viewport(view);
    },
    focus: (on) => input.focus(on),
    dispose() {
      input.dispose();
      stage.dispose();
    },
  };
}
