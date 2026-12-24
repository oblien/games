import { q as n, a as i, P as l } from './three.module-DmVVhVvg.js';
var o;
const a = new URLSearchParams((o = globalThis.location) == null ? void 0 : o.search).get('sight'),
  m = a === 'ring' || a === 'soft' ? a : null;
function c(t) {
  const r = new n({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      vertexShader: `
      varying vec2 vFloor;
      void main() {
        vFloor = (uv - 0.5) * 2.64;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
      fragmentShader: `
      varying vec2 vFloor;
      void main() {
        vec2 p = vec2(abs(vFloor.x), vFloor.y);
        float r = length(p);
        float px = max(fwidth(r), .001);
        // Same flat, translucent band as the creep rings (inner/outer = .89).
        // Keep a minimum width for the band and both gold marks at far zoom.
        float band = abs(r - 1.) - max(.058, .70 * px);
        float arc = max(band, .48 - p.x - step(p.y, 0.));
        float gem = abs(p.x - 1.) + abs(p.y) * .78 - max(.094, 1.32 * px);
        float gold = 1. - smoothstep(-.55 * px, .55 * px, gem);
        float cover = 1. - smoothstep(-.55 * px, .55 * px, min(arc, gem));
        vec3 jade = vec3(.055, 1.24, .84);
        vec3 tint = mix(jade, vec3(1.65, 1.12, .36), gold);
        gl_FragColor = vec4(tint, cover * mix(.64, .98, gold));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
    e = new i(new l(2.32, 2.32).rotateX(-Math.PI / 2), r);
  return ((e.name = 'hero-footing'), (e.rotation.y = t), (e.renderOrder = 4), (e.visible = !1), e);
}
export { m as h, c as m };
