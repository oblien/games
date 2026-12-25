// Sound and music. First version: a few ready-made effects. The world package owns this folder. See docs/PLAN.md.
import { createAudio } from '../../../../shared/audio.js';

const CUES = { hit: 'splat', duck: 'quack', fluff: 'pop', toss: 'slideUp', plop: 'splash', bang: 'explosionSmall', spring: 'boing', grab: 'pickup', prank: 'powerUp', join: 'join', leave: 'leave', emote: 'squeak' };

/** @returns {import('../core/types.js').SoundView} */
export function createSound() {
  const audio = createAudio({});
  return {
    audio,
    update(f) {
      for (const s of f.shots) audio.play('bubble', { pos: s.from });
      if (f.me) audio.listener({ x: f.me.x, y: f.me.y, z: f.me.z, yaw: -f.view.yaw });
    },
    event(name) {
      if (CUES[name]) audio.play(CUES[name]);
    },
    ui: (name) => audio.play({ tap: 'tap', pick: 'confirm', go: 'go', tick: 'tick' }[name] ?? 'tap'),
    enable: (on) => audio.enabled?.(on),
    dispose: () => audio.dispose?.(),
  };
}
