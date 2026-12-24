import T from '../shared/three.js';
import { comfort } from '../fx/comfort.js';

// Rings, etched sun rays and sparks share one transparent mesh. The circle
// sits within the archer's footprint so neither cover nor the aim is hidden.
let solar;
function makeSolar() {
  const xyz = [], ink = [], motion = [];
  const TAU = Math.PI * 2;
  const point = (angle, radius, y, alpha, mode = 0) => [angle, radius, y, alpha, mode];
  function tri(...points) {
    for (const [angle, radius, y, alpha, mode] of points) {
      xyz.push(radius*Math.cos(angle),y,radius*Math.sin(angle));
      ink.push(alpha);
      motion.push(mode);
    }
  }
  // Three feathered hoops with an open centre and intermittent outer rim.
  for (const [radius,width,brightness] of [[.36,.012,.94],[.398,.028,.47],[.44,.01,.9]]) {
    const n = 96;
    for (let i=0; i<n; i++) {
      if (radius > .42 && i%12 < 3) continue;
      const a=i*TAU/n, b=(i+1)*TAU/n;
      const A = point(a,radius,.035,brightness), B = point(b,radius,.035,brightness);
      for (const s of [-1,1]) {
        const C=point(a,radius+s*width,.035,0), D=point(b,radius+s*width,.035,0);
        tri(A,B,C); tri(C,B,D);
      }
    }
  }
  for (let i=0; i<24; i++) {
    const a=i*TAU/24;
    const l=point(a-.032,.414,.036,.68), r=point(a+.032,.414,.036,.68);
    tri(l,r,point(a,.357,.036,.22));
    tri(l,r,point(a,i%3 ? .465 : .51,.036,.95));
    if (i%2) continue;
    // A small brass diamond, offset from the inner ring, glides up and fades.
    const phase = 1 + (i*.309017)%1;
    const left=point(a-.04,.405,0,1,phase), right=point(a+.04,.405,0,1,phase);
    tri(left,right,point(a,.405,.039,.72,phase)); tri(left,right,point(a,.405,-.069,.12,phase));
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('brightness',new T.Float32BufferAttribute(ink,1));
  geo.setAttribute('phase',new T.Float32BufferAttribute(motion,1));
  geo.boundingSphere = new T.Sphere(new T.Vector3(0,.35,0),.8);
  const mat = new T.ShaderMaterial({
    transparent:true, depthWrite:false, side:T.DoubleSide, blending:T.AdditiveBlending,
    uniforms:{ seconds:{value:0} },
    vertexShader:`
      attribute float brightness, phase;
      uniform float seconds;
      varying vec4 tint;
      void main(){
        float t = seconds*.48;
        vec3 p = position;
        float k = brightness;
        if (phase>0.) {
          float f = fract(phase + seconds*.49);
          p.y += .09 + .78 * f;
          p.xz *= 1. + .16*sin(3.14159*f);
          k *= sin(3.14159*f);
          t *= -1.45;
        }
        p.xz = mat2(cos(t),sin(t),-sin(t),cos(t))*p.xz;
        tint=vec4(mix(vec3(1.,.34,.03),vec3(1.,.87,.37),k),k);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec4 tint;
      void main(){
        gl_FragColor = tint;
        #include <colorspace_fragment>
      }`
  });
  mat.forceSinglePass = true;
  return { geo, mat };
}

export function applyHalo(model, level) {
  const archer = model.userData.archer;
  if (!archer?.root) return;
  if (!(level >= 15)) {
    archer.halo?.removeFromParent();
    archer.halo = null;
    return;
  }
  if (archer.halo) return;
  const {geo,mat} = solar ||= makeSolar();
  const halo = new T.Mesh(geo,mat);
  halo.name='Solar halo';
  // The arena has raised grass blades above the collision plane.
  halo.position.y=.075;
  halo.onBeforeRender = () => {
    mat.uniforms.seconds.value = comfort.reduced ? 0 : performance.now()*.001;
  };
  archer.root.add(halo);
  archer.halo = halo;
}

// Use the existing pooled sprites for the glint and a bifurcated stream of
// embers on the actual travelled segment. No extra mesh or projectile.
export function cometTrail(fx, line, fade, local) {
  if (comfort.reduced || fade <= 0) return;
  const a=line[0], b=line[line.length-1];
  const dx=b.x-a.x, dz=b.z-a.z, length=Math.hypot(dx,dz);
  if (length<.6) return;
  const power=fade*(local ? .95 : .62);
  fx.spot(a.x,a.y,a.z,.27,0xffefa2,power);
  const count=comfort.coarse || !local ? 3 : 6;
  for (let i=1;i<=count;i++) {
    const t=i/(count+1), p=line[Math.floor(t*(line.length-1))];
    const side=(i%2 ? 1 : -1)*t*.16/length;
    fx.spot(p.x+dz*side,p.y+.07*Math.sin(17*t)*t,p.z-dx*side,
      .19-.09*t,i%2 ? 0xffc350 : 0xffefb7,power*(1-.62*t));
  }
}
