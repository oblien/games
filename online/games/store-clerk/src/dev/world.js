// node build.mjs --dev world      Owned by world.
//   __demo.open({ map, clerks, phase, mode, busy })   __demo.look(x, z, zoom)   __demo.follow(id)   __demo.screen('title')   __demo.stats()
import { mountDemo } from './harness.js';
import { createWorldView } from '../view/world/index.js';
import { createDirector } from '../view/director.js';
import { PHASE } from '../protocol.js';

const SCREEN = { [PHASE.BREAK]: 'break', [PHASE.CARD]: 'card', [PHASE.RESULTS]: 'results', [PHASE.VOTE]: 'vote' };
export function mount(root, game) {
  let fixed = null, screen = '';
  const director = (o) => {
    const d = createDirector(o);
    return { update(dt) { if (fixed) (o.scene3.target.set(fixed.x, 0, fixed.z), o.scene3.setZoom(fixed.zoom)); else d.update(dt, screen || (SCREEN[o.model.round.phase] ?? 'play')); }, dispose: d.dispose };
  };
  const handle = mountDemo(root, game, { world: createWorldView, director }, { map: 'corner-shop', clerks: 4 });
  const D = window.__demo, open = D.open;
  Object.assign(D, {
    open: (o) => ((fixed = null), (screen = ''), open(o)),
    look: (x, z, zoom = 1) => ((fixed = { x, z, zoom }), D.scene3.setZoom(zoom), D.scene3.target.set(x, 0, z), D.scene3.snap()),
    follow: () => (fixed = null),
    screen: (s) => ((fixed = null), (screen = s)),
  });
  return handle;
}
