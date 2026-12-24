import {STYLIZED} from '../shared/style.js';
import T from '../shared/three.js';
import {armorNames} from './armor.js';
import {dress} from './wardrobe.js';
import {attachHair} from './hair.js';
import {sculptElf} from './elf.js';

// The fitted geometry shares the existing archer skeleton. Skin slot 0/1
// travels unchanged in saved looks and both network protocols.
import {fittedLook} from '../shared/constants.js';
const variants={
  elf:['Elf_Male','Elf_Female'],orc:['Orc_Male','Orc_Female'],
  ape:['Ape_Male','Ape_Female'],dragonborn:['Dragonborn_Male','Dragonborn_Female'],
};
const kit = new Map(), colors=new Map();
function loadColor(id,tone){
  const key=id+'_'+tone;
  if(!colors.has(key))colors.set(key,new T.TextureLoader().loadAsync('assets/fantasy/'+key+'.jpg').then(map=>{
    map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
  }).catch(e=>{colors.delete(key);console.warn('Color unavailable',id,e);return null;}));
  return colors.get(key);
}
// Extend just this mesh's skeleton with eight tail joints in the same bind space.
function addTail(rig,female){
  const base=rig.skeleton, bones=base.bones.slice(),inverse=base.boneInverses.slice(),links=[];
  let parent=bones[3], bind=inverse[3].clone().invert();
  for(let i=0;i<8;i++){
    const joint=new T.Bone(),frame=new T.Matrix4().makeTranslation(0,123,-19-i*(female?20.7:19));
    joint.name='Tail_'+i;
    bind.clone().invert().multiply(frame).decompose(joint.position,joint.quaternion,joint.scale);
    parent.add(joint);links.push(joint);bones.push(joint);inverse.push(frame.clone().invert());
    parent=joint;bind=frame;
  }
  const skeleton=new T.Skeleton(bones,inverse),baseQ=links[0].quaternion.clone(),q=new T.Quaternion(),e=new T.Euler();
  const curve=[-.23,-.24,-.22,-.12,.09,.26,.33,.27];
  let phase=0;
  return {skeleton,dispose(){links[0].removeFromParent();skeleton.dispose();},update(dt,speed){
    const run=Math.min(1,speed/5);
    phase+=dt*(1.8+run*4);
    for(let i=0;i<links.length;i++){
      const a=phase-i*.56;
      q.setFromEuler(e.set(curve[i]+.03*run+.026*Math.cos(a),(.055+.04*run)*Math.sin(a)+.024,0));
      if(i)links[i].quaternion.copy(q);else links[i].quaternion.copy(baseQ).multiply(q);
    }
  }};
}
export async function loadFantasy() {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const loader = new GLTFLoader(), tex = new T.TextureLoader();
  await Promise.all(Object.values(variants).flat().map(async id=>{
    const path='assets/fantasy/'+id;
    const [asset,map]=await Promise.all([loader.loadAsync(path+'.glb?v=tail2'),tex.loadAsync(path+'.jpg')]);
    map.flipY=false; map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
    const geometry=asset.scene.children[0].geometry;
    geometry.setAttribute('skinIndex',geometry.attributes._rig);
    geometry.setAttribute('skinWeight',geometry.attributes._blend);
    if(id.startsWith('Elf_'))sculptElf(geometry,id==='Elf_Female');
    geometry.computeVertexNormals();
    kit.set(id,{geometry,map});
  }));
}

/** Will this race be drawn by a fitted model (clothes sewn on), leaving the class body hidden? */
export const isFitted=race=>!!variants[race] && kit.has(variants[race][0]);
/** Sew one outfit ahead of time (cached), so dressing an archer later does not stall a frame. */
export function prepareOutfit(race,skin,outfit){
  const look=fittedLook(race,skin),forms=variants[look.race],id=forms[look.skin%forms.length],asset=kit.get(id);
  if(asset && armor.has(outfit))outfitOf(id,armor.get(outfit),asset.geometry);
}

const cloth = {
  Ranger:0x205953, Rogue:0x45274e, Warrior:0x792f28, Wizard:0x27396d, Monk:0x9a552b, Cleric:0xd3c39a
};

// Stylized clothes (wardrobe.js): [main, shirt, trousers, leather] per class.
const sets = {
  Ranger:[0x1f8a4c,0xf0dcae,0x5a4632,0x8a5228], Rogue:[0x8a3cae,0x39324f,0x2e2a40,0x5a3a3c],
  Thornveil:[0x208153,0xbadc74,0x252f26,0x573728],
  Frostguard:[0x347497,0x69dcff,0x1b2543,0x232542],
  Suncrest:[0xfff1cf,0xad2523,0x352337,0x4c2730],
  Voidweave:[0x6226ae,0xfc73ff,0x191229,0x21132e],
  Emberfang:[0xbc102a,0xff5522,0x191623,0x341c21],
  Duskwing:[0x203568,0x12c5cb,0x171731,0x291b32],
  Aurora:[0x17c297,0xa2fff2,0x0d3849,0x073b50],
  Astral:[0x5650d2,0x8ad8ff,0x18132e,0x231a48],
  Sovereign:[0x9e1434,0xa81b34,0x1e1424,0x330e25],
  Warrior:[0xd23a2a,0xe9d3a4,0x4a3a3a,0x7c4426], Wizard:[0x2f5be0,0xf2e6c4,0x2c3566,0x7a4a2c],
  Monk:[0xf08a1d,0xf6e7c2,0x7a3b22,0x8c4a22], Cleric:[0xf4ead2,0x2d7fc4,0x6a5a4c,0x9a6232]
};
const armor=new Map(armorNames.map(name=>[name.toLowerCase(),name]));
const isArmor=char=>armor.has(char?.toLowerCase());
const dressed=new Map();
function outfitOf(id,char,geometry,helmet=false){
  const showHelmet=!id.startsWith('Elf_')||helmet;
  const cut=sets[char]?char:'Ranger',key=id+':'+cut+':'+showHelmet;
  if(!dressed.has(key))dressed.set(key,dress(geometry,cut,id,showHelmet));
  return dressed.get(key);
}
function painted(map,palette,char){
  const m=new T.MeshStandardMaterial({map,roughness:.8}),set=sets[char]||sets.Ranger,C=x=>new T.Color(x);
  m.name='FantasyCloth';
  const dye=C(palette?.primary||set[0]),leather=C(palette?.secondary||set[3]),gold=C(palette?.trim||0xf2b63c);
  const tints=[dye,dye.clone().multiplyScalar(.5).lerp(C(0x1c1a3a),.22),leather,gold,C(set[1]),C(set[2]),C(0xb9c6d8),C(0xf4f1e6)];
  if(isArmor(char))tints[6]=C(palette.metal);
  tints.push(C(palette?.gem || set[1]));
  m.onBeforeCompile=s=>{
    s.uniforms.tints={value:tints};
    s.vertexShader='attribute float _panel,_shade; varying vec2 sewn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsewn=vec2(_panel,_shade);');
    s.fragmentShader='varying vec2 sewn; uniform vec3 tints[9];\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      int slot=int(sewn.x+.5)-10;
      if(slot>=0){ // shade runs towards a cooler, richer version of the colour, not towards black
        vec3 c=tints[slot]; float k=sewn.y;
        diffuseColor.rgb=k<1.?c*mix(vec3(.15,.11,.17),vec3(1.),k):c*k+vec3(.035)*(k-1.);
      }else if(sewn.x>2.5){
        // The lock UVs run across and along the hair. Sample the active
        // tone's hair swatch, then comb fine strands along the surface.
        vec3 swatch=texture2D(map,vec2(.221,.985)).rgb;
        float t=vMapUv.y;
        float u=vMapUv.x+.035*sin(6.*t+vMapUv.x*2.);
        float strands=(.09*sin(31.4*u)+.065*sin(56.5*u+2.*t)+.05*sin(100.5*u));
        strands*=1.-smoothstep(.016,.095,fwidth(u));
        float gleam=pow(max(0.,cos(t*8.-2.9+.55*sin(4.*u))),8.);
        float k=sewn.y*(.87+strands+.07*cos(12.56*u)+.24*gleam);
        vec3 base=mix(swatch,vec3(dot(swatch,vec3(.3,.6,.1))),.13);
        diffuseColor.rgb=base*k*mix(vec3(.54,.28,.29),vec3(1.,.98,.99),smoothstep(.07,.95,k))
          +vec3(.052,.042,.035)*gleam*sewn.y;
      }else{ // skin and hair: lifted and a little richer, to sit with the painted cloth
        vec3 c=pow(diffuseColor.rgb,vec3(.84)); float g=dot(c,vec3(.3,.59,.11));
        diffuseColor.rgb=max(vec3(0.),mix(vec3(g),c,1.14))*1.06*sewn.y;
        if(sewn.x>1.5){
          // The Elf eye island is shared by both sides of the face.
          vec2 iris=(vMapUv-vec2(.874,.625))*38.;
          float radius=length(iris);
          vec3 teal=mix(vec3(.005,.26,.34),vec3(.05,.92,.76),smoothstep(-.6,.65,iris.y));
          teal*=smoothstep(.28,.42,radius)*(1.-smoothstep(.71,.96,radius));
          teal+=1.3*(1.-smoothstep(.10,.23,length(iris-vec2(.21,-.22))));
          diffuseColor.rgb=mix(diffuseColor.rgb,teal,1.-smoothstep(.94,1.06,radius));
        }
      }`).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      if(slot==3||slot==6)roughnessFactor=.34; else if(slot==2)roughnessFactor=.58;`).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      if(slot==3||slot==6)metalnessFactor=.35;`).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      if(slot==3 || slot==6 || slot==8){
        // Two bands of reflected sky keep the bevels readable in shadow.
        vec3 viewDir=normalize(vViewPosition);
        float edge=pow(1.-clamp(dot(normal,viewDir),0.,1.),3.);
        float sky=dot(reflect(-viewDir,normal),vec3(.36,.91,.19));
        float shine=smoothstep(.63,.94,sky)+.45*smoothstep(.80,.99,-sky);
        vec3 tint=tints[slot];
        totalEmissiveRadiance+=(.28*shine+.36*edge)*(tint+vec3(.062,.09,.16));
        if(slot==8)totalEmissiveRadiance+=tint*sewn.y*.83+vec3(.48)*shine;
      }`);
  };
  m.customProgramCacheKey=()=>'painted-cloth';
  return m;
}

function costume(map,palette,char) {
  if(STYLIZED || isArmor(char))return painted(map,palette,char);
  const m=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.8});
  m.name='FantasyCloth';
  const dye=new T.Color(palette?.primary || cloth[char]),leather=new T.Color(palette?.secondary || 0x55362b);
  const gold=new T.Color(palette?.trim || 0xd6a55b);
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{dye:{value:dye},hideColor:{value:leather},braid:{value:gold}});
    s.vertexShader='attribute float _panel; varying vec4 tailoring;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      tailoring=vec4(position,_panel);
    `);
    s.fragmentShader='varying vec4 tailoring; uniform vec3 dye, hideColor, braid;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 p=tailoring.xyz;
      float h=p.y, x=abs(p.x), panel=tailoring.w;
      vec3 dark=hideColor*.34+vec3(.008,.009,.014);
      vec3 fabric=dye;
      if(panel<.5 && h<205.){
        // Full tunic, diagonal leather baldric, leggings, boots and cuffs.
        if(h<123.) fabric=h<50.?hideColor*.67:dark;
        if(h<54. && h>49.)fabric=hideColor;
        if(h>123. && x<38.){
          float strap=abs(p.x-.72*(h-167.));
          if(strap<5.5) fabric=strap>4.7?braid:hideColor;
          if(abs(strap-2.5)<.5 && mod(h,6.)<1.)fabric=braid;
        }
        if(x>41. && h>130.) fabric=x>108.?dark:x>74.?hideColor:dye*.66;
        if(x>41. && (abs(x-77.)<1.6 || abs(x-106.)<1.5))fabric=braid;
        diffuseColor.rgb=fabric;
      }else if(panel>1.5){
        if(panel>7.5)fabric=dark*.65;
        else if(panel>6.5)fabric=hideColor*.63;
        else if(panel<2.5)fabric=dye*(.78+.13*cos(h*.75));
        else if(panel<3.5 || panel>5.5)fabric=braid;
        else if(panel<4.5)fabric=(x<7. && p.z>0. && (x>5. || abs(h-141.)>4.))?braid:hideColor;
        else fabric=(abs(x-11.)<1. && p.z>0.)?braid:dye*.72;
        diffuseColor.rgb=fabric;
      }
      if(panel>1.5 || (panel<.5 && h<205.)){
        float thread=sin(8.*p.y)*sin(6.*(p.x+p.z));
        diffuseColor.rgb*=.93+.07*thread+.06*cos(p.x*1.14+p.y*.48);
      }
    `);
  };
  return m;
}

export function fitFantasy(model,race,variant,palette,char){
  const u=model.userData, old=u.fitted;
  const look=fittedLook(race,variant);
  const forms=variants[look.race],id=forms[look.skin%forms.length],tone=1+Math.floor(look.skin/forms.length);
  const asset=kit.get(id);
  if(old){
    old.tail?.dispose();old.mesh.removeFromParent();old.mesh.material.dispose();
    for(const m of old.hidden)m.visible=true;
    u.archer.skin=old.skin;u.fitted=null;
  }
  if(!asset || !u.archer)return false;
  const skin=u.archer.skin, rig=skin.find(m=>m.skeleton.bones[7]?.name==='Head');
  if(!rig)return false;
  const hidden=[];
  model.traverse(o=>{
    if(o.visible && o.isMesh && (o.isSkinnedMesh || o.parent?.name==='Head' || /Shoelace|ShoulderPad|Guard|Belt|Pouch/.test(o.name)) && o.name!=='Ranger_Bow'){
      o.visible=false;hidden.push(o);
    }
  });
  char=armor.get(u.outfit)||char;
  const mesh=new T.SkinnedMesh((STYLIZED || isArmor(char))?outfitOf(id,char,asset.geometry,u.helmet):asset.geometry,costume(asset.map,palette,char));
  mesh.name=id;mesh.castShadow=true;mesh.frustumCulled=false;
  const tail=look.race==='dragonborn'?addTail(rig,id.endsWith('Female')):null;
  mesh.bind(tail?.skeleton||rig.skeleton,new T.Matrix4());
  const ready=tone>1?loadColor(id,tone).then(map=>{if(map && u.fitted?.mesh===mesh)mesh.material.map=map;}):null;
  if(id.startsWith('Elf_') && !(u.helmet && isArmor(char)))attachHair(mesh,u.hair,id==='Elf_Female');
  rig.parent.add(mesh);
  u.fitted={mesh,hidden,skin,tail,ready};u.archer.skin=[mesh];
  model.scale.setScalar(race==='orc'?1.12:1.09);
  return true;
}
