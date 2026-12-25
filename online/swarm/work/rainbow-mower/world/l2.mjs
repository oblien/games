export default [
  { name: 'a-acre', open: { arena: 'acre', size: 'xl', seconds: 30 }, js: 'lab.step(3)' },
  { name: 'a-acre-title', js: "lab.frame.screen='title'; lab.skip(4)" },
  { name: 'a-acre-results', js: "lab.frame.screen='results'; lab.skip(8)" },
  { name: 'a-moat', open: { arena: 'moat', size: 'xl', seconds: 30 }, js: 'lab.step(3)' },
  { name: 'a-moat-title', js: "lab.frame.screen='title'; lab.skip(4)" },
];
