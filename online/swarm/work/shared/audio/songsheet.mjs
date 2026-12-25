import { sheet } from './sheet.mjs';
import { readWav } from './harmony.mjs';
import { existsSync } from 'node:fs';
const heat = process.argv[2] || '0.5', items = [];
for (const id of ['sunny', 'reef', 'nightmarket', 'village', 'battle', 'tournament', 'lounge', 'street', 'island', 'chaos', 'cozy', 'pixel', 'turbo', 'haunted']) { const f = `wav/${id}-${heat}.wav`; if (!existsSync(f)) continue; const w = readWav(f); items.push({ label: `${id} ${heat}`, pcm: { channels: [w.x.subarray(0, w.sr * 9)], sampleRate: w.sr } }); }
await sheet(`wav/songs-${heat}.png`, items, { cols: 3, w: 620, h: 210, floor: -70 });
