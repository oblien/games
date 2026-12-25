// Sounds, music and the babbling loudspeaker. Listens to the facts of the model, nobody else has to call it.
import { createAudio } from '../../../../shared/audio.js';
import { songs } from '../../../../shared/music-engine.js';
import { NPC } from '../data/people.js';
import { PHASE } from '../protocol.js';
import { babble } from './logic.js';
import { SOUNDS, UI_SOUNDS, cues, musicFor } from './soundmap.js';

/** Mr. Crumb walks to his own tune: the chase song at walking pace, tuba first. */
const crumb = () => {
  const s = structuredClone(songs.chaos);
  Object.assign(s, { name: 'Here comes Mr. Crumb', bpm: 88 });
  for (const t of s.tracks) {
    if (t.inst === 'tuba') delete t.on, (t.vol = 9);
    else if (t.inst === 'clarinet') t.vol = 1;
    else if (t.copy === 'lead' && t.inst === 'pizz') t.vol = -1;
  }
  return s;
};
const VOWELS = ['a', 'e', 'i', 'o', 'u'];

/** Plays model facts. @param {{model:any, scene3:any}} o */
export function createSounds({ model, scene3 }) {
  const voice = Object.fromEntries(VOWELS.map((v) => ['say' + v, {
    // A person behind a cheap grille: buzz, vowel, narrow band, a little dirt.
    level: -19, gap: 0.02, max: 6, bus: 'ambience', drive: 0.35,
    layers: [{ wave: 'saw', freq: [205, 188, 0.1], vowel: v, bandpass: 1500, q: 0.7, attack: 0.012, hold: 0.045, decay: 0.05 }, { wave: 'noise', bandpass: 2300, q: 1.2, attack: 0.002, decay: 0.022, volume: 0.35 }],
  }]));
  const audio = createAudio({
    sounds: { ...SOUNDS, ...voice, ...UI_SOUNDS, crackle: { level: -30, bus: 'ambience', layers: [{ wave: 'dust', freq: 90, bandpass: 2600, q: 1, hold: 0.35, decay: 0.1 }] } },
    music: {
      title: { url: './assets/snd/bgm.mp3', volume: 0.42 }, break: 'lounge', shop: 'lounge', arcade: 'chaos', ice: 'reef', sea: 'island', night: 'nightmarket', street: 'street', month: 'sunny', results: 'cozy', crumb: { song: crumb() },
    },
    preload: ['tap', 'grab', 'thud', 'pop', 'shove', 'slap', 'whoosh', 'beep', 'chime', ...Object.keys(voice)],
    spatial: { near: 5, far: 30, rolloff: 1, width: 0.7 }, volumes: { music: 0.62, sfx: 0.9, ambience: 1 }, space: 'room',
  });
  let settings = { sfx: 1, voice: 1, music: 0.8 }, screen = 'title', bossSince = 0, tempo = 1, slow = 0;
  const off = [
    model.on('*', (d, late, name) => {
      if (late > 400) return;
      const list = cues(name, d, { me: model.meId, team: model.people.get(model.meId)?.team ?? 0 });
      for (const c of list) audio.play(c.s, { volume: c.v ?? 1, rate: c.r ?? 1, detune: c.d ?? 0, delay: c.wait ?? 0, pos: c.near || c.x === undefined ? undefined : { x: c.x, y: 1, z: c.z } });
    }),
  ];
  return {
    audio,
    /** Interface sounds by name, also handed to shared/stage.js */
    ui: (name) => void audio.play(name, { volume: 0.9 }),
    /** The loudspeaker says something nobody understands, in the rhythm of the text under it. */
    voice(text) {
      if (!settings.voice) return;
      audio.play('chime', { volume: 0.8 * settings.voice });
      audio.play('crackle', { delay: 0.3, volume: settings.voice });
      for (const [t, pitch, vowel, len] of babble(text)) audio.play('say' + VOWELS[vowel], { delay: 0.42 + t, rate: pitch, volume: settings.voice * len, vary: false });
      audio.duck?.(0.45, 1 + (babble(text).at(-1)?.[0] ?? 0));
    },
    /** @param {{sfx:number, voice:number, music:number}} s */
    settings(s) {
      settings = { ...settings, ...s };
      audio.volume('sfx', 0.9 * settings.sfx), audio.volume('ui', settings.sfx), audio.volume('music', 0.62 * settings.music);
    },
    /** ui/index.js tells what is on screen */
    screen: (name) => (screen = name),
    update(dt) {
      const me = model.me, t = me ?? scene3.target, right = scene3.direction(1, 0);
      if (t) audio.listener({ x: t.x, y: 1, z: t.z, yaw: Math.atan2(-right.z, right.x) });
      if ((slow -= dt) > 0) return;
      slow = 0.25;
      let boss = false;
      for (const n of model.npcs.values()) if (n.kind === NPC.BOSS || n.kind === NPC.INSPECTOR) boss = true;
      bossSince = boss && model.round.phase === PHASE.OPEN ? bossSince + 0.25 : 0;
      const [song, power] = musicFor(screen, model.round, { boss: bossSince > 0.6, dark: model.env.dark });
      audio.music.play(song, { fade: song === 'crumb' ? 0.5 : 1.2, intensity: power });
      audio.music.intensity(power);
      const speed = model.round.last && song !== 'title' ? 1.12 : 1;
      if (speed !== tempo) audio.music.tempo((tempo = speed));
    },
    handlers: { sound: audio.enabled },
    dispose() {
      for (const f of off) f();
      audio.dispose?.();
    },
  };
}
