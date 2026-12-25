const R='/home/games/online/games/rooftails/src/';
const {bakeField}=await import(R+'view/field.js');const {buildRound}=await import(R+'core/dress.js');
const world=(await import(R+'worlds/market/index.js')).default;const r=buildRound(world,1,world.layout.zones.map(()=>true));
for(let k=0;k<2;k++){const g=bakeField(world.layout,r.space,{sun:[.4,.7,.5]});const out=[];for(;;){const q=performance.now();const s=g.next();out.push((performance.now()-q).toFixed(0)+'@'+(s.done?'end':s.value.toFixed(2)));if(s.done)break}console.log(out.join(' '))}
