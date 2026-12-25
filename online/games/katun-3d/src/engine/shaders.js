// All GLSL of the painted look.
// Changed for the online game: light and season colours are uniforms, the road is a polyline, water shallows come from the
// pigment, up to six fires light the ground, and rigs (many parts in one draw, see actors/rig-batch.js) are supported.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { FINISH } from './kit.js';
import { MASK_SPAN } from './mask.js';
import { LAND, TREAD } from '../world/field.js';

export const WASH_GLSL = `
uniform sampler2D wash;
vec4 groundWash(vec2 p){
  return texture2D(wash,p/${MASK_SPAN}.+.5);
}
`;

export const PAINT_GLSL = `
uniform sampler2D relief;
varying float surface;
varying vec3 objectPoint;
vec4 paint(vec2 uv){ return texture2D(relief,uv); }
bool isSurface(float f){return abs(surface-f)<.25;}
vec3 materialPaint(vec3 base, inout vec3 normal, out float roughness, out float metal, out float glow) {
  roughness=.78; metal=0.; glow=0.;
  vec3 p=objectPoint;
  vec3 a=abs(normal);
  vec2 uv=a.y>max(a.x,a.z) ? p.xz : (a.z>a.x ? p.xy : p.zy);
  float strength=.135;
  float contrast=.25;
  #ifdef ACTOR
    uv=vec2(p.x+p.z*.67,p.y-p.z*.47)*3.6;
    strength=.068;
    contrast=.091;
    roughness=.68;
    if(isSurface(${FINISH.fleece}.)){
      strength=.19; contrast=.18; roughness=.96;
    }
  #endif
  #if defined(STONE) || defined(WOODLAND)
    if (surface>${FINISH.plank - 0.5} && surface<${FINISH.crossbeam + 0.5}) {
      bool post=isSurface(${FINISH.post}.);
      bool crossbeam=isSurface(${FINISH.crossbeam}.);
      float u=post?p.y:(crossbeam?p.z:p.x);
      float v=post?p.x+p.z:p.y+(crossbeam?p.x:p.z);
      vec4 burl=paint(vec2(u*.22,v*.51));
      float grainV=v*1.87+burl.r*.097;
      uv=vec2(u*.19,grainV);
      vec4 streak=paint(uv);
      float line=sin(grainV*65.+streak.r*4.+burl.r*3.);
      float filterWidth=1.-smoothstep(.007,.054,fwidth(grainV));
      base*=.93+.18*burl.r-filterWidth*.16*smoothstep(.55,1.,line);
      roughness=.61+.18*burl.r;
      contrast=.43; strength=.21;
    } else if(isSurface(${FINISH.limestone}.)){
      uv*=.86; roughness=.91; contrast=.46; strength=.38;
      float seam=abs(paint(uv*.47).r-.52);
      base*=.96+.10*smoothstep(.003,.03,seam);
    } else if(isSurface(${FINISH.tile}.)){
      uv=vec2(p.y*.93,p.z*.86+p.x*.1);
      roughness=.66; contrast=.32; strength=.19;
    } else if(isSurface(${FINISH.iron}.)){
      metal=.68; roughness=.35; contrast=.45; strength=.18;
    } else if(isSurface(${FINISH.lamp}.)){
      glow=1.;roughness=.26;
    } else if(isSurface(${FINISH.embers}.)){
      glow=.78+.21*sin(11.*elapsed+p.x*10.+p.z*7.+sin(elapsed*4.3));
    } else if(isSurface(${FINISH.needles}.)){
      uv=vec2(p.x+p.z*.79,p.y+p.z*.18)*.53;
      strength=.31;contrast=.52;roughness=.94;
      base*=.90+.19*smoothstep(-.5,.75,normal.y);
    } else if(isSurface(${FINISH.karst}.)){
      uv=vec2(p.x+.57*p.z,p.y-.49*p.z)*.64;
      vec4 lichen=paint(uv);
      float ledge=smoothstep(.15,.89,normal.y);
      float seam=fract(p.y*3.6+p.x*.54+p.z*.42+lichen.r*.37);
      float ice=smoothstep(.69,.87,base.b);
      base*=.9+.139*smoothstep(.01,.18,seam);
      base=mix(base,base*vec3(.59,.87,.47),smoothstep(.54,.74,lichen.r)*ledge*(1.-ice));
      strength=.43;contrast=.51;roughness=.91;
    }
  #endif
  #ifdef EARTH
    uv=p.xz*.34;
    contrast=.31;strength=.162;roughness=.96;
  #endif
  #ifdef LEAF
    uv=p.xz*.93+p.y*.47;
    strength=.18;contrast=.29;
  #endif
  #ifdef MOUNTAIN
    uv=(p.xz+vec2(.43,-.37)*p.y)*.058;
    strength=.48;contrast=.5;
  #endif
  vec4 brush=paint(uv)-.5;
  float cut=brush.r+brush.a*.86;
  base*=1.+contrast*cut;
  roughness=clamp(roughness+.12*cut,.2,1.);
  // Perturb only the tangent plane. Keeping the derivatives in the local
  // surface frame prevents lighting from jumping at grazing angles.
  vec3 ridge=vec3(brush.g,brush.b*.45,brush.b);
  if(a.y<.61)ridge=vec3(brush.g,brush.b,brush.g*.83);
  normal=normalize(normal+strength*(ridge-normal*dot(normal,ridge)));
  return base;
}

// Cook-Torrance reflection with a GGX distribution and Schlick Fresnel.
// Pigments are display colours. Square them for the linear-light calculation.
vec3 sunlight(vec3 dye,vec3 n,vec3 eye,float rough,float metal,float lit) {
  vec3 halfWay=normalize(lightDir+eye);
  float nl=max(0.,dot(n,lightDir));
  float nv=max(.03,dot(n,eye));
  float nh=max(0.,dot(n,halfWay));
  float vh=max(.0,dot(eye,halfWay));
  float alpha=rough*rough;
  float a2=alpha*alpha;
  float denom=1.+nh*nh*(a2-1.);
  float D=a2/(3.14159265*denom*denom);
  float k=(rough+1.)*(rough+1.)*.125;
  float visibility=.25/(mix(nv,1.,k)*mix(nl,1.,k));
  vec3 albedo=dye*dye;
  vec3 f0=mix(vec3(.035),albedo,metal);
  vec3 fresnel=mix(f0,vec3(1.),pow(max(0.,1.-vh),5.));
  vec3 spec=D*visibility*fresnel*3.14159265;
  float sky=clamp(.5+.5*n.y,0.,1.);
  vec3 indirect=mix(bounceColor,skyColor,sky);
  vec3 key=mix(keyColor,vec3(.78,.84,.99)*.9,overcast);
  float light=lit*(1.-overcast*.5);
  vec3 diffuse=albedo*(1.-.76*metal);
  vec3 color=diffuse*(indirect+key*light*nl)+key*light*min(spec,vec3(1.1))*nl;
  color+=mix(vec3(.007,.003,.002),vec3(.004,.013,.026),sky)*(1.-nl*light);
  vec3 reflected=reflect(-eye,n);
  color+=f0*(.05+.72*metal)*(.6+.4*reflected.y)*vec3(1.,1.08,1.26);
  float rim=pow(1.-min(nv,1.),2.45);
  color+=rim*(.025+light*smoothstep(-.23,.8,dot(n,sunDir))*.38)*vec3(1.,.79,.437);
  #ifdef ACTOR
    color+=albedo*vec3(.157,.095,.07)+rim*vec3(.043,.091,.14);
  #endif
  // A soft shoulder keeps the cream wool, foam and snow from clipping.
  color=max(color,vec3(.0001));
  vec3 high=max(color-.69,vec3(0.));
  return sqrt(min(color,vec3(.69))+.34*high/(high+.34));
}
`;

export const SCATTER_FRAG = `
varying vec2 tex;
uniform mat4 orientation,unproject,lightSpace;
uniform highp sampler2DShadow shadowMap3D;
uniform sampler2D relief,sceneColor,sceneDepth;
uniform vec2 stepPixel;
uniform float elapsed,cloud,dusk;
uniform vec3 lightDir;
void main() {
  vec4 clip=vec4(tex*2.-1.,texture2D(sceneDepth,tex).r*2.-1.,1.);
  vec4 local=unproject*clip;
  vec3 ray=mat3(orientation)*(local.xyz/local.w);
  float d=length(ray);
  vec3 dir=ray/max(d,.001);
  vec3 end=cameraPosition+ray;
  float reach=min(d,11.);
  vec3 origin=(lightSpace*vec4(end,1.)).xyz*.5+.5;
  vec3 stride=(mat3(lightSpace)*dir)*(.5*reach);
  float shafts=0.;
  for(int j=0;j<12;j++) {
    float t=(float(j)+.5)/12.;
    vec3 uv=origin-stride*t;
    float bound=max(abs(uv.x-.5),abs(uv.y-.5));
    vec3 p=end-dir*t*reach;
    float low=1.-smoothstep(1.8,10.4,p.y);
    float lit=texture(shadowMap3D,uv);
    vec2 aperture=p.xz-lightDir.xz*(p.y/lightDir.y);
    float veil=texture2D(relief,aperture*vec2(.053,.027)+vec2(elapsed*.0034,0.)).r;
    shafts+=lit*low*smoothstep(.311,.728,veil)*(1.-smoothstep(.43,.50,bound));
  }
  shafts*=.08333333*(1.-.91*cloud)*(1.-dusk)*smoothstep(.6,7.,d);
  float glow=0.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) {
    vec2 q=tex+vec2(float(x),float(y))*stepPixel*1.49;
    glow+=1.-texture2D(sceneColor,q).a;
  }
  gl_FragColor=vec4(glow/9.,shafts,0.,1.);
}
`;

export const FOG_RANGE = 0.76;

/** Vertex attributes and helpers of a rig batch: every vertex belongs to one part, every instance owns one row of rigMap.
 * Row: three texels per part (rows of its 3x4 matrix), then one texel per dye. */
export const RIG_GLSL = `
#ifdef RIG
attribute float part,dye,slot;
uniform highp sampler2D rigMap;
uniform float rigParts;
mat4 bone(){
  ivec2 t=ivec2(int(part+.5)*3,int(slot+.5));
  vec4 a=texelFetch(rigMap,t,0),b=texelFetch(rigMap,t+ivec2(1,0),0),c=texelFetch(rigMap,t+ivec2(2,0),0);
  return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);
}
/* Dyed parts are modelled in greys. 0x808080 shows the pure dye. */
vec3 dyed(vec3 own){
  if(dye<.5) return own;
  return min(vec3(1.),texelFetch(rigMap,ivec2(int(rigParts+.5)*3+int(dye-.5),int(slot+.5)),0).rgb*own.g*2.);
}
#endif
`;
/** Shadow pass of a rig batch */
export const RIG_DEPTH_VERT = RIG_GLSL + `
void main(){ gl_Position=projectionMatrix*viewMatrix*(bone()*vec4(position,1.)); }
`;
export const RIG_DEPTH_FRAG = 'void main(){ gl_FragColor=vec4(1.); }';
export const GRAIN_GLSL = `
uniform sampler2D paper;
float grain(vec2 p){return texture2D(paper,p/256.0).r;}
float noise(vec2 p){
 vec2 uv=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
 return mix(mix(grain(uv),grain(uv+vec2(1.,0.)),f.x),mix(grain(uv+vec2(0.,1.)),grain(uv+1.),f.x),f.y);
}
`;


/** What grows, flows or is trodden down reads these: see world/field.js */
export const LAND_GLSL = `
uniform highp sampler2D landMap;   // height, grass, flowers, mix of the two ground colours
uniform sampler2D treadMap;        // where somebody just walked
uniform vec3 clover[3];            // x, z, radius
uniform vec4 wind;                 // x of the gust front, its strength, push, free
uniform vec4 rings[4];             // shouts: x, z, radius, strength
uniform float breeze,cloverOn;
vec4 landAt(vec2 p){ return texture2D(landMap,(p-vec2(${LAND.x0}.,${LAND.z0}.))/vec2(${LAND.width}.,${LAND.depth}.)); }
float treadAt(vec2 p){ vec2 q=(p-vec2(${TREAD.x0}.,${TREAD.z0}.))/vec2(${TREAD.width}.,${TREAD.depth}.); return any(greaterThan(abs(q-.5),vec2(.498)))?0.:texture2D(treadMap,q).r; }
float cloverAt(vec2 p){ float c=0.; for(int i=0;i<3;i++) c=max(c,1.-smoothstep(clover[i].z-.7,clover[i].z+.25,length(p-clover[i].xy))); return c; }
/* How far the air pushes something one metre tall: metres to the east and south */
vec2 blow(vec2 at){
  float swell=.5+.5*sin(at.x*.42-elapsed*2.1+1.7*sin(at.y*.21+elapsed*.33));
  float flutter=sin(at.x*2.7+at.y*3.1+elapsed*4.7);
  float front=(at.x-wind.x)/4.;
  vec2 d=vec2(1.,.16)*((.05+.2*breeze)*swell*swell+.035*(.5+breeze)*flutter+wind.y*exp(-front*front)+wind.z*.6);
  for(int i=0;i<4;i++){ vec2 r=at-rings[i].xy; float l=length(r),q=(l-rings[i].z)/.8; d+=r/max(l,.3)*rings[i].w*exp(-q*q); }
  return d;
}
`;

export const WORLD_VERT = `
attribute vec3 pigment;
attribute float finishId;
${RIG_GLSL}
varying float surface;
varying vec3 objectPoint;
varying vec3 hue,world,softNormal;
#if defined(SMOKE) || defined(CONTACT)
 varying vec3 local;
#endif
varying vec4 sundial;
uniform mat4 lightSpace;
uniform float elapsed,planningRange;
${LAND_GLSL}
#if defined(SCATTER) || defined(CROP)
 attribute vec4 seat;
 varying vec2 root;         // where this blade stands
 uniform vec4 patchBox;     // the strip of grass around the camera: middle x, z and size x, z
 uniform vec4 sprout;       // density, size, height, -
 uniform vec3 petals[4];
#endif
#ifdef CROP
 uniform sampler2D mownMap;
 uniform vec4 crop;         // height, gold
#endif
#ifdef STREAM
 uniform float waterY,flood;
#endif
void main() {
  vec4 p=vec4(position,1.);
  objectPoint=position;
  #ifdef STONE
    if (abs(finishId-${FINISH.embers}.)<.25) {
      float h=smoothstep(.3,1.72,p.y);
      float phase=p.x*8.1+p.z*6.4+elapsed*8.72;
      p.x+=h*(.181*sin(phase)+.13*sin(3.47*elapsed));
      p.y+=h*(.29*sin(phase*.69)+.095*sin(elapsed*19.51));
      p.z+=h*.11*cos(phase*.9);
    }
  #endif
  surface=finishId;
  hue=pigment;
  #if defined(SMOKE) || defined(CONTACT)
    local=position;
  #endif
  vec3 norm=normal;
  #ifdef RIG
    mat4 joint=bone();
    p=joint*p;
    mat3 m=mat3(joint);
    norm=m*(norm/max(vec3(.000001),vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
    hue=dyed(pigment);
  #endif
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    mat3 m=mat3(instanceMatrix);
    norm=m*(norm/max(vec3(.000001),vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  #endif
  #if defined(WOODLAND) && defined(USE_INSTANCING)
    vec2 foot=vec2(instanceMatrix[3].x,instanceMatrix[3].z);
    float up=max(0.,p.y-instanceMatrix[3].y);
    p.xz+=blow(foot)*up*up*.011;
    // no two trees have quite the same colour
    float own=fract(sin(dot(foot,vec2(12.99,78.23)))*4375.5);
    if(abs(finishId-${FINISH.leaves}.)<.25) hue=vec3(fract(hue.r*.4+own),hue.g*(.86+.28*own),hue.b);
    else hue*=.84+.3*own;
  #endif
  #ifdef SCATTER
    vec2 span=patchBox.zw;
    root=patchBox.xy+(fract(seat.xy-patchBox.xy/span+.5)-.5)*span;
    vec4 soil=landAt(root);
    float lush=cloverAt(root)*cloverOn;
    vec2 rim=abs(root-patchBox.xy)/span;
    float dice=fract(seat.z*17.3+seat.w*3.1);
    float size=sprout.y*(.62+.66*dice)*(1.-smoothstep(.43,.5,max(rim.x,rim.y)));
    #ifdef FLOWER
      float room=soil.g>.12?max(soil.b*sprout.x,lush*.62):0.;
      vec3 petal=petals[int(fract(seat.z*97.+soil.b)*3.99)];
      petal=mix(petal,dice<.55?vec3(.96,.95,.9):vec3(.86,.42,.6),step(.3,lush));
      hue=finishId>13.5?petal*(.55+.9*pigment.g):vec3(soil.a,pigment.g,pigment.b);
    #else
      float room=soil.g*sprout.x*(1.+.5*lush);
      size*=.72+.45*soil.g+.25*lush;
      hue=vec3(mix(soil.a,1.,lush*.8),pigment.g*(.84+.32*fract(seat.z*31.7)),pigment.b);
    #endif
    float a=seat.w*6.2831853,ca=cos(a),sa=sin(a),pressed=treadAt(root);
    p.xyz=vec3(p.x*ca+p.z*sa,p.y*sprout.z,p.z*ca-p.x*sa)*size;
    p.xz*=1.+.45*pressed;
    p.y*=1.-.74*pressed;
    float tall=max(0.,p.y);
    vec2 air=blow(root);
    float lean=length(air);
    p.xz+=root+air*tall;
    p.y+=soil.r-.02-lean*tall*.32;
    hue.b+=pigment.b*min(.5,lean*.5);
    if(seat.z>=room||size<.05) p.xyz=vec3(root.x,-90.,root.y);
    norm=normalize(vec3(air.x*.35+.12*sin(a),1.,air.y*.35+.2));
  #endif
  #ifdef CROP
    root=seat.xy;
    vec4 soil=landAt(root);
    int cell=int(seat.z+.5);
    float cut=texelFetch(mownMap,ivec2(cell%32,cell/32),0).r,dice=fract(seat.w*5.7),pressed=treadAt(root)*(1.-cut);
    float grown=crop.x*(.76+.44*dice);
    float a=seat.w*6.2831853,ca=cos(a),sa=sin(a),wide=mix(.62+.42*grown,.8,cut)*(1.+.7*pressed);
    p.xyz=vec3((p.x*ca+p.z*sa)*wide,p.y*mix(grown*(1.-.5*pressed),.13+.07*dice,cut),(p.z*ca-p.x*sa)*wide);
    float tall=max(0.,p.y);
    vec2 air=blow(root);
    p.xz+=root+air*tall*.85;
    p.y+=soil.r-.02-length(air)*tall*.28;
    hue=vec3(mix(soil.a,.1,cut),pigment.g*(.86+.28*fract(seat.w*31.7))*mix(1.,1.25,cut*(1.-pigment.b)),pigment.b*(1.+.8*length(air)));
    if(grown<.05) p.xyz=vec3(root.x,-90.,root.y);
    norm=normalize(vec3(air.x*.35+.1*sin(a),1.,air.y*.35+.22));
  #endif
  // normalMatrix is inverse-transpose in view space. Return to world space so
  // tapered sleeves and legs stay round as the rig stretches between joints.
  vec3 wn=(vec4(normalMatrix*norm,0.)*viewMatrix).xyz;
  softNormal=wn*inversesqrt(max(1.e-10,dot(wn,wn)));
  p=modelMatrix*p;
  #ifdef WOODLAND
    // Looking across the board from low altitude can put a distant fir
    // between the camera and the farm. Only recede the near camera fringe.
    if(planningRange>1.){
      float toward=-(viewMatrix*p).z/planningRange;
      p.y-=18.*(1.-smoothstep(.15,.52,toward));
    }
  #endif
  #if defined(LEAF) && !defined(SCATTER) && !defined(CROP)
    p.xz+=blow(p.xz)*.16*clamp(p.y*.62+.5,0.,1.);
  #endif
  #ifdef STREAM
    // position: calm water. normal.xz * pigment.g * 4: how far the bank moves out at full flood
    p.xz+=normal.xz*pigment.g*4.*flood;
    if(finishId<1.5){
      float bed=landAt(p.xz).r,lip=smoothstep(.86,1.,pigment.r);
      p.y=mix(max(waterY,bed+.04),min(waterY,bed)-.2,lip);
    } else p.y+=flood*.3;
    p.y+=(.012+.03*flood)*cos(p.z*3.5-elapsed*5.+p.x*2.8)*(1.-pigment.r);
  #endif
  world=p.xyz;
  sundial=lightSpace*p;
  gl_Position=projectionMatrix*viewMatrix*p;
}
`;

export const WORLD_FRAG = `
varying vec3 hue,world,softNormal;
#if defined(SMOKE) || defined(CONTACT)
 varying vec3 local;
#endif
varying vec4 sundial;
uniform highp sampler2DShadow shadowMap3D,movingMap;
uniform mat4 actorsSpace;
uniform vec3 lightDir,sunDir,haze;
uniform vec3 keyColor,skyColor,bounceColor; // light of the season, see world/light.js
uniform vec3 grassA,grassB,grassA0,grassB0; // the two ground colours of this season and of the one before
uniform vec3 foliageA,foliageB;             // the two leaf colours of broadleaf trees
uniform float snow,snow0;                   // 0..1 cover on everything that faces up, now and in the season before
uniform float turnX;                        // the new season has come this far east
uniform float stormX;                       // so has the storm
uniform float wet,flash;                    // rain on the ground, lightning
uniform vec4 fires[6];                      // x, z, radius of the light circle, power 0..1
uniform vec4 peek;                          // own villager and the radius of the window through roofs, 0: none
uniform float shadowTexel,cloud,elapsed,fogFalloff,dusk,planningRange;
float overcast;
${PAINT_GLSL}
${GRAIN_GLSL}
${WASH_GLSL}
#if defined(EARTH) || defined(SCATTER) || defined(CROP)
${LAND_GLSL}
#endif
#if defined(SCATTER) || defined(CROP)
varying vec2 root;
#endif
#ifdef CROP
uniform vec4 crop;
#endif
#ifdef STREAM
uniform float flood,muddy,ice;
#endif
#ifdef EARTH
uniform vec2 road[8];
float roadDistance(vec2 p){
  float d=1.e3;
  for(int i=0;i<7;i++){ vec2 a=road[i],b=road[i+1]-a; d=min(d,length(p-a-b*clamp(dot(p-a,b)/max(1.e-4,dot(b,b)),0.,1.))); }
  return d;
}
#endif
// Linear comparison samplers perform four depth comparisons per tap on
// WebGL 2 hardware. A rotated four-tap kernel softens the static shadows.
float occlusion(vec3 p,float bias){
  if(any(greaterThan(abs(p),vec3(.995)))) return 1.;
  p=p*.5+.5;
  vec2 a=vec2(.79,.36)*shadowTexel;
  vec2 b=vec2(a.y,-a.x);
  float exposed=.25*(texture(shadowMap3D,vec3(p.xy-a,p.z-bias))
    +texture(shadowMap3D,vec3(p.xy+a,p.z-bias))
    +texture(shadowMap3D,vec3(p.xy-b,p.z-bias))
    +texture(shadowMap3D,vec3(p.xy+b,p.z-bias)));
  return mix(1.,exposed,smoothstep(.0,.02,.5-max(abs(p.x-.5),abs(p.y-.5))));
}
void main(){
 vec3 v=world-cameraPosition;
 float dist=length(v);
 v/=max(.0001,dist);
 #ifdef CONTACT
   vec2 q=local.xz*vec2(2.39,1.81);
   float strength=1.-smoothstep(.016,1.,dot(q,q));
   gl_FragColor=vec4(.034,.048,.093,strength*.245);
   return;
 #endif
 #ifdef SMOKE
   float opacity=clamp(-dot(v,softNormal),0.,1.);
   float cloudlet=noise(world.xz*4.+world.y*3.3-vec2(elapsed*.67,0.));
   gl_FragColor=vec4(mix(vec3(.91,.905,.87),vec3(.56,.663,.845),dusk),opacity*opacity*(.265+.42*cloudlet)*hue.g);
   return;
 #endif
 #if (defined(STONE) || defined(WOODLAND)) && !defined(RIG)
   // A window through roofs and trees that hide the own villager
   if(peek.w>0.&&world.y>peek.y+1.2){
     vec3 to=peek.xyz-cameraPosition;
     float far=length(to),along=dot(world-cameraPosition,to)/far;
     if(along<far-1.&&length(world.xz-peek.xz)>1.5){
       float off=length(world-cameraPosition-to*(along/far))*far/max(along,.1);
       float screen=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
       if(screen<.9*(1.-smoothstep(peek.w*.62,peek.w,off))) discard;
     }
   }
 #endif
 vec3 plane=normalize(cross(dFdx(world),dFdy(world)));
 vec3 n=plane;
 if(dot(softNormal,softNormal)>.02){
   vec3 curve=normalize(softNormal);
   #if defined(SCATTER) || defined(CROP)
     n=curve;
   #else
     n=normalize(mix(dot(curve,v)>.12 ? -curve : curve,plane,.07));
   #endif
 }
 float direct=max(0.,dot(n,lightDir));
 float lit=occlusion(sundial.xyz,.000172+shadowTexel*(.24+.78*(1.-direct)));
 vec3 st=(actorsSpace*vec4(world,1.)).xyz*.5+.5;
 if(all(greaterThan(st,vec3(.0)))&&all(lessThan(st,vec3(1.)))){
   float castShade=texture(movingMap,vec3(st.xy,st.z-.00025-.00036*(1.-direct)));
   lit=min(lit,.11+.89*castShade);
 }
 overcast=cloud*smoothstep(-9.,9.,stormX-world.x);
 // The new season comes from the west like a curtain with a torn edge.
 float turned=smoothstep(-1.6,1.6,turnX-world.x+6.*(paint(world.xz*.043).r-.5));
 float white=mix(snow0,snow,turned);
 vec3 greenA=mix(grassA0,grassA,turned),greenB=mix(grassB0,grassB,turned);
 float rough,metal,glow;
 vec3 pigmentColor=hue;
 #ifdef EARTH
   // Ground pigment: r mixes the two season colours, g is brightness (.5 = 1), b is bare earth. surface: rock dust under the cliffs.
   pigmentColor=mix(mix(greenB,greenA,hue.r),mix(vec3(.56,.45,.33),vec3(.62,.6,.54),surface),hue.b)*(.4+1.2*hue.g);
 #else
   if(isSurface(${FINISH.leaves}.)) pigmentColor=mix(foliageA,foliageB,hue.r)*(.35+1.3*hue.g);
   if(isSurface(${FINISH.turf}.)) pigmentColor=mix(greenB,greenA,hue.r)*(.4+1.2*hue.g)+hue.b*vec3(.13,.115,.03)*(1.-white);
   #ifdef CROP
     if(isSurface(${FINISH.ears}.)) pigmentColor=mix(mix(greenB,greenA,.3)*1.12,vec3(.95,.73,.34),crop.y)*(.4+1.2*hue.g);
   #endif
 #endif
 vec3 base=materialPaint(pigmentColor,n,rough,metal,glow);
 #if defined(SCATTER) || defined(CROP)
   base=mix(base,vec3(.8,.87,.93),white*(.6+.35*hue.b));
   rough=.95;
 #elif defined(STONE) || defined(WOODLAND) || defined(LEAF)
   base=mix(base,vec3(.86,.91,.95),white*(1.-glow)*smoothstep(.42,.86,n.y+.12*(paint(world.xz*.31).r-.5)));
   base*=1.-.16*wet*(1.-glow);
 #endif
 vec4 ground=groundWash(world.xz);
 #if defined(EARTH) || defined(SCATTER) || defined(CROP)
   #ifdef EARTH
   vec2 q=world.xz;
   #else
   vec2 q=root;
   #endif
   vec4 grass=paint(q*.117);
   float growth=grass.r*1.17+paint(q*.024).r*.53+grass.a*.47-1.03;
   vec3 grassTone=mix(vec3(.72,.84,.86),vec3(1.045,.993,.83),smoothstep(-.42,.57,growth));
   base*=mix(grassTone,vec3(.985,1.,1.028),white);
   base+=vec3(.04,.024,.01)*smoothstep(.34,.65,growth)*(1.-white);
 #endif
 #ifdef EARTH
   float lush=cloverAt(q)*cloverOn;
   base=mix(base,vec3(.27,.5,.27)*(.75+.5*grass.r)+.16*vec3(.6,.75,.3)*step(.62,paint(q*1.1).r),lush*.86);
   float worn=smoothstep(.054,.47,ground.g+(.59-grass.r)*.12);
   vec3 yard=mix(vec3(.57,.407,.245),vec3(.8,.79,.76),white);
   base=mix(base,yard*(.79+.42*grass.r+.21*(grass.a-.5)),worn*.84);
   float bank=abs(q.x-39.);
   float shoulder=roadDistance(q);
   if(shoulder<2.3){
     vec4 grit=paint(q*.82);
     vec4 scratches=paint(q*vec2(.18,1.32));
     float grain=grit.r*.51+grit.a*.23+grass.r*.49-.598;
     float width=abs(shoulder)+grain*.66+scratches.r*.18-.061;
     float rut=abs(abs(shoulder)-.55+(scratches.r-.5)*.095);
     float track=1.-smoothstep(.04,.29,rut);
     float border=1.-smoothstep(.84,1.25,width);
     float shade=.73+.35*grass.r+.26*grain+.136*scratches.r;
     vec3 gravel=mix(vec3(.739,.553,.372),vec3(.851,.711,.527),track*.42+grit.r*.46);
     gravel=mix(gravel,vec3(.72,.75,.78),white);
     gravel*=shade*(.86+.16*border-.17*smoothstep(.24,.35,rut)*scratches.r);
     gravel+=vec3(.19,.14,.073)*smoothstep(.70,.89,grit.a);
     float grassTufts=(1.-smoothstep(.035,.34,abs(shoulder)))*smoothstep(.41,.72,grass.r);
     base=mix(base,gravel,border*(1.-grassTufts*.44)*smoothstep(3.43,4.47,bank)
       *(1.-smoothstep(52.,59.,abs(q.x))));
   }
   float tread=treadAt(q);
   base*=mix(vec3(1.-.09*tread),mix(vec3(1.),vec3(.6,.71,.85),tread*(.8+.4*grass.r)),white);
   float gustLine=(q.x-wind.x+5.*(grass.r-.5))/3.;
   base*=1.+wind.y*.5*exp(-gustLine*gustLine);
   for(int i=0;i<4;i++){ float ring=(length(q-rings[i].xy)-rings[i].z)/.34; base+=vec3(.2,.19,.12)*rings[i].w*exp(-ring*ring); }
   base*=1.-.2*wet;
   rough=mix(rough,.52,wet);
 #endif
 #ifdef MOUNTAIN
   vec4 fleck=paint(world.xz*.024+world.y*.023);
   base*=.8+fleck.r*.39;
   base=mix(base,vec3(.85,.846,.87),smoothstep(29.,45.,world.y+fleck.r*15.+white*26.)*smoothstep(.32,.73,n.y));
 #endif
 #ifdef STREAM
   // surface 0: still water, 1: runs east, 2: runs south. pigment.r: 0 in the middle, 1 at the bank
   vec2 q=world.xz;
   vec2 along=surface>1.5?q.yx:q;
   float speed=(surface>1.5?1.5:surface>.5?mix(.9,3.6,flood):.1)*(1.-ice);
   // three sizes of brush strokes, all drawn along the current: depth, waves, foam
   vec4 broad=paint(along*vec2(.036,.13)-vec2(speed*.036*elapsed,0.));
   vec4 wave=paint(along*vec2(.085,.4)+broad.r*.11-vec2(speed*.085*elapsed,.004*elapsed));
   vec4 foam=paint(along*vec2(.19,.95)+wave.r*.13-vec2(speed*.215*elapsed,0.));
   n=normalize(vec3((wave.g-.5)*.61+(foam.b-.5)*.18,1.,(wave.b+foam.g-1.)*.21)*vec3(1.-.8*ice,1.,1.-.8*ice));
   float shallows=smoothstep(.28,1.02,hue.r+(broad.r-.44)*.6);
   base=mix(mix(vec3(.045,.3,.4),vec3(.33,.68,.63),shallows),mix(vec3(.45,.325,.2),vec3(.6,.47,.31),shallows),muddy)*(.83+.3*wave.r+.14*broad.r);
   // no blue sky, no blue water
   base=mix(base,vec3(.27,.36,.4)*(.8+.5*wave.r),.62*overcast*(1.-muddy));
   // pebbles shine through where it is shallow
   base*=1.-.22*smoothstep(.55,.95,hue.r)*(1.-muddy)*smoothstep(.56,.7,paint(q*1.3).r);
   float ripple=smoothstep(.05,.012,abs(wave.r-.46+.42*(foam.r-.44)))*smoothstep(.36,.62,broad.r+.3*(foam.a-.5));
   float crack=smoothstep(.024,.0,abs(paint(q*.085).r-.5))+.6*smoothstep(.02,.0,abs(paint(q*.19+.3).r-.47));
   vec3 frozen=mix(vec3(.5,.7,.8),vec3(.8,.89,.94),smoothstep(.3,.7,paint(q*.06).r)*.8+.3*shallows)+crack*.24;
   base=mix(base,frozen,ice);
   rough=mix(.22,.16,ice);
 #endif
 float clouds=paint(world.xz*vec2(.019,.012)-vec2(elapsed*.021,elapsed*.004)).r;
 lit*=mix(.64,1.,smoothstep(.36,.6,clouds));
 vec3 color=sunlight(base,n,-v,rough,metal,lit);
 #if defined(EARTH) || defined(STREAM) || defined(LEAF)
   color*=1.-ground.r*vec3(.6,.55,.41);
 #endif
 #ifdef STONE
   color*=1.-ground.r*vec3(.56,.52,.44)*(1.-smoothstep(-.04,.93,world.y));
 #endif
 #ifdef STREAM
   float fresnel=pow(1.-abs(dot(v,n)),3.);
   color=mix(color,mix(vec3(.641,.813,.848),haze,.45)*mix(1.,.7,muddy),(.06+.6*fresnel)*(1.-.6*muddy));
   float froth=smoothstep(.76,.93,foam.r*.75+wave.r*.32+.1*hue.r+.05*flood-.1*step(surface,.5));
   // a torrent is drawn with many thin lines of foam and the sheen of the sky between them
   float torrent=muddy*flood*smoothstep(.055,.01,abs(foam.r-.47+.5*(wave.a-.5)))*smoothstep(.34,.6,wave.r+.25*hue.r);
   color=mix(color,haze*.92,muddy*.3*smoothstep(.52,.78,wave.g)*(1.-.5*dusk));
   float rimFoam=smoothstep(.84,.93,hue.r+(foam.r-.44)*.24+(wave.r-.44)*.14)*step(hue.r,.99);
   color=mix(color,mix(vec3(.9,.97,.95),vec3(.87,.78,.6),muddy),clamp(froth*.82+rimFoam*.62+ripple*.3+torrent*.7,0.,.9)*(1.-ice)*(1.-.25*dusk));
   color+=vec3(.69,.64,.41)*smoothstep(.72,.92,foam.a)*(.16+fresnel)*(1.-muddy)*(1.-ice);
 #endif
 #if defined(LEAF) || defined(WOODLAND)
   float through=pow(max(dot(v,lightDir),0.),2.);
   color+=base*vec3(.56,.45,.14)*through*lit;
 #endif
 #ifdef FLAT
   color=hue;
 #endif
 float away=max(0.,dist-11.-${FOG_RANGE}*planningRange);
 float fog=1.-exp(-away*fogFalloff);
 float towardSun=pow(max(.0,dot(v,sunDir)),8.);
 fog*=.68+.32*smoothstep(-.13,.18,v.y);
 fog=clamp(fog+overcast*.067,.0,.88);
 #ifdef MOUNTAIN
   fog*=.77;
 #endif
 vec3 mist=mix(haze,vec3(1.,.796,.536),.49*towardSun);
 color=mix(color,mist,fog);
 color=mix(color,color*vec3(.79,.91,1.03)+vec3(.022,.035,.06),overcast*.63);
 color+=vec3(.093,.056,.022)*towardSun*smoothstep(3.,23.,dist)*(1.-overcast);
 // Fires. Inside the circle the night is over, and its edge is a line: sheep on this side are safe.
 float flicker=.93+.05*sin(10.6*elapsed)+.02*cos(29.*elapsed),hearth=0.,rimLight=0.,core=0.,spill=0.;
 float low=1.-smoothstep(1.4,4.2,world.y-0.);
 for(int i=0;i<6;i++){
   float reach=fires[i].z;
   if(reach>0.) {
     float m=length(world.xz-fires[i].xy)-reach,q=1.+m/reach;
     hearth=max(hearth,fires[i].w*(1.-smoothstep(-.5,.05,m)));
     core=max(core,fires[i].w*(1.-smoothstep(0.,.95,q)));
     rimLight=max(rimLight,fires[i].w*smoothstep(-.3,-.1,m)*(1.-smoothstep(-.04,.08,m)));
     spill=max(spill,fires[i].w*exp(-max(0.,m)*.8));
   }
 }
 hearth*=low;
 vec3 blueNight=color*vec3(.5,.61,.67)+vec3(.008,.02,.04);
 vec3 byFire=color*vec3(1.6,1.08,.62)*(.8+.5*core*flicker)+vec3(.05,.02,.0);
 // a breath of warmth reaches past the line, so the circle sits in the snow instead of on the screen
 blueNight+=color*spill*vec3(.34,.13,.0);
 color=mix(color,mix(blueNight,byFire,hearth),dusk);
 color+=vec3(.105,.047,.013)*sin(3.14159*dusk)*lit*direct;
 color=mix(color,vec3(1.,.7,.3)*(.7+.3*flicker),rimLight*low*(.12+.62*dusk));
 float shine=ground.b*flicker*.83+ground.a*.72*dusk;
 color+=shine*(.3+dusk*.6)*vec3(.92,.5,.16)*(1.-smoothstep(.72,3.6,world.y));
 vec3 lightColor=vec3(1.,.45+.426*base.g,.085+.401*base.b);
 #ifdef STONE
   if(isSurface(${FINISH.lamp}.)) {
     float panes=1.-smoothstep(.04,.39,abs(objectPoint.y-1.18));
     lightColor*=vec3(1.,.92+.123*panes,.77+.394*panes);
     glow*=.55+.41*dusk+.037*sin(3.83*elapsed+world.z*1.12);
   }
 #endif
 #ifdef STONE
   if(isSurface(${FINISH.embers}.)) lightColor=vec3(1.,.038+.95*base.g,base.b*.74);
 #endif
 color+=flash*(color*.9+vec3(.05,.07,.11));
 color=mix(color,lightColor,glow);
 gl_FragColor=vec4(color,1.-glow);
}
`;

export const SCREEN_VERT = `
varying vec2 tex;
void main(){
 tex=uv;
 gl_Position=vec4(position.xy,1.,1.);
}
`;

export const SKY_FRAG = `
varying vec2 tex;
uniform vec3 sunDir,haze;
uniform float solarRadius,cloud,elapsed,dusk,flash;
uniform mat4 unproject,orientation;
${GRAIN_GLSL}
void main(){
  vec3 v=normalize(mat3(orientation)*(unproject*vec4(tex*2.-1.,1.,1.)).xyz);
  vec2 p=v.xz/max(.035,v.y+.18);
  p+=elapsed*vec2(.005,.001);
  float horizontal=noise(p*vec2(1.15,2.)+.21*noise(p*3.))*.5+noise(p*vec2(2.7,4.1))*.26+noise(p*vec2(5.,8.))*.14+noise(p*16.)*.1;
  float streak=noise(vec2(atan(v.x,-v.z)*2.04+elapsed*.007,v.y*59.+.055*noise(p*1.7)));
  float y=clamp(v.y+.012*(streak-.5),0.,1.);
  float d=length(v-sunDir);
  float light=pow(max(0.,1.-d*.88),3.);
  vec3 horizon=mix(haze,vec3(1.,.796,.548),smoothstep(-.08,.17,y)*(.36+.64*light));
  vec3 c=mix(horizon,vec3(.334,.656,.803),smoothstep(.018,.39,y));
  c=mix(c,vec3(.144,.363,.625),smoothstep(.29,.88,y));
  float cloudbank=smoothstep(.471,.568,horizontal+streak*.028)*smoothstep(.035,.173,y);
  vec3 cotton=mix(vec3(.613,.733,.831),vec3(1.,.923,.807),smoothstep(.475,.67,horizontal+.074*streak));
  c=mix(c,cotton,cloudbank*.927);
  c+=vec3(.037,.028,.022)*(streak-.46);
  c+=vec3(.227,.117,.037)*light+vec3(.27,.177,.093)*exp(-d*11.);
  c=mix(c,vec3(1.,.877,.631),.37*light);
  c=mix(c,vec3(1.,.998,.912),1.-smoothstep(solarRadius-.0012,solarRadius+.0012,d));
  c=mix(c,mix(vec3(.86,.84,.736),vec3(.28,.384,.455),smoothstep(-.09,.61,y))+vec3(.31)*(horizontal-.4),clamp(cloud*(1.4-v.x)-.0,0.,1.)*.91);
  vec3 night=mix(vec3(.41,.465,.575),vec3(.032,.114,.224),smoothstep(.0,.62,y));
 float stars=step(.996,grain(floor(v.xz*253.+v.y*193.)))*smoothstep(.15,.49,y);
 night+=stars*.72+max(0.,horizontal-.42)*.155;
 night=mix(night,vec3(.913,.951,.96),1.-smoothstep(.043,.045,d));
  c=mix(c,vec3(1.,.755,.415),dusk*.52*(1.-smoothstep(.08,.143,d)));
 c=mix(c,night,dusk)+vec3(.083,-.089,-.13)*sin(3.14159*dusk)*(1.-cloud);
 c+=flash*vec3(.3,.34,.42)*(.4+horizontal);
 gl_FragColor=vec4(c,1.);
}
`;

export const PRINT_FRAG = `
varying vec2 tex;
uniform sampler2D sceneColor,sceneDepth,scattering;
uniform float dusk;
uniform vec2 stepPixel;
uniform float lineWidth,nearClip,farClip;
uniform sampler2D paper;
float depth(vec2 p){
 float d=texture2D(sceneDepth,p).r;
 return nearClip*farClip/(farClip+d*(nearClip-farClip));
}
void main(){
  vec3 c=texture2D(sceneColor,tex).rgb;
  vec2 a=stepPixel*.67;
  vec3 nw=texture2D(sceneColor,tex-a).rgb, se=texture2D(sceneColor,tex+a).rgb;
  vec3 sw=texture2D(sceneColor,tex-a*vec2(1.,-1.)).rgb, ne=texture2D(sceneColor,tex+a*vec2(1.,-1.)).rgb;
  vec3 luminance=vec3(.27,.61,.12);
  vec4 l=vec4(dot(nw,luminance),dot(ne,luminance),dot(sw,luminance),dot(se,luminance));
  float hi=max(max(l.x,l.y),max(l.z,l.w)),lo=min(min(l.x,l.y),min(l.z,l.w));
  if(hi-lo>.054){
    vec2 tangent=vec2(l.z+l.w-l.x-l.y,l.x+l.z-l.y-l.w);
    vec2 axis=stepPixel*.48*tangent/(max(abs(tangent.x),abs(tangent.y))+.0075);
    vec3 aa=.5*(texture2D(sceneColor,tex+axis).rgb+texture2D(sceneColor,tex-axis).rgb);
    c=mix(c,mix(aa,(nw+ne+sw+se)*.25,.224),.88*smoothstep(.054,.26,hi-lo));
  }
  float z=depth(tex);
  vec2 d=stepPixel*lineWidth*1.92;
  vec4 around=vec4(depth(tex+vec2(0.,d.y)),depth(tex+vec2(d.x,0.)),depth(tex-vec2(0.,d.y)),depth(tex-vec2(d.x,0.)));
  vec4 diff=(z-around)/max(z,.4);
  vec4 nearby=smoothstep(vec4(.001),vec4(.018),diff)*(1.-smoothstep(vec4(.038),vec4(.16),diff));
  float contact=dot(nearby,vec4(.098))*(1.-smoothstep(21.,72.,z));
  // A wider ring picks up the foot of a wall or a tree, even at farm scale.
  vec2 lobe=d*vec2(2.39,1.63);
  vec2 side=vec2(-d.x*1.63,d.y*2.39);
  vec4 ring=vec4(depth(tex+lobe),depth(tex+side),depth(tex-lobe),depth(tex-side));
  vec4 change=(z-ring)/max(z,.4);
  vec4 cavity=smoothstep(vec4(.009),vec4(.058),change)*(1.-smoothstep(vec4(.07),vec4(.23),change));
  contact+=dot(cavity,vec4(.098));
  c*=vec3(1.)-contact*vec3(1.,.88,.78);
  vec2 p=tex-.5;
  float vignette=dot(p,p);
  float n=texture2D(paper,gl_FragCoord.xy/256.).r-.5;
  c=(c-.39)*1.096+.375;
  c+=vec3(.009,.011,.034)*(1.-smoothstep(.149,.45,dot(c,luminance)));
  c+=vec3(.041,.009,-.024)*smoothstep(.46,.89,dot(c,luminance));
  vec2 soft=textureLod(scattering,tex,.43).rg;
  vec2 wide=textureLod(scattering,tex,1.96).rg;
  float aura=soft.r*.16+wide.r*.49+textureLod(scattering,tex,3.36).r*.51;
  c+=vec3(1.,.53,.125)*aura*(.86+.84*dusk)*(1.-c*.62);
  float beam=soft.g*.46+wide.g*.54;
  c+=beam*vec3(.131,.084,.037)*(1.-.62*c);
  c=c*(1.-.44*vignette*vignette)+n*.007;
  gl_FragColor=vec4(c,1.);
}
`;

export const MATERIALS = [
  'stone',
  'earth',
  'mountain',
  'stream',
  'leaf',
  'flat',
  'actor',
  'contact',
  'smoke',
  'woodland',
];
