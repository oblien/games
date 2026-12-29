import * as T from 'three';
import { Batch } from './mesh.js';
import { bridges, deck, landmarks, random, river, terrain, trees } from './island.js';
const { sin, cos, hypot, PI } = Math;
const tau = 2 * PI;

// Marsh plants and little wakes are generated once along the actual banks.
function creek(scene, paint, rng) {
  const stalks = new Batch(),
    pads = new Batch();
  for (let k = 0; k < 157; k++) {
    const z = rng() * 90 - 45;
    const bank = rng() > 0.5 ? 1 : -1,
      x = river(z) + bank * (1.9 + rng() * 1.23);
    if (terrain(x, z) > -0.04 || deck(x, z) > 0) continue;
    if (k % 3) {
      const offset = bank * 0.13;
      for (let j = 0; j < 4; j++) {
        const a = tau * rng(),
          size = 0.26 + rng() * 0.49;
        const u = x + cos(a) * 0.24,
          v = z + sin(a) * 0.23;
        stalks.tri(
          [u - 0.042, -0.16, v],
          [u + 0.04, -0.16, v + 0.054],
          [u + offset, size, v + sin(a) * 0.26],
          0x126649,
          0x126649,
          j % 2 ? 0xa9d844 : 0x5ca83b,
        );
        if (!j && k % 2) {
          const tip = [u + 0.08, size * 0.92, v];
          stalks.pole([u, -0.12, v], tip, 0.021, 0.014, 0x779336, 4);
          stalks.pole(tip, [u + 0.11, size + 0.18, v], 0.048, 0.043, 0xa76431, 5);
        }
      }
      continue;
    }
    const a = tau * rng(),
      r = 0.14 + rng() * 0.285;
    const edge = (angle, d = 0.99) => [
      x + cos(angle) * r * d,
      0.038 + 0.009 * cos(angle * 4),
      z + sin(angle) * r * d,
    ];
    for (let i = 0; i < 11; i++) {
      const theta = a + (tau * i) / 12;
      pads.tri([x, 0.061, z], edge(theta), edge(theta + tau / 12), 0x298961, 0x6ab93c, 0x4daa57);
    }
    if (k % 2 === 0) {
      const c = [x, 0.072, z];
      for (let i = 0; i < 7; i++) {
        const theta = (i * tau) / 7;
        pads.tri(
          c,
          [x + 0.133 * cos(theta), 0.188, z + 0.133 * sin(theta)],
          [x + 0.094 * cos(theta + 0.96), 0.137, z + 0.094 * sin(theta + 0.96)],
          0xff689b,
          0xfffcdd,
          0xffa4de,
        );
      }
    }
  }
  stalks.mount(scene, paint.grass);
  pads.mount(scene, paint.solid);
}

// Both the island and Arena share these buffers. Petals, fireflies and
// lantern haloes animate entirely on the GPU without adding scene nodes.
function air(scene, paint, rng) {
  const pos = [],
    attr = [];
  function mote(x, y, z, kind, size, speed) {
    pos.push(x, y, z);
    attr.push(kind, size, speed, rng());
  }
  for (const tree of trees) {
    if (tree.kind === 'pink' || tree.kind === 'gold') {
      for (let i = 0; i < 10; i++)
        mote(
          tree.x + 3 * rng() - 1.5,
          tree.y + tree.h * rng() * 0.13,
          tree.z + 3 * rng() - 1.5,
          tree.kind === 'pink' ? 0 : 1,
          0.056 + rng() * 0.097,
          0.081 + rng() * 0.08,
        );
    }
  }
  for (let i = 0; i < 269; i++) {
    const x = (rng() - 0.5) * 68,
      z = (rng() - 0.5) * 81;
    const y = terrain(x, z);
    if (y > 0.2) mote(x, y + 0.35 + rng() * 2.94, z, 2, 0.19 + rng() * 0.24, 0.3 + rng());
  }
  for (const z of bridges)
    for (const d of [-12, 0, 12]) {
      const x = river(z) + 0.505 * d;
      if (z === 29 && Math.abs(x + 2) < 3.54) continue;
      for (const k of [-1, 1]) mote(x, deck(x, z) + 1.35, z + k * 1.85, 3, 2.38, 1);
    }
  for (const [x, z, r] of landmarks) {
    const y = terrain(x, z);
    if (r > 2.6) {
      for (const sign of [-1, 1]) mote(x + sign * 1.64, y + 1.63, z + 2.67, 3, 3.98, 1);
    } else {
      for (const sign of [-1, 1]) mote(x + sign * 1.13, y + 1.94, z + r + 0.36, 3, 1.98, 1);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('params', new T.Float32BufferAttribute(attr, 4));
  const points = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: paint.uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
    attribute vec4 params;
    uniform float time,night,pixelScale;
    varying float kind,op,angle;
    void main(){
      vec3 pt=position;
      kind=params.x;op=1.;
      float phase=time*params.z+params.w;
      angle=phase*12.+params.w*36.;
      if(kind<1.5){
        float age=fract(phase);
        pt.x+=age*3.1+.63*sin(angle*.68);
        pt.z+=.72*cos(angle*.96);
        pt.y+=(1.-age)*5.85+.22*sin(angle);
        op=smoothstep(.02,.23,age)*(1.-smoothstep(.74,1.,age))*(1.-night*.83);
      }else if(kind<2.5){
        pt+=vec3(cos(phase),.39*sin(phase*1.54),sin(phase*.93));
        op=night*(.66+.34*cos(angle*.32));
      }else {
        pt+=normalize(cameraPosition-pt)*.21;
        op=(.092+night*.61)*(.92+.08*cos(phase*6.));
      }
      vec4 mv=viewMatrix*vec4(pt,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp(pixelScale*params.y/max(.1,-mv.z),1.,196.);
      op*=smoothstep(1.3,4.,-mv.z)*(1.-smoothstep(22.,61.,-mv.z));
    }`,
      fragmentShader: `
    varying float kind,op,angle;
    void main(){
      if(op<.014)discard;
      vec2 uv=gl_PointCoord*2.-1.;
      if(kind<1.5){
        vec2 axis=vec2(cos(angle),sin(angle));
        vec2 local=vec2(dot(uv,axis),dot(uv,vec2(-axis.y,axis.x)));
        local.x*=1.33+.8*abs(sin(angle*.71));
        float a=smoothstep(.0,.44,1.-dot(local,local));
        vec3 color=kind<.5?vec3(1.,.58,.72):vec3(1.,.74,.13);
        gl_FragColor=vec4(color+vec3(.11)*local.y,op*a);
      }else{
        float d=length(uv);
        float a=(1.-smoothstep(.0,1.,d))*(1.-d);
        vec3 color=mix(vec3(1.,.63,.19),vec3(1.,1.,.65),1.-smoothstep(.0,.51,d));
        gl_FragColor=vec4(color,op*a);
      }
    }`,
    }),
  );
  points.renderOrder = 1;
  scene.add(points);
}

export function atmosphere(scene, paint) {
  const rng = random(53711);
  const local = new T.Group();
  scene.add(local);
  creek(local, paint, rng);
  air(local, paint, rng);
  const [x, z] = landmarks[3];
  const beam = new T.Mesh(
    new T.CylinderGeometry(0.63, 5.84, 59, 24, 1, true),
    new T.ShaderMaterial({
      uniforms: paint.uniforms,
      vertexShader: `varying float fade;void main(){fade=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float night;varying float fade;
    void main(){gl_FragColor=vec4(1.,.917,.612,night*fade*fade*.185);}`,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  beam.geometry.translate(0, -29.5, 0);
  beam.rotation.order = 'YXZ';
  beam.position.set(x, terrain(x, z) + 13.92, z);
  beam.rotation.x = -1.42;
  local.add(beam);
  return (p, t) => {
    local.visible = hypot(p.x, p.z) < 102;
    beam.visible = paint.uniforms.night.value > 0.06;
    beam.rotation.y = t * 0.45;
  };
}
