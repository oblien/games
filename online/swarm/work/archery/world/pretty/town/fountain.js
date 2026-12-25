// Carved parts are exported by tools/blender/fountain.py. Each row describes
// a receiving pool and the streams feeding it, in fountain-local metres.
import THREE from '../shared/three.js';
import {
  comfort
} from '../fx/comfort.js';
import {
  makeRng
} from '../shared/textures.js';
import {
  pool
} from '../shared/vista.js';
import {
  stoneFace
} from '../shared/oldcity.js';
import {
  createBuilder,
  hex
} from './builder.js';

const TAU = 2 * Math.PI;
const levels = [{
    y: .67,
    radius: 2.82,
    count: 8,
    start: 1.28,
    height: 2.044,
    lift: .97,
    land: 2.21,
    width: .332,
    splash: .245
  },
  {
    y: 2.09,
    radius: 1.37,
    count: 6,
    start: .67,
    height: 3.038,
    lift: .71,
    land: 1.118,
    width: .182,
    splash: .13
  },
  {
    y: 3.07,
    radius: .73,
    count: 6,
    start: .146,
    height: 3.19,
    lift: 1.04,
    land: .557,
    width: .055,
    splash: .069
  },
];

function streamMaterial(clock) {
  return new THREE.ShaderMaterial({
    uniforms: {
      time: clock
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float time;
      attribute vec2 flow;
      varying vec3 vFlow;
      varying vec3 vNormal, vEye;
      void main() {
        float phase = (uv.y * flow.x - time) * 10. + flow.y;
        float swell = sin(phase * 1.8 + 4. * uv.x) + .53*sin(phase*3. + 9.*uv.x);
        vec3 pos = position + normal * (.003 + .012*uv.y) * swell;
        vec4 view = modelViewMatrix * vec4(pos,1.);
        vEye = -view.xyz;
        vNormal = normalMatrix * normal;
        vFlow = vec3(uv, phase);
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      varying vec3 vFlow;
      varying vec3 vNormal, vEye;
      void main() {
        float x = vFlow.x, t = vFlow.y, phase = vFlow.z;
        float edge = 1. - abs(dot(normalize(vNormal),normalize(vEye)));
        // Uneven travelling highlights break up into flecks at the bottom.
        float ripple = sin(phase*2. + 5.*x) + .46*sin(phase*3.3 - 21.*x);
        float streak = sin(14.*x + phase + ripple) + .7*cos(29.*x - 1.74*phase);
        float flash = smoothstep(.82,1.62,streak + .33*ripple);
        float shine = .56*edge*edge + .17*smoothstep(.67,.99,abs(x)) + flash;
        float foam = smoothstep(.75,1.,t+.062*ripple) + .19*(1.-smoothstep(.1,.34,t));
        vec3 water = mix(vec3(.016,.26,.39),vec3(.3,.74,.87),.47+.24*ripple+.13*streak);
        gl_FragColor = vec4(water + vec3(.8,1.,1.)*(shine + foam), min(1.,.55 + .44*shine + .4*foam));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

// Flat pool sectors and elliptical streams are each batched into one mesh.
// The parameter t measures flight time, so highlights accelerate on the way down.
function addWater(group, material, clock) {
  const surface = [],
    impact = [],
    vertices = [],
    uv = [],
    flow = [],
    indices = [];
  const rng = makeRng(731),
    drops = [];
  const steps = comfort.coarse ? 14 : 20,
    sides = comfort.coarse ? 6 : 10;
  for (const {
      y,
      radius,
      count,
      start,
      height,
      lift,
      land,
      width,
      splash
    }
    of levels) {
    const span = TAU / count,
      fall = height - y + lift,
      run = land - start;
    const flight = Math.sqrt(2 * fall / 9.81);
    for (let j = 0; j < count; j++) {
      const a = j * span,
        c = Math.cos(a),
        s = Math.sin(a),
        seed = rng() * TAU;
      const x = c * land,
        z = s * land;
      for (let i = 0; i < 12; i++) {
        const b = a + (i / 12 - .5) * span,
          e = b + span / 12;
        surface.push(0, y, 0, radius * Math.cos(e), y, radius * Math.sin(e), radius * Math.cos(b), y, radius * Math.sin(b));
        for (let k = 0; k < 3; k++) impact.push(x, z, splash, radius);
      }

      // Taper the sheet as it gains speed. Extend both ends into the pools.
      for (let i = 0; i <= steps; i++) {
        const t = i / steps * 1.035;
        const r = start + run * t,
          h = height + lift * t - fall * t * t;
        const dy = lift - 2 * fall * t,
          speed = Math.hypot(run, dy);
        const half = width * (.5 - .235 * t);
        const base = vertices.length / 3;
        for (let k = 0; k < sides; k++) {
          const u = Math.cos(k * TAU / sides),
            side = u * half;
          const depth = Math.sin(k * TAU / sides) * Math.min(.044, .78 * half) / speed;
          const radial = r - depth * dy;
          vertices.push(c * radial - s * side, h + depth * run, s * radial + c * side);
          uv.push(u, t);
          flow.push(flight, seed);
          if (i < steps) {
            const p = base + k,
              q = base + (k + 1) % sides;
            indices.push(p, p + sides, q, q, p + sides, q + sides);
          }
        }
      }
      for (let i = 0; i < (comfort.coarse ? 7 : 16); i++) {
        const angle = TAU * rng(),
          distance = (.38 + .87 * rng()) * splash;
        const peak = (.18 + .85 * rng()) * splash;
        drops.push({
          x,
          y,
          z,
          dx: Math.cos(angle) * distance,
          dz: Math.sin(angle) * distance,
          peak,
          phase: rng(),
          duration: Math.sqrt(8 * peak / 9.81)
        });
      }
    }
  }

  const basin = new THREE.BufferGeometry();
  basin.setAttribute('position', new THREE.Float32BufferAttribute(surface, 3));
  basin.setAttribute('impact', new THREE.Float32BufferAttribute(impact, 4));
  basin.computeVertexNormals();
  pool(material, clock);
  const water = new THREE.Mesh(basin, material);
  water.name = 'fountain_water';
  water.receiveShadow = true;
  group.add(water);

  const streams = new THREE.BufferGeometry();
  streams.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  streams.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  streams.setAttribute('flow', new THREE.Float32BufferAttribute(flow, 2));
  streams.setIndex(indices);
  streams.computeVertexNormals();
  const falls = new THREE.Mesh(streams, streamMaterial(clock));
  falls.name = 'fountain_stream';
  falls.renderOrder = 2;
  group.add(falls);

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const g = canvas.getContext('2d');
  g.fillStyle = 'white';
  g.beginPath();
  g.arc(16, 16, 13, 0, TAU);
  g.fill();
  const points = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(drops.length * 3), 3).setUsage(THREE.DynamicDrawUsage);
  points.setAttribute('position', positions);
  const spray = new THREE.Points(points, new THREE.PointsMaterial({
    size: .055,
    map: new THREE.CanvasTexture(canvas),
    color: 0xc5faff,
    transparent: true,
    opacity: .85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  spray.name = 'fountain_spray';
  spray.renderOrder = 3;
  group.add(spray);
  return time => {
    clock.value = comfort.reduced ? 0 : time;
    spray.visible = !comfort.reduced;
    if (!spray.visible) return;
    drops.forEach(({
      x,
      y,
      z,
      dx,
      dz,
      peak,
      phase,
      duration
    }, i) => {
      const u = (phase + time / duration) % 1;
      positions.setXYZ(i, x + dx * u, y + 4 * peak * u * (1 - u), z + dz * u);
    });
    positions.needsUpdate = true;
  };
}

function fallback(group, mats) {
  // Keep the lips and water at the same heights if the GLB is unavailable.
  const B = createBuilder();

  function turn(profile, tint, key = 'stone') {
    const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 48);
    if (key === 'stone') stoneFace(g);
    B.geo(key, g, 0, 0, 0, 0, hex(tint));
    g.dispose();
  }
  turn([
    [3.4, 0],
    [3.4, .15],
    [3.16, .24],
    [3.16, .59],
    [3.32, .68],
    [3.3, .8],
    [2.79, .8],
    [2.79, .54]
  ], '#e3d2b6');
  turn([
    [.72, .57],
    [.62, .91],
    [.31, 1.21],
    [.35, 1.53],
    [1.43, 1.98],
    [1.43, 2.1],
    [1.32, 2.1],
    [1.32, 2]
  ], '#f5e3c8');
  turn([
    [.32, 2],
    [.18, 2.55],
    [.76, 2.98],
    [.76, 3.075],
    [.68, 3.075],
    [.68, 2.99]
  ], '#f5e3c8');
  for (const [r, y, h] of [
      [3.16, .28, .25],
      [1.43, 1.99, .09],
      [.76, 2.99, .068]
    ]) {
    turn([
      [r + .008, y],
      [r + .008, y + h]
    ], '#194a67', 'plain');
    turn([
      [r + .01, y + h],
      [r + .01, y + h + .015],
      [r, y + h + .015]
    ], '#edb352', 'plain');
  }
  turn([
    [.21, 3],
    [.16, 3.24],
    [.29, 3.54],
    [.05, 3.54]
  ], '#edb352', 'plain');
  const gem = new THREE.OctahedronGeometry(.31).scale(1, 1.5, 1);
  B.geo('plain', gem, 0, 3.8, 0, 0, hex('#28bacc'));
  gem.dispose();
  for (const m of B.build(mats)) group.add(m);
}

export function addFountain(scene, f, mats) {
  const group = new THREE.Group();
  group.name = 'fountain';
  group.position.set(f.x, 0, f.z);
  const clock = {
    value: 0
  };
  const animate = addWater(group, mats.water, clock);
  animate(0);
  async function loadStonework() {
    const {
      GLTFLoader
    } = await import('three/addons/loaders/GLTFLoader.js');
    const gl = await new GLTFLoader().loadAsync('assets/props/fountain.glb?v=lotus1');
    const carved = gl.scene.getObjectByName('fountain_carved');
    stoneFace(carved.geometry);
    carved.material = mats.stone;
    carved.castShadow = carved.receiveShadow = true;
    const materials = {
      fountain_brass: {
        roughness: .34,
        metalness: .4,
        emissive: 0x281004
      },
      fountain_gem: {
        roughness: .16,
        metalness: .16,
        emissive: 0x024257,
        flatShading: true
      },
    };
    for (const [name, props] of Object.entries(materials)) {
      const mesh = gl.scene.getObjectByName(name);
      mesh.material = new THREE.MeshStandardMaterial({
        vertexColors: true,
        ...props
      });
      mesh.castShadow = mesh.receiveShadow = true;
    }
    group.add(...gl.scene.children);
  }
  loadStonework().catch(e => {
    console.warn('Fountain model unavailable, using procedural stonework', e);
    fallback(group, mats);
  }).then(() => scene.add(group));
  return animate;
}