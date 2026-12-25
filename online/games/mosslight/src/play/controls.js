// Buttons to intent. Keyboard + mouse, touch and gamepad come from shared/input.js.
// First version: walk, look, jump, glide, wings, splash, grab, prank, car and dragon steering.
// The play package adds the island activities of the old main.js (use(), building, travel, fishing) and touch aim.
import { createInput } from '../../../../shared/input.js';
import { takeOff, fold, dash } from '../rules/sky.js';
import { flap, rush } from '../rules/dragon-flight.js';
import { onDragon } from '../rules/dragon-lands.js';
import { NOBODY } from '../core/protocol.js';

const { sin, cos, hypot, atan2 } = Math;

/** @param {{canvas:HTMLCanvasElement, layer?:HTMLElement, session:any, rig:any}} o */
export function createControls({ canvas, layer, session, rig }) {
  const input = createInput(canvas, {
    layer,
    actions: {
      jump: { keys: ['Space'], pad: 'A', button: { slot: 'b', icon: 'jump', label: 'Jump', hold: true } },
      fire: { keys: ['KeyE'], mouse: 0, pad: 'RT', button: { slot: 'a', icon: 'heal', label: 'Splash', hold: true } },
      grab: { keys: ['KeyF'], pad: 'X', button: { slot: 'd', icon: 'grab', label: 'Grab', visible: false } },
      prank: { keys: ['KeyQ'], mouse: 2, pad: 'RB', button: { slot: 'c', icon: 'star', label: 'Prank', visible: false } },
      down: { keys: ['ShiftLeft', 'ShiftRight'], pad: 'LB', button: { slot: 'e', icon: 'down', label: 'Down', visible: false } },
      fly: { keys: ['KeyG'], pad: 'Y', button: { slot: 'f', icon: 'wing', label: 'Wings' } },
      dash: { keys: ['KeyR'], pad: 'B', button: { slot: 'g', icon: 'dash', label: 'Dash', visible: false } },
    },
    axes: { move: {}, look: { mouse: 'lock' } },
  });
  let last = 0; // when the pistol was used, the body keeps facing the aim for a moment

  /** @returns {import('../core/types.js').Intent} */
  function read(dt, free) {
    const f = input.poll(dt), p = session.self.body, { frame } = session, st = frame.st;
    rig.look(f.look.dx, f.look.dy); // yaw grows to the right here (yaw 0 looks to -z), unlike three.js
    const want = { x: 0, z: 0 };
    if (!free || !st) return want;
    const { yaw, pitch } = rig, mx = f.move.x, mz = f.move.y;
    want.x = mx * cos(yaw) - mz * sin(yaw);
    want.z = mz * cos(yaw) + mx * sin(yaw);
    want.jump = f.pressed('jump');
    want.hold = f.down('jump');
    want.up = (f.down('jump') ? 1 : 0) - (f.down('down') ? 1 : 0);
    // Aim from the muzzle at the point in the middle of the screen, 24 m ahead.
    const far = 24, tilt = -pitch + 0.09;
    want.aim = yaw;
    want.pitch = atan2(sin(tilt) * far + (rig.y + 1.6 - (p.y + 1.34)) * 0.3, cos(tilt) * far);
    const playing = frame.fest?.phase === 'play' && frame.event?.who.includes(frame.slot);
    p.armed = playing || p.pistol;
    if (p.vehicle >= 0) Object.assign(want, { gas: -mz, wheel: mx, brake: f.down('jump'), cruise: false });
    const near = frame.actors.find((a) => !a.me && a.st.form === 'duck' && a.st.holder === NOBODY && hypot(a.x - p.x, a.z - p.z) < 1.9);
    const hands = st.carry > 0;
    want.grab = f.pressed('grab') || ((near || hands) && f.pressed('fire'));
    want.fire = f.down('fire') && !near && !hands && !!p.armed;
    want.prank = f.pressed('prank') && st.prank > 0;
    if (want.fire) last = frame.clock;
    if (frame.clock - last < 0.6 && last) want.yaw = yaw;
    if (f.pressed('fly') && p.vehicle < 0 && !(st.lock & 4)) {
      if (onDragon(p)) flap(p);
      else if (p.flying) fold(p);
      else {
        takeOff(p);
        p.yaw = yaw;
      }
    }
    if (f.pressed('dash')) onDragon(p) ? rush(p) : dash(p);
    if (p.flying && p.boost > 0 && !want.x && !want.z) Object.assign(want, { x: sin(yaw), z: -cos(yaw) });
    input.setButton('grab', { visible: !!(near || hands), label: hands ? 'Throw' : 'Grab', glow: true });
    input.setButton('prank', { visible: st.prank > 0, glow: true });
    input.setButton('down', { visible: !!p.flying });
    input.setButton('dash', { visible: !!p.flying, cooldown: p.cooldown });
    input.setButton('fire', { charge: st.tank / 14 });
    return want;
  }
  return { input, read, viewport: (v) => input.viewport(v), focus: (on) => input.focus(on), look: (x, y) => ((rig.invert.x = x), (rig.invert.y = y)), dispose: () => input.dispose?.() };
}
