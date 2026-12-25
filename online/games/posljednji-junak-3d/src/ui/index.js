// Screens, HUD and controls. SKELETON on top of shared stage.js and input.js, package "ui" replaces the insides. The interface stays.
import { createStage } from '../../../../shared/stage.js';
import { createInput } from '../../../../shared/input.js';
import { lobby } from '../data/lobby.js';

/**
 * @typedef {Object} UI
 * @property {(dt:number, state:object)=>import('../net/client.js').Intent} poll   reads all devices, once per frame before client.frame
 * @property {(state:object, dt:number)=>void} update      HUD, after client.frame
 * @property {()=>void} refresh                            shared state, players or connection changed
 * @property {(name:string, data:object, state:object)=>void} event   reliable events of protocol.js EVENTS
 * @property {(insets:object)=>void} viewport
 * @property {(active:boolean)=>void} focus
 * @property {()=>void} dispose
 */
/**
 * @param {HTMLElement} root
 * @param {{game:object, net:()=>object, client:object, view:object, sound:object, surface:HTMLElement}} parts  surface = the canvas that receives touches and the mouse
 * @returns {UI}
 */
export function createUI(root, { game, net, view, sound, surface }) {
  const stage = createStage(root, { game, title: 'Posljednji Junak', tagline: 'The Last Hero', skin: 'parchment', vars: { '--st-accent': '#FFD368' }, art: { background: 'scene' }, sound: (name) => sound.ui(name) });
  const input = createInput(surface, {
    layer: stage.layer('world'),
    actions: {
      strike: { keys: ['KeyJ'], mouse: 0, pad: 'RT', button: { slot: 'a', icon: 'sword', label: 'Strike' } },
      parry: { keys: ['KeyK', 'KeyF'], mouse: 2, pad: 'LT', button: { slot: 'b', icon: 'shield', label: 'Parry', hold: true } },
      dash: { keys: ['Space'], pad: 'A', button: { slot: 'c', icon: 'dash', label: 'Dash' } },
      weapon: { keys: ['KeyL', 'KeyQ'], pad: 'RB', button: { slot: 'd', icon: 'aim', label: 'Weapon' } },
      rally: { keys: ['KeyE'], pad: 'X', button: { slot: 'e', icon: 'horn', label: 'Rally', hold: true } },
    },
    axes: { move: {}, aim: {} },
  });
  const line = document.createElement('div');
  line.style.cssText = 'position:absolute;left:50%;bottom:14px;transform:translateX(-50%);font:600 14px sans-serif;color:#fff6ca;text-shadow:0 1px 3px #000';
  stage.layer('hud').append(line);
  let screen = '', rallyAt = 0, linked = false, mouse = false;
  const refresh = () => { if (net()) screen = stage.flow({ net: net(), def: lobby.def, title: { meta: ['1-4 heroes', '15 min road'] } }); };
  return {
    refresh,
    poll(dt, state) {
      const play = screen === 'play' || screen === 'lobby' || screen === 'countdown';
      input.enabled(screen === 'play');
      const f = input.poll(dt), presses = [];
      if (f.device === 'keys' || f.device === 'mouse') mouse = true;
      const me = state.heroes[state.me];
      if (me?.on) { const p = view.project(me.x, me.y, 30); input.aimFrom(p.x, p.y); }
      const look = f.aim && f.aim.mag > 0.1 ? Math.atan2(f.aim.y, f.aim.x) : null;
      for (const name of ['strike', 'parry', 'dash', 'weapon']) if (f.pressed(name)) presses.push({ name, a: name === 'dash' && f.move.mag > 0.2 ? Math.atan2(f.move.y, f.move.x) : look });
      if (f.pressed('rally')) { rallyAt = state.now; linked = false; }
      if (f.down('rally') && !linked && state.now - rallyAt > 250) { linked = true; presses.push({ name: 'link', a: look }); }
      if (f.released('rally') && !linked) presses.push({ name: 'rally', a: look });
      return { x: f.move.x, y: f.move.y, look, held: { guard: f.down('parry'), rally: f.down('rally'), weapon: f.down('weapon') }, presses, active: play && mouse };
    },
    update(state) {
      const me = state.heroes[state.me];
      line.textContent = me?.on && screen === 'play' ? 'Health ' + Math.round(me.hp) + '   Stamina ' + Math.round(me.stamina) + '   Rally ' + Math.round(me.rally) + (state.goal ? '   Wave ' + state.goal.n + '/' + state.goal.of : '') : '';
    },
    event(name, data) { if (name === 'down') stage.toast?.(net().shared?.crew?.[data.slot]?.name + ' is down'); },
    viewport(v) { stage.viewport(v); input.viewport(v); },
    focus(on) { input.focus(on); },
    dispose() { input.dispose(); stage.dispose(); },
  };
}
