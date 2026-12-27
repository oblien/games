// Who can sit at the table: eight young people from Cairo, four boys and four girls, about
// twenty years old. The bot with number x always has face x. The names are in words.js.
export const LOOKS = 8;
export const BOTS = 8;

// who: the figure. hair, wears, over, extras: parts of it. top, over, trousers, shoes: colours,
// first the cloth, then its edges. face, body: how this person differs (see figures.js).
// voice: 1 is normal, more is higher.
export const CROWD = [
  { id: 'karim', who: 'boy', skin: '#c08a5f', hair: 'quiff', hairColour: '#1b110c', beard: 0.45, wears: 'hoodie', top: ['#2b7f86', '#236b72'], trousers: ['#5d6b86'], shoes: ['#e9e4da', '#ffffff'], face: { nose: 0.12, noseLong: 0.5, jaw: 0.05, chin: 0.3 }, body: {}, iris: ['#3b2010', '#8a5426'], voice: 0.95 },
  { id: 'salma', who: 'girl', skin: '#d3a078', hair: 'long', hairColour: '#2a1610', wears: 'tee', top: ['#f3ead9', '#e2d3ba'], over: ['#4f7fb8', '#3b6496'], trousers: ['#5a6070'], shoes: ['#e8c9b0', '#ffffff'], face: { eye: 0.05, lips: 0.12, chin: -0.2, ear: -0.4 }, iris: ['#3a200f', '#8d5a2c'], voice: 1.36 },
  { id: 'zizo', who: 'boy', skin: '#b17a4e', hair: 'curls', hairColour: '#17100d', wears: 'tee', top: ['#cf2f2b', '#f4ede2'], pattern: 'jersey', second: '#a81f22', trousers: ['#8b8578'], shoes: ['#d8432f', '#ffffff'], face: { long: 0.05, jaw: -0.09, cheek: -0.4, ear: 0.12, nose: -0.05 }, body: { broad: -0.04, arm: -0.06 }, iris: ['#2c170b', '#7a4a20'], voice: 1.14 },
  { id: 'mariam', who: 'girl', skin: '#dcaf8b', hair: 'pony', extras: ['scrunchy'], band: '#2f6e5b', hairColour: '#33190f', wears: 'long', top: ['#f5efe2', '#2f6e5b'], pattern: 'stripes', second: '#2f6e5b', trousers: ['#3d4254'], shoes: ['#2f6e5b', '#ffffff'], face: { jaw: 0.05, cheek: 0.6, eye: 0.03, nose: -0.1, ear: -0.4 }, glasses: '#2a1a16', iris: ['#33401f', '#87914a'], voice: 1.28 },
  { id: 'bolbol', who: 'boy', skin: '#c99468', hair: 'mop', hairColour: '#21130c', wears: 'tee', top: ['#eda92f', '#d78f1b'], pattern: 'band', second: '#fff2d2', trousers: ['#55617a'], shoes: ['#3b4a7a', '#ffffff'], face: { wide: 0.04, jaw: 0.13, cheek: 1.0, chin: -0.3, nose: 0.08, long: -0.03 }, body: { belly: 0.34, broad: 0.13, arm: 0.2 }, iris: ['#3a200f', '#8d5a2c'], voice: 1.04 },
  { id: 'nour', who: 'girl', skin: '#c48f66', hair: 'bun', hairColour: '#2c1812', wears: 'tee', top: ['#e2643c', '#f3b04a'], extras: ['band'], band: '#f3c14a', trousers: ['#6880ac'], shoes: ['#f3b04a', '#ffffff'], face: {}, hoops: true, iris: ['#3b2010', '#9a6430'], voice: 1.45 },
  { id: 'mido', who: 'boy', skin: '#b9825a', hair: 'swept', hairColour: '#1f1510', beard: 0.68, wears: 'tee', top: ['#ece6da', '#d8cfbd'], over: ['#29335c', '#e9b43c'], trousers: ['#4a4f5e'], shoes: ['#eeeeee', '#29335c'], face: { nose: 0.1, noseWide: 0.1, jaw: 0.09, wide: 0.02 }, body: { broad: 0.08, arm: 0.1 }, phones: '#e9b43c', iris: ['#2c170b', '#74451d'], voice: 0.9 },
  { id: 'habiba', who: 'girl', skin: '#a9724a', hair: 'curls', hairColour: '#22120c', wears: 'long', top: ['#8c4a9e', '#6f3580'], trousers: ['#5b6170'], shoes: ['#8c4a9e', '#ffffff'], face: { lips: 0.3, noseWide: 0.12, eye: 0.04, eyeTilt: 0.1, long: 0.02 }, hoops: true, iris: ['#2c170b', '#7a4a20'], voice: 1.3 },
];
