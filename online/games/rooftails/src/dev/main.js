// Workshop: the pretend match instead of the network. build.mjs writes a small entry file that imports only the parts you asked for,
// so a half finished file of another package cannot stop your build. See tools/shot.mjs.
// window.__dev.set({ world, role, phase, x, z, yaw, pitch, kind, ... }) and window.__dev.play(n) drive it, see feed.js.
import { createFeed } from './feed.js';

/** @param {{worlds:Record<string, any>, createView:Function, createUI?:Function, createSound?:Function, options?:any}} parts */
export const workshop = ({ worlds, createView, createUI, createSound, options = {} }) =>
  function mount(root, game) {
    const names = Object.keys(worlds), about = { game, worlds, playable: names, defaultWorld: options.world ?? names[0] }, feed = createFeed({ worlds, world: names[0], ...options });
    const net = { phase: 'solo', isHost: true, players: [], me: { index: 0, id: 'me' }, act: async () => null, press() {}, stats: {}, rtt: 0 };
    const client = { act: net.act, press() {}, setLooks() {}, setTaunt() {}, debug: () => ({}) };
    const sound = createSound?.(about) ?? { update() {}, ui() {}, focus() {}, enabled() {}, volumes() {} };
    const idle = { move: { x: 0, y: 0, mag: 0 }, look: { dx: 0, dy: 0 }, taunt: -1, say: -1 };
    let ui = null, last;
    window.__dev = { feed, set: feed.set, play: feed.play, frame: () => last, ready: false, freeze: false };
    const view = createView(root, {
      ...about,
      onProgress: (share, label) => ui?.loading(share, label),
      onReady: (key) => {
        ui?.ready(key);
        window.__dev.ready = true;
      },
    });
    ui = createUI?.(root, { ...about, net, client, view, sound }) ?? null;
    Object.assign(window.__dev, { view, ui, sound });
    view.start((dt) => {
      if (window.__dev.freeze && last) return { ...last, events: [], dt };
      last = feed.update(dt, ui ? ui.controls(dt) : idle, { portrait: view.portrait });
      ui?.update(last);
      sound.update(last);
      return last;
    });
    return {
      ...view.handlers,
      viewport(v) {
        view.viewport(v);
        ui?.viewport(v);
      },
      focus(active) {
        ui?.focus(active);
        view.focus(active);
        sound.focus(active);
      },
      sound: (on) => sound.enabled(on),
    };
  };
