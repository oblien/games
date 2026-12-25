// Prototype: ONE public signal frame carrying a separately encrypted private view per seat. Measures size and CPU only.
import { webcrypto } from 'node:crypto';
const rotl = (v, c) => (v << c) | (v >>> (32 - c));
function chacha(key, nonce, data) { // RFC 8439 block function, counter from 0, XOR in place on a copy
  const out = new Uint8Array(data), s = new Uint32Array(16), w = new Uint32Array(16);
  s.set([0x61707865, 0x3320646e, 0x79622d32, 0x6b206574]); s.set(key, 4); s.set(nonce, 13);
  const qr = (a, b, c, d) => { w[a] += w[b]; w[d] = rotl(w[d] ^ w[a], 16); w[c] += w[d]; w[b] = rotl(w[b] ^ w[c], 12); w[a] += w[b]; w[d] = rotl(w[d] ^ w[a], 8); w[c] += w[d]; w[b] = rotl(w[b] ^ w[c], 7); };
  for (let off = 0; off < out.length; off += 64) {
    w.set(s); for (let i = 0; i < 10; i++) { qr(0, 4, 8, 12); qr(1, 5, 9, 13); qr(2, 6, 10, 14); qr(3, 7, 11, 15); qr(0, 5, 10, 15); qr(1, 6, 11, 12); qr(2, 7, 8, 13); qr(3, 4, 9, 14); }
    for (let i = 0; i < 16; i++) w[i] += s[i];
    const ks = new Uint8Array(w.buffer); for (let i = 0; i < 64 && off + i < out.length; i++) out[off + i] ^= ks[i]; s[12]++;
  }
  return out;
}
// RFC 8439 2.4.2 test vector proves the cipher is right
const tk = new Uint32Array(new Uint8Array([...Array(32).keys()]).buffer), tn = new Uint32Array([0, 0x4a000000, 0]);
{ const pt = new TextEncoder().encode("Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it."); const ks0 = chacha(tk, tn, new Uint8Array(64 + pt.length).fill(0)); const ct = pt.map((b, i) => b ^ ks0[64 + i]); console.log('chacha20 RFC vector ok:', Buffer.from(ct.slice(0, 8)).toString('hex') === '6e2e359a2568f980'); }
function frame(seats, actors, extra) { // extra = private state bytes per seat (role, cooldowns, task step, vote...)
  const parts = [];
  for (let s = 0; s < seats; s++) { const b = new Uint8Array(3 + actors * 4 + extra); webcrypto.getRandomValues(b); parts.push(chacha(new Uint32Array(8).fill(s + 1), new Uint32Array([1, 2, 3]), b)); }
  return Buffer.concat(parts);
}
for (const [seats, actors, extra] of [[7, 8, 0], [7, 8, 40], [7, 12, 40], [7, 12, 60], [7, 16, 60]]) {
  const f = frame(seats, actors, extra); const wire = JSON.stringify({ v: 1, type: 'signal', name: 'play', data: { t: 1234567, f: f.toString('base64') } });
  console.log(seats, 'remote seats x', actors, 'actors +', extra, 'B private state each ->', f.length, 'B sealed,', wire.length, 'B on wire', wire.length <= 2048 ? 'OK' : 'TOO BIG');
}
const a = performance.now(); for (let i = 0; i < 2000; i++) frame(7, 12, 60); console.log('seal 7 seats ms/frame', ((performance.now() - a) / 2000).toFixed(3));
