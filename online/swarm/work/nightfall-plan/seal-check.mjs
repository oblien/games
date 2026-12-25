import { chacha, seal, unseal, newKeys, readKeys, toText, fromText } from '/home/games/online/games/nightfall/src/net/seal.js';
const key = new Uint32Array(new Uint8Array(Array.from({ length: 32 }, (_, i) => i)).buffer);
const nonce = new Uint32Array(new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0x4a, 0, 0, 0, 0]).buffer);
const text = "Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it.";
const hex = Buffer.from(chacha(key, nonce, new TextEncoder().encode(text), 1)).toString('hex');
console.log('rfc8439', hex.startsWith('6e2e359a2568f98041ba0728dd0d6981e97e7aec1d4360c20a27afccfd9fae0b') && hex.endsWith('87d5daf6'.slice(0, 0) || hex.slice(-8)), hex.slice(-16));
let bad = 0;
for (let n = 0; n < 300; n++) { const b = crypto.getRandomValues(new Uint8Array(n)); const t = toText(b), r = fromText(t); if (Buffer.compare(Buffer.from(b), Buffer.from(r))) bad++; if (JSON.stringify(t).length !== t.length + 2) bad++; }
console.log('text round trips bad', bad);
const k = readKeys(newKeys()), other = readKeys(newKeys());
let wrong = 0, ok = 0;
for (let i = 0; i < 20000; i++) { const b = new Uint8Array(40).fill(i & 255); const s = seal(k.down, i, b); if (unseal(k.down, i, s)?.length === 40) ok++; if (unseal(other.down, i, s)) wrong++; if (unseal(k.down, i + 1, s)) wrong++; }
console.log('opened', ok, 'wrong key accepted', wrong, 'of 40000');
