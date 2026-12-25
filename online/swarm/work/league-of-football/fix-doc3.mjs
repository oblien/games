import fs from 'node:fs'; const F = '/home/games/online/games/league-of-football/docs/CODEMAP.md'; let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of [
['Baked to one 4096x865 strip it is **650 KB** and keeps the look. **[ran]**', 'Baked to one 4096x865 strip it is **650 KB** and keeps the painted look. **[ran]**, its use in 3D is untested.'],
['| **Dash skills do nothing** |', '| **Dash skills barely move you** |'],
['with mirrored starting spots the same side always wins it between bots (section 13). Offset the spots or the drop at random.', 'with mirrored starting spots expect the same side to win it every time between bots, as measured in section 13. Offset the spots or the drop at random.'],
['impossible with a velocity burst, it needs the dash state. The same goes for every dash, slide and hop.', 'out of reach for the original one-time velocity burst (3.3 m in 0.5 s, 2.8 m of it plain running), it needs the dash state. Volt Surge and Zane\'s ultimate dash work the same way in the original.'],
['CSS images, string `fetch` for clips and audio, WebAudio, the file count.', 'CSS images, string `fetch` for the clips **[browser]**; string `fetch` for audio, WebAudio and the file count **[read]**.'],
['- **Boot**: 5.2 s from navigation to a ready game on this busy server, files served locally **[browser]**.', '- **Boot**: 5.2 s from navigation until the script had fully started, busy server, files served locally **[browser]**.'],
]) { const n = s.split(a).length - 1; if (n !== 1) console.log('NOT APPLIED', n, a.slice(0, 80)); else s = s.replace(a, () => b); } fs.writeFileSync(F, s);
