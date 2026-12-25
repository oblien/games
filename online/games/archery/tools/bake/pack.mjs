// One file with a JSON head and meshopt packed streams. Read by src/view/actors/unpack.js.
//   u32 'ARC1', u32 length of the head, head (JSON), streams one after the other, each starting at a multiple of 4
// Vertex streams use version 0 of the codec: the decoder that comes with three.js does not know version 1.
// head.streams: { name: [type, count, stride, offset, bytes, mode] }   mode 'v' vertex stream, 'i' triangle list
const TYPES = ['Int8Array', 'Uint8Array', 'Int16Array', 'Uint16Array', 'Uint32Array', 'Float32Array'];

/** @param {any} head  @param {[string, ArrayBufferView & {length:number}, number][]} streams name, data, bytes per vertex (0: triangle list)  @param {any} E MeshoptEncoder */
export function pack(head, streams, E) {
  const parts = [], table = {};
  let at = 0;
  for (const [name, data, stride] of streams) {
    const type = TYPES.indexOf(data.constructor.name), bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    const size = stride || data.BYTES_PER_ELEMENT, count = data.byteLength / size;
    if (type < 0 || count % 1) throw Error('cannot pack ' + name);
    const coded = stride ? E.encodeVertexBufferLevel(bytes, count, size, 2, 0) : E.encodeIndexBuffer(bytes, count, size);
    table[name] = [type, count, size, at, coded.length, stride ? 'v' : 'i'];
    const room = (coded.length + 3) & ~3, part = new Uint8Array(room);
    part.set(coded);
    parts.push(part);
    at += room;
  }
  const text = new TextEncoder().encode(JSON.stringify({ ...head, streams: table })), len = (text.length + 3) & ~3, out = new Uint8Array(8 + len + at), view = new DataView(out.buffer);
  view.setUint32(0, 0x31435241, true);
  view.setUint32(4, len, true);
  out.fill(32, 8, 8 + len);
  out.set(text, 8);
  let p = 8 + len;
  for (const part of parts) out.set(part, p), (p += part.length);
  return out;
}
