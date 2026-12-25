export default [
  { name: 'g1-play', open: { arena: 'acre', size: 'xl', seconds: 40 }, js: 'lab.step(3)' },
  { name: 'g1-close', js: "lab.view.gfx; lab.frame.mowers[0].width=3.1; lab.mowFor(3); lab.step(2)" },
  { name: 'g1-results', js: "lab.frame.screen='results'; lab.skip(6)" },
];
