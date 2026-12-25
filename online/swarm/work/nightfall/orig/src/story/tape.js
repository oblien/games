// Truth Tape, awards and pearls: turns the secret log of a round into the result screen. Pure. Owner: core.
// SKELETON with a few real lines. The core package completes the tables of DESIGN.md 9.1 to 9.3.
import { PEARLS } from '../data/config.js';
import { sentence } from '../data/claims.js';

/** @typedef {{name:(i:number)=>string, room:(r:number)=>string, kit:(id:string)=>string, at?:(i:number, second:number)=>{x:number,y:number}|null}} Names */

/** The best three moments, best first. @param {import('../net/protocol.js').RoundLog} log @param {Names} names @returns {import('../net/protocol.js').TapeMoment[]} */
export function tape(log, names) {
  const out = [];
  const roomAt = (i, t) => log.rooms[i]?.reduce((r, [second, room]) => (second <= t ? room : r), log.rooms[i][0]?.[1] ?? 0) ?? 0;
  for (const row of log.rows) {
    const [name, other] = [names.name(row.i), row.o >= 0 ? names.name(row.o) : ''];
    if (row.k === 'claim' && row.v === 0) out.push({ score: 5, stamp: 'LIE', line: `${name} said: "${sentence(row.c, names)}" ${name} was in ${names.room(roomAt(row.i, row.t - 3))}.`, i: row.i, o: row.c.t ?? row.c.w ?? -1 });
    if (row.k === 'alone' && row.v >= 20) out.push({ score: 3, stamp: 'SO CLOSE', line: `${name} was alone with ${other} for ${Math.round(row.v)} seconds.`, i: row.i, o: row.o });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 3).map(({ score, ...m }) => m);
}
/** Up to three, at most one per person. @returns {{id:string, i:number, title:string, text:string, icon:string}[]} */
export function awards(log, names) {
  const count = (k) => log.cast.map((c) => log.rows.filter((r) => r.k === k && r.i === c.i).length);
  const best = (list) => list.indexOf(Math.max(...list));
  const out = [], jobs = count('job');
  if (Math.max(...jobs) > 0) out.push({ id: 'employee', i: best(jobs), title: 'Employee of the Month', text: Math.max(...jobs) + ' jobs', icon: 'wrench' });
  const first = log.rows.find((r) => r.k === 'kill');
  if (first && first.o !== out[0]?.i) out.push({ id: 'victim', i: first.o, title: 'Professional Victim', text: 'First to go', icon: 'skull' });
  return out;
}
/** Pearls of this round per actor. @returns {number[]} */
export function pearls(log) {
  return log.cast.map((c) => {
    let sum = 0;
    for (const r of log.rows) {
      if (r.i !== c.i) continue;
      if (r.k === 'job' && c.side === 'crew') sum += PEARLS.job;
      if (r.k === 'duo') sum += PEARLS.duo;
      if (r.k === 'kill') sum += PEARLS.kill;
      if (r.k === 'report') sum += PEARLS.report;
      if (r.k === 'fix' || r.k === 'burp') sum += PEARLS.fix;
      if (r.k === 'mote') sum += PEARLS.mote;
    }
    if (c.aboard) sum += PEARLS.out;
    if (c.side === log.win) sum += c.side === 'lurker' ? PEARLS.winLurker : PEARLS.win;
    return sum;
  });
}
