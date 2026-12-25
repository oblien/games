// Full-screen moments: how you died, the exit, the end. Decides when, the actors part shows them, the HUD steps aside. Owner: the integrator.
/** @param {{model:any, actors:import('./parts.js').Actors, hud:import('./parts.js').Hud, sound:import('./parts.js').Sound}} parts */
export function createDirector({ model, actors, hud, sound }) {
  const queue = [];
  let running = null;
  const dress = (f, i) => {
    const row = f.shared.cast.find((c) => c.i === i);
    return row ? { ...row } : null;
  };
  function next(f) {
    if (running || !queue.length) return;
    const [kind, data] = queue.shift();
    running = kind;
    hud.cinema(true);
    sound.scene(kind, data);
    actors.play(kind, data).catch(() => {}).then(() => {
      running = null;
      if (!queue.length) hud.cinema(false);
    });
  }
  return {
    get running() {
      return running;
    },
    /** @param {import('./model.js').Frame} f */
    frame(f) {
      for (const c of f.cues) {
        if (c.k === 'died') queue.push(['kill', { killer: dress(f, c.by), victim: dress(f, f.me.i), style: c.style }]);
        if (c.k === 'exit') queue.push(['exit', { out: dress(f, c.out), i: c.out, map: f.shared.round.map, side: f.shared.meet?.result?.side ?? null }]);
        if (c.k === 'win') {
          const list = (won) => c.roles.filter((r) => r.won === won).map((r) => dress(f, r.i));
          queue.push(['win', { side: c.side, how: c.how, team: list(true), others: list(false), map: f.shared.round.map }]);
        }
        // Something important begins: never keep people in a scene.
        if (c.k === 'phase' && (c.to === 'tide' || c.to === 'floor' || c.to === 'lobby') && running && running !== 'kill') (queue.length = 0), actors.stop();
      }
      next(f);
    },
    stop() {
      queue.length = 0;
      actors.stop();
    },
  };
}
