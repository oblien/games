// A tiny, depth-tested lens. Its centre follows the bow geometry or a
// confirmed contact in the arena. No scene copy, texture or post pass.
import THREE from '../shared/three.js';
import { comfort } from '../fx/comfort.js';

let plane, material;
export function singularity() {
  if (!plane) {
    plane = new THREE.PlaneGeometry(2,2);
    material = new THREE.ShaderMaterial({
      uniforms: { phase: { value: 0 } },
      side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false,
      vertexShader: `
        varying vec2 coord;
        void main() {
          coord = position.xy;
          vec4 at = modelViewMatrix[3];
          at.xy += coord * length(modelViewMatrix[0].xyz);
          gl_Position = projectionMatrix * at;
        }`,
      fragmentShader: `
        varying vec2 coord;
        uniform float phase;
        void main() {
          vec2 p = mat2(.96,.28,-.28,.96) * coord;
          float r = length(p);
          float angle = atan(p.y, p.x);
          float aa = max(fwidth(r),.012);
          float rim = abs(r-.475);
          float belt = length(vec2(p.x, p.y * 4.7));
          float disk = 1.-smoothstep(.6,.98,belt);
          float halo = exp(-rim*7.);
          float fire = .62 + .38 * sin(angle*3. - phase*2.5 + rim*22.);
          vec3 purple = vec3(.63,.012,.40);
          vec3 amber = vec3(1.,.45,.045);
          vec3 hot = vec3(1.,.94,.72);
          vec3 tint = mix(purple,amber,fire) * halo;
          tint += hot * (1.-smoothstep(.018,.046+aa,rim));
          tint += disk * (amber + .75*hot*(1.-smoothstep(0.,.056,abs(p.y))));
          float core = 1.-smoothstep(.412-aa,.412+aa,r);
          tint = mix(tint,vec3(.006,.001,.018),core);
          float alpha = max(core,max(disk,1.-smoothstep(.49,.94,r)));
          gl_FragColor = vec4(tint,alpha);
          #include <colorspace_fragment>
        }`
    });
    material.forceSinglePass = true;
  }
  const lens = new THREE.Mesh(plane,material);
  lens.name = 'Event horizon';
  lens.renderOrder = 4;
  lens.onBeforeRender = () => {
    material.uniforms.phase.value = comfort.reduced ? 0 : performance.now()*.001;
  };
  return lens;
}
