import * as T from 'three';
import { dragons } from '../rules/dragon-lands.js';
import { rgb } from '../core/mesh.js';

// Each rider reuses one particle buffer. The GPU moves the whole breath
// stream from the jaw to the host-resolved impact. No per-particle events.
export function breathEffect(scene) {
  const geometry = new T.BufferGeometry();
  const seed = new Float32Array(540 * 3);
  for (let i = 0; i < 540; i++) {
    seed[i * 3] = (i + 0.5) / 540;
    seed[i * 3 + 1] = Math.random();
    seed[i * 3 + 2] = Math.random();
  }
  geometry.setAttribute('position', new T.BufferAttribute(seed, 3));
  const u = {
    a: { value: new T.Vector3() },
    b: { value: new T.Vector3() },
    age: { value: 0 },
    kind: { value: 0 },
    scale: { value: 1 },
    strength: { value: 1 },
  };
  const mat = new T.ShaderMaterial({
    uniforms: u,
    depthWrite: false,
    transparent: true,
    vertexShader: `
    uniform vec3 a,b;
    uniform float age,kind,scale,strength;
    varying float op,hot;
    varying vec3 color;
    void main(){
      vec3 seed=position;
      float u=fract(age*(1.46+seed.z*.56)+seed.y);
      bool spark=seed.x>.66;
      bool burst=seed.x>.83;
      float angle=seed.z*62.832+age*2.7;
      // Draw the wispy edges first, then the narrow incandescent core.
      float r=spark?sqrt(seed.x):pow(1.-seed.x/.66,.55);
      float reach=smoothstep(.03,.31,age);
      float depth=min(u,reach);
      float wide=(.075+depth*1.58)*r*(.91+.23*sin(13.*depth-24.*age));
      vec3 axis=normalize(b-a+vec3(.001));
      vec3 x=normalize(cross(axis,vec3(0.,1.,.001)));
      vec3 y=normalize(cross(x,axis));
      vec3 radial=x*cos(angle)+y*sin(angle);
      vec3 point=mix(a,b,depth)+wide*radial;
      float size=(.38+depth*2.25)*(.74+seed.y*.92)*(.48+r*.77);
      op=.85-.28*r;
      if(spark){
        point+=radial*u*2.;
        point.y+=3.*depth*depth;
        size=.081+seed.y*.286;
      }
      if(burst){
        point=b+radial*(.24+u*3.1)+axis*(seed.z-.64)*u*6.;
        point.y+=u*(5.-2.*u);
        size=seed.y>.4?.18+seed.z*.37:2.48*(1.-u);
        op*=smoothstep(.24,.38,age)*(1.-u);
      }else if(u>reach)op=0.;
      hot=1.-r*.77;
      if(kind<.5){
        point.y+=.57*depth*sin(depth*22.-age*20.)+r*depth*depth*1.38;
        point+=radial*(.27*sin(depth*20.-age*14.)+.21)*r;
        if(!spark)hot=clamp(1.05-r+.14*sin(age*26.-depth*17.),0.,1.);
        color=spark?vec3(1.,.81,.162):mix(vec3(1.,.067,.01),vec3(1.,.905,.159),hot);
      }else if(kind<1.5){
        point+=radial*sin(u*13.+age)*wide*.31;
        color=mix(vec3(.08,.57,1.),vec3(.78,1.,1.),hot);
        size*=spark?1.:.65;
      }else{
        if(!burst&&!spark){
          float v=seed.x/.66;
          float d=v*reach;
          float jitter=floor(age*22.);
          point=mix(a,b,d);
          point+=x*sin(d*46.+jitter)*.48+y*cos(d*34.+jitter)*.69+x*sin(d*106.)*.21;
          size=.23+seed.z*.68;
          hot=1.-seed.z;
        }
        color=spark?vec3(1.,.67,.31):vec3(.67,.37,1.);
      }
      op*=strength;
      vec4 mv=modelViewMatrix*vec4(point,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp(scale*size/max(.1,-mv.z),1.,196.);
    }`,
    fragmentShader: `
    varying vec3 color;
    varying float hot,op;
    void main(){
      float r=length(gl_PointCoord-.5)*2.;
      float alpha=(1.-smoothstep(.29,1.,r))*op;
      if(alpha<.025)discard;
      gl_FragColor=vec4(color+smoothstep(.44,.93,hot)*(1.-r)*vec3(.56,.74,.92),alpha);
    }`,
  });
  const mesh = new T.Points(geometry, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 15;
  scene.add(mesh);
  return {
    show(muzzle, v, age, glow, paint) {
      mesh.visible = true;
      u.a.value.copy(muzzle);
      u.b.value.fromArray(v.end);
      u.kind.value = v.type;
      u.strength.value = glow;
      u.age.value = age;
      u.scale.value = paint.uniforms.pixelScale.value;
      paint.uniforms.breathColor.value.fromArray(rgb(dragons[v.type].glow));
      paint.uniforms.breathGlow.value.set(...v.end, glow * Math.min(1, age * 3.6) * 0.72);
    },
    hide() {
      mesh.visible = false;
    },
    destroy() {
      scene.remove(mesh);
      geometry.dispose();
      mat.dispose();
    },
  };
}
