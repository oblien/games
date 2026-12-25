// Every sentence the player reads that is not a name in content.js. {key} and {touch} variants where the control differs.
// Owned by the play package after the skeleton: add keys freely, keep them short and friendly.
export const STRINGS = {
  title: 'Mosslight',
  tagline: 'One island day of ridiculous festival games',
  start: 'Start the festival',
  ready: "I'm ready",
  invite: 'Invite',
  island: 'Open Island',
  joinCall: 'JOIN',
  callText: '{event} at the {site}',
  watching: 'Watching {name}',
  choosing: '{name} is choosing',
  yourPick: 'Your pick',
  anotherDay: 'Another day!',
  hostAway: 'Mayor Puddle is having tea',
  hostAwaySub: 'The festival goes on when the host is back',
  roomClosed: 'The festival was rained out. Your glow became XP.',
  local: '{local}, for {name}',
  becameLocal: 'You are {local} now!',
  loading: ['Packing your umbrella', 'Counting sheep', 'Polishing the crown', 'Waking the ducks', 'Filling the creek'],
  hints: {
    move: { key: '[WASD] Move', touch: 'Drag on the left to walk' },
    splash: { key: 'Hold [Mouse] or [E] to splash', touch: 'Hold to splash' },
    grab: { key: '[E] Grab the duck', touch: 'Tap Grab' },
    toss: { key: '[E] Throw!', touch: 'Tap Throw' },
    prank: { key: '[Q] Use your prank', touch: 'Tap the prank' },
    jump: { key: '[Space] Jump the wave', touch: 'Jump the wave' },
    hop: { key: '[Space] HOP!', touch: 'HOP!' },
    drive: { key: '[W] Gas, [Space] Slide', touch: 'Push up to drive' },
    fly: { key: '[Space] Up, [Shift] Down, [R] Dash', touch: 'Up, Down and Dash on the right' },
  },
};
export const fill = (text, values = {}) => String(text).replace(/\{(\w+)\}/g, (all, k) => (k in values ? values[k] : all));
