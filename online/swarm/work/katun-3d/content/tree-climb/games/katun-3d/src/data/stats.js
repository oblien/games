// Counters behind the awards. The simulation adds to them with count(body, key, n) from src/sim/acts.js, src/sim/awards.js reads them.
// Append only. They travel to a new host inside the checkpoint, so keep them numbers.
export const STATS = Object.freeze({
  stars: 'all stars this villager brought home', delivered: 'animals that got the own collar', stolen: 'animals taken from a rival fold or collar',
  wrong: 'sheep driven into a rival fold', milked: 'ewes milked', wheels: 'wheels put into the own larder', hay: 'bundles stacked', haul: 'largest hay load delivered at once',
  dropped: 'bundles lost', chops: 'chops and pick blows', hammers: 'hammer blows', logs: 'logs fed to the own fire', wishes: 'caravan wishes filled', duos: 'wishes filled together with another house',
  shoves: 'lunges', hits: 'people knocked down', falls: 'times knocked down', shouts: 'shouts', bigs: 'big moves', slippers: 'times hit by a slipper', ram: 'people Bato hit after the own shout',
  bowled: 'times hit by a wheel', wet: 'times washed away', wolves: 'wolf hits', saved: 'sheep saved from water or wolves', neighbour: 'saved sheep brought back to their owner', tugs: 'tugs won', contests: 'contest points', lifts: 'animals lifted', throws: 'loads thrown',
});
export const STAT_KEYS = Object.freeze(Object.keys(STATS));
