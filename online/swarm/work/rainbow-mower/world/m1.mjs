export default [
  { name: 'm1-lava-warn', open: { arena: 'lava', size: 'xl', seconds: 25 }, js: "lab.frame.mowers[0].x=8; lab.frame.mowers[0].z=2; lab.event({type:'arena',name:'river',state:0,x:0,z:0,data:4}); lab.skip(2.2)" },
  { name: 'm1-lava-run', js: "lab.frame.arena.props.forEach((p,i)=>p.kind==='river'&&lab.prop(i,true)); lab.skip(2)" },
  { name: 'm1-glacier-ice', open: { arena: 'glacier', size: 'xl', seconds: 25 }, js: "lab.frame.mowers[0].x=5; lab.frame.mowers[0].z=2; lab.frame.arena.props.forEach((p,i)=>p.kind==='freeze'&&lab.prop(i,true)); lab.skip(3)" },
  { name: 'm1-garden', open: { arena: 'prism', size: 'g4', mode: 'garden', count: 4, seconds: 25 }, js: 'lab.step(1)' },
  { name: 'm1-feud', open: { arena: 'acre', size: 'f2', mode: 'feud', count: 4, seconds: 8 }, js: "lab.frame.mowers[0].x=-4; lab.frame.mowers[0].z=2; lab.skip(1)" },
  { name: 'm1-lobby', open: { arena: 'acre', size: 'porch', mode: 'lobby', count: 5, seconds: 20, screen: 'lobby' }, js: 'lab.step(1)' },
  { name: 'm1-greens-title', open: { arena: 'greens', size: 'xl', seconds: 30, screen: 'title' }, js: 'lab.step(1)' },
];
