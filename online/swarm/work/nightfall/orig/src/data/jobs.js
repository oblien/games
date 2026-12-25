// Jobs: solo and buddy. Owner: jobs. `typical` and `min` in seconds (the host refuses faster answers), `steps` = what the progress ring counts.
// built: false makes the conductor deal `alt` at that station instead, so an unfinished mini game never blocks a round.

/** @typedef {{id:string,name:string,verb:string,icon:string,typical:number,min:number,steps:number,alt:string|null,built:boolean,p:number,help:string}} JobKind */
/** @type {Record<string, JobKind>} */
export const JOBS = {
  bubbles: { id: 'bubbles', name: 'Pop the Bubbles', verb: 'Pop', icon: 'bubbles', typical: 6, min: 2, steps: 10, alt: null, built: true, p: 1, help: 'Tap ten bubbles. Gold pops its neighbours' },
  inky: { id: 'inky', name: 'Feed Inky', verb: 'Feed', icon: 'octopus', typical: 7, min: 3, steps: 4, alt: 'bubbles', built: true, p: 1, help: 'Drag a fish in while the mouth is open' },
  signals: { id: 'signals', name: 'Track Signals', verb: 'Track', icon: 'radar', typical: 8, min: 4, steps: 4, alt: 'bubbles', built: true, p: 1, help: 'Tap a blip when the line crosses it' },
  radio: { id: 'radio', name: 'Tune the Radio', verb: 'Tune', icon: 'radio', typical: 8, min: 3.5, steps: 3, alt: 'signals', built: true, p: 2, help: 'Turn the knob until both waves match' },
  wires: { id: 'wires', name: 'Connect Wires', verb: 'Connect', icon: 'wires', typical: 6, min: 2, steps: 4, alt: 'bubbles', built: true, p: 1, help: 'Drag each cable to its symbol' },
  weld: { id: 'weld', name: 'Weld the Crack', verb: 'Weld', icon: 'torch', typical: 7, min: 3, steps: 10, alt: 'wires', built: true, p: 1, help: 'Follow the crack with the torch' },
  steam: { id: 'steam', name: 'Vent the Steam', verb: 'Vent', icon: 'valve', typical: 8, min: 3, steps: 3, alt: 'fill', built: true, p: 1, help: 'Spin the wheels until the needle is green' },
  filter: { id: 'filter', name: 'Unclog the Filter', verb: 'Unclog', icon: 'filter', typical: 6, min: 2.4, steps: 4, alt: 'bubbles', built: true, p: 1, help: 'Grab the gunk and pull until it snaps' },
  crates: { id: 'crates', name: 'Stack the Crates', verb: 'Stack', icon: 'crate', typical: 9, min: 4, steps: 4, alt: 'sort', built: true, p: 1, help: 'Tap to drop. Build a tower of four' },
  sort: { id: 'sort', name: 'Sort the Catch', verb: 'Sort', icon: 'fish', typical: 8, min: 3.5, steps: 10, alt: 'bubbles', built: true, p: 1, help: 'Fish left, boots right' },
  fill: { id: 'fill', name: "Fill 'er Up", verb: 'Pump', icon: 'battery', typical: 7, min: 3, steps: 3, alt: 'bubbles', built: true, p: 1, help: 'Hold to pump, let go in the green band' },
  pulse: { id: 'pulse', name: 'Check the Pulse', verb: 'Check', icon: 'heartbeat', typical: 7, min: 3.5, steps: 8, alt: 'signals', built: true, p: 2, help: 'Tap the heartbeat back' },
  scan: { id: 'scan', name: 'Body Scan', verb: 'Scan', icon: 'scan', typical: 7, min: 7, steps: 7, alt: null, built: true, p: 1, help: 'Stand still. Everybody can see you are crew' },
  noodles: { id: 'noodles', name: 'Cook the Noodles', verb: 'Cook', icon: 'bowl', typical: 8, min: 3, steps: 6, alt: 'sort', built: true, p: 2, help: 'Follow the ticket, then flip' },
  kelp: { id: 'kelp', name: 'Water the Kelp', verb: 'Water', icon: 'plant', typical: 7, min: 2.5, steps: 5, alt: 'fill', built: true, p: 2, help: 'Sweep the hose over the dry pots' },
  crabs: { id: 'crabs', name: 'Shoo the Crabs', verb: 'Shoo', icon: 'crab', typical: 6, min: 2.4, steps: 8, alt: 'bubbles', built: true, p: 2, help: 'Tap eight crabs' },
  scrub: { id: 'scrub', name: 'Scrub the Porthole', verb: 'Scrub', icon: 'porthole', typical: 7, min: 2.5, steps: 10, alt: 'bubbles', built: true, p: 1, help: 'Wipe the glass clean' },
  dish: { id: 'dish', name: 'Aim the Dish', verb: 'Aim', icon: 'dish', typical: 7, min: 4, steps: 4, alt: 'signals', built: true, p: 2, help: 'Keep the ring on the satellite' },
  drill: { id: 'drill', name: 'Drill the Core', verb: 'Drill', icon: 'drill', typical: 8, min: 4, steps: 3, alt: 'fill', built: false, p: 2, help: 'Hold to drill, let go before it overheats' },
  beds: { id: 'beds', name: 'Make the Beds', verb: 'Fold', icon: 'bed', typical: 5, min: 1.6, steps: 4, alt: 'filter', built: false, p: 3, help: 'Swipe the blankets flat' },
};

/** Buddy jobs. panel: false = played in the world with the stick (Heavy Crate). parts = the two ends, both players see what the other one does. */
export const DUOS = {
  crank: { id: 'crank', name: 'Twin Crank', icon: 'crank', panel: true, typical: 8, min: 5, limit: 40, built: true, p: 1, parts: ['Left handle', 'Right handle'], help: 'You, me, you, me. Never twice' },
  keys: { id: 'keys', name: 'Crossed Keys', icon: 'key', panel: true, typical: 8, min: 5, limit: 45, built: true, p: 1, parts: ['Key one', 'Key two'], help: 'Turn together on NOW' },
  crate: { id: 'crate', name: 'Heavy Crate', icon: 'crate', panel: false, typical: 12, min: 6, limit: 60, built: false, p: 2, parts: ['Front', 'Back'], help: 'Carry it to the sub. Stay together' },
  claw: { id: 'claw', name: 'Blind Claw', icon: 'claw', panel: true, typical: 12, min: 6, limit: 60, built: false, p: 2, parts: ['Eyes', 'Claw'], help: 'One sees, the other one moves' },
};
