import { createAudio, renderOffline, soundNames, spaces } from '/home/games/online/shared/audio.js';
import { songs, createSongPlayer, instrumentKernel, instruments, drums, createComposer } from '/home/games/online/shared/music-engine.js';
import { synthKernel } from '/home/games/online/shared/audio-library.js';
const dsp = synthKernel();
window.kit = { createAudio, renderOffline, soundNames, songs, spaces, dsp, instruments, drums, createComposer };
window.pack = (b) => { const out = []; for (let c = 0; c < b.numberOfChannels; c++) { const u = new Uint8Array(b.getChannelData(c).slice().buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); out.push(btoa(s)); } return { sr: b.sampleRate, ch: out }; };
window.solo = (song, i) => { const t = song.tracks[i]; const src = t.copy && song.tracks.find((q) => q.id === t.copy); const { on, off, copy, id, ...rest } = t; return { ...song, tracks: [{ ...rest, ...(src ? { notes: src.notes, oct: t.oct ?? src.oct } : {}) }] }; };
window.level = (b) => { const ch = []; for (let c = 0; c < b.numberOfChannels; c++) ch.push(b.getChannelData(c)); let peak = 0, bad = 0; for (const c of ch) for (let i = 0; i < c.length; i++) { const v = Math.abs(c[i]); if (!(v < 9)) bad++; if (v > peak) peak = v; } return { mean: +dsp.loudness(ch, b.sampleRate, true).toFixed(1), max: +dsp.loudness(ch, b.sampleRate).toFixed(1), peak: +peak.toFixed(2), bad }; };
