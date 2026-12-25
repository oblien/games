const R='/home/games/online/games/rooftails/src/';
const THREE=await import('/home/games/node_modules/three/build/three.module.js').catch(()=>import('three'));
const {createCats}=await import(R+'view/cats.js');
const {createPropField,INNOCENTS}=await import(R+'view/props.js');
const {createLightUniforms,surfaceMaterial}=await import(R+'view/surface.js');
const {createFeed}=await import(R+'dev/feed.js');
const {greybox}=await import(R+'worlds/greybox/index.js').then(m=>({greybox:m.default??m.greybox??Object.values(m)[0]}));
console.log(Object.keys(greybox));
let t=performance.now();const lap=(n)=>{const q=performance.now();console.log(n,(q-t).toFixed(1));t=q};
const scene=new THREE.Scene(),light=createLightUniforms();lap('light');
const cats=createCats(scene,light);lap('cats');
const props=createPropField(scene,light,surfaceMaterial(light));
for(const _ of props.build(greybox.kit));lap('props');
const feed=createFeed({worlds:{greybox},world:'greybox',role:'hider'});
feed.set({kind:'barrel',x:1,z:3,yaw:20,pitch:-12});
const cam=new THREE.PerspectiveCamera(56,1.7,.07,200);
let f=feed.update(1/30,{});props.load(f.round);let clock=0;
for(let i=0;i<300;i++){f=feed.update(1/30,{});clock+=1/30;cam.position.set(f.camera.x,f.camera.y,f.camera.z);props.update(f,clock,1/30,cam.position);cats.update(f,clock,1/30,cam,null,props);}
lap('300 pictures');
console.log('used',cats.solid.used,'mover0',props.poses[INNOCENTS],f.movers[0],'camera',f.camera);
const M=props.mesh._matricesTexture.image.data;console.log(Array.from(M.slice(INNOCENTS*16,INNOCENTS*16+16)).map(v=>v.toFixed(2)).join(' '));
let bad=0;for(const v of cats.solid.batch._matricesTexture.image.data)if(v!==v)bad++;for(const v of M)if(v!==v)bad++;console.log('NaN',bad);
{
const b=props.mesh;cam.position.set(f.camera.x,f.camera.y,f.camera.z);cam.rotation.set(f.camera.pitch,f.camera.yaw,0,'YXZ');cam.updateMatrixWorld();cam.updateProjectionMatrix();scene.updateMatrixWorld(true);
b.onBeforeRender({},scene,cam,b.geometry,b.material);
const ind=Array.from(b._indirectTexture.image.data.slice(0,b._multiDrawCount));console.log('drawn',b._multiDrawCount,'has 420',ind.includes(420),b._instanceInfo[420],b._multiDrawCounts[ind.indexOf(420)],b._multiDrawStarts[ind.indexOf(420)]);
const s=new THREE.Sphere();b.getBoundingSphereAt(b._instanceInfo[420].geometryIndex,s);console.log(s);
console.log(greybox.layout.places.slice(0,8));
}
