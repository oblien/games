// One rule for one round. The last-placed player picks the next one. rules overwrite RULES of modes/index.js.
export const TWISTS = {
  none: { name: 'A normal day', text: 'No surprises. As far as you know.', icon: 'sun', rules: {} },
  drums: { name: 'Marching day', text: 'The queen drums twice as often.', icon: 'bell', rules: { gap: 0.5, day: ['hush', 'bow', 'hush', 'bow', 'dark'] } },
  night: { name: 'Night shift', text: 'It is dark. Every ant carries a small lamp.', icon: 'moon', rules: { sight: 0.55 } },
  rush: { name: 'Sugar rush', text: 'Stolen sugar pays double.', icon: 'gem', rules: { pay: 2 } },
  socks: { name: 'Tight suits', text: 'After a theft a striped sock sticks out of your new suit for two seconds.', icon: 'boot', rules: { sock: 2 } },
  monday: { name: 'Monday morning', text: 'A fifth of the real ants sleeps through the drum.', icon: 'clock', rules: { sleepy: 0.2 } },
};
export const TWIST_IDS = Object.keys(TWISTS);
