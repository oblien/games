import * as T from 'three';
import { fleetCar } from '../vehicle.js';
import { BayBatch } from './motor.js';

// Batch supplies sRGB "ink", the Tourer has linear vertex colours. Match
// their output in both the direct renderer and the depth-of-field pass.
export function studioPaint() {
  function make(light) {
    return new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { golden: { value: 0 } },
      vertexShader: `
       attribute vec3 ink;
       varying vec3 vInk;
       varying vec3 vP;
       void main(){
         vInk=ink;
         vP=(modelMatrix*vec4(position,1.)).xyz;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }
      `,
      fragmentShader: `
       uniform float golden;
       varying vec3 vInk;
       varying vec3 vP;
       void main(){
          vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));
          vec3 paint=sRGBTransferEOTF(vec4(vInk,1.)).rgb;
          float sun=max(0.,dot(n,normalize(vec3(.59,1.,.51))));
          if(${light ? 'true' : 'false'}) paint*=mix(vec3(.73,.79,.92),vec3(1.31,1.27,1.17),sun);
          gl_FragColor=vec4(paint*mix(vec3(1.),vec3(1.04,.81,.76),golden),1.);
          #include <colorspace_fragment>
       }
      `,
    });
  }
  const solid = make(true),
    flat = make(false),
    enamel = new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true });
  return {
    solid,
    flat,
    enamel,
    hour(golden) {
      solid.uniforms.golden.value = flat.uniforms.golden.value = Number(golden);
      enamel.color.setRGB(1, golden ? 0.86 : 1, golden ? 0.79 : 1);
    },
    dispose() {
      solid.dispose();
      flat.dispose();
      enamel.dispose();
    },
  };
}

// A shared WebGL context is used for the garage too. Offset the projection
// so the centre of the turntable stays in the space left by the menu.
export function showroom(renderer, region) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 65);
  const paint = studioPaint();
  const car = fleetCar(scene, paint, { quality: 2, hero: true, ground: () => 0 });
  const display = new BayBatch();
  const tau = Math.PI * 2;
  for (const [r, y, c] of [
    [3.46, -0.63, 0x134949],
    [3.42, -0.45, 0xffbb4e],
    [3.4, -0.381, 0x2a8582],
    [3.35, -0.148, 0xfff0ce],
    [3.17, -0.103, 0xefd9ae],
  ]) {
    display.rod(c, [0, y, 0], [0, y + 0.142, 0], r, 82);
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 32; i++) {
      const a = (side * i * tau) / 64;
      display.box(
        i % 2 ? 0xfef1ce : 0x155051,
        3.319 * Math.sin(a),
        0.002,
        3.319 * Math.cos(a),
        0.327,
        0.016,
        0.115,
        a,
      );
    }
  const base = display.build('Display').mesh;
  scene.add(base);
  scene.background = new T.Color(0x196761);
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      vertexShader: 'varying vec2 v;void main(){v=uv; gl_Position=vec4(position.xy,.999,1.);}',
      fragmentShader: `varying vec2 v;
      void main(){
        float line=step(.992,fract((v.y+v.x*.37)*11.));
        vec3 col=mix(vec3(.053,.21,.23),vec3(.18,.58,.54),v.y);
        gl_FragColor=vec4(col+vec3(line*.022),1.);
      }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -5;
  scene.add(sky);
  let angle = -2.48,
    drag = false,
    lastX = 0,
    automatic = true;
  const control = new AbortController();
  const opt = { signal: control.signal };
  region.addEventListener(
    'pointerdown',
    (e) => {
      drag = e.pointerId;
      lastX = e.clientX;
      region.setPointerCapture(e.pointerId);
      automatic = false;
    },
    opt,
  );
  region.addEventListener(
    'pointermove',
    (e) => {
      if (drag === e.pointerId) {
        angle += (e.clientX - lastX) * 0.013;
        lastX = e.clientX;
      }
    },
    opt,
  );
  region.addEventListener('lostpointercapture', () => (drag = false), opt);
  const q = { x: 0, z: 0, yaw: 0, speed: 0 };
  return {
    render(dt, skin) {
      if (automatic) angle += dt * 0.32;
      const w = innerWidth,
        h = innerHeight;
      const r = region.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      const scale = Math.min(devicePixelRatio, 1550 / Math.max(w, h));
      const W = Math.round(w * scale),
        H = Math.round(h * scale);
      if (renderer.domElement.width !== W || renderer.domElement.height !== H)
        renderer.setSize(W, H, false);
      const offsetX = w * 0.5 - r.left - r.width * 0.5;
      const offsetY = h * 0.5 - r.top - r.height * 0.5;
      camera.setViewOffset(w, h, offsetX, offsetY, w, h);
      const distance = Math.max((7.52 * h) / r.width, (4.6 * h) / r.height) / (2 * Math.tan(Math.PI / 10));
      camera.position.set(distance * Math.sin(angle), distance * 0.37 + 0.91, distance * Math.cos(angle));
      camera.lookAt(0, 0.92, 0);
      car(q, q, 0, skin);
      renderer.render(scene, camera);
    },
    dispose() {
      control.abort();
      car.dispose();
      paint.dispose();
      base.geometry.dispose();
      sky.geometry.dispose();
      sky.material.dispose();
    },
  };
}
