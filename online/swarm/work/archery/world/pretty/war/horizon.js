import {
  comfort
} from '../fx/comfort.js';
import {
  tile
} from '../shared/oldcity.js';
import {
  makeRng
} from '../shared/textures.js';
import T from '../shared/three.js';
import {
  STYLIZED
} from '../shared/style.js';
import {
  mountainRange
} from '../shared/range.js';
import {
  createBuilder,
  hex,
  skyDome
} from '../town/builder.js';

// Distant features are world-space models. Leave the gate and the two long
// shooting lanes open to the sky. Soft shading is baked into the ridge vertices.
function foothills(scene, cx, cz) {
  const vertices = [],
    colors = [],
    indices = [];

  function cubic(f, a, b, c, d) {
    const m = (c - a) / 2,
      n = (d - b) / 2;
    return b + f * (m + f * (3 * (c - b) - 2 * m - n + f * (2 * (b - c) + m + n)));
  }

  function ridge(x, z, angle, length, depth, profile, base, crest) {
    const lo = new T.Color(base),
      hi = new T.Color(crest),
      tint = new T.Color();
    const ca = Math.cos(angle),
      sa = Math.sin(angle);
    const nx = (profile.length - 1) * 8,
      nz = 8,
      start = vertices.length / 3;
    for (let i = 0; i <= nx; i++) {
      const u = i / 8,
        j = Math.min(profile.length - 2, Math.floor(u)),
        f = u - j;
      const h = cubic(f, profile[Math.max(0, j - 1)], profile[j],
        profile[j + 1], profile[Math.min(profile.length - 1, j + 2)]);
      for (let k = 0; k <= nz; k++) {
        const t = k / nz,
          slope = Math.sin(Math.PI * t);
        const a = length * (i / nx - .5) + t * 6 * Math.sin(u * 2);
        const b = depth * (t - .5) + 4 * Math.cos(u * 1.7);
        const y = (h + 1.35 * Math.sin(u * 5) + .74 * Math.sin(u * 9)) * slope - 2;
        vertices.push(cx + x + ca * a - sa * b, y, cz + z + sa * a + ca * b);
        tint.copy(lo).lerp(hi, slope * .8).multiplyScalar(.94 + .085 * Math.cos(u * 2 + t * 4) + .035 * Math.sin(u * 6 - t * 5));
        colors.push(tint.r, tint.g, tint.b);
        if (i && k) {
          const d = start + i * (nz + 1) + k,
            c = d - 1,
            b = d - nz - 1;
          indices.push(b - 1, b, c, b, d, c);
        }
      }
    }
  }
  ridge(-128, 0, Math.PI / 2, 300, 72, [0, 19, 32, 24, 40, 33, 48, 36, 27, 34, 18, 0], '#c1dcea', '#789dbd');
  ridge(-111, 6, Math.PI / 2, 242, 36, [0, 10, 19, 14, 23, 17, 13, 21, 16, 0], '#b6d6de', '#689ca1');
  ridge(5, -126, 0, 290, 66, [0, 22, 36, 25, 21, 16, 19, 26, 34, 18, 0], '#c3dfe9', '#86a7c2');
  // Low overlapping ridges leave sky between the castle and western arcade.
  ridge(-17, 157, 0, 285, 70, [0, 15, 22, 19, 29, 32, 27, 34, 37, 32, 30, 25, 18, 12, 0], '#d5e8ee', '#94b5ce');
  ridge(-35, 127, 0, 196, 46, [0, 12, 19, 23, 21, 17, 16, 21, 24, 22, 18, 12, 0], '#b6d7df', '#699da9');
  ridge(138, 0, Math.PI / 2, 290, 62, [0, 24, 36, 21, 14, 10, 8, 12, 0], '#c3ddea', '#82a6bf');
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  const land = new T.Mesh(g, new T.MeshBasicMaterial({
    vertexColors: true,
    fog: false
  }));
  land.name = 'Foothills';
  scene.add(land);
}

// The hills are seen across the whole courtyard. Paint the fine branch edges
// once, with a transparent gutter around each fir for the smaller mip levels.
function firAtlas() {
  const canvas = document.createElement('canvas'),
    random = makeRng(6283);
  canvas.width = 1024;
  canvas.height = 512;
  const g = canvas.getContext('2d');
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(256 * i + 128, 0);
    g.fillStyle = '#d4a588';
    g.fillRect(-5, 370, 10, 140);
    // Solid centre keeps the upper tiers connected as the atlas mips down.
    g.fillStyle = '#bdcaca';
    g.beginPath();
    g.moveTo(0, 4);
    g.lineTo(-9, 58);
    g.lineTo(-35, 393);
    g.lineTo(35, 393);
    g.lineTo(9, 58);
    g.fill();
    // Stagger the upturned tips and overlap the dark undersides with new growth.
    function bough(y, side, reach, drop, light) {
      const length = Math.hypot(reach, drop);
      g.save();
      g.translate(0, y);
      g.scale(side, 1);
      g.rotate(Math.atan2(drop, reach));
      const shade = (n) => `rgb(${n*.92},${n},${n*.98})`;
      const wash = g.createLinearGradient(0, 0, length, 0);
      wash.addColorStop(0, shade(light * .63));
      wash.addColorStop(1, shade(light));
      for (const s of [1, -1]) {
        g.fillStyle = wash;
        g.beginPath();
        g.moveTo(0, -3);
        g.quadraticCurveTo(length * .56, length * .16, length, -length * .035);
        g.lineTo(length * .44, s * (3 + length * .08));
        g.lineTo(0, 4);
        const n = 4 + Math.ceil(length * .18);
        for (let k = 0; k < n; k++) {
          const t = (k + random()) / n,
            x = t * length,
            y = length * t * (.26 - .3 * t);
          const d = (3 + length * .16) * (1 - .73 * t) * (.5 + random() * .7);
          g.moveTo(x - d, y - 1);
          g.lineTo(x + d * .7, y + s * d);
          g.lineTo(x + d * .6, y + 2);
        }
        g.fill();
        g.globalAlpha = .76;
      }
      g.restore();
    }
    const tiers = 11 + i,
      spread = 93 + random() * 11;
    for (let j = tiers; j >= 0; j--) {
      const t = (j / tiers) ** 1.24,
        y = 11 + 376 * t,
        length = (6 + spread * t ** .82) * (.88 + .18 * random());
      const light = 234 - 39 * t;
      for (const side of [-1, 1]) {
        const reach = length * (.76 + random() * .32);
        bough(y + random() * (6 + 18 * t), side, reach, 10 + reach * (.24 + random() * .41), light + 32 * random());
        bough(y, side, length * (.16 + .42 * random()), 14 + length * .6, light + 42 * random());
      }
    }
    g.restore();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

function landmarks(scene, cx, cz) {
  const b = createBuilder(),
    rng = makeRng(721);
  // Offset the high keep from the nearer corner tower in the central sightline.
  b.frame(cx + 69, 0, cz + 81, -2.44);
  const stone = hex('#ffe9c9'),
    cap = hex('#fff2d3'),
    shadow = hex('#725944');
  const blue = hex('#7296aa'),
    dark = hex('#162239'),
    gold = hex('#ffc459'),
    royal = hex('#553495');

  function piece(key, g, x, y, z, col, repeat = 1) {
    b.geo(key, g, x, y, z, 0, col, repeat);
    g.dispose();
  }

  function box(x, y, z, w, h, d, col = stone, key = 'stone') {
    b.box(key, x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, {
      col,
      su: 4,
      bottom: true
    });
  }

  // Local +Z faces the field. Fold each crown towards it for depth at oblique
  // angles. A separate seed keeps the building layout independent of the trees.
  const branch = makeRng(5231);
  const needles = ['#6a9e62', '#629967', '#77a262', '#478863', '#4e9075', '#82ac59'].map(hex);

  function fir(x, y, z, h) {
    const w = h * (.28 + branch() * .11),
      u = Math.floor(4 * branch()) * .25;
    const tint = needles[Math.floor(branch() * needles.length)];
    const low = tint.map(c => c * .73),
      high = tint.map(c => c * 1.49);
    b.push().sub(x, y - h * .08, z, branch() * .4 - .2);
    for (const side of [-1, 1]) {
      const edge = side * w,
        depth = -w * .14;
      b.quad('firs', [0, 0, 0], [edge, 0, depth], [edge, h, depth - w * .3], [0, h, -w * .3],
        [u + .125, 0, u + .125 + side * .125, 1], low, high);
    }
    b.pop();
  }

  // Broken escarpment and small fir groves soften the foot of the outer wall.
  piece('plain', new T.SphereGeometry(1, 24, 9).scale(39, 16, 23), 0, -5, 0, hex('#536842'));
  const slope = (x, z) => 16 * Math.sqrt(Math.max(0, 1 - (x / 39) ** 2 - (z / 23) ** 2)) - 5;
  for (let i = -10; i <= 10; i++) {
    const x = i * 3.4,
      y = 11 - Math.abs(i) * .72 + rng() * 2;
    const rock = new T.DodecahedronGeometry(1).scale(5, 9, 6).rotateY(rng() * 6);
    piece('stone', rock, x, y - 9, 9 + rng() * 3, hex(i % 2 ? '#89796c' : '#726e68'), 5);
    for (let j = 0; j < 6; j++) {
      const u = x + rng() * 4,
        z = 14 + rng() * 6;
      const h = 2 + rng() * 5;
      fir(u, slope(u, z), z, h);
      if (h > 4) {
        const v = u + branch() * 3 - 1.5,
          front = z + 1 + branch();
        fir(v, slope(v, front), front, h * (.46 + branch() * .33));
      }
    }
  }

  function lancet(x, y, z, w, h) {
    const spring = y + h - w * .65;
    b.quad('plain', [x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, spring, z], [x - w / 2, spring, z], undefined, dark);
    b.tri('plain', [x - w / 2, spring, z], [x + w / 2, spring, z], [x, y + h, z], [0, 0], [1, 0], [.5, 1], dark);
    box(x, y - .2, z, w + .38, .21, .36, cap);
  }

  function flag(x, y, z) {
    box(x, y, z, .14, 3.6, .14, gold, 'plain');
    for (let j = 0; j < 6; j++) {
      const p = (i, v) => [x + i * .82, y + 3.5 + .32 * Math.sin(i * 1.22) - v * (1.65 - i * .1), z + .48 * Math.sin(i * 1.05)];
      b.quad('plain', p(j, 1), p(j + 1, 1), p(j + 1, 0), p(j, 0), undefined, j === 1 ? gold : royal);
    }
  }

  function tower(x, z, r, top, spire = 0, standard = false) {
    b.push().sub(x, 0, z);

    function course(y, h, a, d, col, key = 'stone') {
      const g = new T.CylinderGeometry(d, a, h, 16, 1, true);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.round(1.6 * a), uv.getY(i) * h / 4);
      piece(key, g, 0, y + h / 2, 0, col);
    }
    course(0, top - 2, r, r, stone);
    course(top - 2, .7, r, r + .5, shadow);
    course(top - 1.3, 1.1, r + .5, r + .5, stone);
    course(top - .2, .35, r + .62, r + .62, cap);
    course(top - 6, .28, r + .12, r + .12, cap);
    for (let i = 0; i < 16; i++) {
      b.push().sub(0, 0, 0, i * Math.PI / 8);
      box(0, top - 2.4, r + .14, .42, 1.2, .52, stone);
      if (!spire) box(0, top, r + .08, r * .24, 1, .84);
      if (i % 2 === 0 && Math.cos(i * Math.PI / 8) > -.45) lancet(0, top - 5.5, r + .03, .76, 2.6);
      b.pop();
    }
    if (spire) {
      course(top + .14, spire * .19, r + .85, r * .81, blue, 'roof');
      course(top + .14 + spire * .19, spire * .81, r * .81, .09, blue, 'roof');
      piece('plain', new T.SphereGeometry(.31, 8, 5), 0, top + spire + .14, 0, gold);
    }
    if (standard) flag(0, top + spire, 0);
    b.pop();
  }

  function rampart(x, z, w, d, top) {
    box(x, 0, z, w, top, d);
    box(x, top - 1.35, z, w + .6, .52, d + .6, shadow);
    box(x, top - .83, z, w + .95, .86, d + .95, cap);
    const n = Math.round(w / 2.15);
    for (let i = 0; i < n; i++) {
      const u = x + w * ((i + .5) / n - .5);
      box(u, top, z + d / 2, 1.27, 1.16, .95);
      lancet(u, top - 4.8, z + d / 2 + .04, .7, 2.45);
    }
  }

  rampart(-4, -3, 14, 10, 31);
  tower(-10, -6, 3, 33, 9, true);
  tower(3, 1, 2.4, 28, 8);
  tower(-11, 2, 2.1, 25, 5);
  box(9, 0, -2, 14, 21, 7);
  b.push().sub(9, 0, -2);
  const ridge = b.gable('roof', 0, 0, 15, 4, 21, .92, blue, 'plain');
  for (const side of [-1, 1]) b.gableEnd('stone', 7 * side, 4, 21, ridge, side, {
    col: stone
  });
  b.pop();
  tower(16, -1, 2.8, 24, 0, true);
  rampart(0, 7, 36, 4, 16);
  tower(-18, 7, 2.7, 19, 0);
  tower(18, 7, 2.5, 17, 5);
  tower(-6, 8, 3.3, 19, 0);
  tower(8, 8, 2.6, 18);
  for (const x of [-7.5, -4, -.5]) {
    box(x, 21, 2.15, 2.2, 7.6, .16, royal, 'plain');
    box(x, 21, 2.26, 2.2, .36, .14, gold, 'plain');
    piece('plain', new T.OctahedronGeometry(1).scale(.81, 1.38, .2), x, 25, 2.3, gold);
  }

  // All hillsides share the keep's material batches.
  const timber = hex('#593a2a'),
    clay = hex('#cf6842');

  function grove(x, z, width, height, side = 1) {
    piece('plain', new T.SphereGeometry(1, 24, 10).scale(width, height + 5, 17), x, -5, z, hex('#557c4a'));
    for (let i = 0; i < 48; i++) {
      const t = rng() * 1.92 - .96,
        depth = side * (7.6 + rng() * 5.4);
      const y = (height + 5) * Math.sqrt(Math.max(0, 1 - t * t - (depth / 17) ** 2)) - 5;
      const h = 3 + rng() * 6;
      fir(x + width * t, y, z + depth, h);
    }
  }

  function cottage(x, z, y, w, roof) {
    b.push().sub(x, 0, z, rng() * .68 - .34);
    box(0, 0, 0, w, y, 5);
    const ridge = b.gable('roof', 0, 0, w + 1, 3, y, .9, roof, 'plain');
    for (const side of [-1, 1]) b.gableEnd('stone', side * w / 2, 3, y, ridge, side, {
      col: cap
    });
    box(0, y - .5, 0, w + .2, .52, 5.2, timber, 'plain');
    for (const u of [-w * .32, 0, w * .32]) lancet(u, y - 3.6, 2.54, .85, 2.15);
    box(w * .27, y, -.85, 1.15, 4.4, 1.2);
    box(w * .27, y + 4.4, -.85, 1.4, .4, 1.45, shadow);
    b.pop();
  }

  // Eastern mill village. The sail axle is local to the tower, independent of view.
  const millAngle = -1.34;
  b.frame(cx + 84, 0, cz - 22, millAngle);
  grove(4, 0, 39, 11);
  for (const [x, z, y, w] of [
      [-21, 0, 11, 9],
      [-12, -3, 15, 10],
      [10, 2, 14, 9],
      [19, -2, 12, 8],
      [28, 0, 10, 7]
    ]) {
    cottage(x, z, y, w, x === 10 ? blue : clay);
  }
  piece('stone', new T.CylinderGeometry(2.8, 5, 23, 16), 0, 11.5, 0, stone, 6);
  piece('roof', new T.ConeGeometry(4, 5, 16), 0, 25.5, 0, clay, 4);
  box(0, 22.6, 0, 6, .65, 6, timber, 'plain');
  lancet(0, 14, 3.75, 1, 2);
  piece('plain', new T.SphereGeometry(.74, 10, 6), 0, 21, 4.5, gold);
  const hub = b.world(0, 21, 4.4);
  box(0, 20.6, 3.5, .8, .8, 2, timber, 'plain');

  // Keep the whole span in front of the western ridge, including the rear face.
  b.frame(cx - 82, 0, cz + 4, Math.PI / 2);
  const span = 12,
    bays = 7,
    end = span * bays / 2,
    spring = 15,
    radius = 4.5;
  const pier = span - 2 * radius,
    deck = spring + radius + 1;
  for (const side of [-1, 1]) {
    grove(46 * side, -3, 24, 13);
    tower(end * side, 0, 3.2, side < 0 ? 28 : 25, side < 0 ? 7 : 0, true);
  }
  box(0, deck, 0, end * 2, 1.5, 4);
  box(0, deck + 1.5, 0, end * 2, .48, 4.6, cap);
  for (let x = -end; x <= end; x += span) {
    box(x, 0, 0, pier, deck, 4);
    box(x, 0, 0, pier + 1, 7, 5);
    box(x, spring - .8, 0, pier + .9, .8, 4.8, cap);
    if (x === end) break;
    const segments = 18;
    const point = (i, z, r = radius) => {
      const a = i * Math.PI / segments;
      return [x + span / 2 - r * Math.cos(a), spring + r * Math.sin(a), z];
    };
    for (let i = 0; i < segments; i++) {
      const a = point(i, 2),
        d = point(i + 1, 2),
        rearA = point(i, -2),
        rearD = point(i + 1, -2);
      for (const [left, right] of [
          [a, d],
          [rearD, rearA]
        ]) {
        const z = left[2];
        b.quad('stone', left, right, [right[0], deck, z], [left[0], deck, z],
          [left[0] / 4, 0, right[0] / 4, 1], stone);
      }
      b.quad('stone', rearA, rearD, d, a, [i / 5, 0, (i + 1) / 5, 1], shadow);
      // A lighter band of wedge stones traces each opening at field distance.
      b.quad('stone', point(i, 2.04), point(i + 1, 2.04), point(i + 1, 2.04, radius + .72),
        point(i, 2.04, radius + .72), [0, 0, .25, .25], i % 2 ? cap : stone);
    }
  }
  // The old bell tower sits off the gate axis, above the northern rooftops.
  b.frame(cx - 24, 0, cz - 78, .31);
  // The nearer hill face overlaps the north town roofs. Keep firs behind them.
  grove(0, 0, 31, 12, -1);
  cottage(-12, 0, 16, 13, blue);
  cottage(9, 1, 14, 10, clay);
  box(0, 0, 0, 7, 21, 7);
  box(0, 20, 0, 8, 1, 8, cap);
  for (const x of [-3, 3])
    for (const z of [-3, 3]) box(x, 21, z, 1, 5, 1);
  piece('plain', new T.CylinderGeometry(.8, 1.6, 2.4, 12), 0, 24, 0, gold);
  box(0, 25.8, 0, 8.6, .65, 8.6, timber, 'plain');
  piece('roof', new T.ConeGeometry(6.5, 9, 4).rotateY(Math.PI / 4), 0, 30.9, 0, blue, 4);
  flag(0, 35, 0);
  lancet(0, 15, 3.54, 1.5, 4);

  // Southern treeline behind the stands.
  b.frame(cx - 22, 0, cz + 96, Math.PI);
  grove(0, 0, 44, 17);

  // Shared perimeter tiles, batched by surface with a distance haze behind the courtyard.
  const material = map => new T.MeshLambertMaterial({
    map,
    vertexColors: true,
    side: T.DoubleSide,
    emissive: 0x191b23,
    // Compress the depth range so the skyline stays readable from the far spawn.
    onBeforeCompile(shader) {
      shader.vertexShader = shader.vertexShader.replace('#include <fog_vertex>',
        '#include <fog_vertex>\n#ifdef USE_FOG\n vFogDepth = 20.0 + 0.52 * vFogDepth;\n#endif\n');
      if (STYLIZED) shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>',
        '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += material.diffuseColor * vec3(.30,.36,.52);');
    }
  });
  const mats = {
    plain: material(null),
    stone: material(tile('limestone')),
    roof: material(tile('slate')),
    firs: material(firAtlas())
  };
  mats.firs.alphaTest = .35;
  const keys = Object.keys(mats);
  for (const mesh of b.build(mats, {
      noCast: keys,
      noReceive: keys
    })) {
    mesh.name = mesh.name.replace('town-', 'Horizon ');
    scene.add(mesh);
  }
  const rotor = createBuilder();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    const pt = (x, y, z = 0) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
    rotor.quad('plain', pt(-.2, 0), pt(.2, 0), pt(.2, 9), pt(-.2, 9), undefined, timber);
    rotor.quad('plain', pt(.2, 2), pt(1.25, 2), pt(2, 8.8), pt(.2, 8.8), undefined, cap);
    for (let j = 0; j <= 4; j++) {
      const y = 2 + j * 1.68,
        w = 1.25 + j * .19;
      rotor.quad('plain', pt(.15, y, .04), pt(w, y, .04), pt(w, y + .11, .04), pt(.15, y + .11, .04), undefined, timber);
    }
  }
  const [sails] = rotor.build(mats, {
    noCast: keys,
    noReceive: keys
  });
  sails.name = 'Mill sails';
  sails.position.set(...hub);
  sails.rotation.y = millAngle;
  sails.matrixAutoUpdate = true;
  scene.add(sails);
  return t => {
    sails.rotation.z = .56 + (comfort.reduced ? 0 : t * .27);
  };
}
export function buildHorizon(scene, cx, cz) {
  skyDome(scene, 330).position.set(cx, 0, cz);
  if (STYLIZED) mountainRange(scene, cx, cz, {
    seed: 5,
    light: comfort.coarse
  });
  else foothills(scene, cx, cz);
  return landmarks(scene, cx, cz);
}