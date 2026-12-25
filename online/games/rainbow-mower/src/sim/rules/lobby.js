// The lobby lawn: everybody drives around while the host picks. Practice towers refill, nothing is counted. OWNER: core.
import { LOBBY } from '../../tune.js';
import { BALE_GRASS } from '../../content.js';

export const lobby = {
  id: 'lobby',
  setup(w) {
    for (const m of w.mowers) if (m) fill(m);
  },
  step(w, dt) {
    for (const m of w.mowers) {
      if (!m) continue;
      m.wait = m.pack.length ? LOBBY.refill : (m.wait ?? 0) - dt;
      if (m.wait <= 0) fill(m);
    }
  },
};
function fill(m) {
  m.pack = Array.from({ length: LOBBY.tower }, (_, i) => (i % 3 === 2 ? m.color : BALE_GRASS));
  m.tower = m.pack.map((v) => v.toString(16)).join('');
}
