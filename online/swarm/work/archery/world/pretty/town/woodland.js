import {
  STYLIZED
} from '../shared/style.js';
import T from '../shared/three.js';
import {
  makeRng
} from '../shared/textures.js';
import {
  comfort
} from '../fx/comfort.js';

const PI = Math.PI,
  TAU = 2 * PI,
  V = T.Vector3;
let atlas;
// Three transparent branch tiles and one opaque bark tile, all in one material.
function woodlandAtlas() {
  if (atlas) return atlas;
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    r = makeRng(273);
  c.width = c.height = 1024;

  function stroke(x, y, u, v, size, color) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.strokeStyle = color;
    g.lineWidth = size;
    g.stroke();
  }
  // A spray is made up of small fans. Each leaf has a lit fold, a shaded
  // half and a midrib. Leave little windows of sky between the twigs.
  function leaf(x, y, a, size, tint, narrow) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(size * (narrow ? .75 : 1), size);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-14, -4, -14, -19, 2, -34);
    g.bezierCurveTo(4, -26, 17, -9, 0, 0);
    g.fillStyle = tint;
    g.fill();
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-14, -4, -14, -19, 2, -34);
    g.quadraticCurveTo(-4, -14, 0, 0);
    g.fillStyle = 'rgba(255,250,175,.24)';
    g.fill();
    stroke(0, 1, 0, -22, 1.05, 'rgba(248,239,167,.48)');
    g.restore();
  }
  g.lineCap = 'round';
  if (STYLIZED) leafTiles(g, r);
  for (let tile = STYLIZED ? 2 : 0; tile < 3; tile++) {
    g.save();
    g.translate(tile % 2 * 512, tile === 2 ? 512 : 0);
    g.beginPath();
    g.rect(5, 5, 502, 502);
    g.clip();
    const pine = tile === 2;
    const colors = pine ? ['#497166', '#638968', '#40635a', '#80a077'] :
      tile ? ['#749451', '#a1b862', '#688d4c', '#adc160', '#87a152'] : ['#567a4b', '#819f57', '#5d884d', '#92ad62', '#6b914b'];
    const pick = () => colors[Math.floor(r() * colors.length)];
    const stem = pine ? '#524d36' : '#75613e';
    stroke(256, 508, 256, 60, 4, stem);
    const count = pine ? 24 : 14;
    for (let j = 0; j < count; j++) {
      const t = j / count,
        side = j % 2 ? 1 : -1,
        y = 445 - 355 * t;
      const w = (pine ? 196 * (1 - .74 * t) : 171 * Math.sin(.65 + 2.18 * t)) * (.74 + r() * .29);
      const h = Math.min(y - 56, 44 + r() * 89);
      stroke(256, y, 256 + side * w, y - h, 2.7, stem);
      const forks = pine ? 10 : 5;
      for (let k = 0; k < forks; k++) {
        const f = (k + .8) / forks,
          x = 256 + side * w * f,
          b = y - h * f;
        const dx = side * (11 + r() * 22),
          dy = (k % 2 ? 1 : -1) * (15 + r() * 17) - 11;
        stroke(x, b, x + dx, b + dy, 1.8, '#66703d');
        if (pine) {
          for (let m = 0; m < 13; m++) {
            const i = m / 13,
              xx = x + dx * i,
              yy = b + dy * i;
            stroke(xx, yy, xx + side * (11 + r() * 15), yy + (m % 2 ? 1 : -1) * r() * 24 - 4, 3.1, pick());
          }
        } else {
          const angle = Math.atan2(dx, -dy),
            size = .88 + r() * .49;
          for (let m = -2; m <= 2; m++) {
            leaf(x + dx * .78, b + dy * .78, angle + m * .81 + r() * .4, size * (.7 + r() * .51), pick(), tile === 1);
          }
        }
      }
    }
    if (!pine)
      for (let i = -2; i <= 2; i++) leaf(256, 66, i * .61, 1.27, pick(), tile === 1);
    g.restore();
  }
  // Caramel-grey bark in long tapered ridges with broken highlights.
  g.save();
  g.translate(512, 512);
  g.fillStyle = '#927664';
  g.fillRect(0, 0, 512, 512);
  g.beginPath();
  g.rect(0, 0, 512, 512);
  g.clip();
  for (let i = 0; i < 470; i++) {
    const x = r() * 512,
      y = r() * 695 - 160,
      d = 14 + r() * 164,
      w = 1 + r() * 12,
      dx = r() * 18 - 9;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + dx - 5, y + d * .31, x - dx, y + d * .63, x + dx, y + d);
    g.bezierCurveTo(x + w - dx, y + d * .54, x + dx + w, y + d * .42, x, y);
    g.fillStyle = r() < .6 ? 'rgba(68,46,45,.29)' : 'rgba(224,195,145,.38)';
    g.fill();
  }
  for (let i = 0; i < 34; i++) {
    const x = r() * 512,
      y = r() * 512;
    for (let j = 0; j < 8; j++) {
      g.fillStyle = j % 2 ? '#8e9a6955' : '#c2be8775';
      g.beginPath();
      g.ellipse(x + r() * 19, y + r() * 8, 1 + r() * 4, .54 + r() * 1.5, -.23, 0, TAU);
      g.fill();
    }
  }
  g.restore();
  atlas = new T.CanvasTexture(c);
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.anisotropy = 2;
  return atlas;
}

// Broad painted leaves, layered from deep shade to sunlit tips. Neutral green: every tree tints them.
function leafTiles(g, r) {
  const ramp = ['#86a974', '#93b67b', '#a2c383', '#b2cf8c', '#c4db99', '#d6e6ab'];

  function leaf(x, y, a, size, shade) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(size, size);
    g.beginPath();
    g.moveTo(0, 16);
    g.bezierCurveTo(-19, 8, -17, -15, 0, -27);
    g.bezierCurveTo(17, -15, 19, 8, 0, 16);
    g.fillStyle = ramp[shade];
    g.fill();
    g.beginPath();
    g.moveTo(0, 16);
    g.bezierCurveTo(19, 8, 17, -15, 0, -27);
    g.quadraticCurveTo(3, -5, 0, 16);
    g.fillStyle = 'rgba(40,84,70,.13)';
    g.fill(); // shaded half
    g.beginPath();
    g.moveTo(0, 12);
    g.quadraticCurveTo(1.5, -6, 0, -21);
    g.strokeStyle = 'rgba(240,252,190,.34)';
    g.lineWidth = 1.8;
    g.stroke();
    g.restore();
  }
  // tile 0: a clump. Leaves point outwards from the middle; the rim is loose, the heart is closed.
  g.save();
  g.beginPath();
  g.rect(4, 4, 504, 504);
  g.clip();
  for (let ring = 0; ring < 6; ring++) {
    const R = 206 - ring * 37,
      n = Math.round(27 - ring * 3.6);
    for (let i = 0; i < n; i++) {
      const a = (i + r() * .7) / n * TAU + ring,
        d = R * (.86 + .2 * r()),
        x = 256 + Math.cos(a) * d,
        y = 256 + Math.sin(a) * d * .94;
      leaf(x, y, a + PI / 2 + (r() - .5) * 1.1, 1.05 + .42 * r(), Math.min(5, Math.max(0, ring - 1 + Math.floor(r() * 2.4) + (y < 230 ? 1 : 0) - (y > 340 ? 1 : 0))));
    }
  }
  g.restore();
  // tile 1: closed carpet
  g.save();
  g.translate(512, 0);
  g.beginPath();
  g.rect(0, 0, 512, 512);
  g.clip();
  g.fillStyle = ramp[0];
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 520; i++) leaf(r() * 540 - 14, r() * 540 - 14, r() * TAU, .95 + .5 * r(), Math.min(4, Math.floor(i / 520 * 3.4 + r() * 1.6)));
  g.restore();
}

function treeMaterial() {
  const mat = new T.MeshLambertMaterial({
    map: woodlandAtlas(),
    vertexColors: true,
    side: T.DoubleSide,
    alphaTest: .29
  });
  // The normals describe the whole crown. Light passing through the upper
  // branches keeps the leaves and bark readable underneath the tree.
  const clock = {
    value: 0
  };
  mat.onBeforeRender = () => {
    clock.value = comfort.reduced ? 0 : performance.now() * .001;
  };
  mat.onBeforeCompile = shader => {
    shader.uniforms.gust = clock;
    shader.vertexShader = 'uniform float gust; attribute float flex;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      if(flex>0. && gust>0.){
        float phase=dot(position.xz,vec2(.61,.32))-gust*1.72;
        transformed.xz+=vec2(.048,.021)*flex*(sin(phase)+.36*sin(phase*2.4+position.y*3.));
      }
    `);
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>',
        T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
      .replace('#include <lights_fragment_end>', `
        #include <lights_fragment_end>
        reflectedLight.directDiffuse *= vec3(.78, .81, .9);
        reflectedLight.indirectDiffuse += material.diffuseColor * vec3(.28, .26, .23)
          + vec3(.013, .019, .023);
      `);
  };
  return mat;
}

function batch() {
  const p = [],
    n = [],
    uv = [],
    colors = [],
    flex = [],
    idx = [];

  function vertex(q, normal, tile, u, v, light, tint, weight = 0) {
    p.push(q.x, q.y, q.z);
    n.push(normal.x, normal.y, normal.z);
    uv.push((tile % 2 + .008 + .984 * u) * .5, 1 - (Math.floor(tile / 2) + .008 + .984 * v) * .5);
    colors.push(tint.r * light, tint.g * light, tint.b * light);
    flex.push(weight);
    return flex.length - 1;
  }

  function wood(path, radii, sides, tint) {
    let axis = new V(1, 0, 0);
    for (let k = 0; k < path.length; k++) {
      const dir = path[Math.min(k + 1, path.length - 1)].clone().sub(path[Math.max(0, k - 1)]).normalize();
      if (Math.abs(axis.dot(dir)) > .97) axis.set(0, 0, 1);
      const cross = new V().crossVectors(dir, axis).normalize();
      axis.crossVectors(cross, dir).normalize();
      for (let j = 0; j <= sides; j++) {
        const a = TAU * j / sides;
        const norm = axis.clone().multiplyScalar(Math.cos(a)).addScaledVector(cross, Math.sin(a));
        const q = path[k].clone().addScaledVector(norm, radii[k] * (1 + .09 * Math.cos(a * 5 + k * .55)));
        const b = vertex(q, norm, 3, j / sides, 1 - k / (path.length - 1), .75 + .34 * Math.min(1, q.y), tint);
        if (k && j) {
          const l = b - sides - 1;
          idx.push(l - 1, b, l, l - 1, b - 1, b);
        }
      }
    }
  }

  function spray(start, end, width, twist, tile, tint, brightness) {
    const dir = end.clone().sub(start).normalize();
    const side = new V(-dir.z, 0, dir.x).normalize().applyAxisAngle(dir, twist);
    const sky = new V(dir.x * .58, .8 + dir.y * .3, dir.z * .58).normalize();
    // Bend over two segments. The tip falls away from the sky, and the
    // normals roll around the branch instead of lighting it like a flat card.
    const base = flex.length;
    for (let row = 0; row < 3; row++) {
      const t = row * .5,
        mid = start.clone().lerp(end, t);
      if (row === 1) mid.y += width * (tile === 2 ? .09 : .19);
      const across = side.clone().applyAxisAngle(dir, (t - .5) * .54);
      for (const sign of [-1, 1]) {
        const point = mid.clone().addScaledVector(across, width * .5 * sign);
        const normal = sky.clone().addScaledVector(across, .51 * sign);
        normal.y += row === 1 ? .2 : -.13;
        vertex(point, normal.normalize(), tile, (1 + sign) / 2, 1 - t,
          brightness * (.71 + t * .46), tint, t);
      }
    }
    for (let b = base; b < base + 4; b += 2) idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
  }
  /** One rounded mass of leaves: a closed heart, which also hides everything behind it, with leaf clumps standing off it.
   *  Normals follow the mass and the whole crown, so light rolls over the tree in broad planes. */
  function puff(c, rad, crown, tint, rand, cards, low) {
    const n = new V(),
      q = new V(),
      up = new V(0, 1, 0),
      away = c.clone().sub(crown),
      size = away.length() || 1;
    const shade = (dir, p) => { // sunlit crown, deep blue-green underside and inner folds
      const out = p.clone().sub(crown).length() / (size + rad),
        top = .5 + .5 * dir.y;
      return (.74 + .34 * top + .34 * Math.max(0, Math.min(1, (p.y - crown.y) / 3.2 + .35))) * (.70 + .34 * Math.min(1, out));
    };
    const normal = (dir, p) => n.copy(dir).multiplyScalar(.62).addScaledVector(q.copy(p).sub(crown).normalize(), .5).addScaledVector(up, .14).normalize();
    const U = low ? 6 : 8,
      W = low ? 4 : 5,
      base = flex.length,
      spin = rand() * TAU;
    for (let j = 0; j <= W; j++)
      for (let i = 0; i <= U; i++) {
        const a = spin + i / U * TAU,
          b = j / W * PI,
          dir = new V(Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b));
        const p = c.clone().addScaledVector(dir, rad * .8 * (dir.y < 0 ? .86 : 1));
        vertex(p, normal(dir, p), 1, i / U, j / W, shade(dir, p) * .80, tint, .25);
        if (i && j) {
          const d = base + j * (U + 1) + i,
            e = d - U - 1;
          idx.push(e - 1, e, d, e - 1, d, d - 1);
        }
      }
    for (let k = 0; k < cards; k++) {
      const y = 1 - (k + .5) / cards * 1.72,
        a = spin + k * 2.39996 + rand() * .5,
        m = Math.sqrt(Math.max(0, 1 - y * y));
      const dir = new V(Math.cos(a) * m, y, Math.sin(a) * m),
        p = c.clone().addScaledVector(dir, rad * (.80 + .12 * rand()));
      // every second clump leans away from the surface to break the outline
      const side = new V().crossVectors(Math.abs(dir.y) > .9 ? new V(1, 0, 0) : up, dir).normalize();
      const face = dir.clone().applyAxisAngle(side, (k % 2 ? -.95 : -.25) + (rand() - .5) * .5).applyAxisAngle(dir, (rand() - .5) * .9);
      const right = new V().crossVectors(up, face).normalize(),
        above = new V().crossVectors(face, right).normalize();
      const roll = (rand() - .5) * 1.3,
        half = rad * (low ? .92 : .74) * (.86 + .3 * rand());
      const x1 = right.clone().multiplyScalar(Math.cos(roll)).addScaledVector(above, Math.sin(roll)),
        y1 = above.clone().multiplyScalar(Math.cos(roll)).addScaledVector(right, -Math.sin(roll));
      const b = flex.length,
        tone = .93 + .16 * rand();
      for (const [u, v] of [
          [0, 1],
          [1, 1],
          [0, 0],
          [1, 0]
        ]) {
        const at = p.clone().addScaledVector(x1, (u * 2 - 1) * half).addScaledVector(y1, (1 - v * 2) * half);
        const d = at.clone().sub(c).normalize();
        vertex(at, normal(d, at), 0, u, v, shade(d, at) * tone, tint, .55 + .4 * (1 - v));
      }
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }

  function build() {
    const geo = new T.BufferGeometry();
    for (const [name, data, size] of [
        ['position', p, 3],
        ['normal', n, 3],
        ['color', colors, 3],
        ['uv', uv, 2],
        ['flex', flex, 1]
      ])
      geo.setAttribute(name, new T.Float32BufferAttribute(data, size));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    geo.boundingSphere.radius += .12;
    return geo;
  }
  return {
    wood,
    spray,
    puff,
    build
  };
}

function grow(mesh, tree, r) {
  const hero = tree.hero && !comfort.coarse,
    far = tree.far && !tree.fringe;
  const pine = tree.kind ? /^(fir|pine)/.test(tree.kind) : tree.far && r() < .44;
  const slender = tree.kind === 'birch0',
    scale = (tree.s || 1) * (.94 + .13 * r());
  const height = (pine ? 8.8 : slender ? 7.45 : 6.45) * scale;
  const radius = scale * (pine ? .25 : slender ? .22 : .35);
  const phase = r() * TAU,
    origin = new V(tree.x, -.07, tree.z);
  const bark = new T.Color(slender ? '#fffaf5' : pine ? '#dac7b8' : '#e6d7ca');
  if (slender) bark.multiplyScalar(2.16);
  const leaves = new T.Color(pine ? '#bedaed' : slender ? '#f2ffe5' : tree.kind === 'maple1' ? '#bee3ee' :
    tree.kind === 'maple0' ? '#fff1c5' : r() < .5 ? '#e2f1db' : '#d7ecfa');
  if (!STYLIZED) leaves.multiplyScalar(.81);
  const drift = phase + r(),
    lean = (pine ? .1 : slender ? .14 : .29) * scale;
  const trunk = t => origin.clone().add(new V(lean * (Math.sin(t * 6 + drift) - Math.sin(drift) + t * .6), t * height, lean * Math.sin(t * 4)));

  function off(p, a, d, y) {
    return p.clone().add(new V(Math.cos(a) * d * scale, y * scale, Math.sin(a) * d * scale));
  }
  const levels = far ? [0, .33, .7, 1] : [0, .035, .092, .17, .25, .34, .47, .62, .8, 1];
  mesh.wood(levels.map(trunk), levels.map(t => radius * (1.02 - t) * (1 + .54 * Math.exp(-t * 28))), hero ? 12 : far ? 4 : 7, bark);
  const join = t => {
    const i = levels.findIndex(v => v >= t);
    return trunk(levels[i - 1]).lerp(trunk(levels[i]), (t - levels[i - 1]) / (levels[i] - levels[i - 1]));
  };
  if (!far) {
    for (let j = 0; j < 6; j++) {
      const a = phase + j * TAU / 6;
      mesh.wood([trunk(.115), off(trunk(.032), a, .34, .01), off(origin, a, .6 + .34 * r(), .04)],
        [radius * .48, radius * .6, radius * .12], hero ? 6 : 4, bark);
    }
  }
  if (pine) {
    const count = far ? 31 : comfort.coarse ? 46 : 73;
    for (let i = 0; i < count; i++) {
      const t = .22 + .77 * i / count,
        a = phase + i * 2.4 + r() * .36;
      const w = (.28 + 2.55 * (1 - t)) * (.75 + .4 * r()),
        joint = join(t);
      const tip = off(joint, a, w, -w * .39 + r() * .2);
      if (!far && i % 2 === 0) mesh.wood([joint, tip], [.06 * scale, .012 * scale], 3, bark);
      mesh.spray(joint, tip, w * 1.07 * scale, .5, 2, leaves, .73 + t * .45);
      mesh.spray(joint, off(tip, a, .15, .11), w * scale, -.67, 2, leaves, .78 + t * .52);
    }
    for (let i = 0; i < 4; i++) mesh.spray(trunk(.91), off(trunk(1), i * 1.57, .12, .54), .78 * scale, i * .55, 2, leaves, 1.2);
    return;
  }
  if (STYLIZED) {
    // Rounded crown: a leader, a ring of limbs that each carry a mass of leaves, and a few masses to close the top.
    const oak = tree.kind === 'oak',
      wide = (slender ? 1.35 : oak ? 2.35 : 2.0),
      coarse = comfort.coarse;
    const heart = trunk(slender ? .70 : .71),
      cards = far ? 7 : coarse ? 9 : hero ? 19 : 14;
    const greens = slender ? ['#d9ec8a', '#c3e07c', '#e8ef92'] : tree.kind === 'maple0' ? ['#ffd95e', '#f5c94e', '#ffe57a'] : tree.kind === 'maple1' ? ['#8fd6a8', '#7ccb9c', '#a6dfa6'] : r() < .5 ? ['#b9e07e', '#a5d673', '#cde88a'] : ['#9fd58a', '#8dca7e', '#b4df92'];
    const tone = () => new T.Color(greens[Math.floor(r() * greens.length)]).multiplyScalar(1.02);
    const ring = far ? 5 : oak ? 7 : 6;
    for (let i = 0; i < ring; i++) {
      const a = phase + i * TAU / ring + (r() - .5) * .45,
        low = i % 2,
        joint = join(.36 + .22 * r() + .06 * low);
      const at = off(heart, a, wide * (.80 + .24 * r()) * (low ? 1 : .86), (low ? -.92 : -.18) + (r() - .5) * .5);
      const elbow = off(joint, a + .2, wide * .42, .55),
        w = radius * (.40 - .06 * low);
      mesh.wood([joint, elbow, at], [w, w * .62, w * .2], far ? 3 : hero ? 7 : 5, bark);
      mesh.puff(at, scale * (slender ? .98 : 1.26) * (.88 + .26 * r()), heart, tone(), r, cards, far);
    }
    const upper = far ? 2 : slender ? 3 : 4;
    for (let i = 0; i < upper; i++) {
      const a = phase + .6 + i * TAU / upper;
      mesh.puff(off(heart, a, wide * .40 * (.8 + .4 * r()), .86 + .42 * r()), scale * (slender ? 1.0 : 1.24) * (.9 + .2 * r()), heart, tone(), r, cards, far);
    }
    mesh.puff(off(heart, phase, .12, slender ? 2.1 : 1.72), scale * (slender ? .92 : 1.12), heart, tone(), r, cards, far);
    return;
  }
  const limbs = hero ? 12 : far ? 7 : 9,
    forks = hero ? 4 : far ? 2 : 3;
  const spread = slender ? 1.46 : tree.kind === 'oak' ? 2.68 : 2.24;
  for (let i = 0; i < limbs; i++) {
    const f = i / limbs,
      a = phase + i * 2.4 + r() * .53;
    const joint = join(.285 + .54 * f + r() * .055);
    const radial = spread * (.82 + .38 * r()) * (1 - .57 * f * f);
    const rise = 1.06 + r() * .99 - .63 * f;
    const elbow = off(joint, a + .19, radial * .49, rise * .38);
    const crown = off(joint, a, radial, rise);
    const weight = radius * (.43 - .19 * f);
    const bend = hero ? off(joint, a + .1, radial * .78, rise * .65) : elbow.clone().lerp(crown, .5);
    if (hero) {
      const shoulder = off(joint, a + .36, radial * .22, rise * .21);
      mesh.wood([joint, shoulder, elbow, bend, crown], [weight * 1.22, weight * .9, weight * .7, weight * .44, weight * .1], 7, bark);
    } else mesh.wood([joint, elbow, crown], [weight, weight * .63, weight * .12], far ? 3 : 5, bark);
    for (let j = 0; j < forks; j++) {
      const b = a + (j / (forks - 1) - .5) * 2.7;
      const u = .28 + r() * .65;
      const branch = u < .5 ? elbow.clone().lerp(bend, u * 2) : bend.clone().lerp(crown, u * 2 - 1);
      const tip = off(branch, b, .39 + r() * .57, .34 + r() * .66);
      if (!far) mesh.wood([branch, tip], [weight * .32, .012 * scale], 3, bark);
      const sprays = hero ? 6 : far ? 4 : comfort.coarse ? 4 : 5;
      for (let k = 0; k < sprays; k++) {
        const angle = b + 2.4 * k,
          rad = (far ? 1.46 : 1.06) * (.74 + .49 * r());
        const start = tip.clone().lerp(branch, .26 + r() * .4);
        const pendulous = k % 3 === 0 || (slender && k % 2);
        const end = off(tip, angle, rad, .18 + r() * .83 - (pendulous ? 1.13 : 0));
        const width = (far ? 2.33 : 1.48) * scale * (.8 + .39 * r());
        const value = (.88 + .34 * f) * (pendulous ? .82 : 1) * (.85 + .32 * r());
        mesh.spray(start, end, width, (r() - .5) * 2.5, (slender || r() < .24) ? 1 : 0, leaves, value);
      }
    }
  }
}

// Partition by location and shadow tier, keeping all the trees in a cell in one draw.
export function plantWoodland(scene, trees, seed) {
  const cells = new Map(),
    mat = treeMaterial();
  trees.forEach((tree, i) => {
    const cell = [Math.floor(tree.x / 32), Math.floor(tree.z / 32), !!tree.far].join('/');
    if (!cells.has(cell)) cells.set(cell, {
      mesh: batch(),
      shadow: !tree.far
    });
    grow(cells.get(cell).mesh, tree, makeRng(1597 + seed * 7789 + i * 1523));
  });
  const models = [];
  for (const {
      mesh,
      shadow
    }
    of cells.values()) {
    const tree = new T.Mesh(mesh.build(), mat);
    tree.castShadow = shadow;
    tree.receiveShadow = shadow && !comfort.coarse;
    tree.name = shadow ? 'woodland-grove' : 'woodland-horizon';
    scene.add(tree);
    models.push(tree);
  }
  return {
    models
  };
}