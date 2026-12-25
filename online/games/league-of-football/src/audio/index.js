// Sounds and music from events and frames. Skeleton: originals and ready sounds. Owner: interface.
import { createAudio } from '../../../../shared/audio.js';

export function createSound() {
  const a = './assets/audio/', audio = createAudio({
    music: { menu: a + 'menu.mp3', match: { url: a + 'match.mp3', volume: 0.7 } },
    sounds: { shoot: a + 'kick_power.mp3', pass: a + 'pass_crisp.mp3', tackle: a + 'tackle_hit.mp3', cheer: a + 'goal_cheer.mp3', cage: a + 'cage_impact.mp3', crowd: { url: a + 'stadium_crowd.mp3', loop: true, volume: 0.35, bus: 'ambience' }, boom: 'explosionBig', postHit: 'post', charge: 'chargeUp' },
    preload: ['ui', 'match'], space: 'arena',
  });
  let crowd = null;
  return {
    audio,
    ui: (name) => audio.play(name),
    frame(dt, frame, screen) {
      audio.music.play(screen === 'play' ? 'match' : 'menu', { fade: 1.2 });
      crowd ??= audio.play('crowd');
      const me = frame.bodies[frame.me] ?? frame.ball;
      if (me) audio.listener({ x: me.x, y: 1.6, z: me.z, yaw: frame.team ? 0 : Math.PI });
    },
    event(name, d) {
      const pos = d.p;
      if (name === 'kick') audio.play(d.k === 'pass' || d.k === 'lob' ? 'pass' : 'shoot', { pos });
      if (name === 'charge' && d.c) audio.play('charge', { detune: d.c * 200 });
      if (name === 'steal' || name === 'clash') audio.play('tackle', { pos });
      if (name === 'post') audio.play('postHit', { pos });
      if (name === 'wall') audio.play('cage', { pos, volume: Math.min(1, d.v / 20) });
      if (name === 'overload') audio.play('boom', { pos });
      if (name === 'goal') audio.play('cheer');
      if (name === 'whistle') audio.play('whistle');
    },
    enabled: audio.enabled,
    dispose: audio.dispose,
  };
}
