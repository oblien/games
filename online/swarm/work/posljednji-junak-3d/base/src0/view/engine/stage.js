// The renderer: scene, passes, lights, instancing, projection. One per page.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { CanvasTexture, DepthTexture, DoubleSide, DynamicDrawUsage, InstancedMesh, LessEqualCompare, LinearFilter, Matrix4, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderTarget, WebGLRenderer } from 'three';
import { PictureBudget } from './budget.js';
import { paintFoliage } from './foliage.js';
import { paintGrain } from './grain.js';
import { paintPatina } from './patina.js';
import { BLUR_FRAGMENT, DEPTH_FRAGMENT, DEPTH_VERTEX, PAINT_FRAGMENT, PAINT_VERTEX, POST_FRAGMENT, SCREEN_VERTEX, SILHOUETTE_FRAGMENT } from './shaders.js';
import { Sprites } from '../fx/particles.js';
import { BladeTrails } from '../fx/trails.js';
import { MeshBuilder } from '../kit/matter.js';
import { clamp } from '../kit/original.js';

export function theStage() {
  return (stageInstance ??= new Stage());
}

export let stageInstance;
export const pictureTarget = (t, e, n = !1) =>
new WebGLRenderTarget(t, e, { depthBuffer: n, depthTexture: n ? new DepthTexture(t, e) : null, stencilBuffer: !1 });
export const SKY_FRAGMENT = `
uniform vec3 haze;
uniform float dark;
varying vec2 st;
void main(){
vec3 sky=mix(vec3(.62,.74,.86),vec3(.048,.090,.175),dark);
float sun=length((st-vec2(.6,.91))*vec2(2.,1.));
vec3 c=mix(haze,sky,smoothstep(.6,1.,st.y));
gl_FragColor=vec4(c+vec3(.63,.31,.12)*exp(-sun*4.2)*(1.-.93*dark),1.);
}`;
export const uniformsOf = (t) => Object.fromEntries(Object.entries(t).map(([e, n]) => [e, { value: n }]));
export const screenMaterial = (t, e) =>
  new ShaderMaterial({
    vertexShader: SCREEN_VERTEX,
    fragmentShader: t,
    uniforms: uniformsOf(e),
    depthTest: !1,
    depthWrite: !1,
  });
export const SHADOW_SIZE = 2048;
export class Stage {
gl = new WebGLRenderer({
  canvas: document.createElement('canvas'),
  alpha: !1,
  antialias: !1,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: !0,
});
scene = new Scene();
camera = new OrthographicCamera(-1, 1, 1, -1, 1, 9001);
shadowCamera = new OrthographicCamera(-1, 1, 1, -1, 1, 6400);
foliage = paintFoliage();
sunMaterial = new ShaderMaterial({
  vertexShader: DEPTH_VERTEX,
  fragmentShader: DEPTH_FRAGMENT,
  uniforms: uniformsOf({ foliage: this.foliage }),
  side: DoubleSide,
  colorWrite: !1,
});
grain = paintGrain();
patina = paintPatina();
shade = pictureTarget(SHADOW_SIZE, SHADOW_SIZE, !0);
cast = pictureTarget(1024, 1024, !0);
castCamera = new OrthographicCamera(-1, 1, 1, -1, 1, 5e3);
actors = new Scene();
image = pictureTarget(2, 2, !0);
silhouettes = pictureTarget(2, 2, !0);
drawingFigure = !1;
small = pictureTarget(2, 2);
bloom = pictureTarget(2, 2);
quad = new Mesh(
  new PlaneGeometry(2, 2),
  screenMaterial(BLUR_FRAGMENT, {
    image: null,
    bright: !0,
    offset: new Vector2(),
    depthMap: this.image.depthTexture,
    density: this.grain,
    shade: this.shade.depthTexture,
    viewToLight: new Matrix4(),
    clouds: new Vector4(),
    rayTime: 0,
  }),
);
filter = this.quad.material;
post = screenMaterial(POST_FRAGMENT, {
  image: this.image.texture,
  depthMap: this.image.depthTexture,
  bodies: this.silhouettes.depthTexture,
  fighters: this.silhouettes.texture,
  watch: [new Vector2(), new Vector2()],
  glow: this.bloom.texture,
  grain: this.grain,
  delta: new Vector2(1, 1),
  time: 0,
  night: 0,
  portrait: 0,
  veil: 0,
  hurt: 0,
  film: 0.006,
  scale: 1,
  upscale: 0,
});
sky = screenMaterial(SKY_FRAGMENT, { haze: new Vector3(), dark: 0 });
background = new Mesh(this.quad.geometry, this.sky);
scenery = new Scene();
trails = new BladeTrails();
shadow = new Sprites(!1, 1);
dust = new Sprites(!1, 2);
sparks = new Sprites(!0, 3);
batches = new Map();
lamps = [];
staticLamps = [];
ground;
key;
dirty = !0;
budget;
available = !0;
sun = new Vector3();
lens = new Vector3();
focus = new Vector3();
haze = new Vector3();
watch = [new Vector3(), new Vector3()];
fires = Array.from({ length: 8 }, () => new Vector4());
settings = uniformsOf({
  t: 0,
  wind: 0,
  dark: 0,
  rain: 0,
  fog: 0,
  falloff: 0.0015,
  sun: this.sun,
  sky: new Vector3(),
  bounce: new Vector3(),
  sunlight: new Vector3(),
  haze: this.haze,
  eye: this.lens,
  focus: this.focus,
  fires: this.fires,
  slab: new Vector4(),
  foliage: this.foliage,
  limestone: this.patina.limestone,
  timber: this.patina.timber,
  grain: this.grain,
  land: null,
  shade: this.shade.depthTexture,
  texel: 1 / SHADOW_SIZE,
  sunMatrix: new Matrix4(),
  castMatrix: new Matrix4(),
  castMap: this.cast.depthTexture,
  castWeight: 1,
  castBias: 0,
});
material = new ShaderMaterial({ vertexShader: PAINT_VERTEX, fragmentShader: PAINT_FRAGMENT, uniforms: this.settings, side: DoubleSide });
vegetation = new ShaderMaterial({ vertexShader: PAINT_VERTEX, fragmentShader: SILHOUETTE_FRAGMENT, uniforms: this.settings, side: DoubleSide });
decoration = [];
software = !1;
canvas = this.gl.domElement;
cosPitch = () => Math.cos(this.pitch);
sinPitch = () => Math.sin(this.pitch);
pitch = 0.81;
scale = 1;
w = 0;
h = 0;
brook;
time = 0;
hurt = 0;
groundY = () => 0;
settingsNow = { night: 0 };
configureQuality() {
  ((this.software = false),
    (this.budget = new PictureBudget(this.software)),
    this.software && this.shade.setSize(1536, 1536));
  for (let e of [this.shade, this.cast]) {
    let n = e.depthTexture;
    ((n.compareFunction = LessEqualCompare), (n.magFilter = n.minFilter = LinearFilter));
  }
  ((this.settings.castMap.value = (this.software ? this.shade : this.cast).depthTexture),
    (this.settings.castWeight.value = this.software ? 0 : 1),
    (this.settings.texel.value = 1 / this.shade.width));
}
constructor() {
  (this.configureQuality(),
    (this.canvas.className = 'd-stage'),
    (this.canvas.ariaHidden = 'true'),
    this.scene.add(
      this.scenery,
      this.actors,
      this.shadow.mesh,
      this.trails.mesh,
      this.dust.mesh,
      this.sparks.mesh,
      this.background,
    ),
    (this.quad.frustumCulled = this.background.frustumCulled = !1),
    (this.background.renderOrder = -100),
    this.canvas.addEventListener('webglcontextlost', (e) => {
      (e.preventDefault(),
        (this.available = !1),
        window.dispatchEvent(new Event('diorama-lost')));
    }),
    this.canvas.addEventListener('webglcontextrestored', () => {
      ((this.dirty = !0), (this.available = !0), window.dispatchEvent(new Event('resize')));
    }));
}
mount(e, n, i, r, a, s, o) {
  (this.canvas.parentElement !== e && e.prepend(this.canvas),
    this.resize(n, i),
    this.key !== r &&
      (this.clear(),
      (this.settingsNow = a),
      (this.groundY = s),
      this.setLight(a),
      o(this),
      (this.key = r),
      (this.dirty = !0)));
}
clear() {
  for (let e of this.decoration) e.geometry.dispose();
  ((this.decoration = []), this.scenery.clear());
  for (let { mesh: e } of this.batches.values())
    (e.geometry.dispose(), e.dispose(), this.actors.remove(e));
  (this.batches.clear(),
    (this.staticLamps.length = this.lamps.length = 0),
    (this.settings.land.value = null),
    this.ground &&
      (this.ground.dispose(),
      (this.ground.image.width = 1),
      (this.ground.image.height = 1),
      (this.ground = void 0)));
}
resize(e, n) {
  ((this.w = e), (this.h = n));
  let i = this.budget.scale(e, n, window.devicePixelRatio),
    r = Math.max(2, Math.round(e * i)),
    a = Math.max(2, Math.round(n * i));
  if (this.image.width === r && this.image.height === a) return;
  (this.gl.setSize(r, a, !1),
    this.image.setSize(r, a),
    this.silhouettes.setSize(Math.ceil(r * 0.75), Math.ceil(a * 0.75)));
  let s = Math.max(1, r >> 2),
    o = Math.max(1, a >> 2);
  (this.bloom.setSize(s, o),
    this.small.setSize(s, o),
    this.post.uniforms.delta.value.set(1 / r, 1 / a),
    (this.post.uniforms.upscale.value = clamp((1 - r / e) * 2.1)));
}
setLight(e) {
  let n = this.settings,
    i = clamp(e.night),
    r = (a, s) => new Vector3(...a).lerp(new Vector3(...s), i);
  (this.sun.fromArray(e.sun ?? [0.73, 1, -0.54]).normalize(),
    n.sky.value.copy(r([0.208, 0.325, 0.535], [0.09, 0.153, 0.315])),
    n.bounce.value.copy(r([0.221, 0.156, 0.181], [0.105, 0.081, 0.126])),
    n.sunlight.value.copy(r([1.34, 1.039, 0.698], [0.4, 0.579, 0.945])),
    this.haze.copy(r([0.81, 0.813, 0.872], [0.239, 0.355, 0.562])),
    (this.sky.uniforms.haze.value = this.haze),
    (this.sky.uniforms.dark.value = i),
    (n.dark.value = i),
    (n.wind.value = e.wind ?? 1),
    (n.rain.value = e.wet ?? 0),
    (n.fog.value = e.mist ?? 0.35),
    (n.falloff.value = e.portrait ? 0.0021 : 0.00117),
    (this.post.uniforms.veil.value = e.veil ?? 0),
    (this.post.uniforms.night.value = i),
    (this.post.uniforms.portrait.value = e.portrait ? 1 : 0));
}
lightBox(e, n, i, r) {
  let a = this.shadowCamera;
  (a.position
    .copy(this.sun)
    .multiplyScalar(3100)
    .add(new Vector3(e, n, i)),
    a.lookAt(e, n, i),
    (a.top = a.right = r),
    (a.bottom = a.left = -r),
    a.updateProjectionMatrix(),
    a.updateMatrixWorld(),
    this.settings.sunMatrix.value.multiplyMatrices(a.projectionMatrix, a.matrixWorldInverse),
    (this.dirty = !0));
}
landscape(e, n, i, r, a) {
  let s = new CanvasTexture(e);
  ((s.flipY = !1),
    (s.anisotropy = this.software ? 1 : 4),
    this.settings.slab.value.set(n, i, 1 / r, 1 / a),
    (this.ground = s),
    (this.settings.land.value = s));
}
fixed(e) {
  let n;
  if (typeof e == 'function') {
    let r = new MeshBuilder();
    if ((e(r), !r.count)) return;
    n = r.done();
  } else n = e;
  let i = new Mesh(n, n.groups.length ? [this.material, this.vegetation] : this.material);
  return (
    typeof e != 'function' && (i.renderOrder = 5),
    (i.matrixAutoUpdate = !1),
    this.decoration.push(i),
    this.scenery.add(i),
    i
  );
}
put(e, n, i) {
  let r = this.batches.get(e);
  if (!r) {
    let a = new MeshBuilder();
    i(a);
    let s = new InstancedMesh(a.done(), this.material, 8);
    (s.instanceMatrix.setUsage(DynamicDrawUsage),
      (s.frustumCulled = !1),
      this.drawingFigure && s.layers.enable(1),
      this.batches.set(e, (r = { mesh: s, used: 0 })),
      this.actors.add(s));
  }
  if (r.used === r.mesh.instanceMatrix.count) {
    let a = r.mesh,
      s = new InstancedMesh(a.geometry, this.material, r.used * 2);
    (s.instanceMatrix.setUsage(DynamicDrawUsage),
      (s.frustumCulled = !1),
      this.drawingFigure && s.layers.enable(1),
      s.instanceMatrix.array.set(a.instanceMatrix.array),
      this.actors.remove(a),
      a.dispose(),
      this.actors.add(s),
      (r.mesh = s));
  }
  r.mesh.setMatrixAt(r.used++, n);
}
lamp(e, n, i, r, a = !1, s = 1) {
  (a ? this.staticLamps : this.lamps).push({ v: new Vector4(e, n, i, r), weight: s });
}
guard(e, n, i, r = 0) {
  this.watch[r].set(e, n, i);
}
contact(e, n, i, r, a = 0.8, s = 0.64) {
  (this.shadow.add(e, n + 1.8, i, r * 1.19, r * a, 657424, s, -1.7, 0, !0),
    this.shadow.add(
      e + r * 0.32,
      n + 2,
      i + r * 0.35,
      r * 1.7,
      r * 0.8,
      921627,
      s * 0.54,
      -2,
      0.61,
      !0,
    ));
}
start(e, n, i, r, a, s, o = !1) {
  ((this.time = e),
    (this.brook = void 0),
    this.trails.clear(),
    (this.hurt = 0),
    (this.settings.t.value = e),
    (this.post.uniforms.time.value = e),
    (this.settings.wind.value = o ? 0 : (this.settingsNow.wind ?? 1)),
    (this.scale = a),
    (this.pitch = s),
    this.focus.set(n, i, r),
    this.lens.set(0, Math.sin(s), Math.cos(s)),
    this.camera.position.copy(this.lens).multiplyScalar(4200).add(this.focus),
    this.camera.lookAt(this.focus),
    (this.camera.top = (this.h * 0.5) / a),
    (this.camera.right = (this.w * 0.5) / a),
    (this.camera.bottom = -this.camera.top),
    (this.camera.left = -this.camera.right),
    this.camera.updateProjectionMatrix(),
    this.watch.forEach((l) => l.set(-1e4, -1e4, -1e4)));
  for (let l of this.batches.values()) l.used = 0;
  ((this.shadow.number = this.dust.number = this.sparks.number = 0), (this.lamps.length = 0));
}
xy(e, n, i) {
  return {
    x: this.w * 0.5 + (e - this.focus.x) * this.scale,
    y:
      this.h * 0.5 +
      ((i - this.focus.z) * this.lens.y - (n - this.focus.y) * this.lens.z) * this.scale,
  };
}
pick(e, n) {
  let i = this.focus.x + (e - this.w * 0.5) / this.scale,
    r = this.focus.z + (n - this.h * 0.5) / this.scale / this.lens.y,
    a = r,
    s = this.lens.z / this.lens.y;
  for (let o = 0; o < 14; o++) {
    let l = this.groundY(i, a),
      d = a - r - (l - this.focus.y) * s;
    if (Math.abs(d) < 3e-4) break;
    let c = (this.groundY(i, a + 0.25) - l) * 4;
    a -= d / Math.max(0.51, 1 - c * s);
  }
  return { x: i, y: a };
}
visible(e, n, i, r) {
  let a = this.xy(e, n, i);
  return ((r *= this.scale), a.x >= -r && a.x <= this.w + r && a.y >= -r && a.y <= this.h + r);
}
end(e = 0) {
  if ((this.trails.finish(), !this.available)) return;
  this.budget.observe(e, this.image.width, this.image.height) && this.resize(this.w, this.h);
  let n = this.gl;
  this.dirty &&
    ((this.scenery.overrideMaterial = this.sunMaterial),
    n.setRenderTarget(this.shade),
    n.render(this.scenery, this.shadowCamera),
    (this.scenery.overrideMaterial = null),
    (this.dirty = !1));
  for (let { used: s, mesh: o } of this.batches.values())
    ((o.visible = s > 0),
      (o.count = s),
      s &&
        (o.instanceMatrix.clearUpdateRanges(),
        o.instanceMatrix.addUpdateRange(0, s * 16),
        (o.instanceMatrix.needsUpdate = !0)));
  if (!this.software) {
    let s = this.castCamera,
      o = (Math.max(this.w, 1.31 * this.h) * 0.72) / this.scale,
      l = (2 * o) / this.cast.width,
      d = this.focus.clone().divideScalar(l).round().multiplyScalar(l);
    (s.position.copy(this.sun).multiplyScalar(2250).add(d),
      s.lookAt(d),
      (s.top = s.right = o),
      (s.bottom = s.left = -o),
      s.updateProjectionMatrix(),
      s.updateMatrixWorld(),
      this.settings.castMatrix.value.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse),
      (this.settings.castBias.value = l / 5e3),
      (this.actors.overrideMaterial = this.sunMaterial),
      n.setRenderTarget(this.cast),
      n.render(this.actors, s),
      (this.actors.overrideMaterial = null));
  }
  (this.shadow.draw(), this.dust.draw(), this.sparks.draw());
  let i = this.lamps.concat(this.staticLamps),
    r = ({ v: s, weight: o }) => {
      let l = Math.hypot(s.x - this.focus.x, (s.z - this.focus.z) * 0.85);
      return (Math.abs(s.w) * o) / (170 + l);
    };
  i.sort((s, o) => r(o) - r(s));
  for (let s = 0; s < this.fires.length; s++)
    i[s]
      ? (this.fires[s].copy(i[s].v),
        i[s].weight < 1.1 && (this.fires[s].w *= 0.5 + 0.5 * this.settingsNow.night))
      : this.fires[s].set(0, 0, 0, 0);
  (this.camera.layers.set(1),
    n.setRenderTarget(this.silhouettes),
    n.render(this.actors, this.camera),
    this.camera.layers.set(0));
  for (let [s, o] of this.watch.entries()) {
    let l = this.xy(o.x, o.y, o.z);
    this.post.uniforms.watch.value[s].set(l.x / this.w, 1 - l.y / this.h);
  }
  (n.setRenderTarget(this.image),
    n.render(this.scene, this.camera),
    (this.quad.material = this.filter));
  let a = this.filter.uniforms;
  (a.viewToLight.value
    .copy(this.settings.sunMatrix.value)
    .multiply(this.camera.matrixWorld)
    .multiply(this.camera.projectionMatrixInverse),
    a.clouds.value.set(
      this.shadowCamera.right * 2,
      this.focus.y,
      this.lens.y,
      this.settingsNow.portrait ? 1 : 0,
    ),
    (a.rayTime.value = this.time),
    (a.bright.value = !0),
    (a.image.value = this.image.texture),
    a.offset.value.set(1 / this.small.width, 0),
    n.setRenderTarget(this.small),
    n.render(this.quad, this.camera),
    (a.bright.value = !1),
    (a.image.value = this.small.texture),
    a.offset.value.set(0, 1 / this.small.height),
    n.setRenderTarget(this.bloom),
    n.render(this.quad, this.camera),
    (this.quad.material = this.post),
    (this.post.uniforms.hurt.value = this.hurt),
    (this.post.uniforms.scale.value = (this.scale * this.image.width) / this.w),
    n.setRenderTarget(null),
    n.render(this.quad, this.camera));
}
}
