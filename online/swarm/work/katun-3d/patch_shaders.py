import re
p='/home/games/online/games/katun-3d/src/engine/shaders.js'
s=open(p).read()
# ---- imports
s=s.replace("import { MASK_SPAN } from './mask.js';","import { MASK_SPAN } from './mask.js';\nimport { LAND, TREAD } from '../world/field.js';")
# ---- sunlight reads the local overcast
s=s.replace("vec3 key=mix(keyColor,vec3(.78,.84,.99),cloud);\n  float light=lit*(1.-cloud*.68);","vec3 key=mix(keyColor,vec3(.78,.84,.99)*.9,overcast);\n  float light=lit*(1.-overcast*.68);")
land='''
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
'''
s=s.replace("export const WORLD_VERT = `", land+"\nexport const WORLD_VERT = `")
a=s.index("export const WORLD_VERT = `"); b=s.index("export const WORLD_FRAG = `"); c=s.index("export const SCREEN_VERT = `")
vert='''export const WORLD_VERT = `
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
    hue=vec3(fract(hue.r*step(11.5,finishId)*step(finishId,12.5)*.35+fract(sin(dot(foot,vec2(12.99,78.23)))*4375.5)),hue.gb)*step(11.5,finishId)*step(finishId,12.5)
      +hue*(.84+.3*fract(sin(dot(foot,vec2(39.3,11.1)))*4375.5))*(1.-step(11.5,finishId)*step(finishId,12.5));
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

'''
frag='''export const WORLD_FRAG = `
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
   base=mix(base,vec3(.8,.87,.93),white*(.35+.5*hue.b));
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
   float speed=(surface>1.5?1.6:surface>.5?mix(.7,2.8,flood):.1)*(1.-ice);
   vec4 wave=paint(along*vec2(.11,.29)-vec2(speed*.11*elapsed,.004*elapsed));
   vec4 foam=paint(along*vec2(.23,.62)-vec2(speed*.29*elapsed,0.)+wave.r*.16);
   n=normalize(vec3((wave.g-.5)*.61+(foam.b-.5)*.18,1.,(wave.b+foam.g-1.)*.21)*vec3(1.-.8*ice,1.,1.-.8*ice));
   float shallows=smoothstep(.3,1.05,hue.r+(wave.r-.5)*.5);
   base=mix(mix(vec3(.05,.28,.35),vec3(.31,.68,.6),shallows),mix(vec3(.3,.2,.11),vec3(.55,.42,.26),shallows),muddy)*(.8+wave.r*.4);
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
   color=mix(color,vec3(.641,.813,.848)*mix(1.,.7,muddy),(.08+.63*fresnel)*(1.-.5*muddy));
   float froth=smoothstep(.56,.76,foam.r*.6+foam.a*.5+wave.r*.2+.16*hue.r*step(.5,surface)+.1*flood-.12*step(surface,.5));
   float rimFoam=smoothstep(.62,.9,hue.r+(foam.r-.5)*.5)*step(hue.r,.985);
   color=mix(color,mix(vec3(.9,.97,.95),vec3(.86,.78,.62),muddy),clamp(froth*.8+rimFoam*.55,0.,.92)*(1.-ice));
   color+=vec3(.69,.64,.41)*smoothstep(.67,.89,foam.a)*(.21+fresnel)*(1.-muddy);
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
 float flicker=.93+.05*sin(10.6*elapsed)+.02*cos(29.*elapsed),hearth=0.,rimLight=0.,core=0.;
 float low=1.-smoothstep(1.4,4.2,world.y-0.);
 for(int i=0;i<6;i++){
   float reach=fires[i].z;
   if(reach>0.) {
     float m=length(world.xz-fires[i].xy)-reach,q=1.+m/reach;
     hearth=max(hearth,fires[i].w*(1.-smoothstep(-.5,.05,m)));
     core=max(core,fires[i].w*(1.-smoothstep(0.,.95,q)));
     rimLight=max(rimLight,fires[i].w*smoothstep(-.42,-.12,m)*(1.-smoothstep(-.06,.1,m)));
   }
 }
 hearth*=low;
 vec3 blueNight=color*vec3(.4,.53,.78)+vec3(.012,.026,.08);
 vec3 byFire=color*vec3(1.16,.86,.52)*(.72+.75*core*flicker)+vec3(.05,.022,.0);
 color=mix(color,mix(blueNight,byFire,hearth),dusk);
 color+=vec3(.105,.047,.013)*sin(3.14159*dusk)*lit*direct;
 color+=rimLight*low*flicker*vec3(.95,.5,.14)*(.2+.5*dusk);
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

'''
s=s[:a]+vert+frag+s[c:]
# sky: dark wall from the west and lightning
s=s.replace("uniform float solarRadius,cloud,elapsed,dusk;","uniform float solarRadius,cloud,elapsed,dusk,flash;")
s=s.replace("+vec3(.31)*(horizontal-.4),cloud*.91);","+vec3(.31)*(horizontal-.4),clamp(cloud*(1.4-v.x)-.0,0.,1.)*.91);")
s=s.replace(" c=mix(c,night,dusk)+vec3(.083,-.089,-.13)*sin(3.14159*dusk);"," c=mix(c,night,dusk)+vec3(.083,-.089,-.13)*sin(3.14159*dusk)*(1.-cloud);\n c+=flash*vec3(.3,.34,.42)*(.4+horizontal);")
open(p+'.new','w').write(s)
