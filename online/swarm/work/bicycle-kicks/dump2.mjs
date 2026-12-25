import { parse } from './rivparse.mjs';
// base property types from the public rive-runtime core defs (not listed in the ToC of the file)
export const base = {4:1,5:0,7:2,8:2,9:2,10:2,11:2,12:2,13:2,14:2,15:2,16:2,17:2,18:2,20:2,21:2,23:0,24:2,25:2,26:2,31:2,32:0,33:2,34:2,35:2,37:3,38:3,39:2,40:0,41:0,42:2,46:2,47:2,48:0,49:0,50:0,51:0,53:0,55:1,56:0,57:0,58:2,59:0,60:0,61:0,62:0,63:2,64:2,65:2,66:2,67:0,68:0,69:0,70:2,88:3,92:0,119:0,120:0,121:0,122:0,123:2,124:2,125:0,126:2,127:0,128:0,129:0,138:1,139:0,140:2,141:0,149:0,151:0,152:0,155:0,156:0,157:2,158:0,160:0,161:2,162:2,163:2,164:0,165:0,166:2,167:0,168:0,171:0,204:0,206:0,207:2,208:2,215:2,216:2,217:0,218:0,220:0,221:0,225:0,227:0,228:0,229:2,237:0,238:0,239:2,240:0,241:0,359:1,362:1,380:2,381:2,494:0,554:0,560:1,561:1,562:0,564:0,565:0,566:0,567:0,571:0,574:0,575:2,576:0,577:0,578:0,579:0,580:0,581:0,582:0,584:0,585:0,586:0,587:0,588:1};
if (process.argv[1].endsWith('dump2.mjs')) {
const f = parse(process.argv[2], base);
console.log('objects', f.objs.length, 'error', f.error ? JSON.stringify({ ...f.error, props: f.error.props.map(([k, v]) => [k, v instanceof Uint8Array ? 'bytes' + v.length : v]) }) : 'none');
const show = v => v instanceof Uint8Array ? (v.length <= 80 && [...v].every(c => c >= 9 && c < 127) ? JSON.stringify(Buffer.from(v).toString()) : `<${v.length}b ${Buffer.from(v.subarray(0, 12)).toString('hex')} ${Buffer.from(v.subarray(0,16)).toString('latin1').replace(/[^\x20-\x7e]/g,'.')}>`) : v;
const [a, b] = [Number(process.argv[3] || 0), Number(process.argv[4] || 1e9)];
f.objs.slice(a, b).forEach((o, i) => console.log(a + i, '@' + o.off, 'T' + o.typeKey, o.props.map(([k, v]) => k + '=' + show(v)).join(' ')));
if (f.error) console.log('ctx', f.buf.subarray(f.error.at - 16, f.error.at + 60).toString('hex'), JSON.stringify(f.buf.subarray(f.error.at - 16, f.error.at + 60).toString('latin1').replace(/[^\x20-\x7e]/g, '.')));
}
