// Glue between net.js, the model and my own clerk. main.js uses it like this:
//   const client = createClient();  const net = createNet(game, gameRules(client.hooks));  client.attach(net);
//   per frame: client.update(dt, controls)   then the views   then nothing else, inputs are sent from here
import { createModel } from './model.js';
import { createSelf } from './self.js';
import { createHands } from './hands.js';

export function createClient() {
  const model = createModel(), self = createSelf(model);
  let net = null, clock = 0;
  const hands = createHands({ model, self, press: (name, data) => net?.press(name, data) });
  const people = () => net && model.setPeople(net.players, net.me?.index);
  return {
    model, self, hands,
    hooks: {
      onSnapshot: (text, info) => model.feed(text, info),
      onShared: (shared) => (model.share(shared), people()),
      onEvent: (name, data, info) => model.event(name, data, info?.time ?? 0),
      onPlayers: people,
    },
    attach(n) {
      net = n;
      model.share(net.shared);
      people();
    },
    /** @param {Controls} c */
    update(dt, c) {
      clock += dt * 1000;
      model.tick(net ? net.time() : clock, net ? net.delay : 0);
      self.update(dt, c.move);
      hands.update(dt, c);
      model.flush();
      if (model.me) net?.sendInput(self.input(hands.grabbing));
    },
  };
}
/**
 * @typedef {object} Controls made by ui/controls.js once per frame
 * @property {{x:number,z:number}} move direction in the world, length up to 1
 * @property {boolean} grab held @property {boolean} cancelled focus was lost while held
 * @property {boolean} shove pressed now @property {boolean} slap pressed now @property {number} call index in CALLS or -1 @property {number} emote index or -1
 */
