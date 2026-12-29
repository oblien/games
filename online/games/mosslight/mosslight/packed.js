import { inflateSync } from 'fflate';

// Printable ASCII excluding single/double quotes, backslash and '<'.
// These values only ever contain static project assets.
export const alphabet =
  ' !#$%&()*+,-./0123456789:;=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_`abcdefghijklmnopqrstuvwxyz{|}~';
const digits = new Uint8Array(128);
for (let i = 0; i < alphabet.length; i++) digits[alphabet.charCodeAt(i)] = i;

export function decode(asset, n) {
  const out = new Uint8Array(n);
  let value = 0,
    bits = 0,
    j = 0;
  for (let i = 0; i < asset.length; i += 2) {
    const pair = digits[asset.charCodeAt(i)] + 91 * digits[asset.charCodeAt(i + 1)];
    value |= pair << bits;
    bits += 13;
    while (bits >= 8 && j < n) {
      out[j++] = value & 255;
      value >>>= 8;
      bits -= 8;
    }
  }
  return out;
}

export function asText(asset, n) {
  return new TextDecoder().decode(inflateSync(decode(asset, n)));
}

export function asURL(asset, n, type) {
  const bytes = decode(asset, n);
  let raw = '';
  for (let i = 0; i < bytes.length; i += 8192) raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return 'data:' + type + ';base64,' + btoa(raw);
}
