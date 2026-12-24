'use strict';
function initializeGame(){
const $=id=>document.getElementById(id);
const T=THREE;
const scene=new T.Scene();
scene.background=new T.Color('#739686');
scene.fog=new T.FogExp2('#739686',.012);
// WebGL context creation is not guaranteed to succeed on the first try. A
// canvas that has just refused one context can refuse every later one even for
// attribute sets it would otherwise accept, so each retry gets a fresh canvas
// in place of the one before it, and the last attempt asks for the least any
// device could be expected to give. Three r185 needs WebGL2; a device that only
// has WebGL1 never reaches here, because the boot check sends it to the 2D
// fallback instead.
const renderer=(()=>{
 let canvas=$('world'),lastError=null;
 const attempts=[
  {antialias:true,alpha:false,powerPreference:'high-performance'},
  {antialias:false,alpha:false,powerPreference:'default'},
  {antialias:false,alpha:false,powerPreference:'low-power'},
  {antialias:false,alpha:true}
 ];
 for(let i=0;i<attempts.length;i++){
  if(i>0){const fresh=canvas.cloneNode(false);canvas.parentNode.replaceChild(fresh,canvas);canvas=fresh;}
  try{return new T.WebGLRenderer({canvas,...attempts[i]});}catch(err){lastError=err;}
 }
 throw lastError||new Error('WebGLRenderer unavailable');
})();
// A phone reporting devicePixelRatio 3 asks for 2.96 million shaded pixels on a
// 390px screen. Two is 1.3 million and is still finer than the screen can show.
// Two is also the most this ever asks for: the frame timer further down takes it
// back from there on a phone that cannot keep up, because fill rate is what a
// phone runs out of first and its cost is the square of this number.
const maxScale=Math.min(window.devicePixelRatio,2);
let renderScale=maxScale;
renderer.setPixelRatio(renderScale);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.18;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
const camera=new T.PerspectiveCamera(58,1,.1,250);
const gl=renderer.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info');
const software=/swiftshader|llvmpipe|software/i.test(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'');
if(software){renderer.shadowMap.enabled=false;renderScale=.65;renderer.setPixelRatio(renderScale);scene.fog.density=.019;}
const minScale=software?.65:1;
const hemi=new T.HemisphereLight('#cde9d6','#203324',1.15);scene.add(hemi);
const sun=new T.DirectionalLight('#ffdc92',2.3);sun.position.set(-15,28,-30);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-19,right:19,top:35,bottom:-17,near:1,far:95});sun.shadow.normalBias=.05;sun.shadow.bias=-.0002;scene.add(sun);scene.add(sun.target);
const fill=new T.DirectionalLight('#bce8ce',.65);fill.position.set(8,5,8);scene.add(fill);
if(!software){try{const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new T.RoomEnvironment(),.025).texture;pmrem.dispose();scene.environmentIntensity=.32;}catch(_){}}
const world=new T.Group();scene.add(world);
let seed=8240;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function mat(color,options={}){return new T.MeshStandardMaterial({color,roughness:.88,metalness:0,...options});}
function canvasTexture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;}
const stoneTex=canvasTexture(512,512,(c,w,h)=>{
 c.fillStyle='#a68c53';c.fillRect(0,0,w,h);
 for(let i=0;i<14000;i++){const a=rand();c.fillStyle=a>.5?'rgba(249,223,147,.13)':'rgba(39,45,26,.14)';c.fillRect(rand()*w,rand()*h,rand()*3+1,rand()*3+1);}
 for(let y=0;y<4;y++)for(let x=0;x<3;x++){
 const xx=x*172+(y%2)*22,yy=y*128;c.fillStyle=['#bba168','#c3a771','#bda06b','#c7ad77'][Math.floor(rand()*4)];c.globalAlpha=.45;c.fillRect(xx+3,yy+3,166,121);c.globalAlpha=1;
 c.strokeStyle='#6b6948';c.lineWidth=3;c.strokeRect(xx+2,yy+2,169,125);c.strokeStyle='#d4bb81';c.lineWidth=2;c.beginPath();c.moveTo(xx+5,yy+125);c.lineTo(xx+5,yy+5);c.lineTo(xx+166,yy+5);c.stroke();
 c.strokeStyle='#77754f';c.lineWidth=.7;c.beginPath();c.moveTo(xx+30,yy);c.lineTo(xx+45,yy+20);c.lineTo(xx+40,yy+38);c.lineTo(xx+54,yy+55);c.stroke();
 for(let j=0;j<7;j++){c.fillStyle='rgba(75,94,39,.3)';c.beginPath();c.ellipse(xx+rand()*170,yy+rand()*10,rand()*15+3,rand()*6+1,0,0,7);c.fill();}
 }
});
const carvTex=canvasTexture(256,256,(c,w,h)=>{
 c.fillStyle='#a48b54';c.fillRect(0,0,w,h);for(let i=0;i<6000;i++){c.fillStyle=rand()>.5?'#b69c6433':'#554f3322';c.fillRect(rand()*w,rand()*h,2,2)}
 c.strokeStyle='#665b37';c.lineWidth=9;c.strokeRect(13,13,230,230);c.lineWidth=7;
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){let x=32+i*105,y=32+j*105;c.beginPath();c.moveTo(x,y+74);c.lineTo(x,y);c.lineTo(x+78,y);c.lineTo(x+78,y+72);c.lineTo(x+27,y+72);c.lineTo(x+27,y+29);c.lineTo(x+52,y+29);c.lineTo(x+52,y+48);c.stroke();}
 c.strokeStyle='#d0b978';c.lineWidth=2;c.strokeRect(19,19,220,220);
});
const barkTex=canvasTexture(128,256,(c,w,h)=>{c.fillStyle='#584f33';c.fillRect(0,0,w,h);for(let i=0;i<150;i++){c.strokeStyle=rand()>.5?'#293c2a88':'#a2945a55';c.lineWidth=rand()*3+1;c.beginPath();let x=rand()*w;c.moveTo(x,0);for(let y=0;y<=h;y+=20)c.lineTo(x+rand()*8,y);c.stroke();}});
const stone=mat('#dfc58b',{map:stoneTex}),darkStone=mat('#b89c61',{map:stoneTex}),carved=mat('#dec38b',{map:carvTex});
// Every file the game fetches at run time, spelled out in full. What gets
// published is worked out by reading the page's own text for the paths it
// names, so a path assembled with '+' or given as a bare filename names
// nothing: the file stays behind, plays perfectly on the machine it was built
// on, and answers 404 in the browser of the person who was sent the link.
const ASSETS={stone:'assets/stone.jpg',carved:'assets/carved.jpg',fern:'assets/fern.glb',runner:'assets/runner.glb',guardian:'assets/guardian.glb',log:'assets/log.glb',magnet:'assets/magnet.glb',jade:'assets/jadeamulet.glb',motion:'assets/motion.json',music:'assets/jungle.mp3'};
// The road is stone, so the stones the road breaks into are the road's own: the
// pale raw colour of a face that has just split, and the dark line of a crack
// that ran on into the slab that is still there. Declared with the other road
// materials because the loader below hands the stone texture to all of them.
const paleStone=mat('#f7ecc9'),crackStone=mat('#6b5a39');
// What is under the road when a lane of it is missing. It is deliberately not
// in the list that gets the bright loaded stone handed to it below: this is the
// one surface in the game that has to stay dark, because the whole job of it is
// to be the opposite of road from a long way off.
const chasmStone=mat('#2b3126',{map:stoneTex});
const textureLoader=new T.TextureLoader();
for(const [file,materials] of [[ASSETS.stone,[stone,darkStone,paleStone]],[ASSETS.carved,[carved]]])textureLoader.load(file,t=>{t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());for(const m of materials){m.map=t;m.color.set('#f0e0bd');m.bumpMap=software?null:t;m.bumpScale=.065;m.needsUpdate=true;}});
const moss=mat('#5f8148',{emissive:'#16301a',emissiveIntensity:.5}),bark=mat('#b4a273',{map:barkTex});
const gold=mat('#ffd058',{metalness:.72,roughness:.26,emissive:'#b57609',emissiveIntensity:.32});
const jade=mat('#68ebbe',{roughness:.2,metalness:.25,emissive:'#1faa87',emissiveIntensity:.8});
// Pickup identity: the magnet is cold steel with red poles, the jade charm is green with a gold rim.
const steel=mat('#cdd6de',{metalness:.86,roughness:.24});
const magnetRed=mat('#d8392b',{roughness:.45,emissive:'#651008',emissiveIntensity:.35});
const magnetGlow=mat('#ff6a52',{roughness:.4,emissive:'#e03a1e',emissiveIntensity:1.1,transparent:true,opacity:.85});
const jadeGlow=mat('#8dffd8',{roughness:.3,emissive:'#25d6a6',emissiveIntensity:1.1,transparent:true,opacity:.85});
const dark=mat('#304b3d'),woodCut=mat('#bc9960');
const geo={box:new T.BoxGeometry(1,1,1),cylinder:new T.CylinderGeometry(1,1,1,10),sphere:new T.SphereGeometry(1,10,7),leaf:new T.SphereGeometry(1,6,4)};
function mesh(g,m,parent,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function box(p,m,x,y,z,sx,sy,sz){let geometry=geo.box;if(m===carved){geometry=geo.box.clone();const uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++){const face=Math.floor(i/4);const u=face<2?sz:sx,v=face===2||face===3?sz:sy;uv.setXY(i,uv.getX(i)*Math.max(1,u/1.8),uv.getY(i)*Math.max(1,v/1.8));}}return mesh(geometry,m,p,x,y,z,sx,sy,sz);}
// One stone of the paving sheet, on one slab.
//
// The sheet is five stones across and four down. A whole sheet squeezed onto a
// face keeps its five joints but loses their spacing, so the stones come out
// long and the surface reads as boards: which is what the walkway lane bands
// and the two rail caps looked like. This takes a single stone out of the sheet
// instead, so a slab is a stone whatever shape the slab happens to be. u0 and v0
// choose which one, and a run walks across the sheet so neighbours differ.
function flagBox(p,m,x,y,z,sx,sy,sz,u0,v0){
 const geometry=geo.box.clone(),uv=geometry.attributes.uv;
 for(let i=0;i<uv.count;i++){if(Math.floor(i/4)!==2)continue;
  uv.setXY(i,u0+uv.getX(i)*.2,v0+uv.getY(i)*.25);}
 return mesh(geometry,m,p,x,y,z,sx,sy,sz);
}
// A lane band or a rail cap, laid as stones rather than as one stretched box.
// Four to a segment puts a joint every two metres, which is the course spacing
// the deck itself already has.
function paveRun(p,m,x,y,z,w,h,u0,v0){
 for(let k=0;k<4;k++)flagBox(p,m,x,y,z-SEG/2+SEG/8+k*SEG/4,w,h,SEG/4-.09,.2*((u0+k)%5),.25*((v0+k)%4));
}
// Every face of a box, sized from that face's own width and height in metres.
//
// The walkway wants a whole stone per slab, which is what flagBox gives it. A
// beam wants the opposite: the gateway's lintel is nearly twelve metres long and
// under a metre tall, and a whole sheet stretched across that face turns the
// square stones into long bands with the grain of sawn timber, which is what it
// looked like. Sizing each face against a two metre stone costs nothing and the
// stone stays stone whatever shape the block it is cut into.
function stoneSized(g,sx,sy,sz,u0,v0){
 const uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++){
  const face=Math.floor(i/4),u=face<2?sz:sx,v=(face===2||face===3)?sz:sy;
  uv.setXY(i,u0+uv.getX(i)*u/10,v0+uv.getY(i)*v/8);
 }
 return g;
}
function stoneBox(p,m,x,y,z,sx,sy,sz,u0,v0){return mesh(stoneSized(geo.box.clone(),sx,sy,sz,u0||0,v0||0),m,p,x,y,z,sx,sy,sz);}
function cylinderBetween(parent,a,b,r1,r2,m){const dir=new T.Vector3().subVectors(b,a);const o=new T.Mesh(new T.CylinderGeometry(r2,r1,dir.length(),7),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());parent.add(o);o.castShadow=true;return o;}
function leafGeometry(){const pos=[],uv=[],ind=[];for(let i=0;i<=8;i++){let t=i/8;let width=Math.sin(t*Math.PI)*.46;pos.push(-width,t*.22, t*2.5, width,t*.22+.09*Math.sin(t*Math.PI),t*2.5);uv.push(0,t,1,t);if(i<8){let n=i*2;ind.push(n,n+1,n+2,n+1,n+3,n+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();return g;}
const leafGeo=leafGeometry();
// Foliage is DoubleSide, so a leaf turned away from the sun is lit only by the
// hemisphere ground colour; without a little emissive those leaves go black and
// the palms read as shards of broken geometry rather than as leaves.
const leafMats=['#3d7a48','#4c8a51','#5d9a5b','#74ab63','#33693f'].map(c=>mat(c,{side:T.DoubleSide,roughness:.86,emissive:'#17361d',emissiveIntensity:.9}));
function fern(parent,x,y,z,size=1){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(size);parent.add(g);for(let i=0;i<9;i++){const l=new T.Mesh(leafGeo,leafMats[i%5]);l.rotation.set(-.2-rand()*.55,i*2.4,rand()*.15);l.scale.set(.4+rand()*.25,1,.7+rand()*.5);g.add(l);}return g;}
function palm(parent,x,y,z,height=12){const g=new T.Group();g.position.set(x,y,z);parent.add(g);cylinderBetween(g,new T.Vector3(),new T.Vector3(.5,height,0),.45,.2,bark);for(let i=0;i<10;i++){const l=new T.Mesh(leafGeo,leafMats[i%5]);l.position.set(.5,height,0);l.rotation.set(.05+rand()*.2,i*Math.PI/5,0);l.scale.set(1.1,2,2.9+rand());g.add(l);}return g;}
function pillar(parent,x,z,h=7){const g=new T.Group();g.position.set(x,0,z);parent.add(g);box(g,darkStone,0,.3,0,2.4,.6,2.3);box(g,stone,0,.8,0,1.85,.4,1.85);box(g,carved,0,h*.5,0,1.35,h-1.8,1.4);box(g,carved,0,h-1.05,0,2.05,.65,2);box(g,darkStone,0,h-.55,0,2.5,.4,2.5);box(g,moss,0,h-.3,0,2.35,.13,2.4);fern(g,0,h-.21,0,1.1);const pts=[];for(let i=0;i<12;i++)pts.push(new T.Vector3(.78+Math.sin(i*.8)*.2,h-i*h/11,.65+Math.cos(i*.6)*.15));const vine=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),20,.065,4,false),moss);g.add(vine);return g;}
function guardian(parent,x,y,z,size=1){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(size);parent.add(g);box(g,darkStone,0,.2,0,1.6,.4,1.5);box(g,carved,0,1.2,0,1.25,1.6,1.1);box(g,stone,0,2.22,.02,1.6,.7,1.45);box(g,dark,0,1.75,.59,.85,.42,.07);box(g,stone,0,1.7,.7,.25,.65,.22);for(const s of [-1,1]){box(g,darkStone,s*.36,1.96,.67,.48,.22,.22);mesh(geo.sphere,jade,g,s*.34,1.88,.72,.10,.07,.055);box(g,stone,s*.33,1.31,.62,.15,.32,.15);}box(g,stone,0,1.15,.67,.8,.17,.17);box(g,moss,0,2.62,0,1.5,.12,1.3);return g;}
// The pool has to cover what is drawn plus the recycling margin, and no more:
// 24 segments is 192m against a 150m view and a 16m tail.
const segments=[];const SEG=8,COUNT=24;
function buildSegment(i){const g=new T.Group();world.add(g);const floor=new T.Group();g.add(floor);
 box(floor,darkStone,0,-.7,0,7.6,1.3,SEG-.02);box(floor,stone,0,-.1,0,7.4,.25,SEG-.04);
 for(let lane=-1;lane<=1;lane++)paveRun(floor,stone,lane*2.32,.035,0,2.26,.07,lane+1,lane+2);
 for(const side of [-1,1]){
 box(floor,moss,side*3.52,.08,0,.21,.12,SEG);
 box(floor,darkStone,side*3.95,-.15,0,.75,.8,SEG);
 paveRun(floor,stone,side*3.98,.32,0,.75,.24,side+2,side+1);
 for(let j=-1;j<=1;j++){box(floor,carved,side*3.99,.74,j*3.25,.66,.78,.64);box(floor,stone,side*3.99,1.2,j*3.25,.91,.18,.87);}
 if(i%3===0){box(floor,stone,side*3.99,1.0,0,.27,.3,7.5);}
 if(i%4===0)pillar(g,side*5.1,0,6.2+rand()*2);
 if(i%5===0)guardian(g,side*5,-.1,3,.95);
 const rock=mesh(geo.sphere,mat(side<0?'#3b6450':'#466b50'),g,side*(13+rand()*5),-9,-2,5+rand()*3,7+rand()*3,7);rock.rotation.z=rand();
 for(let j=0;j<3;j++)fern(g,side*(5.2+rand()*7),rand()*1.5-1.5,(rand()-.5)*8,1.5+rand());
 if(i%2===0){palm(g,side*(9+rand()*4),-2,rand()*5,12+rand()*8);}
 const tree=new T.Group();tree.position.set(side*(15+rand()*8),-8,rand()*8);g.add(tree);cylinderBetween(tree,new T.Vector3(),new T.Vector3(-side*2,24,0),1.5,.5,bark);
 for(let j=0;j<4;j++){let crown=mesh(geo.sphere,leafMats[(i+j)%5],tree,-side*(1+rand()*5),20+rand()*5,rand()*10-5,5+rand()*3,3+rand()*3,5+rand()*3);crown.castShadow=false;}
 }
 if(i%8===2){for(const side of [-1,1])pillar(g,side*4.85,0,10);box(g,carved,0,9,0,10.5,1.5,2.5);stoneBox(g,stone,0,10.1,0,11.8,.65,3);for(let j=0;j<4;j++)box(g,carved,0,10.7+j*.55,0,7-j*1.5,.55,2.8-j*.3);}
 segments.push({g,floor,index:i,base:i*SEG});
}
// Merge every mesh under a group into as few draws as the materials allow.
//
// Two things here that merging by material OBJECT does not do. Materials that
// render identically are treated as one: the deck's stone and dark stone are
// two objects carrying the same texture and the same colour, and they were two
// draws a segment for nothing. And an untextured material's colour is baked
// into vertex colours, so the five leaf greens, the moss and the rocks collapse
// into a single draw without a pixel changing: white base colour multiplied by
// the vertex colour is exactly what the material colour would have drawn.
//
// A mesh that already carries baked colours keeps them, so a group that has
// been merged once can be merged again after more is added to it.
function mergeStatic(root){
 root.updateMatrixWorld(true);
 const buckets=new Map(),inv=new T.Matrix4().copy(root.matrixWorld).invert();
 root.traverse(o=>{
  if(!o.isMesh||Array.isArray(o.material))return;
  const m=o.material;
  const key=[m.map?m.map.uuid:'#colour',m.side,m.emissive.getHexString(),m.emissiveIntensity,m.metalness,m.roughness,m.transparent?m.opacity:1,m.flatShading?1:0,m.map?m.color.getHexString():''].join('|');
  let b=buckets.get(key);
  if(!b){b={source:m,vertexColour:!m.map,positions:[],normals:[],uvs:[],colors:[],indices:[],count:0};buckets.set(key,b);}
  const matrix=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),normalMatrix=new T.Matrix3().getNormalMatrix(matrix);
  const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,uv=o.geometry.attributes.uv,vc=o.geometry.attributes.color,v=new T.Vector3();
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(matrix);b.positions.push(v.x,v.y,v.z);
   v.fromBufferAttribute(n,i).applyMatrix3(normalMatrix).normalize();b.normals.push(v.x,v.y,v.z);
   b.uvs.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
   if(b.vertexColour){if(vc)b.colors.push(vc.getX(i),vc.getY(i),vc.getZ(i));else b.colors.push(m.color.r,m.color.g,m.color.b);}
  }
  const index=o.geometry.index;if(index)for(let i=0;i<index.count;i++)b.indices.push(index.getX(i)+b.count);else for(let i=0;i<p.count;i++)b.indices.push(i+b.count);
  b.count+=p.count;
 });
 root.clear();
 for(const b of buckets.values()){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.positions,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(b.normals,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(b.uvs,2));
  if(b.vertexColour)g.setAttribute('color',new T.Float32BufferAttribute(b.colors,3));
  g.setIndex(b.indices);
  const src=b.source;
  const m=b.vertexColour?new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:src.side,emissive:src.emissive.clone(),emissiveIntensity:src.emissiveIntensity,metalness:src.metalness,roughness:src.roughness,transparent:src.transparent,opacity:src.opacity,flatShading:src.flatShading}):src;
  const mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
 }
}
for(let i=0;i<COUNT;i++)buildSegment(i);
for(const seg of segments){seg.g.remove(seg.floor);mergeStatic(seg.g);mergeStatic(seg.floor);seg.g.add(seg.floor);}
// Started here rather than when the explorer mesh lands: the run motion is
// wanted the moment he is on screen, and asking for it now means the two
// downloads overlap instead of queueing.
const motionReady=fetch(ASSETS.motion).then(r=>{if(!r.ok)throw Error('Motion unavailable');return r.json();});
new T.GLTFLoader().load(ASSETS.fern,gltf=>{
 const root=gltf.scene;const b=new T.Box3().setFromObject(root),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());root.scale.setScalar(3.5/size.x);root.position.set(-center.x*root.scale.x,-b.min.y*root.scale.y,-center.z*root.scale.z);root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material.roughness=.9;}});
 for(const seg of segments){if(seg.index%(software?4:2))continue;for(const side of [-1,1]){const plant=new T.Group();plant.add(root.clone(true));plant.position.set(side*5.8,.1,1.7);plant.rotation.y=side*.6;plant.scale.setScalar(.9+rand()*.4);seg.g.add(plant);}}
 // The plants arrive after their segment was merged, so a segment that just
 // took two of them is merged again: otherwise every plant is its own draws.
 for(const seg of segments){seg.g.remove(seg.floor);mergeStatic(seg.g);seg.g.add(seg.floor);}
},undefined,e=>console.error('Foliage asset',e));
const temple=new T.Group();world.add(temple);
for(let i=0;i<8;i++)stoneBox(temple,stone,0,i*2.3,0,37-i*4,2.3,24-i*2.3);
box(temple,dark,0,14.4,6,2.3,4,.1);temple.position.set(0,-.5,-190);
const water=mesh(new T.PlaneGeometry(400,400),mat('#337f74',{metalness:.3,roughness:.3}),world,0,-13,-80);water.rotation.x=-Math.PI/2;water.receiveShadow=false;
const dustCount=110,dustPos=new Float32Array(dustCount*3);for(let i=0;i<dustCount;i++){dustPos[i*3]=(rand()-.5)*35;dustPos[i*3+1]=rand()*14;dustPos[i*3+2]=-rand()*120;}
const dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.BufferAttribute(dustPos,3));const dust=new T.Points(dustGeo,new T.PointsMaterial({color:'#ffdc89',size:.07,transparent:true,opacity:.65}));world.add(dust);
const runner=new T.Group();scene.add(runner);runner.position.set(0,.16,0);
let model=null,bones={},baseRot={},modelReady=false,mixer=null,sourceClip=null,runAction=null,idleAction=null,lastAnimation='',slidePose={};
const fallback=new T.Group();runner.add(fallback);
// What the runner is visibly carrying while a pickup is active: the jade amulet
// on the chest inside a soft jade shell, or the horseshoe magnet swung in the
// right hand. Both hang off the runner so they travel and turn with it.
const runnerFx=new T.Group();runner.add(runnerFx);
const charmFx=new T.Group();charmFx.visible=false;runnerFx.add(charmFx);
const fxQ=new T.Quaternion();
let magnetObj=null,magnetPivot=null,magnetScale=.62;
// The immunity glow. Twice the shape of it has been wrong: first a flat ellipse,
// then a translucent capsule, and the player called the second one what it was, a
// man inside a glass pill with a bright line across his chest. Both were a surface
// wrapped round him, so both drew a boundary of their own. There is no surface
// this time. Light is added to the runner's own body as a rim, thrown off his
// hands and heels as flares, and left behind as embers and a pool on the stone,
// and none of those four can draw a closed outline from any angle: two sprites
// always face the camera, a point cloud has no faces at all, the pool is flat on
// the deck, and the rim is a patch on materials he is already wearing.
const rimUniforms={uRim:{value:0},uRimTime:{value:0},uRimFlash:{value:0},uRimColor:{value:new T.Color('#9dffdc')}};
// A rim term on the runner's own surface is light on him; the same term on a
// shell is a drawn outline. That is the whole difference, and it is why this
// patches his materials instead of adding anything around them.
function addRimLight(m){
 if(!m||m.userData.rimmed||!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial))return;
 m.userData.rimmed=true;
 m.onBeforeCompile=sh=>{
  sh.uniforms.uRim=rimUniforms.uRim;sh.uniforms.uRimTime=rimUniforms.uRimTime;sh.uniforms.uRimFlash=rimUniforms.uRimFlash;sh.uniforms.uRimColor=rimUniforms.uRimColor;
  sh.fragmentShader=sh.fragmentShader
   .replace('#include <common>','#include <common>\nuniform float uRim;uniform float uRimTime;uniform float uRimFlash;uniform vec3 uRimColor;')
   .replace('#include <dithering_fragment>','#include <dithering_fragment>\n float rimN=pow(clamp(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),0.0,1.0),2.2);\n gl_FragColor.rgb+=uRimColor*rimN*uRim*(0.62+0.14*sin(uRimTime*4.2)+2.2*uRimFlash);');
 };
 m.needsUpdate=true;
}
// Four flares, one per hand and heel, each a soft core with three thin rays. The
// rays are what make it read as a flare; the blob alone reads as a smudge.
const flareTex=canvasTexture(128,128,(c,w,h)=>{
 const g=c.createRadialGradient(64,64,0,64,64,60);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.13,'rgba(226,255,244,.7)');g.addColorStop(.44,'rgba(140,255,214,.16)');g.addColorStop(1,'rgba(90,240,190,0)');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 c.globalCompositeOperation='lighter';
 for(let i=0;i<3;i++){c.save();c.translate(64,64);c.rotate(i*Math.PI/3+Math.PI/12);const lg=c.createLinearGradient(-64,0,64,0);
  lg.addColorStop(0,'rgba(150,255,220,0)');lg.addColorStop(.5,'rgba(244,255,251,.85)');lg.addColorStop(1,'rgba(150,255,220,0)');
  c.fillStyle=lg;c.fillRect(-64,-1.2,128,2.4);c.restore();}
});
const emberTex=canvasTexture(32,32,(c,w,h)=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(190,255,232,.5)');g.addColorStop(1,'rgba(120,240,200,0)');c.fillStyle=g;c.fillRect(0,0,w,h);});
const poolTex=canvasTexture(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(190,255,234,.9)');g.addColorStop(.3,'rgba(120,250,206,.3)');g.addColorStop(1,'rgba(70,220,180,0)');c.fillStyle=g;c.fillRect(0,0,w,h);});
const shieldFx=new T.Group();shieldFx.visible=false;runnerFx.add(shieldFx);
// The light is deliberately small: a thin rim, four flares, fine embers. It was
// raised once so it would read in a photograph from the chase camera, and put
// back, because the person who sees it play asked for quiet and said this part
// was done. Nothing here should be brightened to survive a screenshot.
const FLARE_SLOTS=[['LeftHand',.44,0],['RightHand',.44,1.7],['LeftToeBase',.36,3.1],['RightToeBase',.36,4.8]];
// Where the flares hang when no skinned model has loaded: the same places on the
// block figure, which has no bones for them to follow.
const FLARE_FALLBACK={LeftHand:[-.3,1.06,0],RightHand:[.3,1.06,0],LeftToeBase:[-.16,.2,-.08],RightToeBase:[.16,.2,-.08]};
const flares=[];
function buildShieldFx(){
 for(const f of flares)if(f.sp.parent)f.sp.parent.remove(f.sp);
 flares.length=0;
 if(model)runner.updateMatrixWorld(true);
 for(const [slot,size,phase] of FLARE_SLOTS){
  const sp=new T.Sprite(new T.SpriteMaterial({map:flareTex,color:'#e6fff6',transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));
  const bone=bones[slot];
  let k=1;
  if(bone){const sc=new T.Vector3();bone.getWorldScale(sc);k=Math.max(.0001,sc.x);sp.position.set(0,0,0);bone.add(sp);}
  else{const p=FLARE_FALLBACK[slot];sp.position.set(p[0],p[1],p[2]);shieldFx.add(sp);}
  sp.scale.setScalar(size/k);sp.userData.base=size/k;
  flares.push({sp,phase});
 }
}
const EMBERS=22,emberGeo=new T.BufferGeometry();
const emberSeeds=[];for(let i=0;i<EMBERS;i++)emberSeeds.push({a:Math.random()*6.283,r:.34+Math.random()*.5,y:Math.random()*2.1,v:.13+Math.random()*.19,spin:.6+Math.random()*.8});
emberGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(EMBERS*3),3));
const embers=new T.Points(emberGeo,new T.PointsMaterial({map:emberTex,color:'#c8ffe8',size:.085,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,sizeAttenuation:true}));
embers.frustumCulled=false;shieldFx.add(embers);
// The pool of glow on the stone under his feet. Flat on the deck, so it can never
// be a boundary around him, and it stays on the stone when he jumps.
const poolGlow=new T.Mesh(new T.PlaneGeometry(2.9,2.9),new T.MeshBasicMaterial({map:poolTex,color:'#9dffdc',transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));
poolGlow.rotation.x=-Math.PI/2;poolGlow.position.y=.055;poolGlow.visible=false;scene.add(poolGlow);
let glowFade=0;
// The hit the shield eats is a pulse of that same light, not a ring or a bubble:
// the rim flashes white hot, the flares blow out, the embers scatter and the pool
// on the stone flares. Six tenths of a second, and nothing drawn round him.
let burstTime=0;
// A debug switch, off in play: with it on nothing the course does can end the run,
// which is how a workshop script gets a photograph of the two hundredth metre.
let ghost=false;
function shieldBurst(){burstTime=.6;rimUniforms.uRimFlash.value=1;}
box(fallback,mat('#257d7d'),0,1.2,0,.55,.64,.3);mesh(geo.sphere,mat('#c9986c'),fallback,0,1.8,0,.21,.27,.2);for(let s of [-1,1]){box(fallback,mat('#a58b5b'),s*.16,.54,0,.22,.75,.23);box(fallback,mat('#4a3427'),s*.16,.15,-.05,.23,.23,.4);}
// The block figure wears the rim too, so the shield reads the same before the
// skinned model lands as after it, and the flares have somewhere to hang.
fallback.traverse(o=>{if(o.isMesh)addRimLight(o.material);});buildShieldFx();
new T.GLTFLoader().load(ASSETS.runner,gltf=>{
 model=gltf.scene;model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.roughness=.83;o.material.envMapIntensity=.38;addRimLight(o.material);}}if(o.isBone){bones[o.name]=o;baseRot[o.name]=o.quaternion.clone();}});
 model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.pose();});model.updateMatrixWorld(true);
 for(const name in bones)baseRot[name]=bones[name].quaternion.clone();
 const bb=new T.Box3().setFromObject(model),size=bb.getSize(new T.Vector3());const scale=2.25/size.y;model.scale.setScalar(scale);model.position.y=-bb.min.y*scale;model.rotation.y=Math.PI;runner.add(model);fallback.visible=false;sourceClip=gltf.animations[0];modelReady=true;lastAnimation='idle';buildPowerAttachments();$('loading').textContent='Loading run motion…';$('start').disabled=false;
 motionReady.then(data=>{
  mixer=new T.AnimationMixer(model);const clips={};for(const [name,d] of Object.entries(data)){const tracks=Object.entries(d.rotations).map(([bone,values])=>new T.QuaternionKeyframeTrack(bone+'.quaternion',d.times,values));clips[name]=new T.AnimationClip(name,d.duration,tracks);}
  runAction=mixer.clipAction(clips.Run);idleAction=mixer.clipAction(clips.Idle);idleAction.play();mixer.update(0);for(const name in bones)slidePose[name]=bones[name].quaternion.clone();sourceClip=clips.Run;lastAnimation='idle';$('loading').textContent='Press SPACE or tap to begin';
 }).catch(error=>{console.error(error);$('loading').textContent='Press SPACE or tap to begin (basic motion)';});
 console.info('Runner loaded',Object.keys(bones),gltf.animations.map(a=>a.name));
},undefined,error=>{console.error('Explorer asset could not load',error);$('loading').textContent='Explorer unavailable. Reload to try again.';});
$('start').disabled=false;$('loading').textContent='Press SPACE or tap to begin';
const shadowTex=canvasTexture(64,64,(c,w,h)=>{let g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h);});
const contact=new T.Mesh(new T.PlaneGeometry(2.5,2.3),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.position.y=.17;scene.add(contact);
const relic=new T.Group();scene.add(relic);mesh(new T.OctahedronGeometry(.25),jade,relic);const relicRing=mesh(new T.TorusGeometry(.43,.045,8,24),gold,relic);relicRing.rotation.x=.4;relic.position.set(0,2.9,-.1);
const BASE_SPEED=16,MAX_SPEED=46,SPEED_RAMP_DISTANCE=55;
function speedAtDistance(d){return Math.min(MAX_SPEED,BASE_SPEED+d/SPEED_RAMP_DISTANCE);}
let mode='intro',distance=0,elapsed=0,speed=BASE_SPEED,lane=0,x=0,jump=0,vy=0,slide=0,coins=0,best=0,power=0,powerType='',shake=0,deadTime=0,heading=0,turnBank=0,lives=3,recovery=0;
// Extra gravity applied when Down/S is held while airborne, so long jumps can be cut short.
const FAST_FALL_GRAVITY=55;
let diveHeld=false,slideButtonHeld=false;
const downKeys=new Set(['arrowdown','s']);
const pressedKeys=new Set();
function updateDiveHeld(){const next=[...downKeys].some(k=>pressedKeys.has(k))||slideButtonHeld;if(next!==diveHeld)diveHeld=next;}
let obstacles=[],coinItems=[],powers=[],nextSpawn=42,spawnIndex=0,nextCoin=8,nextPower=190,toastTime=0,missionDone=false,jumps=0,slides=0,dodges=0,lastHit=null,nextPattern=null;
const obstacleBounds=new T.Box3(),runnerBounds=new T.Box3(),collisionRay=new T.Raycaster();
const collisionDown=new T.Vector3(0,-1,0),collisionUp=new T.Vector3(0,1,0);
function touchesVisibleObstacle(ob){
 const targets=ob.type==='slide'?[ob.beam]:ob.g.children;
 for(const dx of [-.25,0,.25])for(const dz of [-.25,0,.25]){
  collisionRay.set(new T.Vector3(x+dx,obstacleBounds.max.y+1,dz),collisionDown);
  const top=collisionRay.intersectObjects(targets,true)[0];if(!top||top.point.y<runnerBounds.min.y)continue;
  collisionRay.set(new T.Vector3(x+dx,obstacleBounds.min.y-1,dz),collisionUp);
  const bottom=collisionRay.intersectObjects(targets,true)[0];
  if(bottom&&bottom.point.y<=runnerBounds.max.y)return true;
 }
 return false;
}
try{best=Number(localStorage.getItem('jade-run-best'))||0;}catch(_){}
const audio=new Audio(ASSETS.music);audio.loop=true;audio.volume=.24;let soundOn=false,audioCtx;
function tone(f,d=.1,type='sine',vol=.06){if(!soundOn)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(f,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(f*1.6,audioCtx.currentTime+d);g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+d);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+d);}catch(_){}}
function setSound(){soundOn=!soundOn;$('sound').classList.toggle('active',soundOn);$('sound').setAttribute('aria-label',soundOn?'Mute sound':'Enable sound');if(soundOn)audio.play().catch(()=>{});else audio.pause();}
$('sound').onclick=setSound;
// Who is playing, named in the corner the whole time the page is open. Keyed on
// nothing and remembered nowhere: it is the visitor's own handle, read from the
// viewer the page is served with, and it says Guest when there is no name to
// read. Guarded, because the page opens from a file too, where the viewer is not
// there at all.
function paintPlayer(who){
 const name=$('playerName');if(!name)return;
 name.textContent=who&&who.username?'@'+who.username:'Guest';
 document.body.classList.toggle('signed-in',!!(who&&who.signedIn));
}
function bindPlayer(){
 try{
  const mb=window.mindblown;
  if(!mb||!mb.viewer||typeof mb.viewer.onchange!=='function')return false;
  mb.viewer.onchange(paintPlayer);return true;
 }catch(_){paintPlayer(null);return true;}
}
// Our script runs before the platform's, so the viewer is usually not there yet.
// Ask again for a few seconds rather than settling for Guest on the first look.
if(!bindPlayer()){let tries=0;const timer=setInterval(()=>{if(bindPlayer()||++tries>60)clearInterval(timer);},100);}
function path(s){return Math.sin(s*.012)*5+Math.sin(s*.027)*2;}
function worldX(s){return path(s)-path(distance)-(s-distance)*((path(distance+.1)-path(distance-.1))/.2);}
function positionAlong(o,s,l=0,y){o.position.x=worldX(s)+l*2.3;o.position.z=-(s-distance);if(y!==undefined)o.position.y=y;}
const obstacleModels={};
function cacheObstacleBounds(ob){
 ob.g.updateWorldMatrix(true,true);const inverse=ob.g.matrixWorld.clone().invert();ob.bounds=new T.Box3();
 ob.g.traverse(o=>{if(!o.isMesh||!o.visible||(ob.type==='slide'&&o!==ob.beam))return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();ob.bounds.union(o.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)));});
}
function replaceObstacleVisual(ob){const source=obstacleModels[ob.type];if(!source)return;ob.g.clear();ob.g.add(source.clone(true));cacheObstacleBounds(ob);}
for(const [type,file] of [['block',ASSETS.guardian],['log',ASSETS.log]])new T.GLTFLoader().load(file,gltf=>{
 const asset=gltf.scene;let b=new T.Box3().setFromObject(asset),size=b.getSize(new T.Vector3());if(type==='log'&&size.z>size.x){asset.rotation.y=Math.PI/2;asset.updateMatrixWorld(true);b.setFromObject(asset);size=b.getSize(new T.Vector3());}
 const wrap=new T.Group();wrap.add(asset);const sc=type==='block'?2.6/size.y:7.1/size.x;asset.scale.setScalar(sc);b.setFromObject(asset);const center=b.getCenter(new T.Vector3());asset.position.set(-center.x,.12-b.min.y,-center.z);if(type==='log')wrap.scale.y=1.18/(size.y*sc);
 asset.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material.roughness=.88;}});obstacleModels[type]=wrap;for(const ob of obstacles)if(ob.type===type)replaceObstacleVisual(ob);
},undefined,e=>console.error('Obstacle asset',e));
function makeObstacle(type,l,s){let g=new T.Group();world.add(g);const ob={g,type,l,s,passed:false,resolved:false};
 if(type==='block'){guardian(g,0,.1,0,1.15);}
 else if(type==='log'){
  const log=mesh(geo.cylinder,bark,g,0,.65,0,.58,7.1,.58);log.rotation.z=Math.PI/2;
  for(let i=0;i<3;i++){const ring=mesh(geo.cylinder,woodCut,g,(i-1)*3.4,.65,0,.46,.035,.46);ring.rotation.z=Math.PI/2;}
  for(let i=0;i<4;i++){box(g,moss,(i-1.5)*1.8,1.09,0,1.3,.18,.55);const branch=cylinderBetween(g,new T.Vector3((i-2)*1.3,.8,.1),new T.Vector3((i-2)*1.3+.4,1.6,.2),.14,.04,bark);}
 }
 else if(type==='slide'){
  for(let sign of [-1,1]){box(g,carved,sign*3.18,1.8,0,.65,3.5,1.1);box(g,moss,sign*3.18,3.61,0,.8,.13,1.2);}
  ob.beam=box(g,carved,0,2.6,0,6.9,2,1);stoneBox(g,stone,0,3.7,0,7.5,.25,1.4);
  for(let i=0;i<7;i++){let o=box(g,mat('#845136'),-2.7+i*.9,1.7,0,.09,.5+rand()*.4,.11);o.rotation.z=(rand()-.5)*.2;}
 }
 else if(type==='gap'){
  // A whole span of the deck is gone here, and this is the one obstacle that has
  // to be jumped, so it has to be readable from further back than anything else
  // on the course. The bridge crosses a gorge, and what shows through an open
  // span is the water thirteen metres down, which through the fog is the colour
  // of the road: photographed from twenty eight metres back, the pit was not
  // there at all, and from ten it was a pale band that could have been haze.
  // The reason is the angle. The chase camera looks down at about twelve
  // degrees, so the near lip of the cut hides everything inside it above a
  // metre and a half, and at a metre deep there was nothing left to see but the
  // face of the next segment's deck, which is cut pale tan, exactly like road.
  // So the cut is dark from the deck line down, three metres of it, and the
  // floor of it is dark as well. What is left is the road saying not here.
  box(g,chasmStone,0,-3.7,0,7.5,3.0,SEG-.02);
  for(const sign of [-1,1])box(g,chasmStone,0,-1.1,sign*3.82,7.5,2.4,.36);
 }
 else if(type==='turnLeft'||type==='turnRight'){
  const sign=type==='turnLeft'?-1:1;
  box(g,carved,sign*4.7,3,0,1,6,1);const tex=canvasTexture(256,128,(c)=>{c.fillStyle='#bd9c5d';c.fillRect(0,0,256,128);c.strokeStyle='#624f30';c.lineWidth=8;c.strokeRect(5,5,246,118);c.fillStyle='#263e2d';c.font='bold 90px Arial';c.textAlign='center';c.fillText(sign<0?'←':'→',128,92);});const board=new T.Mesh(new T.BoxGeometry(3,1.5,.22),[carved,carved,carved,carved,mat('#fff',{map:tex}),mat('#fff',{map:tex})]);board.position.set(sign*4,4.4,0);g.add(board);
 }
 replaceObstacleVisual(ob);cacheObstacleBounds(ob);ob.g.userData=ob;positionAlong(g,s,l);obstacles.push(ob);return ob;
}
// ---- the broken road ------------------------------------------------------
// One or two of the three lanes have gone for four or five whole segments, long
// enough that no jump can carry the runner over the missing part: the only way
// through is the lane that survived, so the coins are laid down that lane to say
// which one it is. It is built a segment at a time, and parked on the very
// segments whose floors it replaces, so it bends with the same road the intact
// pieces either side of it bend with.
function buildBrokenDeck(index,safe,first,last){
 const g=new T.Group();
 const broken=[-1,0,1].filter(l=>l!==safe);
 // What is still holding: the surviving lane's deck, underside and all.
 box(g,darkStone,safe*2.32,-.7,0,2.62,1.3,SEG-.02);
 box(g,stone,safe*2.32,-.1,0,2.42,.25,SEG-.03);
 paveRun(g,stone,safe*2.32,.035,0,2.26,.07,safe+1,safe+2);
 // Both edges of the bridge stay, carrying their railings exactly as an intact
 // segment carries them, each on a lip of deck of its own.
 // Only where a lane still runs under it. A railing carried across a lane that
 // has gone is the road telling the runner the road is still there, and it is
 // the road's silhouette, not its surface, that can be read from far enough
 // back to do something about it.
 for(const side of [-1,1])if(!broken.includes(side)){
  box(g,stone,side*3.64,-.1,0,.4,.25,SEG-.03);
  box(g,moss,side*3.52,.08,0,.21,.12,SEG);
  box(g,darkStone,side*3.95,-.15,0,.75,.8,SEG);
  paveRun(g,stone,side*3.98,.32,0,.75,.24,side+2,side+1);
  for(let j=-1;j<=1;j++){box(g,carved,side*3.99,.74,j*3.25,.66,.78,.64);box(g,stone,side*3.99,1.2,j*3.25,.91,.18,.87);}
  if(index%3===0)box(g,stone,side*3.99,1.0,0,.27,.3,7.5);
 }
 for(const lane of broken){
  const cx=lane*2.32,dir=safe<lane?1:-1,nearX=cx-dir*1.16;
  // A gap in the deck shows whatever lies beyond it, and from the chase camera
  // fifty metres back that is pale haze, which is the colour the road already
  // is: the lane then reads as road right up until it is too late to move. So
  // the lane keeps a trough of dark stone sunk a metre under the deck line and
  // running its whole length. Through the near lip you see into the dark of it,
  // and from the air you see the cavity the deck was cut out of.
  box(g,chasmStone,cx,-2.0,0,2.32,2.0,SEG-.02);
  // Stone does not splinter, it shatters. Both lips carry a broken edge of raw
  // stone, but nothing in the lane itself: the lane has to read as a hole from
  // the approaching camera, and a scatter of chunks lying across it reads as a
  // floor, which is the one thing it is not. So the chunks are kept at the lip,
  // small, and sunk below the deck line, where they can only be the edge.
  for(const edge of [cx-1.16,cx+1.16])for(let i=0;i<3;i++){
   const w=.16+rand()*.2;
   const shard=box(g,i%2===0?paleStone:darkStone,edge+(rand()-.5)*.22,-.07-rand()*.16,-SEG/2+.8+i*2.6+rand()*.7,w*(.85+rand()*.5),w*.5,w*(.9+rand()*.6));
   shard.rotation.set((rand()-.5)*.6,rand()*3.1,(rand()-.5)*.6);
  }
  // What the missing slabs sat on: squared corbels stepping out of the stone
  // that survived, sheared off short so they reach barely into the gap. They are
  // below the deck line, so they say "this edge holds" without filling the hole.
  for(let i=0;i<4;i++){
   const z=-SEG/2+1.1+i*2,run=dir*(.3+rand()*.5);
   const corbel=box(g,darkStone,nearX+run*.5,-.5,z,Math.abs(run),.36,.66);
   corbel.rotation.y=(rand()-.5)*.16;
  }
  // Cracks that ran on out of the break into the slab that is still there.
  for(let i=0;i<3;i++){const z=-SEG/2+1.2+rand()*(SEG-2.4);
   const crack=box(g,crackStone,cx-dir*(1.24+rand()*.85),.1,z,.055,.022,.35+rand()*1.1);
   crack.rotation.y=(rand()-.5)*.7;}
  // Moss let go of the broken edge and hangs into the gap.
  for(let i=0;i<2;i++){const z=-SEG/2+1.8+i*4;
   cylinderBetween(g,new T.Vector3(cx,0,z),new T.Vector3(cx+dir*.4,-1.5-rand()*.8,z+.3),.05,.02,moss);}
  // Rubble that came down and stayed on the surviving lane, and the moss that
  // has already started over the fresh stone.
  for(let i=0;i<3;i++){
   const c=box(g,i%2?stone:darkStone,safe*2.32+(rand()-.5)*1.6,.14,-SEG/2+1+rand()*(SEG-2),.22+rand()*.2,.2,.22+rand()*.25);
   c.rotation.set(rand(),rand(),rand());
   if(i===0)box(g,moss,safe*2.32+(rand()-.5)*1.2,.2,-SEG/2+2+rand()*(SEG-4),.3+rand()*.3,.05,.3+rand()*.4);
  }
 }
 // Where the road resumes, the cut has to look like one: a ragged face of
 // broken stone across the whole width, at the near end of the first piece and
 // the far end of the last.
 // +z is the near end of a piece and -z the far one, so the first piece is cut
 // at its near lip and the last at its far lip. Read the other way round the
 // two cut faces stand eight metres inside the break, which is stone lying in
 // the hole, and stone in the hole is the one thing that must never be there.
 for(const [on,z] of [[first,SEG/2],[last,-SEG/2]])if(on)for(let i=0;i<8;i++){
  const chip=box(g,i%3===0?paleStone:i%3===1?stone:darkStone,-3.4+i*.97,.06-(i%3)*.3,z+(z<0?-.28:.28),.95,.5+rand()*.5,.55+rand()*.4);
  chip.rotation.set((rand()-.5)*.3,rand()*3.1,(rand()-.5)*.3);
  if(i%2===0){const bit=box(g,paleStone,-3.2+i*.97,.1-(i%3)*.2,z+(z<0?-.5:.5),.4+rand()*.4,.34,.4+rand()*.4);bit.rotation.set(rand(),rand(),rand());}
 }
 mergeStatic(g);
 return g;
}
function makeBrokenRoad(start,span,safe){
 const ob={g:new T.Group(),type:'broken',l:safe,s:start,span,broken:[-1,0,1].filter(l=>l!==safe),passed:false,resolved:false,pieces:[]};
 world.add(ob.g);
 const cells=Math.round(span/SEG);
 for(let k=0;k<cells;k++){
  const piece=buildBrokenDeck((Math.round(start/SEG)+k)%COUNT,safe,k===0,k===cells-1);
  piece.visible=false;world.add(piece);
  ob.pieces.push({g:piece,s:start+k*SEG});
 }
 obstacles.push(ob);return ob;
}
const coinGeo=new T.CylinderGeometry(.28,.28,.075,16),coinRimGeo=new T.TorusGeometry(.225,.024,5,16);
// The coin's three parts baked into one geometry, and every coin on the course
// drawn as a single instanced mesh. There are sixty-odd coins alive at once and
// they were three separate meshes each: that was the largest single line in the
// frame, and it bought nothing, because all three share one material.
function bakeCoinGeometry(){
 const parts=[[coinGeo,new T.Matrix4().makeRotationX(Math.PI/2)],[coinRimGeo,new T.Matrix4().makeTranslation(0,0,.05)],[new T.OctahedronGeometry(.095),new T.Matrix4().makeScale(1,1,.2).setPosition(0,0,.056)]];
 const pos=[],nor=[],uv=[],idx=[];let base=0;
 for(const [g,m] of parts){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,nm=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);uv.push(u?u.getX(i):0,u?u.getY(i):0);}
  const ix=g.index;if(ix)for(let i=0;i<ix.count;i++)idx.push(ix.getX(i)+base);else for(let i=0;i<p.count;i++)idx.push(i+base);
  base+=p.count;}
 const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(pos,3));out.setAttribute('normal',new T.Float32BufferAttribute(nor,3));out.setAttribute('uv',new T.Float32BufferAttribute(uv,2));out.setIndex(idx);return out;
}
const COIN_POOL=110;
const coinMesh=new T.InstancedMesh(bakeCoinGeometry(),gold,COIN_POOL);
coinMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);coinMesh.castShadow=true;coinMesh.frustumCulled=false;coinMesh.count=0;world.add(coinMesh);
const coinDummy=new T.Object3D();
function makeCoin(s,l,y=1.05){coinItems.push({s,l,y,collected:false,px:worldX(s)+l*2.3,py:y,pz:-(s-distance)});}
// Two pickups that must never be mistaken for each other: a jade medallion that
// armours the runner, and a horseshoe magnet that drags coins in. Each uses a
// generated model once it has downloaded and a built stand-in until then.
const powerModels={};
for(const [type,file] of [['shield',ASSETS.jade],['magnet',ASSETS.magnet]])new T.GLTFLoader().load(file,gltf=>{
 const asset=gltf.scene;asset.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(asset),size=b.getSize(new T.Vector3());
 asset.scale.setScalar(1/Math.max(size.x,size.y,size.z,.001));
 b.setFromObject(asset);const center=b.getCenter(new T.Vector3());asset.position.sub(center);
 asset.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.metalness=Math.min(o.material.metalness??0,.3);o.material.roughness=Math.max(o.material.roughness??1,.45);}}});
 const wrap=new T.Group();wrap.add(asset);powerModels[type]=wrap;
 for(const p of powers)if(p.type===type&&!p.collected)replacePowerVisual(p);
 buildPowerAttachments();
},undefined,e=>console.error('Pickup asset',e));
function buildPowerStandIn(type){
 const g=new T.Group();
 if(type==='magnet'){
  // An open steel horseshoe with painted red poles.
  const arc=mesh(new T.TorusGeometry(.4,.15,10,22,Math.PI),steel,g);arc.rotation.z=Math.PI;
  for(const sgn of [-1,1]){box(g,steel,sgn*.4,.2,0,.3,.42,.3);box(g,magnetRed,sgn*.4,.5,0,.3,.18,.3);}
  const ring=mesh(new T.TorusGeometry(.78,.035,6,26),magnetGlow,g);ring.rotation.x=.35;
 }else{
  // A polished jade disc in a gold band, with a gold carrying loop.
  const disc=mesh(new T.CylinderGeometry(.5,.5,.16,26),jade,g);disc.rotation.x=Math.PI/2;
  mesh(new T.TorusGeometry(.5,.075,8,26),gold,g);
  mesh(new T.TorusGeometry(.22,.03,6,20),gold,g,0,0,-.1);
  mesh(new T.TorusGeometry(.11,.035,6,16),gold,g,0,.62,0);
  const ring=mesh(new T.TorusGeometry(.78,.035,6,26),jadeGlow,g);ring.rotation.x=.35;
 }
 g.scale.setScalar(.82);
 return g;
}
function replacePowerVisual(p){p.g.clear();p.g.add(powerModels[p.type]?powerModels[p.type].clone(true):buildPowerStandIn(p.type));}
function buildPowerAttachments(){
 charmFx.clear();
 if(magnetPivot&&magnetPivot.parent)magnetPivot.parent.remove(magnetPivot);
 if(magnetObj&&magnetObj.parent)magnetObj.parent.remove(magnetObj);
 const charm=(powerModels.shield||buildPowerStandIn('shield')).clone(true);
 // The chase camera sees the runner's back, so the relic rides between the
 // shoulder blades where the player can actually watch it glow.
 charm.scale.setScalar(.5);charm.position.set(0,1.62,.26);charmFx.add(charm);
 // The charm is all that hangs in charmFx now. The glow around it is light on the
 // runner's own body, on his hands and heels and on the stone, and every piece of
 // it lives in shieldFx and poolGlow where it cannot draw a line round him.
 buildShieldFx();
 magnetObj=(powerModels.magnet||buildPowerStandIn('magnet')).clone(true);
 magnetObj.visible=false;
 const hand=bones.RightHand;
 magnetPivot=null;
 if(hand){
  // Sit it at the hand bone's own origin, so no guessing is needed about which
  // way the bone's axes point, and take the bone's rotation back out each frame
  // so the horseshoe stays the right way up while the arm swings.
  const s=new T.Vector3();hand.getWorldScale(s);
  const k=0.62/Math.max(.0001,s.x);
  magnetPivot=new T.Object3D();hand.add(magnetPivot);
  magnetObj.scale.setScalar(k);magnetObj.rotation.set(0,0,-.5);magnetPivot.add(magnetObj);
 }else{
  magnetObj.scale.setScalar(.62);magnetObj.position.set(.58,1.02,-.16);magnetObj.rotation.set(0,0,-.4);runnerFx.add(magnetObj);
 }
 magnetScale=magnetObj.scale.x;
}
buildPowerAttachments();
function makePower(s,l,type){const g=new T.Group();g.add(powerModels[type]?powerModels[type].clone(true):buildPowerStandIn(type));g.scale.setScalar(1.15);g.rotation.x=type==='shield'?.2:-.12;world.add(g);powers.push({g,s,l,type,collected:false});positionAlong(g,s,l,1.55);}
// A pickup only ever lands on a lane that is clear of hazards at that distance,
// so collecting one is never a way to be pushed into an obstacle.
function freePowerLane(s){
 const busy=new Set();
 // A break owns its broken lanes for its whole length: a pickup dropped in one
 // would be a pickup hanging over a hole.
 for(const o of obstacles)if(o.type==='broken'&&s>o.s-6&&s<o.s+o.span+6)for(const bl of o.broken)busy.add(bl);
 for(const o of obstacles)if(Math.abs(o.s-s)<9){
  if(o.type==='gap'||o.type==='slide'){busy.add(-1);busy.add(0);busy.add(1);}
  else busy.add(o.l);
 }
 const free=[-1,0,1].filter(l=>!busy.has(l));
 return free.length?free[Math.floor(rand()*free.length)]:null;
}
function resetCourse(){for(const a of [...obstacles,...powers]){if(a.pieces)for(const p of a.pieces)world.remove(p.g);world.remove(a.g);}coinMesh.count=0;obstacles=[];coinItems=[];powers=[];nextSpawn=45;spawnIndex=0;nextPattern=null;nextCoin=8;nextPower=150+rand()*90;diveHeld=false;pressedKeys.clear();generate();}
// Reachability-safe challenge patterns. Each entry lists obstacle kinds from nearest to farthest,
// plus whether the player must change lanes between consecutive hazards at [].
const COURSE_PATTERNS=[
 {steps:[{type:'block'}],laneChanges:[false]},
 {steps:[{type:'log'}],laneChanges:[false]},
 {steps:[{type:'slide'}],laneChanges:[false]},
 {steps:[{type:'gap'}],laneChanges:[false]},
 {steps:[{type:'log'},{type:'slide'}],laneChanges:[false]},
 {steps:[{type:'slide'},{type:'log'}],laneChanges:[false]},
 {steps:[{type:'block'},{type:'block'}],laneChanges:[true]},
 {steps:[{type:'log'},{type:'gap'}],laneChanges:[false]},
 {steps:[{type:'gap'},{type:'log'}],laneChanges:[false]},
 {steps:[{type:'block'},{type:'gap'}],laneChanges:[true]},
 {steps:[{type:'gap'},{type:'block'}],laneChanges:[true]},
 {steps:[{type:'slide'},{type:'block'}],laneChanges:[true]},
 // The broken road arrives once the three basics are familiar, and always alone
 // the first time: it is the one hazard that cannot be jumped or ducked.
 {steps:[{type:'broken'}],laneChanges:[false],minDistance:260},
 {steps:[{type:'broken'}],laneChanges:[false],minDistance:900,brokenLong:true},
 {steps:[{type:'log'},{type:'broken'}],laneChanges:[false],minDistance:640},
 {steps:[{type:'log'},{type:'broken'}],laneChanges:[false],minDistance:1400,brokenLong:true},
 {steps:[{type:'broken'},{type:'slide'}],laneChanges:[true],minDistance:1050,brokenLong:true},
 {steps:[{type:'broken'},{type:'block'}],laneChanges:[true],minDistance:1500,brokenLong:true},
 // Advanced sequences only become eligible after enough distance, never before then.
 {steps:[{type:'log'},{type:'gap'},{type:'slide'}],laneChanges:[false,false],minDistance:500},
 {steps:[{type:'block'},{type:'block'},{type:'block'}],laneChanges:[true,true],minDistance:900},
 {steps:[{type:'block'},{type:'log'},{type:'gap'}],laneChanges:[true,false],minDistance:1300},
 {steps:[{type:'slide'},{type:'gap'},{type:'log'}],laneChanges:[false,false],minDistance:1700}
];
function jumpSeconds(speed){return (2*11.6)/24;}
function minimumPatternSpacing(speed){
 // Reaction time plus enough room after a long jump requiring a fast fall.
 return Math.max(24,speed*1.25);
}
function generate(){
 while(nextSpawn<distance+215){
  if(!nextPattern){
   const eligible=COURSE_PATTERNS.filter(p=>!p.minDistance||nextSpawn>=p.minDistance);
   nextPattern={pattern:eligible[Math.floor(rand()*eligible.length)],step:0,lane:0};
   if(nextPattern.pattern.steps[0].type==='block')nextPattern.lane=nextSpawn<50?-1:Math.floor(rand()*3)-1;
  }
  const pattern=nextPattern.pattern,step=nextPattern.step;
  let type=pattern.steps[step].type;
  let l=(type==='block'||type==='broken')?nextPattern.lane:0;
  if(type==='gap')nextSpawn=Math.round((nextSpawn-4)/8)*8+4;
  let span=0;
  if(type==='broken'){
   // Starts on a seam between segments and runs whole segments, so every piece
   // of the break lands on a segment whose floor it can stand in for.
   nextSpawn=Math.round(nextSpawn/SEG)*SEG;
   // How long it has to be is not a matter of taste: a jump is 0.97 seconds in
   // the air whatever the speed, so at 46 m/s it carries 44 m, and a break
   // shorter than that can be flown over and stops being a break at all. The
   // short one is for the early course, before the runner is that fast; the long
   // one is for later, and neither is ever allowed to come in under a jump.
   // speedAtDistance is what the runner will be doing when he gets there, and
   // the live speed is what he is doing now: whichever is larger decides how far
   // a jump carries, and the break has to beat it.
   const reach=Math.max(speed,speedAtDistance(nextSpawn));
   const floor=Math.ceil(reach*jumpSeconds(reach)/SEG)+1;
   // The flag is on the pattern, not on the running copy of it: read from the
   // wrong one and the long break is never once laid.
   // The long one is a set piece and is meant to be one: 120 m is two and a
   // half seconds of running on a single lane at the fastest the runner goes,
   // and it is nearly three times the furthest a jump carries, so there is no
   // speed at which it reads as something to be hopped over.
   const cells=Math.max(floor,pattern.brokenLong?15:5);
   span=cells*SEG;
   l=Math.floor(rand()*3)-1;nextPattern.lane=l;
   // The coin trail is the signpost, and where it starts is the whole of how
   // much warning the runner gets. Started at the lip it says which lane only
   // once the hole is under his feet, and from the chase camera the hole itself
   // is a hand's width of screen at forty metres. So it starts fifty metres
   // back, and never over the obstacle before it, which is the one thing a long
   // lead could lead him into.
   const prev=obstacles[obstacles.length-1];
   const prevEnd=prev?prev.s+(prev.span||12):0;
   const ob=makeBrokenRoad(nextSpawn,span,l);
   ob.signFrom=Math.min(Math.max(prevEnd+12,nextSpawn-50),nextSpawn-8);
  }else makeObstacle(type,l,nextSpawn);
  // Named apart from the runner's own speed: a const of that name anywhere in
  // this function hides the live value from the line above that needs it, and
  // the course then throws the moment it tries to lay a broken road.
  const pace=speedAtDistance(nextSpawn);
  const spacing=type.startsWith('turn')?45:32+rand()*8+Math.min(12,pace*.18);
  if(step<pattern.steps.length-1){
   let nextLane=l;
   if(pattern.laneChanges[step]){
    const options=[-1,0,1].filter(v=>v!==l);
    nextLane=options[Math.floor(rand()*options.length)];
   }
   nextPattern={pattern,step:step+1,lane:nextLane};
   nextSpawn+=span+Math.max(minimumPatternSpacing(pace),type==='gap'?jumpSeconds(pace)*pace+6:20);
  }else{
   nextPattern=null;
   nextSpawn+=span+spacing;spawnIndex++;
  }
 }
 while(nextCoin<distance+180){
  // Over a break every coin is down the lane that survived: the trail is the
  // signpost, and following it is the whole of the challenge. It is laid from
  // where the break says the signpost begins, which is a long way before the
  // hole, so the coins can be seen crossing into the right lane while there is
  // still road under the runner to cross on.
  const under=obstacles.find(o=>o.type==='broken'&&nextCoin>(o.signFrom??o.s+2)-1.7&&nextCoin<o.s+o.span-2);
  if(under){makeCoin(nextCoin,under.l);nextCoin+=3.3;continue;}
  const l=Math.floor((nextCoin+12)/36)%3-1;const near=obstacles.find(o=>Math.abs(o.s-nextCoin)<6);if(!near||(!['gap','log','slide'].includes(near.type)&&near.l!==l))makeCoin(nextCoin,l);else if(near.type==='log'||near.type==='gap')makeCoin(nextCoin,0,2.6);nextCoin+=3.3;}
 while(nextPower<distance+170){
 // Rare on purpose, and never on top of a hazard.
  const lane=freePowerLane(nextPower);
  if(lane===null){nextPower+=14;continue;}
  makePower(nextPower,lane,rand()<.5?'magnet':'shield');
  nextPower+=210+rand()*150;
 }
}
function showToast(text){$('toast').textContent=text;$('toast').classList.add('visible');toastTime=2;}
function start(){lastHit=null;lives=3;recovery=0;mode='playing';distance=0;elapsed=0;speed=BASE_SPEED;lane=0;x=0;jump=0;vy=0;slide=0;coins=0;power=0;powerType='';deadTime=0;heading=0;turnBank=0;missionDone=false;jumps=0;slides=0;dodges=0;shake=0;
 resetCourse();document.body.classList.add('playing');$('intro').hidden=true;$('gameOver').hidden=true;$('pauseScreen').hidden=true;$('hud').hidden=false;$('touchControls').hidden=false;$('pause').hidden=false;$('missionText').textContent='COLLECT 15 COINS';$('missionFill').style.width='0%';relic.visible=false;showToast('The relic is yours. Run!');if(soundOn)audio.play().catch(()=>{});updateHud();beginRun();}
function home(){endRun();mode='intro';distance=0;x=0;lane=0;jump=0;slide=0;power=0;deadTime=0;toastTime=0;$('toast').classList.remove('visible');document.body.classList.remove('playing');$('intro').hidden=false;for(const id of ['gameOver','pauseScreen','hud','touchControls','pause','cue'])$(id).hidden=true;relic.visible=true;resetCourse();}
function pause(){if(mode==='playing'){mode='paused';$('pauseScreen').hidden=false;$('pause').setAttribute('aria-label','Resume game');audio.pause();last=performance.now();window.mindblown?.run?.pause();}else if(mode==='paused'){mode='playing';$('pauseScreen').hidden=true;$('pause').setAttribute('aria-label','Pause game');last=performance.now();if(soundOn)audio.play().catch(()=>{});window.mindblown?.run?.resume();}}
function fail(reason,ob){if(ghost||mode!=='playing'||recovery>0||!ob||!ob.g.visible)return;lastHit={type:ob.type,distance,obstacleDistance:ob.s,reason};if(power>0&&powerType==='shield'){power=0;recovery=1.5;shake=.35;tone(190,.3,'triangle');showToast('Shield saved you!');shieldBurst();return;}
 lives--;updateHud();
 if(lives>0){recovery=2.4;shake=.3;tone(120,.2,'triangle',.035);showToast(({block:'Guardian hit',log:'Log hit',slide:'Low beam hit',gap:'Missed the gap',broken:'Fell through the break'})[ob.type]+'. '+lives+(lives===1?' heart left.':' hearts left.'));return;}
 mode='dead';deadTime=0;shake=.6;$('cue').hidden=true;$('touchControls').hidden=true;$('pause').hidden=true;$('reason').textContent=reason;$('finalDistance').textContent=Math.floor(distance);$('finalCoins').textContent=coins;const isBest=Math.floor(distance)>best;if(isBest){best=Math.floor(distance);try{localStorage.setItem('jade-run-best',String(best));}catch(_){}}$('best').textContent=best+' m';$('endLabel').textContent=(isBest?'NEW BEST · ':'RUN COMPLETE · ')+Math.floor(distance)+' m · '+coins+' coins';tone(85,.45,'sawtooth',.025);$('flash').style.opacity='.28';setTimeout(()=>$('flash').style.opacity='0',160);audio.pause();endRun();offerRun(Math.floor(distance),coins);}
function action(a){if(mode!=='playing')return;
 if(a==='left'||a==='right'){
  const sign=a==='left'?-1:1;
  const turn=obstacles.find(o=>o.type.startsWith('turn')&&!o.resolved&&o.s-distance<22&&o.s-distance>-2);
  if(turn&&turn.type===(sign<0?'turnLeft':'turnRight')){turn.resolved=true;heading+=sign;turnBank=sign*.12;showToast('Following the trail');tone(500,.12);}
  const old=lane;lane=Math.max(-1,Math.min(1,lane+sign));if(old!==lane){dodges++;tone(210,.065,'triangle',.02);}
 }else if(a==='jump'&&jump<=.02){slide=0;vy=11.6;jump=.025;jumps++;tone(350,.16,'sine',.045);}
 else if(a==='slide'&&jump<=.02&&!diveHeld){slide=1.1;slides++;tone(130,.2,'triangle',.045);}
 // Pressing Down while airborne starts a fast fall instead of queueing a slide.
}
$('start').onclick=start;$('restart').onclick=start;$('home').onclick=home;$('quit').onclick=home;$('pause').onclick=pause;$('resume').onclick=pause;
for(const b of document.querySelectorAll('[data-action]')){b.addEventListener('pointerdown',e=>{e.preventDefault();action(b.dataset.action);if(b.dataset.action==='slide')slideButtonHeld=true;updateDiveHeld();});for(const evt of ['pointerup','pointerleave','pointercancel'])b.addEventListener(evt,()=>{if(b.dataset.action==='slide'){slideButtonHeld=false;updateDiveHeld();}});}
window.addEventListener('keydown',e=>{const key=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key))e.preventDefault();if(key===' '){if(mode==='intro'||mode==='dead'&&deadTime>1)start();else if(mode==='paused')pause();else action('jump');return;}if(key==='p'||key==='escape'){pause();return;}const a={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'jump',w:'jump',arrowdown:'slide',s:'slide'}[key];if(a&&!e.repeat)action(a);if(!e.repeat)pressedKeys.add(key);updateDiveHeld();});
window.addEventListener('keyup',e=>{pressedKeys.delete(e.key.toLowerCase());updateDiveHeld();});
window.addEventListener('blur',()=>{pressedKeys.clear();slideButtonHeld=false;updateDiveHeld();});
let touch=null,touchSwipeMs=0;
$('world').addEventListener('pointerdown',e=>{touch={x:e.clientX,y:e.clientY};});
$('world').addEventListener('pointerup',e=>{if(!touch)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;touchSwipeMs=0;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;const swipe=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy<0?'jump':'slide';if(swipe==='slide'&&(jump>0||vy>0)){slideButtonHeld=true;updateDiveHeld();setTimeout(()=>{slideButtonHeld=false;updateDiveHeld();},180);return;}action(swipe);});
$('world').addEventListener('pointercancel',()=>touch=null);
let backgroundSuspended=document.hidden;
document.addEventListener('visibilitychange',()=>{
 backgroundSuspended=document.hidden;last=performance.now();
 if(backgroundSuspended)audio.pause();
 else if(soundOn&&mode==='playing')audio.play().catch(()=>{});
 // A run left running in a hidden tab is a pause the clock outside cannot see,
 // so it is said out loud. Hiding while already paused is not a second pause.
 if(mode==='playing'){if(backgroundSuspended)window.mindblown?.run?.pause();else window.mindblown?.run?.resume();}
});
function updateHud(){$('lives').textContent='♥ '.repeat(lives)+'♡ '.repeat(3-lives);$('lives').setAttribute('aria-label',lives+' hearts remaining');$('distance').textContent=Math.floor(distance);$('coins').textContent=coins;$('missionFill').style.width=Math.min(100,coins/15*100)+'%';if(coins>=15&&!missionDone){missionDone=true;$('missionText').textContent='MISSION COMPLETE · 15 COINS';showToast('Treasure hunter!');tone(780,.25);}$('power').hidden=power<=0;if(power>0){$('power').className=powerType==='shield'?'p-shield':'p-magnet';$('power').textContent=(powerType==='shield'?'◈ JADE SHIELD ':'∩ MAGNET ')+Math.ceil(power)+'s';}}
function updateCourse(dt){
 // Every break piece starts hidden and is put back only by the segment it
 // stands in for this frame, so a piece belonging to a break already run past
 // can never be left standing in the middle of the road.
 for(const ob of obstacles)if(ob.type==='broken')for(const p of ob.pieces)p.g.visible=false;
 for(const seg of segments){let abs=seg.base+Math.floor((distance+16-seg.base)/(SEG*COUNT))*SEG*COUNT;if(abs<distance-16)abs+=SEG*COUNT;seg.g.visible=abs<distance+(software?85:150);
  const center=abs+SEG/2;positionAlong(seg.g,center);seg.g.rotation.y=-Math.atan((worldX(center+.2)-worldX(center-.2))/.4);
  let held=false;
  for(const ob of obstacles){
   if(ob.type!=='broken')continue;
   const k=Math.round((center-ob.s-SEG/2)/SEG);
   if(k<0||k>=ob.pieces.length||Math.abs(center-(ob.s+SEG/2+k*SEG))>.5)continue;
   const piece=ob.pieces[k];
   piece.g.position.copy(seg.g.position);piece.g.rotation.copy(seg.g.rotation);piece.g.visible=seg.g.visible;
   held=true;break;
  }
  seg.floor.visible=!held&&!obstacles.some(o=>o.type==='gap'&&Math.abs(o.s-center)<1);
 }
 temple.position.x=worldX(distance+182);temple.position.z=-182;temple.rotation.y=-.08;
 for(const ob of obstacles){const dz=ob.s-distance;positionAlong(ob.g,ob.s,ob.l);ob.g.rotation.y=-Math.atan((worldX(ob.s+.2)-worldX(ob.s-.2))/.4);
  if(mode!=='playing'||ob.passed)continue;
  // A trail sign is not a physical barrier and must never deal damage.
  if(ob.type.startsWith('turn')){if(dz<0)ob.passed=true;continue;}
  if(ob.type==='gap'){
   if(dz<3.1&&dz>-3.1&&jump<.24){fail('Missed the broken bridge. Jump just before the edge.',ob);ob.passed=true;}
   if(dz<-4)ob.passed=true;
   continue;
  }
  if(ob.type==='broken'){
   // Not a thing to jump over: it runs with the road for forty metres, so there
   // is nowhere to land. Being in a lane that is not there is what ends the run,
   // and only well into the lane: a runner halfway across the lip is still on
   // the stone in the picture and must not be judged to have fallen through it.
   if(dz<-.5&&dz>-ob.span+.5&&jump<.24)
    for(const bl of ob.broken)if(Math.abs(x-bl*2.32)<.66){fail('The road is broken. Run the lane that survived.',ob);break;}
   if(dz<-ob.span)ob.passed=true;
   continue;
  }
  if(Math.abs(dz)>8)continue;
  ob.g.updateWorldMatrix(true,true);obstacleBounds.copy(ob.bounds).applyMatrix4(ob.g.matrixWorld);
  if(obstacleBounds.min.z>.4){ob.passed=true;continue;}
  if(!ob.g.visible||obstacleBounds.isEmpty())continue;
  const sliding=slide>0;
  runnerBounds.min.set(x-.32,.18+jump,-.3);
  runnerBounds.max.set(x+.32,(sliding?1.02:2.12)+jump,.3);
  if(runnerBounds.intersectsBox(obstacleBounds)&&touchesVisibleObstacle(ob)){
   const reason={block:'A temple guardian blocked your path. Switch lanes.',log:'Caught by a fallen tree. Jump over the log.',slide:'The passage was too low. Slide under the stone beam.'}[ob.type];
   fail(reason,ob);ob.passed=true;
  }
 }
 // Every coin, live or collected, is written into the instanced mesh in slot
 // order, and `count` is the number of coins that survived: no wasted instance.
 let slot=0;
 for(const c of coinItems){const dz=c.s-distance;
  // With the magnet up, nearby coins leave their lane and fly into the runner.
  if(mode==='playing'&&!c.collected&&power>0&&powerType==='magnet'&&dz<9&&dz>-2){
   const k=1-Math.exp(-dt*7);
   c.px+=(x-c.px)*k;
   c.py+=(Math.max(.5,jump+1.05)-c.py)*k;
   c.pz+=(.2-c.pz)*k;
  }else{c.px=worldX(c.s)+c.l*2.3;c.py=c.y+Math.sin(elapsed*4+c.s)*.09;c.pz=-(c.s-distance);}
  if(mode==='playing'&&!c.collected&&Math.abs(dz)<1.3&&((Math.abs(x-c.l*2.3)<.95&&Math.abs(jump+1.1-c.y)<1.15)||(power>0&&powerType==='magnet'))){c.collected=true;coins++;tone(880+(coins%5)*90,.065,'sine',.035);}
  if(c.collected||slot>=COIN_POOL)continue;
  coinDummy.position.set(c.px,c.py,c.pz);coinDummy.rotation.set(0,elapsed*2+c.s*.03,0);coinDummy.updateMatrix();
  coinMesh.setMatrixAt(slot++,coinDummy.matrix);
 }
 coinMesh.count=slot;if(slot)coinMesh.instanceMatrix.needsUpdate=true;
 for(const p of powers){positionAlong(p.g,p.s,p.l,1.5+Math.sin(elapsed*3)*.2);p.g.rotation.y=elapsed*1.2;if(mode==='playing'&&Math.abs(p.s-distance)<1.2&&Math.abs(x-p.l*2.3)<1.1&&!p.collected){p.collected=true;p.g.visible=false;power=12;powerType=p.type;showToast(p.type==='shield'?'Jade charm on. It shields one hit.':'Magnet on. Coins fly to you.');tone(p.type==='shield'?540:700,.35);}}
 // A break is let go of once its far end is behind, not its near one: taking it
 // away while the runner is still inside it would heal the road under his feet.
 for(const list of [obstacles,coinItems,powers]){for(let i=list.length-1;i>=0;i--){const item=list[i];if(item.s+(item.span||0)<distance-22){if(item.pieces)for(const p of item.pieces)world.remove(p.g);if(item.g)world.remove(item.g);list.splice(i,1);}}}
 if(mode==='playing')generate();
}
function poseBone(name,ax=0,ay=0,az=0){const b=bones[name];if(!b)return;b.quaternion.copy(baseRot[name]);b.rotateX(ax);b.rotateY(ay);b.rotateZ(az);}
function animateRunner(dt,t){
 x+=(lane*2.3-x)*(1-Math.exp(-dt*12));runner.position.x=x;contact.position.x=x;
 let cycle=t*(mode==='playing'?13:5),s=Math.sin(cycle),c=Math.cos(cycle);let running=mode==='playing';
 const slideBlend=slide>0?T.MathUtils.smoothstep(Math.min((1.1-slide)/.12,slide/.18),0,1):0;
 if(mixer){
  const desired=running?'run':'idle';if(desired!==lastAnimation){const from=lastAnimation==='run'?runAction:idleAction,to=desired==='run'?runAction:idleAction;to.reset().play();from.crossFadeTo(to,.18,true);lastAnimation=desired;}
  runAction.timeScale=.85+speed/40;mixer.update(dt);
  if(slideBlend>0)for(const name in slidePose)bones[name].quaternion.slerp(slidePose[name],slideBlend);
 }else if(model){
  // Mesh is here but motion clips are still downloading: swing the real limbs.
  const amp=running?.55:.08;
  poseBone('LeftUpperLeg',s*amp);poseBone('RightUpperLeg',-s*amp);
  poseBone('LeftLowerLeg',Math.max(0,-c)*amp*.9);poseBone('RightLowerLeg',Math.max(0,c)*amp*.9);
  poseBone('LeftUpperArm',-s*amp*.8);poseBone('RightUpperArm',s*amp*.8);
  poseBone('LeftLowerArm',-.35);poseBone('RightLowerArm',-.35);
 }else{
  // Nothing downloaded yet: swing the fallback block figure so ENTER still
  // starts a visibly live run on the very first frame.
  const amp=running?.35:.05,t2=cycle*2;
  for(let i=0;i<fallback.children.length;i++){const o=fallback.children[i];o.position.y=o.userData.y0??(o.userData.y0=o.position.y);o.position.y=o.userData.y0+Math.sin(t2+i*1.7)*amp*.06;}
 }
 runner.position.y=.17+jump+(running&&jump===0&&slide<=0?Math.abs(c)*.075:0);
 // Travel is toward -Z: leaning back toward +Z leaves the boots ahead of the head.
 runner.rotation.x=slideBlend>0?1.35*slideBlend:mode==='dead'?.18:recovery>0?Math.sin(recovery*12)*.05:0;
 runner.rotation.z=(lane*2.3-x)*-.06;
 runner.position.z=-.9*slideBlend;
 runner.scale.y=1;
 if(slide>0)runner.position.y=.17+.2*slideBlend;
 contact.material.opacity=Math.max(.2,1-jump*.22);contact.scale.setScalar(1+jump*.1);
 if(mode==='dead')runner.position.y=.18;
 // Show what the runner is carrying: the jade charm on the chest, the magnet in the fist.
 const holding=mode==='playing'&&power>0;
 charmFx.visible=holding&&powerType==='shield';
 if(magnetObj)magnetObj.visible=holding&&powerType==='magnet';
 if(charmFx.visible){const a=charmFx.children[0];a.position.y=1.62+Math.sin(t*2.4)*.03;a.rotation.y=t*1.4;}
 // The glow itself. Everything here is inside the runner but none of it wraps him:
 // the rim rides his own materials, the flares sit on his hands and heels, the
 // embers rise through the space around him and the pool lies on the stone.
 if(burstTime>0)burstTime=Math.max(0,burstTime-dt);
 const shieldOn=mode==='playing'&&power>0&&powerType==='shield';
 const lit=shieldOn?1:0;
 glowFade+=(lit-glowFade)*Math.min(1,dt*(lit?5:6));
 rimUniforms.uRim.value=glowFade;
 rimUniforms.uRimTime.value=t;
 rimUniforms.uRimFlash.value=Math.max(0,rimUniforms.uRimFlash.value-dt*2.4);
 shieldFx.visible=glowFade>.01;
 poolGlow.visible=glowFade>.01;
 if(shieldFx.visible){
  const kick=Math.pow(burstTime/.6,1.4);
  for(const f of flares){
   const tw=Math.pow(Math.max(0,Math.sin(t*1.5+f.phase)),3);
   f.sp.scale.setScalar(f.sp.userData.base*(.72+.5*tw)*(1+kick*1.1));
   f.sp.material.opacity=glowFade*(.34+.5*tw+.7*kick);
  }
  const pa=emberGeo.attributes.position.array;
  for(let i=0;i<EMBERS;i++){
   const e=emberSeeds[i];e.y+=e.v*dt*(1+kick*3);
   if(e.y>2.2){e.y=.06;e.a=Math.random()*6.283;}
   const sway=e.a+t*.55*e.spin,rad=e.r*(1-e.y/2.9);
   pa[i*3]=Math.cos(sway)*rad;pa[i*3+1]=e.y;pa[i*3+2]=Math.sin(sway)*rad;
  }
  emberGeo.attributes.position.needsUpdate=true;
  embers.material.opacity=glowFade*(.5+.35*Math.sin(t*1.9));
 }
 // Dead flat on the deck and soft at the edge, so it lights the stone without
 // ever being a line drawn round his feet.
 poolGlow.position.set(x,.055,0);
 poolGlow.material.opacity=glowFade*(.3+.08*Math.sin(t*1.6))+Math.pow(burstTime/.6,1.5)*.45;
 if(magnetObj&&magnetObj.visible){
  magnetObj.scale.setScalar(magnetScale*(1+Math.sin(t*5)*.05));
  if(magnetPivot){magnetPivot.getWorldQuaternion(fxQ);magnetObj.quaternion.copy(fxQ.invert());magnetObj.rotateZ(-.5);}
 }
 relic.rotation.y=t;relic.position.y=2.85+Math.sin(t*2)*.12;
}
// Off only for the workshop: it lets a screenshot be taken from a side the chase
// camera never visits, which is the only way to see that the shield glow has no
// outline from behind, in front, or from the side.
let freeCam=false;
let width=0,height=0;
function resize(){width=innerWidth;height=innerHeight;camera.aspect=width/height;camera.fov=width/height<.75?65:54;camera.updateProjectionMatrix();renderer.setSize(width,height);}
window.addEventListener('resize',resize);resize();
function updateCamera(dt,t){const portrait=width<height;let px,py,pz,lx,ly,lz;
 if(mode==='intro'){
  px=portrait?3.9:8.6;py=portrait?5.1:5.5;pz=portrait?9.8:11.4;lx=portrait?-.2:-1.8;ly=portrait?2.7:2.1;lz=portrait?-10:-7;
  runner.position.x=portrait?0:1.8;contact.position.x=runner.position.x;relic.position.x=runner.position.x;
 }else{px=x*.22;py=5.2;pz=portrait?9.8:8.7;lx=x*.14;ly=1.2;lz=-9;}
 camera.position.set(px+Math.sin(t*1.3)*.018,py,pz);camera.lookAt(lx,ly,lz);
 turnBank*=Math.exp(-dt*3);camera.rotateZ(turnBank);
 if(shake>0){camera.position.x+=(rand()-.5)*shake;camera.position.y+=(rand()-.5)*shake;shake=Math.max(0,shake-dt*2);}
}
function updateCue(){if(mode!=='playing')return;
 // How far ahead the next hazard is named. A fixed window is a promise about
 // seconds, not metres, and the runner nearly triples its speed over a run: 30 m
 // is two seconds at the start and less than one at full tilt, which is too late
 // to read anything. So the window is the time it takes to arrive, with a floor.
 const lead=Math.max(30,Math.min(72,speed*1.9));
 const ob=obstacles.find(o=>!o.passed&&!o.resolved&&o.s-distance<lead&&o.s-distance>1);if(!ob){$('cue').hidden=true;return;}
 const lane=['left','centre','right'][ob.l+1];
 const text={log:['JUMP','↑ Swipe up or press Space'],slide:['SLIDE','↓ Swipe down to duck'],gap:['THE GORGE','↑ Jump at the edge · ↓ mid-air drops fast'],block:['CHOOSE YOUR LANE','← → Dodge the guardian'],turnLeft:['TURN LEFT','← Follow the temple sign'],turnRight:['TURN RIGHT','→ Follow the temple sign'],
  broken:['BROKEN ROAD','Stay in the '+lane+' lane · no jump clears this']}[ob.type];
 $('cue').hidden=false;$('cueTitle').textContent=text[0];$('cueText').textContent=text[1];
}
resetCourse();let last=performance.now();let clock=0,uiTick=0;
function simulate(dt){if(backgroundSuspended)return;if(mode!=='paused'){clock+=dt;
 if(mode==='playing'){elapsed+=dt;speed=speedAtDistance(distance);distance+=speed*dt;if(jump>0||vy>0){jump+=vy*dt;vy-=24*dt;if(diveHeld)vy-=FAST_FALL_GRAVITY*dt;if(jump<=0){jump=0;vy=0;if(diveHeld){/* Held Down ends with the runner grounded, never below it. */}}}if(slide>0)slide-=dt;if(power>0)power=Math.max(0,power-dt);if(recovery>0)recovery=Math.max(0,recovery-dt);}
 if(mode==='dead'){deadTime+=dt;if(deadTime>.85&&$('gameOver').hidden){$('gameOver').hidden=false;paintBoard().catch(()=>{});}}
 updateCourse(dt);animateRunner(dt,clock);for(let i=0;i<dustCount;i++){dustPos[i*3+1]+=Math.sin(clock+i)*dt*.04;}dustGeo.attributes.position.needsUpdate=true;
 if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').classList.remove('visible');}
 }
 if(!freeCam)updateCamera(dt,clock);uiTick+=dt;if(uiTick>.1){uiTick=0;updateHud();updateCue();}
}
/* Keeping up is measured here rather than assumed. A phone that holds the frame
 budget keeps every pixel it started with; one that cannot gives up resolution
 until it can, and takes it back if the load passes. The decision is made on
 about a second of frames, so one long frame moves nothing, and it is only made
 while a run is live, because the intro screen has far less in it and would
 argue for more pixels than the game can pay for. */
let frameMs=0,framesSeen=0;
function adaptResolution(dt){
 if(mode!=='playing'&&mode!=='dead'){frameMs=0;framesSeen=0;return;}
 const ms=dt*1000;
 frameMs=frameMs?frameMs*.88+ms*.12:ms;
 if(++framesSeen<75)return;
 framesSeen=0;
 if(frameMs>23&&renderScale>minScale){renderScale=Math.max(minScale,renderScale*.82);renderer.setPixelRatio(renderScale);}
 else if(frameMs<13.5&&renderScale<maxScale){renderScale=Math.min(maxScale,renderScale*1.12);renderer.setPixelRatio(renderScale);}
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.15);last=now;const steps=Math.max(1,Math.ceil(dt/.0167));for(let i=0;i<steps;i++)simulate(dt/steps);adaptResolution(dt);renderer.render(scene,camera);}
requestAnimationFrame(frame);
/* ---- The world board -------------------------------------------------
 The board is the game's own, not this device's: every run that ends is offered
 to it, and what comes back is the best each person has managed, wherever they
 played. Only reading it is at stake while somebody is looking, so the top rows
 are asked for the moment the end card is revealed, and the person's own row is
 asked for separately when it did not make the top of the list. Reading needs no
 account and no permission. A board nobody has finished a run on answers with
 nothing at all, which is why that case says so rather than showing an empty
 frame; and a page opened where there is no board at all, which is how it is
 opened while it is being built, leaves the section out instead of offering a
 list that can never fill. */
const BOARD_ROWS=10;
const BOARD_METRICS=[{key:'distance',unit:' m',show:v=>Math.round(v)+' m'},{key:'coins',unit:'',show:v=>String(Math.round(v))}];
let boardIndex=0,boardPending=[],runLive=false;
function beginRun(){runLive=true;window.mindblown?.run?.start();}
function endRun(){if(!runLive)return;runLive=false;window.mindblown?.run?.end({seconds:Math.round(elapsed),meters:Math.floor(distance),coins});}
function boardApi(){try{return (window.mindblown&&window.mindblown.leaderboard)||null;}catch(_){return null;}}
// Offered at the moment of death rather than when the card appears, so the
// round trip is already underway during the half second the card takes to rise.
function offerRun(meters,coinCount){
 const api=boardApi();if(!api)return;
 boardPending=[];
 for(const m of BOARD_METRICS){
  const value=m.key==='distance'?Math.floor(meters):Math.floor(coinCount);
  if(m.key==='coins'&&value<1)continue;      // a run with no coins claims nothing
  try{const sent=api.submit(m.key,value);boardPending.push(sent&&sent.catch?sent.catch(()=>{}):null);}catch(_){}
 }
 boardPending=boardPending.filter(Boolean);
}
function boardRow(row){
 const li=document.createElement('li');
 if(row.mine)li.className='me';
 const rank=document.createElement('span');rank.className='r';rank.textContent=row.rank+'.';
 const name=document.createElement('span');name.className='n';name.textContent=row.username?'@'+row.username:'Guest';
 const value=document.createElement('span');value.className='v';value.textContent=BOARD_METRICS[boardIndex].show(row.value);
 li.append(rank,name,value);return li;
}
async function paintBoard(){
 const api=boardApi(),section=$('board');
 if(!api){section.hidden=true;return;}
 section.hidden=false;
 const list=$('boardList'),note=$('boardNote');
 list.textContent='';note.textContent='Reading the world board…';
 const metric=BOARD_METRICS[boardIndex].key;
 try{
  if(boardPending.length){await Promise.all(boardPending);boardPending=[];}
  // Ten, and never more than ten even if a board hands back a longer list: the
  // slice is what makes the promise, not the number asked for.
  const rows=((await api.top(metric,{limit:BOARD_ROWS}))||[]).slice(0,BOARD_ROWS);
  if(!rows.length){note.textContent='No run has reached this board yet. Yours would be the first.';return;}
  for(const row of rows)list.append(boardRow(row));
  note.textContent='';
  if(!rows.some(row=>row.mine)){
   let own=null;try{own=await api.mine(metric);}catch(_){}
   if(own&&own.rank){const sep=document.createElement('li');sep.className='sep';sep.textContent='YOUR BEST';list.append(sep,boardRow(own));note.textContent='Your best run, wherever you played it.';}
  }
  list.classList.toggle('more',list.scrollHeight>list.clientHeight+1);
 }catch(_){note.textContent='The world board is out of reach just now.';}
}
$('board').addEventListener('click',e=>{
 const button=e.target.closest('button[data-metric]');if(!button)return;
 const next=BOARD_METRICS.findIndex(m=>m.key===button.dataset.metric);
 if(next<0||next===boardIndex)return;
 boardIndex=next;
 for(const other of $('board').querySelectorAll('button[data-metric]'))other.classList.toggle('on',other===button);
 paintBoard().catch(()=>{});
});
window.__temple={getState:()=>({mode,distance,speed,coins,lane,x,jump,slide,power,powerType,jumps,slides,dodges,lives,recovery,lastHit,modelReady,software,next:obstacles.filter(o=>o.s>=distance&&!o.passed).map(o=>({type:o.type,lane:o.l,in:o.s-distance,resolved:o.resolved})).slice(0,3)}),action,start,pause,home,scene,renderer,camera,runner,bones,sourceClip:()=>sourceClip,step:dt=>{for(let t=0;t<dt;t+=.016)simulate(Math.min(.016,dt-t));},setDistance:d=>{distance=d;generate();updateCourse(0);},getClips:()=>mixer?mixer._actions.map(a=>a._clip):[],give:(t,s)=>{power=s||12;powerType=t;},powerAt:(t,l,o)=>{makePower(distance+(o||14),l,t);},burst:()=>shieldBurst(),freeCam:on=>{freeCam=!!on;},ghost:on=>{ghost=!!on;},brokenAt:(safe,cells,at)=>{const s=Math.round((distance+(at||60))/SEG)*SEG;makeBrokenRoad(s,(cells||5)*SEG,safe);return {s,span:(cells||5)*SEG};},obstacles:()=>obstacles.map(o=>({type:o.type,lane:o.l,s:o.s,in:Math.round((o.s-distance)*10)/10,span:o.span||0})),jumpCarry:at=>{const v=speedAtDistance(at);return v*jumpSeconds(v);},brokenList:()=>obstacles.filter(o=>o.type==='broken').map(o=>({s:o.s,span:o.span,in:o.s-distance,lane:o.l})),powers:()=>powers.map(p=>({type:p.type,lane:p.l,in:p.s-distance})),road:s=>({x:worldX(s),z:-(s-distance)}),segs:()=>segments.map(s=>({base:s.base,z:+s.g.position.z.toFixed(2),vis:s.g.visible,floor:s.floor.visible})),breakInfo:()=>obstacles.filter(o=>o.type==='broken').map(o=>({s:o.s,span:o.span,safe:o.l,pcs:o.pieces.map(p=>({s:p.s,z:+p.g.position.z.toFixed(2),vis:p.g.visible}))})),fx:()=>({rim:rimUniforms.uRim.value,glow:glowFade,flares:flares.filter(f=>f.sp.material.opacity>.05).length,pool:poolGlow.material.opacity,charm:charmFx.visible,magnet:!!(magnetObj&&magnetObj.visible),inHand:!!(magnetObj&&magnetObj.parent&&magnetObj.parent!==runnerFx),handScale:magnetObj?magnetObj.scale.x:0})};
window.__temple.boardState=()=>({metric:BOARD_METRICS[boardIndex].key,hidden:$('board').hidden,rows:$('boardList').children.length,note:$('boardNote').textContent,runLive,pending:boardPending.length});
window.__temple.showBoard=()=>{$('gameOver').hidden=false;return paintBoard();};
window.__podbotActions={run:()=>start(),jump:()=>action('jump'),slide:()=>action('slide'),left:()=>action('left'),right:()=>action('right')};
}
// ---- What a device with no WebGL2 still gets -------------------------------
// Three r185 renders through WebGL2 and nothing older. A device that only has
// WebGL1, or that has WebGL switched off, would have been left staring at an
// uncaught "Error creating WebGL context" and a blank screen. The check below
// runs on a scratch canvas before the renderer is ever built, so those devices
// take the 2D path instead of throwing. The 2D game is the same runner in the
// same jungle: three lanes, jump, slide, coins, three hearts, the world board.
function hasWebGL2(){
 try{
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2');
  if(!gl)return false;
  const lose=gl.getExtension('WEBGL_lose_context');
  if(lose)lose.loseContext();
  return true;
 }catch(_){return false;}
}
function initializeFallback(){
 const $=id=>document.getElementById(id);
 let canvas=$('world');
 // If the 3D attempt got as far as a WebGL context on this canvas, its 2D
 // context can never be had, so a fresh canvas takes its place.
 let ctx=canvas.getContext('2d');
 if(!ctx){const fresh=canvas.cloneNode(false);canvas.parentNode.replaceChild(fresh,canvas);canvas=fresh;ctx=canvas.getContext('2d');}
 if(!ctx){$('loading').textContent='This browser cannot draw the game.';return;}
 const TAU=Math.PI*2;
 let W=0,H=0,horizonY=0,dpr=1;
 function size(){
  dpr=Math.min(window.devicePixelRatio||1,2);
  W=Math.max(1,window.innerWidth);H=Math.max(1,window.innerHeight);
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  horizonY=H*(W<H?0.36:0.42);
 }
 window.addEventListener('resize',size);size();
 function roundRect(x,y,w,h,r){
  r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
 }
 // mindblown is not there when the page is opened from a file, so every call
 // is guarded the same way the 3D game guards its own.
 function boardApi(){try{return (window.mindblown&&window.mindblown.leaderboard)||null;}catch(_){return null;}}
 function paintPlayer(who){const n=$('playerName');if(!n)return;n.textContent=who&&who.username?'@'+who.username:'Guest';document.body.classList.toggle('signed-in',!!(who&&who.signedIn));}
 function bindPlayer(){
  try{const mb=window.mindblown;if(!mb||!mb.viewer||typeof mb.viewer.onchange!=='function')return false;mb.viewer.onchange(paintPlayer);return true;}
  catch(_){paintPlayer(null);return true;}
 }
 if(!bindPlayer()){let tries=0;const timer=setInterval(()=>{if(bindPlayer()||++tries>60)clearInterval(timer);},100);}
 const audio=new Audio('assets/jungle.mp3');audio.loop=true;audio.volume=.24;
 let soundOn=false,audioCtx=null;
 function tone(f,d=.1,type='sine',vol=.06){if(!soundOn)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(f,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(f*1.6,audioCtx.currentTime+d);g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+d);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+d);}catch(_){}}
 function setSound(){soundOn=!soundOn;$('sound').classList.toggle('active',soundOn);$('sound').setAttribute('aria-label',soundOn?'Mute sound':'Enable sound');if(soundOn)audio.play().catch(()=>{});else audio.pause();}
 $('sound').onclick=setSound;
 $('loading').textContent='Press SPACE or tap to begin';
 const BASE_SPEED=16,MAX_SPEED=46,RAMP=55,SEG=8;
 const speedAt=d=>Math.min(MAX_SPEED,BASE_SPEED+d/RAMP);
 let mode='intro',distance=0,speed=BASE_SPEED,elapsed=0,lane=0,x=0,jump=0,vy=0,slide=0,coins=0,lives=3,recovery=0,best=0,deadTime=0,toastTime=0,missionDone=false,jumps=0,slides=0,dodges=0,uiTick=0;
 let obstacles=[],coinItems=[],nextSpawn=45,nextCoin=10;
 try{best=parseInt(localStorage.getItem('jade-run-best')||'0',10)||0;}catch(_){best=0;}
 function spawn(){
  while(nextSpawn<distance+170){
   const roll=Math.random();let type,l=Math.floor(Math.random()*3)-1;
   if(roll<.34)type='block';else if(roll<.58)type='log';else if(roll<.8)type='slide';else type='gap';
   obstacles.push({type,l,s:nextSpawn,passed:false});
   const pace=speedAt(nextSpawn);
   nextSpawn+=Math.max(26,pace*1.2)+Math.random()*10;
  }
  while(nextCoin<distance+150){
   const l=(Math.floor((nextCoin+12)/36)%3)-1;
   const near=obstacles.find(o=>Math.abs(o.s-nextCoin)<5&&o.l===l&&o.type!=='slide');
   if(!near)coinItems.push({l,s:nextCoin,got:false});
   nextCoin+=6;
  }
 }
 function showToast(text){$('toast').textContent=text;$('toast').classList.add('visible');toastTime=2;}
 function updateHud(){$('lives').textContent='♥ '.repeat(lives)+'♡ '.repeat(3-lives);$('lives').setAttribute('aria-label',lives+' hearts remaining');$('distance').textContent=Math.floor(distance);$('coins').textContent=coins;$('missionFill').style.width=Math.min(100,coins/15*100)+'%';}
 function updateCue(){
  if(mode!=='playing'){$('cue').hidden=true;return;}
  const lead=Math.max(30,Math.min(72,speed*1.9));
  const ob=obstacles.find(o=>!o.passed&&o.s-distance<lead&&o.s-distance>1);
  if(!ob){$('cue').hidden=true;return;}
  const text={log:['JUMP','↑ Swipe up or press Space'],slide:['SLIDE','↓ Swipe down to duck'],gap:['THE GORGE','↑ Jump at the gap'],block:['CHOOSE YOUR LANE','← → Dodge the guardian']}[ob.type];
  $('cue').hidden=false;$('cueTitle').textContent=text[0];$('cueText').textContent=text[1];
 }
 function hit(reason){
  if(mode!=='playing'||recovery>0)return;
  lives--;updateHud();
  if(lives>0){recovery=2.0;tone(120,.2,'triangle',.035);showToast(reason+' '+lives+(lives===1?' heart left.':' hearts left.'));return;}
  endRun();mode='dead';deadTime=0;$('cue').hidden=true;$('touchControls').hidden=true;$('pause').hidden=true;$('reason').textContent=reason;
  $('finalDistance').textContent=Math.floor(distance);$('finalCoins').textContent=coins;
  const isBest=Math.floor(distance)>best;if(isBest){best=Math.floor(distance);try{localStorage.setItem('jade-run-best',String(best));}catch(_){}}
  $('best').textContent=best+' m';$('endLabel').textContent=(isBest?'NEW BEST · ':'RUN COMPLETE · ')+Math.floor(distance)+' m · '+coins+' coins';
  tone(85,.45,'sawtooth',.025);$('flash').style.opacity='.28';setTimeout(()=>$('flash').style.opacity='0',160);audio.pause();offerRun(Math.floor(distance),coins);
 }
 function update(dt){
  if(mode==='playing'){
   elapsed+=dt;speed=speedAt(distance);distance+=speed*dt;
   if(jump>0||vy>0){jump+=vy*dt;vy-=24*dt;if(jump<=0){jump=0;vy=0;}}
   if(slide>0)slide-=dt;if(recovery>0)recovery-=dt;
   x+=(lane*2.3-x)*Math.min(1,dt*14);
   spawn();
   for(const ob of obstacles){
    if(ob.passed)continue;const dz=ob.s-distance;
    if(ob.type==='block'||ob.type==='log'){
     if(Math.abs(dz)<1.1&&ob.l===lane&&jump<0.35){ob.passed=true;hit(ob.type==='block'?'A guardian blocks your lane.':'You hit a fallen log.');}
     else if(dz<-1.6)ob.passed=true;
    }else if(ob.type==='slide'){
     if(Math.abs(dz)<1.1&&ob.l===lane&&slide<=0){ob.passed=true;hit('Duck under the low beam.');}
     else if(dz<-1.6)ob.passed=true;
    }else if(ob.type==='gap'){
     if(Math.abs(dz)<2.2&&ob.l===lane&&jump<0.3){ob.passed=true;hit('Jump the broken bridge.');}
     else if(dz<-2.5)ob.passed=true;
    }
   }
   for(const c of coinItems){
    if(c.got)continue;const dz=c.s-distance;
    if(dz<0){c.got=true;continue;}
    if(dz<1.4&&Math.abs(x-c.l*2.3)<1.1){c.got=true;coins++;tone(880+(coins%5)*90,.06,'sine',.03);}
   }
   obstacles=obstacles.filter(o=>o.s>distance-6);coinItems=coinItems.filter(c=>!c.got&&c.s>distance-4);
   if(coins>=15&&!missionDone){missionDone=true;$('missionText').textContent='MISSION COMPLETE · 15 COINS';showToast('Treasure hunter!');tone(780,.25);}
  }else if(mode==='dead'){
   deadTime+=dt;if(deadTime>.85&&$('gameOver').hidden){$('gameOver').hidden=false;paintBoard().catch(()=>{});}
  }
  if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').classList.remove('visible');}
 }
 function start(){
  lastHit=null;mode='playing';distance=0;elapsed=0;speed=BASE_SPEED;lane=0;x=0;jump=0;vy=0;slide=0;coins=0;lives=3;recovery=0;deadTime=0;missionDone=false;jumps=0;slides=0;dodges=0;
  obstacles=[];coinItems=[];nextSpawn=45;nextCoin=10;
  document.body.classList.add('playing');$('intro').hidden=true;$('gameOver').hidden=true;$('pauseScreen').hidden=true;$('hud').hidden=false;$('touchControls').hidden=false;$('pause').hidden=false;
  $('missionText').textContent='COLLECT 15 COINS';$('missionFill').style.width='0%';showToast('The relic is yours. Run!');if(soundOn)audio.play().catch(()=>{});updateHud();
  runLive=true;window.mindblown?.run?.start();
 }
 function home(){endRun();mode='intro';distance=0;x=0;lane=0;jump=0;slide=0;deadTime=0;toastTime=0;$('toast').classList.remove('visible');document.body.classList.remove('playing');$('intro').hidden=false;for(const id of ['gameOver','pauseScreen','hud','touchControls','pause','cue'])$(id).hidden=true;obstacles=[];coinItems=[];}
 function pause(){if(mode==='playing'){mode='paused';$('pauseScreen').hidden=false;$('pause').setAttribute('aria-label','Resume game');audio.pause();window.mindblown?.run?.pause();}else if(mode==='paused'){mode='playing';$('pauseScreen').hidden=true;$('pause').setAttribute('aria-label','Pause game');if(soundOn)audio.play().catch(()=>{});window.mindblown?.run?.resume();}}
 let lastHit=null;
 function action(a){
  if(mode!=='playing')return;
  if(a==='left'||a==='right'){const old=lane;lane=Math.max(-1,Math.min(1,lane+(a==='left'?-1:1)));if(old!==lane){dodges++;tone(210,.065,'triangle',.02);}}
  else if(a==='jump'&&jump<=.02){slide=0;vy=11.6;jump=.025;jumps++;tone(350,.16,'sine',.045);}
  else if(a==='slide'&&jump<=.02){slide=1.1;slides++;tone(130,.2,'triangle',.045);}
 }
 $('start').onclick=start;$('restart').onclick=start;$('home').onclick=home;$('quit').onclick=home;$('pause').onclick=pause;$('resume').onclick=pause;
 for(const b of document.querySelectorAll('[data-action]'))b.addEventListener('pointerdown',e=>{e.preventDefault();action(b.dataset.action);});
 window.addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key))e.preventDefault();
  if(key===' '){if(mode==='intro'||(mode==='dead'&&deadTime>1))start();else if(mode==='paused')pause();else action('jump');return;}
  if(key==='p'||key==='escape'){pause();return;}
  const a={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'jump',w:'jump',arrowdown:'slide',s:'slide'}[key];
  if(a&&!e.repeat)action(a);
 });
 let touch=null;
 canvas.addEventListener('pointerdown',e=>{touch={x:e.clientX,y:e.clientY};});
 canvas.addEventListener('pointerup',e=>{
  if(!touch)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
  action(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy<0?'jump':'slide'));
 });
 canvas.addEventListener('pointercancel',()=>touch=null);
 document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)audio.pause();else if(soundOn&&mode==='playing')audio.play().catch(()=>{});if(mode==='playing'){if(document.hidden)window.mindblown?.run?.pause();else window.mindblown?.run?.resume();}});
 // the world board, read the same way the 3D game reads it
 const BOARD_ROWS=10;
 const BOARD_METRICS=[{key:'distance',show:v=>Math.round(v)+' m'},{key:'coins',show:v=>String(Math.round(v))}];
 let boardIndex=0,boardPending=[],runLive=false;
 function endRun(){if(!runLive)return;runLive=false;window.mindblown?.run?.end({seconds:Math.round(elapsed),meters:Math.floor(distance),coins});}
 function offerRun(meters,coinCount){
  const api=boardApi();if(!api)return;boardPending=[];
  for(const m of BOARD_METRICS){
   const value=m.key==='distance'?Math.floor(meters):Math.floor(coinCount);
   if(m.key==='coins'&&value<1)continue;
   try{const sent=api.submit(m.key,value);boardPending.push(sent&&sent.catch?sent.catch(()=>{}):null);}catch(_){}
  }
  boardPending=boardPending.filter(Boolean);
 }
 function boardRow(row){
  const li=document.createElement('li');if(row.mine)li.className='me';
  const rank=document.createElement('span');rank.className='r';rank.textContent=row.rank+'.';
  const name=document.createElement('span');name.className='n';name.textContent=row.username?'@'+row.username:'Guest';
  const value=document.createElement('span');value.className='v';value.textContent=(BOARD_METRICS[boardIndex]||BOARD_METRICS[0]).show(row.value);
  li.append(rank,name,value);return li;
 }
 async function paintBoard(){
  const api=boardApi(),section=$('board');if(!api){section.hidden=true;return;}
  section.hidden=false;const list=$('boardList'),note=$('boardNote');list.textContent='';note.textContent='Reading the world board…';
  const metric=BOARD_METRICS[boardIndex].key;
  try{
   if(boardPending.length){await Promise.all(boardPending);boardPending=[];}
   const rows=((await api.top(metric,{limit:BOARD_ROWS}))||[]).slice(0,BOARD_ROWS);
   if(!rows.length){note.textContent='No run has reached this board yet. Yours would be the first.';return;}
   for(const row of rows)list.append(boardRow(row));note.textContent='';
   if(!rows.some(row=>row.mine)){let own=null;try{own=await api.mine(metric);}catch(_){}if(own&&own.rank){const sep=document.createElement('li');sep.className='sep';sep.textContent='YOUR BEST';list.append(sep,boardRow(own));note.textContent='Your best run, wherever you played it.';}}
   list.classList.toggle('more',list.scrollHeight>list.clientHeight+1);
  }catch(_){note.textContent='The world board is out of reach just now.';}
 }
 $('board').addEventListener('click',e=>{
  const button=e.target.closest('button[data-metric]');if(!button)return;
  const next=BOARD_METRICS.findIndex(m=>m.key===button.dataset.metric);if(next<0||next===boardIndex)return;
  boardIndex=next;for(const other of $('board').querySelectorAll('button[data-metric]'))other.classList.toggle('on',other===button);paintBoard().catch(()=>{});
 });
 // ---- drawing: three lanes racing away toward a temple horizon ------------
 function depthT(d){return d/(d+26);}
 function roadHalf(t){return (W*(W<H?0.66:0.5))*(1-t)+(W*0.045)*t;}
 function projY(d){const t=depthT(d);return H*0.985*(1-t)+horizonY*t;}
 function laneX(l,d){return W/2+l*roadHalf(depthT(d))*0.66;}
 function drawObstacle(ob){
  const d=Math.max(0,ob.s-distance),t=depthT(d),sc=Math.max(.02,1-t),px=laneX(ob.l,d),y=projY(d),half=roadHalf(t),u=W*0.03+W*0.13*sc,a=.4+.6*(1-t);
  if(ob.type==='block'){
   const w=u*.95,h=u*1.7;ctx.fillStyle='rgba(58,66,50,'+a+')';ctx.fillRect(px-w/2,y-h,w,h);
   ctx.fillStyle='rgba(120,220,170,'+a+')';ctx.beginPath();ctx.arc(px,y-h*.78,w*.17,0,TAU);ctx.fill();
   ctx.fillStyle='rgba(40,50,38,'+a+')';ctx.fillRect(px-w*.62,y-h,w*1.24,h*.16);
  }else if(ob.type==='log'){
   const w=Math.max(half*1.8,u*1.6),h=Math.max(3,u*.6);ctx.fillStyle='rgba(96,70,38,'+a+')';roundRect(px-w/2,y-h,w,h,h/2);ctx.fill();
   ctx.strokeStyle='rgba(150,120,70,'+a+')';ctx.lineWidth=Math.max(1,u*.06);ctx.beginPath();ctx.moveTo(px-w/2+h,y-h/2);ctx.lineTo(px+w/2-h,y-h/2);ctx.stroke();
  }else if(ob.type==='slide'){
   const w=Math.max(half*1.7,u*1.7),bh=Math.max(3,u*.34),leg=Math.max(4,u*1.25);ctx.fillStyle='rgba(70,52,30,'+a+')';
   ctx.fillRect(px-w/2,y-leg-bh,w,bh);ctx.fillRect(px-w/2,y-leg,Math.max(2,w*.08),leg);ctx.fillRect(px+w/2-Math.max(2,w*.08),y-leg,Math.max(2,w*.08),leg);
  }else if(ob.type==='gap'){
   ctx.fillStyle='rgba(14,20,16,'+a+')';ctx.beginPath();ctx.ellipse(px,y,half*.42,u*.5,0,0,TAU);ctx.fill();
   ctx.strokeStyle='rgba(180,160,110,'+a+')';ctx.lineWidth=Math.max(1,u*.05);ctx.stroke();
  }
 }
 function drawCoin(c,d){
  const t=depthT(d),sc=Math.max(.02,1-t),px=laneX(c.l,d),y=projY(d)-W*0.06*sc,u=W*0.012+W*0.05*sc;
  ctx.fillStyle='rgba(255,236,150,.95)';ctx.beginPath();ctx.arc(px,y,u,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba(199,152,54,.95)';ctx.lineWidth=Math.max(1,u*.28);ctx.stroke();
 }
 function drawRunner(){
  const d=0.35,t=depthT(d),groundY=projY(d),sc=1-t,px=laneX(x/2.3,d),ppm=H*0.058;
  const slideBlend=slide>0?Math.min(1,slide/0.35):0;
  const h=H*0.17*(1-slideBlend*.5),w=h*.36,feetY=groundY-jump*ppm;
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(px,groundY,w*.95,w*.32,0,0,TAU);ctx.fill();
  ctx.save();ctx.translate(px,feetY);
  ctx.fillStyle=recovery>0&&Math.floor(recovery*12)%2?'#e8b27a':'#2f6b52';ctx.beginPath();ctx.ellipse(0,-h*.45,w*.52,h*.34,0,0,TAU);ctx.fill();
  ctx.fillStyle='#e8d3a0';ctx.beginPath();ctx.arc(0,-h*.83,w*.31,0,TAU);ctx.fill();
  const gait=mode==='playing'?Math.sin(elapsed*12):0;
  ctx.strokeStyle='#3a4f3a';ctx.lineWidth=Math.max(2,w*.17);ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-w*.16,-h*.28);ctx.lineTo(-w*.16+gait*w*.42,0);ctx.moveTo(w*.16,-h*.28);ctx.lineTo(w*.16-gait*w*.42,0);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-w*.42,-h*.6);ctx.lineTo(-w*.62-gait*w*.3,-h*.34);ctx.moveTo(w*.42,-h*.6);ctx.lineTo(w*.62+gait*w*.3,-h*.34);ctx.stroke();
  ctx.restore();
 }
 function drawRelic(cx,cy,rad,t){
  ctx.save();ctx.translate(cx,cy);ctx.rotate(t*.6);
  const glow=ctx.createRadialGradient(0,0,0,0,0,rad*2);glow.addColorStop(0,'rgba(120,240,200,.5)');glow.addColorStop(1,'rgba(120,240,200,0)');
  ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,rad*2,0,TAU);ctx.fill();
  ctx.fillStyle='#68ebbe';ctx.beginPath();
  for(let i=0;i<8;i++){const a=i/8*TAU,rr=i%2?rad*.5:rad;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}
  ctx.closePath();ctx.fill();ctx.strokeStyle='#d8b25f';ctx.lineWidth=Math.max(2,rad*.14);ctx.stroke();ctx.restore();
 }
 function draw(){
  const sky=ctx.createLinearGradient(0,0,0,horizonY);sky.addColorStop(0,'#5d8a78');sky.addColorStop(1,'#cfd9b0');
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizonY+1);
  ctx.fillStyle='#2f5a44';ctx.beginPath();ctx.moveTo(0,horizonY);
  for(let i=0;i<=10;i++)ctx.lineTo(W*i/10,horizonY-14-Math.sin(i*1.7)*9);
  ctx.lineTo(W,horizonY);ctx.closePath();ctx.fill();
  ctx.fillStyle='#244a37';ctx.fillRect(0,horizonY,W,H-horizonY);
  const cx=W/2,by=H,bh=roadHalf(0),th=roadHalf(1);
  ctx.beginPath();ctx.moveTo(cx-bh,by);ctx.lineTo(cx+bh,by);ctx.lineTo(cx+th,horizonY);ctx.lineTo(cx-th,horizonY);ctx.closePath();
  const rg=ctx.createLinearGradient(0,horizonY,0,by);rg.addColorStop(0,'#b9a06a');rg.addColorStop(1,'#d8bd83');ctx.fillStyle=rg;ctx.fill();
  const base=Math.floor(distance/SEG)*SEG;
  for(let k=0;k<26;k++){
   const d=base+k*SEG-distance;if(d<0)continue;const t=depthT(d),y=projY(d),half=roadHalf(t);
   ctx.strokeStyle='rgba(90,72,40,'+(.5*(1-t))+')';ctx.lineWidth=Math.max(1,3*(1-t));
   ctx.beginPath();ctx.moveTo(cx-half,y);ctx.lineTo(cx+half,y);ctx.stroke();
  }
  ctx.strokeStyle='rgba(120,98,55,.3)';ctx.lineWidth=1;
  for(const f of [-.33,.33]){ctx.beginPath();ctx.moveTo(cx+f*bh,by);ctx.lineTo(cx+f*th,horizonY);ctx.stroke();}
  for(let k=0;k<20;k++){
   const d=base+k*SEG-distance;if(d<0)continue;const t=depthT(d),y=projY(d),half=roadHalf(t),s2=1-t,pw=Math.max(1,10*s2),ph=Math.max(2,70*s2);
   ctx.fillStyle='rgba(60,52,30,'+(.3+.45*(1-t))+')';ctx.fillRect(cx-half-pw,y-ph,pw,ph);ctx.fillRect(cx+half,y-ph,pw,ph);
  }
  const list=obstacles.filter(o=>{const d=o.s-distance;return d>-4&&d<120;}).sort((a,b)=>b.s-a.s);
  for(const ob of list)drawObstacle(ob);
  for(const c of coinItems){const d=c.s-distance;if(d<0||d>90)continue;drawCoin(c,d);}
  if(mode!=='intro')drawRunner();
  else drawRelic(W/2,horizonY+H*0.06,Math.min(W,H)*0.1,performance.now()/1000);
 }
 window.__podbotActions={run:()=>start(),jump:()=>action('jump'),slide:()=>action('slide'),left:()=>action('left'),right:()=>action('right')};
 window.__temple={fallback:true,getState:()=>({mode,distance,speed,coins,lane,x,jump,slide,lives,recovery,software:true,next:obstacles.filter(o=>!o.passed).slice(0,3).map(o=>({type:o.type,lane:o.l,in:o.s-distance}))}),action,start,pause,home,step:dt=>update(dt)};
 window.__temple.boardState=()=>({metric:BOARD_METRICS[boardIndex].key,hidden:$('board').hidden,rows:$('boardList').children.length,note:$('boardNote').textContent,runLive,pending:boardPending.length});
 window.__temple.showBoard=()=>{$('gameOver').hidden=false;return paintBoard();};
 let last=performance.now();
 function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min((now-last)/1000,.15);last=now;
  if(mode!=='paused')update(dt);
  draw();
  uiTick+=dt;if(uiTick>.1){uiTick=0;updateHud();updateCue();}
 }
 requestAnimationFrame(frame);
}
window.addEventListener('load',()=>setTimeout(()=>{
 if(hasWebGL2()){
  try{initializeGame();}catch(e){console.warn('3D renderer unavailable, using fallback:',e&&e.message);initializeFallback();}
 }else{
  initializeFallback();
 }
},60),{once:true});
