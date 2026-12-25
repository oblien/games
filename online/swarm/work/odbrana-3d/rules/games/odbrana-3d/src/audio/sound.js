// Sound and music. Owner: package "ui". SKELETON: the original files through shared/audio.js, one sound per event.
import { createAudio } from '../../../../shared/audio.js';

const FILES = { bell: 1, coin: 2, hit: 3, swing: 4, swing2: 5, swing3: 6, build: 7, drum: 8, order: 9, wave: 10, boom: 11, ready: 12, alert: 13, chime: 14, tap: 15 };
/** event kind -> [sound, volume] */
const MAP = { build: ['build', 0.9], upgrade: ['chime', 0.8], sell: ['coin', 0.7], fall: ['coin', 0.25], hit: ['hit', 0.2], swing: ['swing', 0.35], boom: ['boom', 0.7], ring: ['bell', 0.4], alarm: ['bell', 0.9], wave: ['wave', 0.9], alert: ['alert', 0.9], ready: ['ready', 0.7], skillready: ['ready', 0.7], order: ['order', 0.4], gatebell: ['bell', 1], boss: ['drum', 1], aid: ['drum', 0.8], delivered: ['chime', 1], purse: ['coin', 1] };

export function createSound() {
  const audio = createAudio({ sounds: Object.fromEntries(Object.entries(FILES).map(([name, n]) => ['od-' + name, { url: './audio/' + String(n).padStart(2, '0') + '.wav' }])), music: { track: { url: './audio/track.mp3', stream: true, volume: 0.5 } } });
  const seen = new Map();
  return {
    audio,
    /** @param {object[]} list battle events of this frame @param {(p:{x:number,y:number}) => number} pan -1 left .. 1 right */
    events(list, pan) {
      const t = performance.now();
      for (const e of list) {
        const row = MAP[e.kind];
        if (!row || t - (seen.get(row[0]) ?? 0) < 60) continue;
        seen.set(row[0], t);
        audio.play('od-' + row[0], { volume: row[1], pan: pan(e) });
      }
    },
    /** sounds of stage.js */
    ui: (name) => audio.play(name === 'tap' ? 'od-tap' : name),
    /** @param {'menu'|'battle'|null} mood @param {number} heat 0..1 */
    music(mood, heat = 0.4) {
      if (!mood) return audio.music.stop(0.8);
      audio.music.play(mood === 'battle' ? 'track' : 'cozy');
      audio.music.intensity(heat);
    },
    dispose: () => audio.dispose(),
  };
}
