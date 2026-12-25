// Sealed bytes: ChaCha20 (RFC 8439 block function) with a frame number as nonce, a 16 bit checksum, and JSON-safe text.
// Purpose: one broadcast motion frame can carry a private view for every guest. The room relay already proves who sent a frame,
// so the checksum only has to notice a wrong or outdated key. Owner: core.

const rotl = (v, c) => (v << c) | (v >>> (32 - c));
const SIGMA = [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574];

/** XOR data with the key stream. Same call seals and opens. @param {Uint32Array} key 8 words @param {Uint32Array} nonce 3 words */
export function chacha(key, nonce, data, counter = 0) {
  const out = new Uint8Array(data), s = new Uint32Array(16), w = new Uint32Array(16);
  s.set(SIGMA);
  s.set(key, 4);
  s[12] = counter;
  s.set(nonce, 13);
  const q = (a, b, c, d) => {
    w[a] += w[b]; w[d] = rotl(w[d] ^ w[a], 16);
    w[c] += w[d]; w[b] = rotl(w[b] ^ w[c], 12);
    w[a] += w[b]; w[d] = rotl(w[d] ^ w[a], 8);
    w[c] += w[d]; w[b] = rotl(w[b] ^ w[c], 7);
  };
  for (let off = 0; off < out.length; off += 64) {
    w.set(s);
    for (let i = 0; i < 10; i++) {
      q(0, 4, 8, 12); q(1, 5, 9, 13); q(2, 6, 10, 14); q(3, 7, 11, 15);
      q(0, 5, 10, 15); q(1, 6, 11, 12); q(2, 7, 8, 13); q(3, 4, 9, 14);
    }
    for (let i = 0; i < 16; i++) w[i] += s[i];
    for (let i = 0; i < 64 && off + i < out.length; i++) out[off + i] ^= w[i >> 2] >>> ((i & 3) * 8);
    s[12]++;
  }
  return out;
}
function checksum(bytes, length) {
  let a = 1, b = 0;
  for (let i = 0; i < length; i++) (a = (a + bytes[i]) % 251), (b = (b + a) % 251);
  return (b << 8) | a;
}
/** Body plus checksum, sealed. frame must never repeat for one key. @returns {Uint8Array} body.length + 2 bytes */
export function seal(key, frame, body) {
  const data = new Uint8Array(body.length + 2);
  data.set(body);
  const sum = checksum(body, body.length);
  data[body.length] = sum & 255;
  data[body.length + 1] = sum >> 8;
  return chacha(key, new Uint32Array([frame >>> 0, 0x756e6465, 0x72746f77]), data);
}
/** @returns {Uint8Array|null} body, or null when the key does not fit */
export function unseal(key, frame, data) {
  if (data.length < 3) return null;
  const plain = chacha(key, new Uint32Array([frame >>> 0, 0x756e6465, 0x72746f77]), data), n = plain.length - 2;
  return checksum(plain, n) === (plain[n] | (plain[n + 1] << 8)) ? plain.subarray(0, n) : null;
}

/** 64 random bytes as text: the first key is for frames to the guest, the second one for frames from the guest. */
export function newKeys(random = (bytes) => globalThis.crypto.getRandomValues(bytes)) {
  return toText(random(new Uint8Array(64)));
}
/** @returns {{down:Uint32Array, up:Uint32Array}|null} */
export function readKeys(text) {
  const bytes = fromText(text);
  if (bytes?.length !== 64) return null;
  const words = new Uint32Array(bytes.slice().buffer);
  return { down: words.slice(0, 8), up: words.slice(8, 16) };
}

// Base 85 without quotes and backslash: 4 bytes in 5 characters, nothing to escape in JSON.
const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?&_()[]{}@%$#,;';
const VALUES = new Uint8Array(128).fill(255);
for (let i = 0; i < 85; i++) VALUES[ALPHABET.charCodeAt(i)] = i;
export function toText(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 4) {
    const n = Math.min(4, bytes.length - i);
    let v = 0;
    for (let k = 0; k < 4; k++) v = v * 256 + (k < n ? bytes[i + k] : 0);
    let part = '';
    for (let k = 0; k < 5; k++) (part = ALPHABET[v % 85] + part), (v = Math.floor(v / 85));
    out += n === 4 ? part : part.slice(0, n + 1);
  }
  return out;
}
/** @returns {Uint8Array|null} */
export function fromText(text) {
  if (typeof text !== 'string' || text.length % 5 === 1) return null;
  const rest = text.length % 5, full = Math.ceil(text.length / 5), out = new Uint8Array(Math.floor(text.length / 5) * 4 + (rest ? rest - 1 : 0));
  for (let i = 0, at = 0; i < full; i++) {
    let v = 0;
    for (let k = 0; k < 5; k++) {
      const code = i * 5 + k < text.length ? text.charCodeAt(i * 5 + k) : 35; // '#', the padding digit is the highest of its place
      const d = i * 5 + k < text.length ? (code < 128 ? VALUES[code] : 255) : 84;
      if (d === 255) return null;
      v = v * 85 + d;
    }
    if (v > 0xffffffff) {
      if ((i + 1) * 5 <= text.length) return null;
      v = 0xffffffff;
    }
    for (let k = 3; k >= 0; k--) {
      const byte = v % 256;
      v = Math.floor(v / 256);
      if (at + k < out.length) out[at + k] = byte;
    }
    at += 4;
  }
  return out;
}

// Small LZSS, so a whole room (secrets included) fits into one checkpoint or handover event.
/** @param {any} value JSON @returns {string} text */
export function squeeze(value) {
  return toText(pressed(value));
}
export function pressed(value) {
  const src = new TextEncoder().encode(JSON.stringify(value)), out = [], last = new Map();
  let flags = 0, bit = 8, mark = 0;
  const item = (match) => {
    if (bit === 8) (mark = out.push(0) - 1), (bit = 0), (flags = 0);
    if (match) flags |= 1 << bit;
    out[mark] = flags;
    bit++;
  };
  for (let i = 0; i < src.length; ) {
    let best = 0, from = 0;
    if (i + 3 <= src.length) {
      const key = src[i] | (src[i + 1] << 8) | (src[i + 2] << 16), list = last.get(key) ?? [];
      for (let k = list.length - 1; k >= 0 && k >= list.length - 24; k--) {
        if (i - list[k] > 4095) break;
        let n = 3;
        while (n < 18 && i + n < src.length && src[list[k] + n] === src[i + n]) n++;
        if (n > best) (best = n), (from = i - list[k]);
      }
    }
    const step = best >= 3 ? best : 1;
    item(best >= 3);
    if (best >= 3) out.push(from & 255, ((from >> 8) << 4) | (best - 3));
    else out.push(src[i]);
    for (let k = 0; k < step; k++, i++)
      if (i + 3 <= src.length) {
        const key = src[i] | (src[i + 1] << 8) | (src[i + 2] << 16);
        last.has(key) ? last.get(key).push(i) : last.set(key, [i]);
      }
  }
  return new Uint8Array(out);
}
/** @returns {any|null} */
export function unsqueeze(text) {
  const bytes = fromText(text);
  return bytes && unpressed(bytes);
}
export function unpressed(bytes) {
  const out = [];
  for (let i = 0; i < bytes.length; ) {
    const flags = bytes[i++];
    for (let bit = 0; bit < 8 && i < bytes.length; bit++) {
      if ((flags >> bit) & 1) {
        const from = bytes[i] | ((bytes[i + 1] >> 4) << 8), n = (bytes[i + 1] & 15) + 3;
        i += 2;
        if (!from || from > out.length) return null;
        for (let k = 0; k < n; k++) out.push(out[out.length - from]);
      } else out.push(bytes[i++]);
    }
  }
  try {
    return JSON.parse(new TextDecoder().decode(new Uint8Array(out)));
  } catch {
    return null;
  }
}
