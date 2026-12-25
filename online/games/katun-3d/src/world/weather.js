// WORLD. The air: rain, snow, petals and leaves, the curtain between two seasons, gust streaks, smoke, birds.
// Falling things live in the vertex shader. The box they fill follows the camera and wraps, so they never run out.
import { Color, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, Vector3, Vector4 } from 'three';
import { lcg, MeshBuilder, TAU } from '../engine/kit.js';
import { LAND_GLSL } from '../engine/shaders.js';
import { clamp01, lerp, smooth } from './field.js';

/** Kinds of flakes per season: colours, metres per second down, sway, size, how many of all */
const FLAKES = [
  { hue: ['#ffe9f0', '#f7b9cc', '#ffffff'], fall: 0.55, sway: 0.5, size: 0.13, share: 0.1 },
  { hue: ['#fff6d2', '#f4e6a4', '#ffffff'], fall: -0.08, sway: 0.9, size: 0.06, share: 0.14 },
  { hue: ['#da7631', '#e9b03c', '#b4472a'], fall: 0.8, sway: 0.8, size: 0.2, share: 0.24 },
  { hue: ['#ffffff', '#e4f0fb', '#ffffff'], fall: 1.25, sway: 0.45, size: 0.1, share: 1 },
];
const FLAKE_VERT = `
attribute vec4 seat;
uniform vec4 box;      // middle of the box, z: leaf tumble 0..1 (0: round flakes that face the camera)
uniform vec4 drift;    // how far everything has moved: x, y, z, and the share that is there
uniform float flakeSize,sway,elapsed,turnX,tumble;
uniform vec3 hues[3];
varying vec2 at;
varying vec3 tone;
void main(){
  vec3 span=vec3(50.,17.,36.),p=seat.xyz*span;
  float k=.7+.6*seat.w;
  float size=flakeSize*(.7+.7*fract(seat.w*13.7));
  #ifdef CURTAIN
    p=vec3(turnX-3.+(seat.x-.35)*15.,box.y-8.5+seat.y*9.,box.z+(seat.z-.5)*42.);
    p.x+=1.5*sin(elapsed*3.+seat.w*50.); p.y+=sin(elapsed*2.3+seat.z*30.);
    size*=1.8;
  #else
    p+=vec3(drift.x*k,-drift.y*k,drift.z)+vec3(sin(elapsed*1.3+seat.w*41.),0.,cos(elapsed*1.1+seat.w*33.)*.7)*sway;
    p=mod(p-box.xyz,span)-span*.5+box.xyz;
    if(seat.w>drift.w) size=0.;
  #endif
  float a=elapsed*(1.6+seat.x*2.4)+seat.y*40.,b=elapsed*(1.1+seat.z*1.9)+seat.w*40.;
  vec3 right=vec3(cos(a),sin(a)*sin(b),sin(a)*cos(b)),up=vec3(0.,cos(b),-sin(b));
  vec3 cr=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x),cu=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
  p+=size*(position.x*mix(cr,right,tumble)+position.y*mix(cu,up,tumble)*(1.+.35*tumble));
  at=position.xy*2.;
  tone=hues[int(fract(seat.x*7.3+seat.w*3.)*2.99)];
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const FLAKE_FRAG = `
uniform float dusk,tumble,flash;
uniform vec3 keyColor;
varying vec2 at;
varying vec3 tone;
void main(){
  float leaf=abs(at.x)*1.7+at.y*at.y; // pointed at both ends
  if(mix(dot(at,at),leaf,tumble)>1.) discard;
  vec3 c=tone*mix(vec3(1.),vec3(.62,.74,.95),dusk*.8)*(.86+.14*at.y);
  c*=1.-.3*tumble*smoothstep(.12,.0,abs(at.x));
  gl_FragColor=vec4(c+flash*.4,1.);
}`;
const RAIN_VERT = `
attribute vec4 seat;
uniform vec4 box,drift;
uniform float elapsed;
varying float fade;
void main(){
  vec3 span=vec3(46.,16.,34.),p=seat.xyz*span,down=normalize(vec3(.3+drift.x,-1.,.06));
  p+=down*drift.y*(.85+.3*seat.w);
  p=mod(p-box.xyz,span)-span*.5+box.xyz;
  vec3 side=normalize(cross(down,p-cameraPosition));
  float size=seat.w<drift.w?1.:0.;
  p+=side*position.x*.034*size+down*position.y*(.75+.5*seat.w)*size;
  fade=.5-position.y;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const RAIN_FRAG = `
uniform float dusk;
varying float fade;
void main(){ gl_FragColor=vec4(mix(vec3(.86,.92,.97),vec3(.6,.72,.9),dusk),.12+.34*(1.-fade)); }`;
const SPLASH_VERT = `
attribute vec4 seat;
uniform vec4 patchBox;
uniform float elapsed,share;
varying vec2 at;
varying float age;
${LAND_GLSL}
void main(){
  float beat=elapsed*2.1+seat.w*7.,turn=floor(beat);
  age=beat-turn;
  vec2 spot=fract(seat.xy+vec2(turn*.618,turn*.381));
  vec2 p=patchBox.xy+(spot-.5)*patchBox.zw;
  float size=(.06+.2*age)*(seat.z<share?1.:0.);
  at=position.xy*2.;
  gl_Position=projectionMatrix*viewMatrix*vec4(p.x+position.x*size*2.,landAt(p).r+.05,p.y-position.y*size*2.,1.);
}`;
const SPLASH_FRAG = `
varying vec2 at;
varying float age;
void main(){ float r=length(at); if(r>1.) discard; gl_FragColor=vec4(.86,.93,.97,smoothstep(.45,.85,r)*(1.-age)*.6); }`;
const STREAK_VERT = `
attribute vec4 seat;
uniform vec4 box,wind;
uniform float elapsed,streaks;
varying vec2 at;
void main(){
  float t=position.x+.5,long=3.+4.5*seat.w;
  float x=wind.x-seat.x*16.+t*long;
  float z=box.z+(seat.y-.5)*32.+sin(t*5.+seat.w*20.+elapsed*3.)*.35;
  float y=box.y-7.+seat.z*3.2+sin(t*6.3+seat.x*9.)*.25*t;
  vec3 p=vec3(x,y,z+position.y*.075*sin(t*3.1416));
  at=vec2(t,position.y*2.);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const STREAK_FRAG = `
uniform float streaks;
varying vec2 at;
void main(){ gl_FragColor=vec4(1.,.99,.95,streaks*.75*at.x*smoothstep(1.,.86,at.x)*(1.-at.y*at.y)); }`;

function seats(n, seed) {
  const r = lcg(seed);
  return Float32Array.from({ length: n * 4 }, () => r());
}

/** @param {import('../engine/ink.js').Ink} ink */
export function createWeather(ink) {
  const { uniforms: u, phone } = ink, box = { value: new Vector4() }, strip = { value: new Vector4(0, 0, 40, 26) };
  const cloth = (n, seed, vertexShader, fragmentShader, uniforms, more = {}, shape = new PlaneGeometry(1, 1)) => {
    const g = new InstancedBufferGeometry();
    g.setIndex(shape.index);
    g.setAttribute('position', shape.attributes.position);
    g.setAttribute('seat', new InstancedBufferAttribute(seats(n, seed), 4));
    g.instanceCount = n;
    const mesh = new Mesh(g, new ShaderMaterial({ side: DoubleSide, vertexShader, fragmentShader, uniforms: { elapsed: u.elapsed, dusk: u.dusk, flash: u.flash, turnX: u.turnX, wind: u.wind, landMap: u.landMap, box, patchBox: strip, ...uniforms }, ...more }));
    mesh.frustumCulled = false;
    mesh.visible = false;
    ink.air.add(mesh);
    return mesh;
  };
  const MANY = phone ? { flakes: 520, rain: 420, splash: 90, curtain: 260 } : { flakes: 1100, rain: 900, splash: 200, curtain: 520 };
  const flat = { transparent: true, depthWrite: false };
  const hues = { value: FLAKES[0].hue.map((h) => new Color(h).convertLinearToSRGB()) }, now = { drift: { value: new Vector4(0, 0, 0, 0) }, flakeSize: { value: 0.1 }, sway: { value: 0.5 }, tumble: { value: 1 } };
  const flakes = cloth(MANY.flakes, 21, FLAKE_VERT, FLAKE_FRAG, { ...now, hues });
  const curtain = cloth(MANY.curtain, 22, FLAKE_VERT, FLAKE_FRAG, { ...now, hues }, { defines: { CURTAIN: 1 } });
  const shower = { value: new Vector4(0, 0, 0, 0) }, share = { value: 0 }, streaks = { value: 0 };
  const rain = cloth(MANY.rain, 23, RAIN_VERT, RAIN_FRAG, { drift: shower }, flat);
  const splash = cloth(MANY.splash, 24, SPLASH_VERT, SPLASH_FRAG, { share }, flat);
  const streak = cloth(30, 25, STREAK_VERT, STREAK_FRAG, { streaks }, flat, new PlaneGeometry(1, 1, 10, 1));

  // ---- smoke
  const PUFFS = 7, puff = new MeshBuilder();
  puff.oval(0, 0, 0, 1, 1, 1, 0xffffff, 8, 5);
  const smoke = new InstancedMesh(puff.geometry(), ink.mat.smoke, PUFFS * 6);
  smoke.frustumCulled = false;
  ink.air.add(smoke);
  const m = new Matrix4(), q = new Quaternion(), p = new Vector3(), s = new Vector3(), up = new Vector3(0, 1, 0);

  // ---- birds: two half birds each, wings beat by turning the halves
  const COUNT = 15, half = new MeshBuilder(), ink3 = 0x26323c;
  half.tri([0, 0.02, 0.2], [0, 0.02, -0.16], [0.1, 0.05, 0], ink3);
  half.tri([0.07, 0.04, 0.1], [0.07, 0.04, -0.09], [0.32, 0.06, -0.02], 0x35424d, 0x26323c, 0x4a5863);
  half.tri([0.32, 0.06, -0.02], [0.2, 0.05, -0.08], [0.52, 0.05, -0.16], 0x4a5863, 0x35424d, 0x5e6d78);
  const birds = new InstancedMesh(half.geometry(), ink.mat.stone, COUNT * 2);
  birds.frustumCulled = false;
  ink.cast.add(birds);
  const flock = Array.from({ length: COUNT }, (_, i) => ({ i, group: i % 5, sky: i >= 10, x: 0, y: 0, z: 0, fly: 0, away: 0, a: 0, seed: ((i * 7919) % 97) / 97 }));
  const seatOf = new Matrix4(), turnZ = new Quaternion(), forward = new Vector3(0, 0, 1);
  let perches = [], season = -1, amount = 0, full = 1, clock = 0, mode = null;

  return {
    /** New map: chimneys to smoke, roofs to sit on */
    settle(parts, ground) {
      perches = [];
      for (const home of ground.map.homes) {
        const h = home.house, y = ground.height(h.x, h.z) + 6.42, c = Math.cos(h.yaw), n = Math.sin(h.yaw);
        for (const t of [-1.6, -0.5, 0.7, 1.9]) perches.push({ x: h.x + n * t, y, z: h.z + c * t });
      }
      const g = ground.map.gully;
      for (const x of [-1.2, 1.3]) perches.push({ x, y: ground.height(0, g.bz - 0.3) + 2.84, z: g.bz - 0.3 });
      for (const b of flock) {
        Object.assign(b, perches[(b.i * 5) % perches.length], { fly: 0, away: 0 });
        b.home = perches[(b.i * 5) % perches.length];
      }
      this.parts = parts;
    },
    /** Somebody shouted: whoever sits near takes off */
    scare(x, z, r = 15) {
      for (const b of flock) if (!b.sky && !b.away && Math.hypot(b.x - x, b.z - z) < r) {
        b.away = 0.01 + b.seed * 0.35;
        b.a = Math.atan2(b.x - x, b.z - z) + (b.seed - 0.5);
      }
    },
    /** @param {import('../net/client.js').View} view @param {{x:number,y:number,z:number,w:number,d:number}} area */
    update(view, dt, area, light) {
      clock += dt;
      const el = view.el, want = light.season, f = FLAKES[Math.max(0, want)];
      if (want !== season) {
        season = want;
        f.hue.forEach((h, i) => hues.value[i].set(h).convertLinearToSRGB());
        now.flakeSize.value = f.size;
        now.sway.value = f.sway;
        now.tumble.value = want === 3 || want === 1 ? 0 : 1;
        amount = 0;
        mode = f;
      }
      box.value.set(area.x, area.y + 7.5, area.z, 0);
      strip.value.set(area.x, area.z, area.w, area.d);
      const calm = view.match?.kind === 'season' || season === 3 ? 1 : 0.7, goal = Math.min(1, mode.share * calm + (season === 2 ? 0.7 * el.storm : 0) + (el.wave >= 0 ? 0.3 : 0));
      amount += (goal - amount) * (1 - Math.exp(-1.6 * dt));
      const d = now.drift.value;
      d.x += dt * (0.5 + 3.4 * el.storm + 15 * Math.max(el.gust, el.wave >= 0 ? 0.55 : 0));
      d.y += dt * f.fall * (1 + 0.7 * el.storm);
      d.z += dt * 0.12;
      d.w = amount * full;
      flakes.visible = amount > 0.004;
      curtain.visible = light.turning < 1;
      const r = shower.value;
      r.x = 0.25 * el.storm + 0.8 * el.gust;
      r.y += dt * 17;
      r.w = el.rain * full;
      rain.visible = splash.visible = el.rain > 0.02;
      share.value = el.rain;
      streaks.value += ((el.wave >= 0 || el.gust > 0.2 ? 1 : 0) - streaks.value) * (1 - Math.exp(-9 * dt));
      streak.visible = streaks.value > 0.03 && u.wind.value.x > -90;

      // smoke leans with the wind
      const list = this.parts?.smoke ?? [], lean = 0.35 + 1.6 * el.storm + 2.2 * el.gust;
      let n = 0;
      for (const c of list) {
        const home = view.shared.homes?.[c.home];
        if (home?.dark || (c.hut && season === 3)) continue;
        for (let i = 0; i < PUFFS; i++) {
          const life = (clock * 0.16 + i / PUFFS + c.home * 0.13) % 1, size = (0.16 + 0.75 * life) * (c.hut ? 0.62 : 1) * smooth(life / 0.1) * (1 - smooth((life - 0.6) / 0.4));
          p.set(c.x + lean * life * life * 3.4 + 0.18 * Math.sin(clock * 1.3 + i * 2 + life * 5), c.y + life * (c.hut ? 2 : 3.4), c.z + 0.2 * Math.sin(clock + i * 3));
          smoke.setMatrixAt(n++, m.compose(p, q.identity(), s.setScalar(Math.max(0.001, size))));
        }
      }
      smoke.count = n;
      smoke.visible = n > 0;
      smoke.instanceMatrix.needsUpdate = n > 0;

      // birds
      let k = 0;
      for (const b of flock) {
        let yaw = b.seed * TAU, beat = 0, bank = 0;
        if (b.sky) {
          const a = clock * 0.16 + (b.i % 5) * 0.09, w = 17 + (b.i % 5) * 0.9;
          b.x = area.x * 0.5 + Math.cos(a) * w * 1.35;
          b.z = -9 + Math.sin(a) * w * 0.8;
          b.y = 11.5 + Math.sin(a * 2 + b.i) * 0.9;
          yaw = -a;
          beat = Math.sin(clock * 7 + b.i * 1.7) * (0.35 + 0.3 * Math.sin(clock * 0.7 + b.i));
          bank = 0.25;
        } else if (b.away > 0) {
          b.away += dt;
          const t = b.away, back = smooth((t - 7) / 3.2), far = Math.min(1, t / 3), a = b.a + Math.max(0, t - 1) * 0.55, w = 2 + far * 11, tx = b.home.x + Math.sin(a) * w, ty = b.home.y + 1 + far * 5, tz = b.home.z + Math.cos(a) * w, nx = lerp(tx, b.home.x, back), ny = lerp(ty, b.home.y, back), nz = lerp(tz, b.home.z, back), ease = smooth(t / 0.6);
          const px = lerp(b.x, nx, ease * (1 - Math.exp(-6 * dt)) + (t > 1.2 ? 0.1 : 0)), pz = lerp(b.z, nz, ease * (1 - Math.exp(-6 * dt)) + (t > 1.2 ? 0.1 : 0));
          yaw = Math.atan2(px - b.x || 0.001, pz - b.z || 0.001);
          b.x = px;
          b.z = pz;
          b.y = lerp(b.y, ny, 1 - Math.exp(-3.4 * dt));
          beat = Math.sin(clock * 19 + b.i) * 0.95;
          if (t > 10.5) Object.assign(b, b.home, { away: 0 });
        } else if (season === 3) {
          if (b.i % 3) continue;
        }
        seatOf.compose(p.set(b.x, b.y + (b.away || b.sky ? 0 : Math.abs(Math.sin(clock * 1.7 + b.i * 9)) > 0.985 ? 0.05 : 0), b.z), q.setFromAxisAngle(up, yaw), s.setScalar(b.sky ? 1.25 : 1));
        for (const side of [1, -1]) {
          turnZ.setFromAxisAngle(forward, side * (beat + bank) * (b.away || b.sky ? 1 : 0) + (b.away || b.sky ? 0 : side * -1.15));
          m.compose(p.set(0, 0, 0), turnZ, s.set(side * (b.away || b.sky ? 1 : 0.55), 1, 1));
          birds.setMatrixAt(k++, m.premultiply(seatOf));
        }
      }
      birds.count = k;
      birds.visible = k > 0 && el.rain < 0.5;
      birds.instanceMatrix.needsUpdate = true;
    },
    quality(q) {
      full = clamp01(q.particles ?? 1);
      curtain.geometry.instanceCount = Math.round(MANY.curtain * full);
      rain.geometry.instanceCount = Math.round(MANY.rain * full);
      splash.geometry.instanceCount = Math.round(MANY.splash * full);
      flakes.geometry.instanceCount = Math.round(MANY.flakes * Math.max(0.5, full));
    },
  };
}
