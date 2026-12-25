// UI. Sound and music. SKELETON: the original melody and a few of the original recordings by event.
// docs/PLAN.md section 8 has the table event -> sound and the music plan.
import { createAudio } from '../../../../shared/audio.js';

/** @param {{muted?:boolean}} [options] */
export function createSound() {
  const wav = (n) => './assets/sfx/wav-' + String(n).padStart(2, '0') + '.wav';
  const audio = createAudio({
    music: { valley: { url: './assets/music/valley.mp3', volume: 0.7, stream: true } },
    sounds: { bleat: { url: wav(1), volume: 0.7 } },
    preload: ['ui'],
    space: 'open',
  });
  return {
    audio,
    ui: (name) => audio.play(name),
    /** @param {string} name one of EVENTS @param {any} data @param {import('../net/client.js').View} view */
    event(name, data, view) {
      if (name === 'grab' && data.a !== undefined) audio.play('bleat', { pos: view.me ? [view.me.x, 0, view.me.z] : undefined });
    },
    /** Every frame: listener, music intensity, loops of water, wind and fire */
    update(view, dt) {
      if (view.me) audio.listener({ x: view.me.x, y: 1, z: view.me.z, yaw: 0 });
    },
    enabled: (on) => audio.enabled(on),
  };
}
