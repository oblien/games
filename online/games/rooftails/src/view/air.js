// Everything between the solid things: sky, rain and pollen, the wet ground's mirror, streams with foam.
import * as THREE from 'three';
import { createSky, createWeather, noiseTexture, setWind } from '../../../../shared/gfx.js';
import { FIELD_GLSL } from './surface.js';

const STREAM_VERTEX = /* glsl */ `
attribute vec4 aFlow; attribute vec4 aEdge; attribute vec3 aColor, aDeep, aFoam;
varying vec3 vWorld, vColor, vDeep, vFoam; varying vec2 vFlow; varying vec4 vEdge;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; vFlow = aFlow.xy; vEdge = aEdge; vColor = aColor; vDeep = aDeep; vFoam = aFoam;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const STREAM_FRAGMENT = /* glsl */ `
#include <common>
${FIELD_GLSL}
uniform sampler2D uPaint; uniform float uTime, uRain;
varying vec3 vWorld, vColor, vDeep, vFoam; varying vec2 vFlow; varying vec4 vEdge;
void main(){
  vec3 v = cameraPosition - vWorld; float dist = length(v); v /= dist;
  float speed = length(vFlow); vec2 dir = speed > 0.01 ? vFlow / speed : vec2(0.0, 1.0), side = vec2(-dir.y, dir.x);
  // Coordinates that run with the water: x across, y along
  vec2 q = vec2(dot(vWorld.xz, side), dot(vWorld.xz, dir));
  vec4 wave = texture2D(uPaint, vec2(q.x * 0.34, q.y * 0.16 - uTime * speed * 0.16));
  vec4 fine = texture2D(uPaint, vec2(q.x * 0.71 + wave.a * 0.14, q.y * 0.38 - uTime * speed * 0.33));
  vec3 n = normalize(vec3((wave.g - 0.5) * 0.9 + (fine.b - 0.5) * 0.5, 1.0, (wave.b - 0.5) * 0.9 + (fine.g - 0.5) * 0.5));
  float bank = min(vEdge.x, vEdge.y), shallow = 1.0 - smoothstep(0.0, 0.9, bank + (wave.a - 0.5) * 0.4);
  vec3 base = mix(vDeep, vColor, clamp(shallow * 0.8 + wave.r * 0.35, 0.0, 1.0)) * (0.8 + 0.4 * wave.r);
  vec4 L = texture(uField, fieldAt(vWorld + vec3(0.0, 0.45, 0.0))), D = texture(uFlow, fieldAt(vWorld + vec3(0.0, 0.45, 0.0)));
  vec3 lamp = L.rgb * L.rgb * uLamp; float sun = D.a, fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
  vec3 r = reflect(-v, n); r.y = abs(r.y);
  vec3 sky = mix(uFog, uSky * 1.7, smoothstep(0.0, 0.6, r.y)) * mix(uInside, 1.0, L.a);
  vec3 color = base * (mix(uGround, uSky, 0.8) * mix(uInside, 1.0, L.a) + uSun * sun * 0.75 + lamp);
  color = mix(color, sky + lampAt(vWorld + r * 1.6) * 0.8, 0.1 + 0.62 * fres);
  float glint = pow(clamp(dot(n, normalize(uSunDir + v)), 0.0, 1.0), 240.0) * 9.0 + smoothstep(0.78, 0.92, wave.r * 0.55 + fine.r * 0.55) * 0.35;
  color += uSun * sun * glint;
  float foam = smoothstep(0.24, 0.0, bank - 0.12 * fine.r - 0.06) * smoothstep(0.35, 0.62, fine.a + fine.r * 0.35) + smoothstep(0.72, 0.8, wave.r * 0.6 + fine.a * 0.5) * min(1.0, speed) * 0.65;
  color = mix(color, vFoam * (mix(uGround, uSky, 0.9) * 1.3 * mix(uInside, 1.0, L.a) + uSun * sun * 0.9 + lamp), clamp(foam, 0.0, 0.92));
  gl_FragColor = vec4(fogged(color, dist), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createAir(scene, light, gfx, sun) {
  const sky = createSky(scene, { direction: sun.direction }), mirrorTarget = { value: null }, virtual = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4();
  let weather = null, streams = null, settings = null, type = 'none', planeY = -99, wants = false, frameNo = 0, wetness = 0;
  void gfx;

  function weatherOf(look) {
    weather?.dispose();
    weather = null;
    type = look.weather?.type ?? 'none';
    const amount = look.weather?.amount ?? 1;
    if (type === 'none' || amount <= 0) return;
    if (type === 'rain') weather = createWeather(scene, { type: 'rain', count: Math.round(900 * amount), box: [22, 12, 22], color: look.weather.color ?? '#b9cdf0', size: 0.55 });
    else if (type === 'snow') weather = createWeather(scene, { type: 'snow', count: Math.round(500 * amount), box: [24, 12, 24] });
    else weather = createWeather(scene, { type: 'motes', count: Math.round(130 * amount), box: [20, 8, 20], color: look.weather.color ?? '#ffe9b0', size: 0.62 });
    if (settings) weather.quality(settings);
  }

  const air = {
    sky,
    get weather() { return weather; },
    get rainy() { return type === 'rain' && !!weather?.mesh.visible; },
    load(world) {
      const { look } = world;
      weatherOf(look);
      setWind({ angle: 0.7, strength: type === 'rain' ? 0.55 : 0.8, speed: 1 });
      wants = !!look.surface?.mirror;
      if (!look.water?.length) return;
      const pos = [], flow = [], edge = [], color = [], deep = [], foam = [], index = [], C = new THREE.Color();
      for (const w of look.water) {
        const [x0, z0, x1, z1] = w.rect, along = Math.abs(w.flow?.[1] ?? 1) >= Math.abs(w.flow?.[0] ?? 0), nx = 6, nz = 6;
        const rgb = (hex) => C.set(hex).toArray();
        for (let k = 0; k <= nz; k++)
          for (let i = 0; i <= nx; i++) {
            const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * k) / nz;
            pos.push(x, w.y, z);
            flow.push(w.flow?.[0] ?? 0, w.flow?.[1] ?? 0, 0, 0);
            edge.push(...(along ? [x - x0, x1 - x] : [z - z0, z1 - z]), 0, 0);
            color.push(...rgb(w.color ?? '#5fb8c0'));
            deep.push(...rgb(w.deep ?? '#1d5f80'));
            foam.push(...rgb(w.foam ?? '#f2fbff'));
          }
        const base = pos.length / 3 - (nx + 1) * (nz + 1);
        for (let k = 0; k < nz; k++)
          for (let i = 0; i < nx; i++) {
            const a = base + k * (nx + 1) + i;
            index.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
          }
      }
      const g = new THREE.BufferGeometry(), put = (name, data, size) => g.setAttribute(name, new THREE.Float32BufferAttribute(data, size));
      put('position', pos, 3);
      put('aFlow', flow, 4);
      put('aEdge', edge, 4);
      put('aColor', color, 3);
      put('aDeep', deep, 3);
      put('aFoam', foam, 3);
      g.setIndex(index);
      streams = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: STREAM_VERTEX, fragmentShader: STREAM_FRAGMENT, uniforms: light }));
      streams.name = 'streams';
      scene.add(streams);
    },
    unload() {
      weather?.dispose();
      weather = null;
      if (!streams) return;
      streams.removeFromParent();
      streams.geometry.dispose();
      streams.material.dispose();
      streams = null;
    },
    mood(mood) {
      const { c, n } = mood, C = (key) => new THREE.Color().setRGB(...c(key));
      sky.set({ top: C('dome.top'), horizon: C('dome.horizon'), bottom: C('dome.bottom'), sun: C('sun.color'), direction: sun.direction, sunSize: n('dome.sunSize'), clouds: n('dome.clouds'), stars: n('dome.stars'), glow: Math.min(1.4, n('sun.intensity') * 0.4), cloud: c('dome.cloud') ? C('dome.cloud') : C('dome.horizon').lerp(new THREE.Color(1, 1, 1), 0.45), cloudShade: c('dome.cloudShade') ? C('dome.cloudShade') : C('dome.top').lerp(C('dome.horizon'), 0.55) });
      wetness = n('surface.wet');
      light.uRain.value = type === 'rain' ? 1 : 0;
    },
    update(frame, clock, dt, camera, focus, round) {
      if (round) planeY = round.space.floor(focus.x, focus.z, focus.y + 0.3)?.y ?? planeY;
    },
    /** Draws the scene upside down into a half size picture, for wet ground at the height of the player. */
    reflect(renderer, main, camera, frame, props) {
      if (!wants || wetness < 0.05 || camera.position.y < planeY + 0.05) return;
      const w = Math.max(8, Math.round(renderer.domElement.width / 2)), h = Math.max(8, Math.round(renderer.domElement.height / 2));
      if (!mirrorTarget.value) mirrorTarget.value = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, generateMipmaps: false });
      if (mirrorTarget.value.width !== w || mirrorTarget.value.height !== h) mirrorTarget.value.setSize(w, h);
      virtual.fov = camera.fov;
      virtual.aspect = camera.aspect;
      virtual.near = camera.near;
      virtual.far = 60;
      virtual.position.set(camera.position.x, 2 * planeY - camera.position.y, camera.position.z);
      virtual.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ');
      virtual.updateProjectionMatrix();
      virtual.updateMatrixWorld();
      // The near plane lies on the water, so nothing below it is drawn (oblique clipping, Lengyel).
      plane.setComponents(0, 1, 0, -planeY - 0.02).applyMatrix4(virtual.matrixWorldInverse);
      clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
      const m = virtual.projectionMatrix, e = m.elements;
      q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
      clip.multiplyScalar(2 / clip.dot(q));
      e[2] = clip.x;
      e[6] = clip.y;
      e[10] = clip.z + 1;
      e[14] = clip.w;
      const hidden = [];
      main.traverse((o) => {
        if (o.visible && (o.userData.noMirror || o.name === 'particles' || o.name.startsWith?.('weather'))) {
          o.visible = false;
          hidden.push(o);
        }
      });
      const auto = renderer.shadowMap.autoUpdate, was = light.uMirror.value;
      renderer.shadowMap.autoUpdate = false;
      light.uMirror.value = null;
      light.uMirrorOn.value = 0;
      renderer.setRenderTarget(mirrorTarget.value);
      renderer.clear();
      renderer.render(main, virtual);
      renderer.setRenderTarget(null);
      renderer.shadowMap.autoUpdate = auto;
      for (const o of hidden) o.visible = true;
      light.uMirror.value = mirrorTarget.value.texture;
      light.uMirrorY.value = planeY;
      light.uMirrorOn.value = 1;
      void was;
      void frameNo;
      void props;
    },
    quality(s) {
      settings = s;
      weather?.quality(s);
      if (!s.reflections) {
        mirrorTarget.value?.dispose();
        mirrorTarget.value = null;
        light.uMirror.value = null;
      }
    },
    dispose() {
      air.unload();
      mirrorTarget.value?.dispose();
      sky.dispose();
    },
  };
  noiseTexture();
  return air;
}
