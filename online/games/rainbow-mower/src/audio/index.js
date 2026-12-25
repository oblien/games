// Sound and music, derived on every page from the frame and its events. Nothing about sound travels. OWNER: ui.
import { createAudio } from '../../../../shared/audio.js';

export function createSound() {
  const audio = createAudio({ preload: ['ui'] });
  const SIMPLE = { ram: 'crateBreak', clang: 'parry', bale: 'pop', sold: 'coins', pick: 'upgrade', loop: 'whooshBig', looped: 'slideUp', honk: 'honk', boost: 'dash', take: 'pickup', frenzy: 'powerUp', whistle: 'whistleEnd', full: 'warn' };
  return {
    /** Once per frame: engine loops, cut notes from frame.cuts, music intensity, listener. TODO(ui) */
    frame(f) {
      const m = f.mowers[f.view];
      if (m) audio.listener({ x: m.x, y: 6, z: m.z, yaw: 0 });
    },
    /** One call per event of EVENTS in protocol.js. */
    event(e, f) {
      const m = f.mowers[e.slot ?? e.by ?? -1];
      if (SIMPLE[e.type]) audio.play(SIMPLE[e.type], e.me || !m ? {} : { pos: [m.x, 0, m.z] });
    },
    /** Names used by shared/stage.js: tap, ready, start, open, close, tick, go, toast, announce, win, warn ... */
    ui: (name) => audio.play(name),
    enabled: (on) => audio.enabled(on),
    dispose: () => audio.dispose(),
  };
}
