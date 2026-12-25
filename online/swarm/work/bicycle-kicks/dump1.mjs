import { parse } from './rivparse.mjs';
const f = parse(process.argv[2]);
console.log(f.magic, 'v', f.major + '.' + f.minor, 'fileId', f.fileId, 'keys', f.keys.length, 'start', f.start, 'size', f.buf.length);
console.log('toc', f.keys.map(k => k + ':' + 'isfc'[f.type[k]]).join(' '));
console.log('objects', f.objs.length, 'error', f.error ? JSON.stringify({ ...f.error, props: f.error.props.map(([k, v]) => [k, v instanceof Uint8Array ? 'bytes' + v.length : v]) }) : 'none');
const show = v => v instanceof Uint8Array ? (v.length <= 60 && [...v].every(c => c >= 9 && c < 127) ? JSON.stringify(Buffer.from(v).toString()) : `<${v.length}b ${Buffer.from(v.subarray(0, 12)).toString('hex')} ${Buffer.from(v.subarray(0,12)).toString('latin1').replace(/[^\x20-\x7e]/g,'.')}>`) : v;
f.objs.slice(0, Number(process.argv[3] || 80)).forEach((o, i) => console.log(i, '@' + o.off, 'T' + o.typeKey, o.props.map(([k, v]) => k + '=' + show(v)).join(' ')));
