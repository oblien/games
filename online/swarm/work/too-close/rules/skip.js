// inputs
// Original code. The number above each piece is its line in the captured simulation.js.
import { ControlledTrait, GamepadAxis, GamepadButton, Reach, TransformTrait, axisInput, buttonInput, createQuery, definePlugin, defineRoom, defineTrait, grantPredicted, inputContext, pageAction, readControlled, readGameSeconds, readLocalPlayer, setTrait, teleport } from './engine.js';
import { Quaternion, Vector3 } from 'three/webgpu';
import { O } from './score.js';
import { createCar } from './car.js';

// 724
var B = definePlugin(() => ({
    name: `driving`,
    inputs: {
      throttle: axisInput(-1, 1, {
        keys: { negative: [`KeyS`, `ArrowDown`], positive: [`KeyW`, `ArrowUp`] },
        gamepad: { negative: [GamepadButton.LeftTrigger], positive: [GamepadButton.RightTrigger] },
        displayName: `Drive and brake`,
      }),
      steer: axisInput(-1, 1, {
        keys: { negative: [`KeyA`, `ArrowLeft`], positive: [`KeyD`, `ArrowRight`] },
        gamepad: GamepadAxis.LeftStickX,
        displayName: `Steer`,
      }),
      boost: buttonInput({
        keys: [`ShiftLeft`],
        gamepad: [GamepadButton.South],
        touch: { label: `Boost` },
        displayName: `Boost`,
      }),
      drift: buttonInput({ keys: [`Space`], gamepad: [GamepadButton.West], touch: { label: `Slide` }, displayName: `Drift` }),
      slamLeft: buttonInput({ keys: [`KeyQ`], gamepad: [GamepadButton.LeftShoulder], displayName: `Slam left` }),
      slamRight: buttonInput({ keys: [`KeyE`], gamepad: [GamepadButton.RightShoulder], displayName: `Slam right` }),
      horn: buttonInput({ keys: [`KeyH`], gamepad: [GamepadButton.North], displayName: `Horn` }),
    },
    actions: {
      slam: pageAction({ keys: [], touch: { label: `Slam` } }),
      honk: pageAction({ keys: [], touch: { label: `Horn` } }),
    },
    contexts: {
      car: inputContext({
        priority: 10,
        inputs: [`throttle`, `steer`, `boost`, `drift`, `slamLeft`, `slamRight`, `horn`],
      }),
    },
  }));
// 759
var ec = 0.06;
// 760
var V = defineTrait(
    `stormCar`,
    {
      position: () => new Vector3(),
      velocity: () => new Vector3(),
      yaw: 0,
      yawRate: 0,
      steer: 0,
      mode: 0,
      modeAt: -10,
      boost: 1,
      isBoosting: !1,
      isDrifting: !1,
      loose: 0,
      slamAt: -1,
      slamSide: 0,
      slamLanded: !1,
      shovedAt: -10,
      shovedBy: -1,
      liftAngle: 0,
      liftRadius: 0,
      tumbleTurns: 0,
      flightSeconds: 1,
      rolls: 0,
      leans: 0,
      at: 0,
    },
    {
      predicted: {
        tolerance: {
          position: 0.35,
          velocity: 0.8,
          yaw: 0.03,
          yawRate: 0.1,
          steer: ec,
          modeAt: 0.02,
          boost: ec,
          loose: ec,
          slamAt: 0.02,
          liftAngle: 0.05,
          liftRadius: 0.5,
          flightSeconds: 0.1,
          leans: 0.3,
          at: 0.02,
        },
      },
      reach: Reach.Everyone,
      anyEntity: !0,
    },
  );
// 810
var tc = defineTrait(
    `horn`,
    { honkedAt: -10, hornOffAt: -10, down: 0 },
    { predicted: !0, reach: Reach.Everyone, anyEntity: !0 },
  );
// 815
var nc = createQuery(V, TransformTrait);
// 816
var rc = createQuery(V, O);
// 817
var ic = createQuery(V, O, tc);
// 818
var ac = new Vector3(0, 1, 0);
// 819
var oc = (e, t) => t.setFromAxisAngle(ac, e);
// 820
function sc(e, t, n) {
  t.has(ControlledTrait) ? grantPredicted(e, t, V, n) : setTrait(e, t, V, n);
}
// 823
function cc(e, t) {
  let n = readGameSeconds(e),
    r = { honkedAt: n, hornOffAt: n };
  t.has(ControlledTrait) ? grantPredicted(e, t, tc, r) : setTrait(e, t, tc, r);
}
// 828
function lc(e, t, n) {
  let r = createCar(n.x, n.z, n.yaw);
  (teleport(e, t, { position: r.position.clone(), rotation: oc(n.yaw, new Quaternion()) }), sc(e, t, r));
}
// 832
function uc(e) {
  let t = readLocalPlayer(e);
  if (!t) return;
  let [n] = readControlled(e, t, V);
  return n;
}
// 838
var dc = { listed: !1 };
// 839
var el = { listed: !1 };
// 840
var tl = defineRoom({
    tickRate: 60,
    minTickRate: 60,
    maxPlayers: 12,
    textChat: !1,
    voice: !0,
    kinds: { lobby: dc, quick: el },
    queues: {
      quick: { kind: `quick`, minPlayers: 1, maxGroupSize: 12, waitForFullSeconds: 10, backfill: `manual` },
    },
    play: { own: `lobby` },
    buttons: { quick: { queue: `quick`, label: `Quick play` } },
  });
// 853
var BODIES = [
    { id: `body.wagon`, kind: `body`, name: `Wagon`, model: `wagon` },
    { id: `body.pickup`, kind: `body`, name: `Pickup`, model: `pickup` },
    { id: `body.hatch`, kind: `body`, name: `Hatchback`, model: `hatch` },
  ];

export { B, BODIES, V, cc, el, ic, lc, nc, oc, rc, sc, tc, tl, uc };
