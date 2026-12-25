// Everything you hear. Reads the View. Owned by the world package.
// Baseline: the original clips on the matching events, a song that follows the match. See DESIGN.md 7.4 for the full list.
import { createAudio } from '../../../../shared/audio.js';
import { KIDS } from '../data.js';

const three = (name, ext = 'flac', volume = 0.8) => ({ url: ['', '2', '3'].map((n) => './assets/snd/' + name + n + '.' + ext), volume });
export function createSound() {
  const audio = createAudio({
    music: { menu: 'lounge', match: 'street', results: 'sunny' },
    sounds: {
      boot: three('kick'), perfect: three('perfect'), touch: three('tap', 'flac', 0.6), trap: three('trap', 'flac', 0.6), hop: three('bounce', 'flac', 0.5), robbed: three('steal'), glove: three('save'), mesh: three('net'), iron: three('post'), turf: three('grass', 'flac', 0.5),
      whoosh: { url: './assets/snd/dash.flac', volume: 0.6 }, horn: { url: './assets/snd/goal.flac', volume: 0.7 }, park: { url: './assets/snd/parkAir.flac', volume: 0.35, loop: true, bus: 'ambience' },
      effort: { url: ['', '2', '3', '4'].map((n) => './assets/snd/effort' + n + '.mp3'), volume: 0.6 }, giggle: './assets/snd/giggle.mp3', woohoo: './assets/snd/woohoo.mp3', whoop: './assets/snd/whoop.mp3', aha: './assets/snd/aha.mp3', dismay: './assets/snd/dismay.mp3', frustrated: './assets/snd/frustrated.mp3',
    },
    spatial: { near: 14, far: 60, rolloff: 0.8, width: 0.8 },
    space: 'street',
    preload: ['ui', 'whistle', 'boing'],
  });
  let park = null;
  const loud = { drive: 'boot', volley: 'boot', header: 'boot', bicycle: 'boot', bikebike: 'boot', pass: 'touch', lob: 'boot', flick: 'touch', rainbow: 'touch', juggle: 'touch', jump: 'touch', block: 'trap', bonk: 'boing', scuff: 'touch' };
  return {
    audio,
    /** Sounds of stage.js */
    ui: (name) => audio.play(name),
    /** @param {import('../contract/view.js').Frame} F */
    update({ V }) {
      const ears = V.me ?? V.ball;
      if (ears) audio.listener({ x: ears.x, y: 1, z: ears.z + 4, yaw: 0 });
      audio.music.play(V.screen === 'results' ? 'results' : V.screen === 'play' ? 'match' : 'menu', { intensity: V.screen === 'play' ? 0.35 + (V.clock < 30 ? 0.5 : 0) : 0.2 });
      park ??= audio.play('park');
      for (const e of V.events) {
        const pos = Number.isFinite(e.x) ? { x: e.x, y: e.y ?? 0, z: e.z } : undefined, kid = V.kids.find((k) => k.slot === (e.i ?? e.by)), voice = { detune: kid ? Math.log2(KIDS[kid.kid].pitch) * 1200 : 0 };
        if (e.name === 'ball') { audio.play(loud[e.kind] ?? 'touch', { pos }); if (e.q >= 3) audio.play('perfect', { pos }); }
        else if (e.name === 'leap' || (e.name === 'strike' && !e.mine)) audio.play('effort', voice);
        else if (e.name === 'bounce') audio.play(e.kind === 'net' ? 'mesh' : e.kind === 'fence' ? 'trap' : 'hop', { pos, volume: Math.min(1, e.power / 9) });
        else if (e.name === 'touchdown') audio.play('turf', { pos });
        else if (e.name === 'steal') audio.play('robbed');
        else if (e.name === 'save') audio.play('glove');
        else if (e.name === 'post') audio.play('iron');
        else if (e.name === 'goal') { audio.play('horn'); audio.play(kid?.mine ? 'woohoo' : 'dismay', { ...voice, delay: 0.25 }); }
        else if (e.name === 'whistle') audio.play(e.k === 'end' ? 'whistleEnd' : 'whistle');
        else if (e.name === 'press' && e.button === 'burst') audio.play('whoosh', { volume: 0.5 });
      }
    },
  };
}
