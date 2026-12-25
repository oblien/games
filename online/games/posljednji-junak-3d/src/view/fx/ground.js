// Shapes painted on the ground: danger areas, rings, arrows, scorch marks. One dynamic mesh, one draw call for everything,
// plus one faint call that shows the same shapes through roofs. Figures stand in front of them because this is part of the 3D picture.
//
// A shape is a small grid that follows the terrain. What it looks like is computed per pixel from local coordinates (signed distances),
// so edges stay crisp at every size. `fill` runs from 0 to 1 and is full exactly at contact.
import { BufferAttribute, BufferGeometry, Color, CustomBlending, AddEquation, DynamicDrawUsage, GreaterDepth, LessEqualDepth, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector3, DoubleSide } from 'three';

export const SHAPE = { disc: 0, cone: 1, lane: 2, wave: 3, drum: 4, mend: 5, fire: 6, ice: 7, light: 8, mark: 9, smoke: 10, gold: 11, line: 12, hero: 13, arc: 14, arrow: 15, scorch: 16, dash: 17, spiral: 18, star: 19 };
const VERTICES = 14000, INDICES = 60000, LIFT = 2.4;

const VERTEX = `
attribute vec2 local;
attribute vec4 form, dye, more;
varying vec2 p;
varying vec4 f, ink, m;
uniform float shift;
uniform vec3 eye;
void main(){
p=local; f=form; ink=dye; m=more;
gl_Position=projectionMatrix*modelViewMatrix*vec4(position+eye*shift,1.);
}`;
// f = kind, radius, half angle | half width | tail, fill   m = free numbers, see the kinds
const FRAGMENT = `
varying vec2 p;
varying vec4 f, ink, m;
uniform float t, ghost;
const float TAU=6.2831853;
float sat(float v){return clamp(v,0.,1.);}
float hash(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5453);}
float noise(vec2 q){vec2 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
// distance from the border, positive inside
float pie(vec2 q,float r,float h){
float a=abs(atan(q.y,q.x));float l=length(q);
float side=a<h?(h<1.5707?l*sin(h-a):min(l*sin(min(h-a,1.5707)),l)):-l*sin(min(a-h,1.5707));
return min(r-l,side);
}
float box(vec2 q,vec2 c,vec2 h){vec2 d=h-abs(q-c);return min(d.x,d.y);}
float seg(vec2 q,vec2 a,vec2 b){vec2 d=b-a;return length(q-a-d*sat(dot(q-a,d)/dot(d,d)));}
float line(float d,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(d));}
float starShape(vec2 q,float r,float n,float k){float a=atan(q.x,-q.y),s=TAU/n;a=abs(mod(a+s*.5,s)-s*.5);vec2 e=length(q)*vec2(cos(a),sin(a));vec2 tip=vec2(r,0.),dent=r*k*vec2(cos(s*.5),sin(s*.5));vec2 d=dent-tip;return (d.x*(e.y-tip.y)-d.y*(e.x-tip.x))/length(d);}
// the four seat symbols, positive inside, size about 1
float symbol(int s,vec2 q){
if(s==0){float a=atan(q.y,q.x);float ray=abs(fract(a/TAU*8.)-.5)*2.;return max(.42-length(q),min(.95-length(q),min(length(q)-.55,(.62-ray)*length(q)*.6)));}
if(s==1){float y1=q.y+.30-.20*sin(q.x*4.6+.6),y2=q.y-.34-.20*sin(q.x*4.6+.6);return min(.95-abs(q.x),.17-min(abs(y1),abs(y2)));}
if(s==2){vec2 r=mat2(.72,-.69,.69,.72)*q;float leaf=min(1.15-length(r-vec2(.62,0.)),1.15-length(r+vec2(.62,0.)));return min(leaf,abs(r.x)-.07+step(.45,r.y)*0.);}
return -starShape(q,1.,5.,.45);
}
void main(){
int kind=int(f.x+.5);
float r=f.y,l=length(p),aa=max(.35,fwidth(p.x)+fwidth(p.y));
vec3 c=ink.rgb;
float a=0.,add=0.; // add: 1 = pure light, 0 = paint
if(kind<=2||kind==11){
// danger: filled shape that is full at contact, thick rim, dark seam for snow and sunlit road
float d=kind==0?r-l:kind==2?box(p,vec2(r*.5,0.),vec2(r*.5,f.z)):pie(p,r,f.z);
if(d<-aa)discard;
float q=kind==2?p.x/r:l/r;
float full=1.-smoothstep(f.w-aa/r,f.w+aa/r,q);
float hot=smoothstep(.72,1.,f.w);
float stripe=kind==2?smoothstep(.42,.5,abs(fract(p.x*.030-abs(p.y)*.016-t*1.9)-.5)*1.05+.0):smoothstep(.44,.5,abs(fract((p.x+p.y)*.036-t*.55)-.5)+.02);
if(kind==11){float w=abs(fract(atan(p.y,p.x)*3.2-t*.35)-.5)*2.;stripe=smoothstep(.45,.75,w)*(1.-.4*q);}
a=m.x*(.17+.09*stripe)+full*m.x*(.33+.12*stripe+.16*hot);
float front=(1.-smoothstep(0.,3.2+2.*hot,abs(q-f.w)*r))*step(.02,f.w)*step(f.w,.995);
vec3 light=kind==11?vec3(1.,.95,.72):vec3(1.,.80,.42);
c=mix(c,light,sat(front*.85+hot*full*.30));
a=max(a,front*.85*m.x);
float rim=1.-smoothstep(2.3-aa,2.3+aa,d);
float seam=(1.-smoothstep(4.4-aa,4.4+aa,d))*(1.-rim);
c=mix(c,vec3(.20,.03,.03),seam*.75);a=max(a,seam*.42);
c=mix(c,kind==11?vec3(1.,.88,.42):mix(vec3(1.,.36,.17),vec3(1.,.86,.52),hot*.8),rim);
a=max(a,rim*.96);
a*=1.-smoothstep(-.1,aa,-d);
if(m.y>0.){c=mix(c,vec3(1.,.97,.86),m.y);a=max(a,m.y*.75);} // flash at contact
a*=ink.a;
}else if(kind==3){
// wave: bright edge with a soft tail inwards. f.z = tail, m.x = light share
float d=r-l;
if(d<-aa*2.)discard;
float edge=1.-smoothstep(0.,f.z*.16+aa,abs(d-f.z*.10));
float tail=d>0.?pow(sat(1.-d/f.z),2.2):0.;
a=ink.a*max(edge,tail*.55);add=m.x;c=mix(c,vec3(1.),edge*.35);
}else if(kind==4||kind==5||kind==8||kind==10){
float d=r-l;if(d<-aa)discard;
float ang=atan(p.y,p.x);
if(kind==4){ // drum: laced rim like the ropes of a drum, beats run outwards
float z=abs(fract(ang/TAU*22.)-.5)*2.;
float lace=line(d-3.-z*9.,1.35,aa);
float beat=pow(sat(1.-abs(fract(l/r-t*1.1)-.5)*2.),7.);
a=max(max(lace,line(d-1.4,1.4,aa)),line(d-13.6,1.2,aa)*.8)*.92+beat*.20*(l/r)+.055;
}else if(kind==5){ // mend: grid of plus signs, soft rim
vec2 g=fract(p/27.+.5)-.5;g*=27.;float s=min(max(abs(g.x)-6.,abs(g.y)-1.9),max(abs(g.y)-6.,abs(g.x)-1.9));float s2=min(s,1e3);
float puls=.55+.45*sin(t*4.-l*.06);
a=max(line(d-1.6,1.6,aa)*.95,(1.-smoothstep(-aa,aa,s2))*.42*puls*sat(d/14.))+.10;
}else if(kind==8){ // light: warm pool, slow dashes at the rim
float dash=smoothstep(.30,.36,abs(fract(ang/TAU*28.+t*.05)-.5));
a=.30*pow(sat(1.-l/r),1.4)+line(d-2.,1.3,aa)*dash*.65;add=.75;
}else{ // smoke: soft, uneven
float n=noise(p*.055+t*.22)*.6+noise(p*.13-t*.3)*.4;
a=sat(d/(r*.42))*(.34+.42*n);
}
a*=ink.a;
}else if(kind==6){ // fire: charred ground, glowing cracks
float d=r-l+7.*(noise(p*.11)-.5);if(d<0.)discard;
float n=noise(p*.09+vec2(0.,t*.9))*.55+noise(p*.21-t*.7)*.45;
float heat=smoothstep(.36,.78,n)*sat(d/(r*.35));
c=mix(vec3(.16,.06,.03),mix(vec3(.95,.24,.03),vec3(1.,.72,.20),smoothstep(.55,.85,n)),heat);
a=ink.a*(.62+.3*heat)*sat(d/7.);add=heat*.35;
}else if(kind==7){ // ice: pale sheet, cracks, white rim
float d=r-l+5.*(noise(p*.07+3.)-.5);if(d<0.)discard;
float k=abs(noise(p*.055)-.5)*2.,k2=abs(noise(p*.12+9.)-.5)*2.;
float crack=(1.-smoothstep(.0,.05,k))+.6*(1.-smoothstep(.0,.06,k2));
float glint=smoothstep(.86,.97,noise(p*.18+vec2(t*.15,0.)));
c=mix(c,vec3(1.),sat(crack*.8+glint+(1.-smoothstep(1.5,4.5,d))));
a=ink.a*(.46+.3*sat(crack)+.3*glint+.45*(1.-smoothstep(1.5,4.5,d)));
}else if(kind==9){ // mark: "over here", chevrons run to the middle
float d=r-l;if(d<-aa)discard;
float ang=atan(p.y,p.x),s=TAU/4.,b=mod(ang+t*.5+s*.5,s)-s*.5;vec2 q=l*vec2(cos(b),sin(b));
float run=fract(-t*1.2);float x=q.x-r*(.42+.40*run);
float chev=max(line(x+abs(q.y)*-.8,3.,aa)*step(abs(q.y),11.),0.)*sin(run*3.1416);
a=ink.a*max(max(line(d-2.6,2.6,aa),line(d-9.,1.,aa)*.6),max(chev,.14+.10*sin(t*6.)));
}else if(kind==12){ // aim line: thin and dashed, then thick and steady. m.x = locked
float w=mix(1.15,3.2,m.x),d=abs(p.y);
float dash=mix(smoothstep(.22,.28,abs(fract(p.x*.045-t*2.4)-.5)),1.,m.x);
float core=1.-smoothstep(w-aa,w+aa,d),glow=(1.-smoothstep(w,w*3.6+2.,d))*.34;
float end=sat((r-p.x)/60.)*sat((p.x-6.)/8.);
c=mix(c,vec3(1.,.93,.78),core*m.x*.75);
a=ink.a*max(core*dash,glow)*end;
}else if(kind==13){
// hero: seat ring with symbol. f.z = stamina, f.w = health, m = symbol, own, warning, pulse
if(l>r+3.)discard;
float ang=atan(p.y,p.x); // 0 = right, PI/2 = towards the camera
float turnFromBack=fract((ang+1.5707963)/TAU+1.); // 0 at the far side, clockwise
float bottom=abs(atan(sin(ang-1.5707963),cos(ang-1.5707963)));
float gap=smoothstep(.40,.44,bottom); // room for the symbol
float ring=line(l-(r-3.4),1.75+m.y*.55,aa)*gap;
float back=line(l-(r-3.4),3.3+m.y*.6,aa)*gap;
// health is the thick outer ring, stamina the thin inner arc. Both start beside the symbol and end at the far side
float share=sat((3.1416-bottom)/2.70); // 0 beside the symbol... 1 behind it on both sides
float hp=step(1.-share,f.w);
float worn=sat((.35-f.w)*6.);
vec3 seat=ink.rgb;
c=mix(vec3(.07,.09,.11),mix(seat,mix(seat,vec3(1.,.27,.16),.85),worn*(.6+.4*sin(t*9.))),ring*hp);
a=max(back*.62,ring*hp*.98);
float st=line(l-(r-8.4),1.05,aa)*gap;
float full=step(1.-share,f.z);
c=mix(c,mix(vec3(.10,.12,.14),mix(vec3(1.,.42,.25),vec3(.98,.97,.90),sat(f.z*3.4)),full),st);
a=max(a,st*mix(.34,.92,full)*(.25+.75*m.y));
vec2 q=(p-vec2(0.,r-4.2))/vec2(6.9);
float s=symbol(int(m.x+.5),q);
float plate=1.-smoothstep(1.28-aa*.14,1.28+aa*.14,length(q));
c=mix(c,vec3(.07,.09,.11),plate);a=max(a,plate*.80);
float mark=smoothstep(-aa*.10,aa*.10,s);
c=mix(c,seat,mark*plate);a=max(a,mark*plate);
float glow=(1.-smoothstep(0.,r,l))*.16*m.y+m.w*.35*(1.-smoothstep(0.,r+3.,l));
c=mix(c,seat,step(a,glow));add=step(a,glow)*.8;a=max(a,glow);
a*=ink.a;
}else if(kind==14){ // progress ring. f.z = width, f.w = share, m.x = strength of the unfilled part
if(abs(l-r+f.z)>f.z+aa)discard;
float s=fract((atan(p.y,p.x)+1.5707963)/TAU+1.);
float band=line(l-r+f.z,f.z*.72,aa),dark=line(l-r+f.z,f.z,aa);
float on=step(s,f.w);
c=mix(vec3(.05,.08,.09),mix(c,vec3(1.),.18*(1.-smoothstep(0.,.05,abs(s-f.w)))),band*max(on,m.x));
a=ink.a*max(dark*.55,band*mix(m.x,1.,on));
}else if(kind==15){ // arrow along x. r = length, f.z = half width of the shaft, m.x = how strongly it pulls
float head=f.z*3.1;
float d=max(box(p,vec2((r-head)*.5+f.w*.5,0.),vec2((r-head-f.w)*.5,f.z)),min((r-p.x)*.62-abs(p.y)*.79,p.x-(r-head)));
if(d<-3.2)discard;
float body=smoothstep(-aa,aa,d);
c=mix(vec3(.06,.07,.09),mix(c,vec3(1.),.35*smoothstep(.3,.5,abs(fract(p.x*.05-t*2.)-.5))),body);
a=ink.a*mix(.62*smoothstep(-3.2,-1.,d),1.,body);
}else if(kind==16){ // scorch or crater, m.x = 1: cracks
float n=noise(p*.10+m.y)*.5+noise(p*.23+m.y)*.5;
float d=1.-l/(r*(.72+.5*n));if(d<0.)discard;
float ang=atan(p.y,p.x);
float ray=1.-smoothstep(.0,.09,abs(fract(ang/TAU*7.+.25*noise(vec2(l*.12,m.y)))-.5)*l/r*1.5);
a=ink.a*max(smoothstep(0.,.5,d)*.55,ray*m.x*smoothstep(0.,.25,d)*.85);
}else if(kind==17){ // dashed circle for reaches, m.x = number of dashes, m.y = turn speed
float d=r-l;if(d<-aa)discard;
float s=fract((atan(p.y,p.x)+t*m.y)/TAU*m.x);
a=ink.a*max(line(d-1.6,1.6,aa)*step(.38,s),.05);
}else if(kind==18){ // dust spiral of the Kolo, f.w = age
float d=r-l;if(d<0.)discard;
float s=fract(atan(p.y,p.x)/TAU*3.+l/r*1.4-f.w*1.6);
a=ink.a*pow(sat(1.-abs(s-.5)*3.2),1.5)*sat(d/20.)*smoothstep(.25,.6,l/r);add=.25;
}else{ // star burst, f.z = points
float d=-starShape(p,r,max(3.,f.z),.36);if(d<0.)discard;
a=ink.a*smoothstep(0.,aa,d);add=m.x;
}
if(ghost>.5)a*=.42;
if(a<.004)discard;
gl_FragColor=vec4(c*a,a*(1.-add));
}`;

/** Grids shared by all shapes of one sort: unit coordinates and triangles */
const polar = (rings, sides) => {
  const at = [[0, 0]], order = [];
  for (let i = 1; i <= rings; i++) for (let k = 0; k < sides; k++) at.push([i / rings, k / sides]);
  for (let k = 0; k < sides; k++) order.push(0, 1 + k, 1 + ((k + 1) % sides));
  for (let i = 1; i < rings; i++) for (let k = 0; k < sides; k++) { const a = 1 + (i - 1) * sides + k, b = 1 + (i - 1) * sides + ((k + 1) % sides), c = a + sides, d = b + sides; order.push(a, c, d, a, d, b); }
  return { at, order };
};
const table = (nx, ny) => {
  const at = [], order = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) at.push([i / nx, j / ny]);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; order.push(a, a + nx + 1, a + nx + 2, a, a + nx + 2, a + 1); }
  return { at, order };
};
const GRIDS = { small: polar(1, 14), disc: polar(3, 22), wide: polar(5, 34), cone: table(9, 3), lane: table(9, 2), quad: table(3, 3), long: table(16, 1) };
const color = new Color();
const dyes = new Map();
const dyeOf = (c) => { let v = dyes.get(c); if (!v) { color.set(c); color.convertLinearToSRGB(); dyes.set(c, (v = [color.r, color.g, color.b])); } return v; };

export class GroundInk {
  constructor() {
    const g = (this.geometry = new BufferGeometry()), add = (name, size) => { const a = new BufferAttribute(new Float32Array(VERTICES * size), size).setUsage(DynamicDrawUsage); g.setAttribute(name, a); return a; };
    this.position = add('position', 3); this.local = add('local', 2); this.form = add('form', 4); this.dye = add('dye', 4); this.more = add('more', 4);
    g.setIndex((this.order = new BufferAttribute(new Uint16Array(INDICES), 1).setUsage(DynamicDrawUsage)));
    this.eye = new Vector3(0, 0.578, 0.816);
    const material = (ghost) => new ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: DoubleSide, forceSinglePass: true,
      depthFunc: ghost ? GreaterDepth : LessEqualDepth, polygonOffset: !ghost, polygonOffsetFactor: -2.5, polygonOffsetUnits: -8,
      blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
      uniforms: { t: (this.t ??= { value: 0 }), ghost: { value: ghost ? 1 : 0 }, eye: { value: this.eye }, shift: { value: ghost ? 112 : 0 } },
    });
    this.mesh = new Mesh(g, material(false)); this.mesh.renderOrder = 0.5;
    // Only what stands more than a hero's height in front hides a shape: roofs and trees, never a figure.
    this.ghost = new Mesh(g, material(true)); this.ghost.renderOrder = 0.6;
    for (const m of [this.mesh, this.ghost]) m.frustumCulled = false;
    this.patches = new WeakMap();
    this.vertices = this.indices = 0;
    this.groundY = () => 0;
  }
  begin(stage) { this.vertices = this.indices = 0; this.t.value = stage.time % 1000; this.groundY = stage.groundY; if (stage.lens) this.eye.copy(stage.lens); this.stage = stage; }
  /**
   * @param {object|null} key   a persistent object: its grid is only computed again when the shape moves. null = every frame
   * @param {number} kind       SHAPE
   * @param {{x:number, y:number, a?:number, r:number, b?:number, fill?:number, color?:string|number, alpha?:number, more?:number[], lift?:number, grid?:string}} s   b = half angle, half width or tail
   */
  add(key, kind, { x, y, a = 0, r, b = 0, fill = 0, color: c = '#e2471b', alpha = 1, more = NONE, lift = LIFT, grid }) {
    if (alpha <= 0.004 || r <= 0) return;
    const g = GRIDS[grid ?? (kind === SHAPE.cone || kind === SHAPE.gold ? 'cone' : kind === SHAPE.lane || kind === SHAPE.arrow ? 'lane' : kind === SHAPE.line ? 'long' : kind === SHAPE.hero ? 'quad' : r < 30 ? 'small' : r < 110 ? 'disc' : 'wide')];
    const n = g.at.length;
    if (this.vertices + n > VERTICES || this.indices + g.order.length > INDICES || !this.stage.visible(x, this.groundY(x, y), y, r + 10)) return;
    let patch = key && this.patches.get(key)?.get(kind);
    if (!patch || patch.g !== g || patch.x !== x || patch.y !== y || patch.a !== a || patch.r !== r || patch.b !== b || patch.lift !== lift) {
      patch ??= { points: new Float32Array(n * 5) };
      if (patch.points.length !== n * 5) patch.points = new Float32Array(n * 5);
      Object.assign(patch, { g, x, y, a, r, b, lift });
      this.shape(patch, kind);
      if (key) { let own = this.patches.get(key); if (!own) this.patches.set(key, (own = new Map())); own.set(kind, patch); }
    }
    const [cr, cg, cb] = dyeOf(c), P = this.position.array, L = this.local.array, F = this.form.array, D = this.dye.array, M = this.more.array, points = patch.points;
    for (let i = 0, v = this.vertices; i < n; i++, v++) {
      const s = i * 5;
      P[v * 3] = points[s]; P[v * 3 + 1] = points[s + 1]; P[v * 3 + 2] = points[s + 2];
      L[v * 2] = points[s + 3]; L[v * 2 + 1] = points[s + 4];
      F[v * 4] = kind; F[v * 4 + 1] = r; F[v * 4 + 2] = b; F[v * 4 + 3] = fill;
      D[v * 4] = cr; D[v * 4 + 1] = cg; D[v * 4 + 2] = cb; D[v * 4 + 3] = alpha;
      M[v * 4] = more[0] ?? 0; M[v * 4 + 1] = more[1] ?? 0; M[v * 4 + 2] = more[2] ?? 0; M[v * 4 + 3] = more[3] ?? 0;
    }
    const O = this.order.array;
    for (let i = 0, o = this.indices; i < g.order.length; i++, o++) O[o] = g.order[i] + this.vertices;
    this.vertices += n; this.indices += g.order.length;
  }
  shape(patch, kind) {
    const { g, x, y, a, r, b, lift, points } = patch, cos = Math.cos(a), sin = Math.sin(a), edge = 3;
    const cone = kind === SHAPE.cone || kind === SHAPE.gold, strip = kind === SHAPE.lane || kind === SHAPE.arrow || kind === SHAPE.line;
    const side = kind === SHAPE.line ? 14 : kind === SHAPE.arrow ? b * 3.6 : b + edge;
    for (let i = 0; i < g.at.length; i++) {
      const [u, v] = g.at[i];
      let lx, ly;
      if (cone) { const h = Math.min(Math.PI, b + 0.12), q = (u - 0.5) * 2 * h, l = v * (r + edge); lx = Math.cos(q) * l; ly = Math.sin(q) * l; }
      else if (strip) { lx = -edge + u * (r + edge * 2); ly = (v - 0.5) * 2 * side; }
      else if (g === GRIDS.quad) { lx = (u - 0.5) * 2 * (r + 8); ly = (v - 0.5) * 2 * (r + 8); }
      else { const q = v * Math.PI * 2, l = u * (r + edge) * (u === 1 ? 1.035 : 1); lx = Math.cos(q) * l; ly = Math.sin(q) * l; }
      const wx = x + lx * cos - ly * sin, wy = y + lx * sin + ly * cos, s = i * 5;
      points[s] = wx; points[s + 1] = this.groundY(wx, wy) + lift; points[s + 2] = wy; points[s + 3] = lx; points[s + 4] = ly;
    }
  }
  finish() {
    const on = this.indices > 0;
    this.mesh.visible = this.ghost.visible = on;
    if (!on) return;
    for (const a of [this.position, this.local, this.form, this.dye, this.more]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.vertices * a.itemSize); a.needsUpdate = true; }
    this.order.clearUpdateRanges(); this.order.addUpdateRange(0, this.indices); this.order.needsUpdate = true;
    this.geometry.setDrawRange(0, this.indices);
  }
}
const NONE = [];
