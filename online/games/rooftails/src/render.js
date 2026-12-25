import * as T from 'three';
import { patina, decalAtlas, radiance } from './ink.js';
import { objects } from './district.js';

const vert = `
#ifdef QUICK
 precision highp sampler3D;
 uniform sampler3D field;
 varying vec3 color;
 varying float mist;
#endif
attribute vec4 tint;
attribute vec2 detail;
varying vec3 world, norm;
varying vec4 ink;
varying vec2 vUV,info;
varying float depth;
void main(){
  vec4 p=instanceMatrix*vec4(position,1.);
  mat3 m=mat3(instanceMatrix);
  norm=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  world=p.xyz; ink=tint; info=detail; vUV=uv;
  vec4 v=viewMatrix*p;
  depth=-v.z;
  #ifdef QUICK
 vec3 light=texture(field,(world+vec3(28.,3.,32.))/vec3(56.,18.,56.)).rgb*3.98;
 float top=max(0.,norm.y);
 vec3 ambient=vec3(.48,.31,.43)+vec3(.12,.17,.22)*top;
 color=ink.rgb*((ambient+light*.83)*(.64+.38*top+.19*dot(norm,vec3(-.64,.64,.42)))*.89+ink.a);
 mist=1.-exp(-.009*depth-.00056*depth*depth);
  #endif
  gl_Position=projectionMatrix*v;
}`;
const frag = `
precision highp sampler3D;
uniform sampler2D patina,labels,mirror,occ;
uniform sampler3D field;
uniform float time, reflected, water, wet;

uniform vec2 size;
varying vec3 world,norm;
varying vec4 ink;
varying vec2 vUV,info;
varying float depth;
void main(){

 vec3 n=normalize(norm);
 if(!gl_FrontFacing)n=-n;
 vec3 a=abs(n),v=normalize(cameraPosition-world);
 vec2 p=a.y>.65?world.xz:(a.x>a.z?world.zy:world.xy);
 vec3 light=texture(field,(world+vec3(28.,3.,32.))/vec3(56.,18.,56.)).rgb*3.98;
 vec4 dirt=texture2D(patina,p*.245);
 vec4 fine=texture2D(patina,p*1.1);
 vec3 base=ink.rgb;
 float e=ink.a;
 float channel=info.y;
 float alpha=1.;
 if(info.x>.5){
   float tile=floor(info.x+.5);
   float row=floor(tile/8.);
   vec2 atlas=(vec2(mod(tile,8.),7.-row)+mix(vec2(.009),vec2(.991),vUV))*.125;
   vec4 label=texture2D(labels,atlas);
   #ifdef CUTOUT
   if(label.a<.32)discard;
   #endif
   base*=label.rgb;
   if(e>.001)e*=.93+.07*sin(vUV.y*580.);
 }
 float dirtiness=.70+.31*dirt.b+.45*(dirt.g-.4)+.44*(fine.r-.5);
 float top=max(0.,n.y);
 float fill=.64+.38*top+.19*dot(n,normalize(vec3(-.6,.6,.4)));
 vec3 ambient=vec3(.48,.31,.43)+vec3(.12,.17,.22)*top;

 if(channel<.5&&abs(n.y)<.8){
   float seam=smoothstep(.35,.5,max(abs(vUV.x-.5),abs(vUV.y-.5)));
   dirtiness*=1.-seam*.145;
 }
 vec3 rgb=base*(ambient+light*.83)*dirtiness*fill;
 rgb+=light*(.045+.08*pow(1.-max(0.,dot(v,n)),3.));
 if(channel>.5&&channel<1.5){
   vec2 ground=world.xz*.52;
   vec2 offset=texture2D(patina,ground*.22).rg-.5;
   vec2 tiles=abs(fract(ground+offset*.039)-.5);
   float grouting=smoothstep(.485,.499,max(tiles.x,tiles.y));
   float shadow=texture2D(occ,(world.xz+vec2(24.,28.))/48.).r;
   float gloss=smoothstep(.405,.65,dirt.g+fine.a*.13);
   rgb=mix(rgb,base*vec3(.57,.48,.62)+light*.21,.48)*(.74+.34*dirt.g+.32*(fine.r-.5));
   if(wet>.5&&abs(world.y-water)<.15 && reflected<.5){
    vec2 scr=gl_FragCoord.xy/size;
    vec2 bump=vec2(dirt.r-.5,fine.a-.5)*vec2(.035,.076)+vec2(fine.r-.5,dirt.b-.5)*.033;
    vec2 at=vec2(scr.x,1.-scr.y)+bump*(1.18-.62*gloss);
    vec3 shine=texture2D(mirror,at).rgb;
    shine+=texture2D(mirror,at+vec2(.002,.006)).rgb;
    shine+=texture2D(mirror,at-vec2(.002,.006)).rgb;
    float fres=pow(max(0.,1.-dot(v,n)),2.);
    rgb=mix(rgb,shine/3.,clamp(.17+.37*gloss+.21*fres+.18*(fine.r-.5),0.,.77));
   }
   rgb*=shadow*(1.-grouting*.38);
 }
 if(channel>1.5&&channel<2.5){
    // Rim catches the wet fur. Fine anisotropic streaks vary along each limb.
    float rim=pow(1.-max(0.,dot(n,v)),2.);
    float fur=texture2D(patina,(world.xy+world.zz*.63)*vec2(3.2,1.9)).b;
    rgb=base*(vec3(.62,.54,.60)+light*.34)*(.76+top*.3+.16*n.x+.34*(fur-.45));
    rgb+=rim*(vec3(.28,.13,.072)+light*.32+vec3(.21,.32,.4)*max(0.,n.y));
 }
 rgb+=base*max(e,0.);
 if(channel>2.5){
   rgb=base*e;alpha=clamp(channel-3.,.0,1.);
 }
 vec3 fog=mix(vec3(.32,.147,.194),vec3(.156,.238,.32),smoothstep(4.,33.,world.y));
 float haze=1.-exp(-.009*depth-.00056*depth*depth);
 rgb=mix(rgb,fog,clamp(haze,0.,.99));
 rgb*=vec3(.94,.91,.94);rgb=rgb/(1.+max(vec3(0.),rgb-.77)*.51);
 rgb*=1.-.27*dot(gl_FragCoord.xy/size-.5,gl_FragCoord.xy/size-.5);
 gl_FragColor=vec4(rgb,alpha);
}`;
// Low-budget city material used for distant architecture and slow GPUs.
// Bake illumination per vertex. Retain the same palette and shop atlas.
const quickFrag = `
uniform sampler2D labels;
varying vec3 color,world;
varying float mist;
varying vec2 vUV,info;
uniform float water;
void main(){
 #ifdef REFLECTION
 if(world.y<water-.03)discard;
 #endif
 vec3 rgb=color;
 #ifdef SIGNS
 if(info.x>.5){
   float tile=floor(info.x+.5);
   vec2 atlas=(vec2(mod(tile,8.),7.-floor(tile/8.))+mix(vec2(.009),vec2(.991),vUV))*.125;
   vec4 label=texture2D(labels,atlas);
   if(label.a<.32)discard;
   rgb*=label.rgb;
 }
 #endif
 rgb=mix(rgb,mix(vec3(.32,.147,.194),vec3(.156,.238,.32),smoothstep(4.,33.,world.y)),clamp(mist,0.,.99))*.92;
 gl_FragColor=vec4(rgb/(1.+max(vec3(0.),rgb-.77)*.51),1.);
}`;

const gv = `
attribute vec4 tint;
varying vec4 glow;
varying vec2 vUV;
void main(){
 vec4 v=viewMatrix*instanceMatrix[3];
 v.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
 glow=vec4(tint.rgb,tint.a*smoothstep(.12,1.15,-v.z)*exp(-.036*max(0.,-v.z)));
 vUV=uv; gl_Position=projectionMatrix*v;
}`;
const gf = `
varying vec4 glow;
varying vec2 vUV;
void main(){
 float r=length(vUV-.5)*2.;
 float bloom=pow(max(0.,1.-r),2.6);
 gl_FragColor=vec4(glow.rgb,glow.a*bloom);
}`;

const UP = new T.Vector3(0, 1, 0),
  temp = new T.Vector3(),
  vec = new T.Vector3(),
  quat = new T.Quaternion(),
  m = new T.Matrix4(),
  euler = new T.Euler();
const factory = {
  box: () => new T.BoxGeometry(),
  tube: () => new T.CylinderGeometry(0.5, 0.5, 1, 10),
  cable: () => new T.CylinderGeometry(0.5, 0.5, 1, 7, 1, true),
  drum: () => new T.CylinderGeometry(0.5, 0.5, 1, 22),
  orb: () => new T.SphereGeometry(0.5, 12, 8),
  fur: () => new T.SphereGeometry(0.5, 18, 14),
  ear: () => new T.ConeGeometry(0.5, 1, 5),
  ring: () => new T.TorusGeometry(0.469, 0.031, 5, 21),
  plane: () => new T.PlaneGeometry(),
  glow: () => new T.PlaneGeometry(),
  decal: () => new T.PlaneGeometry(),
  leaf: () => new T.OctahedronGeometry(0.5),
};
// Smaller round shapes cost a large share of the vertex work during a
// camera turn. Keep the same instances, transforms, UVs and lighting.
// Build each alternate geometry once, only on devices that use it.
const reduced = {
  tube: () => new T.CylinderGeometry(0.5, 0.5, 1, 5),
  cable: () => new T.CylinderGeometry(0.5, 0.5, 1, 4, 1, true),
  drum: () => new T.CylinderGeometry(0.5, 0.5, 1, 12),
  orb: () => new T.SphereGeometry(0.5, 8, 6),
  fur: () => new T.SphereGeometry(0.5, 12, 8),
};
export function geometryDetail(mesh, low) {
  const { name: k, userData: lod } = mesh;
  if (!reduced[k]) return;
  if (!low) {
    if (lod.high) mesh.geometry = lod.high;
    return;
  }
  if (!lod.low) {
    lod.high = mesh.geometry;
    lod.low = reduced[k]();
    for (const key of ['tint', 'detail']) lod.low.setAttribute(key, lod.high.getAttribute(key));
  }
  mesh.geometry = lod.low;
}
// Shared instancing for the static district and streamed actor transforms.
// Geometries are batched by primitive, never a separate draw per prop.
export class Batch {
  constructor(scene, materials, live = false) {
    this.scene = scene;
    this.materials = materials;
    this.live = live;
    this.parts = new Map();
  }
  reset() {
    for (const b of this.parts.values()) b.mesh.count = 0;
  }
  put(kind, x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0, light = 0, texture = 0, mode = 0) {
    if (typeof rx === 'object') quat.copy(rx);
    else quat.setFromEuler(euler.set(rx, ry, rz, 'YXZ'));
    m.compose(temp.set(x, y, z), quat, vec.set(w, h, d));
    let b = this.parts.get(kind);
    if (!b) {
      b = { items: [] };
      this.parts.set(kind, b);
    }
    if (!this.live) {
      b.items.push({ mat: m.clone(), color, light, texture, mode, decoration: this.decoration });
      return;
    }
    if (!b.mesh) this.create(kind, b, kind === 'fur' ? 768 : kind === 'decal' ? 480 : 512);
    this.push(b, m, color, light, texture, mode);
  }
  push(b, mat, color, light, texture, mode) {
    const i = b.mesh.count++;
    b.mesh.setMatrixAt(i, mat);
    b.tint.setXYZW(i, (color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255, light);
    b.detail.setXY(i, texture, mode);
  }
  create(k, b, n) {
    const geo = factory[k]();
    b.tint = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    b.detail = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    geo.setAttribute('tint', b.tint);
    geo.setAttribute('detail', b.detail);
    const mat =
      k === 'glow'
        ? this.materials.glow
        : k === 'decal'
          ? this.materials.decal
          : k === 'plane'
            ? this.materials.sheet
            : this.materials.solid;
    const mesh = (b.mesh = new T.InstancedMesh(geo, mat, n));
    mesh.count = 0;
    mesh.name = k;
    mesh.renderOrder = k === 'glow' ? 4 : k === 'decal' ? 3 : 0;
    if (this.live) {
      mesh.frustumCulled = false;
      for (const a of [mesh.instanceMatrix, b.tint, b.detail]) a.setUsage(T.DynamicDrawUsage);
    }
    this.scene.add(mesh);
  }
  end() {
    for (const [k, b] of this.parts) {
      if (!this.live) {
        // Group district geometry into a handful of blocks. Three culls each
        // batch for both the player and reflection cameras.
        const blocks = new Map();
        for (const p of b.items) {
          const el = p.mat.elements;
          const id =
            p.mode === 1
              ? 'deck'
              : b.items.length < 220
                ? 0
                : Math.floor(el[12] / 21 + 0.5) * 100 + Math.floor((el[14] + 4) / 19 + 0.5);
          if (!blocks.has(id)) blocks.set(id, []);
          blocks.get(id).push(p);
        }
        for (const [id, items] of blocks) {
          const group = {};
          this.create(k, group, items.length);
          for (const p of items) {
            if (p.decoration)
              p.decoration.parts.push({ mesh: group.mesh, index: group.mesh.count, matrix: p.mat });
            this.push(group, p.mat, p.color, p.light, p.texture, p.mode);
          }
          group.mesh.computeBoundingSphere();
          const mesh = group.mesh;
          mesh.userData.normal = mesh.material;
          mesh.userData.mirror = k === 'glow' ? this.materials.glow : this.materials.reflection;
          mesh.userData.quick =
            id === 'deck' || k === 'glow'
              ? mesh.material
              : k === 'plane' || k === 'orb'
                ? this.materials.sign
                : this.materials.quick;
        }
        b.items = null;
      } else if (b.mesh.count) {
        for (const a of [b.mesh.instanceMatrix, b.tint, b.detail]) {
          a.clearUpdateRanges();
          a.addUpdateRange(0, b.mesh.count * a.itemSize);
          a.needsUpdate = true;
        }
      }
    }
  }
  line(a, b, width, color, gain = 0, kind = 'tube', mode = 0) {
    vec.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const length = vec.length();
    if (length < 0.0001) return;
    quat.setFromUnitVectors(UP, vec.normalize());
    this.put(
      kind,
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      width,
      length,
      width,
      color,
      quat,
      0,
      0,
      gain,
      0,
      mode,
    );
  }
}
function occlusion() {
  const s = 1024,
    c = document.createElement('canvas');
  c.width = c.height = s;
  const x = c.getContext('2d');
  x.fillStyle = 'white';
  x.fillRect(0, 0, s, s);
  x.scale(s / 48, s / 48);
  x.translate(24, 28);
  for (const o of objects) {
    x.fillStyle = '#180b1c';
    x.shadowColor = '#08010ecc';
    x.shadowBlur = 16;
    x.shadowOffsetY = 3;
    x.fillRect(o.x0, o.z0, o.w, o.d);
  }
  const t = new T.CanvasTexture(c);
  t.flipY = false;
  return t;
}
export function materials(lights) {
  const uniform = (value) => ({ value });
  const u = {
    patina: uniform(patina()),
    labels: uniform(decalAtlas()),
    occ: uniform(occlusion()),
    field: uniform(radiance(lights)),
    mirror: uniform(null),
    water: uniform(0),
    time: uniform(0),
    reflected: uniform(0),
    wet: uniform(0),
    size: uniform(new T.Vector2()),
  };
  const surface = (options) =>
    new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: u, ...options });
  const simple = (defines, side = T.FrontSide) =>
    new T.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: quickFrag,
      uniforms: u,
      defines: { QUICK: 1, ...defines },
      side,
    });
  return {
    u,
    solid: surface({}),
    quick: simple({}),
    sign: simple({ SIGNS: 1 }, T.DoubleSide),
    reflection: simple({ REFLECTION: 1, SIGNS: 1 }),
    sheet: surface({ defines: { CUTOUT: 1 }, side: T.DoubleSide }),
    decal: surface({ defines: { CUTOUT: 1 }, side: T.DoubleSide, transparent: true, depthWrite: false }),
    glow: new T.ShaderMaterial({
      vertexShader: gv,
      fragmentShader: gf,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  };
}
