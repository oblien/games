// WORLD. Pieces that fly for a moment. The CPU only writes a piece once, when it is born: 20 numbers in a ring buffer.
// The vertex shader works out where it is at any time, so a hundred stalks of hay cost nothing per frame.
// Two pools of pieces (matte and luminous) and one of marks on the ground: three draw calls for every effect of the game.
import { AddEquation, CustomBlending, DoubleSide, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, ZeroFactor } from 'three';
import { LAND_GLSL } from '../engine/shaders.js';

/** What a piece looks like. Order = number in the shader. */
export const SHAPES = Object.freeze(['puff', 'star', 'spark', 'straw', 'chip', 'leaf', 'lump', 'log', 'drop', 'arc', 'glow', 'fly', 'twinkle', 'note', 'heart', 'ring', 'streak', 'feather']);
/** What a mark on the ground looks like */
export const MARKS = Object.freeze(['ring', 'charge', 'path', 'cone', 'glow', 'ripple', 'crack', 'circle']);
/** Pieces that shine. They live in the second pool and feed the glow pass. */
export const LUMINOUS = new Set(['star', 'spark', 'glow', 'fly', 'twinkle', 'note', 'heart', 'ring', 'arc']);
export const STRIDE = 20;

const PIECE_VERT = `
attribute vec4 birth;   // x y z, time of birth
attribute vec4 speed;   // velocity, life. fly: where on the screen it goes (-1..1), bend, life
attribute vec4 shape;   // size at birth, size at the end, gravity, drag
attribute vec4 tone;    // colour, kind
attribute vec4 more;    // floor, turns per second, dice 0..1, width
uniform float now,aspect;
varying vec2 at;
varying vec3 dye;
varying float kind,k,dice;
void main(){
  float t=now-birth.w;
  k=t/speed.w; kind=tone.w; dye=tone.rgb; dice=more.z; at=position.xy*2.;
  if(t<0.||k>=1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
  int m=int(kind+.5);
  float size=mix(shape.x,shape.y,1.-(1.-k)*(1.-k));
  if(m==11){
    // stars that a house has earned fly up to its crest
    vec4 c=projectionMatrix*viewMatrix*vec4(birth.xyz,1.);
    float e=k*k*(3.-2.*k); e*=e;
    vec2 a=c.xy/c.w,b=speed.xy,side=vec2(b.y-a.y,a.x-b.x);
    vec2 q=mix(a,b,e)+side*speed.z*sin(3.14159*e)+vec2(sin(dice*40.),cos(dice*40.))*.05*sin(3.14159*min(1.,k*2.2));
    float turn=more.y*t+dice*6.;
    vec2 p=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*position.xy*size*(1.+.5*sin(3.14159*k))*smoothstep(0.,.1,k);
    gl_Position=vec4(q+p*vec2(1./aspect,1.),-.98,1.);
    return;
  }
  float drag=shape.w,f=drag>.01?(1.-exp(-drag*t))/drag:t,fall=drag>.01?(t-f)/drag:.5*t*t;
  vec3 p=birth.xyz+speed.xyz*f;
  p.y-=shape.z*fall;
  float ground=more.x+size*.3,under=ground-p.y;
  bool lies=under>0.&&shape.z>0.;
  if(lies) p.y=ground+.22*abs(sin(under*2.6))*exp(-under*1.5);
  size*=smoothstep(0.,.07,k+.02)*(1.-smoothstep(m==0?1.:.8,1.,k));
  vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x),up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
  vec2 q=position.xy*vec2(more.w,1.);
  if(m==2||m==8||m==16){
    // drawn along its way
    vec3 v=speed.xyz*(drag>.01?exp(-drag*t):1.)-vec3(0.,shape.z*(drag>.01?(1.-exp(-drag*t))/drag:t),0.);
    float fast=length(v);
    vec3 dir=v/max(fast,.001),side=normalize(cross(dir,p-cameraPosition)+vec3(1.e-5));
    p+=(dir*position.y*(m==8?1.+.05*fast:1.+.22*fast)+side*q.x)*size;
  } else if(m==3||m==4||m==5||m==17){
    // tumbles through the air, lies flat when it has landed
    float a=more.y*t*(lies?0.:1.)+dice*6.3,b=lies?1.45:more.y*.8*t+dice*17.;
    vec3 ax=vec3(cos(a),sin(a)*sin(b),sin(a)*cos(b)),ay=vec3(-sin(a),cos(a)*sin(b),cos(a)*cos(b));
    if(m==5||m==17) p.xz+=vec2(sin(t*3.1+dice*9.),cos(t*2.6+dice*7.))*.22*(1.-k)*float(!lies);
    p+=(ax*q.x+ay*q.y)*size;
    dye*=.82+.3*abs(normalize(cross(ax,ay)).y);
  } else {
    float a=m==12?0.:more.y*t+(m==0||m==6||m==7||m==4?dice*6.3:m==9?dice:.0);
    q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
    p+=(right*q.x+up*q.y)*size;
  }
  // everything stands a little nearer than the figure it belongs to
  vec4 c=projectionMatrix*viewMatrix*vec4(p+normalize(cameraPosition-p)*.35,1.);
  gl_Position=c;
}`;
const PIECE_FRAG = `
uniform sampler2D relief;
uniform float dusk,flash,now;
varying vec2 at;
varying vec3 dye;
varying float kind,k,dice;
float starShape(vec2 p,float r,float inner){
  const vec2 k1=vec2(.809017,-.587785),k2=vec2(-.809017,-.587785);
  p.x=abs(p.x); p-=2.*max(dot(k1,p),0.)*k1; p-=2.*max(dot(k2,p),0.)*k2; p.x=abs(p.x); p.y-=r;
  vec2 b=inner*vec2(.587785,.809017)-vec2(0.,1.);
  float h=clamp(dot(p,b)/dot(b,b),0.,r);
  return length(p-b*h)*sign(p.y*b.x-p.x*b.y);
}
void main(){
  float r=length(at),a=0.,bright=0.;
  vec3 c=dye;
  int m=int(kind+.5);
  if(m==0){
    // a dab of paint that is eaten from its edge
    float n=texture2D(relief,at*.13+vec2(dice*7.3,dice*3.1)).r*1.1+texture2D(relief,at*.34+dice*5.).r*.4;
    a=smoothstep(0.,.14,(1.-r*r)*1.05+n*.8-.62-k*1.25)*.9;
    c*=.84+.24*smoothstep(-.8,.7,at.y+(n-.6)*1.2);
  } else if(m==1||m==11){
    float d=starShape(at,.86,.46),rim=smoothstep(.0,-.05,d);
    a=rim; c=mix(vec3(.36,.2,.08),mix(dye,vec3(1.,.97,.8),smoothstep(.35,-.4,at.y+at.x*.4)*.6),smoothstep(-.06,-.12,d));
    bright=.25;
  } else if(m==2){
    a=(1.-smoothstep(.35,1.,abs(at.x)))*smoothstep(-1.,.75,at.y)*(1.-smoothstep(.82,1.,at.y)); bright=.8; c=mix(dye,vec3(1.,.96,.8),smoothstep(.1,.9,at.y)*.6);
  } else if(m==3){
    a=1.-smoothstep(.86,1.,max(abs(at.x),abs(at.y))); c*=.86+.26*at.y;
  } else if(m==4){
    float d=max(abs(at.x)*.92+abs(at.y)*.4,abs(at.y)*.95+at.x*.22); a=1.-smoothstep(.72,.78,d); c*=.8+.35*step(at.x*.7+at.y,.1);
  } else if(m==5){
    float d=abs(at.x)*1.7+at.y*at.y; a=1.-smoothstep(.9,1.,d); c*=1.-.3*smoothstep(.12,0.,abs(at.x));
  } else if(m==6){
    float n=texture2D(relief,at*.2+dice*3.).r; a=1.-smoothstep(.84,.92,r+(n-.45)*.4);
    c*=.66+.42*smoothstep(-.8,.7,at.y-at.x*.4+(n-.45)*.8);
  } else if(m==7){
    vec2 q=abs(at)-vec2(.78,.8); float d=length(max(q,0.))+min(max(q.x,q.y),0.); a=1.-smoothstep(.1,.18,d);
    c=mix(c*(.62+.5*smoothstep(.8,-.5,at.x)),vec3(.92,.74,.48),smoothstep(.62,.68,at.y)); 
  } else if(m==8){
    float w=mix(.9,.12,smoothstep(-.4,1.,-at.y)); a=1.-smoothstep(w-.15,w,abs(at.x)+max(0.,at.y-.35)*.8); a*=1.-smoothstep(.86,1.,abs(at.y)); c=mix(c,vec3(1.),.55*smoothstep(.3,.0,length(at-vec2(-.25,.3))));
  } else if(m==9){
    float ang=atan(at.y,at.x); a=(1.-smoothstep(.07,.12,abs(r-.84)))*smoothstep(.95,.7,abs(ang)); bright=.35; a*=1.-k*k;
  } else if(m==10){
    a=pow(max(0.,1.-r),2.)*(1.-k)*(.85+.15*sin(now*17.+dice*30.)); bright=1.;
  } else if(m==12){
    vec2 q=abs(at); float ray=max(0.,1.-q.x*q.x*60.-q.y)+max(0.,1.-q.y*q.y*60.-q.x),disc=pow(max(0.,1.-r*2.2),2.);
    a=min(1.,ray+disc*2.)*sin(3.14159*min(1.,k*1.02)); bright=.85; c=mix(dye,vec3(1.),disc);
  } else if(m==13){
    vec2 q=at-vec2(-.28,-.52); q=vec2(q.x*.94+q.y*.34,q.y*.94-q.x*.34); float head=length(q*vec2(1.,1.45))-.32;
    float stem=max(abs(at.x-.01)-.055,abs(at.y-.12)-.66),flag=max(abs(at.x-.24+.25*(at.y-.5))-.24,abs(at.y-.6+.55*at.x)-.12);
    float d=min(head,min(stem,flag)); a=1.-smoothstep(.0,.05,d-.05); c=mix(vec3(.2,.1,.07),dye,1.-smoothstep(-.03,.02,d)); bright=.2; a*=1.-smoothstep(.7,1.,k);
  } else if(m==14){
    vec2 q=vec2(abs(at.x),-at.y*.95+.12); float d=length(q-vec2(.36,-.24))-.42; d=min(d,max(q.x*.78+q.y*.63-.52,-q.y-.2)); a=1.-smoothstep(0.,.05,d); c=mix(dye,vec3(1.,.9,.9),smoothstep(.2,.0,length(at-vec2(-.35,.35)))*.6); bright=.2;
  } else if(m==15){
    a=(1.-smoothstep(.05,.1,abs(r-.86+.06*k)))*(1.-k); bright=.5;
  } else if(m==16){
    a=(1.-smoothstep(.2,1.,abs(at.x)))*sin(1.5708*(1.-abs(at.y)))*(1.-k)*.8; 
  } else {
    float d=abs(at.x)*2.4*(1.1-.3*at.y)+at.y*at.y; a=1.-smoothstep(.85,1.,d); c*=.9+.2*at.x;
  }
  #ifndef LIGHT
    c*=mix(vec3(1.),vec3(.52,.63,.78),dusk);
    c+=flash*.3;
  #endif
  if(a<.004) discard;
  gl_FragColor=vec4(c*a,a*(1.-bright*.7));
}`;
const MARK_VERT = `
attribute vec4 birth;   // x z, turn, time of birth
attribute vec4 speed;   // half width, half length, life, grows from this share
attribute vec4 shape;   // moves x, z per second, lift, strength
attribute vec4 tone;    // colour, kind
attribute vec4 more;    // dice, share, -, -
uniform float now,waterY;
uniform float elapsed;
varying vec2 at,part;
varying vec3 dye;
varying float kind,k,power;
${LAND_GLSL}
void main(){
  float t=now-birth.w;
  k=t/speed.z; kind=tone.w; dye=tone.rgb; at=position.xy*2.; part=vec2(speed.y,more.y); power=shape.w;
  if(t<0.||k>=1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
  float s=mix(speed.w,1.,1.-(1.-k)*(1.-k)),c=cos(birth.z),n=sin(birth.z);
  vec2 q=at*speed.xy*s,p=birth.xy+shape.xy*t+vec2(q.x*c+q.y*n,q.y*c-q.x*n);
  float y=landAt(p).r+.05;
  if(int(kind+.5)==5) y=max(y,waterY+.06);
  vec3 w=vec3(p.x,y+shape.z,p.y);
  // a hand nearer than the grass roots, so the ground never swallows it
  gl_Position=projectionMatrix*viewMatrix*vec4(w+normalize(cameraPosition-w)*.42,1.);
}`;
const MARK_FRAG = `
uniform sampler2D relief;
uniform float dusk,now;
varying vec2 at,part;
varying vec3 dye;
varying float kind,k,power;
void main(){
  float r=length(at),a=0.,bright=0.;
  vec3 c=dye;
  int m=int(kind+.5);
  float brush=texture2D(relief,at*.31+power).r;
  if(m==0){ a=smoothstep(.0,.05,r-.8+.14*k+.05*brush)*(1.-smoothstep(.0,.04,r-.98+.05*brush))*(1.-k*k); bright=.4; c=mix(dye,vec3(1.,.98,.9),.3*step(.94,r)); }
  else if(m==1){
    // the line Bato is about to run: chevrons that hurry away from him
    float y=at.y*.5+.5,edge=smoothstep(.72,.8,abs(at.x))*(1.-smoothstep(.93,1.,abs(at.x))),stripe=fract(y*part.x*.62-now*2.6+abs(at.x)*.5);
    a=(max(edge*.9,smoothstep(.45,.5,stripe)*(1.-smoothstep(.86,.92,stripe))*step(abs(at.x),.74)*.72)+.13)*smoothstep(0.,.05,y)*(1.-smoothstep(.86,1.,y)); bright=.3;
  } else if(m==2){
    float y=at.y*.5+.5,dash=fract(y*part.x*1.3-now*1.4);
    a=smoothstep(.0,.1,dash)*(1.-smoothstep(.52,.62,dash))*(1.-smoothstep(.55,.95,abs(at.x)))*(1.-y)*.75; bright=.3;
  } else if(m==3){
    // the cone of a shout: rings that run away from the mouth. y points where the shout goes
    vec2 q=vec2(at.x,at.y*.5+.5); float l=length(q),ang=abs(atan(q.x,q.y)),wave=fract(l*3.2-k*3.4);
    a=smoothstep(.62,.8,wave)*(1.-smoothstep(.94,1.,wave))*smoothstep(.66,.56,ang)*step(l,min(1.,k*2.4+.1))*(1.-smoothstep(.7,1.,l))*(1.-k)*.85; bright=.35;
  } else if(m==4){ a=pow(max(0.,1.-r),1.6)*sin(3.14159*min(1.,k+.04)); bright=.75; }
  else if(m==5){ float q=r+(brush-.45)*.1; a=(smoothstep(.06,.0,abs(q-.9))+.6*smoothstep(.05,.0,abs(q-.62)))*(1.-k)*.75; bright=.1; }
  else if(m==6){
    float ang=atan(at.y,at.x),n=texture2D(relief,vec2(ang*.35+power,r*.2)).r; a=(1.-smoothstep(.0,.05,r-.35-.75*n))*(1.-smoothstep(.5,1.,k))*.5;
  } else { float d=abs(r-.96); a=(1.-smoothstep(.012,.03,d))*.9*(1.-smoothstep(.8,1.,k)); bright=.2; }
  a*=power>1.?1.:max(power,.0);
  c*=mix(vec3(1.),vec3(.62,.72,.86),dusk*(1.-bright));
  if(a<.004) discard;
  gl_FragColor=vec4(c*a,a*(1.-bright*.6));
}`;

/** One ring buffer of instances. `held` seats at the front are rewritten every frame by whoever holds them. */
function ring(max, held, shape, vertexShader, fragmentShader, uniforms, more) {
  const total = max + held, data = new Float32Array(total * STRIDE), buffer = new InstancedInterleavedBuffer(data, STRIDE, 1), g = new InstancedBufferGeometry();
  buffer.setUsage(DynamicDrawUsage);
  g.setIndex(shape.index);
  g.setAttribute('position', shape.attributes.position);
  ['birth', 'speed', 'shape', 'tone', 'more'].forEach((name, i) => g.setAttribute(name, new InterleavedBufferAttribute(buffer, 4, i * 4)));
  g.instanceCount = total;
  // Colours are already multiplied with their cover, so one mesh can hold paint and light. Alpha feeds the glow pass.
  const mesh = new Mesh(g, new ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: DoubleSide, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, ...more }));
  mesh.frustumCulled = false;
  mesh.visible = false;
  let next = 0, cap = max, until = -1, dirty = false;
  const pool = {
    mesh, data, held, max,
    /** Newest time at which something is still alive */
    get until() { return until; },
    /** Twenty numbers of one piece. seat: a held seat, otherwise the oldest piece makes room. @returns {number} offset */
    write(seat, now, dies) {
      const i = seat >= 0 ? seat : held + next;
      if (seat < 0) next = (next + 1) % cap;
      if (dies > until) until = dies;
      dirty = true;
      return i * STRIDE;
    },
    /** Pieces alive at a moment */
    alive(now, lifeAt = 7) {
      let n = 0;
      for (let o = 0; o < data.length; o += STRIDE) if (data[o + lifeAt] > 0 && now >= data[o + 3] && now < data[o + 3] + data[o + lifeAt]) n++;
      return n;
    },
    flush(now) {
      mesh.visible = now < until;
      if (dirty) buffer.needsUpdate = true;
      dirty = false;
    },
    limit(share) {
      cap = Math.max(16, Math.round(max * share));
      next %= cap;
    },
    clear() {
      data.fill(0);
      until = -1;
      dirty = true;
    },
  };
  return pool;
}

/**
 * @param {import('../engine/ink.js').Ink} ink
 * @param {{pieces:number, lights:number, marks:number, heldLights:number, heldMarks:number}} size
 */
export function createPools(ink, { pieces, lights, marks, heldLights, heldMarks }) {
  const u = ink.uniforms, shared = { now: { value: 0 }, aspect: { value: 1.6 }, relief: u.relief, dusk: u.dusk, flash: u.flash };
  const ground = { ...shared, waterY: u.waterY, elapsed: u.elapsed, landMap: u.landMap, treadMap: u.treadMap, clover: u.clover, wind: u.wind, rings: u.rings, breeze: u.breeze, cloverOn: u.cloverOn };
  const quad = new PlaneGeometry(1, 1), carpet = new PlaneGeometry(1, 1, ink.phone ? 6 : 8, ink.phone ? 6 : 8);
  const matte = ring(pieces, 0, quad, PIECE_VERT, PIECE_FRAG, shared), light = ring(lights, heldLights, quad, PIECE_VERT, PIECE_FRAG, shared, { defines: { LIGHT: 1 }, blendDstAlpha: OneMinusSrcAlphaFactor }), mark = ring(marks, heldMarks, carpet, MARK_VERT, MARK_FRAG, ground);
  mark.mesh.renderOrder = -2;
  for (const p of [mark, matte, light]) ink.air.add(p.mesh);
  return { matte, light, mark, shared };
}
