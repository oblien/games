import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import * as ktx from '/home/games/node_modules/three/examples/jsm/libs/ktx-parse.module.js';
const sharp = createRequire('/home/games/node_modules/x.js')('sharp');
const dir = import.meta.dirname + '/files/';
// Top half red, bottom half blue, left column green: orientation can be read back from pixels.
const w = 64, h = 32, raw = Buffer.alloc(w * h * 3);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw.set(x < 8 ? [0, 255, 0] : y < h / 2 ? [255, 0, 0] : [0, 0, 255], (y * w + x) * 3);
const image = () => sharp(raw, { raw: { width: w, height: h, channels: 3 } });
await image().png().toFile(dir + 'flag.png');
await image().webp({ lossless: true }).toFile(dir + 'flag.webp');
await image().jpeg({ quality: 100, chromaSubsampling: '4:4:4' }).toFile(dir + 'flag.jpg');
writeFileSync(dir + 'flag.svg', '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="32"><rect width="64" height="16" fill="#f00"/><rect y="16" width="64" height="16" fill="#00f"/><rect width="8" height="32" fill="#0f0"/></svg>');
await sharp({ create: { width: 2048, height: 1024, channels: 3, background: '#808080' } }).jpeg().toFile(dir + 'large.jpg');
writeFileSync(dir + 'level.json', JSON.stringify({ name: 'Žuta livada', size: 12 }));
writeFileSync(dir + 'notes.txt', 'hello\nworld');
// KTX2 with UASTC solid-colour blocks: mode 8 is 5 bits of mode, RGBA, then ETC1 hints.
function block([r, g, b, a]) {
  let bits = 0n, at = 0n;
  const put = (value, n) => { bits |= BigInt(value) << at; at += BigInt(n); };
  put(0x17, 5); put(r, 8); put(g, 8); put(b, 8); put(a, 8);
  put(0, 1); put(0, 3); put(0, 2); put(r >> 3, 5); put(g >> 3, 5); put(b >> 3, 5);
  const out = new Uint8Array(16);
  for (let i = 0; i < 16; i++) out[i] = Number((bits >> BigInt(i * 8)) & 255n);
  return out;
}
const size = 32, across = size / 4, data = new Uint8Array(across * across * 16);
for (let y = 0; y < across; y++) for (let x = 0; x < across; x++) data.set(block(y < across / 2 ? [255, 0, 0, 255] : [0, 0, 255, 255]), (y * across + x) * 16);
const box = ktx.createDefaultContainer();
Object.assign(box, { vkFormat: 0, typeSize: 1, pixelWidth: size, pixelHeight: size, pixelDepth: 0, layerCount: 0, faceCount: 1, levelCount: 1, supercompressionScheme: 0 });
box.levels = [{ levelData: data, uncompressedByteLength: data.byteLength }];
Object.assign(box.dataFormatDescriptor[0], { colorModel: 166, colorPrimaries: 1, transferFunction: 2, flags: 0, texelBlockDimension: [3, 3, 0, 0], bytesPlane: [16, 0, 0, 0, 0, 0, 0, 0] });
box.dataFormatDescriptor[0].samples = [{ bitOffset: 0, bitLength: 127, channelType: 0, samplePosition: [0, 0, 0, 0], sampleLower: 0, sampleUpper: 0xffffffff }];
writeFileSync(dir + 'flag.ktx2', ktx.write(box));
// The same texture inside a GLB through KHR_texture_basisu.
const json = {
  asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], extensionsUsed: ['KHR_texture_basisu'], extensionsRequired: ['KHR_texture_basisu'],
  meshes: [{ primitives: [{ attributes: { POSITION: 0, TEXCOORD_0: 1 }, material: 0 }] }], materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }],
  textures: [{ extensions: { KHR_texture_basisu: { source: 0 } } }], images: [{ mimeType: 'image/ktx2', bufferView: 2 }],
  accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] }, { bufferView: 1, componentType: 5126, count: 3, type: 'VEC2' }],
};
const file = ktx.write(box);
const floats = new Uint8Array(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1]).buffer);
const bin = Buffer.concat([floats, file, Buffer.alloc((4 - (file.length % 4)) % 4)]);
json.bufferViews = [{ buffer: 0, byteOffset: 0, byteLength: 36 }, { buffer: 0, byteOffset: 36, byteLength: 24 }, { buffer: 0, byteOffset: 60, byteLength: file.length }];
json.buffers = [{ byteLength: bin.length }];
let text = JSON.stringify(json); while (text.length % 4) text += ' ';
const head = Buffer.alloc(20); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + text.length + bin.length, 8); head.writeUInt32LE(text.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
const mid = Buffer.alloc(8); mid.writeUInt32LE(bin.length, 0); mid.writeUInt32LE(0x004e4942, 4);
writeFileSync(dir + 'basis.glb', Buffer.concat([head, Buffer.from(text), mid, bin]));
console.log('files written');
