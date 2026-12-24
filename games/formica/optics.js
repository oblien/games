import * as T from 'three';
import {ShaderPass} from './vendor/addons/postprocessing/ShaderPass.js';

// A light-space canopy shared between the light shafts and the receiving surfaces.
export const sunshine = new T.Vector3(-.42,.54,-1).normalize();
const canopy = `
uniform sampler2D leaves;
uniform vec3 sunDir;
float apertureAt(vec3 p){
 vec2 xy=p.xz-p.y*sunDir.xz/sunDir.y;
 return texture2D(leaves,xy*.054).r;
}`;

export function lightField(random){
 const c=document.createElement('canvas');c.width=c.height=512;
 const ctx=c.getContext('2d');
 ctx.fillStyle='#363636';ctx.fillRect(0,0,512,512);
 // Broken patches of skylight, wrapped across the tile.
 for(let i=0;i<235;i++){
  const x=random()*512,y=random()*512,r=2+random()**3*47,a=random()*6;
  for(const u of [-512,0,512])for(const v of [-512,0,512]){
   ctx.save();ctx.translate(x+u,y+v);ctx.rotate(a);ctx.scale(1,.58);
   const g=ctx.createRadialGradient(0,0,0,0,0,r);
   g.addColorStop(0,'#ffffffed');g.addColorStop(.58,'#ffffffc0');g.addColorStop(1,'#fff0');
   ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
  }
 }
 const map=new T.CanvasTexture(c);
 map.wrapS=map.wrapT=T.RepeatWrapping;
 return {leaves:{value:map},sunDir:{value:sunshine}};
}

export function dapple(material,field,translucent=false){
 const prior=material.onBeforeCompile, name=material.customProgramCacheKey();
 material.onBeforeCompile=(s,r)=>{
  prior.call(material,s,r);
  Object.assign(s.uniforms,field);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 leafPosition;')
   .replace('#include <project_vertex>',`#include <project_vertex>
   vec4 obj=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    obj=instanceMatrix*obj;
   #endif
   leafPosition=(modelMatrix*obj).xyz;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 leafPosition;\n'+canopy)
   .replace('#include <opaque_fragment>',`
   float patchLight=apertureAt(leafPosition);
   outgoingLight*=.55+.60*patchLight;
   `+(translucent?`
   vec3 viewSun=mat3(viewMatrix)*sunDir;
   float behind=max(0.,dot(-normalize(vViewPosition),viewSun));
   float back=max(0.,dot(-normal,viewSun));
   outgoingLight+=diffuseColor.rgb*vec3(2.4,1.75,.44)*patchLight*back*(.45+1.8*behind*behind);
   `:'')+'#include <opaque_fragment>');
 };
 material.customProgramCacheKey=()=>name+'-dapple-'+translucent;
}

const lens=`
varying vec2 vUv;
uniform sampler2D tDiffuse,tDepth;
uniform vec2 resolution;
uniform float focus,aperture,below,ultra;
uniform mat4 rays;
uniform vec3 origin;
`+canopy+`
float linearDepth(vec2 uv){
 float d=texture2D(tDepth,uv).r;
 return .025*150./(150.-d*(150.-.025));
}
void main(){
 vec2 px=1./resolution;
 float z=linearDepth(vUv);
 vec3 rgb=texture2D(tDiffuse,vUv).rgb;
 // Thin circle of confusion around the interaction band. Avoid foreground bleeding.
 float coc=smoothstep(.29,1.5,abs(z-focus)/min(z,focus));
 float radius=(.62+coc*aperture)*clamp(resolution.y/850.,.75,2.);
 float occ=0.,weight=2.5;
 vec3 sum=rgb*weight;
 vec2 dir=vec2(.97,.24);
 float samples=ultra>.5?24.:13.;
 for(int j=0;j<24;j++){
  if(float(j)>=samples)break;
  dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  float disc=sqrt((float(j)+.5)/samples);
  vec2 uv=vUv+dir*px*radius*disc;
  float dz=linearDepth(uv)-z;
  vec3 c=texture2D(tDiffuse,uv).rgb;
  float w=(1.-smoothstep(.035,.19,abs(dz)/max(z,.15))*(1.-.90*smoothstep(focus*1.22,focus*2.4,min(z,z+dz))))*(1.+coc*min(1.55,dot(c,vec3(.3,.5,.2))));
  sum+=c*w;weight+=w;
  if(j<9){
   float reach=clamp(.015*resolution.y/max(z,.5),3.,22.)*(.28+disc);
   float d=z-linearDepth(vUv+dir*px*reach);
   occ+=smoothstep(.004,.038,d)*(1.-smoothstep(.075,.30,d));
  }
 }
 vec3 col=mix(rgb,sum/weight,.32+.68*coc)*(1.-min(.46,occ*.088));
 vec3 viewRay=(rays*vec4(vUv*2.-1.,1.,1.)).xyz;
 vec3 ray=normalize(viewRay);
 float travel=min(length(viewRay)*z,32.);
 if(below<.5){
  float alignment=max(dot(ray,sunDir),0.);
  float forward=pow(alignment,9.);
  // Integrate illuminated mist only as far as the nearest opaque surface.
  float light=0.,steps=ultra>.5?20.:10.;
  float jitter=.3+.4*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for(int i=0;i<20;i++){
   if(float(i)>=steps)break;
   float dist=(float(i)+jitter)*min(travel,17.)/steps;
   vec3 pt=origin+ray*dist;
   light+=smoothstep(.32,.94,apertureAt(pt))*smoothstep(-.04,.72,pt.y);
  }
  float mist=(1.-exp(-travel*.17))*light/steps;
  col+=vec3(1.,.666,.286)*(mist*(.12+1.20*forward)+smoothstep(1.4,9.,travel)*(.36*pow(alignment,65.)+6.*pow(alignment,1450.)));
  col=mix(vec3(dot(col,vec3(.24,.64,.12))),col,.89);
  col*=vec3(1.04,.99,.96);
 }else{
  col+=vec3(.030,.038,.046)*smoothstep(1.6,15.,travel);
 }
 col*=1.-.23*dot(vUv-.5,vUv-.5);
 gl_FragColor=vec4(col,1.);
}`;
export class MacroPass extends ShaderPass{
 constructor(camera,field){
  super({uniforms:{...field,tDiffuse:{value:null},tDepth:{value:null},resolution:{value:new T.Vector2(1,1)},focus:{value:1.8},aperture:{value:4},below:{value:0},ultra:{value:0},rays:{value:new T.Matrix4()},origin:{value:new T.Vector3()}},
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:lens});
  this.camera3D=camera;
 }
 render(renderer,write,read,dt,mask){
  const u=this.uniforms,cam=this.camera3D;
  u.tDepth.value=read.depthTexture;u.resolution.value.set(read.width,read.height);
  u.rays.value.extractRotation(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
  u.origin.value.copy(cam.position);
  super.render(renderer,write,read,dt,mask);
 }
}
