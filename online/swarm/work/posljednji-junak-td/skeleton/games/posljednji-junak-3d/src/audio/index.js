// Sound and music. SKELETON, package "ui" replaces it. Reads the ViewState like the picture does.
/** @param {{game: object}} parts */
export function createSound() {
  return {
    /** once per frame, before cues are cleared: plays state.cues, mixes music from state.run, foes nearby, kolos, last hero */
    update(state, dt) {},
    /** reliable events of protocol.js EVENTS */
    event(name, data, state) {},
    /** short interface sounds for stage.js: tap, tick, start, win ... */
    ui(name) {},
    /** ONVO's sound handler */
    enabled(on) {},
    dispose() {},
  };
}
