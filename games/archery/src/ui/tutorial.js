// Teach movement and shooting in the first live match. Let either action count first.
export function createTutorial(ctx, panel, playerId) {
  const { bus, profile, input } = ctx;
  const text = panel.querySelector('span');
  const skip = panel.querySelector('button');
  let enabled = false, active = false, intro = false, moved = false, fired = false;
  function finish(result) {
    if (!active) return;
    active = false;
    panel.hidden = true;
    profile.setPref('tutorial', result);
    bus.emit('tutorial:' + result);
  }
  skip.onclick = () => finish('skip');
  bus.on('input:key', e => {
    if (e.down && !e.repeat && e.code === 'KeyK' && !panel.hidden && !ctx.ui.depth()) finish('skip');
  });
  bus.on('war:start', run => {
    intro = !!run?.intro;
    const pref = profile.get().prefs?.tutorial;
    enabled = !ctx.dragonTest && !!pref;
    active = enabled && pref === 'active';
    moved = fired = false;
  });
  bus.on('run:first_shot', () => { if (active) fired = true; });
  bus.on('mode:change', ({to}) => {
    if (to !== 'war') { enabled = active = false; panel.hidden = true; }
  });
  function tick(live) {
    if (!active) return;
    const state = live && ctx.war.getState();
    const me = state && !state.over && state.players.find(p => p.id === playerId);
    if (!me?.alive) { panel.hidden = true; return; }
    if (!moved) {
      const { f, r } = input.readMoveAxes();
      moved = Math.hypot(f, r) > .15;
    }
    if (moved && fired) { finish('complete'); return; }
    const { isTouch } = ctx;
    const message = !fired && input.isDrawHeld()
      ? (isTouch ? 'Drag to aim. Release to shoot.' : 'Aim with the mouse. Release to shoot.')
      : !moved && (fired || !intro) ? (isTouch ? 'Drag on the left to move.' : 'Move with W A S D.')
      : (isTouch ? 'Hold FIRE to draw your bow.' : 'Hold left click to draw your bow.');
    if (text.textContent !== message) text.textContent = message;
    if (panel.hidden) panel.hidden = false;
  }
  // Suppress legacy hints even after the last step or an explicit skip.
  return { tick, enabled: () => enabled };
}
