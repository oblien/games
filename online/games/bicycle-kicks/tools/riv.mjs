// Minimal reader for the captured .riv file: header, table of contents, then a flat list of objects.
import { readFileSync } from 'node:fs';

// Property types that the file's own table does not list (from the public rive-runtime definitions). 0 varuint, 1 bytes, 2 float, 3 colour.
const BASE = {4:1,5:0,7:2,8:2,9:2,10:2,11:2,12:2,13:2,14:2,15:2,16:2,17:2,18:2,20:2,21:2,23:0,24:2,25:2,26:2,31:2,32:0,33:2,34:2,35:2,37:3,38:3,39:2,40:0,41:0,42:2,46:2,47:2,48:0,49:0,50:0,51:0,53:0,55:1,56:0,57:0,58:2,59:0,60:0,61:0,62:0,63:2,64:2,65:2,66:2,67:0,68:0,69:0,70:2,88:3,92:0,119:0,120:0,121:0,122:0,123:2,124:2,125:0,126:2,127:0,128:0,129:0,138:1,139:0,140:2,141:0,149:0,151:0,152:0,155:0,156:0,157:2,158:0,160:0,161:2,162:2,163:2,164:0,165:0,166:2,167:0,168:0,171:0,204:0,206:0,207:2,208:2,215:2,216:2,217:0,218:0,220:0,221:0,225:0,227:0,228:0,229:2,237:0,238:0,239:2,240:0,241:0,359:1,362:1,380:2,381:2,494:0,554:0,560:1,561:1,562:0,564:0,565:0,566:0,567:0,571:0,574:0,575:2,576:0,577:0,578:0,579:0,580:0,581:0,582:0,584:0,585:0,586:0,587:0,588:1};

/** @returns {Map<string, Buffer>} every embedded file by name, e.g. 'Town', 'kick2', 'Park' */
export function embedded(path) {
  const buf = readFileSync(path), dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let p = 4;
  const varuint = () => { let r = 0, m = 1, x; do { x = buf[p++]; r += (x & 0x7f) * m; m *= 128; } while (x & 0x80); return r; };
  if (buf.toString('latin1', 0, 4) !== 'RIVE') throw Error('not a .riv file: ' + path);
  varuint(); varuint(); varuint();
  const keys = [], type = {};
  for (let k = varuint(); k !== 0; k = varuint()) keys.push(k);
  let word = 0, bit = 8;
  for (const k of keys) { if (bit === 8) { word = dv.getUint32(p, true); p += 4; bit = 0; } type[k] = (word >> bit) & 3; bit += 2; }
  Object.assign(type, BASE);
  const out = new Map();
  let last = null;
  // The embedded files come first. The artboards behind them use properties that are of no interest here, so an unknown one ends the walk.
  walk: while (p < buf.length) {
    const kind = varuint();
    let name = null, body = null;
    for (;;) {
      const key = varuint();
      if (key === 0) break;
      const t = type[key];
      if (t === undefined) break walk;
      if (t === 0) varuint();
      else if (t === 1) { const n = varuint(); const v = buf.subarray(p, p + n); p += n; if (key === 203) name = v.toString('utf8'); if (key === 212) body = v; }
      else p += 4;
    }
    if (kind === 106) { if (body) out.set((last?.name ?? 'unnamed') + (last?.kind === 970 ? '.shader' : ''), body); }
    else if (name) last = { name, kind };
  }
  return out;
}
