// Turf Rumble: everyone for themselves, most lawn wins. OWNER: core.
import { items } from '../items.js';
import { goose } from '../goose.js';
import { gold, timetable } from '../gold.js';
import { arenaEvents } from '../arena-events.js';
import { LAWN } from '../../content.js';

export const rumble = {
  id: 'rumble',
  systems: [timetable, gold, items, goose, arenaEvents],
  over(w) {
    if (w.t < w.len) return null;
    const all = w.mowers.filter(Boolean).sort((a, b) => w.lawn.count[b.value] - w.lawn.count[a.value] || b.coins - a.coins);
    return { winners: [all[0].slot], team: -1, title: all[0].name + ' wins!', subtitle: LAWN[all[0].color].word + ' ' + (w.lawn.share(all[0].value) * 100).toFixed(1) + '%' };
  },
};
