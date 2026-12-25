// Instanced sprites for sparks, dust and glow.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { AdditiveBlending, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, ShaderMaterial } from 'three';

export const SPRITE_VERTEX = `
attribute vec4 center, extent, dye;
varying vec2 coord;
varying vec4 tint;
varying float inner;
void main(){
coord=position.xy;
inner=extent.w;
float s=sin(extent.z), c=cos(extent.z);
vec2 offset=mat2(c,s,-s,c)*(coord*extent.xy);
vec4 pos=modelViewMatrix*vec4(center.xyz,1.);
if(center.w==1.)pos+=viewMatrix*vec4(offset.x,0.,offset.y,0.);
else pos.xy+=offset;
gl_Position=projectionMatrix*pos;
tint=dye;
}`;
export const SPRITE_FRAGMENT = `
varying vec2 coord;
varying vec4 tint;
varying float inner;
void main(){
float r=dot(coord,coord);
if(r>1.)discard;
float strength;
if(inner<0.)strength=pow(max(0.,1.-r),-inner);
else if(inner>.0)strength=smoothstep(inner-.05,inner+.05,r)*(1.-smoothstep(.925,1.,r));
else strength=1.-smoothstep(.64,1.,r);
gl_FragColor=vec4(tint.rgb,tint.a*strength);
}
`;
export const spriteBuffer = (t) => new InstancedBufferAttribute(new Float32Array(t * 4), 4).setUsage(DynamicDrawUsage);
export class Sprites {
  mesh;
  centers = spriteBuffer(4096);
  extents = spriteBuffer(4096);
  dyes = spriteBuffer(4096);
  number = 0;
  constructor(e = !1, n = 1) {
    let i = new InstancedBufferGeometry();
    (i.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)),
      i.setAttribute('center', this.centers),
      i.setAttribute('extent', this.extents),
      i.setAttribute('dye', this.dyes),
      i.setIndex([0, 1, 2, 0, 2, 3]),
      (i.instanceCount = 0),
      (this.mesh = new Mesh(
        i,
        new ShaderMaterial({
          vertexShader: SPRITE_VERTEX,
          fragmentShader: SPRITE_FRAGMENT,
          transparent: !0,
          depthWrite: !1,
          side: DoubleSide,
          forceSinglePass: !0,
          blending: e ? AdditiveBlending : NormalBlending,
        }),
      )),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = n));
  }
  add(e, n, i, r, a, s, o, l = -2.2, d = 0, c = !1) {
    if (this.number >= 4096 || o <= 0 || r <= 0 || a <= 0) return;
    let h = this.number++;
    (this.centers.setXYZW(h, e, n, i, c ? 1 : 0),
      this.extents.setXYZW(h, r, a, d, l),
      this.dyes.setXYZW(h, (s >> 16) / 255, ((s >> 8) & 255) / 255, (s & 255) / 255, o));
  }
  draw() {
    ((this.mesh.geometry.instanceCount = this.number), (this.mesh.visible = this.number > 0));
    for (let e of [this.centers, this.extents, this.dyes])
      (e.clearUpdateRanges(), e.addUpdateRange(0, this.number * 4), (e.needsUpdate = !0));
  }
  dispose() {
    (this.mesh.geometry.dispose(), this.mesh.material.dispose());
  }
}
