// Who you can ride as. Original characters. Speeds are close together on purpose: in a game of tag a faster horse would decide everything.
// sprint and cruise m/s, drain and rest stamina per second, handling factor of the lane spring, leap m/s upwards.
export const HORSES = [
  { id: 'mila', rider: 'Mila', horse: 'Paprika', trait: 'Keeper', blurb: 'The miller\'s daughter. Never late for supper.', coat: 0, vest: 0, sprint: 18.4, cruise: 12.7, drain: 11.5, rest: 11.6, handling: 1, leap: 4.78, stats: { Speed: 3, Breath: 5, Turning: 3 } },
  { id: 'stojan', rider: 'Stojan', horse: 'Ink', trait: 'Sprinter', blurb: 'The postman. Every letter is urgent.', coat: 1, vest: 1, sprint: 18.8, cruise: 12.5, drain: 13.2, rest: 10.6, handling: 0.94, leap: 4.66, stats: { Speed: 5, Breath: 2, Turning: 2 } },
  { id: 'rosa', rider: 'Granny Rosa', horse: 'Dumpling', trait: 'Dancer', blurb: 'Eighty-one years old. Brakes for nobody.', coat: 2, vest: 2, sprint: 18.1, cruise: 12.9, drain: 12, rest: 11, handling: 1.24, leap: 5, stats: { Speed: 2, Breath: 3, Turning: 5 } },
  { id: 'dren', rider: 'Dren', horse: 'Honey', trait: 'Keeper', blurb: 'The baker. Smells delicious. That is a problem tonight.', coat: 3, vest: 3, sprint: 18.3, cruise: 12.9, drain: 11.4, rest: 11.8, handling: 0.98, leap: 4.7, stats: { Speed: 3, Breath: 5, Turning: 3 } },
  { id: 'petra', rider: 'Petra', horse: 'Walnut', trait: 'Sprinter', blurb: 'Carries salt over the border. Officially she does not.', coat: 4, vest: 4, sprint: 18.7, cruise: 12.6, drain: 13, rest: 10.8, handling: 0.97, leap: 4.74, stats: { Speed: 5, Breath: 2, Turning: 3 } },
  { id: 'luka', rider: 'Luka', horse: 'Thistle', trait: 'Dancer', blurb: 'A shepherd. Talks to wolves. They do not listen.', coat: 5, vest: 5, sprint: 18.1, cruise: 13, drain: 12.1, rest: 11.1, handling: 1.2, leap: 4.9, stats: { Speed: 2, Breath: 3, Turning: 5 } },
  { id: 'zora', rider: 'Zora', horse: 'Soot', trait: 'Jumper', blurb: 'Bell ringer. Once jumped the church fence for a bet.', coat: 1, vest: 6, sprint: 18.3, cruise: 12.7, drain: 12.2, rest: 11.2, handling: 1.08, leap: 5.12, stats: { Speed: 3, Breath: 3, Turning: 4 } },
  { id: 'gavro', rider: 'Old Gavro', horse: 'Biscuit', trait: 'Keeper', blurb: 'Has told this story for forty years. It gets longer.', coat: 3, vest: 7, sprint: 18.2, cruise: 13, drain: 11, rest: 11.9, handling: 0.95, leap: 4.7, stats: { Speed: 2, Breath: 5, Turning: 2 } },
];
export const horseOf = (id) => Math.max(0, HORSES.findIndex((h) => h.id === id));
