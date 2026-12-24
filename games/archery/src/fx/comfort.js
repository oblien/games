// OWNER: feel. Comfort settings for juice, read every frame by the effects (war + training yard).
//   prefs.shake  0..1  screen-shake strength (Settings > Comfort > Screen shake, default 100%)
//   prefs.motion 'full' | 'reduced'  (default: the OS prefers-reduced-motion setting)
// Reduced motion: no shake (shakeK() = 0), kicks / sways / FOV punches at a quarter (motionK() = 0.25), no slow-motion,
// no confetti, no HUD pops or shivers. readComfort() also puts the `reduce-motion` class on <html>, so the menus follow
// the in-game setting and not only the OS one: every `@media (prefers-reduced-motion)` rule in ui/*.css has a
// `.reduce-motion` twin, and the character preview (ui/charpreview.js) stops its idle turn.
// Flashes stay but are softer: the red hurt flash is capped at 0.25 alpha (war/hud.js).
export const comfort = { shake: 1, reduced: false, coarse: false };
const OS_REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
comfort.coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

export function readComfort(prefs = {}) {
  const s = +prefs.shake;
  comfort.shake = Number.isFinite(s) ? Math.max(0, Math.min(1, s)) : 1;
  comfort.reduced = prefs.motion ? prefs.motion === 'reduced' : OS_REDUCED;
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('reduce-motion', comfort.reduced);
  return comfort;
}
/** Keep comfort in step with the saved profile prefs. */
export function bindComfort(profile, bus) {
  const read = () => readComfort((profile.get() || {}).prefs || {});
  read();
  bus.on('profile:change', e => { if (!e || !e.key || e.key === 'prefs' || e.key === 'reset' || e.key === 'all') read(); });
}
/** Shake multiplier (0 when reduced motion is on). */
export const shakeK = () => (comfort.reduced ? 0 : comfort.shake);
/** Motion multiplier for kicks / sways / FOV punches. */
export const motionK = () => (comfort.reduced ? 0.25 : 1);
