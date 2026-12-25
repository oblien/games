// Symbolic check of all songs: parse errors, bar lengths, chord clashes, ranges, leaps.
import { songs, createComposer, parseChord, parsePattern, scales, instruments, drums } from '/home/games/online/shared/music-engine.js';
const only = process.argv.slice(2);
const names = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const nn = (m) => names[m % 12] + (Math.floor(m / 12) - 1);
for (const [key, song] of Object.entries(songs)) {
  if (only.length && !only.includes(key)) continue;
  const c = createComposer(song, 5);
  // pattern lengths
  for (const t of song.tracks) {
    for (const field of ['notes', 'comp', 'bass']) {
      const table = t[field]; if (!table) continue;
      const entries = typeof table === 'string' ? { '*': table } : Array.isArray(table) ? Object.fromEntries(table.map((x) => ['h' + x[0], x[1]])) : table;
      for (const [sec, p] of Object.entries(entries)) for (const text of Array.isArray(p) ? p.map((x) => x[1]) : [p]) {
        const bars = parsePattern(text).bars; const s = song.chords[sec] || song.chords[sec[0]]; const n = s ? s.split('|').length : 0;
        if (field === 'notes' && n && bars !== n) console.log(key, t.id || t.inst, sec, 'pattern bars', bars, 'chord bars', n);
        text.split('|').forEach((b, i) => { const k = (b.trim().match(/\[[^\]]*\]|\S+/g) || []).length; if (![1,2,3,4,6,7,8,12,14,16].includes(k)) console.log(key, t.id || t.inst, sec, 'bar', i + 1, 'has', k, 'tokens'); });
      }
    }
    const sets = [].concat(Array.isArray(t.beat) ? t.beat.map((x) => x[1]) : t.beat ? Object.values(t.beat) : [], t.fill || []);
    for (const lanes of sets) for (const [lane, text] of Object.entries(lanes)) { if (!drums[lane]) console.log(key, 'no lane', lane); for (const b of text.split('|')) if (b && b.length !== (song.steps ?? 16)) console.log(key, lane, 'lane length', b.length, b); }
  }
  let total = 0; for (const n of c.form) total += c.section(n).bars;
  let secs = 0, clash = 0, notes = 0, peakPoly = 0; const report = []; const lo = {}, hi = {};
  for (let i = 0; i < total; i++) {
    const b = c.next(1); secs += b.seconds; notes += b.notes.length;
    const s = c.section(b.section);
    const pitched = b.notes.filter((n) => !n.lane);
    for (const n of pitched) { const k = n.track.id || n.track.inst; lo[k] = Math.min(lo[k] ?? 999, n.midi); hi[k] = Math.max(hi[k] ?? 0, n.midi); }
    // sustained semitone / minor ninth clashes between the lead and chord tones
    const lead = pitched.filter((n) => n.track.id === 'lead' && n.dur > b.seconds * 0.2);
    for (const n of lead) { let ch = s.chords[0]; for (const q of s.chords) if (q.at <= b.bar + n.t / b.seconds + 0.02) ch = q; const rel = ((n.midi - ch.chord.root) % 12 + 12) % 12; const tones = ch.chord.tones.map((t) => t % 12); if (!tones.includes(rel) && tones.includes((rel + 11) % 12)) { clash++; report.push(`${b.section}${b.bar + 1} ${nn(n.midi)} over ${ch.chord.name} (${(n.dur).toFixed(2)}s)`); } }
  }
  console.log(`${key.padEnd(12)} ${total} bars ${secs.toFixed(0)}s ${(notes / secs).toFixed(1)} notes/s key ${c.key}  avoid-notes: ${clash} ${report.slice(0, 8).join('; ')}`);
  console.log('   ranges', Object.keys(lo).map((k) => `${k} ${nn(lo[k])}-${nn(hi[k])}`).join(', '));
}
