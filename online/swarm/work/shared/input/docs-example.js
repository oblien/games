import { createStage } from '/home/games/online/shared/stage.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)); let yaw = 0, pitch = 0, dashSecondsLeft = 3, stage; const did = [];
const net = { handlers: { change() {} }, sendInput: (v) => (did.sent = v), press: (n) => did.push('press ' + n), dispose() {} };
const startDrawing = () => did.push('draw'), lowerBow = () => did.push('lower'), loose = () => did.push('loose');
import { createInput, toWorld } from '/home/games/online/shared/input.js';   // from games/<id>/src/

function example(root, game) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  root.append(canvas);

  const input = createInput(canvas, {
    layer: stage.layer('world'),        // optional: under the menus of stage.js and in its skin
    actions: {
      jump:   { keys: ['Space'],   pad: 'A',  button: { slot: 'a', icon: 'jump', label: 'Jump' } },
      dash:   { keys: ['KeyE'],    pad: 'B',  button: { slot: 'b', icon: 'dash', label: 'Dash' } },
      shoot:  { mouse: 0,          pad: 'RT', button: { slot: 'c', icon: 'bow', label: 'Draw', hold: true } },
      sprint: { keys: ['Shift'],   pad: 'L3' },
    },
    axes: {
      move: { ring: 'sprint' },         // WASD + arrows, left stick. Pushing the stick to its rim holds "sprint"
      look: { mouse: 'lock' },          // or 'drag' (default) or 'none'
    },
  });

  function frame(dt) {                  // once per rendered frame
    const f = input.poll(dt);
    yaw -= f.look.dx;                   // three.js signs, sensitivity and ONVO inversion are already applied
    pitch = clamp(pitch - f.look.dy, -1.2, 1.2);
    const dir = toWorld(f.move, yaw);   // { x, z } on the ground, relative to the camera
    net.sendInput({ x: dir.x, z: dir.z, yaw, run: f.down('sprint') });
    if (f.pressed('jump')) net.press('jump');
    if (f.pressed('shoot')) startDrawing();
    if (f.released('shoot')) f.cancelled('shoot') ? lowerBow() : loose();
    input.setButton('dash', { cooldown: dashSecondsLeft });
  }

  window.T = { frames: 0, input, hud: stage.layer("world"), did, frame, canvas, look: () => [yaw, pitch] };
  return {
    ...net.handlers,
    viewport(view) { stage.viewport(view); input.viewport(view); },   // required: keeps the controls out of the ONVO bar and the notch
    focus: (active) => input.focus(active),                           // required: lets go of everything when a panel opens
    look: (x, y) => input.lookSign(x, y),                             // only for games with a camera
    dispose() { input.dispose(); stage.dispose(); net.dispose(); },
  };
}

export function mount(root) {
  const game = { snapshot: { connection: 'solo', self: 'a', host: 'a', players: ['a'], seats: ['a'], session: 's' }, player: { id: 'a', displayName: 'Mina' }, players: [], onConnectionChanged: () => () => {}, onPlayersChanged: () => () => {} };
  stage = createStage(root, { game, title: 'Demo', skin: 'glass', auto: false });
  const handlers = example(root, game); T.handlers = handlers;
  handlers.viewport({ width: innerWidth, height: innerHeight, insets: { top: 56, right: 0, bottom: 21, left: 0 } });
  const step = () => { T.frames++; T.frame(0.016); requestAnimationFrame(step); }; step(); return handlers;
}