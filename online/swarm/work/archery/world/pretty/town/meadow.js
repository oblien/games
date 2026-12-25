// Ground planting shared by the range and arena. All dimensions in metres.
import T from '../shared/three.js';
import {
  makeRng
} from '../shared/textures.js';
import {
  STYLIZED
} from '../shared/style.js';
import {
  castleStone,
  finish,
  stoneFace
} from '../shared/oldcity.js';
import {
  comfort
} from '../fx/comfort.js';

const tau = Math.PI * 2;

// Mix a second, larger scale of the same painted tile into the sward. Run
// before map_fragment so landscape() can still blend in the dirt paths.
export function meadowFloor() {
  const mat = finish(new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 1
  }), 'meadow', .49);
  if (STYLIZED) {
    mat.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
        vec2 patchUv = mat2(.22,.13,-.13,.22) * vMapUv;
        float dry = smoothstep(.31,.61,texture2D(map,patchUv).g);
        diffuseColor.rgb *= mix(vec3(.55,.43,1.4),vec3(.98,.63,1.32),dry);
        #include <map_fragment>
      `);
    };
  }
  return mat;
}

// Three tuft silhouettes share a little cutout texture. Taper each blade
// independently so the gaps and bent tips survive
// a low camera angle without tessellating every blade across the playfield.
function grassSprites() {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    r = makeRng(193);
  c.width = 768;
  c.height = 192;
  for (let tile = 0; tile < 3; tile++) {
    g.save();
    g.translate(tile * 256, 0);
    for (let j = 0; j < 33; j++) {
      const t = r() - .5,
        x = 128 + t * 209,
        h = (80 + r() * 103) * (1 - 1.7 * t * t);
      const w = 1.45 + r() * 4.75,
        bend = (r() - .5) * 43 + 21 * t,
        tip = x + bend;
      const light = 155 + Math.floor(r() * 101);
      g.fillStyle = 'rgb(' + light + ',0,0)';
      g.beginPath();
      g.moveTo(x - w, 192);
      g.quadraticCurveTo(x - w * .54, 192 - h * .75, tip, 192 - h);
      g.quadraticCurveTo(x + w * .85, 192 - h * .68, x + w, 192);
      g.fill();
    }
    g.restore();
  }
  const tex = new T.CanvasTexture(c);
  return tex;
}

function grassFan() {
  const pos = [],
    uv = [],
    norm = [];
  for (let j = 0; j < 3; j++) {
    const a = j * 2.26,
      dx = Math.cos(a),
      dz = Math.sin(a),
      h = [.142, .182, .155][j];
    for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 0],
        [1, 1],
        [0, 1]
      ]) {
      const s = (u - .5) * .48,
        t = .027 + v * .055;
      pos.push(dx * s - dz * t, h * v - .004, dz * s + dx * t);
      norm.push(-dz * .13, 1, dx * .13);
      uv.push((j + .014 + .972 * u) / 3, v);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  return geo;
}

// Arching leaves, narrow folded blades, stems and daisies. All the flowers
// on a plant and the stem meet at the same vertices, including in the wind.
function herb(bloom) {
  const rr = makeRng(bloom ? 43 : 89),
    pos = [],
    norm = [],
    col = [],
    idx = [];

  function vertex(x, y, z, dx, dz, c) {
    pos.push(x, y, z);
    norm.push(dx, 1, dz);
    col.push(...c);
    return pos.length / 3 - 1;
  }
  const count = comfort.coarse ? 8 : 13;
  for (let j = 0; j < count; j++) {
    const a = j * 2.4,
      dx = Math.cos(a),
      dz = Math.sin(a);
    const reach = .07 + rr() * .14,
      h = (.14 + rr() * .23) * (bloom ? .73 : 1);
    const width = .009 + rr() * .016,
      s = rr() * .045;
    const color = bloom ? [.117, .3, .068] : [1, 1, 1];
    const root = color.map((v, i) => v * [.45, .56, .42][i]);
    const tip = color.map((v, i) => v * [1.42, 1.16, .88][i]);
    const v = (d, y, w, c) => vertex(dx * (s + d) - dz * w, y, dz * (s + d) + dx * w, .32 * dx, .32 * dz, c);
    const b = v(0, -.003, -width, root);
    v(0, -.003, width, root);
    v(reach * .34, h * .78, -width * .72, color);
    v(reach * .34, h * .78, width * .72, color);
    v(reach, h, 0, tip);
    idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
  }
  if (bloom)
    for (let j = 0; j < 3; j++) {
      const a = j * 2.4,
        x = Math.sin(a) * .106,
        z = Math.cos(a) * .106;
      const h = [.34, .248, .288][j],
        radius = j === 0 ? .061 : .046;
      const stem = [.099, .238, .049],
        pollen = [1, .52, .042];
      for (const [u, v] of [
          [.005, 0],
          [0, .005]
        ]) {
        const root = vertex(-u, 0, -v, 0, 0, stem);
        vertex(u, 0, v, 0, 0, stem);
        vertex(x + u, h, z + v, 0, 0, stem);
        vertex(x - u, h, z - v, 0, 0, stem);
        idx.push(root, root + 1, root + 2, root, root + 2, root + 3);
      }
      const at = (d, t, y, c) => vertex(x + Math.cos(t) * d, h + y + .49 * d * Math.cos(t - a), z + Math.sin(t) * d,
        -x * 3, -z * 3, c);
      const core = at(0, 0, .013, pollen);
      for (let i = 0; i < 7; i++) {
        const t = tau * i / 7,
          petal = [.88, .9, 1];
        const rim = at(.019, t, 0, pollen);
        at(.019, t + tau / 7, 0, pollen);
        idx.push(core, rim, rim + 1);
        const p = at(.006, t, 0, [.9, .53, .42]);
        at(radius * .72, t - .47, .011, petal);
        at(radius, t - .18, .013, petal);
        at(radius, t + .18, .013, petal);
        at(radius * .72, t + .47, .011, petal);
        idx.push(p, p + 1, p + 2, p, p + 2, p + 3, p, p + 3, p + 4);
      }
    }
  const geo = new T.BufferGeometry();
  for (const [key, data] of [
      ['position', pos],
      ['normal', norm],
      ['color', col]
    ]) {
    geo.setAttribute(key, new T.Float32BufferAttribute(data, 3));
  }
  geo.setIndex(idx);
  return geo;
}

// Vertices at a given height share the same displacement. Keep bases anchored,
// compensate for instance rotation, and respect the reduced-motion setting.
function foliage(options = {}, petals = false) {
  const mat = new T.MeshLambertMaterial({
    side: T.DoubleSide,
    ...options
  });
  // Touch devices render directly to the screen, without the final grade.
  if (comfort.coarse && !petals) mat.color.setRGB(.54, .67, .52);
  const time = {
      value: 0
    },
    occlusion = {
      value: 1
    };
  mat.onBeforeRender = renderer => {
    time.value = comfort.reduced ? 0 : performance.now() * .001;
    // Leave the canvas opaque on phones and whenever post processing is off.
    occlusion.value = renderer.getRenderTarget()?.texture.userData.occlusionMask ? .25 : 1;
  };
  mat.customProgramCacheKey = () => petals ? 'wildflower' : 'meadow';
  mat.onBeforeCompile = shader => {
    shader.uniforms.meadowTime = time;
    shader.uniforms.grassOcclusion = occlusion;
    if (options.map) {
      // Red stores blade brightness. Unpremultiply after filtering the
      // coverage mask so transparent texels don't leave a dark outline.
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
        vec4 blade = texture2D(map,vMapUv);
        diffuseColor.a *= blade.a;
        float light = 1.21 * blade.r / max(.01,blade.a);
        diffuseColor.rgb *= light * mix(vec3(.62,.74,.78),vec3(1.37,1.33,1.1),vMapUv.y);
      `);
    }
    if (petals) {
      // Only the white petal tips get the instance tint, never the green stems.
      shader.vertexShader = shader.vertexShader.replace('#include <color_vertex>',
        'vColor = color.b > .99 ? color * instanceColor : color;');
    }
    shader.vertexShader = 'uniform float meadowTime;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      if(meadowTime>0.){
        vec2 base=instanceMatrix[3].xz;
        float wave=sin(dot(base,vec2(.61,.32))-meadowTime*1.72)
                  +.35*sin(dot(base,vec2(1.5,-.8))-meadowTime*3.1);
        vec3 offset=vec3(.96,0.,.42)*wave*position.y*position.y*.34;
        transformed.xz+=vec2(dot(instanceMatrix[0].xyz,offset),dot(instanceMatrix[2].xyz,offset))
          / max(.01,length(instanceMatrix[0].xyz));
      }
    `);
    shader.fragmentShader = 'uniform float grassOcclusion;\n' + shader.fragmentShader.replace('#include <opaque_fragment>',
        '#include <opaque_fragment>\ngl_FragColor.a = grassOcclusion;')
      .replace('#include <normal_fragment_begin>',
        T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
      .replace('#include <lights_fragment_end>', `
        #include <lights_fragment_end>
        reflectedLight.indirectDiffuse += material.diffuseColor*vec3(.11,.12,.12)+vec3(.009,.016,.012);
      `);
  };
  return mat;
}

let kit;

function coverKit() {
  if (!kit) {
    const rock = new T.IcosahedronGeometry(1, 0).scale(1, .55, .85).translate(0, .15, 0);
    kit = {
      short: grassFan(),
      tex: grassSprites(),
      tuft: herb(false),
      flower: herb(true),
      rock: stoneFace(rock)
    };
  }
  return kit;
}

export function groundCover(scene, items, seed = 1) {
  if (!items.length) return [];
  const geo = coverKit(),
    rr = makeRng(seed * 13 + 5),
    out = [];
  const matrix = new T.Matrix4(),
    q = new T.Quaternion(),
    origin = new T.Vector3(),
    scale = new T.Vector3();
  const up = new T.Vector3(0, 1, 0),
    tint = new T.Color();
  // Only split the dense lawn. Keep the additional full-tier instances last
  // within each tile so main.js can still trim them on a slow device.
  function plant(kind, material, fill) {
    const tiles = new Map();
    for (const item of items)
      if (item.kind === kind) {
        const key = kind === 'short' && items.length > 4000 ? Math.floor(item.x / 16) + ',' + Math.floor(item.z / 16) : 0;
        if (!tiles.has(key)) tiles.set(key, []);
        tiles.get(key).push(item);
      }
    for (const group of tiles.values()) {
      const mesh = new T.InstancedMesh(geo[kind], material, group.length);
      group.forEach((it, i) => {
        const s = it.s || 1;
        origin.set(it.x, it.y || 0, it.z);
        q.setFromAxisAngle(up, rr() * tau);
        scale.set(s, s * (.78 + .44 * rr()), s);
        fill(it, s);
        mesh.setMatrixAt(i, matrix.compose(origin, q, scale));
        mesh.setColorAt(i, tint);
      });
      const lean = group.findIndex(it => it.full);
      if (lean >= 0) mesh.userData.lean = [lean, group.length];
      mesh.name = 'cover';
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      mesh.boundingSphere.radius += .09;
      scene.add(mesh);
      out.push(mesh);
    }
  }
  const grass = (it, s) => {
    const dry = .5 + .5 * Math.sin(it.x * .76 + Math.sin(it.z * .63) * 2) * Math.cos(it.z * .47);
    tint.setRGB(.119 + .102 * dry, .224 + .09 * dry, .056 + .015 * rr());
    tint.multiplyScalar(.82 + rr() * .38);
    if (it.kind === 'short') {
      tint.setRGB(.124 + .089 * dry, .241 + .076 * dry, .098 - .034 * dry);
      tint.multiplyScalar(.87 + .25 * rr());
      scale.x = scale.z = .66 + s * .52;
    }
  };
  plant('short', foliage({
    map: geo.tex,
    alphaTest: .32
  }), grass);
  plant('tuft', foliage({
    vertexColors: true
  }), grass);
  const petals = ['#fff0df', '#fff5ed', '#ffca49', '#f29878', '#b4a3ff'];
  plant('flower', foliage({
    vertexColors: true
  }, true), it => {
    const patch = Math.floor(it.x / 3) * 7 + Math.floor(it.z / 3) * 3;
    tint.set(petals[Math.abs(patch) % petals.length]);
  });
  plant('rock', castleStone({
    vertexColors: false,
    flatShading: true
  }), (_, s) => {
    q.setFromEuler(new T.Euler(rr() * .4, rr() * tau, rr() * .4));
    scale.set(s * (.8 + rr() * .5), s, s * (.8 + rr() * .5));
    origin.y -= .05;
    const g = .5 + rr() * .2;
    tint.setRGB(g + .04, g + .02, g - .02);
  });
  return out;
}