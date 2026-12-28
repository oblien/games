// The revolver: made in Blender from measurements, one for everybody at the table.
import * as THREE from './three.js';
import { unpack } from './unpack.js';

let data = null;
export async function loadGun(url) {
  const raw = await unpack(await (await fetch(url)).arrayBuffer()), n = new DataView(raw).getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 8, n))), from = 8 + n;
  const get = (T, [o, c]) => new T(raw, from + o, c), parts = {};
  for (const [k, h] of Object.entries(head.parts)) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(get(Float32Array, h.pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(get(Int8Array, h.nor), 3, true));
    g.setAttribute('shade', new THREE.BufferAttribute(get(Uint8Array, h.ao), 1, true));
    g.setAttribute('kind', new THREE.BufferAttribute(get(Uint8Array, h.mat), 1));
    g.setIndex(new THREE.BufferAttribute(get(Uint16Array, h.index), 1));
    parts[k] = g;
  }
  data = { head, parts };
}
// Worn steel, polished steel, walnut and brass in one material. The kind of every point says which.
let iron;
const metal = () => {
  if (iron) return iron;
  iron = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 1, envMapIntensity: 2.6 });
  iron.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float shade, kind; varying float vShade, vKind; varying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvShade = shade; vKind = kind; vAt = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vShade, vKind; varying vec3 vAt; float worn;
      float h1( vec3 p ) { return fract( sin( dot( floor( p ), vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ); }
      float n1( vec3 p ) { vec3 f = fract( p ); f = f * f * ( 3. - 2. * f ); float a = 0.; for ( int i = 0; i < 8; i ++ ) { vec3 o = vec3( i & 1, ( i >> 1 ) & 1, ( i >> 2 ) & 1 ), w = mix( 1. - f, f, o ); a += w.x * w.y * w.z * h1( p + o ); } return a; }`)
      .replace('#include <map_fragment>', `worn = n1( vAt * 260. ) * .6 + n1( vAt * 900. ) * .4;
        if ( vKind < .5 ) diffuseColor.rgb = mix( vec3( .20, .21, .235 ), vec3( .46, .45, .44 ), smoothstep( .5, .85, worn ) );
        else if ( vKind < 1.5 ) diffuseColor.rgb = vec3( .62, .61, .6 );
        else if ( vKind < 2.5 ) { float g = n1( vec3( vAt.x * 900., vAt.y * 110., vAt.z * 700. ) ); diffuseColor.rgb = mix( vec3( .20, .075, .03 ), vec3( .40, .17, .07 ), g ); }
        else diffuseColor.rgb = vec3( .86, .58, .22 );`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vKind > 1.5 && vKind < 2.5 ? .38 : mix( .26, .5, worn );')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vKind > 1.5 && vKind < 2.5 ? 0. : 1.;')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vShade; reflectedLight.indirectSpecular *= vShade; reflectedLight.directSpecular *= mix( .3, 1., vShade );');
  };
  return iron;
};

export class Gun {
  constructor() {
    this.group = new THREE.Group();
    this.parts = {};
    const pivot = { drum: data.head.drum, hammer: data.head.hammer, trigger: data.head.trigger };
    for (const [k, g] of Object.entries(data.parts)) {
      const m = new THREE.Mesh(g, metal()), at = pivot[k];
      m.castShadow = true;
      m.receiveShadow = true;
      if (at) {
        const p = new THREE.Group();
        p.position.set(...at);
        m.position.set(-at[0], -at[1], -at[2]);
        p.add(m);
        this.group.add(p);
        this.parts[k] = p;
      } else this.group.add(m);
    }
    this.muzzle = new THREE.Vector3(...data.head.barrel);
    ((this.turn = 0), (this.aim = 0), (this.cock = 0), (this.squeeze = 0));
  }
  // The drum goes one place on.
  next() {
    this.aim += Math.PI / 3;
  }
  tick(dt) {
    this.turn += (this.aim - this.turn) * (1 - Math.exp(-18 * dt));
    this.parts.drum.rotation.z = this.turn;
    this.parts.hammer.rotation.x += (-this.cock * 0.75 - this.parts.hammer.rotation.x) * (1 - Math.exp(-(this.cock ? 14 : 70) * dt));
    this.parts.trigger.rotation.x += (this.squeeze * 0.3 - this.parts.trigger.rotation.x) * (1 - Math.exp(-20 * dt));
  }
}
