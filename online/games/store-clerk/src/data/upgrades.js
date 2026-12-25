// Upgrades of a week (or of a Rival Stores team). Vote with your feet on mats. DESIGN.md 3.8
// tier 1 is must have, tier 2 follows when tier 1 works. Rules ask has(S, 'sneakers', team). mod: ready-made numbers.

export const UPGRADES = [
  { id: 'sneakers', tier: 1, name: 'Squeaky Sneakers', icon: 'bolt', good: 'Everyone runs 8% faster', bad: 'Everybody hears it', mod: { speed: 1.08 } },
  { id: 'belt', tier: 1, name: 'Turbo Belt', icon: 'cash', good: 'Scanning is 25% faster', bad: 'Two misses shoot the goods away', mod: { scan: 0.75 } },
  { id: 'jumbo', tier: 1, name: 'Jumbo Boxes', icon: 'box', good: 'Boxes hold 7', bad: 'They fly 20% shorter', mod: { units: 7, boxRange: 0.8 } },
  { id: 'bolts', tier: 1, name: 'Bolted Shelves', icon: 'wrench', good: 'Shelves are hard to topple', bad: 'People bounce off them', mod: { fall: 170 } },
  { id: 'mop', tier: 1, name: 'Third Mop', icon: 'mop', good: 'One more mop, wider', bad: 'More wet floor', mod: { mopR: 1.3 } },
  { id: 'loyalty', tier: 1, name: 'Loyalty Cards', icon: 'heart', good: 'Happy shoppers pay 12% more', bad: 'Nothing. Everyone hates that', mod: { pay: 1.12 } },
  { id: 'engines', tier: 1, name: 'Cart Engines', icon: 'fire', good: 'Carts go 7.4 m/s', bad: 'Every ram fells a shelf', mod: { cart: 7.4 } },
  { id: 'soles', tier: 1, name: 'Grippy Soles', icon: 'shield', good: '60% fewer slips', bad: 'Jam sticks twice as long', mod: { slip: 0.4, sticky: 2 } },
  { id: 'pallets', tier: 1, name: 'Bigger Pallets', icon: 'box', good: 'Four boxes per stack, faster', bad: 'Nothing at all', mod: { stack: 4, every: 6 } },
  { id: 'coffee', tier: 2, name: 'Coffee Machine', icon: 'sun', good: 'A mug: +25% speed for 8 s', bad: 'Two mugs: JITTERS' },
  { id: 'trampoline', tier: 2, name: 'Trampoline', icon: 'arrow', good: 'Launches people 7 m to the tills', bad: 'Also shoppers' },
  { id: 'kiosk', tier: 2, name: 'Self-Checkout', icon: 'cash', good: 'Serves short lists alone', bad: 'Jams until slapped' },
  { id: 'samples', tier: 2, name: 'Free Samples', icon: 'gift', good: 'Shoppers near it stay calm', bad: 'Wants a refill every 30 s' },
  { id: 'gate', tier: 2, name: 'Security Gate', icon: 'lock', good: 'Slows thieves at the door', bad: 'Goes off for clerks too' },
  { id: 'golf', tier: 2, name: 'Golf Clubs', icon: 'flag', good: 'Mr. Crumb skips a visit', bad: 'The next one costs $40', modes: ['team'] },
  { id: 'insurance', tier: 2, name: 'Insurance', icon: 'coin', good: 'First fallen shelf pays $60', bad: 'People will try', modes: ['team'] },
  { id: 'billboard', tier: 2, name: 'Billboard', icon: 'flag', good: 'More shoppers choose you', bad: 'They read slowly', modes: ['rival'], mod: { weight: 1.2 } },
  { id: 'doormat', tier: 2, name: 'Slippery Doormat', icon: 'drop', good: 'Raiders slide in', bad: 'So does everybody else', modes: ['rival'] },
];
export const UPGRADE = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
