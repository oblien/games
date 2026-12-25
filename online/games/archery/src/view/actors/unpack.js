// Reads the files that tools/bake/pack.mjs writes: a JSON head and meshopt packed number streams.
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const TYPES = [Int8Array, Uint8Array, Int16Array, Uint16Array, Uint32Array, Float32Array];

/** @param {ArrayBuffer} buffer  @returns {Promise<{head:any, data:Record<string, any>}>} head without the table, typed arrays by name */
export async function unpack(buffer) {
  await MeshoptDecoder.ready;
  const view = new DataView(buffer);
  if (view.getUint32(0, true) !== 0x31435241) throw Error('not a hero file');
  const len = view.getUint32(4, true), { streams, ...head } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, len))), data = {};
  for (const [name, [type, count, stride, at, bytes, mode]] of Object.entries(streams)) {
    const target = new Uint8Array(count * stride), source = new Uint8Array(buffer, 8 + len + at, bytes);
    if (mode === 'v') MeshoptDecoder.decodeVertexBuffer(target, count, stride, source);
    else MeshoptDecoder.decodeIndexBuffer(target, count, stride, source);
    data[name] = new TYPES[type](target.buffer);
  }
  return { head, data };
}
