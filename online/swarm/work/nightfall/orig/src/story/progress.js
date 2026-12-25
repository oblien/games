// Levels, unlocked looks and personal counters. Lives on this player's account (game.storage), never on the host. Owner: core.
import { PEARLS } from '../data/config.js';
import { HATS, BOOTS, STYLES, DANCES, DEFAULT_LOOK } from '../data/looks.js';

const KEY = 'undertow2';
const fresh = () => ({ v: 2, pearls: 0, rounds: 0, wins: 0, deeds: {}, look: { ...DEFAULT_LOOK, color: -1 }, hints: {}, settings: { shake: 1, calm: false, sfx: 1, music: 0.7 } });

/** Level and progress inside it. */
export function levelOf(pearls) {
  let level = 1, left = pearls;
  while (left >= PEARLS.level(level) && level < 99) left -= PEARLS.level(level++);
  return { level, have: left, need: PEARLS.level(level) };
}
/**
 * SKELETON: loads, remembers, saves 0.8 s after a change. The core package adds the deeds and the merge of the old `undertow` record.
 * @returns {{data:any, ready:Promise<void>, level:() => {level:number,have:number,need:number}, owns:(item:{level?:number,deed?:string}) => boolean, look:(patch?:any) => any,
 *   round:(tally:any, i:number) => {pearls:number, from:any, to:any, unlocked:string[]}, hint:(id:string) => boolean, set:(key:string, value:any) => void}}
 */
export function createProgress(game) {
  const p = { data: fresh(), level: () => levelOf(p.data.pearls) };
  let timer = 0;
  const save = () => {
    clearTimeout(timer);
    timer = setTimeout(() => Promise.resolve(game.storage?.set(KEY, p.data)).catch(() => {}), 800);
  };
  p.ready = Promise.resolve()
    .then(() => game.storage?.get(KEY))
    .then((row) => {
      const saved = row?.value ?? row;
      if (saved?.v === 2) p.data = { ...fresh(), ...saved, look: { ...DEFAULT_LOOK, color: -1, ...saved.look } };
    })
    .catch(() => {});
  p.owns = (item) => (item.deed ? !!p.data.deeds[item.deed] : (item.level ?? 1) <= p.level().level);
  p.look = (patch) => {
    if (patch) Object.assign(p.data.look, patch), save();
    return p.data.look;
  };
  p.round = (tally, i) => {
    const row = tally.rows.find((r) => r.i === i), from = p.level(), before = [HATS, BOOTS, STYLES, DANCES].flat().filter(p.owns);
    p.data.pearls += row?.pearls ?? 0;
    p.data.rounds++;
    if (row?.won) p.data.wins++;
    save();
    return { pearls: row?.pearls ?? 0, from, to: p.level(), unlocked: [HATS, BOOTS, STYLES, DANCES].flat().filter((x) => p.owns(x) && !before.includes(x)).map((x) => x.name) };
  };
  /** True the first time only. */
  p.hint = (id) => !p.data.hints[id] && ((p.data.hints[id] = 1), save(), true);
  p.set = (key, value) => ((p.data.settings[key] = value), save());
  return p;
}
