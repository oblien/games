import { MT_SCORE_KILL, MT_SCORE_HEAD } from '../sim/match.js';

const WINDOW_MS = 5000;
// Keep the double at the original pitch. Raise the next shields by 2, 4 and 7 semitones.
const PITCH = [1, 1, 1, 1.12246, 1.25992, 1.49831];

export function createKillFeedback(hud, settings, play) {
  let first = 0, count = 0;
  return {
    kill(now, victim, head) {
      if (!count || now < first || now - first > WINDOW_MS) { first = now; count = 0; }
      count = Math.min(count + 1, 5);
      // One impact and at most one chime, even when a headshot also earns a shield.
      play(head ? 'headshot' : 'kill_confirm');
      if (head || count > 1) play('kill_medal', 1, PITCH[count], head ? 0.255 : 0.105);
      if (settings.get('killBadges')) hud.confirmKill(victim, head, head ? MT_SCORE_HEAD : MT_SCORE_KILL, count);
    },
    clear() {
      count = 0;
      hud.clearKills();
    },
  };
}
