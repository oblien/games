// The shader library of the original (moteur 30610 to 30713): noise, normals in two numbers, water and light, swell, rotations. Unchanged.
export const NOISE = `
#define PI 3.14159265359
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 h32(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Bruits périodiques : la texture se répète sans couture.
float pvn(vec2 p,vec2 per){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,per),b=mod(i+1.,per);return mix(mix(h21(a),h21(vec2(b.x,a.y)),f.x),mix(h21(vec2(a.x,b.y)),h21(b),f.x),f.y);}
float pfbm(vec2 p,vec2 per,int o){float a=.5,r=0.;for(int k=0;k<o;k++){r+=a*pvn(p+float(k)*17.,per);p*=2.;per*=2.;a*=.5;}return r;}
float fbm(vec2 p,int o){float a=.5,r=0.;for(int k=0;k<o;k++){r+=a*vn(p);p=p*2.03+19.1;a*=.5;}return r;}
// Voronoï périodique : x = distance au centre, y = distance à la frontière, zw = identité.
vec4 pvor(vec2 p,vec2 per,float jit){vec2 i=floor(p),f=p-i,mg,mr;float md=9.;vec2 id=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 c=mod(i+g,per);vec2 o=.5+(h22(c)-.5)*jit;vec2 r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;id=c;}}
  float b=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y);vec2 o=.5+(h22(mod(i+g,per))-.5)*jit;vec2 r=g+o-f;if(dot(mr-r,mr-r)>1e-5)b=min(b,dot(.5*(mr+r),normalize(r-mr)));}
  return vec4(sqrt(md),b,h22(id+7.3));}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float sdSeg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
`;
export const OCTA = `
vec2 octE(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);return n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);}
vec3 octD(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
`;
export const WATER = `
uniform vec3 uSun,uSunAir,uSunC,uAmb,uTeinte;uniform float uNuit,uSoir;uniform sampler2D tCau;
const float SURF=12.;
const vec3 KD=vec3(.036,.013,.012);
const vec3 KV=vec3(.112,.050,.043);
vec3 prof(float y){return exp(-KD*max(SURF-y,0.));}
// Couleur de l'eau à perte de vue dans la direction d, depuis l'altitude y.
vec3 eau(vec3 d,float y){
  vec3 h=vec3(.016,.225,.420),u=vec3(.130,.600,.760),b=vec3(.003,.055,.165);
  // Au couchant, l'eau vire au rose et au doré, surtout du côté du soleil.
  float ver=uSoir*(.45+.55*max(dot(d,uSun),0.));h=mix(h,vec3(.235,.150,.400),ver);u=mix(u,vec3(1.15,.50,.30),ver);b=mix(b,vec3(.030,.035,.170),ver*.8);
  vec3 c=d.y>0.?mix(h,u,pow(d.y,.85)):mix(h,b,pow(-d.y,.60));
  float s=max(dot(d,uSun),0.);
  float p=exp(-.030*max(SURF-y,0.));
  return (c*uTeinte*(1.+.55*s*s)+uSunC*vec3(.004,.016,.017)*pow(s,7.))*p;}
// Point de la surface d'où vient le rayon de soleil qui éclaire P.
vec2 source(vec3 P){return P.xz+uSun.xz/uSun.y*(SURF-P.y);}
vec3 caustique(vec3 P,float lod){vec2 q=source(P);
  vec3 a=textureLod(tCau,q/2.7,lod).rgb;
  vec3 b=textureLod(tCau,mat2(.80,.60,-.60,.80)*q/4.3+.37,lod).rgb;
  return a*.62+b*.62;}
float rayons(vec3 P){vec2 q=source(P);
  float a=textureLod(tCau,q/7.5,2.6).g,b=textureLod(tCau,mat2(.80,.60,-.60,.80)*q/12.+.21,2.2).g;
  return a*b;}
`;
export const SWELL = `
// Balancement de l'eau, lent et ample, pour tout ce qui est souple.
vec3 houle(vec3 p,float t){float a=t*.95+p.x*.33+p.z*.21;float b=t*.61+p.z*.42;
  return vec3(sin(a)*.8+sin(b*1.7+1.3)*.35,.12*sin(a*1.3+.7),cos(b)*.55+sin(a*.7+2.)*.25);}`;
export const TURN = `vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
vec3 autour(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}`;
