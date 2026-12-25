// How commands and whole battles travel: short ASCII texts without characters that JSON would have to escape.
import { decode, encode, list, struct, uint, varint } from '../../../../shared/pack.js';
import { OPS } from '../protocol.js';

const Rows = struct({ seq: varint, tick: varint, rows: list(struct({ dt: varint, slot: uint(3), op: uint(6), a: uint(11), b: uint(11), c: uint(11) }), 1023) });
/** Commands with consecutive numbers -> text. About 8 characters each. @param {import('../protocol.js').Row[]} rows */
export function writeRows(rows) {
  if (!rows.length) return '';
  let last = rows[0][1];
  return encode(Rows, { seq: rows[0][0], tick: last, rows: rows.map(([, tick, slot, op, a, b, c]) => {
    const dt = tick - last;
    last = tick;
    return { dt, slot, op, a, b, c };
  }) });
}
/** @returns {import('../protocol.js').Row[]|null} null = damaged */
export function readRows(text) {
  if (!text) return [];
  const s = decode(Rows, text);
  if (!s) return null;
  let tick = s.tick;
  const out = s.rows.map((r, i) => [s.seq + i, (tick += r.dt), r.slot, r.op, r.a, r.b, r.c]);
  return out.every((r) => OPS[r[3]]) ? out : null;
}

/** Fence of lockstep.js <-> what goes into a snapshot. The newest commands travel inside */
export const writeFence = (f) => (f[5] ? [...f.slice(0, 5), writeRows(f[5])] : f);
export function readFence(f) {
  if (!Array.isArray(f) || f.length < 5 || !f.slice(0, 5).every((v) => Number.isInteger(v) && v >= 0)) return null;
  const rows = typeof f[5] === 'string' ? readRows(f[5]) : null;
  return rows ? [...f.slice(0, 5), rows] : f.slice(0, 5);
}

/** Largest part of a Sync in one answer. An answer of net.js may have 7.4 KB */
const PART = 6400;
export const writeSync = (s) => [s.round, s.tick, s.next, s.key || '-', writeRows(s.rows) || '-'].join(' ');
export function readSync(text) {
  const p = typeof text === 'string' ? text.split(' ') : [];
  if (p.length !== 5) return null;
  const [round, tick, next] = p.slice(0, 3).map(Number), rows = readRows(p[4] === '-' ? '' : p[4]);
  if (![round, tick, next].every((v) => Number.isInteger(v) && v >= 0) || !rows) return null;
  return { round, tick, next, key: p[3] === '-' ? '' : p[3], rows };
}
/** Host: answers "send me everything", in parts when it is long. Keeps the texts it has begun to send */
export function createSender() {
  const sent = new Map();
  let id = 0;
  return (sync, ask) => {
    if (ask && typeof ask === 'object') {
      const text = sent.get(ask.id);
      if (!text || !Number.isInteger(ask.part)) throw Error('Ask again');
      return { id: ask.id, parts: Math.ceil(text.length / PART), text: text.slice(ask.part * PART, (ask.part + 1) * PART) };
    }
    const text = writeSync(sync);
    if (text.length > PART) {
      sent.set(++id, text);
      if (sent.size > 6) sent.delete(sent.keys().next().value);
    }
    return { id, parts: Math.ceil(text.length / PART), text: text.slice(0, PART) };
  };
}
/** Guest: fetch it. ask(data) -> Promise of an answer of the host. @returns {Promise<import('../protocol.js').Sync|null>} */
export async function fetchSync(ask) {
  const first = await ask(0);
  if (typeof first?.text !== 'string') return null;
  let text = first.text;
  for (let part = 1; part < Math.min(12, first.parts | 0); part++) text += (await ask({ id: first.id, part })).text;
  return readSync(text);
}
