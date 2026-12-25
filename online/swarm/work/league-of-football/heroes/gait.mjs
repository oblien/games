import { readFileSync } from 'node:fs';
const G = '/home/games/online/games/league-of-football/';
const { loadGlb, modelPath } = await import(G + 'tools/render-portraits.mjs');
const { createPoser, parseClips, B } = await import(G + 'src/view/heroes/rig.js');
const head = JSON.parse(readFileSync(G + 'art/export/heroes/clips.json')), raw = readFileSync(G + 'art/export/heroes/clips.bin');
const bank = parseClips(head, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
for (const id of ['kira', 'zane']) {
  const m = loadGlb(modelPath(id)), p = createPoser(m, bank, id);
  console.log(id, 'stand ankle L', [...p.stand.slice(B.footL * 3, B.footL * 3 + 3)].map(v => v.toFixed(1)), 'toe', [...p.stand.slice(B.toeL * 3, B.toeL * 3 + 3)].map(v => v.toFixed(1)), 'hand', [...p.stand.slice(B.handL * 3, B.handL * 3 + 3)].map(v => v.toFixed(1)), 'shoulder', [...p.stand.slice(B.armL * 3, B.armL * 3 + 3)].map(v => v.toFixed(1)), 'head', [...p.stand.slice(B.head * 3, B.head * 3 + 3)].map(v => v.toFixed(1)), 'R ankle', [...p.stand.slice(B.footR * 3, B.footR * 3 + 3)].map(v => v.toFixed(1)));
  for (const name of ['walk', 'run', 'sprint', 'strafe_left']) {
    const rows = [];
    for (let i = 0; i < 16; i++) { p.start(); p.frame(name, i / 16); const a = [...p.at(B.footL)], t = [...p.at(B.toeL)], h = [...p.at(B.hips)], r = [...p.at(B.footR)], q = [...p.at(B.toeR)]; rows.push([i / 16, h[1], h[2], a[1], a[2], t[1], t[2], r[1], r[2], q[1], q[2], a[0], h[0]]); }
    console.log(name, 'u hipY hipZ | L ankY ankZ toeY toeZ | R ankY ankZ toeY toeZ | L ankX hipX');
    for (const r of rows) console.log(r.map((v, i) => (i ? v.toFixed(0) : v.toFixed(2)).padStart(5)).join(' '));
  }
}
