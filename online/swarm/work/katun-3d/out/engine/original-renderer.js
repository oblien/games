// REFERENCE: the renderer of the original, already replaced by engine/ink.js. Not part of the build.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { DepthTexture, DoubleSide, LessEqualCompare, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, Object3D, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget, WebGLRenderer } from 'three';
import { clamp, disposeTree } from './kit.js';
import { GroundMask } from './mask.js';
import { FOG_RANGE, MATERIALS, PRINT_FRAG, SCATTER_FRAG, SCREEN_VERT, SKY_FRAG, WORLD_FRAG, WORLD_VERT } from './shaders.js';
import { paperTexture, reliefTexture } from './textures.js';

export function depthTarget(t, e = false) {
  let i = new WebGLRenderTarget(t, t, { magFilter: LinearFilter, minFilter: LinearFilter });
  i.depthTexture = new DepthTexture(t, t);
  if (e) {
    i.depthTexture.compareFunction = LessEqualCompare;
    i.depthTexture.magFilter = i.depthTexture.minFilter = LinearFilter;
  }
  return i;
}

export const screenQuad = (t, e) => {
  let i = new ShaderMaterial({
      uniforms: e,
      vertexShader: SCREEN_VERT,
      fragmentShader: t,
      depthTest: false,
      depthWrite: false,
    }),
    n = new Mesh(new PlaneGeometry(2, 2), i);
  n.frustumCulled = false;
  return n;
};

export class OriginalRenderer {
  canvas = document.createElement('canvas');
  camera = new PerspectiveCamera(46, 1, 0.08, 420);
  scene = new Scene();
  props = new Scene();
  actors = new Object3D();
  env = new Object3D();
  mat = {};
  gpu;
  software;
  castMembers = new Scene();
  sunCam = new OrthographicCamera(-44, 44, 44, -44, 0.5, 192);
  depthMat = new MeshBasicMaterial({ side: DoubleSide });
  cast = depthTarget(2048, true);
  moving = depthTarget(1024, true);
  followCam = new OrthographicCamera(-40, 40, 40, -40, 0.1, 152);
  aim = new Vector3();
  picture = depthTarget(32);
  scatter = new WebGLRenderTarget(16, 16, { minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, depthBuffer: false });
  air;
  night;
  print;
  needsSun = true;
  ratio = 1;
  width = 0;
  height = 0;
  cap = 1.6;
  queuedFit = false;
  frames = 0;
  last = 0;
  budget = 0;
  lastAdjust = 0;
  wasCover = false;
  ground = new GroundMask();
  uniforms = {
    wash: { value: this.ground.map },
    lightDir: { value: new Vector3(-0.67, 0.94, 0.36).normalize() },
    sunDir: { value: new Vector3(0.23, 0.21, -1).normalize() },
    haze: { value: new Vector3(0.702, 0.865, 0.943) },
    lightSpace: { value: new Matrix4() },
    shadowMap3D: { value: this.cast.depthTexture },
    movingMap: { value: this.moving.depthTexture },
    actorsSpace: { value: new Matrix4() },
    paper: { value: paperTexture() },
    relief: { value: reliefTexture() },
    shadowTexel: { value: 1 / this.cast.width },
    elapsed: { value: 0 },
    planningRange: { value: 0 },
    breeze: { value: 0 },
    cloud: { value: 0 },
    dusk: { value: 0 },
    fogFalloff: { value: 0.0051 },
    solarRadius: { value: 0.087 },
    cover: { value: 0 },
    orientation: { value: this.camera.matrixWorld },
    unproject: { value: this.camera.projectionMatrixInverse },
    scattering: { value: this.scatter.texture },
    sceneColor: { value: this.picture.texture },
    sceneDepth: { value: this.picture.depthTexture },
    stepPixel: { value: new Vector2() },
    nearClip: { value: 0.08 },
    farClip: { value: 420 },
    lineWidth: { value: 1.1 },
  };
  constructor() {
    this.canvas.id = 'k-world';
    let e = this.canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
      stencil: false,
    });
    if (e) {
      this.gpu = new WebGLRenderer({
        canvas: this.canvas,
        context: e,
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
      });
      this.gpu.autoClear = false;
    } else {
      this.software = new Yl(this.canvas, this.ground);
    }
    this.canvas.dataset.renderer = this.software ? 'software' : 'webgl2';
    for (let i of MATERIALS)
      this.mat[i] = new ShaderMaterial({
        side: DoubleSide,
        transparent: i === 'contact' || i === 'smoke',
        depthWrite: i !== 'contact' && i !== 'smoke',
        forceSinglePass: true,
        uniforms: this.uniforms,
        vertexShader: WORLD_VERT,
        fragmentShader: WORLD_FRAG,
        defines: {
          [i.toUpperCase()]: 1 },
      });
    this.scene.add(this.env, this.actors);
    this.night = screenQuad(SKY_FRAG, this.uniforms);
    this.night.material.depthTest = true;
    this.night.renderOrder = 800;
    this.scene.add(this.night);
    this.air = screenQuad(SCATTER_FRAG, this.uniforms);
    this.print = screenQuad(PRINT_FRAG, this.uniforms);
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.needsSun = true;
      this.draw();
    });
  }
  setSun(e, i, n, a) {
    this.uniforms.sunDir.value.set(e, i, n).normalize();
    this.uniforms.solarRadius.value = a;
  }
  begin(e) {
    disposeTree(this.env);
    disposeTree(this.props);
    disposeTree(this.actors);
    disposeTree(this.castMembers);
    this.needsSun = true;
    this.wasCover = e;
    this.ground.clear();
    this.uniforms.cover.value = +e;
    this.uniforms.lightDir.value.set(-0.84, 0.96, e ? 0.16 : -0.39).normalize();
    let i = e ? 14 : 48;
    Object.assign(this.sunCam, { left: -i, right: i, top: i, bottom: -i });
    this.sunCam.updateProjectionMatrix();
    this.camera.near = this.uniforms.nearClip.value = e ? 0.12 : 0.09;
    this.setSun(0.29, 0.26, -1, 0.063);
    this.climate('clear', true);
    this.last = 0;
    this.frames = 0;
    this.budget = 0;
  }
  climate(e, i = false) {
    let n = this.uniforms,
      a = i ? 1 : 0.043,
      r =
      e === 'clear' ?
      0 :
      e === 'hot' ?
      0.03 :
      e === 'wind' ?
      0.26 :
      e === 'mist' ?
      0.64 :
      e === 'rain' ?
      0.92 :
      0.78;
    n.cloud.value += (r - n.cloud.value) * a;
    n.fogFalloff.value +=
      ((e === 'mist' ? 0.025 : e === 'snow' ? 0.011 : this.wasCover ? 0.0062 : 0.0066) -
        n.fogFalloff.value) *
      a;
    n.breeze.value = e === 'wind' ? 3.1 : e === 'rain' ? 2 : 0;
    let s = n.haze.value,
      o = n.cloud.value;
    s.set(0.678 + o * 0.104, 0.802 + o * 0.02, 0.873 + o * 0.017);
  }
  shade() {
    this.needsSun = true;
  }
  fit(e, i) {
    if (!(e > 0 && i > 0)) return;
    let n = Math.min(
      this.software ? devicePixelRatio : Math.max(1.12, devicePixelRatio),
      this.cap,
      Math.sqrt((this.software ? (this.wasCover ? 585e3 : 307200) : 256e4) / (e * i)),
    );
    if (e === this.width && i === this.height && n === this.ratio) return;
    this.width = e;
    this.height = i;
    this.ratio = n;
    let a = Math.round(e * n),
      r = Math.round(i * n);
    if (this.gpu) {
      this.gpu.setSize(a, r, false);
    } else {
      this.software.size(a, r);
    }
    this.picture.setSize(a, r);
    this.scatter.setSize(Math.ceil(a * 0.25), Math.ceil(r * 0.25));
    this.uniforms.stepPixel.value.set(1 / a, 1 / r);
    this.uniforms.lineWidth.value = clamp(r * (this.wasCover ? 0.0019 : 0.00115), 1, 2.1);
    this.camera.aspect = e / i;
    this.camera.updateProjectionMatrix();
  }
  draw(e = this.uniforms.elapsed.value, i = 0) {
    this.uniforms.planningRange.value = i;
    let { gpu: n, camera: a, uniforms: r } = this;
    if (
      (this.queuedFit && ((this.queuedFit = false), this.fit(this.width, this.height)),
        (r.elapsed.value = e),
        (r.dusk.value = this.wasCover ? 0 : clamp((Math.sin(e / 14 - 1.9) - 0.15) * 1.19)),
        a.updateMatrixWorld(),
        !n)
    ) {
      this.software.draw(
        a,
        this.env,
        this.props,
        this.actors,
        this.castMembers,
        r.lightDir.value,
        r.sunDir.value,
        r.solarRadius.value,
        r.cloud.value,
        r.fogFalloff.value,
        FOG_RANGE * i,
        this.needsSun,
        r.dusk.value,
      );
      this.needsSun = false;
      return;
    }
    if (this.needsSun) {
      this.needsSun = false;
      this.sunCam.position.copy(r.lightDir.value).multiplyScalar(81);
      this.sunCam.lookAt(0, 0, 0);
      this.sunCam.updateMatrixWorld();
      r.lightSpace.value.multiplyMatrices(
        this.sunCam.projectionMatrix,
        this.sunCam.matrixWorldInverse,
      );
      this.props.overrideMaterial = this.depthMat;
      n.setRenderTarget(this.cast);
      n.clear();
      n.render(this.props, this.sunCam);
      this.props.overrideMaterial = null;
    }
    let s = this.aim,
      o = this.followCam,
      d = this.wasCover ? 3.32 : a.position.y < 11 ? 15 : 37;
    s.set(0, 0, 0);
    if (!this.wasCover &&
      d < 37) {
      a.getWorldDirection(s);
      s.multiplyScalar(5.8).add(a.position);
      s.x = Math.round(s.x * 8) / 8;
      s.y = 0;
      s.z = Math.round(s.z * 8) / 8;
    }
    if (o.top !== d) {
      Object.assign(o, { top: d, bottom: -d, left: -d, right: d });
      o.updateProjectionMatrix();
    }
    o.position.copy(r.lightDir.value).multiplyScalar(77).add(s);
    o.lookAt(s);
    o.updateMatrixWorld();
    r.actorsSpace.value.multiplyMatrices(o.projectionMatrix, o.matrixWorldInverse);
    this.castMembers.overrideMaterial = this.depthMat;
    n.setRenderTarget(this.moving);
    n.clear();
    n.render(this.castMembers, o);
    this.castMembers.overrideMaterial = null;
    n.setRenderTarget(this.picture);
    n.clear();
    n.render(this.scene, a);
    n.render(this.props, a);
    n.render(this.castMembers, a);
    n.setRenderTarget(this.scatter);
    n.render(this.air, a);
    n.setRenderTarget(null);
    n.render(this.print, a);
    let c = performance.now(),
      l = c - this.last;
    if (
      ((this.last = c),
        l > 0 && l < 450 && c - this.lastAdjust > 1200 && ((this.budget += l), ++this.frames >= 40))
    ) {
      let h = this.budget / this.frames,
        f =
        h > (this.wasCover ? 56 : 33) ?
        Math.max(0.62, this.ratio * 0.82) :
        h < (this.wasCover ? 35 : 19) ?
        Math.min(1.6, this.cap + 0.09) :
        this.cap;
      if (f !== this.cap) {
        this.lastAdjust = c;
        this.cap = f;
        this.queuedFit = true;
      }
      this.budget = 0;
      this.frames = 0;
    }
  }
}
