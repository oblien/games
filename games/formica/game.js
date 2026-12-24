import * as T from "three";
import { EffectComposer } from "./vendor/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "./vendor/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "./vendor/addons/postprocessing/UnrealBloomPass.js";
import {MacroPass, sunshine, lightField, dapple} from "./optics.js";
import {dress, stream, frond, extremities, updateDetails} from "./microcosm.js";
import { OutputPass } from "./vendor/addons/postprocessing/OutputPass.js";
import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "./vendor/addons/loaders/HDRLoader.js";

const $=id=>document.getElementById(id), canvas=$("view"), PI=Math.PI, tau=PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), lerp=(a,b,f)=>a+(b-a)*f;
let seed=71921; function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
const range=(a,b)=>lerp(a,b,rand()), pick=a=>a[Math.floor(rand()*a.length)];
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const scene=new T.Scene(), surface=new T.Group(), cave=new T.Group();
scene.add(surface,cave);cave.visible=false;
const cam=new T.PerspectiveCamera(76,innerWidth/innerHeight,.025,150);
cam.rotation.order="YXZ";
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});}
catch(err){$("error").hidden=false;$("error").textContent="WebGL n’est pas disponible dans ce navigateur. Essaie Chrome ou Safari récent.";throw err;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;renderer.outputColorSpace=T.SRGBColorSpace;
const composer=new EffectComposer(renderer);
for(const target of [composer.renderTarget1,composer.renderTarget2]){target.depthTexture=new T.DepthTexture(target.width,target.height,T.UnsignedIntType);target.depthTexture.minFilter=T.NearestFilter;target.depthTexture.magFilter=T.NearestFilter;}
const light=lightField(stream(70117));
const macroPass=new MacroPass(cam,light);
const renderPass=new RenderPass(scene,cam), bloom=new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.34,.55,1.1);
composer.addPass(renderPass);composer.addPass(macroPass);composer.addPass(bloom);composer.addPass(new OutputPass());
const fogSurface=new T.FogExp2(0xa29877,.045), fogCave=new T.FogExp2(0x101417,.052);scene.background=new T.Color(0xb7c5a2);scene.fog=fogSurface;

const hemis=new T.HemisphereLight(0xfff1d8,0x694a39,.89);surface.add(hemis);
const sun=new T.DirectionalLight(0xffdeb1,6.3);sun.position.copy(sunshine).multiplyScalar(32);sun.target.position.set(0,0,0);surface.add(sun,sun.target);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:80});
sun.shadow.mapSize.set(4096,4096);sun.shadow.normalBias=.004;sun.shadow.bias=-.00004;sun.shadow.radius=1.7;
const fill=new T.DirectionalLight(0xd4e3ff,.33);fill.position.set(6,9,15);surface.add(fill);
cave.add(new T.HemisphereLight(0x3a5358,0x36231b,.24),new T.AmbientLight(0x17252b,.19));

function tex(w,h,fn,color=true){
 const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d");fn(ctx,w,h);
 const t=new T.CanvasTexture(c);if(color)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
}
// Photogrammetric materials and lighting sourced from Poly Haven (CC0).
const loadingLabel=$("loading");$("start").disabled=true;
const manager=new T.LoadingManager();
manager.onProgress=(url,n,total)=>{if(loadingLabel)loadingLabel.textContent="Chargement des matières · "+Math.round(100*n/Math.max(total,1))+" %";};
const tl=new T.TextureLoader(manager),gltfLoader=new GLTFLoader(manager),hdrLoader=new HDRLoader(manager);
async function imageMap(id,key,color=false){try{let t=await tl.loadAsync("./assets/"+id+"/"+key+".jpg");t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(color)t.colorSpace=T.SRGBColorSpace;return t;}catch{return null;}}
const fields=["Diffuse","nor_gl","Rough","AO","Displacement"],textureIds=["forest_ground_05","forest_leaves_02","brown_mud_03","tree_bark_03","rock_pitted_mossy"];
const assets={},models={},alphaMaps={};
let antAsset=null,antDetail=null;
const envs={};
await Promise.all([
 (async()=>{try{antDetail=await tl.loadAsync("./assets/ant/chitin-detail.png");antDetail.wrapS=antDetail.wrapT=T.RepeatWrapping;antDetail.anisotropy=8;}catch{}})(),
 (async()=>{try{const [glb,rig,skin]=await Promise.all([gltfLoader.loadAsync("./assets/ant/worker.glb"),fetch("./assets/ant/rig.json").then(r=>r.json()),fetch("./assets/ant/skin.bin").then(r=>r.arrayBuffer())]);let m;glb.scene.traverse(o=>{if(o.isMesh&&!m)m=o;});if(!m||skin.byteLength!==m.geometry.attributes.position.count*32)throw new Error("ant skin mismatch");antAsset={mesh:m,rig,skin:new Float32Array(skin)};}catch(e){console.warn("ant rig fallback",e.message);}})(),
 ...textureIds.map(async id=>{let maps=await Promise.all(fields.map(k=>imageMap(id,k,k==="Diffuse")));assets[id]=Object.fromEntries(fields.map((k,i)=>[k,maps[i]]));}),
 ...["grass_bermuda_01","fern_02"].map(async id=>{try{let a=await tl.loadAsync("./assets/"+id+"/alpha.png");a.flipY=false;a.anisotropy=8;alphaMaps[id]=a;}catch{}}),
 ...["grass_bermuda_01","fern_02","dry_quiver_leaf","single_root"].map(async id=>{try{models[id]=(await gltfLoader.loadAsync("./assets/"+id+"/model.gltf")).scene;}catch(e){console.warn("Asset fallback",id,e.message);}}),
 ...["forest_grove","forest_cave"].map(async id=>{try{let t=await hdrLoader.loadAsync("./assets/"+id+".hdr");t.mapping=T.EquirectangularReflectionMapping;envs[id]=t;}catch(e){console.warn("HDR fallback",id,e.message);}})
]);
if(envs.forest_grove){scene.environment=envs.forest_grove;scene.environmentIntensity=.54;scene.background=envs.forest_grove;scene.backgroundBlurriness=.078;scene.backgroundIntensity=.59;}
let heightPixels=null,heightWidth=0,heightHeight=0;
try{let im=assets.forest_ground_05.Displacement?.image;if(im){let c=document.createElement("canvas");c.width=heightWidth=im.width;c.height=heightHeight=im.height;let g=c.getContext("2d");g.drawImage(im,0,0);heightPixels=g.getImageData(0,0,c.width,c.height).data;}}catch{}
function photoHeight(x,z){if(!heightPixels)return 0;let u=x*.72,v=z*.72,xx=Math.floor((u-Math.floor(u))*heightWidth)%heightWidth,yy=Math.floor((1-(v-Math.floor(v)))*heightHeight)%heightHeight;return (heightPixels[(yy*heightWidth+xx)*4]/255-.5)*.10;}
function physicalMaterial(id,fallback,normal=.9,rough=1,extra={}){let a=assets[id]??{};return new T.MeshPhysicalMaterial({color:0xffffff,map:a.Diffuse??fallback,normalMap:a.nor_gl??null,normalScale:new T.Vector2(normal,normal),roughnessMap:a.Rough??null,roughness:rough,aoMap:a.AO??null,aoMapIntensity:1.05,bumpMap:a.nor_gl?null:fallback,bumpScale:.06,...extra});}
function noiseTexture(base,variation,kind){
 return tex(512,512,(ctx,w,h)=>{
  const d=ctx.createImageData(w,h);
  const scales=[8,23,61,151], grids=scales.map(n=>Array.from({length:(n+1)*(n+1)},()=>rand()));
  function n2(x,y,n,g){let a=x*n/w,b=y*n/h,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;u=u*u*(3-2*u);v=v*v*(3-2*v);let s=n+1;return lerp(lerp(g[j*s+i],g[j*s+i+1],u),lerp(g[(j+1)*s+i],g[(j+1)*s+i+1],u),v);}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let n=scales.reduce((sum,k,i)=>sum+(n2(x,y,k,grids[i])-.5)*[.75,.48,.30,.18][i],0)+(rand()-.5)*.22;
   let k=(y*w+x)*4;for(let i=0;i<3;i++)d.data[k+i]=clamp(base[i]+n*variation[i],0,255);d.data[k+3]=255;
  }
  ctx.putImageData(d,0,0);
  for(let i=0;i<9000;i++){
   let x=rand()*w,y=rand()*h,r=range(.35,3.6)*(kind==="bark"?1.3:1);ctx.fillStyle=rand()>.55?"rgba(224,191,137,.09)":"rgba(11,10,6,.18)";ctx.beginPath();ctx.ellipse(x,y,r,range(.2,1.5)*r,range(0,PI),0,tau);ctx.fill();
  }
  if(kind==="bark")for(let i=0;i<150;i++){ctx.strokeStyle=rand()>.5?"rgba(7,5,3,.32)":"rgba(172,139,94,.17)";ctx.lineWidth=range(.4,2.4);let x=rand()*w;ctx.beginPath();ctx.moveTo(x,0);for(let y=0;y<h;y+=15)ctx.lineTo(x+Math.sin(y*.026+x)*3+range(-2,2),y);ctx.stroke();}
 });
}
const soilTex=noiseTexture([74,59,35],[65,53,42],"soil");
const mudTex=noiseTexture([80,63,48],[62,50,42],"mud");
const barkTex=noiseTexture([82,65,48],[66,52,38],"bark");
const stoneTex=noiseTexture([108,103,82],[59,56,42],"stone");
const mossTex=noiseTexture([82,107,35],[78,80,34],"moss");
const soil=physicalMaterial("forest_ground_05",soilTex,1.18,.88,{color:0xb8ac9e,clearcoat:.09,clearcoatRoughness:.44});
const mud=physicalMaterial("brown_mud_03",mudTex,1.02,.94,{side:T.DoubleSide,clearcoat:.08,clearcoatRoughness:.58});
 mud.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 earthPos; varying vec3 earthNormal;").replace("#include <begin_vertex>","#include <begin_vertex>\nearthPos=position; earthNormal=normal;");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 earthPos; varying vec3 earthNormal;");
  sh.fragmentShader=sh.fragmentShader.replace("#include <map_fragment>",`
  vec3 weight=pow(abs(normalize(earthNormal)),vec3(5.0));weight/=max(.001,weight.x+weight.y+weight.z);
  vec3 earthXY=texture2D(map,earthPos.xy*.83).rgb;
  vec3 earthXZ=texture2D(map,earthPos.xz*.83).rgb;
  vec3 earthZY=texture2D(map,earthPos.zy*.83).rgb;
  diffuseColor.rgb*=earthZY*weight.x+earthXZ*weight.y+earthXY*weight.z;
  float dampEarth=.5+.5*sin(earthPos.x*3.8+earthPos.z*1.6)*sin(earthPos.z*3.2+earthPos.y*2.9);
  vec3 grain=texture2D(map,earthPos.zy*3.7).rgb*weight.x+texture2D(map,earthPos.xz*3.7).rgb*weight.y+texture2D(map,earthPos.xy*3.7).rgb*weight.z;
  float wet=smoothstep(.44,.92,dampEarth+grain.g*.58);
  diffuseColor.rgb*=mix(.76,1.15,dampEarth)*(.68+grain*2.25);
  diffuseColor.rgb*=vec3(1.15,.98,.85)*(1.-wet*.34);
  `);
  sh.fragmentShader=sh.fragmentShader.replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*.70+.11-.25*wet,.24,.92);");
 };
 mud.customProgramCacheKey=()=>"damp-earth-triplanar";
const bark=physicalMaterial("tree_bark_03",barkTex,1.05,1,{color:0x9d886b});
const stone=physicalMaterial("rock_pitted_mossy",stoneTex,.55,1,{color:0x9e8876,clearcoat:.04,clearcoatRoughness:.53});
const moss=physicalMaterial("rock_pitted_mossy",mossTex,.8,1,{color:0x6f9969});
// Blend two real scanned ground materials with an irregular world-space mask.
soil.onBeforeCompile=sh=>{
 sh.uniforms.banks={value:puddleDefs.map(q=>new T.Vector4(q.x,q.z,1/q.rx,1/q.rz))};
 sh.uniforms.loam={value:assets.brown_mud_03.Diffuse??mudTex};
 sh.uniforms.forestLitter={value:assets.forest_leaves_02.Diffuse??soilTex};
 sh.uniforms.forestLitterNormal={value:assets.forest_leaves_02.nor_gl??assets.forest_ground_05.nor_gl};
 sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vGroundPos;").replace("#include <begin_vertex>","#include <begin_vertex>\nvGroundPos=position;");
 sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vGroundPos; uniform sampler2D forestLitter,loam; uniform vec4 banks[7]; uniform sampler2D forestLitterNormal; float fPatch(vec2 p){ return .56*sin(p.x*.77+p.y*.38)+.28*sin(p.y*1.6-p.x*.73)+.16*sin(p.x*3.1+p.y*2.2); }");
 sh.fragmentShader=sh.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
  float pathDist=abs(vGroundPos.x-sin(vGroundPos.z*.18)*.55);
  float litterMix=smoothstep(-.25,.57,fPatch(vGroundPos.xz))*smoothstep(.29,2.6,pathDist);
  vec2 detailUV=vMapUv*1.24+vec2(.37,.12);
  vec3 litter=texture2D(forestLitter,detailUV).rgb;
  vec3 grain=texture2D(loam,vMapUv*4.8).rgb;
  float bank=0.;
  for(int i=0;i<7;i++){
   vec4 q=banks[i];vec2 delta=(vGroundPos.xz-q.xy)*q.zw;
   bank=max(bank,1.-smoothstep(.90,1.43,length(delta)+grain.g*.21));
  }
  float damp=max(bank,smoothstep(-.12,.45,fPatch(vGroundPos.xz*1.8+vec2(1.4,.7))+.12-litter.r*.62));
  diffuseColor.rgb=mix(diffuseColor.rgb,litter,litterMix*.82);
  diffuseColor.rgb*=(.58+grain*2.72)*mix(1.06,.53,damp);
 `).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
  roughnessFactor=clamp(roughnessFactor*mix(1.18,.76,damp)+grain.r*.39-bank*.19,.24,.97);
 `).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
  #ifdef USE_NORMALMAP_TANGENTSPACE
   vec3 detailN=texture2D(forestLitterNormal,detailUV*2.7).xyz*2.-1.;
   normal=normalize(normal+tbn*vec3(detailN.xy*.50,0.));
  #endif
 `);
};
soil.customProgramCacheKey=()=>"formica-pbr-ground";
const gSphere=new T.IcosahedronGeometry(1,2),gRound=new T.IcosahedronGeometry(1,3),sphere=new T.SphereGeometry(1,16,12);
const mats={};
function mat(color,roughness=.85,extra={}){let k=color+":"+roughness+JSON.stringify(extra);return mats[k]??=new T.MeshStandardMaterial({color,roughness,...extra});}
function mesh(group,g,m,pos,scale,shadow=false){const o=new T.Mesh(g,m);o.position.copy(pos);if(scale)o.scale.copy(scale);o.castShadow=shadow;o.receiveShadow=true;group.add(o);return o;}
function branch(group,points,radius,m,segments=10,tube=7,shadow=true){
 let p=points.map(x=>x.isVector3?x:V(...x));const obj=mesh(group,new T.TubeGeometry(new T.CatmullRomCurve3(p),segments,radius,tube,false),m,V(),null,shadow);return obj;
}
const hole={x:0,z:-8.8,r:1.14},surfaceLimit=53;
const surfaceTrails=[[[0,22],[0,-11]],[[0,2],[-19,3]],[[-19,3],[-37,-12]],[[0,-3],[22,5]],[[22,5],[39,-10]],[[0,-7],[14,-26]],[[14,-26],[31,-39]],[[0,13],[-15,29]],[[-15,29],[-36,38]]];
function distanceLine(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/Math.max(.001,dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);}
function clearTrail(x,z,w=1.3){return surfaceTrails.some(([a,b])=>distanceLine(x,z,a,b)<w);}
const obstacleGrids=new Map([[surface,new Map()],[cave,new Map()]]),obstacles=[],gridSize=.9;
function collider(world,x,z,r,kind){if(r<=0)return;const o={world,x,z,r,kind};obstacles.push(o);let grid=obstacleGrids.get(world);for(let i=Math.floor((x-r-.4)/gridSize);i<=Math.floor((x+r+.4)/gridSize);i++)for(let j=Math.floor((z-r-.4)/gridSize);j<=Math.floor((z+r+.4)/gridSize);j++){let k=i+":"+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(o);}}
function solidAt(world,x,z,r=.105){let g=obstacleGrids.get(world),list=g.get(Math.floor(x/gridSize)+":"+Math.floor(z/gridSize))??[];for(const o of list){if((x-o.x)**2+(z-o.z)**2<(r+o.r)**2)return o;}return null;}
function walkable(world,x,z,r=.105){if(world===surface){if(Math.abs(x)>surfaceLimit||Math.abs(z)>surfaceLimit||Math.hypot(x-hole.x,z-hole.z)<1.31+r)return false;}else if(field(x,z)<.25+r)return false;return !solidAt(world,x,z,r);}
function safeMove(world,x,z,dx,dz,r=.105){let nx=x,nz=z;if(walkable(world,x+dx,z+dz,r))return [x+dx,z+dz];if(walkable(world,x+dx,z,r))nx=x+dx;if(walkable(world,nx,z+dz,r))nz=z+dz;
 // If both axes are blocked, allow a short slide along the local obstacle tangent,
 // never teleport through a wall or choose a backward step.
 const d=Math.hypot(dx,dz);if(d>.00001&&Math.hypot(nx-x,nz-z)<d*.12){let angle=Math.atan2(dz,dx);for(let off of [.42,-.42,.83,-.83,1.19,-1.19]){let a=angle+off,xx=x+Math.cos(a)*d*.78,zz=z+Math.sin(a)*d*.78;if(walkable(world,xx,zz,r)){nx=xx;nz=zz;break;}}}return[nx,nz];}
function capsule(world,a,b,r,kind){let n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/Math.max(.09,r*.8)));for(let j=0;j<=n;j++)collider(world,lerp(a[0],b[0],j/n),lerp(a[1],b[1],j/n),r,kind);}

function rawTerrainHeight(x,z){
 let n=.10*Math.sin(x*.9)*Math.cos(z*.7)+.055*Math.sin(x*1.8+z*.6)+.025*Math.sin(z*4+x*2);
 let d=Math.hypot(x-hole.x,z-hole.z); if(d<2.7&&d>hole.r)n+=.19*Math.exp(-((d-1.82)**2)/.19)*(1+.15*Math.sin(Math.atan2(z-hole.z,x-hole.x)*7));
 if(d<hole.r)n=-.15-(1-d/hole.r)*.65;
 return n+photoHeight(x,z);
}
const puddleDefs=[{x:1.02,z:9.32,rx:.72,rz:.49},{x:-1.75,z:6.15,rx:.88,rz:.48},{x:2.48,z:.55,rx:1.06,rz:.65},{x:-3.3,z:-5.2,rx:.83,rz:.54},{x:-10.3,z:4.2,rx:1.27,rz:.77},{x:20.5,z:6.36,rx:1.22,rz:.64},{x:14.9,z:-26.7,rx:.9,rz:.61}];
for(const q of puddleDefs)q.level=rawTerrainHeight(q.x,q.z)-.015;
function wetDistance(q,x,z){const u=(x-q.x)/q.rx,v=(z-q.z)/q.rz,a=Math.atan2(v,u);return Math.hypot(u,v)/(1+.06*Math.sin(a*5+.4)+.045*Math.cos(a*3+.9)+.027*Math.sin(a*9));}
function puddleAt(x,z,pad=1){return puddleDefs.find(q=>Math.abs(x-q.x)<q.rx*pad*1.2&&Math.abs(z-q.z)<q.rz*pad*1.2&&wetDistance(q,x,z)<pad);}
function terrainHeight(x,z){let h=rawTerrainHeight(x,z);for(const q of puddleDefs){if(Math.abs(x-q.x)>q.rx*1.5||Math.abs(z-q.z)>q.rz*1.5)continue;let d=wetDistance(q,x,z);if(d<1.42){let r=clamp((d-.91)/.51,0,1);r=r*r*(3-2*r);let well=q.level-.10+.078*clamp(d,0,1)**1.65;h=lerp(well,h,r);}}return h;}
function groundGeometry(){
 const n=480,size=116,g=new T.PlaneGeometry(size,size,n,n);g.rotateX(-PI/2);
 const p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);p.setY(i,terrainHeight(x,z));uv.setXY(i,x*.72,z*.72);}
 const ind=g.index.array,keep=[];for(let i=0;i<ind.length;i+=3){let x=0,z=0;for(let j=0;j<3;j++){x+=p.getX(ind[i+j])/3;z+=p.getZ(ind[i+j])/3;}if(Math.hypot(x-hole.x,z-hole.z)>1.65)keep.push(ind[i],ind[i+1],ind[i+2]);}
 g.setIndex(keep);g.computeVertexNormals();return g;
}
mesh(surface,groundGeometry(),soil,V(),null,false);
const puddles=[],mirrorCam=new T.PerspectiveCamera(),mirrorBias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
function makePuddle(q){
 const p=[],uv=[],ind=[],segments=96,rings=7;for(let j=0;j<=rings;j++)for(let i=0;i<=segments;i++){let a=i/segments*tau,r=j/rings,w=1+.06*Math.sin(a*5+.4)+.045*Math.cos(a*3+.9)+.027*Math.sin(a*9);p.push(Math.cos(a)*q.rx*r*w,0,Math.sin(a)*q.rz*r*w);uv.push(.5+Math.cos(a)*r*.5,.5+Math.sin(a)*r*.5);}
 for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){let a=j*(segments+1)+i,b=a+segments+1;ind.push(a,b,a+1,b,b+1,a+1);}
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(p,3));geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));geo.setIndex(ind);geo.computeVertexNormals();
 const rt=new T.WebGLRenderTarget(640,384,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true});const matrix=new T.Matrix4();
 const uniforms={reflection:{value:rt.texture},texMatrix:{value:matrix},clock:{value:0},ready:{value:0},worldOrigin:{value:V(q.x,q.level,q.z)},env:{value:envs.forest_grove??null}};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`
 varying vec3 wp;varying vec2 uv2;varying vec4 mirrorUV;uniform mat4 texMatrix;
 void main(){vec4 pos=modelMatrix*vec4(position,1.);wp=pos.xyz;uv2=uv;mirrorUV=texMatrix*pos;gl_Position=projectionMatrix*viewMatrix*pos;}
 `,fragmentShader:`
 varying vec3 wp;varying vec2 uv2;varying vec4 mirrorUV;uniform sampler2D reflection,env;uniform float clock,ready;
 void main(){
 vec3 eye=normalize(cameraPosition-wp);vec2 p=wp.xz;
 // Several gentle capillary ripples and a slow ring disturbance; the water stays nearly still.
 float a=sin(p.x*13.1+p.y*7.2+clock*.86+sin(p.y*4.3)),b=cos(p.y*17.7-p.x*6.1-clock*.72+sin(p.x*5.2));
 vec2 ripple=vec2(a*.0011+b*.00075,b*.0013-a*.00065);
 vec3 n=normalize(vec3(ripple.x*8.,1.,ripple.y*8.));float fresnel=.025+.975*pow(1.-max(0.,dot(n,eye)),5.);
 vec3 refl=reflect(-eye,n);vec2 euv=vec2(atan(refl.z,refl.x)/6.2831853+.5,asin(clamp(refl.y,-1.,1.))/3.14159265+.5);
 vec3 fallback=min(texture2D(env,euv).rgb*.52,vec3(.95,.95,.95));
 vec2 u=mirrorUV.xy/max(mirrorUV.w,.0001)+ripple;float valid=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.)*step(.001,mirrorUV.w);
 vec3 reflected=mix(fallback,texture2D(reflection,clamp(u,0.,1.)).rgb,ready*valid);
 float edge=clamp(1.-length(uv2-.5)*2.,0.,1.);float depth=smoothstep(.01,.32,edge);
 vec3 bottom=vec3(.054,.036,.019)*(.88+.10*sin(p.x*31.+p.y*26.));vec3 water=mix(bottom,reflected,clamp(fresnel*.97+.26*depth,0.,.90));
 float glint=pow(max(0.,dot(reflect(-normalize(vec3(-.42,.54,-1.)),n),eye)),160.);water+=vec3(1.0,.71,.40)*glint*1.38;
 gl_FragColor=vec4(water,mix(.24,.82,depth)+.15*fresnel);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});let obj=mesh(surface,geo,mat,V(q.x,q.level,q.z));obj.renderOrder=3;puddles.push({...q,obj,rt,matrix,uniforms,updated:-1});
}
puddleDefs.forEach(makePuddle);
const reflLook=V(),reflPos=V(),reflPlane=new T.Plane(new T.Vector3(0,1,0),0);
let waterUpdates=0;
function updateWater(clock,frame,high){
 for(const q of puddles)q.uniforms.clock.value=clock;
 if(!surface.visible||!high||frame%4!==0)return;
 let list=puddles.filter(q=>Math.hypot(cam.position.x-q.x,cam.position.z-q.z)<9).sort((a,b)=>((a.updated<0?-1e6:a.updated)- (b.updated<0?-1e6:b.updated)));
 const q=list[0];if(!q)return;cam.updateMatrixWorld(true);cam.getWorldDirection(reflLook);reflPos.copy(cam.position);reflPos.y=2*q.level-reflPos.y;reflLook.y=-reflLook.y;
 mirrorCam.copy(cam,false);mirrorCam.position.copy(reflPos);mirrorCam.up.set(0,-1,0);mirrorCam.lookAt(reflPos.clone().add(reflLook));mirrorCam.updateMatrixWorld(true);
 q.matrix.copy(mirrorBias).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
 const oldTarget=renderer.getRenderTarget(),oldClip=renderer.clippingPlanes,oldShadow=renderer.shadowMap.autoUpdate,oldXR=renderer.xr.enabled;
 // Hide all mirrors during the reflection render (no recursion); clip below the pool.
 for(const p of puddles)p.obj.visible=false;
 try{reflPlane.constant=-q.level+.012;renderer.clippingPlanes=[reflPlane];renderer.shadowMap.autoUpdate=false;renderer.xr.enabled=false;renderer.setRenderTarget(q.rt);renderer.clear();renderer.render(scene,mirrorCam);q.uniforms.ready.value=1;q.updated=frame;waterUpdates++;}
 finally{renderer.setRenderTarget(oldTarget);renderer.clippingPlanes=oldClip;renderer.shadowMap.autoUpdate=oldShadow;renderer.xr.enabled=oldXR;for(const p of puddles)p.obj.visible=true;}
}

// Continuous irregular funnel: overlaps the cut terrain, narrows around a visible,
 // sloping tunnel, closes at depth. No sky-visible gaps, no torus or flat black disk.
function nestEntrance(){const positions=[],uv=[],indices=[],segments=112,steps=27;
 for(let j=0;j<=steps;j++){let t=j/steps;for(let i=0;i<=segments;i++){let a=i/segments*tau,wiggle=(.055*Math.sin(a*5+.5)+.029*Math.cos(a*9)+.017*Math.sin(a*17));let rad=lerp(2.15,.47,t)*(1+wiggle*Math.sin(t*PI*.85));let x=Math.cos(a)*rad+Math.max(0,t-.33)*.44,z=hole.z+Math.sin(a)*rad-Math.max(0,t-.27)*.66;let surfaceY=terrainHeight(x,z);let y=lerp(surfaceY,-2.65,Math.pow(t,2.55))+.025*Math.sin(a*11+t*21)*Math.sin(t*PI)+.003;positions.push(x,y,z);uv.push(x*.72,z*.72+y*.22);}}
 for(let j=0;j<steps;j++)for(let i=0;i<segments;i++){let a=j*(segments+1)+i,b=a+segments+1;indices.push(a,b,a+1,b,b+1,a+1);}
 let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();let throat=soil.clone();throat.side=T.DoubleSide;throat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying float localDepth; varying vec3 entryPos; varying vec3 entryNormal;").replace("#include <begin_vertex>","#include <begin_vertex>\nlocalDepth=position.y;entryPos=position;entryNormal=normal;");sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying float localDepth; varying vec3 entryPos; varying vec3 entryNormal;").replace("#include <map_fragment>", "#include <map_fragment>\nvec3 weight=pow(abs(normalize(entryNormal)),vec3(5.0));weight/=max(.001,weight.x+weight.y+weight.z);vec3 triplanar=texture2D(map,entryPos.zy*.72).rgb*weight.x+texture2D(map,entryPos.xz*.72).rgb*weight.y+texture2D(map,entryPos.xy*.72).rgb*weight.z;diffuseColor.rgb=triplanar*(.69+texture2D(map,entryPos.xy*3.9+entryPos.z*.56).rgb*2.85);").replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb*=mix(.075,1.0,smoothstep(-2.7,-.2,localDepth));");};// Keep the funnel and reproject the normal and roughness detail on steep banks.
 const oldEntry=throat.onBeforeCompile;
 throat.onBeforeCompile=sh=>{
  oldEntry(sh);
  sh.fragmentShader=sh.fragmentShader.replace("#include <normal_fragment_maps>",`
   #ifdef USE_NORMALMAP_TANGENTSPACE
    vec3 q=entryPos*1.91;
    vec2 a=texture2D(normalMap,q.yz).xy*2.-1.,b=texture2D(normalMap,q.xz).xy*2.-1.,c=texture2D(normalMap,q.xy).xy*2.-1.;
    vec3 offset=vec3(0.,a)*weight.x+vec3(b.x,0.,b.y)*weight.y+vec3(c,0.)*weight.z;
    normal=normalize(normal+mat3(viewMatrix)*offset*1.5);
   #endif
  `).replace('#include <roughnessmap_fragment>','float roughnessFactor=.54+triplanar.r*.63;');
 };
 throat.customProgramCacheKey=()=>"nest-throat";mesh(surface,g,throat,V(),null,true);
 const base=mesh(surface,new T.CircleGeometry(.82,64),new T.MeshStandardMaterial({color:0x171009,roughness:1,map:assets.brown_mud_03.Diffuse}),V(.29,-2.68,hole.z-.48),null,false);base.rotation.x=-PI/2;
 let light=new T.PointLight(0xf7cf9c,1.12,3.2,2);light.position.set(.24,-.42,hole.z-.21);surface.add(light);
 return {attributes:g.attributes,steps,segments};
}
const throatSurface=nestEntrance();
for(let i=0;i<9;i++){let a=rand()*tau,r=range(1.72,2.1),x=Math.cos(a)*r,z=hole.z+Math.sin(a)*r;branch(surface,[[x,terrainHeight(x,z)+.025,z],[x*.83,terrainHeight(x*.83,hole.z+(z-hole.z)*.83)-.10,hole.z+(z-hole.z)*.83],[x*.62,-.63,hole.z+(z-hole.z)*.62]],range(.008,.018),bark,8,6,true);}


// Dense leaves of grass, each one curved and tapered, with colour shading from base to tip.
function bladeGeo(){
 const p=[],u=[],c=[],idx=[];for(let j=0;j<=8;j++){let t=j/8,w=.14*(1-t)**.64+.004;let z=1.15*t*t*t;
  for(let s=-1;s<=1;s+=.5){p.push(s*w+.045*Math.sin(t*5)*t,t,z+(1-Math.abs(s))*.042*(1-t)+s*w*t*.51);u.push((s+1)/2,t);let sh=1-Math.abs(s)*.18;c.push(lerp(.32,.94,t)*sh,lerp(.38,1,t)*sh,lerp(.19,.65,t)*sh);}
  if(j<8){let k=j*5;for(let v=0;v<4;v++)idx.push(k+v,k+v+1,k+v+5,k+v+1,k+v+6,k+v+5);}
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(u,2));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
const grassTex=tex(128,512,(ctx,w,h)=>{
 let g=ctx.createLinearGradient(0,h,0,0);g.addColorStop(0,"#51652c");g.addColorStop(.36,"#a2bc76");g.addColorStop(.75,"#bccf86");g.addColorStop(1,"#e1e4b0");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 for(let i=0;i<5500;i++){ctx.fillStyle=rand()>.5?"#f4ffbd25":"#172e0932";ctx.fillRect(rand()*w,rand()*h,range(.35,1.4),range(1,10));}
 for(let i=0;i<15;i++){let x=i*w/14;ctx.strokeStyle=i===7?"#e1edb89a":"#244a1638";ctx.lineWidth=i===7?1.4:.65;ctx.beginPath();ctx.moveTo(x,h);ctx.quadraticCurveTo(x+range(-2,2),h/2,x,0);ctx.stroke();}
});
const grassMat=new T.MeshStandardMaterial({map:grassTex,bumpMap:grassTex,bumpScale:.009,color:0xfef6da,vertexColors:true,side:T.DoubleSide,roughness:.83,metalness:0});
grassMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace("#include <opaque_fragment>","float rim=pow(1.0-abs(dot(normal,normalize(vViewPosition))),2.0); outgoingLight+=diffuseColor.rgb*vec3(.42,.36,.09)*rim*.57;\n#include <opaque_fragment>");};
grassMat.customProgramCacheKey=()=>"macro-leaf-transmission";
const lushGrass=new T.InstancedMesh(bladeGeo(),grassMat,2100);
const grass=new T.InstancedMesh(bladeGeo(),grassMat,15000);
const dummy=new T.Object3D(), col=new T.Color();let j=0;
for(let i=0;i<4100;i++){
 let x=range(-54,54),z=range(-54,54),d=Math.hypot(x,z-hole.z);
 const path=clearTrail(x,z,1.45);
 if(d<2.4||path||Math.hypot(x+1.4,z-8)<1.45)continue;
 for(let k=0;k<6&&j<grass.count;k++){
  let xx=x+range(-.45,.45),zz=z+range(-.45,.45),h=range(.7,4.6)*(Math.abs(xx)<5?.8:1.0);
  if(clearTrail(xx,zz,1.2)||Math.hypot(xx,zz-hole.z)<2.4||puddleAt(xx,zz,1.06))continue;collider(surface,xx,zz,.070,"herbe");dummy.position.set(xx,terrainHeight(xx,zz)-.04,zz);dummy.rotation.set(range(-.30,.25),rand()*tau,range(-.16,.16));dummy.scale.set(range(.65,1.35),h,range(.8,2.3));dummy.updateMatrix();grass.setMatrixAt(j,dummy.matrix);col.setHSL(range(.155,.265),range(.34,.71),range(.32,.64));grass.setColorAt(j++,col);
 }
}
grass.count=j;grass.receiveShadow=true;grass.castShadow=true;surface.add(grass);
for(let i=0;i<lushGrass.count;i++){let z=range(-12.5,14.5),x=(rand()<.5?-1:1)*range(1.45,6.8);if(Math.hypot(x,z-hole.z)<2.5)x+=Math.sign(x)*1.3;if(clearTrail(x,z,1.30))x+=Math.sign(x)*.6;if(clearTrail(x,z,1.15)||puddleAt(x,z,1.07)){dummy.scale.setScalar(0);dummy.updateMatrix();lushGrass.setMatrixAt(i,dummy.matrix);continue;}collider(surface,x,z,.061,"herbe");let h=range(.45,3.7),w=range(.24,.57);dummy.position.set(x,terrainHeight(x,z)-.01,z);dummy.rotation.set(range(-.33,.30),rand()*tau,range(-.3,.24));dummy.scale.set(w,h,range(.6,1.15));dummy.updateMatrix();lushGrass.setMatrixAt(i,dummy.matrix);col.setHSL(range(.154,.26),range(.37,.79),range(.39,.69));lushGrass.setColorAt(i,col);}lushGrass.castShadow=true;lushGrass.receiveShadow=true;surface.add(lushGrass);

// Real scanned/phototextured grass models, instanced so the density stays interactive.
const windyMaterials=new Set();
function naturalVariants(id,wind=false){
 const src=models[id];if(!src)return [];
 let list=[];src.updateMatrixWorld(true);
 src.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.clone();g.computeBoundingBox();let bb=g.boundingBox,sz=bb.getSize(V()),center=bb.getCenter(V());if(id==="grass_bermuda_01"&&(Math.max(sz.x,sz.z)/Math.max(.001,sz.y)>.85||/dead|flattened/.test(o.name)))return;if(id==="dry_quiver_leaf"){g.rotateX(PI*.48);g.scale(1,.47,1);g.computeBoundingBox();bb=g.boundingBox;sz=bb.getSize(V());center=bb.getCenter(V());}g.translate(-center.x,-bb.min.y,-center.z);let factor=1/Math.max(.001,wind?sz.y:Math.max(sz.x,sz.z));g.scale(factor*(id==="grass_bermuda_01"?.68:1),factor,factor*(id==="grass_bermuda_01"?.68:1));g.computeVertexNormals();
 let m=o.material.clone();m.side=T.DoubleSide;m.roughness=.91;m.metalness=0;m.metalnessMap=null;if(m.map)m.map.anisotropy=8;
 if(id==="dry_quiver_leaf"){m.color.set(0x976137);m.roughness=.69;} if(alphaMaps[id]){m.alphaMap=alphaMaps[id];m.alphaTest=.35;m.transparent=false;m.depthWrite=true;m.roughnessMap=null;m.envMapIntensity=.38;m.normalScale.set(.65,.65);m.color.set(0xe7f0d5);}

 if(wind){m.color.multiplyScalar(1.04);const time={value:0};m.onBeforeCompile=sh=>{sh.uniforms.floraTime=time;sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nuniform float floraTime;").replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat phase=instanceMatrix[3].x*.39+instanceMatrix[3].z*.21; transformed.x += sin(floraTime*1.2+phase)*.055*pow(max(0.0,position.y),1.8); transformed.z += cos(floraTime*.8+phase)*.028*pow(max(0.0,position.y),1.8);\n#endif");};m.customProgramCacheKey=()=>"flora-wind";windyMaterials.add(time);}
 if(wind)dapple(m,light,true);
 list.push({g,m,name:o.name});});return list;
}
function addNaturalInstances(id,count,place,wind=false){
 const vars=naturalVariants(id,wind);if(!vars.length)return;
 const sets=vars.map(()=>[]);
 for(let i=0;i<count;i++){let v=place(i);if(v)sets[Math.floor(rand()*sets.length)].push(v);}
 for(let i=0;i<vars.length;i++){const {g,m}=vars[i],positions=sets[i];if(!positions.length)continue;const inst=new T.InstancedMesh(g,m,positions.length);
 positions.forEach((v,j)=>{if(puddleAt(v.x,v.z,1.04)&&wind){dummy.scale.setScalar(0);dummy.updateMatrix();inst.setMatrixAt(j,dummy.matrix);return;}if(id==="fern_02")collider(surface,v.x,v.z,Math.max(.12,v.s*.16),"fougère");else if(id==="grass_bermuda_01")collider(surface,v.x,v.z,.055,"herbe");else if(id==="single_root")collider(surface,v.x,v.z,v.s*.23,"racine");else if(id==="dry_quiver_leaf"){if(clearTrail(v.x,v.z,1.35+v.s*.28)||puddleAt(v.x,v.z,1.15)){if(v.ry===undefined)rand();dummy.scale.setScalar(0);dummy.updateMatrix();inst.setMatrixAt(j,dummy.matrix);return;}collider(surface,v.x,v.z,v.s*.37,"feuille sèche");}dummy.position.set(v.x,terrainHeight(v.x,v.z)+v.y,v.z);dummy.scale.setScalar(v.s);dummy.rotation.set(v.rx??0,v.ry??rand()*tau,v.rz??0);dummy.updateMatrix();inst.setMatrixAt(j,dummy.matrix);col.setHex(v.tint??0xffffff);inst.setColorAt(j,col);});inst.name=id;inst.castShadow=true;inst.receiveShadow=true;surface.add(inst);}
 return vars.length;
}
if(models.grass_bermuda_01){
 grass.visible=true;
 for(let i=0;i<1;i++)addNaturalInstances("grass_bermuda_01",1100,()=>{let x=range(-53,53),z=range(-53,53);let d=Math.hypot(x,z-hole.z);if(d<2.6||clearTrail(x,z,1.5))return null;let h=range(.35,1.8)*(rand()<.09?1.22:1);return {x,z,y:-.045,s:h,tint:pick([0xffffff,0xd9e3b9,0xc5dcbc,0xe8e9c6])};},true);
}
addNaturalInstances("fern_02",220,()=>{let x=range(-51,51),z=range(-51,51);if(clearTrail(x,z,1.9)||Math.hypot(x,z-hole.z)<3)return null;return{x,z,y:-.09,s:range(.65,2.4),tint:pick([0xffffff,0xe1edc8,0xe6f1db])};},true);
addNaturalInstances("dry_quiver_leaf",18,()=>{let x=range(-9,9),z=range(-12,13);if(Math.abs(x)<1.2||Math.hypot(x,z-hole.z)<2)return null;return{x,z,y:-.035,s:range(.7,2.7)};});
addNaturalInstances("dry_quiver_leaf",60,()=>{let x=(rand()<.5?-1:1)*range(1.4,5),z=range(-11,14);if(Math.hypot(x,z-hole.z)<2)return null;return{x,z,y:.01,s:range(.32,1.55),rx:range(-.08,.08),rz:range(-.12,.12)};});
addNaturalInstances("single_root",4,i=>({x:[-5,5,-7,9][i],z:[6,-4,-8,-12][i],y:-.04,s:range(.9,2.4),tint:0xe7d2b1}));

// Earth, gravel, moss and leaf litter.
const stoneGrids=new Map([[surface,new Map()],[cave,new Map()]]);
function indexStone(group,p,scale){let grid=stoneGrids.get(group);if(!grid||Math.max(scale.x,scale.z)<.035)return;let r=Math.max(scale.x,scale.z);let entry={p:p.clone(),s:scale.clone()};for(let i=Math.floor((p.x-r)*2);i<=Math.floor((p.x+r)*2);i++)for(let j=Math.floor((p.z-r)*2);j<=Math.floor((p.z+r)*2);j++){let key=i+":"+j;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(entry);}}
function contactHeight(group,x,z){let y=(group===cave?caveGround:terrainHeight)(x,z);let grid=stoneGrids.get(group),rows=grid?.get(Math.floor(x*2)+":"+Math.floor(z*2))??[];for(let {p,s} of rows){let u=((x-p.x)/Math.max(.001,s.x))**2+((z-p.z)/Math.max(.001,s.z))**2;if(u<.94)y=Math.max(y,p.y+s.y*Math.sqrt(1-u));}return y;}
function scatter(group,count,geo,material,get,shadow=false){
 const o=new T.InstancedMesh(geo,material,count);let k=0;
 for(let i=0;i<count;i++){let v=get(i);if(!v)continue;if(material===stone){indexStone(group,v.pos,v.scale);let rr=Math.max(v.scale.x,v.scale.z);if(rr>.14&&v.scale.y>.078&&Math.hypot(v.pos.x,v.pos.z-hole.z)>2.1&&(group===surface?!clearTrail(v.pos.x,v.pos.z,1.1):!corridors.some(([a,b])=>distanceLine(v.pos.x,v.pos.z,a,b)<.55)))collider(group,v.pos.x,v.pos.z,rr*.74,"pierre");}dummy.position.copy(v.pos);dummy.scale.copy(v.scale);dummy.rotation.set(range(-.5,.5),rand()*tau,range(-.5,.5));dummy.updateMatrix();o.setMatrixAt(k,dummy.matrix);col.setHSL(range(.06,.15),range(.12,.32),range(.48,.72));o.setColorAt(k++,v.color??col);}
 o.count=k;o.receiveShadow=true;o.castShadow=shadow;group.add(o);return o;
}
scatter(surface,7200,gSphere,stone,()=>{let x=range(-53,53),z=range(-53,53),d=Math.hypot(x,z-hole.z);if(d<2.15)return null;let s=range(.012,.095)*(rand()<.055?2.7:1);if(clearTrail(x,z,1.3))s=Math.min(s,.07);return {pos:V(x,terrainHeight(x,z)+s*.17,z),scale:V(s*range(.65,1.7),s*range(.25,.65),s*range(.8,1.9))};});
scatter(surface,1200,new T.IcosahedronGeometry(1,1),stone,()=>{let x=range(-3.2,3.2),z=range(-11.2,15.2);if(Math.hypot(x,z-hole.z)<2.1)return null;let r=range(.008,.052);return {pos:V(x,terrainHeight(x,z)+r*.26,z),scale:V(r*range(.8,1.7),r*.65,r*range(.6,1.5)),color:new T.Color().setHSL(.08,range(.08,.20),range(.50,.8))};});
scatter(surface,3000,gSphere,moss,()=>{let x=range(-53,53),z=range(-53,53);if(Math.abs(x)<1.5||Math.hypot(x,z-hole.z)<2)return null;let s=range(.06,.34);return {pos:V(x,terrainHeight(x,z)+.02,z),scale:V(s*1.4,s*.22,s),color:new T.Color().setHSL(.24,range(.38,.72),range(.4,.7))};});
// Macro ground dressing: irregular soil aggregates, quartz grains, moss fronds and curled litter.
const dirtClod=physicalMaterial("brown_mud_03",mudTex,1.0,.83,{color:0xa98d73,clearcoat:.03,clearcoatRoughness:.7});
const grainGeo=new T.IcosahedronGeometry(1,1);
const grainPos=grainGeo.attributes.position;for(let i=0;i<grainPos.count;i++){const x=grainPos.getX(i),y=grainPos.getY(i),z=grainPos.getZ(i);let n=1+.10*Math.sin(x*7+y*5+z*9)+.075*Math.sin(x*12-y*9+z*13);grainPos.setXYZ(i,x*n,y*n,z*n);}grainGeo.computeVertexNormals();
scatter(surface,13000,grainGeo,dirtClod,()=>{let x=range(-5.1,5.1),z=range(-12,15),d=Math.hypot(x,z-hole.z);if(d<2.1)return null;let r=range(.009,.046)*(rand()<.07?1.65:1);return {pos:V(x,terrainHeight(x,z)+r*.13,z),scale:V(r*range(.85,1.5),r*.50,r*range(.7,1.4)),color:new T.Color().setHSL(.085,range(.12,.29),range(.30,.72))};});
scatter(surface,1900,grainGeo,stone,()=>{let x=range(-4,4),z=range(-11,15);if(Math.hypot(x,z-hole.z)<2.1)return null;let s=range(.012,.043);return{pos:V(x,terrainHeight(x,z)+s*.14,z),scale:V(s,s*.55,s*1.2),color:new T.Color().setHSL(.11,range(.05,.14),range(.65,.90))};});
scatter(surface,230,grainGeo,dirtClod,()=>{let a=rand()*tau,r=range(2.02,2.52),x=Math.cos(a)*r,z=hole.z+Math.sin(a)*r,size=range(.023,.075);return{pos:V(x,terrainHeight(x,z)+size*.22,z),scale:V(size*1.17,size*.65,size),color:new T.Color().setHSL(.09,range(.15,.25),range(.28,.69))};});
const mossLeaf=frond(),mossSprigMat=new T.MeshStandardMaterial({color:0xb0b77e,roughness:.65,vertexColors:true,side:T.DoubleSide});
const patchPositions=Array.from({length:76},()=>({x:(rand()<.5?-1:1)*range(1.3,5),z:range(-12,14),r:range(.3,.75)}));
scatter(surface,4200,mossLeaf,mossSprigMat,(i)=>{let p=patchPositions[i%patchPositions.length],a=rand()*tau,b=Math.sqrt(rand())*p.r,x=p.x+Math.cos(a)*b,z=p.z+Math.sin(a)*b;if(Math.hypot(x,z-hole.z)<1.6)return null;let h=range(.012,.055);return{pos:V(x,terrainHeight(x,z)-.004,z),scale:V(h*1.64,h*2.35,h*1.64),color:new T.Color().setHSL(range(.145,.235),range(.14,.49),range(.63,.90))};});
const leafTex=tex(256,512,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,"#3b4916");g.addColorStop(.52,"#8ea348");g.addColorStop(1,"#526428");c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<12500;i++){c.fillStyle=rand()>.5?"#d6e58c20":"#142b1233";c.fillRect(rand()*w,rand()*h,range(.5,2),range(.5,3));}
 c.strokeStyle="#c6d195a0";c.lineWidth=3;c.beginPath();c.moveTo(w/2,h);c.lineTo(w/2,0);c.stroke();
 for(let y=26;y<h;y+=28)for(let s of [-1,1]){c.strokeStyle="#c5d58e65";c.lineWidth=1.5;c.beginPath();c.moveTo(w/2,y+30);c.quadraticCurveTo(w/2+s*45,y+9,w/2+s*125,y-20);c.stroke();}
});
const leafMat=new T.MeshStandardMaterial({map:leafTex,bumpMap:leafTex,bumpScale:.025,roughness:.60,side:T.DoubleSide});
function leafGeo(){
 const p=[],uv=[],idx=[];let n=18;
 for(let j=0;j<=n;j++){let t=j/n,wd=Math.pow(Math.sin(PI*t),.72)*.43+.005;
  for(let k=0;k<5;k++){let side=(k-2)/2;p.push(side*wd, .10*Math.sin(PI*t)*(1-side*side)+.09*t*t, -t+.04*Math.sin(t*PI*10)*side*side);uv.push((side+1)/2,1-t);}
  if(j<n)for(let k=0;k<4;k++){let a=j*5+k;idx.push(a,a+5,a+1,a+1,a+5,a+6);}
 }
 let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
const leaf=leafGeo();
for(let i=0;i<185;i++){
 let x=range(-22,22),z=range(-24,22);if(Math.hypot(x,z-hole.z)<2||Math.abs(x)<1.2)continue;let s=range(.12,.65);
 let l=mesh(surface,leaf,leafMat,V(x,terrainHeight(x,z)+.045,z),V(s,s,s*1.55));l.rotation.y=rand()*tau;l.rotation.z=range(-.25,.25);
}
const stemMat=mat(0x5a7430,.7);
function plant(x,z,h){
 collider(surface,x,z,Math.max(.10,h*.085),"plante");let y=terrainHeight(x,z),tip=V(x+range(-.4,.4),y+h,z+range(-.4,.4));
 branch(surface,[V(x,y,z),V(x,y+h*.52,z),tip],.045,stemMat,7,6);
 for(let j=0;j<5;j++){let t=.45+.11*j,base=V(lerp(x,tip.x,t),y+h*t,lerp(z,tip.z,t));let l=mesh(surface,leaf,leafMat,base,V(h*.26,h*.26,h*.43),true);l.rotation.set(range(-.8,-.2),j*2.39+rand()*.6,range(-.3,.3));}
}
for(let i=0;i<50;i++){let x=range(-48,48),z=range(-48,48);if(clearTrail(x,z,1.9)||Math.hypot(x,z-hole.z)<3)continue;plant(x,z,range(.75,2.4));}
// Tall woodland trunks and interlaced roots.
for(let i=0;i<46;i++){
 let x=range(-55,55),z=range(-55,55);if(clearTrail(x,z,6.2)||Math.hypot(x,z-hole.z)<7)continue;
 const r=range(1.2,3.3),h=range(19,36),trunkGeo=new T.CylinderGeometry(r*.65,r,h,28,10);
 const tp=trunkGeo.attributes.position;for(let j=0;j<tp.count;j++){let vx=tp.getX(j),vy=tp.getY(j),vz=tp.getZ(j),ang=Math.atan2(vx,vz),ruff=1+.085*Math.sin(ang*5+vy*.11)+.035*Math.sin(ang*11-vy*.3);tp.setXYZ(j,vx*ruff+.06*Math.sin(vy*.12),vy,vz*ruff+.14*Math.sin(vy*.17));}trunkGeo.computeVertexNormals();
 const trunk=mesh(surface,trunkGeo,bark,V(x,terrainHeight(x,z)+h/2-.2,z),null,true);collider(surface,x,z,r*.94,"tronc");
 trunk.rotation.z=range(-.035,.035);
 for(let k=0;k<5;k++){
  let a=k*tau/5+rand()*.6,dx=Math.cos(a),dz=Math.sin(a);
  branch(surface,[V(x+dx*r*.5,.7,z+dz*r*.5),V(x+dx*r*1.3,.46,z+dz*r*1.3),V(x+dx*r*2.5,.08,z+dz*r*2.5),V(x+dx*r*3.1,-.09,z+dz*r*3.1)],r*.16,bark,15,8);
 }
 for(let k=0;k<3;k++){let a=rand()*tau;branch(surface,[[x,h*.60,z],[x+Math.cos(a)*2,h*.80,z+Math.sin(a)*2],[x+Math.cos(a)*5,h*.95,z+Math.sin(a)*5]],r*.2,bark,20,8,true);}
}
// Focal fallen twig, fern and luminous dew beads near the initial position.
branch(surface,[[-5,.5,6],[-3,.3,5.2],[-1.8,.16,4.6],[-1.4,.1,4.1]],.21,bark,20,10);capsule(surface,[-5,6],[-3,5.2],.21,"branche");capsule(surface,[-3,5.2],[-1.4,4.1],.17,"branche");
branch(surface,[[3.2,.18,-3.5],[4.5,.50,-4.6],[8,.7,-7.3]],.29,bark,24,10);capsule(surface,[3.2,-3.5],[8,-7.3],.27,"branche");
for(let j=0;j<12;j++){let a=j*tau/12,r=range(2.06,2.4),x=Math.cos(a)*r,z=hole.z+Math.sin(a)*r;mesh(surface,gRound,stone,V(x,terrainHeight(x,z)+.025,z),V(range(.08,.23),range(.045,.10),range(.065,.20)),true);}
const dewMat=new T.MeshPhysicalMaterial({color:0xb7beaf,roughness:.045,metalness:.0,transparent:true,opacity:.78,clearcoat:1,clearcoatRoughness:.01,envMapIntensity:2.1,ior:1.33});
for(let i=0;i<47;i++){let x=range(-8,8),z=range(-10,15);if(Math.abs(x)<1.7)continue;let r=range(.016,.072);mesh(surface,sphere,dewMat,V(x,terrainHeight(x,z)+r,z),V(r,r,r));}
const glowTex=tex(128,128,(c,w,h)=>{let g=c.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);g.addColorStop(0,"rgba(255,255,255,.9)");g.addColorStop(.12,"rgba(255,255,255,.5)");g.addColorStop(.38,"rgba(255,255,255,.12)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,w,h);});
function glow(group,x,y,z,color,scale,opacity=.3){const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(x,y,z);s.scale.set(scale,scale,1);group.add(s);return s;}

// Preserve the five legacy placement draws per ray. The lens now computes shafts from depth.
for(let i=0;i<7*5;i++)rand();
// Underground labyrinth from a signed-distance union of corridors and chambers.
const corridors=[
 [[0,3],[0,-5],1.35],[[0,-5],[-4,-10],1.55],[[-4,-10],[-8,-16],1.5],
 [[0,-5],[6,-9],1.45],[[6,-9],[10,-15],1.45],[[-8,-16],[0,-20],1.45],[[0,-20],[10,-15],1.40],
 [[-8,-16],[-14,-16],1.35],[[10,-15],[15,-19],1.3],[[15,-19],[22,-24],1.6],[[22,-24],[27,-33],1.6],[[0,-20],[-2,-29],1.5],[[-2,-29],[5,-37],1.5],[[-14,-16],[-21,-22],1.5],[[-21,-22],[-26,-31],1.65],[[-2,-29],[-12,-34],1.55],[[-12,-34],[-26,-31],1.5]
];
const chambers=[{x:0,z:-5,r:2.8},{x:-8,z:-16,r:4.3},{x:10,z:-15,r:3.6},{x:0,z:-20,r:3.7},{x:15,z:-19,r:2.9},{x:-14,z:-16,r:2.5},{x:22,z:-24,r:3.1},{x:27,z:-33,r:4.6},{x:5,z:-37,r:4.8},{x:-26,z:-31,r:4.3},{x:-12,z:-34,r:3.2}];
function distanceSegment(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);}
function field(x,z){
 let v=-200;for(const [a,b,r] of corridors)v=Math.max(v,r-distanceSegment(x,z,a,b));
 for(const c of chambers)v=Math.max(v,c.r-Math.hypot(x-c.x,z-c.z));
 return v+.12*Math.sin(x*1.7+z*.9)+.065*Math.sin(z*3.5-x*2.1);
}
function caveGround(x,z){return .08*Math.sin(x*.8+z*.5)+.045*Math.cos(z*1.9)+.018*Math.sin(x*9.5+z*11.3)+.010*Math.cos(x*19.5-z*14.2);}
function roof(x,z){let d=clamp(field(x,z),0,4.5);return 2.45+.36*d+.18*Math.sin(x*.7+z*.6)+.12*Math.cos(z*1.7);}
function floorRoof(isRoof){
 const p=[],uv=[],indices=[];let st=.23;
 for(let x=-32;x<34;x+=st)for(let z=-44;z<5;z+=st){
  if(field(x+st*.5,z+st*.5)<-.30)continue;let i=p.length/3;
  for(const [a,b] of [[x,z],[x+st,z],[x+st,z+st],[x,z+st]]){p.push(a,isRoof?roof(a,b):caveGround(a,b),b);uv.push(a*.66,b*.66);}
  if(isRoof)indices.push(i,i+1,i+2,i,i+2,i+3);else indices.push(i,i+2,i+1,i,i+3,i+2);
 }
 let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
mesh(cave,floorRoof(false),mud,V());mesh(cave,floorRoof(true),mud,V());
function caveWalls(){
 let p=[],uv=[],idx=[],step=.31;
 function crossing(p1,p2,v1,v2){let t=v1/(v1-v2);return [lerp(p1[0],p2[0],t),lerp(p1[1],p2[1],t)];}
 function wall(a,b){
  let n=7,base=p.length/3,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.0001)return;
  for(let j=0;j<=n;j++)for(const [x,z] of [a,b]){
   let t=j/n,edge=.085*Math.sin(t*PI*3+x*2.1+z*1.4)+.06*Math.sin(t*PI*5+z*2.8);
   let gx=field(x+.02,z)-field(x-.02,z),gz=field(x,z+.02)-field(x,z-.02),len=Math.max(.001,Math.hypot(gx,gz));
   edge=(edge+.035*Math.sin(x*15+z*21+t*19))*Math.sin(t*PI)+.30*Math.pow(Math.abs(t-.48)*2,2.1);
   p.push(x+gx/len*edge,lerp(caveGround(x,z)-.08,roof(x,z)+.08,t),z+gz/len*edge); uv.push((x*.71+z*.31),t*2.2);
  }
  for(let j=0;j<n;j++){let k=base+j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}
 }
 for(let x=-32;x<34;x+=step)for(let z=-44;z<5;z+=step){
  let ps=[[x,z],[x+step,z],[x+step,z+step],[x,z+step]],vs=ps.map(q=>field(...q)),hits=[];
  for(let k=0;k<4;k++){let m=(k+1)%4;if((vs[k]>0)!=(vs[m]>0))hits.push(crossing(ps[k],ps[m],vs[k],vs[m]));}
  if(hits.length===2)wall(hits[0],hits[1]);
  else if(hits.length===4){wall(hits[0],hits[1]);wall(hits[2],hits[3]);}
 }
 let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 let normal=g.attributes.normal,pos=g.attributes.position,groups=new Map();
 for(let i=0;i<pos.count;i++){let k=[pos.getX(i),pos.getY(i),pos.getZ(i)].map(v=>Math.round(v*1000)).join(",");let q=groups.get(k);if(!q)groups.set(k,q={sum:V(),arr:[]});q.sum.add(V(normal.getX(i),normal.getY(i),normal.getZ(i)));q.arr.push(i);}
 for(const {sum,arr} of groups.values()){sum.normalize();for(let i of arr)normal.setXYZ(i,sum.x,sum.y,sum.z);}
 return g;
}
mesh(cave,caveWalls(),mud,V());
scatter(cave,2100,gSphere,stone,()=>{let x=range(-18,19),z=range(-25,4),f=field(x,z);if(f<.16||f>2.3)return null;let s=range(.018,.095)*(f<.5?1.65:1);return {pos:V(x,caveGround(x,z)+s*.16,z),scale:V(s*range(.8,1.8),s*.6,s)};});
scatter(cave,7000,grainGeo,dirtClod,()=>{let x=range(-17,18),z=range(-24,3),f=field(x,z);if(f<.15)return null;let r=range(.014,.071);return{pos:V(x,caveGround(x,z)+r*.16,z),scale:V(r*1.2,r*.5,r*.9),color:new T.Color().setHSL(.08,.15,range(.35,.72))};});
const rootsMat=physicalMaterial("tree_bark_03",barkTex,1.15,.89,{color:0xa08465,clearcoat:.08});
for(let i=0;i<90;i++){let x=range(-17,18),z=range(-23,3);if(field(x,z)<.3||field(x,z)>1.5)continue;let y=roof(x,z);branch(cave,[[x,y,z],[x+range(-.22,.22),y-.28,z],[x+range(-.25,.25),y-range(.45,.95),z+range(-.2,.2)]],range(.015,.043),rootsMat,9,7,false);}

// Bioluminescent mushrooms: translucent caps, gills, bright dust and blue pools of light.
const fungalTex=tex(256,128,(ctx,w,h)=>{
 let g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"#9bf6ff");g.addColorStop(.25,"#357bbc");g.addColorStop(.56,"#174d83");g.addColorStop(.82,"#3294b1");g.addColorStop(1,"#9df8fc");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 for(let i=0;i<1100;i++){ctx.fillStyle=rand()>.5?"#d0fcff28":"#081e631a";ctx.beginPath();ctx.ellipse(rand()*w,rand()*h,range(.35,1.9),range(.4,3),0,0,tau);ctx.fill();}
 for(let i=0;i<36;i++){ctx.strokeStyle="#7ce7ff29";let x=rand()*w;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+range(-4,4),h);ctx.stroke();}
});
const capMat=new T.MeshStandardMaterial({map:fungalTex,bumpMap:fungalTex,bumpScale:.025,color:0x97d7f8,emissiveMap:fungalTex,emissive:0x38c8ee,emissiveIntensity:.47,roughness:.42,metalness:0,side:T.DoubleSide});
const gillMat=mat(0x266a74,.61,{emissive:0x19e3fd,emissiveIntensity:1.47});
const stemTex=tex(256,512,(c,w,h)=>{let gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#c0cdd3");gr.addColorStop(.6,"#8eafb3");gr.addColorStop(1,"#5f7070");c.fillStyle=gr;c.fillRect(0,0,w,h);for(let i=0;i<170;i++){let x=range(0,w);c.strokeStyle=rand()>.5?"#324e6240":"#dce9dc51";c.lineWidth=range(.4,2);c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+range(-5,5),h*.3,x+range(-7,7),h*.6,x+range(-6,6),h);c.stroke();}});
 const stemF=new T.MeshPhysicalMaterial({map:stemTex,bumpMap:stemTex,bumpScale:.012,color:0x86aba1,emissive:0x108c95,emissiveIntensity:.24,roughness:.63,clearcoat:.12});
// Put the longitudinal fibres along the stem. Diffuse transmission at grazing angles.
stemTex.rotation=PI*.5;stemTex.center.set(.5,.5);
stemF.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace("#include <opaque_fragment>",`
 float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
 float height=smoothstep(.04,.94,vMapUv.y);
 float pattern=texture2D(map,vMapUv*vec2(2.3,.72)).r;
 outgoingLight*=vec3(.80,1.,.98)*(.48+pattern*1.25);
 outgoingLight+=vec3(.06,.51,.57)*(edge*.68+height*height*.72)*(.35+pattern);
 #include <opaque_fragment>`);};
const capG=new T.LatheGeometry([[0,.22],[.10,.23],[.22,.18],[.34,.10],[.43,.015],[.46,-.06],[.43,-.09],[.33,-.085],[.17,-.035],[0,-.025]].map(p=>new T.Vector2(...p)),48);
const cp=capG.attributes.position;for(let i=0;i<cp.count;i++){let x=cp.getX(i),z=cp.getZ(i),a=Math.atan2(z,x),rr=Math.hypot(x,z),y=cp.getY(i);let wave=.042*Math.sin(a*7)+.021*Math.cos(a*13)+.011*Math.cos(a*23);cp.setXYZ(i,x*(1+wave),y+wave*rr*1.4,z*(1+wave));}capG.computeVertexNormals();
const mushrooms=[],lights=[];
function mushroom(x,z,s){
 // Keep the centre of the gallery navigable. Fungi grow along its edges.
 const clear=(x,z)=>!corridors.some(([a,b])=>distanceLine(x,z,a,b)<.60)&&field(x,z)>.24;
 if(!clear(x,z)){let next=null;for(let j=0;j<28;j++){let a=j*2.399963,r=.35+Math.floor(j/7)*.24,nx=x+Math.cos(a)*r,nz=z+Math.sin(a)*r;if(clear(nx,nz)){next=[nx,nz];break;}}if(!next)return;[x,z]=next;}
 let ground=caveGround(x,z),h=s*range(.75,1.18);collider(cave,x,z,.075*s+.025,"champignon");let lean=range(-.12,.12);
 branch(cave,[[x,ground,z],[x+lean*.25-.055*s,ground+h*.45,z],[x+lean,ground+h,z]],.060*s,stemF,12,12,false);
 let cap=mesh(cave,capG,capMat,V(x+lean,ground+h,z),V(s,s,s));cap.rotation.z=range(-.13,.13);
 const gillPos=[],gillNor=[],gillIdx=[];for(let j=0;j<40;j++){let a=j*tau/40;const geom=new T.TubeGeometry(new T.CatmullRomCurve3([V(0,-.04*s,0),V(Math.cos(a)*s*.22,-.085*s,Math.sin(a)*s*.22),V(Math.cos(a)*s*.385,-.095*s,Math.sin(a)*s*.385)]),4,.007*s,4,false);let o=gillPos.length/3;gillPos.push(...geom.attributes.position.array);gillNor.push(...geom.attributes.normal.array);for(let n of geom.index.array)gillIdx.push(n+o);geom.dispose();}let gillGeo=new T.BufferGeometry();gillGeo.setAttribute("position",new T.Float32BufferAttribute(gillPos,3));gillGeo.setAttribute("normal",new T.Float32BufferAttribute(gillNor,3));gillGeo.setIndex(gillIdx);mesh(cave,gillGeo,gillMat,V(x+lean,ground+h,z)).rotation.copy(cap.rotation);
 for(let i=0;i<8;i++){let a=rand()*tau,r=range(.04,.36)*s;let y=ground+h+(.18-.37*r/s)*s;mesh(cave,gSphere,gillMat,V(x+lean+Math.cos(a)*r,y,z+Math.sin(a)*r),V(.009*s,.009*s,.009*s));}
 const halo=glow(cave,x+lean,ground+h+.05,z,0x18dbf5,s*1.84,.08);
 mushrooms.push({halo,phase:rand()*tau});
}
const clusterCenters=[[.8,1.3],[-.95,-1.3],[1.4,-5.4],[-4.8,-10],[-10,-16.8],[-6.4,-18.5],[-12.9,-15.3],[.5,-21.9],[5.2,-8.8],[10.5,-17.2],[11.9,-14.5],[15.7,-19.9],[-3,-19.2],[19.6,-23],[23,-25.2],[27,-31.2],[28.5,-35.1],[-2.1,-28.6],[4,-36],[7,-38],[-20,-22.4],[-25,-30],[-27.5,-32.4],[-12,-35]];
for(let i=0;i<clusterCenters.length;i++){
 let [x,z]=clusterCenters[i];for(let j=0;j<6;j++){let a=rand()*tau,r=range(.05,.7);let xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;if(field(xx,zz)<.2||(zz>-.8&&Math.abs(xx)<.6))continue;mushroom(xx,zz,range(.22,.80));}
 const light=new T.PointLight(0x36e2fe,1.24,3.8,1.65);light.position.set(x,.39,z);cave.add(light);lights.push(light);
}
const junctionBounce=new T.PointLight(0xffb26b,7.6,6.8,2);junctionBounce.position.set(-1.0,1.7,-5);cave.add(junctionBounce);
const caveGuide=new T.PointLight(0xffe1bb,.42,3.4,1.8);cave.add(caveGuide);
const exitLight=new T.PointLight(0xf6c985,7.2,6,1.7);exitLight.position.set(0,1.4,3);cave.add(exitLight);glow(cave,0,1.1,3,0xffcd85,2.3,.33);
const landmarks=[{id:"nursery",name:"Nurserie",x:10,z:-15},{id:"fungal",name:"Jardin de champignons",x:27,z:-33},{id:"deep",name:"Chambre de la reine",x:5,z:-37},{id:"sources",name:"Source souterraine",x:-26,z:-31}];
const eggMat=new T.MeshPhysicalMaterial({color:0xf5daa6,roughness:.38,clearcoat:.44,clearcoatRoughness:.26,emissive:0x704423,emissiveIntensity:.37,bumpMap:mudTex,bumpScale:.002});
eggMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace("#include <opaque_fragment>",`
 float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.9);
 outgoingLight=outgoingLight*(.84+rim*.16)+vec3(.53,.32,.14)*rim;
 #include <opaque_fragment>`);};
for(let i=0;i<52;i++){let a=rand()*tau,r=range(0,1.4),x=10+Math.cos(a)*r,z=-15+Math.sin(a)*r,s=range(.075,.13);let o=mesh(cave,sphere,eggMat,V(x,caveGround(x,z)+s*.67,z),V(s*.7,s*.63,s*1.12));o.rotation.set(range(-.2,.2),rand()*tau,range(-.2,.2));}
const chamberLight=new T.PointLight(0xffca8e,5.2,5.8,2);chamberLight.position.set(10,1.1,-15);cave.add(chamberLight);
const poolMat=new T.MeshPhysicalMaterial({color:0x234d52,roughness:.16,clearcoat:1,clearcoatRoughness:.13,metalness:.10,envMapIntensity:.7});let pool=mesh(cave,new T.CircleGeometry(1.45,64),poolMat,V(-26,caveGround(-26,-31)+.035,-31));pool.rotation.x=-PI/2;
for(let i=0;i<14;i++){let a=i*tau/14;mesh(cave,gRound,stone,V(-26+1.62*Math.cos(a),caveGround(-26+1.62*Math.cos(a),-31+1.62*Math.sin(a))+.04,-31+1.62*Math.sin(a)),V(.14,.06,.16));}


// Pollen fragments and pantry.
const seedMat=new T.MeshPhysicalMaterial({color:0xa87f40,map:assets.tree_bark_03.Diffuse??barkTex,roughness:.83,bumpMap:barkTex,bumpScale:.012,clearcoat:.03,emissive:0x2c1b06,emissiveIntensity:.035});
const kinds={seed:{label:"graine",short:"Graine",value:1,color:0xffd080},nectar:{label:"goutte de nectar",short:"Nectar",value:2,color:0x8bdbff},fruit:{label:"fragment de fruit",short:"Fruit",value:2,color:0xff996b}};
const nectarMat=new T.MeshPhysicalMaterial({color:0xdfb16b,roughness:.12,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.1});
const fruitMat=new T.MeshPhysicalMaterial({color:0x9c422d,roughness:.66,bumpMap:soilTex,bumpScale:.012,clearcoat:.12});
const resourcePositions=[[-.52,7.3,"seed"],[.8,2.5,"seed"],[-3.4,-3.4,"seed"],[3.1,-6.2,"seed"],[-17.5,3,"seed"],[-37,-12,"fruit"],[-31,-7,"fruit"],[20.5,5,"nectar"],[38,-10,"nectar"],[14,-26,"seed"],[30,-38,"nectar"],[-15,29,"fruit"],[-35,37,"fruit"],[0,20,"seed"],[9,-19,"nectar"]];
// Distinct foraging biomes. Flowers are sculpted from radial petal shapes and
// the fruit grove from irregular fallen fruit, not interface billboards.
const petals=new T.SphereGeometry(1,12,9),pollenMat=new T.MeshPhysicalMaterial({color:0xeec46b,roughness:.73,bumpMap:soilTex,bumpScale:.006});
const petalMat=new T.MeshPhysicalMaterial({color:0xf3e6c8,roughness:.64,clearcoat:.08,side:T.DoubleSide});
const floralStem=mat(0x3d6b28,.85);
function blossom(x,z,h){if(clearTrail(x,z,1.4)||Math.hypot(x-hole.x,z-hole.z)<2.5)return;let y=terrainHeight(x,z),lean=range(-.35,.35),tip=V(x+lean,y+h,z);branch(surface,[[x,y,z],[x+lean*.3,y+h*.5,z+.12],tip],.032,floralStem,9,7,true);collider(surface,x,z,.075,"tige de fleur");const size=range(.30,.55);mesh(surface,gRound,pollenMat,tip,V(size*.40,size*.25,size*.40),true);
 for(let i=0;i<8;i++){let a=i*tau/8;let pet=mesh(surface,petals,petalMat,tip.clone().add(V(Math.cos(a)*size*.65,-.025,Math.sin(a)*size*.65)),V(size*.61,size*.092,size*.26),true);pet.rotation.set(Math.sin(a)*.19,-a,Math.cos(a)*-.19);}
 for(let j=0;j<14;j++){let a=rand()*tau,r=range(.01,size*.27);mesh(surface,gSphere,pollenMat,tip.clone().add(V(Math.cos(a)*r,size*.21,Math.sin(a)*r)),V(.025,.035,.025));}}
for(let [x,z] of [[22,5],[39,-10],[31,-39],[14,-26]])for(let i=0;i<12;i++){let a=rand()*tau,r=range(2.0,4.8);blossom(x+Math.cos(a)*r,z+Math.sin(a)*r,range(1.3,3.6));}
const fruitSkin=new T.MeshPhysicalMaterial({color:0x9d4322,map:assets.tree_bark_03.Diffuse??barkTex,normalMap:assets.tree_bark_03.nor_gl??null,normalScale:new T.Vector2(.45,.45),roughness:.63,clearcoat:.09});
for(let [x,z] of [[-37,-12],[-15,29],[-36,38]]){for(let i=0;i<4;i++){let a=rand()*tau,d=range(1.9,4.2),xx=x+Math.cos(a)*d,zz=z+Math.sin(a)*d;if(clearTrail(xx,zz,1.25))continue;let f=range(.48,.93),y=terrainHeight(xx,zz);mesh(surface,gRound,fruitSkin,V(xx,y+f*.51,zz),V(f,f*.70,f*.94),true);collider(surface,xx,zz,f*.82,"fruit tombé");branch(surface,[[xx,y+f*1.0,zz],[xx+f*.16,y+f*1.32,zz+f*.07]],.035,floralStem,6,6,true);}}
const collectibles=resourcePositions.map(([x,z,type],i)=>{
 if(!walkable(surface,x,z,.15)){for(let j=0;j<48;j++){let a=j*2.399963,r=.23+Math.floor(j/8)*.22,nx=x+Math.cos(a)*r,nz=z+Math.sin(a)*r;if(walkable(surface,nx,nz,.15)){x=nx;z=nz;break;}}}
 let y=terrainHeight(x,z),g=new T.Group();surface.add(g);g.position.set(x,y+.09,z);let mat=type==="nectar"?nectarMat:type==="fruit"?fruitMat:seedMat;
 let ob=mesh(g,type==="nectar"?sphere:gRound,mat,V(),type==="nectar"?V(.10,.12,.10):V(.13,.065,.17),true);ob.rotation.y=i;
 const halo=glow(g,0,.02,0,kinds[type].color,.75,.28);return {g,x,z,halo,type,taken:false};
});
let storeCount=0; const storagePos={x:-8,z:-16};const pantry=new T.Group();cave.add(pantry);
for(let i=0;i<18;i++){let x=-8+range(-.85,.85),z=-16+range(-.75,.75);mesh(pantry,gRound,seedMat,V(x,caveGround(x,z)+.11,z),V(.065,.035,.10));}
const pantryHalo=glow(cave,-8,.30,-16,0xf9cb81,1.7,.24);

// Formica rufa-inspired anatomy, with sculpted chitin, compound eyes, petiole,
 // toothed mandibles, fine body setae and independently articulated tripod gait.
const chitinTex=tex(512,512,(ctx,w,h)=>{
 const d=ctx.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=(y*w+x)*4,v=120+Math.sin(x*.15+y*.22)*8+Math.sin(x*.61-y*.51)*6+range(-25,25);
 d.data[i]=v;d.data[i+1]=v*.91;d.data[i+2]=v*.82;d.data[i+3]=255;}ctx.putImageData(d,0,0);
 for(let i=0;i<3500;i++){let x=rand()*w,y=rand()*h;ctx.fillStyle=rand()<.5?"#291b1240":"#e4d1b12d";ctx.beginPath();ctx.ellipse(x,y,range(.5,2.5),range(.35,1.1),0,0,tau);ctx.fill();}
},false);
const antShell=new T.MeshPhysicalMaterial({color:0x3c2922,roughness:.30,metalness:0,bumpMap:chitinTex,bumpScale:.009,clearcoat:.48,clearcoatRoughness:.22,envMapIntensity:1.04});
const antThorax=new T.MeshPhysicalMaterial({color:0x74351f,roughness:.36,metalness:0,bumpMap:chitinTex,bumpScale:.009,clearcoat:.26,clearcoatRoughness:.25,envMapIntensity:1.05});
const antHead=new T.MeshPhysicalMaterial({color:0x40291f,roughness:.31,bumpMap:chitinTex,bumpScale:.008,clearcoat:.39,clearcoatRoughness:.24,envMapIntensity:1.04});
const antLeg=new T.MeshPhysicalMaterial({color:0x61412b,roughness:.39,bumpMap:chitinTex,bumpScale:.006,clearcoat:.28,clearcoatRoughness:.3});
const darkJoint=new T.MeshStandardMaterial({color:0x1c120d,roughness:.63});
const facetTex=tex(256,256,(c,w,h)=>{c.fillStyle="#182022";c.fillRect(0,0,w,h);for(let y=-6;y<h+6;y+=8)for(let x=-6;x<w+6;x+=7){let px=x+(Math.floor(y/8)%2)*3.5;c.fillStyle=rand()<.2?"#394349":"#262e30";c.beginPath();for(let i=0;i<6;i++){let a=i*tau/6;c.lineTo(px+3.7*Math.cos(a),y+4.0*Math.sin(a));}c.closePath();c.fill();c.strokeStyle="#11191b";c.lineWidth=.65;c.stroke();}},false);
const antEye=new T.MeshPhysicalMaterial({color:0x121617,map:facetTex,bumpMap:facetTex,bumpScale:.0025,roughness:.18,clearcoat:.75,clearcoatRoughness:.09,envMapIntensity:1.4});
const detailedSphere=new T.SphereGeometry(1,32,22);
function sculpt(shape){
 const geo=detailedSphere.clone(),a=geo.attributes.position;
 for(let i=0;i<a.count;i++){
  let x=a.getX(i),y=a.getY(i),z=a.getZ(i);
  if(shape==="gaster"){let taper=1-.15*z+.03*Math.sin(z*5);let ring=1+.018*Math.cos((z+1)*PI*5);x*=taper*ring;y*=taper*ring;z+=.028*Math.sin(z*PI);}
  if(shape==="head"){let taper=.91+.17*(-z);x*=taper;y*=.88+.10*(-z);z+=.055*Math.sin(z*PI);}
  if(shape==="thorax"){x*=(.87+.13*Math.cos(z*3.1));y*=.94+.09*Math.sin(z*4.2);}
  a.setXYZ(i,x,y,z);
 }geo.computeVertexNormals();return geo;
}
const gasterG=sculpt("gaster"),headG=sculpt("head"),thoraxG=sculpt("thorax");
const antHairMaterial=new T.LineBasicMaterial({color:0xc1a280,transparent:true,opacity:.40});
function hairs(group,center,axes,n){
 const pts=[];
 for(let i=0;i<n;i++){let u=range(-1,1),a=rand()*tau,rr=Math.sqrt(1-u*u),x=rr*Math.cos(a),y=u,z=rr*Math.sin(a);if(y<-.27)continue;
 let p=V(center.x+x*axes.x,center.y+y*axes.y,center.z+z*axes.z);
 let v=V(x,y,z).normalize().multiplyScalar(range(.010,.036));let e=p.clone().add(v).add(V(0,.008,.006));pts.push(p.x,p.y,p.z,e.x,e.y,e.z);}
 let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts,3));group.add(new T.LineSegments(g,antHairMaterial));
}
const legSegGeo=new T.CylinderGeometry(.69,1,1,9,1);
const legThinGeo=new T.CylinderGeometry(.47,1,1,7,1);
const yAxis=V(0,1,0),delta=V(),centerTmp=V();
function setSeg(o,a,b,r){delta.subVectors(b,a);let l=delta.length();centerTmp.addVectors(a,b).multiplyScalar(.5);o.position.copy(centerTmp);o.quaternion.setFromUnitVectors(yAxis,delta.normalize());o.scale.set(r,l,r);}
function makeProceduralAnt(world,scale,route,phase){
 const g=new T.Group();g.scale.setScalar(scale);world.add(g);
 // Gaster, petiole node and three-lobed mesosoma. The silhouette pinches at the waist.
 mesh(g,gasterG,antShell,V(0,.255,.285),V(.174,.143,.31),true);
 mesh(g,detailedSphere,antShell,V(0,.225,.065),V(.051,.047,.091),true);
 mesh(g,detailedSphere,antThorax,V(0,.238,-.013),V(.05,.072,.058),true);
 mesh(g,thoraxG,antThorax,V(0,.225,-.142),V(.106,.103,.202),true);
 mesh(g,thoraxG,antThorax,V(0,.247,-.265),V(.105,.112,.095),true);
 mesh(g,detailedSphere,darkJoint,V(0,.235,-.345),V(.066,.061,.068),true);
 mesh(g,headG,antHead,V(0,.245,-.437),V(.133,.128,.159),true);
 // Fine bands where abdominal plates meet.
 for(let i=0;i<4;i++){let z=.20+i*.080,r=(1-Math.pow((z-.285)/.31,2))**.5;let tor=new T.TorusGeometry(.173*r,.0038,4,28);let b=mesh(g,tor,antShell,V(0,.255,z),V(1,.83,1));}
 for(let side of [-1,1]){
  let eye=mesh(g,detailedSphere,antEye,V(side*.104,.285,-.455),V(.036,.045,.052),true);eye.rotation.y=side*-.15;
  // Dark curved mandible blade and subtle inner teeth.
  branch(g,[[side*.064,.207,-.553],[side*.092,.186,-.613],[side*.058,.177,-.677],[side*.018,.18,-.655]],.012,antHead,15,8,true);
  for(let k=0;k<3;k++)mesh(g,new T.ConeGeometry(.009,.024,6),antHead,V(side*(.061-k*.015),.185,-.638-k*.01),V(1,1,1)).rotation.z=side*1.15;
  // Antenna scape and angled flagellum, on the front of the head.
  branch(g,[[side*.074,.326,-.504],[side*.155,.386,-.631],[side*.196,.385,-.687],[side*.248,.361,-.775]],.009,antLeg,15,6,true);
  mesh(g,detailedSphere,antHead,V(side*.074,.326,-.504),V(.014,.014,.014),true);
 }
 hairs(g,V(0,.255,.285),V(.174,.143,.30),90);hairs(g,V(0,.245,-.437),V(.127,.113,.15),65);hairs(g,V(0,.225,-.142),V(.103,.10,.20),50);
 const legs=[];
 for(let side of [-1,1])for(let i=0;i<3;i++){
  const hip=V(side*.075,.202,-.274+i*.112);
  let femur=mesh(g,legSegGeo,antLeg,V(),null,true),tibia=mesh(g,legThinGeo,antLeg,V(),null,true),tarsus=mesh(g,legThinGeo,antLeg,V(),null,true),knee=mesh(g,sphere,darkJoint,V(),V(.017,.017,.017)),ankle=mesh(g,sphere,antHead,V(),V(.009,.009,.009));
  const claw=mesh(g,legThinGeo,darkJoint,V(),null);
  legs.push({side,i,hip,femur,tibia,tarsus,knee,ankle,claw});
 }
 // Soft contact shadow, aligned to each moving ant.
 const contact=new T.Mesh(new T.PlaneGeometry(.78,1.16),new T.MeshBasicMaterial({color:0x050604,map:glowTex,transparent:true,opacity:.42,depthWrite:false}));contact.rotation.x=-PI/2;contact.position.set(0,.013,-.025);g.add(contact);
 return {g,legs,route,phase,progress:0,scale,world};
}
function animateProceduralAnt(a,t){
 for(let q of a.legs){let {side,i,hip}=q,phase=t*10.5+a.phase+(i%2?PI:0)+(side<0?PI:0),stride=Math.sin(phase)*.095,lift=Math.max(0,Math.cos(phase))*.08;
  let zOff=(i-1)*.18, knee=V(side*(.220+(i===1?.045:0)),.26,hip.z+zOff*.54+stride*.30);
  let ankle=V(side*(.345+(i===1?.055:0)),.055+lift*.70,hip.z+zOff+stride*.75);
  let foot=V(side*(.404+(i===1?.065:0)),.014+lift,hip.z+zOff*1.30+stride);
  setSeg(q.femur,hip,knee,.021);setSeg(q.tibia,knee,ankle,.014);setSeg(q.tarsus,ankle,foot,.009);q.knee.position.copy(knee);q.ankle.position.copy(ankle);
  setSeg(q.claw,foot,foot.clone().add(V(side*.019,-.008,.016)),.004);
 }
}
// Textured CC0 worker mesh, 25 custom bones and ground-locked inverse kinematics.
// Each of the six legs follows an independent contact/swing trajectory. Body travel and
// swing cadence share the same distance clock; the tarsi do not slide along the path.
const importedScale=.57, vec=(p)=>V(...p);
const casteConfig={
 worker:{label:"Ouvrière",body:0x9f4c2e,gaster:0x34251e,leg:0x693b26,headX:1,headY:1,headZ:1,gasterX:1,gasterY:1,gasterZ:1,speed:1},
 scout:{label:"Éclaireuse",body:0xb87940,gaster:0x4a2c1b,leg:0x956136,headX:.92,headY:.95,headZ:1.04,gasterX:.83,gasterY:.90,gasterZ:1.04,speed:1.35},
 guard:{label:"Garde",body:0x87432b,gaster:0x2e221d,leg:0x613824,headX:1.36,headY:1.15,headZ:1.12,gasterX:1.03,gasterY:1.01,gasterZ:1,speed:.83},
 queen:{label:"Reine",body:0x9b5737,gaster:0x442920,leg:0x73462a,headX:1.04,headY:1.02,headZ:1,gasterX:1.55,gasterY:1.28,gasterZ:1.41,speed:.24}
};
const hairMat=new T.MeshStandardMaterial({color:0xd3a979,roughness:.87,transparent:true,opacity:.62,depthWrite:false,side:T.DoubleSide});
hairMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
 outgoingLight=min(outgoingLight,vec3(.78,.52,.29))+.15*diffuseColor.rgb;
 #include <opaque_fragment>`);};
const eyeDetail=new T.MeshPhysicalMaterial({color:0x9c816d,map:facetTex,roughness:.31,clearcoat:.39,clearcoatRoughness:.14,bumpMap:facetTex,bumpScale:.004,envMapIntensity:.96,specularIntensity:.76});
function transformHead(point,cfg){const p=point.clone();p.x*=cfg.headX;p.y=.20+(p.y-.20)*cfg.headY;p.z=.44+(p.z-.44)*cfg.headZ;return p;}
function transformGaster(point,cfg){const p=point.clone();p.x*=cfg.gasterX;p.y=.07+(p.y-.07)*cfg.gasterY;p.z=-.29+(p.z+.29)*cfg.gasterZ;return p;}

function makeAntCurve(world,route){
 let a=route.slice();if(a.length>1&&a[0][0]===a[a.length-1][0]&&a[0][1]===a[a.length-1][1])a.pop();
 if(a.length===2){let [p,q]=a,dx=q[0]-p[0],dz=q[1]-p[1],l=Math.max(.001,Math.hypot(dx,dz)),nx=dz/l*.28,nz=-dx/l*.28;a=[[p[0]+nx,p[1]+nz],[q[0]+nx,q[1]+nz],[q[0]-nx,q[1]-nz],[p[0]-nx,p[1]-nz]];}
 const curve=new T.CatmullRomCurve3(a.map(([x,z])=>V(x,0,z)),true,"centripetal",.4);
 curve.arcLengthDivisions=240;const length=curve.getLength();
 return{curve,length};
}
function makeAnt(world,scale,route,phase,caste="worker"){
 const cfg=casteConfig[caste],path=makeAntCurve(world,route),baseSpeed=range(.58,.92)*scale*cfg.speed;
 if(!antAsset){let a=makeProceduralAnt(world,scale,route,phase);return {...a,path,distance:phase*.12*path.length,speed:baseSpeed,heading:null,velocity:V(),gaitTime:phase*.10,rigged:false,caste};}
 const g=new T.Group();g.scale.setScalar(scale);world.add(g);const visual=new T.Group();visual.scale.setScalar(importedScale);visual.position.y=.380*importedScale;visual.rotation.y=PI;g.add(visual);
 const geom=antAsset.mesh.geometry.clone(),n=geom.attributes.position.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);
 for(let i=0;i<n;i++)for(let j=0;j<4;j++){si[i*4+j]=antAsset.skin[i*8+j];sw[i*4+j]=antAsset.skin[i*8+4+j];}
 geom.setAttribute("skinIndex",new T.Uint16BufferAttribute(si,4));geom.setAttribute("skinWeight",new T.Float32BufferAttribute(sw,4));
 // Smooth anatomical regions are baked per vertex from the rig, not guessed by screen position.
 const region=new Float32Array(n*3),restPos=geom.attributes.position,restNorm=geom.attributes.normal;
 for(let i=0;i<n;i++){let gaster=0,body=0,head=0,antenna=0;for(let j=0;j<4;j++){let b=si[i*4+j],w=sw[i*4+j];if(b===1)gaster+=w;else if(b===2)head+=w;else if(b>=21){head+=w;antenna+=w;}else if(b===0)body+=w;}
 let q=V(restPos.getX(i),restPos.getY(i),restPos.getZ(i));let original=q.clone();q.addScaledVector(transformGaster(original,cfg).sub(original),gaster).addScaledVector(transformHead(original,cfg).sub(original),head);
 restPos.setXYZ(i,q.x,q.y,q.z);const nn=V(restNorm.getX(i),restNorm.getY(i),restNorm.getZ(i));nn.x/=1+(cfg.gasterX-1)*gaster+(cfg.headX-1)*head;nn.y/=1+(cfg.gasterY-1)*gaster+(cfg.headY-1)*head;nn.z/=1+(cfg.gasterZ-1)*gaster+(cfg.headZ-1)*head;nn.normalize();restNorm.setXYZ(i,nn.x,nn.y,nn.z);region[i*3]=gaster;region[i*3+1]=body+head-antenna;region[i*3+2]=head-antenna;}
 geom.setAttribute("antRegion",new T.Float32BufferAttribute(region,3));
 const source=antAsset.mesh.material,mat=new T.MeshPhysicalMaterial({map:source.map,normalMap:source.normalMap,normalScale:new T.Vector2(1.05,1.05),aoMap:source.aoMap??null,aoMapIntensity:.64,roughness:.70,metalness:0,color:0xffffff,clearcoat:.22,clearcoatRoughness:.31,specularIntensity:.66,envMapIntensity:.82});
 mat.onBeforeCompile=sh=>{
  sh.uniforms.antMicro={value:antDetail??chitinTex};sh.uniforms.shellBody={value:new T.Color(cfg.body)};sh.uniforms.shellGaster={value:new T.Color(cfg.gaster)};sh.uniforms.shellLeg={value:new T.Color(cfg.leg)};
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nattribute vec3 antRegion; varying vec3 antRest,antRestNormal,antPart;").replace("#include <begin_vertex>","#include <begin_vertex>\nantRest=position;antRestNormal=normal;antPart=antRegion;");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D antMicro;uniform vec3 shellBody,shellGaster,shellLeg;varying vec3 antRest,antRestNormal,antPart;");
  sh.fragmentShader=sh.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
   vec3 axis=pow(abs(normalize(antRestNormal)),vec3(4.));axis/=max(.001,axis.x+axis.y+axis.z);
   vec3 micro=texture2D(antMicro,antRest.zy*5.5).rgb*axis.x+texture2D(antMicro,antRest.xz*5.5).rgb*axis.y+texture2D(antMicro,antRest.xy*5.5).rgb*axis.z;
   vec3 coarse=texture2D(antMicro,antRest.zy*1.05).rgb*axis.x+texture2D(antMicro,antRest.xz*1.05).rgb*axis.y+texture2D(antMicro,antRest.xy*1.05).rgb*axis.z;
   float gaster=clamp(antPart.x,0.,1.),body=clamp(antPart.y,0.,1.),appendage=clamp(1.-body-gaster,0.,1.);
   vec3 pigment=body*shellBody+gaster*shellGaster+appendage*shellLeg;float baked=dot(diffuseColor.rgb,vec3(.299,.587,.114));
   float mottling=smoothstep(.31,.61,coarse.r);float organic=.81+mottling*.25+(micro.r-.5)*.16-micro.g*.095;
   vec3 meso=texture2D(antMicro,antRest.zy*.34).rgb*axis.x+texture2D(antMicro,antRest.xz*.34).rgb*axis.y+texture2D(antMicro,antRest.xy*.34).rgb*axis.z; 
   organic*=mix(.86,1.10,smoothstep(.25,.72,meso.r));
   float platePhase=(antRest.z+antRest.y*.18+.52*antRest.x*antRest.x)*44.;
   float plate=pow(.5+.5*sin(platePhase),18.0)*gaster;
   float lip=pow(.5+.5*sin(platePhase+.54),17.)*gaster;float jointDark=pow(.5+.5*sin(antRest.z*23.0+antRest.y*10.),7.0)*body*.10;
   // Worn microridges, abdomen plates, reddish cuticle and subtle dark leg joints.
   float ring=pow(.5+.5*sin(antRest.z*201.),7.)*appendage*smoothstep(.24,.32,antRest.y);
   float stripe=pow(.5+.5*sin(antRest.y*87.+antRest.z*29.),15.)*appendage*.12+ring*.51;
   diffuseColor.rgb=pigment*organic*(.82+clamp(baked*3.0,0.,.35))*(1.-plate*.51-stripe-jointDark+lip*.27);
   float dust=smoothstep(.69,.8,coarse.r)*smoothstep(.51,.66,micro.g)*(.16+.56*appendage);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.128,.053),dust);
   `);
  sh.fragmentShader=sh.fragmentShader.replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=clamp(.462-gaster*.103+appendage*.034+(micro.r-.45)*.31+micro.g*.087+plate*.24+ dust*.22,.27,.75);");
  sh.fragmentShader=sh.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
   float relief=micro.r*.44-micro.g*.12-plate*.53-ring*.57+lip*.27+micro.b*.08+coarse.r*.082;
   vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);
   float det=dot(dx,r1);vec3 grad=sign(det)*(dFdx(relief)*r1+dFdy(relief)*r2)*.0022;
   normal=normalize(max(abs(det),.00000001)*normal-grad);
  `);
 };mat.customProgramCacheKey=()=>"formica-organic-chitin";
 if(world===surface)dapple(mat,light);
 const skinned=new T.SkinnedMesh(geom,mat);skinned.castShadow=true;skinned.receiveShadow=true;skinned.frustumCulled=false;visual.add(skinned);
 const bones=[];const addBone=(p)=>{let b=new T.Bone();b.position.copy(vec(p));skinned.add(b);bones.push(b);return b;};
 addBone([0,0,0]);addBone([0,.02,-.25]);addBone([0,.15,.32]);
 const legs=antAsset.rig.legs.map((l,li)=>{const points=l.points.map(vec);return{side:l.side,i:l.leg,points,bones:points.slice(0,3).map(p=>addBone(p.toArray())),phaseShift:((l.leg+(l.side>0?1:0))%2)*.5,foot:null,start:null,end:null,previousSwing:false};});
 const antennas=antAsset.rig.antennae.map((p,idx)=>{const points=p.map(v=>transformHead(vec(v),cfg));return {points,bones:points.slice(0,2).map(v=>addBone(v.toArray())),side:idx?1:-1};});
 g.updateMatrixWorld(true);skinned.bind(new T.Skeleton(bones));skinned.normalizeSkinWeights();
 // Real compound-eye geometry follows the anatomical head bone.
 for(const side of [-1,1]){let p=transformHead(V(side*.130,.238,.392),cfg).sub(bones[2].position);let eye=mesh(bones[2],new T.SphereGeometry(1,24,17),eyeDetail,p,V(.033*cfg.headX,.048*cfg.headY,.057*cfg.headZ),true);eye.rotation.y=side*.22;eye.rotation.z=side*-.19;}
 // Thousands of small cuticle hairs across the colony, tapered two-sided mesh strips.
 const positions=geom.attributes.position,normals=geom.attributes.normal;const strands=[[],[],[]];
 for(let i=0;i<n;i+=2){let bi=si[i*4];if(bi>2||sw[i*4]<.84)continue;let q=V(positions.getX(i),positions.getY(i),positions.getZ(i));let normal=V(normals.getX(i),normals.getY(i),normals.getZ(i)).normalize();if(normal.y<-.20||rand()>.32)continue;let local=q.clone().sub(bones[bi].position),len=range(.016,.040),end=local.clone().addScaledVector(normal,len).add(V(0,.006,-.009));let tang=normal.clone().cross(V(0,1,0));if(tang.length()<.1)tang=V(1,0,0);
  tang.normalize().multiplyScalar(range(.0011,.0018));
  const a=local.clone().sub(tang),b=local.clone().add(tang);
  const mid=local.clone().lerp(end,.56).addScaledVector(normal,.003).add(V(0,.002,.003));
  const c=mid.clone().addScaledVector(tang,-.59),d=mid.clone().addScaledVector(tang,.59);
  for(const pt of [a,b,c,c,b,d,c,d,end])strands[bi].push(pt.x,pt.y,pt.z);
 }
 const detail=extremities(bones,legs,cfg,transformHead);
 for(let k=0;k<3;k++){if(!strands[k].length)continue;let hairG=new T.BufferGeometry();hairG.setAttribute("position",new T.Float32BufferAttribute(strands[k],3));hairG.computeVertexNormals();const soies=new T.Mesh(hairG,hairMat);bones[k].add(soies);detail.push(soies);}
 const contact=new T.Mesh(new T.PlaneGeometry(.78,1.20),new T.MeshBasicMaterial({color:0x050604,map:glowTex,transparent:true,opacity:.30,depthWrite:false}));contact.rotation.x=-PI/2;contact.position.y=.018;g.add(contact);
 return {g,visual,skinned,detail,bones,legs,antennas,route,phase,scale,world,path,distance:phase*.12*path.length,speed:baseSpeed,heading:null,velocity:V(),gaitTime:phase*.10,rigged:true,caste};
}
const vA=V(),vB=V(),vC=V(),vD=V(),vPole=V(),vAxis=V(),vR=V(),vTmp=V(),vWorld=V();
function boneMap(bone,restA,restB,start,end){bone.position.copy(start);vAxis.subVectors(restB,restA).normalize();vR.subVectors(end,start).normalize();bone.quaternion.setFromUnitVectors(vAxis,vR);}
function groundAt(a,x,z){return (a.world===cave?caveGround:terrainHeight)(x,z);}
function lockOnGround(a,p){p.y=contactHeight(a.world,p.x,p.z)+.010*a.scale;return p;}
function animateImportedAnt(a,t,dt){
 const cycleDuration=clamp(.385-(a.speed-.45)*.15,.28,.45),stance=.60;
 a.gaitTime+=dt/cycleDuration;
 a.g.updateMatrixWorld(true);
 const bob=Math.sin(a.gaitTime*tau*2)*.006;
 a.bones[0].position.y=bob; a.bones[1].rotation.x=Math.sin(a.gaitTime*tau)*.030;a.bones[2].rotation.y=Math.sin(t*3.3+a.phase)*.035;
 for(const leg of a.legs){
  const {points:[hip,knee0,ankle0,foot0],bones,phaseShift}=leg;
  let phase=((a.gaitTime+phaseShift)%1+1)%1,swing=phase>=stance;
  const neutral=lockOnGround(a,a.visual.localToWorld(foot0.clone()));
  if(!leg.foot){leg.foot=neutral.clone();leg.start=neutral.clone();leg.end=neutral.clone();leg.previousSwing=false;}
  if(swing&&!leg.previousSwing){leg.start=leg.foot.clone();leg.end=lockOnGround(a,neutral.clone().addScaledVector(a.velocity,cycleDuration*.43));}
  if(swing){const u=clamp((phase-stance)/(1-stance),0,1),ease=u*u*(3-2*u);leg.foot.copy(leg.start).lerp(leg.end,ease);leg.foot.y=contactHeight(a.world,leg.foot.x,leg.foot.z)+a.scale*(.010+.066*Math.sin(PI*u));}
  else if(leg.previousSwing){leg.foot.copy(leg.end);}
  if(!swing&&leg.foot.distanceTo(neutral)>.36*a.scale)leg.foot.lerp(neutral,Math.min(1,dt*12)); // reach recovery on a turn
  leg.previousSwing=swing;
  const foot=a.visual.worldToLocal(leg.foot.clone());
  // The last small tarsal segment follows the ground. The femur and tibia retain rest lengths.
  const tarsal=foot0.clone().sub(ankle0),lengthA=hip.distanceTo(knee0),lengthB=knee0.distanceTo(ankle0);
  const ankle=foot.clone().sub(tarsal);
  vA.subVectors(ankle,hip);let d=clamp(vA.length(),Math.abs(lengthA-lengthB)+.005,lengthA+lengthB-.005);vA.normalize();ankle.copy(hip).addScaledVector(vA,d);
  const proj=(lengthA*lengthA-lengthB*lengthB+d*d)/(2*d),height=Math.sqrt(Math.max(.00001,lengthA*lengthA-proj*proj));
  vPole.subVectors(knee0,hip);vPole.addScaledVector(vA,-vPole.dot(vA));vPole.normalize();
  const knee=hip.clone().addScaledVector(vA,proj).addScaledVector(vPole,height);
  const end=ankle.clone().addScaledVector(foot.clone().sub(ankle).normalize(),tarsal.length());
  boneMap(bones[0],hip,knee0,hip,knee);boneMap(bones[1],knee0,ankle0,knee,ankle);boneMap(bones[2],ankle0,foot0,ankle,end);
 }
 // Subtle independent antenna scanning, not rigid sticks.
 for(const ant of a.antennas){let [p0,p1,p2]=ant.points,yaw=Math.sin(t*4+a.phase+ant.side*1.1)*.09,raise=Math.sin(t*2.2+a.phase)*.04;
  const rot=new T.Quaternion().setFromEuler(new T.Euler(raise,yaw,0)),mid=p1.clone().sub(p0).applyQuaternion(rot).add(p0);
  const rot2=new T.Quaternion().setFromEuler(new T.Euler(raise*.8,yaw*1.6,0)),tip=p2.clone().sub(p1).applyQuaternion(rot2).add(mid);
  boneMap(ant.bones[0],p0,p1,p0,mid);boneMap(ant.bones[1],p1,p2,mid,tip);
 }
}
function antClearance(a,b){return (a.scale+b.scale)*.205+(a.caste==="queen"||b.caste==="queen"?.09:0);}
function antSeparation(a,x,z,prev){for(const b of ants){if(b===a||b.world!==a.world||!b.lastPos)continue;const dist2=(x-b.lastPos.x)**2+(z-b.lastPos.z)**2,lim=antClearance(a,b);if(dist2>=lim*lim)continue;if(prev&&dist2>((prev.x-b.lastPos.x)**2+(prev.z-b.lastPos.z)**2)+.000001)continue;return false;}return true;}
function stepAnt(a,dt,t){
 const {curve,length}=a.path,r=.105*a.scale+.025;a.distance=(a.distance+a.speed*dt)%length;
 const target=curve.getPointAt(a.distance/length);
 if(!a.lastPos){let p=target.clone();if(!walkable(a.world,p.x,p.z,r)||!antSeparation(a,p.x,p.z)){for(let n=1;n<40;n++){let q=curve.getPointAt((a.distance/length+n*.021)%1);if(walkable(a.world,q.x,q.z,r)&&antSeparation(a,q.x,q.z)){p=q;break;}}}a.lastPos=p;}
 let p=a.lastPos,dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);
 if(d<.15){const look=curve.getPointAt(((a.distance+.6)/length)%1);dx=look.x-p.x;dz=look.z-p.z;d=Math.hypot(dx,dz);}
 let baseAngle=Math.atan2(dz,dx),stepSize=Math.min(a.speed*dt,Math.max(.01,d));let best=null,bestScore=-1e9;
 for(let angle of [0,.38,-.38,.82,-.82,1.25,-1.25,1.70,-1.70,2.1,-2.1,PI]){
  let a2=baseAngle+angle,px=Math.cos(a2),pz=Math.sin(a2),nx=p.x+px*stepSize,nz=p.z+pz*stepSize;if(!walkable(a.world,nx,nz,r)||!antSeparation(a,nx,nz,p))continue;
  let ahead=walkable(a.world,p.x+px*.36,p.z+pz*.36,r)?1:0,score=Math.cos(angle)*.85+ahead*.8;
  if(a.heading!==null)score+=.22*Math.cos(Math.atan2(-px,-pz)-a.heading);
  if(state?.active&&state.zone===(a.world===cave?"cave":"surface")){let dd=Math.hypot(nx-state.x,nz-state.z);if(dd<.28+a.scale*.17)score-=3.0;}
  if(score>bestScore){best=[nx,nz];bestScore=score;}
 }
 let old=p.clone();if(best){p.x=best[0];p.z=best[1];}
 a.velocity.set((p.x-old.x)/Math.max(.001,dt),0,(p.z-old.z)/Math.max(.001,dt));
 let speed=a.velocity.length();if(speed>.015){let yaw=Math.atan2(-a.velocity.x,-a.velocity.z);if(a.heading===null)a.heading=yaw;else{let diff=Math.atan2(Math.sin(yaw-a.heading),Math.cos(yaw-a.heading));a.heading+=diff*Math.min(1,dt*11);}}
 a.g.position.set(p.x,groundAt(a,p.x,p.z)+.009,p.z);a.g.rotation.y=a.heading??0;
 if(speed>.01){if(a.rigged)animateImportedAnt(a,t,dt);else animateProceduralAnt(a,t);}else if(!a.legs?.[0]?.foot&&a.rigged)animateImportedAnt(a,t,0);
}
const ants=[];
ants.push(makeAnt(surface,1.06,[[.68,9.1],[.70,6.5],[-.10,5.4],[-.62,7.2],[.68,9.1]],.10,"guard"));
for(let i=0;i<6;i++){let x=range(-2.0,2.0),z=range(-5.8,8.4),r=range(.7,1.22);ants.push(makeAnt(surface,range(.44,.70),[[x,z],[x+r,z-2],[x-r,z-3],[x,z]],rand()*tau,i%3===0?"scout":"worker"));}
for(let i=0;i<5;i++){let route=surfaceTrails[i+1];ants.push(makeAnt(surface,range(.50,.79),[route[0],route[1],route[0]],rand()*tau,i%2?"scout":"worker"));}
for(let i=0;i<12;i++){let p=pick(corridors),a=p[0],b=p[1];ants.push(makeAnt(cave,range(.55,.8),[a,b,a],rand()*tau,i%4===0?"guard":"worker"));}
const queen=makeAnt(cave,1.52,[[4.9,-36.6],[6.0,-36.4],[6.2,-37.9],[4.9,-38.1]],.12,"queen");ants.push(queen);
ants.push(makeAnt(cave,.95,[[2.7,-35.8],[3.6,-35.1],[5.8,-34.8],[7.0,-35.4]],.3,"guard"),makeAnt(cave,.95,[[2.8,-39.1],[5.1,-39.8],[7.4,-39.7],[8.0,-38.1]],.4,"guard"));
const queenLamp=new T.PointLight(0xffb96e,8.6,6.5,2);queenLamp.position.set(4.25,.9,-36.15);cave.add(queenLamp);
for(let i=0;i<25;i++){let a=i*2.399963,r=.18+.067*i,x=5+Math.cos(a)*r,z=-37.6+Math.sin(a)*r;mesh(cave,sphere,eggMat,V(x,caveGround(x,z)+.08,z),V(.065,.049,.092));}
let newWorkers=0;function growColony(n){let count=Math.min(n,8-newWorkers);for(let i=0;i<count;i++){let k=newWorkers++,a=rand()*tau;ants.push(makeAnt(cave,.47+rand()*.09,[[-7.5,-15.5],[-5.8,-15.2],[-4.9,-12.4],[-7.7,-14.7]],a,"worker"));}}
const particleMat=new T.PointsMaterial({color:0xd1e9b6,size:.028,map:glowTex,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending});
function particles(group,n,zone){let p=[];for(let i=0;i<n;i++){let x=range(-18,18),z=range(-24,20);if(zone==="cave"&&field(x,z)<.4)continue;p.push(x,range(.3,zone==="cave"?2.5:7),z);}
 let geom=new T.BufferGeometry();geom.setAttribute("position",new T.Float32BufferAttribute(p,3));let o=new T.Points(geom,zone==="cave"?new T.PointsMaterial({color:0x6dd7fa,size:.045,map:glowTex,transparent:true,opacity:.64,depthWrite:false,blending:T.AdditiveBlending}):particleMat);group.add(o);return o;}
const dust=particles(surface,520,"surface"),spores=particles(cave,350,"cave");

// Render-only layers have their own random stream. No simulation or collision data is generated here.
for(const mat of [soil,grassMat,mossSprigMat,leafMat])dapple(mat,light,mat!==soil);
dress({throatSurface,surface,cave,grass,lushGrass,leafTex,terrainHeight,envs,stone,dirtClod,rootsMat,field,caveGround,roof,hole,puddleAt,clearTrail,glowTex,light,dewMat,eggMat,capMat});

// Player and interface.
scene.add(cam);
// No first-person meshes in the world render: unobstructed macro POV, no ground clipping.
const feelers=[];const carriedSeed={visible:false};
const state={zone:"surface",x:0,z:10,yaw:0,pitch:-.09,cargo:false,delivered:0,nutrition:0,stamina:100,blockedMoves:0,discovered:new Set(),started:false,active:false,transition:false,map:false,trail:true,quality:1};
let keys={},touchMove={x:0,y:0},activePointer=null,dragLook=null,toastTimer=0,step=0,lastTrail=0;
const breadcrumb=new T.Group();scene.add(breadcrumb);let dots=[];
const pherMat=new T.MeshBasicMaterial({color:0x90efb7,transparent:true,opacity:.45,depthWrite:false});const pherCave=new T.MeshBasicMaterial({color:0x52ceff,transparent:true,opacity:.5,depthWrite:false});
function breadcrumbAt(){let o=mesh(breadcrumb,new T.SphereGeometry(.035,6,4),state.zone==="cave"?pherCave:pherMat,V(state.x,(state.zone==="cave"?caveGround:terrainHeight)(state.x,state.z)+.05,state.z));dots.push({o,zone:state.zone});if(dots.length>100){breadcrumb.remove(dots[0].o);dots.shift();}o.visible=state.trail;}
function syncDots(){for(const d of dots)d.o.visible=state.trail&&d.zone===state.zone;}
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2800);}
function ui(){
 const under=state.zone==="cave",doneFood=state.nutrition>=6,complete=doneFood&&state.discovered.has("nursery")&&state.discovered.has("fungal")&&state.discovered.has("deep")&&state.discovered.has("sources");$("hud").classList.toggle("underground",under);$("zone").textContent=under?"NID · GALERIES SOUTERRAINES":"SURFACE · SOUS-BOIS";
 $("cargo").textContent=state.cargo?kinds[state.cargo].short.toUpperCase()+(state.cargo==="seed"?" TRANSPORTÉE":" TRANSPORTÉ"):"MANDIBULES LIBRES";$("trail").textContent="TRACE : "+(state.trail?"ACTIVE":"MASQUÉE");$("map").classList.toggle("big",state.map);
 $("colony-score").textContent="Nourriture "+Math.min(state.nutrition,6)+" / 6 · "+state.discovered.size+" / 4 lieux";$("population").textContent="Colonie : "+ants.length+" fourmis · "+newWorkers+(newWorkers===1?" nouvelle ouvrière":" nouvelles ouvrières");
 $("stamina-fill").style.width=state.stamina+"%";
 $("mission-label").textContent=complete?"COLONIE SAUVÉE":doneFood?"02 / CARTOGRAPHIER":"01 / RAVITAILLER LA COLONIE";
 $("mission-text").textContent=complete?"Explore librement le sous-bois et les galeries.":doneFood?"Découvre les quatre chambres du nid.":state.cargo?(under?"Rapporte ta récolte jusqu'à la réserve.":"Rapporte ta récolte au nid."):under?"Remonte pour trouver de nouvelles ressources.":"Récolte des graines, du nectar ou des fruits.";
 $("progress").style.width=(doneFood?(50+state.discovered.size*12.5):state.nutrition/6*50)+"%";
}
let near=null;
function nearby(){
 if(state.zone==="surface"){
  if(Math.hypot(state.x,state.z-hole.z)<2.35)return {type:"enter",label:"E · Descendre dans le nid"};
  if(!state.cargo){let p=collectibles.filter(c=>!c.taken).map(c=>({c,d:Math.hypot(state.x-c.x,state.z-c.z)})).sort((a,b)=>a.d-b.d)[0];if(p&&p.d<1.05)return {type:"collect",item:p.c,label:"E · Ramasser "+kinds[p.c.type].label+" (+"+kinds[p.c.type].value+")"};}
 }else{
  if(Math.hypot(state.x,state.z-3)<1.55)return {type:"exit",label:"E · Revenir en surface"};
  if(Math.hypot(state.x-storagePos.x,state.z-storagePos.z)<1.9)return {type:"store",label:state.cargo?"E · Déposer la récolte":"Réserve de nourriture"};
  const place=landmarks.find(q=>Math.hypot(state.x-q.x,state.z-q.z)<2.1);
  if(place&&!state.discovered.has(place.id))return {type:"discover",item:place,label:"E · Cartographier : "+place.name};
 }
 return null;
}
function transition(zone){
 if(state.transition)return;state.transition=true;$("fade").style.opacity=1;
 setTimeout(()=>{
  state.zone=zone;const under=zone==="cave";surface.visible=!under;cave.visible=under;scene.background=under?new T.Color(0x061018):(envs.forest_grove??new T.Color(0xb7c5a2));scene.backgroundIntensity=under?1:.59;scene.environment=under?(envs.forest_cave??null):(envs.forest_grove??null);scene.environmentIntensity=under?.14:.54;scene.fog=under?fogCave:fogSurface;
  if(under){state.x=0;state.z=1.5;state.yaw=0;state.pitch=-.025;toast("Tu es entré dans le nid. Suis la lumière bleue.");}
  else{state.x=.05;state.z=-6.5;state.yaw=PI;state.pitch=-.05;toast("De retour à la lumière du jour.");}
  syncDots();ui();placeCamera(0,0);$("fade").style.opacity=0;setTimeout(()=>state.transition=false,420);
 },400);
}
function interact(){
 if(!state.active||state.transition)return;let obj=nearby();if(!obj)return;
 if(obj.type==="enter")transition("cave");
 if(obj.type==="discover")discover(obj.item);
 if(obj.type==="exit")transition("surface");
 if(obj.type==="collect"){obj.item.taken=true;obj.item.g.visible=false;state.cargo=obj.item.type;ui();toast(kinds[state.cargo].short+(state.cargo==="seed"?" ramassée":" ramassé")+". Retrouve l’entrée du nid.");chime(620);}
 if(obj.type==="store"&&state.cargo){const n=kinds[state.cargo].value;state.nutrition+=n;growColony(n);state.cargo=false;state.delivered++;storeCount++;let x=-8+range(-.8,.8),z=-16+range(-.7,.7);mesh(pantry,gRound,seedMat,V(x,caveGround(x,z)+.17,z),V(.075,.04,.115));ui();toast(state.nutrition>=6&&state.discovered.size===4?"Colonie sauvée ! La reine et ses ouvrières prospèrent.":state.nutrition>=6?"Réserve remplie ! Explore les quatre chambres.":"+"+n+" nourriture · La colonie s’agrandit.");chime(880);}
}
function discover(p){if(state.discovered.has(p.id))return;state.discovered.add(p.id);ui();toast(state.nutrition>=6&&state.discovered.size===4?"Mission accomplie · la colonie prospère !":"Lieu cartographié : "+p.name+" · "+state.discovered.size+" / 4");chime(700);}
function setMenu(show){state.active=!show; $("menu").classList.toggle("hidden",!show);$("hud").classList.toggle("hidden",show);$("start").firstChild.textContent=state.started?"Reprendre l’exploration ":"Entrer dans le monde ";if(show)keys={};}
function start(){if(!state.started){cam.clearViewOffset();cam.fov=76;cam.updateProjectionMatrix();placeCamera(0,0);}state.started=true;setMenu(false);if(matchMedia("(pointer:fine)").matches){try{let p=canvas.requestPointerLock?.();p?.catch?.(()=>{});}catch{}}if(soundOn)audioStart();ui();}
function pause(){if(document.pointerLockElement===canvas)document.exitPointerLock();setMenu(true);}
$("start").onclick=start;$("pause").onclick=pause;
let mouseLookLast=null,everLocked=false;
document.addEventListener("pointerlockchange",()=>{if(document.pointerLockElement===canvas){everLocked=true;mouseLookLast=null;}else{mouseLookLast=null;if(everLocked&&state.active&&state.started&&!state.transition)setMenu(true);}});
document.addEventListener("pointerlockerror",()=>{everLocked=false;mouseLookLast=null;});
function look(dx,dy,factor=.0024){state.yaw-=dx*factor;state.pitch=clamp(state.pitch-dy*factor,-1.25,1.25);}
document.addEventListener("mousemove",e=>{if(!state.active)return;if(document.pointerLockElement===canvas){look(e.movementX,e.movementY);return;}if(e.target!==canvas){mouseLookLast=null;return;}if(mouseLookLast)look(e.clientX-mouseLookLast.x,e.clientY-mouseLookLast.y,.0034);mouseLookLast={x:e.clientX,y:e.clientY};});
canvas.addEventListener("mouseleave",()=>mouseLookLast=null);
window.addEventListener("keydown",e=>{
 const k=e.key.toLowerCase();if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(k))e.preventDefault();
 keys[k]=true;if(e.repeat)return;if(k==="e"||k===" ")interact();if(k==="m"){state.map=!state.map;ui();}if(k==="p"){state.trail=!state.trail;syncDots();ui();}if(k==="escape"&&state.active)pause();if(k==="enter"&&!state.active)start();
});
window.addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false;});window.addEventListener("blur",()=>{keys={};});
canvas.addEventListener("pointerdown",e=>{if(!state.active||e.pointerType==="mouse")return;dragLook={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener("pointermove",e=>{if(!state.active||!dragLook||dragLook.id!==e.pointerId||document.pointerLockElement===canvas)return;state.yaw-=(e.clientX-dragLook.x)*.0046;state.pitch=clamp(state.pitch-(e.clientY-dragLook.y)*.0046,-1.25,1.25);dragLook.x=e.clientX;dragLook.y=e.clientY;});
canvas.addEventListener("pointerup",()=>dragLook=null);canvas.addEventListener("pointercancel",()=>dragLook=null);
const stick=$("stick");function joy(e){let r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.34),y=(e.clientY-r.top-r.height/2)/(r.height*.34),d=Math.max(1,Math.hypot(x,y));touchMove={x:x/d,y:y/d};stick.firstElementChild.style.transform="translate("+touchMove.x*38+"px,"+touchMove.y*38+"px)";}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);activePointer=e.pointerId;joy(e);};
stick.onpointermove=e=>{if(e.pointerId===activePointer)joy(e);};
function joyEnd(){activePointer=null;touchMove={x:0,y:0};stick.firstElementChild.style.transform="";}
stick.onpointerup=joyEnd;stick.onpointercancel=joyEnd;$("action").onclick=interact;$("touch-map").onclick=()=>{state.map=!state.map;ui();};
// Fixed shader budget. Distant light clusters carry their local emissive color.
const glowDistances=new Map();
function localLights(){
 for(const l of lights)glowDistances.set(l,l.position.distanceToSquared(cam.position));
 lights.sort((a,b)=>glowDistances.get(a)-glowDistances.get(b));
 for(let i=0;i<lights.length;i++)lights[i].visible=i<7;
}
const presets=["fluide","élevé","ultra macro"];
function setQuality(level){
 state.quality=level;
 $("quality").textContent="Rendu : "+presets[level];
 const limit=level===2?4800000:level===1?2800000:1600000;
 const scale=Math.min(Math.sqrt(limit/(innerWidth*innerHeight)),level===2?Math.min(2,Math.max(devicePixelRatio,1.32)):Math.min(devicePixelRatio,level===1?1.55:1));
 // The scene is read from the second target each frame (two swapping passes).
 const sceneTarget=composer.renderTarget2;
 const samples=level>0&&innerWidth*innerHeight*scale*scale<2300000?Math.min(4,renderer.capabilities.maxSamples):0;
 if(sceneTarget.samples!==samples){sceneTarget.dispose();sceneTarget.samples=samples;}
 renderer.setPixelRatio(scale);renderer.shadowMap.enabled=level>0;
 composer.setPixelRatio(scale);macroPass.uniforms.ultra.value=level===2?1:0;
 for(const q of puddles){
  const w=level===2?960:640;
  if(q.rt.width!==w||!level){q.uniforms.ready.value=0;q.updated=-1;}
  q.rt.setSize(w,w*.6);
 }
}
$("quality").onclick=()=>setQuality((state.quality+1)%3);
setQuality(matchMedia("(pointer:coarse)").matches?0:1);
const aim=V(),deltaToSubject=V();
function optics(dt){
 const high=state.quality!==0,under=state.zone==="cave",u=macroPass.uniforms;
 updateDetails(cam,state.quality,ants);
 if(!under){
  sun.target.position.set(Math.round(cam.position.x*4)/4,0,Math.round(cam.position.z*4)/4);
  sun.position.copy(sun.target.position).addScaledVector(sunshine,32);
 }
 if(high){
  cam.getWorldDirection(aim);
  let focus=aim.y<-.11?clamp(.21/-aim.y,.5,2.4):2.15;
  for(const a of ants)if(a.world.visible){
   deltaToSubject.subVectors(a.g.position,cam.position);deltaToSubject.y+=a.scale*.28;
   const along=deltaToSubject.dot(aim);
   if(along>.20&&along<3.25&&along<focus+.44&&deltaToSubject.lengthSq()-along*along<(.24*a.scale+along*.18)**2)focus=along;
  }
  if(near?.type==="enter")focus=1.78;
  if(near?.item?.g)focus=clamp(near.item.g.position.distanceTo(cam.position),.45,2.4);
  u.focus.value=lerp(u.focus.value,focus,1-Math.exp(-dt*5.2));
  const moving=Math.hypot(touchMove.x,touchMove.y)>.03||keys.w||keys.z||keys.a||keys.q||keys.s||keys.d;
  const radius=near?.type==="enter"?2.8:state.quality===2?8.7:5.2;
  if(!state.started){u.focus.value=1.12;u.aperture.value=state.quality===2?12:8;}
  u.aperture.value=lerp(u.aperture.value,moving?2.1:radius,1-Math.exp(-dt*7));
  u.below.value=under?1:0;
 }
 return high;
}
let soundOn=false,ac=null,noiseNode=null,gain=null;
function audioStart(){try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();let b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);let prev=0;for(let i=0;i<d.length;i++){prev=(prev+Math.random()*.04-.02)*.97;d[i]=prev*2;}noiseNode=ac.createBufferSource();noiseNode.buffer=b;noiseNode.loop=true;gain=ac.createGain();gain.gain.value=.07;noiseNode.connect(gain).connect(ac.destination);noiseNode.start();}ac.resume();gain.gain.setTargetAtTime(soundOn?.07:0,ac.currentTime,.15);}catch{}}
$("sound").onclick=()=>{soundOn=!soundOn;$("sound").textContent="Son : "+(soundOn?"activé":"désactivé");if(soundOn||ac)audioStart();};
function chime(f){if(!soundOn||!ac)return;let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.065,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.36);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.38);}
function positionValid(x,z){return walkable(state.zone==="cave"?cave:surface,x,z,.105);}
function placeCamera(bob,roll){
 let y=(state.zone==="cave"?caveGround:terrainHeight)(state.x,state.z)+.21+bob;cam.position.set(state.x,y,state.z);cam.rotation.set(state.pitch,state.yaw,roll,"YXZ");caveGuide.position.copy(cam.position);
}
function movement(dt,t){
 let f=(keys["w"]||keys["z"]||keys["arrowup"]?1:0)-(keys["s"]||keys["arrowdown"]?1:0)-touchMove.y;
 let s=(keys["d"]||keys["arrowright"]?1:0)-(keys["a"]||keys["q"]||keys["arrowleft"]?1:0)+touchMove.x;
 let d=Math.max(1,Math.hypot(f,s)),sprint=Boolean(keys.shift)&&state.stamina>4&&Math.abs(f)+Math.abs(s)>.05,speed=sprint?3.1:1.82; f/=d;s/=d;state.stamina=clamp(state.stamina+(sprint?-19:13)*dt,0,100);$("stamina-fill").style.width=state.stamina+"%";
 let dx=(-Math.sin(state.yaw)*f+Math.cos(state.yaw)*s)*speed*dt,dz=(-Math.cos(state.yaw)*f-Math.sin(state.yaw)*s)*speed*dt;
 const next=safeMove(state.zone==="cave"?cave:surface,state.x,state.z,dx,dz,.105);if(Math.abs(next[0]-state.x-dx)+Math.abs(next[1]-state.z-dz)>.0003)state.blockedMoves++;state.x=next[0];state.z=next[1];
 let moving=Math.abs(f)+Math.abs(s)>.05;
 if(moving){step+=dt*(keys.shift?17:12);lastTrail+=Math.hypot(dx,dz);if(lastTrail>.48){lastTrail=0;breadcrumbAt();}}
 placeCamera(moving?Math.sin(step)*.018:Math.sin(t*2.1)*.004,moving?Math.sin(step*.5)*.007:0);
 for(const {group,s} of feelers){group.rotation.x=Math.sin(t*5+s)*.025+(moving?Math.sin(step)*.025:0);group.rotation.y=Math.sin(t*3.1+s)*.028;}
}
function drawMap(){
 let c=$("map"),ctx=c.getContext("2d"),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.save();ctx.beginPath();ctx.arc(w/2,h/2,w/2,0,tau);ctx.clip();ctx.fillStyle="#082017df";ctx.fillRect(0,0,w,h);
 let under=state.zone==="cave",scale=state.map?(under?2.25:1.32):(under?5.2:4.1),cx=state.map?w/2:w/2-state.x*scale,cy=state.map?(under?132:h/2):h/2-state.z*scale;
 const px=x=>cx+x*scale,pz=z=>cy+z*scale;
 ctx.strokeStyle=under?"#46899ab0":"#b8d8a440";ctx.lineCap="round";
 if(under){for(const [a,b,r] of corridors){ctx.lineWidth=r*2*scale;ctx.beginPath();ctx.moveTo(px(a[0]),pz(a[1]));ctx.lineTo(px(b[0]),pz(b[1]));ctx.stroke();}
 for(let q of chambers){ctx.fillStyle="#46899a88";ctx.beginPath();ctx.arc(px(q.x),pz(q.z),q.r*scale,0,tau);ctx.fill();}
 for(let q of landmarks){ctx.fillStyle=state.discovered.has(q.id)?"#8beda8":"#e0d4ad";ctx.beginPath();ctx.arc(px(q.x),pz(q.z),3.2,0,tau);ctx.fill();}
 ctx.fillStyle="#ffcc88";ctx.beginPath();ctx.arc(px(-8),pz(-16),4,0,tau);ctx.fill();
 }else{
 for(let [a,b] of surfaceTrails){ctx.strokeStyle="#d0de9d48";ctx.lineWidth=2.7*scale;ctx.beginPath();ctx.moveTo(px(a[0]),pz(a[1]));ctx.lineTo(px(b[0]),pz(b[1]));ctx.stroke();}
 for(let p of collectibles){if(!p.taken){ctx.fillStyle=p.type==="nectar"?"#87d8f5":p.type==="fruit"?"#ef976c":"#ebbe5b";ctx.beginPath();ctx.arc(px(p.x),pz(p.z),2.8,0,tau);ctx.fill();}}
 }
 if(state.map){ctx.font="7px system-ui";ctx.textAlign="center";ctx.fillStyle="#e7f0d9";if(!under){ctx.fillText("PRAIRIE",px(23),pz(1));ctx.fillText("VERGER",px(-32),pz(-17));ctx.fillText("RACINES",px(-32),pz(43));ctx.fillText("FLEURS",px(30),pz(-43));}else{ctx.fillText("NURSERIE",px(10),pz(-12));ctx.fillText("JARDIN",px(27),pz(-29));ctx.fillText("SOURCE",px(-26),pz(-27));ctx.fillText("REINE",px(5),pz(-41));}}
 ctx.fillStyle=under?"#ace3ff":"#edcd8e";ctx.beginPath();ctx.arc(px(0),pz(under?3:hole.z),4.5,0,tau);ctx.fill();
 ctx.translate(px(state.x),pz(state.z));ctx.rotate(-state.yaw);ctx.fillStyle="#e8ffcf";ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4,4);ctx.lineTo(0,2);ctx.lineTo(-4,4);ctx.closePath();ctx.fill();ctx.restore();
}
// A live portrait for the title screen. Keep the normal 76° POV from the first input.
const portraitTarget=V(),portraitOffset=V(),up=V(0,1,0);
function portrait(){
 const a=ants[0];
 const wide=cam.aspect>1.24;
 const shift=wide?-.213:0;
 if(!cam.view?.enabled||cam.view.fullWidth!==innerWidth||cam.view.fullHeight!==innerHeight){
  cam.fov=wide?58:69;cam.setViewOffset(innerWidth,innerHeight,shift*innerWidth,cam.aspect<.8?.285*innerHeight:0,innerWidth,innerHeight);
 }
 portraitTarget.copy(a.g.position);portraitTarget.y+=a.scale*.284;
 portraitOffset.set(-1.24,.215+Math.sin(t*.37)*.016,-.28+.064*Math.cos(t*.22)).applyAxisAngle(up,a.g.rotation.y);
 if(cam.aspect<.8)portraitOffset.multiplyScalar(Math.min(1.85,.675/cam.aspect));
 cam.position.copy(portraitTarget).add(portraitOffset);
 cam.lookAt(portraitTarget);
}
let last=performance.now(),t=0,frames=0,dtAvg=0;
function frame(now){
 const elapsed=(now-last)/1000,dt=clamp(elapsed,0,.044);last=now;t+=dt;frames++;dtAvg=lerp(dtAvg,elapsed,.03);
 if(state.active&&!state.transition){movement(dt,t);near=nearby();$("hint").textContent=near?.label??"";$("hint").classList.toggle("on",!!near);}
 for(const a of ants)if(a.world.visible){
  if(!state.started&&a===ants[0]&&a.lastPos){
   if(a.rigged)animateImportedAnt(a,t,0);
  }else stepAnt(a,dt,t);
 }
 if(!state.started)portrait();
 for(const u of windyMaterials)u.value=t; if(state.zone==="cave"){localLights();for(const m of mushrooms)m.halo.material.opacity=.077+Math.sin(t*.8+m.phase)*.025;spores.rotation.y=Math.sin(t*.035)*.018;bloom.strength=.15;}
 else{dust.rotation.y=Math.sin(t*.023)*.025;bloom.strength=.16;}
 if(state.active&&frames%6===0)drawMap();
 renderer.info.autoReset=false;renderer.info.reset();const qualityHigh=optics(dt);updateWater(t,frames,qualityHigh);if(qualityHigh)composer.render();else renderer.render(scene,cam);
 requestAnimationFrame(frame);
}
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);setQuality(state.quality);}
addEventListener("resize",resize);placeCamera(0,0);ui();drawMap();$("start").disabled=false;if(loadingLabel)loadingLabel.hidden=true;requestAnimationFrame(frame);
// Read-only diagnostics for local QA. Gameplay changes only through controls.
if(["127.0.0.1","localhost"].includes(location.hostname)){
window.formicaDiagnostics=()=>({quality:presets[state.quality],zone:state.zone,x:state.x,z:state.z,cargo:state.cargo,delivered:state.delivered,nutrition:state.nutrition,stamina:Math.round(state.stamina),discovered:[...state.discovered],yaw:state.yaw,pitch:state.pitch,obstacles:obstacles.length,blockedMoves:state.blockedMoves,npcOverlaps:ants.filter(a=>a.lastPos&&solidAt(a.world,a.lastPos.x,a.lastPos.z,.075*a.scale)).length,active:state.active,fps:Math.round(1/Math.max(dtAvg,.001)),triangles:renderer.info.render.triangles,riggedAnts:ants.filter(a=>a.rigged).length,ants:ants.length,newWorkers,castes:Object.fromEntries(Object.keys(casteConfig).map(k=>[k,ants.filter(a=>a.caste===k).length])),waterUpdates,puddles:puddles.length});

window.render_game_to_text=()=>JSON.stringify(window.formicaDiagnostics());

// Deterministic local-only test hook. It uses the real movement, stamina and collision code.
window.advanceTime=ms=>{if(!state.active||state.transition)return;for(let i=0;i<Math.max(1,Math.round(ms/16.6667));i++){t+=1/60;movement(1/60,t);for(const a of ants)if(a.world.visible)stepAnt(a,1/60,t);}drawMap();};window.formicaPhoto=(which)=>{let a=which==="queen"?queen:ants.find(a=>a.caste===which&&a.world===surface)??ants[0];if(which==="water"){let q=puddles[0];cam.position.set(q.x-.40,q.level+.33,q.z+.85);cam.lookAt(q.x,q.level,q.z);updateDetails(cam,state.quality,ants);updateWater(t,4,true);composer.render();return;}a.g.updateMatrixWorld(true);let center=a.g.position.clone().add(V(0,a.scale*.32,0)),dir=V(-1.0,.30,.14).applyAxisAngle(V(0,1,0),a.g.rotation.y);cam.position.copy(center.clone().addScaledVector(dir,a.scale*.92));cam.lookAt(center);if(cave.visible)localLights();updateDetails(cam,state.quality,ants);macroPass.uniforms.focus.value=a.scale*.95;macroPass.uniforms.aperture.value=state.quality===2?12:8;composer.render();};window.formicaWalkable=(x,z)=>walkable(state.zone==="cave"?cave:surface,x,z,.105);window.formicaQA=()=>({obstacles:obstacles.filter(o=>o.world===(state.zone==="surface"?surface:cave)&&Math.hypot(state.x-o.x,state.z-o.z)<5).map(({x,z,r,kind})=>({x,z,r,kind})),resources:collectibles.filter(c=>!c.taken).map(({x,z,type})=>({x,z,type})),landmarks});}
