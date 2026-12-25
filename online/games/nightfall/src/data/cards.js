// Tide Cards: one twist for the next round, chosen by vote on the result screen. Owner: core.
// The conductor reads `n`, the world and actors read `look`. built: false is never offered.
export const CARDS = {
  fry: { id: 'fry', name: 'Small Fry', icon: 'fry', text: 'Everybody is tiny and fast', built: true, p: 2, n: { size: 0.55, speed: 5, kill: 1.2 } },
  slip: { id: 'slip', name: 'Slip & Slide', icon: 'puddle', text: 'Wet floors. Good luck stopping', built: true, p: 2, n: { stop: 0.7 } },
  fog: { id: 'fog', name: 'Fog Bank', icon: 'fog', text: 'Nobody sees far', built: true, p: 2, n: { sight: 4.5 } },
  rush: { id: 'rush', name: 'Rush Hour', icon: 'clock', text: 'Short tides, fast feet', built: true, p: 2, n: { tides: [55, 50, 45], speed: 1.2, wait: 0.7 } },
  uniform: { id: 'uniform', name: 'Uniform Day', icon: 'suit', text: 'Everyone is grey until the meeting', built: false, p: 2, n: {} },
  ballot: { id: 'ballot', name: 'Open Ballot', icon: 'ballot', text: 'Votes are open and can change', built: true, p: 2, n: {} },
};
