// Season twists. The player in last place picks one of three for everybody. `rules` overrides src/rules.js for one season,
// `flag` switches something the simulation or the view does on top. The order is the wire format: append only.
export const TWISTS = Object.freeze([
  { id: 'blind', name: 'Blind Jugs', icon: 'eye', text: 'Nobody sees the colour before somebody grabs the jug.', flag: 'blind' },
  { id: 'newmoon', name: 'New Moon', icon: 'moon', text: 'Lights out. Only gloves, pots and gold shine.', flag: 'dark' },
  { id: 'frost', name: 'Frost', icon: 'snow', text: 'The garden is ice. Jugs slide and bounce.', rules: { FRICTION: 3.4, BOUNCE: 0.85 } },
  { id: 'carousel', name: 'Merry-go-round', icon: 'refresh', text: 'The pots go for a walk and take their jugs along.', rules: { WANDER: 2.4 } },
  { id: 'downpour', name: 'Downpour', icon: 'drop', text: 'Twice as many jugs. Rings drink four.', rules: { JUGS: 3.6, DRINKS: 4 } },
  { id: 'gale', name: 'Gale', icon: 'wind', text: 'Gusts push every jug that nobody holds.', flag: 'gale' },
  { id: 'butter', name: 'Butterfingers', icon: 'hand', text: 'Every grip slips after a moment. Keep pressing again.', rules: { HOLD: 1.1, SLIP: 1.0 } },
  { id: 'upside', name: 'Upside Down', icon: 'arrow', text: 'Plain stones pay ten. Treasures pay two.', flag: 'upside' },
  { id: 'neighbours', name: 'Good Neighbours', icon: 'heart', text: 'You score for the pot on your left. Guess who looks after yours.', flag: 'neighbours' },
  { id: 'short', name: 'Short Days', icon: 'clock', text: 'The bell rings twice as often.', rules: { BEATS: 10, GOLD_BEAT: 5, DAYS: 10 } },
  { id: 'bighands', name: 'Big Hands', icon: 'fist', text: 'Huge gloves. Huge reach. Huge slaps.', rules: { REACH: 1.5, LUNGE: 4.2, HIT: 1.05, SLAP_COOL: 0.6 }, flag: 'big' },
  { id: 'goldrush', name: 'Gold Rush', icon: 'star', text: 'Three golden jugs every day.', rules: { GOLDS: 3 } },
]);
export const TWIST = Object.freeze(Object.fromEntries(TWISTS.map((t) => [t.id, t])));
