// Sabotages. Owner: core. limit = seconds to live (critical) or until it repairs itself. wait0 = own cooldown.
export const SABOTAGES = {
  pressure: { id: 'pressure', name: 'Pressure Breach', icon: 'valve', critical: true, limit: 40, built: true, p: 1, fix: 'Hold both valves at the same time', crew: 'PRESSURE' },
  blackout: { id: 'blackout', name: 'Blackout', icon: 'bulb', critical: false, limit: 40, built: true, p: 1, fix: 'Flip five breakers', crew: 'BLACKOUT', breakers: 5 },
  kraken: { id: 'kraken', name: 'Kraken Grip', icon: 'tentacle', critical: false, limit: 60, built: true, p: 1, fix: 'Whack it off the button', crew: 'KRAKEN', hits: 24, solo: 0.5, slapEvery: 3, slapRange: 2.5, slapPush: 4 },
  slam: { id: 'slam', name: 'Slam', icon: 'door', critical: false, limit: 8, built: true, p: 1, fix: 'Push the door. Two are faster', crew: 'DOORS', own: true },
  codered: { id: 'codered', name: 'Code Red', icon: 'keypad', critical: true, limit: 45, built: false, p: 2, fix: 'One reads the symbols, one types them', crew: 'CODE RED', symbols: 4, penalty: 5, shownMs: 4000 },
  static: { id: 'static', name: 'Static', icon: 'static', critical: false, limit: 35, built: false, p: 2, fix: 'Tune any two radios', crew: 'STATIC', radios: 2 },
  reverse: { id: 'reverse', name: 'Reverse Flow', icon: 'swirl', critical: false, limit: 30, built: false, p: 3, fix: 'Wait, or enjoy the ride', crew: 'REVERSE FLOW', only: 'trench' },
};
/** Sea symbols of Code Red. */
export const SYMBOLS = ['crab', 'star', 'squid', 'shell', 'whale', 'anchor'];
