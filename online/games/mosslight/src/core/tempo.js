// The clock of a festival. Milliseconds. Every duration goes through dur(), so a browser test can play a whole day in a minute.

/**
 * free     Open Island, no festival. Calls may be running (fest.call)
 * gather   people arrive, Mayor Says runs unscored, the host starts the day
 * pick     only in Rivals: the loser chooses the next event from three cards. In a festival the choice runs during `inter`
 * call     event card, cannon flight, looking around on site, 3-2-1
 * play     the event runs (also the finale and single events in Open Island)
 * home     cannon back, podium with glow
 * inter    interlude on the green: Crown Chase or Mayor Says
 * ceremony lanterns, medals, the Mosslight is lit
 * results  table, awards, "Another day?"
 */
export const PHASES = ['free', 'gather', 'pick', 'call', 'play', 'home', 'inter', 'ceremony', 'results'];

export const TEMPO = {
  card: 3500, // event card on the screen before the cannon fires
  flight: 2500, // cannon, there and back
  ready: 6000, // on site before GO, the last three seconds are counted
  call: 12000, // card + flight + ready
  home: 9000, // flight + podium
  inter: 35000,
  pick: 8000,
  ceremony: 32000,
  finaleRise: 8000,
  golden: 20000, // last part of some events counts double
  islandFirstCall: 60000,
  islandFirstCallSolo: 90000,
  islandCallEvery: 150000,
  islandCallOpen: 20000,
};

let scale = 1;
/** Tests only: 0.1 plays everything ten times faster. The host's scale travels in fest.speed. */
export const setTempo = (s) => (scale = Math.max(0.02, Math.min(1, Number(s) || 1)));
export const tempo = () => scale;
/** @param {number|keyof typeof TEMPO} ms */
export const dur = (ms) => Math.round((typeof ms === 'string' ? TEMPO[ms] : ms) * scale);

/** Sky of each moment, 0 dawn to 1 deep night. world/day.js blends towards it. */
export const HOURS = { dawn: 0, morning: 0.2, noon: 0.4, golden: 0.6, dusk: 0.76, night: 0.92 };

/** The programme of a day. `inter` names the interlude after the event. */
export const DAYS = {
  short: { label: 'Short', minutes: 10, events: 3, last: 1.5, finale: 2.5, hours: ['morning', 'noon', 'golden'], inters: ['crown', 'mayor', 'crown'] },
  full: { label: 'Full', minutes: 15, events: 5, last: 1.5, finale: 3, hours: ['morning', 'morning', 'noon', 'golden', 'golden'], inters: ['crown', 'mayor', 'crown', 'mayor', 'crown'] },
};
