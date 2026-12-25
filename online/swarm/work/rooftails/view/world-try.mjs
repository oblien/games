const R='/home/games/online/games/rooftails/src/';
const {bakeField,sampleField}=await import(R+'view/field.js');const {buildRound}=await import(R+'core/dress.js');const {placeFixtures}=await import(R+'core/space.js');const {KINDS}=await import(R+'core/tables.js');
for(const w of ['market','village']){
 const world=(await import(R+'worlds/'+w+'/index.js')).default;const r=buildRound(world,1,world.layout.zones.map(()=>true));let t=performance.now(),worst=0;
 const g=bakeField(world.layout,r.space,{sun:[.4,.7,.5]});let f,n=0;for(;;){const q=performance.now();const s=g.next();worst=Math.max(worst,performance.now()-q);n++;if(s.done){f=s.value;break}}
 console.log(w,'field ms',(performance.now()-t).toFixed(0),'steps',n,'worst',worst.toFixed(0),'grid',f.nx,f.ny,f.nz,'lamps',world.layout.lamps.length,'props',r.props.length);
 t=performance.now();const c=world.kit.scene(world.layout);let tri=0;for(const m of c){tri+=m.mesh.triangles;console.log(' ',m.name,m.zone,m.mesh.triangles,m.far??'')}console.log(' scene',tri,(performance.now()-t).toFixed(0));
 t=performance.now();let near=0,far=0,worstK='';let max=0;for(const k of KINDS){const a=world.kit.prop(k.id,0,0).triangles,b=world.kit.prop(k.id,0,1).triangles;near+=a;far+=b;if(a>max){max=a;worstK=k.id}}console.log(' props avg',(near/39).toFixed(0),(far/39).toFixed(0),'max',worstK,max,(performance.now()-t).toFixed(0));
 let sumN=0,sumF=0;for(const p of r.props){sumN+=world.kit.prop(KINDS[p.kind].id,0,0).triangles}console.log(' all props near',sumN);
}
