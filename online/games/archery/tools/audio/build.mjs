// Cuts the sound sheet of the captured original into small mono files and encodes its music as seamless loops.
// node tools/audio/build.mjs            -> art/export/audio/*, packed as ./assets/audio/*
//
// Sounds a player causes himself (string, bow, markers) stay WAV: an MP3 starts 25 to 50 ms late in some browsers.
// Loops carry a piece of their own end in front and of their own beginning behind. sound.js loops a window of exactly one period, so the
// padding of the MP3 encoder can never be heard, whatever a browser does with it.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { library } from '../../../../shared/build.mjs';

const RATE = 32000, out = resolve(import.meta.dirname, '../../art/export/audio'), temp = mkdtempSync(join(tmpdir(), 'archery-audio-'));
const run = (...args) => execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', ...args]);

/** Takes from the original's own table (src/shared/sound-bank.js): start and length in 32 kHz frames. wav: must start at once. to: cut after seconds. */
export const CLIPS = {
  nock: { wav: 1, to: 0.3, takes: [[59824, 14063]] },
  draw: { wav: 1, to: 0.62, takes: [[0, 31756], [1258026, 25600]] },
  release: { wav: 1, to: 0.42, takes: [[74207, 19343], [93870, 22258], [2027754, 18760], [2086114, 19720]] },
  marker: { wav: 1, to: 0.2, takes: [[344740, 15360], [1965802, 15360]] },
  head: { wav: 1, to: 0.6, takes: [[360420, 25600]] },
  flight: { to: 0.7, takes: [[116448, 25437], [142205, 25630], [1416106, 28160]] },
  straw: { to: 0.55, takes: [[168155, 20036], [188511, 17362]] },
  wood: { to: 0.55, takes: [[206193, 21768], [228281, 21768], [1909930, 15360]] },
  wall: { to: 0.55, takes: [[250369, 15072], [265761, 19200], [1734026, 23552]] },
  ground: { to: 0.5, takes: [[285281, 19200], [1634442, 15360], [1662314, 15360]] },
  body: { to: 0.5, takes: [[316657, 14311], [331288, 13132], [1618762, 15360]] },
  kill: { to: 1.1, takes: [[386340, 38400], [425060, 38400]] },
  hurt: { to: 0.65, takes: [[463780, 21768]] },
  death: { to: 1.6, takes: [[485868, 64000]] },
  bull: { to: 1, takes: [[550188, 36279]] },
  coin: { to: 0.7, takes: [[761208, 27163], [788691, 21218]] },
  equip: { to: 0.7, takes: [[810229, 23694]] },
  win: { to: 3.6, takes: [[864170, 128000]] },
  lose: { to: 3.3, takes: [[992490, 111360]] },
  best: { to: 2.8, takes: [[665375, 95513]] },
  stone: { to: 0.4, takes: [[1104170, 19840], [1124330, 14912], [1139562, 17472], [1157354, 18752]] },
  grass: { to: 0.4, takes: [[1176426, 15360], [1192106, 14432], [1206858, 13632], [1234922, 14752]] },
};
/** seconds: the exact period. Both songs are 32 s, the file of the second one only has 26 ms of encoder padding on top. */
export const LOOPS = {
  battle: { file: 'soundtrack-a_battle.mp3', seconds: 32, rate: '96k', channels: 2 },
  folk: { file: 'soundtrack-b_folk.mp3', seconds: 32, rate: '96k', channels: 2 },
  crowd: { file: 'arena-crowd-no-wind.mp3', seconds: 12, rate: '56k', channels: 1 },
};
export const LEAD = 0.15, TAIL = 0.35;

function wav(samples, rate, channels) {
  const head = Buffer.alloc(44), bytes = samples.length * 2;
  head.write('RIFF', 0); head.writeUInt32LE(36 + bytes, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(channels, 22);
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * channels * 2, 28); head.writeUInt16LE(channels * 2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(bytes, 40);
  return Buffer.concat([head, Buffer.from(samples.buffer, samples.byteOffset, bytes)]);
}
const pcm = (file, rate, channels) => {
  const raw = join(temp, 'raw.pcm');
  run('-i', file, '-ac', String(channels), '-ar', String(rate), '-f', 's16le', raw);
  const b = readFileSync(raw);
  return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
};

mkdirSync(out, { recursive: true });
for (const old of readdirSync(out)) if (/\.(wav|mp3)$/.test(old)) rmSync(join(out, old));
const sheet = pcm(library('archery/assets/audio/effects.wav'), RATE, 1), report = [];
for (const [name, clip] of Object.entries(CLIPS)) {
  clip.takes.forEach(([start, length], i) => {
    const n = Math.min(length, Math.round(clip.to * RATE)), cut = sheet.slice(start, start + n);
    // Leading silence is latency. Leave 1 ms.
    let first = 0;
    while (first < cut.length && Math.abs(cut[first]) < 160) first++;
    const part = cut.slice(Math.max(0, Math.min(first - 32, cut.length - 1600)));
    const fade = Math.min(part.length >> 1, Math.round(0.06 * RATE));
    let peak = 1;
    for (const v of part) peak = Math.max(peak, Math.abs(v));
    // Every take of a sound equally loud, the mixer decides about loudness.
    const gain = (0.86 * 32767) / peak;
    for (let k = 0; k < part.length; k++) part[k] = Math.round(part[k] * gain * Math.min(1, (part.length - k) / fade));
    const file = name + (clip.takes.length > 1 ? i + 1 : ''), source = join(temp, file + '.wav');
    writeFileSync(clip.wav ? join(out, file + '.wav') : source, wav(part, RATE, 1));
    if (!clip.wav) run('-i', source, '-c:a', 'libmp3lame', '-b:a', '64k', '-ac', '1', join(out, file + '.mp3'));
    report.push([file, (part.length / RATE).toFixed(2) + ' s', 'cut ' + ((Math.max(0, first - 32) / RATE) * 1000).toFixed(0) + ' ms of silence']);
  });
}
for (const [name, loop] of Object.entries(LOOPS)) {
  const rate = 44100, ch = loop.channels, all = pcm(library('archery/assets/audio/' + loop.file), rate, ch), period = Math.round(loop.seconds * rate) * ch;
  const body = all.slice(0, period), lead = Math.round(LEAD * rate) * ch, tail = Math.round(TAIL * rate) * ch;
  const long = new Int16Array(lead + period + tail);
  long.set(body.slice(period - lead), 0);
  long.set(body, lead);
  long.set(body.slice(0, tail), lead + period);
  const source = join(temp, name + '.wav');
  writeFileSync(source, wav(long, rate, ch));
  run('-i', source, '-c:a', 'libmp3lame', '-b:a', loop.rate, '-ac', String(ch), join(out, name + '.mp3'));
  report.push([name, loop.seconds + ' s loop']);
}
rmSync(temp, { recursive: true });
let total = 0;
for (const file of readdirSync(out)) total += statSync(join(out, file)).size;
for (const row of report) console.log(row.join('  '));
console.log(readdirSync(out).length + ' files, ' + (total / 1048576).toFixed(2) + ' MB');
if (total > 2 * 1048576) throw Error('Audio is over its budget of 2 MB');
