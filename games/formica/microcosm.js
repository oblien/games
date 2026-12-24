import * as T from 'three';
import {dapple,sunshine} from './optics.js';
const V=(...p)=>new T.Vector3(...p), tau=Math.PI*2;
export function stream(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
const rnd=stream(206779),range=(min,max)=>min+(max-min)*rnd();

// Single buffers for small curved stems, branching roots, mandibles and articulated tips.
class Twigs{
 constructor(){this.p=[];this.uv=[];this.indices=[];}
 add(points,radius,end=.08,sides=5,steps=7){
  const curve=new T.CatmullRomCurve3(points),frame=curve.computeFrenetFrames(steps,false);
  for(let j=0;j<=steps;j++){
   const t=j/steps,center=curve.getPointAt(t);
   const r=radius*(1-t*(1-end))*(1+.074*Math.sin(j*2.23));
   for(let i=0;i<=sides;i++){
    const a=tau*i/sides,k=this.p.length/3;
    this.p.push(...center.clone().addScaledVector(frame.normals[j],Math.cos(a)*r).addScaledVector(frame.binormals[j],Math.sin(a)*r).toArray());
    this.uv.push(i/sides,t*1.5);
    if(i<sides&&j<steps)this.indices.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1);
   }
  }
 }
 geometry(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
  g.setIndex(this.indices);g.computeVertexNormals();return g;
 }
 attach(parent,mat){
  const obj=new T.Mesh(this.geometry(),mat);obj.receiveShadow=true;parent.add(obj);return obj;
 }
}

const cuticle=new T.MeshPhysicalMaterial({color:0x431f12,roughness:.36,clearcoat:.23,side:T.DoubleSide});

const mouthCache=new Map(),clawCache=new Map();
// Each detail is expressed in the coordinate system of its existing bone.
export function extremities(bones,legs,cfg,transformHead){
 const detail=[];
 function add(parent,geo,mat){
  const obj=new T.Mesh(geo,mat);parent.add(obj);detail.push(obj);
 }
 if(!mouthCache.has(cfg)){
  const jaw=new Twigs();
  for(const side of [-1,1]){
   const p=(x,y,z)=>transformHead(V(side*x,y,z),cfg).sub(bones[2].position);
   jaw.add([p(.078,.118,.565),p(.080,.073,.629),p(.055,.026,.684),p(.008,.004,.711)],.026,.05,9,11);
   for(let j=0;j<4;j++){
    const x=.074-j*.011,y=.059-j*.013,z=.646+j*.014;
    jaw.add([p(x,y,z),p(x-.013,y-.002,z),p(x-.024,y-.004,z+.009)],.009,.04,5,3);
   }
  }
  mouthCache.set(cfg,jaw.geometry());
 }
 add(bones[2],mouthCache.get(cfg),cuticle);
 for(const l of legs){
  const key=l.side+'/'+l.i;
  if(!clawCache.has(key)){
   const paw=new Twigs(),tip=l.points[3].clone().sub(l.points[2]),forward=tip.clone().normalize();
   for(const side of [-1,1]){
    const fork=forward.clone().multiplyScalar(.026);fork.x+=side*.011;fork.y=.002;
    paw.add([tip.clone().multiplyScalar(.84),tip,tip.clone().add(fork),tip.clone().addScaledVector(fork,1.25).add(V(0,-.012,0))],.006,.08,5,5);
   }
   clawCache.set(key,paw.geometry());
  }
  add(l.bones[2],clawCache.get(key),cuticle);
 }
 return detail;
}

// Curled, folded leaflets rather than ellipsoids. A rosette is a single instanced mesh.
export function frond(fern=false){
 const p=[],uv=[],c=[],idx=[];
 function leaf(base,tip,width,bend,color){
  const across=V().crossVectors(tip,V(0,1,0)).normalize();
  const n=fern?7:4;
  for(let j=0;j<=n;j++){
   const t=j/n,ri=Math.sin(Math.PI*t)**.68,span=width*(.012+ri)*(j%2?.83:1);
   const center=base.clone().addScaledVector(tip,t);center.y+=bend*ri;
   for(let i=-1;i<=1;i++){
    const pos=center.clone().addScaledVector(across,i*span);
    pos.y+=i===0?span*.28:span*.18*Math.sin(t*3+i);const k=p.length/3;
    p.push(...pos.toArray());uv.push((i+1)*.5,t);
    c.push(...color.clone().multiplyScalar((.54+.46*t)*(i===0?1.28:1)).toArray());
    if(i!==1&&j<n)idx.push(k,k+1,k+3,k+1,k+4,k+3);
   }
  }
 }
 if(fern){
  const stem=t=>V(.056*Math.sin(t*4),Math.sin(t*1.98)*.77,t**1.42);
  for(let i=0;i<20;i++){
   const t=i/20,p=stem(t),len=.25*(Math.sin(Math.PI*t)**.61+.04);
   leaf(p,stem(t+.052).sub(p),.013,0,new T.Color(0x93a54c));
   if(i<3)continue;
   for(const s of [-1,1])leaf(stem(t+(s+1)*.008),V(s*len,range(-.10,.02)*len,.097),.034,.024,new T.Color().setHSL(range(.19,.235),.58,range(.45,.66)));
  }
 }else for(let i=0;i<11;i++){
  const a=2.4*i,h=range(.34,1),r=range(.18,.65);
  leaf(V(0,i*.026,0),V(Math.cos(a)*r,h,Math.sin(a)*r),range(.07,.135),.12,new T.Color().setHSL(range(.175,.26),.63,range(.46,.79)));
 }
 const geo=new T.BufferGeometry();
 for(const [k,data,n] of [['position',p,3],['color',c,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(data,n));
 geo.setIndex(idx);geo.computeVertexNormals();return geo;
}

// Tiled instances allow frustum and distance culling for particles of soil and grass.
const cells=[];
function partition(obj,size,distance){
 const chunks=new Map(),mat=new T.Matrix4(),tint=new T.Color();
 for(let i=0;i<obj.count;i++){
  obj.getMatrixAt(i,mat);
  const e=mat.elements;
  if(e[0]===0&&e[1]===0&&e[2]===0)continue;
  const key=Math.floor(e[12]/size)+':'+Math.floor(e[14]/size);
  if(!chunks.has(key))chunks.set(key,[]);
  chunks.get(key).push(i);
 }
 const parent=obj.parent;
 for(const indices of chunks.values()){
  const batch=new T.InstancedMesh(obj.geometry,obj.material,indices.length);
  indices.forEach((i,j)=>{obj.getMatrixAt(i,mat);batch.setMatrixAt(j,mat);if(obj.instanceColor){obj.getColorAt(i,tint);batch.setColorAt(j,tint);}});
  batch.receiveShadow=obj.receiveShadow;batch.castShadow=obj.castShadow;
  batch.computeBoundingSphere();parent.add(batch);
  cells.push({batch,distance:distance+batch.boundingSphere.radius,parent});
 }
 parent.remove(obj);obj.dispose();
}
export function updateDetails(camera,quality,ants){
 for(const {batch,distance,parent} of cells){
  if(parent.visible)batch.visible=batch.boundingSphere.center.distanceToSquared(camera.position)<(distance*(quality===0?.7:quality===2?1.22:1))**2;
 }
 for(const ant of ants)if(ant.detail&&ant.world.visible){
  const close=ant.g.position.distanceToSquared(camera.position)<(quality===0?2.6:6)**2;
  for(const o of ant.detail)o.visible=close;
 }
}

function dropletMaterial(environment){
 return new T.ShaderMaterial({
  uniforms:{panorama:{value:environment},sunDir:{value:sunshine}},
  transparent:true,depthWrite:false,
  vertexShader:`varying vec3 point,worldNormal;
  void main(){
   mat4 model=modelMatrix;
   #ifdef USE_INSTANCING
    model*=instanceMatrix;
   #endif
   vec4 p=model*vec4(position,1.);
   point=p.xyz;worldNormal=normalize(mat3(model)*normal);
   gl_Position=projectionMatrix*viewMatrix*p;
  }`,
  fragmentShader:`varying vec3 point,worldNormal;
  uniform sampler2D panorama;
  uniform vec3 sunDir;
  vec3 sky(vec3 r){
   vec2 u=vec2(atan(r.z,r.x)*.159155+.5,asin(clamp(r.y,-1.,1.))*.31831+.5);
   return min(texture2D(panorama,u).rgb,vec3(4.));
  }
  void main(){
   vec3 v=normalize(cameraPosition-point),n=normalize(worldNormal);
   float f=pow(1.-max(0.,dot(v,n)),3.);
   vec3 r=reflect(-v,n),through=refract(-v,n,.75188);
   vec3 col=mix(sky(-through)*.58,sky(r),.24+.76*f);
   col+=vec3(1.,.88,.67)*(f*.41+6.*pow(max(0.,dot(r,sunDir)),172.));
   gl_FragColor=vec4(col,.52+.46*f);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 });
}


export function dress({throatSurface,surface,cave,grass,lushGrass,leafTex,terrainHeight,envs,stone,dirtClod,rootsMat,field,caveGround,roof,hole,puddleAt,clearTrail,glowTex,light,dewMat,eggMat,capMat}){
 const location=new T.Object3D();
 function instances(parent,g,m,points,shadow=false){
  const batch=new T.InstancedMesh(g,m,points.length);
  points.forEach(([point,scale,rot,color],i)=>{
   location.position.copy(point);location.scale.copy(scale);location.rotation.set(...rot);
   location.updateMatrix();batch.setMatrixAt(i,location.matrix);if(color)batch.setColorAt(i,color);
  });
  batch.receiveShadow=true;batch.castShadow=shadow;parent.add(batch);return batch;
 }
 const fernMat=new T.MeshStandardMaterial({map:leafTex,bumpMap:leafTex,bumpScale:.012,roughness:.61,side:T.DoubleSide,vertexColors:true,color:0xfffbbf});
 dapple(fernMat,light,true);
 const fern=[],drops=[],shadows=[],roots=new Twigs(),soil=[],debris=[];
 const dark=new T.MeshBasicMaterial({map:glowTex,transparent:true,opacity:.62,depthWrite:false,color:0x100900,polygonOffset:true,polygonOffsetFactor:-1});
 const dew=dropletMaterial(envs.forest_grove);
 for(const o of surface.children)if(o.material===dewMat)o.material=dew;
 // Droplets follow vertices along the actual blades.
 const matrix=new T.Matrix4(),pos=V();
 for(const batch of [grass,lushGrass]){
  for(let i=0;i<batch.count;i++){
   batch.getMatrixAt(i,matrix);pos.setFromMatrixPosition(matrix);
   if(matrix.elements[5]<.02||Math.abs(pos.x)>13||Math.abs(pos.z)>21||rnd()>.37)continue;
   const t=range(.19,.90),side=rnd()<.5?1:-1;
   for(let j=0;j<4;j++){
    const u=t+j*.019,r=j===0?range(.008,.028):range(.002,.007);
    const p=V(side*(.14*(1-u)**.64+.004)+.045*Math.sin(u*5)*u,u,1.15*u**3+side*(.14*(1-u)**.64+.004)*u*.51).applyMatrix4(matrix);
    p.y-=r*.44;drops.push([p,V(r,r*1.15,r),[0,0,0]]);
   }
  }
 }
 // Break up the sky with high, overlapping crowns. Never put scenery on a traversable path.
 const crowns=[];
 const crownRandom=stream(811343);
 for(let i=0;i<170;i++){
  const x=(crownRandom()-.5)*109,y=8+crownRandom()*18,z=(crownRandom()-.5)*109;
  for(let j=0;j<107;j++){
   const a=crownRandom()*tau,r=crownRandom()**.55*7.7;
   const q=V(x+Math.cos(a)*r,y+2.2*crownRandom()-r*.28,z+Math.sin(a)*r);
   const size=.42+crownRandom()*.91;
   crowns.push([q,V(size*.89,size,size),[crownRandom()-.5,a,crownRandom()-.5],new T.Color().setHSL(.16+.1*crownRandom(),.49,.29+.43*crownRandom())]);
  }
 }
 const crownLeaf=new T.BufferGeometry();
 const blades=[],uvs=[],faces=[];
 for(let j=0;j<=5;j++){
  const t=j/5,b=Math.sin(Math.PI*t)*.64+.005;
  for(let i=0;i<3;i++){
   blades.push((i-1)*b,.16*b*(1-Math.abs(i-1))+.21*t*t,t*2-1);
   uvs.push(i/2,t);
   const k=j*3+i;
   if(j<5&&i<2)faces.push(k,k+1,k+3,k+1,k+4,k+3);
  }
 }
 crownLeaf.setAttribute('position',new T.Float32BufferAttribute(blades,3));
 crownLeaf.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
 crownLeaf.setIndex(faces);crownLeaf.computeVertexNormals();
 const canopy=instances(surface,crownLeaf,new T.MeshBasicMaterial({map:leafTex,color:0xfff4bc,side:T.DoubleSide}),crowns);
 canopy.name='Canopy';
 const fr=frond(true);
 for(let i=0;i<230;i++){
  let x=range(1.25,5.2)*(rnd()<.5?1:-1),z=range(-14,16);
  if(!i){x=1.47;z=8.23;}
  if(clearTrail(x,z,1.12)||Math.hypot(x,z-hole.z)<2||puddleAt(x,z,1.16))continue;
  const y=terrainHeight(x,z);
  for(let j=0;j<4;j++){
   const s=range(.38,1.36);
   fern.push([V(x,y-.033,z),V(s,s,s),[range(-.51,.19),j*1.83+range(-.43,.42),range(-.28,.28)]]);
  }
 }
 instances(surface,fr,fernMat,fern,true);
 const clump=(x,y,z,r,group=soil)=>{
  group.push([V(x,y,z),V(r*range(.81,1.31),r*range(.45,1.04),r),[rnd(),rnd()*tau,rnd()],new T.Color().setHSL(range(.045,.098),range(.16,.45),range(.26,.72))]);
 };
 // Deliberately asymmetric banks around the existing continuous, walkable entrance.
 for(let i=0;i<95;i++){
  const a=i*2.399963,bank=.25+.16*Math.sin(a*3.5)+.12*Math.sin(7*a);
  for(let j=0;j<16;j++){
   const u=a+range(-.14,.14),r=range(1.43,2.28),x=Math.cos(u)*r,z=hole.z+Math.sin(u)*r;
   const h=(.014+bank*.26)*Math.exp(-((r-1.78)**2)*13);
   clump(x,terrainHeight(x,z)+h*.18,z,range(.011,.048)+h*.34);
  }
  if(i%4!==0)continue;
  const path=[];
  for(let j=0;j<9;j++){
   const u=a+.061*Math.sin(a*4+j),r=2.46-.144*j;
   const x=Math.cos(u)*r,z=hole.z+Math.sin(u)*r;
   path.push(V(x,terrainHeight(x,z)+.034-.53*(j/8)**5,z));
  }
  roots.add(path,range(.016,.048),.07,7,19);
  for(const j of [3,4,6]){
   const tip=path[j].clone().add(V(range(-.22,.22),-.21,range(-.16,.16)));
   roots.add([path[j],path[j].clone().lerp(tip,.56).add(V(.04,.07,.01)),tip],.012);
  }
 }
 // Interpolate the generated shaft directly, so roots remain attached even on steep walls.
 const {attributes,steps,segments}=throatSurface;
 function wallPoint(angle,t,inset=0){
  const x=(angle/tau+2)%1*segments,y=t*steps,k=Math.floor(y)*(segments+1)+Math.floor(x);
  const row=k=>V().fromBufferAttribute(attributes.position,k).lerp(V().fromBufferAttribute(attributes.position,k+1),x%1);
  return row(k).lerp(row(k+segments+1),y%1).add(V(-Math.cos(angle)*inset,inset*.45,-Math.sin(angle)*inset));
 }
 const bank=[];
 for(let i=0;i<265;i++){
  const a=rnd()*tau,t=range(.12,.83),r=range(.011,.071);
  for(let j=0;j<12;j++){
   const p=wallPoint(a+range(-.11,.11),t+range(-.064,.064),.006);
   const b=r*range(.18,1.19);
   bank.push([p,V(b*1.35,b*range(.47,1.47),b*.81),[rnd(),rnd()*tau,rnd()],new T.Color().setHSL(.068,.24,range(.69,.99))]);
  }
  if(i%14!==0)continue;
  const path=Array.from({length:12},(_,j)=>wallPoint(a+.081*Math.sin(i+j*.69),.065+.048*j,.016));
  roots.add(path,.028,.054,7,23);
  for(let j=3;j<10;j++){
   const tip=path[j].clone().add(V(range(-.14,.14),range(-.28,-.13),range(-.15,.15)));
   roots.add([path[j],path[j].clone().lerp(tip,.6).add(V(.06,0,.02)),tip],.007);
  }
 }
 const shale=new T.IcosahedronGeometry(1,1),v=shale.attributes.position;
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i),z=v.getZ(i),r=.94+.29*Math.sin(x*18+y*9+z*16)+.14*Math.cos(z*28-x*13);
  v.setXYZ(i,x*r,y*r,z*r);
 }
 shale.computeVertexNormals();
 instances(surface,shale,dirtClod,bank);
 roots.attach(surface,rootsMat).castShadow=true;
 // Small islands of humus rather than an even sprinkling. Taper toward travelled routes.
 for(let i=0;i<2300;i++){
  const x=range(-5,5),z=range(-12,15);
  if(Math.hypot(x,z-hole.z)<2||puddleAt(x,z,.95))continue;
  const r=range(.005,.038)*(Math.abs(x)<.72?.52:1);
  for(let j=0;j<7;j++){
   const xx=x+range(-4,4)*r,zz=z+range(-4,4)*r;
   clump(xx,terrainHeight(xx,zz)-r*.08,zz,range(.28,1.18)*r);
  }
  if(i%3===0)debris.push([V(x,terrainHeight(x,z)+.002,z),V(r*.25,r*.22,r*range(2,6)),[.08,rnd()*tau,.07]]);
 }
 for(const o of surface.children){
  if(!o.isInstancedMesh||![stone,dirtClod].includes(o.material))continue;
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,matrix);matrix.decompose(location.position,location.quaternion,location.scale);
   const {x,z}=location.position,s=location.scale;
   if(Math.abs(x)>6||Math.abs(z)>17||s.x<.021)continue;
   shadows.push([V(x,terrainHeight(x,z)+.004,z),V(s.x*4.6,s.z*4.6,1),[-Math.PI/2,0,0]]);
  }
 }
 const small=new T.IcosahedronGeometry(1,0);
 instances(surface,small,dirtClod,soil);
 instances(surface,small,rootsMat,debris);
 instances(surface,new T.PlaneGeometry(1,1),dark,shadows);
 instances(surface,new T.SphereGeometry(1,9,6),dew,drops);
 // Reflections on the gallery floor are local to the damp patches beside fungi.
 const fibres=new Twigs(),underground=[],beads=[],eggs=[],minerals=[];
 for(let i=0;i<13000;i++){
  const x=range(-29,31),z=range(-42,3),d=field(x,z);
  if(d<.09)continue;
  const y=caveGround(x,z);
  if(d<.54){
   const r=range(.04,.18);
   clump(x,y+r*.25,z,r,underground);
   if(i%8===0)minerals.push([V(x,y+r*.55,z),V(.036,r,.031),[rnd(),rnd()*tau,rnd()]]);
  }
  for(let j=0;j<5;j++){
   const a=x+range(-.16,.16),b=z+range(-.16,.16);
   clump(a,caveGround(a,b),b,range(.009,.052),underground);
  }
  if(d>.98||i%4!==0)continue;
  const h=roof(x,z),len=range(.25,1.33),root=[V(x,h+.1,z)];
  for(let j=1;j<=5;j++)root.push(V(x+.07*Math.sin(j*2+i),h-len*j/5,z+.08*Math.cos(j+i)));
  fibres.add(root,range(.013,.041),.085,6,14);
  for(let j=1;j<4;j++){
   const tip=root[j].clone().add(V(range(-.21,.21),range(-.32,-.19),range(-.18,.18)));
   fibres.add([root[j],root[j].clone().lerp(tip,.52).add(V(.05,0,.02)),tip],.011);
  }
  beads.push([root[5],V(.017,.03,.017),[0,0,0]]);
 }
 for(const o of cave.children){
  if(o.material===eggMat){
   for(let j=0;j<2;j++){
    const p=o.position.clone().add(V(range(-.145,.145),0,range(-.12,.12)));
    const s=range(.032,.054);p.y=caveGround(p.x,p.z)+s*.89+j*.018;
    eggs.push([p,V(s,s*.93,s*1.54),[range(-.39,.39),rnd()*tau,.21]]);
   }
  }
  if(o.material===capMat){
   for(let j=0;j<6;j++){
    const a=tau*rnd(),s=o.scale.x,r=s*range(.011,.035);
    const tip=V(.442*Math.cos(a),-.082,.442*Math.sin(a)).multiplyScalar(s).applyQuaternion(o.quaternion).add(o.position);
    beads.push([tip,V(r,r*1.27,r),[0,0,0]]);
   }
  }
 }
 fibres.attach(cave,rootsMat);
 instances(cave,small,dirtClod,underground);
 instances(cave,new T.SphereGeometry(1,8,6),new T.MeshPhysicalMaterial({color:0x5797a0,roughness:.08,transparent:true,opacity:.72,clearcoat:1}),beads);
 instances(cave,new T.SphereGeometry(1,12,9),eggMat,eggs);
 instances(cave,new T.OctahedronGeometry(1),new T.MeshPhysicalMaterial({color:0xadbdbb,roughness:.26,clearcoat:.65}),minerals);
 for(const parent of [surface,cave]){
  for(const o of [...parent.children]){
   if(!o.isInstancedMesh)continue;
   if(o.name==="Canopy")partition(o,22,65);
   else if(o===grass||o===lushGrass)partition(o,13,39);
   else if(o.material===stone)partition(o,10,22);
   else if(o.material===dirtClod||o.material===dark||o.material===dew)partition(o,3.6,4.5);
   else partition(o,6,14);
  }
 }
}
