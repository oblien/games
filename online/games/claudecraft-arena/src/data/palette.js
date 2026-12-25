// Every colour that carries meaning. Interface, effects and world read them from here and nowhere else.

/** Reserved for "you can interrupt this". Nothing else in the game may use this yellow. */
export const HUSH = '#E8FF3A';
export const INK = '#1A100A';
export const BONE = '#F6E9CF';
export const CLUCK = '#FF5FC4';
export const HYPE = '#FFC53D';
export const HEAL = '#7CF29A';
export const HURT = '#FF4A3D';

/** Teams always come with their shape, never with colour alone. */
export const TEAMS = [
  { id: 0, name: 'Tusk Clan', short: 'Tusk', color: '#E2452E', bright: '#FF7A5C', shape: 'triangle' },
  { id: 1, name: 'Lion Watch', short: 'Lion', color: '#3F8CFF', bright: '#7FB6FF', shape: 'circle' },
];

/** Free-for-all: one colour per slot, far apart from each other and from the hush yellow. */
export const FFA = ['#E2452E', '#3F8CFF', '#35C46A', '#B667FF', '#FF9B2F', '#22C7C7', '#FF6FB2', '#B98A5A', '#8E9BB3', '#D8D2C4', '#6A5BD6', '#4B7F3A'];

/** Colour of a unit: team colour, or its own in free-for-all. */
export const unitColor = (team, slot, ffa) => (ffa ? FFA[slot % FFA.length] : (TEAMS[team] ?? TEAMS[0]).color);
