// Makes the pictures of the game once, on the graphics chip: the table and the materials of the tiles. After that they are
// ordinary pictures, so the game itself costs next to nothing. Without WebGL a simpler version is drawn (flat.js part below).
import { SPOTS, dotOf } from './skins.js';

const COMMON = `precision highp float;
uniform vec2 R;                       // size of the picture
const vec3 KEY=normalize(vec3(-.42,-.60,.70)); // the lamp hangs at the upper left; y goes down
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float box(vec2 p,vec2 c,vec2 s,float e){vec2 q=abs(p-c)-s;return (1.-smoothstep(-e,e,q.x))*(1.-smoothstep(-e,e,q.y));}
// What a polished surface mirrors: a large soft window at the upper left, a strip on the right, a warm glow from below
vec3 room(vec3 n){vec2 r=2.*n.z*n.xy/(2.*n.z*n.z+.0001);
 vec3 c=vec3(1.,.97,.9)*box(r,vec2(-.52,-.62),vec2(.34,.26),.07)*1.;
 c+=vec3(.75,.85,1.)*box(r,vec2(.95,-.15),vec2(.10,.5),.08)*.35;
 c+=vec3(1.,.72,.42)*smoothstep(.35,1.4,r.y)*.28;return c;}
vec3 lin(vec3 c){return c*c;} vec3 srgb(vec3 c){return sqrt(clamp(c,0.,1.));}
// Brass and gold
vec3 metal(vec3 tint,vec3 n){float t=.5-.5*n.y;vec3 c=lin(tint)*(.30+.85*t*t+.25*max(dot(n,KEY),0.));
 c+=lin(tint)*room(n)*1.5+pow(max(dot(n,KEY),0.),40.)*vec3(1.,.95,.8)*.9;return c;}
`;

const TILE = COMMON + `
uniform vec2 S;uniform float U;uniform vec3 A,B,SIDE,VEIN,BACK,GOLD;uniform float GLOSS,LIP,DOWN;uniform int TEX;uniform sampler2D MARK;
vec3 stuff(vec2 p,out float bump){bump=0.;vec3 a=lin(A),b=lin(B);
 if(TEX==0){float s=vn(vec2(p.x*46.+fbm(p*3.)*5.,p.y*3.5));return mix(a,b,.10+.34*fbm(p*2.2)+.13*s);}
 if(TEX==1){vec2 q=p*1.15+vec2(fbm(p*1.7+3.),fbm(p*1.7+9.))*1.5;float v=abs(fbm(q*1.3)-.47),w=abs(fbm(q*2.6+20.)-.5);
  float k=smoothstep(.045,.0,v)*.62*smoothstep(.2,.7,fbm(p*1.4+31.))*1.5+smoothstep(.02,0.,w)*.30;return mix(mix(a,b,fbm(p*1.6)*.9),lin(VEIN),clamp(k,0.,.85));}
 if(TEX==2){vec2 q=S.y>S.x?p.yx:p;float g=fbm(vec2(q.x*1.1+4.,q.y*7.+fbm(q*1.6)*2.2));float l=.5+.5*sin((q.y*5.+g*7.)*3.);
  bump=(vn(vec2(q.x*7.,q.y*110.))-.5)*.05;return mix(a,b,.2+.55*g+.22*l)*(1.-.16*vn(vec2(q.x*6.,q.y*90.)));}
 if(TEX==3){float c=fbm(p*1.5+fbm(p*1.3)*2.);vec3 k=mix(b,a,smoothstep(.2,.75,c));k=mix(k,vec3(.75,1.,.85),smoothstep(.60,.78,fbm(p*2.7+11.))*.35);return k;}
 if(TEX==5){float c=fbm(p*7.);bump=(fbm(p*13.)-.5)*.55;vec3 k=mix(a,b,smoothstep(.25,.8,c));float cr=smoothstep(.05,.0,abs(fbm(p*2.6+4.)-.47));k*=1.-.20*cr;k+=.05*smoothstep(.55,.8,fbm(p*22.));bump-=cr*.12;return k;}
 if(TEX==6){float c=fbm(p*1.6+fbm(p*2.)*1.6);vec3 k=mix(b,a,smoothstep(.25,.75,c));k+=vec3(.55,.12,.5)*pow(fbm(p*2.1+15.),3.)*.9;
  vec2 g=p*13.,i=floor(g);float r=h21(i);vec2 o=vec2(h21(i+3.),h21(i+8.))*.6+.2;float d=length(fract(g)-o);k+=vec3(1.,.95,.8)*step(.80,r)*smoothstep(.11,.0,d)*(.5+r);return k;}
 return mix(a,b,.25+.4*smoothstep(-1.,1.,p.y/S.y*2.));}
vec4 one(vec2 px){vec2 p=(px-.5*R)/U;                                                  // tile widths, the middle is 0,0
 float g=.028,r=.17;vec2 hs=.5*S-g;vec2 c=vec2(0.,-.5*LIP),fs=hs-vec2(0.,.5*LIP);
 float low=rbox(p-vec2(0.,.5*LIP),fs,r),top=rbox(p-c,fs,r),e=.7/U;
 float body=min(low,top);body=min(body,rbox(p,hs,r));
 float cover=1.-smoothstep(-e,e,body);if(cover<=0.)return vec4(0.);
 // the edge below the face: two layers, as in a real set
 float under=clamp((p.y-(c.y+fs.y-r))/(r+LIP),0.,1.);
 vec3 col=lin(SIDE)*(.62+.5*(1.-under))*(.86+.14*vn(p*vec2(40.,3.)));
 vec3 bk=lin(BACK)*.75;col=mix(col,bk,smoothstep(.45,.5,(low+.0)/-.001*0.+smoothstep(-LIP*.55,-LIP*.40,low)));
 col+=room(normalize(vec3(p.x*.6,.75,.6)))*.10*GLOSS;
 float on=1.-smoothstep(-e,e,top);
 // the face
 vec2 k=vec2(.004,0.);vec2 gr=vec2(rbox(p-c+k.xy,fs,r)-rbox(p-c-k.xy,fs,r),rbox(p-c+k.yx,fs,r)-rbox(p-c-k.yx,fs,r));gr=normalize(gr+1e-6);
 float bev=.115,t=clamp(1.+top/bev,0.,1.),slope=t*t*t*1.35;
 vec2 q=p-c;float bump;vec3 base;vec3 n;
 if(DOWN<.5)base=stuff(q+vec2(3.1,7.7),bump);else{bump=0.;base=lin(BACK)*(.85+.3*fbm(q*3.));}
 n=normalize(vec3(gr*slope+q/(.5*S)*.10+bump*vec2(vn(q*23.)-.5,vn(q*23.+9.)-.5)*4.,1.));
 vec3 f=base*(.70+.42*max(dot(n,KEY),0.)/KEY.z*.92);
 f*=1.-.20*smoothstep(-.4,1.,q.y/fs.y)*.55;
 if(TEX==3||TEX==7)f+=base*.30*smoothstep(-bev*1.6,0.,top);                        // light that comes through the edge
 f=mix(f,f*lin(SIDE)*1.6+.02,smoothstep(-.030,.0,top)*.35);
 // the line in the middle, cut into the face, and the pin
 vec2 m=S.y>S.x?q:q.yx;
 if(DOWN<.5){float dl=rbox(m-vec2(0.,.0),vec2(.355,.0135),.013);float cut=1.-smoothstep(-e,e,dl);float lipb=(1.-smoothstep(0.,.022,abs(rbox(m-vec2(0.),vec2(.362,.020),.018))));
  vec2 lit=S.y>S.x?vec2(m.x,m.y):vec2(m.y,m.x);
  vec3 groove=TEX==5?base*.35:mix(base*.22,metal(GOLD,normalize(vec3(0.,-m.y*30.,1.))),.80);f=mix(f,base*(q.y>0.||S.x>S.y?1.12:.82),lipb*.35);f=mix(f,groove,cut);
  if(TEX!=5){float d=length(q)-.066;vec3 pn=normalize(vec3(q/.066*.95*smoothstep(0.,.066,length(q)),.75));f*=1.-.45*(1.-smoothstep(0.,.045,length(q-vec2(.012,.018))-.062));f=mix(f,metal(GOLD,pn),1.-smoothstep(-e,e,d));}
 }else{vec4 mk=texture2D(MARK,q/S*vec2(1.,1.)*.96+.5);float s1=texture2D(MARK,(q-vec2(.008,.008))/S*.96+.5).r,s2=texture2D(MARK,(q+vec2(.008,.008))/S*.96+.5).r;
  vec3 gn=normalize(vec3(s2-s1,s2-s1,.9));f=mix(f*(1.-.35*clamp(s1-mk.r,0.,1.)),metal(GOLD,gn)*.92,mk.r);}
 float rough=TEX==5?0.:1.;
 f+=room(n)*GLOSS*(.16+.62*smoothstep(-bev,-.01,top))*rough;                           // the window shines in the rounded edge
 f+=vec3(1.,.98,.94)*pow(max(dot(n,KEY),0.),TEX==5?6.:60.)*GLOSS*.16*rough;
 float sheen=smoothstep(.10,.0,abs(fract((q.x+q.y*.42)*.46+.40)-.5)-.10)*.030*GLOSS*rough;f+=sheen;       // a soft band across
 col=mix(col,f,on);return vec4(srgb(col),1.)*cover;}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec4 s=vec4(0.);for(int i=0;i<4;i++)s+=one(px+vec2(mod(float(i),2.)-.5,floor(float(i)/2.)-.5)*.5);gl_FragColor=s*.25;}`;

const PIP = COMMON + `
uniform vec3 C,FACE;uniform int KIND;uniform float U;
float paw(vec2 p){p/=1.08;float d=length((p-vec2(0.,.30))/vec2(1.12,.88))-.56;d=min(d,length(p-vec2(-.66,-.20))-.25);d=min(d,length(p-vec2(-.25,-.60))-.27);d=min(d,length(p-vec2(.25,-.60))-.27);return min(d,length(p-vec2(.66,-.20))-.25);}
float heart(vec2 p){p=vec2(abs(p.x),.62-p.y*1.02)*.98;p.y-=.02;if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.3536;return sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}
float shape(vec2 p){if(KIND==3)return paw(p);if(KIND==5)return heart(p*.92);if(KIND==2)return length(p)-.88-.035*sin(atan(p.y,p.x)*4.+1.)-.03*sin(atan(p.y,p.x)*3.);return length(p)-.84;}
vec4 one(vec2 px){vec2 p=(px-.5*R)/U;float d=shape(p),e=.9/U;                               // the point has radius 1
 float cover=1.-smoothstep(-e,e,d);vec2 k=vec2(.02,0.);vec2 g=vec2(shape(p+k.xy)-shape(p-k.xy),shape(p+k.yx)-shape(p-k.yx))/.04;
 vec3 c=lin(C);vec3 col;float a=cover;
 if(KIND==1){float s=clamp(1.+d/.5,0.,1.);vec3 n=normalize(vec3(g*s*1.1,1.));col=metal(C,n);float ring=smoothstep(.10,.0,abs(d+.06));col*=1.-.25*ring;}
 else if(KIND==2){vec3 n=normalize(vec3(p*vec2(1.,1.)*1.1+.35*vec2(sin(p.y*5.),cos(p.x*5.))*.4,1.));col=c*(.55+.9*max(dot(n,KEY),0.))+vec3(1.,.85,.7)*(pow(max(dot(n,KEY),0.),18.)*.30);}
 else if(KIND==4){float s=clamp(1.+d/.62,0.,1.);vec3 n=normalize(vec3(g*s*s*1.25,1.));col=c*(.62+.55*smoothstep(-.6,.9,p.y+p.x*.4));col+=c*.7*smoothstep(-.35,.0,d)*smoothstep(-.2,.8,p.y);col+=room(n)*.85+pow(max(dot(n,KEY),0.),50.)*.6;}
 else{ // drilled: dark at the upper left where the wall throws its shadow, light on the wall across
  float s=smoothstep(-.42,.0,d);vec3 n=normalize(vec3(-g*s*1.25,1.));col=c*(.72+.6*max(dot(n,KEY),0.));col*=1.-.42*smoothstep(-.55,.0,d)*smoothstep(.25,-.7,dot(normalize(p+1e-4),vec2(.6,.75)));
  col+=room(n)*.30+vec3(1.)*pow(max(dot(n,KEY),0.),24.)*.10*(1.-step(.5,dot(c,vec3(.33))));}
 // the rim: a fine light edge at the lower right, a soft shadow for what stands out of the face
 vec4 o=vec4(srgb(col),1.)*a;
 if(KIND==1||KIND==4||KIND==2){float sh=(1.-smoothstep(-.1,.30,shape(p-vec2(.09,.13))))*.42;o+=vec4(0.,0.,0.,sh)*(1.-o.a);}
 else{float l=(1.-smoothstep(.0,.13,abs(d-.05)))*smoothstep(-.1,.8,dot(normalize(p),vec2(.55,.8)));o+=vec4(vec3(1.),1.)*l*.55*(1.-o.a);
  float u=(1.-smoothstep(.0,.13,abs(d-.05)))*smoothstep(.2,1.,dot(normalize(p),-vec2(.55,.8)));o+=vec4(0.,0.,0.,1.)*u*.20*(1.-o.a);}
 return o;}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec4 s=vec4(0.);for(int i=0;i<4;i++)s+=one(px+vec2(mod(float(i),2.)-.5,floor(float(i)/2.)-.5)*.5);gl_FragColor=s*.25;}`;

const TABLE = COMMON + `
uniform vec2 C,H;uniform float RAD,W,D;uniform vec3 FELT,DEEP,WOOD,DARK,FLOOR,FLOOR2,GOLD;uniform sampler2D LAT,EMB;uniform float ES;
float sd(vec2 p){return rbox(p,H,RAD);}
// how far around the table: runs from the middle of the upper side once around, without a seam
float around(vec2 p,float rm){vec2 a=H-RAD,q=abs(p);float arc=1.5708*rm,Q=a.x+arc+a.y,s;vec2 k=q-a;
 if(k.x>0.&&k.y>0.)s=a.x+atan(k.x,k.y)*rm;else if(k.x<=0.&&(k.y>0.||a.y-q.y<a.x-q.x))s=q.x;else s=a.x+arc+(a.y-q.y);
 return p.x>=0.?(p.y<0.?s:2.*Q-s):(p.y>=0.?2.*Q+s:4.*Q-s);}
float grain(vec2 u){float g=fbm(vec2(u.x*.0035,u.y*.10+fbm(u*vec2(.004,.03))*3.));float l=.5+.5*sin(u.y*.55+g*16.);return mix(g,l,.30);}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D,p=px-C;float d=sd(p),e=.75/D;
 vec2 k=vec2(1.,0.);vec2 g=normalize(vec2(sd(p+k.xy)-sd(p-k.xy),sd(p+k.yx)-sd(p-k.yx))+1e-6);
 vec2 uv=p/H;vec3 col;
 if(d>W-e*2.){ // the floor: a thick carpet with the pattern of the house, and the shadow of the table on it
  vec2 q=px*(1./190.);float m=texture2D(LAT,q).r,m1=texture2D(LAT,q-vec2(.006,.008)).r;
  float light=exp(-dot(p/(H*1.75),p/(H*1.75)))*1.1;
  vec3 f=mix(lin(FLOOR2),lin(FLOOR),clamp(light+.10,0.,1.));f*=.86+.24*vn(px*.9)+.14*vn(px*.23);
  f=mix(f,f*1.75+lin(GOLD)*.012,m*.62);f*=1.+(m1-m)*-.45;
  float sh=rbox(p-vec2(W*.22,W*.62),H+W,RAD+W);f*=mix(.22,1.,smoothstep(-W*.4,W*2.1,sh));
  float vg=length((px*D/R-.5)*vec2(1.05,1.15));f*=1.-smoothstep(.35,.95,vg)*.72;col=f;
 }
 if(d<W){
  float t=clamp(d/W,0.,1.);
  // the rail: varnished wood, round on top
  float x=t*2.-1.;float sl=x*x*x*1.15+x*.34;vec3 n=normalize(vec3(g*sl,1.));
  float rm=RAD+W*.5,s=around(p,rm),Q4=4.*((H.x-RAD)+(H.y-RAD)+1.5708*rm);
  float gr=mix(grain(vec2(s,d)),grain(vec2(s-Q4,d)),smoothstep(Q4-260.,Q4,s));
  vec3 w=mix(lin(DARK),lin(WOOD),smoothstep(.18,.80,gr));w=mix(w,lin(WOOD)*1.5,smoothstep(.62,.95,gr)*.30);w*=.90+.20*vn(vec2(s*.05,d*2.2));
  vec3 rail=w*(.46+.80*max(dot(n,KEY),0.));rail+=room(n)*vec3(1.,.93,.84)*.34*(.8+.4*vn(vec2(s*.006,2.)));
  rail+=vec3(1.,.9,.75)*pow(max(dot(n,KEY),0.),70.)*.20;
  rail*=mix(1.,.42,smoothstep(.80,1.,t));rail*=mix(.45,1.,smoothstep(0.,.16,t));
  // a thin gold line let into the wood
  float gl=abs(d-W*.64)-W*.016;rail*=1.-.45*(1.-smoothstep(0.,W*.045,abs(gl)));rail=mix(rail,metal(GOLD,normalize(vec3(g*(d-W*.64)/(W*.03),1.)))*(.55+.45*max(dot(vec3(g*sl,1.),KEY),0.)),1.-smoothstep(-e,e,gl));
  // small gold studs, evenly around
  float step_=Q4/floor(Q4/(W*3.4)+.5),c=(fract(s/step_+.5)-.5)*step_;vec2 sp=vec2(c,d-W*.345);float sr=W*.074,sdst=length(sp)-sr;
  vec2 tang=vec2(-g.y,g.x);rail*=1.-.5*(1.-smoothstep(0.,sr*.9,sdst-sr*.05));vec2 wn=(tang*sp.x+g*sp.y)/sr;rail=mix(rail,metal(GOLD,normalize(vec3(wn*.95,.75))),1.-smoothstep(-e,e,sdst));
  col=mix(rail,col,smoothstep(W-e*1.5,W,d));
 }
 float bead=W*.13;
 if(d<e){
  // the felt: light in the middle, the lattice pressed into it, a sewn golden border
  float lamp=exp(-dot(uv*vec2(.95,1.05),uv*vec2(.95,1.05))*1.05);
  vec3 f=mix(lin(DEEP),lin(FELT),clamp(lamp*1.22,0.,1.15));
  float fib=vn(px*1.7*D/max(D,1.))*.5+vn(px*vec2(.55,2.4))*.5;f*=.90+.20*fib;f*=.96+.08*fbm(px*.02);
  vec2 q=p*(1./118.);float m=texture2D(LAT,q+.5).r,m1=texture2D(LAT,q+.5-vec2(.008,.010)).r;float keep=smoothstep(-W*.9,-W*1.6,d);
  f*=1.+((m-.0)*.085+(m-m1)*.16)*keep;
  vec2 eu=p/ES+.5;if(eu.x>0.&&eu.x<1.&&eu.y>0.&&eu.y<1.){float a=texture2D(EMB,eu).r,b=texture2D(EMB,eu-vec2(.0035,.0045)).r;f=mix(f,f*1.35+lin(GOLD)*.030,a*.50);f*=1.+(a-b)*.24;}
  // stitches
  float inset=-W*.95;for(int i=0;i<2;i++){float off=i==0?0.:-W*.20;float dd=d-inset-off;float rm=RAD+inset+off,s=around(p,max(rm,8.));float len=i==0?W*.26:W*.13;float Q4=4.*((H.x-RAD)+(H.y-RAD)+1.5708*max(rm,8.));len=Q4/floor(Q4/len+.5);
   float c=(fract(s/len)-.5)*len;vec2 sp=vec2(c,dd);float th=i==0?W*.040:W*.018;float st=rbox(sp,vec2(len*(i==0?.42:.30),th),th);
   f*=1.-.42*(1.-smoothstep(0.,th*1.6,rbox(sp-vec2(.6,1.1),vec2(len*.42,th),th)));vec3 sn=normalize(vec3(g*dd/th*1.1,1.));
   vec3 th3=lin(GOLD)*(.46+.62*max(dot(sn,KEY),0.))*(.80+.30*sin((c*1.1+dd*1.8)*2.4/ (W*.045)));f=mix(f,th3*(.55+.6*lamp),(1.-smoothstep(-e,e,st))*(i==0?.92:.62));}
  // the rail throws a shadow, longer at the upper left where the lamp is
  float sh=rbox(p-vec2(W*.16,W*.30),H,RAD);f*=mix(.30,1.,smoothstep(0.,-W*.95,sh));f*=mix(.62,1.,smoothstep(0.,-W*.28,d));
  col=mix(f,col,smoothstep(-e,e,d));
 }
 // a round brass bar between felt and wood
 float bd=abs(d+bead*.10)-bead*.5;vec3 bn=normalize(vec3(g*(d+bead*.10)/(bead*.5)*.95,.62));
 col*=1.-.45*(1.-smoothstep(0.,bead*.7,bd));col=mix(col,metal(GOLD,bn),1.-smoothstep(-e,e,bd));
 // light over everything
 col*=1.04;gl_FragColor=vec4(srgb(col)+(h21(px*3.7)-.5)/160.,1.);}`;

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
let gl = null, glCanvas = null, programs = {}, textures = {}, broken = false;

function start() {
  if (gl || broken) return !!gl;
  try {
    glCanvas = document.createElement('canvas');
    gl = glCanvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl || gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision < 20) throw Error('no WebGL');
    glCanvas.addEventListener('webglcontextlost', () => { gl = null; programs = {}; textures = {}; });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  } catch { gl = null; broken = true; }
  return !!gl;
}
function program(name, source) {
  if (programs[name]) return programs[name];
  const p = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, source]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, text); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(name + ': ' + gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(name + ': ' + gl.getProgramInfoLog(p));
  const places = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const u = gl.getActiveUniform(p, i); places[u.name] = [gl.getUniformLocation(p, u.name), u.type]; }
  return (programs[name] = { p, places });
}
const rgb = (n) => [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
export const css = (n, a = 1) => `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
function texture(name, make, repeat) {
  if (textures[name]) return textures[name];
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, make());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  return (textures[name] = t);
}
export const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });

function render(name, source, w, h, values, out = canvas(w, h)) {
  w = out.width; h = out.height;
  if (glCanvas.width < w || glCanvas.height < h) { glCanvas.width = Math.max(glCanvas.width, w); glCanvas.height = Math.max(glCanvas.height, h); }
  const { p, places } = program(name, source);
  gl.useProgram(p);
  gl.viewport(0, 0, w, h);
  const a = gl.getAttribLocation(p, 'p');
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  let unit = 0;
  for (const [key, value] of Object.entries({ R: [w, h], ...values })) {
    if (!places[key]) continue;
    const [at, type] = places[key];
    if (type === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, value); gl.uniform1i(at, unit++); } else if (type === gl.INT) gl.uniform1i(at, value);
    else if (type === gl.FLOAT) gl.uniform1f(at, value); else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, value); else gl.uniform3fv(at, typeof value === 'number' ? rgb(value) : value);
  }
  gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  out.getContext('2d').drawImage(glCanvas, 0, glCanvas.height - h, w, h, 0, 0, w, h);
  return out;
}

// ---- drawings that the shaders press into felt, carpet and the backs of the tiles
const TAU = Math.PI * 2;
function star(c, x, y, r, k = 0.5412, points = 8, turn = Math.PI / 8) { // eight points: two squares over each other
  c.beginPath();
  for (let i = 0; i < points * 2; i++) { const a = turn + (i * Math.PI) / points, q = i % 2 ? r * k * Math.SQRT2 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.closePath();
}
function lattice() { // stars and crosses, as on a tiled wall
  const s = 512, k = canvas(s, s), c = k.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, s, s);
  c.strokeStyle = '#fff'; c.lineJoin = 'round';
  const r = s * 0.3536 * 0.92;
  for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]]) {
    c.lineWidth = 11; star(c, x, y, r, 0.5412, 8, 0); c.stroke();
    c.lineWidth = 5; star(c, x, y, r * 0.72, 0.5412, 8, 0); c.stroke();
    c.beginPath(); c.arc(x, y, r * 0.2, 0, TAU); c.fillStyle = '#fff'; c.fill();
  }
  return k;
}
export function crest(c, s) { // the sign in the middle of the table: a star, a wreath, and two tiles
  c.save(); c.translate(s / 2, s / 2); c.strokeStyle = c.fillStyle = '#fff'; c.lineJoin = 'round';
  c.lineWidth = s * 0.008; c.beginPath(); c.arc(0, 0, s * 0.475, 0, TAU); c.stroke();
  c.lineWidth = s * 0.003; c.beginPath(); c.arc(0, 0, s * 0.455, 0, TAU); c.stroke();
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; c.beginPath(); c.arc(Math.cos(a) * s * 0.435, Math.sin(a) * s * 0.435, s * 0.0045, 0, TAU); c.fill(); }
  c.lineWidth = s * 0.007; star(c, 0, 0, s * 0.41, 0.5412, 8, 0); c.stroke();
  c.lineWidth = s * 0.0028; star(c, 0, 0, s * 0.385, 0.5412, 8, 0); c.stroke();
  for (let i = 0; i < 8; i++) { c.save(); c.rotate(((i + 0.5) * TAU) / 8); c.beginPath(); c.moveTo(0, -s * 0.345); c.quadraticCurveTo(s * 0.03, -s * 0.30, 0, -s * 0.255); c.quadraticCurveTo(-s * 0.03, -s * 0.30, 0, -s * 0.345); c.fill(); c.restore(); }
  for (const turn of [-0.3, 0.3]) {
    c.save(); c.rotate(turn); c.translate(turn * s * 0.17, 0);
    const w = s * 0.145, h = s * 0.29, dots = (n, y) => SPOTS[n].forEach(([a, b]) => { c.beginPath(); c.arc(a * w * 0.27, y + b * w * 0.27, w * 0.085, 0, TAU); c.fill(); });
    c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.roundRect(-w / 2 - s * 0.01, -h / 2 - s * 0.01, w + s * 0.02, h + s * 0.02, w * 0.2); c.fill(); c.globalCompositeOperation = 'source-over';
    c.lineWidth = s * 0.009; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w * 0.18); c.stroke();
    c.fillRect(-w * 0.36, -s * 0.003, w * 0.72, s * 0.006); dots(turn < 0 ? 6 : 5, -h / 4); dots(turn < 0 ? 5 : 6, h / 4); c.restore();
  }
  c.restore();
}
function emblem() { const s = 1024, k = canvas(s, s), c = k.getContext('2d'); crest(c, s); return onBlack(k); }
const onBlack = (k) => { const o = canvas(k.width, k.height), c = o.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, k.width, k.height); c.drawImage(k, 0, 0); return o; };
function mark(tall) { // the back of a tile
  const w = tall ? 512 : 1024, h = tall ? 1024 : 512, k = canvas(w, h), c = k.getContext('2d');
  c.save(); c.translate(w / 2, h / 2); if (!tall) c.rotate(Math.PI / 2);
  c.strokeStyle = c.fillStyle = '#fff'; c.lineJoin = 'round';
  c.lineWidth = 13; c.beginPath(); c.roundRect(-196, -444, 392, 888, 62); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.roundRect(-172, -420, 344, 840, 46); c.stroke();
  c.lineWidth = 13; star(c, 0, 0, 146); c.stroke(); c.lineWidth = 6; star(c, 0, 0, 106); c.stroke();
  c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill();
  for (const s of [-1, 1]) {
    c.lineWidth = 9; star(c, 0, s * 288, 82); c.stroke(); c.beginPath(); c.arc(0, s * 288, 22, 0, TAU); c.fill();
    for (const x of [-1, 1]) { c.beginPath(); c.arc(x * 118, s * 366, 12, 0, TAU); c.fill(); c.beginPath(); c.arc(x * 118, s * 186, 12, 0, TAU); c.fill(); }
  }
  c.restore();
  return onBlack(k);
}

// ---- the pictures
export const LIP = 0.075;
export function bakeTable(w, h, dpr, box, look) {
  const out = canvas(w * dpr, h * dpr), cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  if (start()) try {
    return render('table', TABLE, 0, 0, {
      D: dpr, C: [cx, cy], H: [box.w / 2, box.h / 2], RAD: box.r, W: box.rail, FELT: look.felt, DEEP: look.deep, WOOD: look.wood, DARK: look.dark, FLOOR: look.floor, FLOOR2: look.floor2, GOLD: look.gold,
      LAT: texture('lattice', lattice, true), EMB: texture('emblem', emblem), ES: Math.min(box.w, box.h) * 0.74,
    }, out);
  } catch (e) { console.warn(e.message); broken = true; gl = null; }
  const c = out.getContext('2d'), fill = (g, stops) => { stops.forEach(([at, color]) => g.addColorStop(at, color)); c.fillStyle = g; };
  c.scale(dpr, dpr);
  fill(c.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(w, h) * 0.6), [[0, css(look.floor)], [1, css(look.floor2)]]); c.fillRect(0, 0, w, h);
  const ring = (grow, y = 0) => { c.beginPath(); c.roundRect(box.x - grow, box.y - grow + y, box.w + 2 * grow, box.h + 2 * grow, box.r + grow); };
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = box.rail; c.shadowOffsetY = box.rail * 0.5;
  fill(c.createLinearGradient(0, box.y - box.rail, 0, box.y + box.h + box.rail), [[0, css(look.wood)], [1, css(look.dark)]]); ring(box.rail); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = css(look.gold); ring(3); c.fill();
  fill(c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(box.w, box.h) * 0.6), [[0, css(look.felt)], [1, css(look.deep)]]); ring(0); c.fill();
  return out;
}

// Blank tiles, standing and lying, and one point per number. unit: how many pixels a tile is wide
export function bakeSet(skin, unit) {
  const U = Math.round(unit), set = { unit: U, skin, blank: [], back: [], pips: [], tiles: new Map(), pipR: Math.max(3, Math.round(U * 0.115)) };
  const good = start();
  for (const tall of [true, false]) {
    const w = tall ? U : 2 * U, h = tall ? 2 * U : U, common = { S: tall ? [1, 2] : [2, 1], U, A: skin.a, B: skin.b, SIDE: skin.side, VEIN: skin.vein ?? skin.b, BACK: skin.back, GOLD: skin.gold, GLOSS: skin.gloss, LIP, TEX: skin.tex };
    let blank, back;
    if (good && gl) try {
      const MARK = texture('mark' + tall, () => mark(tall));
      blank = render('tile', TILE, w, h, { ...common, DOWN: 0, MARK }); back = render('tile', TILE, w, h, { ...common, DOWN: 1, MARK });
    } catch (e) { console.warn(e.message); broken = true; gl = null; }
    set.blank.push(blank ?? flatTile(w, h, U, skin, false)); set.back.push(back ?? flatTile(w, h, U, skin, true));
  }
  const r = set.pipR, size = Math.ceil(r * 3);
  for (let n = 0; n <= 9; n++) {
    const color = dotOf(skin, n);
    if (n > 1 && !Array.isArray(skin.dot)) { set.pips[n] = set.pips[1]; continue; }
    if (!n) continue;
    if (gl) try { set.pips[n] = render('pip', PIP, size, size, { U: r, C: color, FACE: skin.a, KIND: skin.pip }); continue; } catch (e) { console.warn(e.message); broken = true; gl = null; }
    const k = canvas(size, size), c = k.getContext('2d');
    c.fillStyle = css(color); c.beginPath(); c.arc(size / 2, size / 2, r * 0.86, 0, TAU); c.fill(); set.pips[n] = k;
  }
  return set;
}
function flatTile(w, h, U, skin, down) {
  const k = canvas(w, h), c = k.getContext('2d'), g = U * 0.028, box = (y, hh) => { c.beginPath(); c.roundRect(g, y, w - 2 * g, hh, U * 0.17); };
  c.fillStyle = css(skin.side); box(g, h - 2 * g); c.fill();
  const f = c.createLinearGradient(0, 0, w * 0.4, h); f.addColorStop(0, css(down ? skin.back : skin.a)); f.addColorStop(1, css(down ? skin.back : skin.b));
  c.fillStyle = f; box(g, h - 2 * g - U * LIP); c.fill();
  c.fillStyle = c.strokeStyle = css(skin.gold);
  if (down) { c.lineWidth = U * 0.03; c.beginPath(); c.roundRect(U * 0.12, U * 0.12, w - U * 0.24, h - U * 0.3, U * 0.1); c.stroke(); } else if (h > w) c.fillRect(U * 0.15, h / 2 - U * 0.05, U * 0.7, U * 0.03); else c.fillRect(w / 2 - U * 0.015, U * 0.12, U * 0.03, U * 0.7);
  return k;
}

// A finished tile at one of four turns, clockwise: 0 has the first number on top. The light always comes from the same side
export function tilePicture(set, t, turn) {
  const key = t === null ? 'back' + (turn % 2) : t * 4 + turn;
  if (t === null) return set.back[turn % 2];
  let k = set.tiles.get(key);
  if (k) return k;
  const U = set.unit, lying = turn % 2, blank = set.blank[lying], a = (t / 10) | 0, b = t % 10;
  k = canvas(blank.width, blank.height);
  const c = k.getContext('2d'), size = set.pips[1].width, step = U * 0.262, up = -(U * LIP) / 2, swap = turn === 1 || turn === 2;
  c.drawImage(blank, 0, 0);
  for (const [n, s] of [[swap ? b : a, -1], [swap ? a : b, 1]]) {
    const x = blank.width / 2 + (lying ? s * U * 0.488 : 0), y = blank.height / 2 + up + (lying ? 0 : s * U * (0.488 - LIP / 4));
    for (const [px, py] of SPOTS[n]) {
      const [dx, dy] = lying ? [-py, px] : [px, py];
      c.drawImage(set.pips[n], Math.round(x + dx * step * (lying ? 1.05 : 1) - size / 2), Math.round(y + dy * step * (lying ? 0.97 : 1.03) - size / 2));
    }
  }
  set.tiles.set(key, k);
  return k;
}
