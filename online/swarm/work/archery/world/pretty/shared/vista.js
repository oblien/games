import {
  tile
} from './oldcity.js';
import T from './three.js';
import {
  makeRng
} from './textures.js';
import {
  ivyLeafMap
} from './ivy.js';
import {
  comfort
} from '../fx/comfort.js';

// A distant citadel on the same axis as the gate. All masonry, lights,
// battlements and bridge arches share a single textured mesh.
export function citadel(root, arena) {
  const pos = [],
    rgb = [],
    rng = makeRng(475),
    tau = Math.PI * 2;
  const c = new T.Color(),
    haze = new T.Color('#9caebc');
  const stone = '#b6afa1',
    shade = '#847e74',
    roof = '#495259',
    trim = '#978f7c',
    slit = '#262e36';

  function tri(a, b, d, tint, k = 1) {
    c.set(tint).multiplyScalar(k).lerp(haze, .17);
    for (const p of [a, b, d]) {
      pos.push(...p);
      rgb.push(c.r, c.g, c.b);
    }
  }

  function quad(a, b, d, e, tint, k) {
    tri(a, b, d, tint, k);
    tri(a, d, e, tint, k);
  }

  function drum(x, y, z, r, s, h, tint, n = 10) {
    const pt = (a, R, Y) => [x + R * Math.sin(a), Y, z + R * Math.cos(a)];
    for (let i = 0; i < n; i++) {
      const a = (i - .5) * tau / n,
        b = a + tau / n;
      const k = .49 + .59 * Math.max(0, Math.cos(a + Math.PI / n + .9));
      quad(pt(a, r, y), pt(b, r, y), pt(b, s, y + h), pt(a, s, y + h), tint, k);
      if (s > 0) tri(pt(a, s, y + h), pt(b, s, y + h), [x, y + h, z], tint, 1);
    }
  }
  // Staggered stone curtain walls and a square hilltop keep.
  function block(x, z, w, d, y, h, tint = stone) {
    const a = x - w / 2,
      b = x + w / 2,
      l = z - d / 2,
      r = z + d / 2,
      f = y + h;
    quad([a, y, r], [b, y, r], [b, f, r], [a, f, r], tint, .93);
    quad([a, y, l], [b, y, l], [b, f, l], [a, f, l], tint, .58);
    quad([a, y, l], [a, y, r], [a, f, r], [a, f, l], tint, .73);
    quad([b, y, r], [b, y, l], [b, f, l], [b, f, r], tint, .52);
    quad([a, f, l], [b, f, l], [b, f, r], [a, f, r], tint, 1.09);
  }

  function keep(x, z, w, d, y, h) {
    const top = y + h;
    block(x, z, w, d, y, h);
    block(x, z, w + .54, d + .54, top - 1.55, .43, shade);
    block(x, z, w + .86, d + .86, top - 1.13, 1.13);
    const bays = Math.ceil(w / 2.15);
    for (let j = 0; j < bays; j++) {
      const u = x - w / 2 + (j + .5) * w / bays;
      block(u, z + d / 2, w / bays * .57, .86, top, .93);
      for (let k = 0; k < (h > 14 ? 3 : 1); k++) {
        const v = top - 4.8 - k * 4.2;
        block(u, z + d / 2 + .04, .54, .14, v, 2, slit);
        block(u, z + d / 2 + .12, .91, .32, v - .2, .24, shade);
      }
    }
    for (let j = 0; j < Math.ceil(d / 2.2); j++) {
      const u = z - d / 2 + (j + .5) * d / Math.ceil(d / 2.2);
      for (const side of [-1, 1]) {
        block(x + side * w / 2, u, .8, 1.08, top, .94);
        block(x + side * w / 2, u, .12, .63, top - 5, 2.2, slit);
      }
    }
    for (const side of [-1, 1]) block(x + side * (w / 2 - .42), z + d / 2, .98, 1.8, y, h - 1.54, shade);
  }

  function tower(x, z, y, r, h, spire) {
    const top = y + h;
    drum(x, y, z, r * 1.08, r, h, stone, 14);
    drum(x, top - 1.35, z, r, r * 1.15, .53, shade, 14);
    drum(x, top - .82, z, r * 1.15, r * 1.15, .82, stone, 14);
    for (let j = 0; j < 10; j++) {
      const a = j * tau / 10,
        u = Math.sin(a),
        v = Math.cos(a);
      if (!spire) block(x + u * r, z + v * r, .83, .83, top, .85);
      if (j % 2 === 0) block(x + u * r, z + v * r, .47, .47, top - 4.5, 1.93, slit);
    }
    if (spire) drum(x, top, z, r * 1.18, .14, spire, roof, 14);
  }
  for (let i = -6; i <= 6; i++) {
    const x = i * 5.3,
      h = 18 - Math.abs(i) * 1.62 + rng() * 3;
    drum(x, -4, -3, 11, 4.75, h + 4, '#596061', 7);
    drum(x, h - .7, -3, 5.1, 4.3, 1.6, '#525a4b', 7);
  }
  keep(-4, -5, 15, 12, 15, 23);
  keep(-10, -5, 5.3, 6.4, 20, 23);
  tower(3, -.3, 17, 3.5, 23, 5.2);
  keep(10, -4, 10, 10, 16, 14);
  keep(-16, 0, 8, 8, 12, 15);
  keep(0, 3, 33, 4, 12, 10);
  tower(-15, 4, 11, 3.4, 14, 0);
  tower(14, 4, 11, 2.95, 15, 0);
  tower(-26, 0, 9, 3, 12, 3.1);
  // Arcade follows the cliff down to a pair of outer watchtowers.
  for (let i = -6; i < 6; i++) {
    const x = i * 8;
    for (let j = 0; j < 9; j++) {
      const p = k => [x + 4 - 3.44 * Math.cos(k * Math.PI / 9), 9 + 4 * Math.sin(k * Math.PI / 9), 7];
      const a = p(j),
        b = p(j + 1);
      quad(a, b, [b[0], 15, 7], [a[0], 15, 7], stone, .8);
      quad(a, b, [b[0], b[1], 5], [a[0], a[1], 5], shade, .53);
    }
    quad([x - .57, 0, 7], [x + .57, 0, 7], [x + .57, 15, 7], [x - .57, 15, 7], stone, .74);
    quad([x, 15, 7], [x + 8, 15, 7], [x + 8, 15.55, 7], [x, 15.55, 7], trim);
  }
  for (const x of [-48, -24, 24, 48]) tower(x, 7, 0, 2.6, 18, 0);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  const uv = [];
  for (let j = 0; j < pos.length; j += 3) uv.push((pos[j] + pos[j + 2]) * .26, pos[j + 1] * .26);
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  const castle = new T.Mesh(geo, new T.MeshBasicMaterial({
    map: tile('limestone'),
    color: new T.Color().setScalar(1.64),
    vertexColors: true,
    side: T.DoubleSide
  }));
  castle.name = 'Sunward citadel';
  if (arena) {
    castle.position.set(79, 0, 52);
    castle.rotation.y = -2.05;
    castle.scale.setScalar(.83);
  } else castle.position.set(-12, 0, -89);
  root.add(castle);
}

// Each sector carries the nearest stream's landing point, splash size and
// pool radius. The three levels share one draw and the town's shadow pass.
export function pool(mat, clock) {
  mat.color.set(0xffffff);
  mat.emissive.set(0x03242b);
  mat.transparent = mat.vertexColors = false;
  mat.opacity = 1;
  mat.roughness = .29;
  mat.metalness = .04;
  mat.onBeforeCompile = shader => {
    shader.uniforms.waterClock = clock;
    const varyings = 'varying vec2 basin; varying vec4 splash;\n';
    shader.vertexShader = varyings + 'attribute vec4 impact;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      basin = position.xz;
      splash = impact;
    `);
    shader.fragmentShader = varyings + 'uniform float waterClock;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      float t = waterClock;
      vec2 p = basin;
      float r = length(p) / splash.w;
      float d = length(p - splash.xy) / splash.z;

      // Crossed wave fronts break up the sky reflection. Darken the water at
      // the foot of the pedestal and in the shadow of the stone coping.
      vec2 wave = sin(p * vec2(6., 8.) + t * vec2(.93, -.72) + sin(p.yx * 4. + t*.8));
      vec2 fine = sin(p * 19. + wave.yx * 2. + t * vec2(-1.6, 1.3));
      vec2 slope = .54 * wave + .22 * fine + .24 * sin(31. * p.yx + wave * 3. + t);
      float glint = smoothstep(1.06, 1.6, slope.x + slope.y);
      float depth = smoothstep(.24, .87, r) * (1. - .58 * smoothstep(.86, 1., r));
      vec3 water = mix(vec3(.008,.112,.18), vec3(.024,.404,.382), depth);
      float light = abs(sin(p.x*6.+wave.y+t*.48) + cos(p.y*7.+wave.x+t*.57) + .44*fine.x);
      water += vec3(.03,.1,.091) * (1. - smoothstep(.0,.24,light));

      // Short, broken rings fade away before the next stream's sector.
      float phase = d * 10. - t * 6.3 + dot(splash.xy,vec2(4.,7.)) + fine.y*.56;
      float rings = smoothstep(.52,1.,sin(phase)) * (1.-smoothstep(.45,2.2,d));
      float froth = 1.-smoothstep(.22,.92,d + .13*fine.x + .095*sin(phase));
      diffuseColor.rgb = water + vec3(.51,.88,.96) * (froth*1.62 + rings*.42 + glint*.6);
    `).replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      vec2 radial = (p-splash.xy) / max(.01, length(p-splash.xy));
      vec2 tilt = .097*slope + .082*radial*cos(phase)*(1.-smoothstep(0.,2.2,d));
      normal = normalize(mat3(viewMatrix) * vec3(tilt.x, 1., tilt.y));
    `);
  };
}

// Near the archer, each leaf folds along its midrib. Stems and leaves
// share a single cutout batch, with the stems sampling the blade's green core.
export function masonry(scene, walls) {
  const rng = makeRng(720),
    pos = [],
    rgb = [],
    uv = [],
    indices = [];

  function vertex(p, u, v, light, warmth) {
    pos.push(...p);
    uv.push(u, v);
    rgb.push(light * warmth, light, light * (2 - warmth));
    return uv.length / 2 - 1;
  }

  function quad(a, b, c, d) {
    indices.push(a, b, c, a, c, d);
  }
  for (const [x, y, z, a, w, h] of walls) {
    const u = Math.cos(a),
      v = Math.sin(a),
      shoots = Math.ceil(w * 7);
    const point = (dx, dy, dz) => [x + u * dx + v * dz, y + dy, z - v * dx + u * dz];
    for (let i = 0; i < shoots; i++) {
      const t = (i + .2 + .6 * rng()) / shoots,
        dx = w * (t - .5),
        phase = rng() * 6.28;
      const length = h * (.47 + .54 * rng()) * (1 - .5 * t),
        count = Math.ceil(length * 13);
      const depth = .125 + .05 * rng(),
        tone = .6 + rng() * .56;
      let left, right;
      for (let j = -2; j <= count; j++) {
        const f = Math.max(0, j / count);
        const px = dx + .044 * Math.sin(phase + f * 7) + .023 * Math.sin(phase + f * 13);
        const py = j === -2 ? -.23 : j === -1 ? -.15 : -.193 - f * length;
        const pz = j === -2 ? -.15 : j === -1 ? .045 : depth + .02 * Math.cos(f * 10 + phase);
        // Climb over the top edge, then trail down the masonry.
        const r = .011 - f * .006;
        const l = vertex(point(px - r, py, pz), .5, .75, .32, 1.22);
        const b = vertex(point(px + r, py, pz), .5, .75, .45, 1.22);
        if (j > -2) quad(left, right, b, l);
        left = l;
        right = b;
        if (j < -1) continue;
        const angle = (j % 2 ? -1 : 1) * (.31 + .91 * rng());
        const side = Math.sin(angle),
          down = Math.cos(angle);
        const size = (.195 + .077 * rng()) * (1 - .4 * f),
          width = size * (.76 + .24 * rng());
        const light = tone * (1.34 - .66 * f) * (.76 + .36 * rng());
        const warmth = .58 + .54 * rng(),
          bend = .13 + .18 * rng();
        const leaf = (s, t) => {
          const across = s * width,
            along = (t - .125) * size;
          const lift = size * (t * bend - Math.abs(s) * .26);
          return vertex(point(px + side * along + down * across,
              py - down * along + side * across, pz + lift),
            s + .5, 1 - t, light * (1 - .33 * t + .38 * s), warmth);
        };
        const base = leaf(0, 0),
          tip = leaf(0, 1);
        for (const s of [-.5, .5]) quad(base, leaf(s, 0), leaf(s, 1), tip);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  const mat = new T.MeshBasicMaterial({
    map: ivyLeafMap(),
    vertexColors: true,
    side: T.DoubleSide,
    alphaTest: .45
  });
  scene.add(new T.Mesh(g, mat));
}

// Bake broad contact shadows and meandering paths once. The masks are in
// world metres so adjoining cobbles, flagstones and grass line up.
// spots: [x, z, radius, bare 0..1, burnt 0..1] worn into the turf with soft, ragged edges.
export function landscape(mats, paths, objects, arena, spots = []) {
  const extent = arena ? 112 : 48,
    cx = arena ? 32 : 0,
    cz = arena ? 22 : 0;
  const size = comfort.coarse ? 512 : 1024,
    scale = size / extent;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  g.fillStyle = '#000000';
  g.fillRect(0, 0, size, size);
  g.setTransform(scale, 0, 0, scale, size / 2 - cx * scale, size / 2 - cz * scale);
  g.lineJoin = g.lineCap = 'round';
  if (arena) {
    g.beginPath();
    for (const line of paths) {
      g.moveTo(...line[0]);
      for (let j = 1; j < line.length - 1; j++) {
        const [x, z] = line[j], [u, v] = line[j + 1];
        g.quadraticCurveTo(x, z, (x + u) / 2, (z + v) / 2);
      }
      g.lineTo(...line[line.length - 1]);
    }
    for (let i = 14; i > 0; i--) {
      g.lineWidth = .72 + i * .176;
      g.strokeStyle = 'rgb(' + Math.round(255 * (15 - i) / 14) + ',0,0)';
      g.stroke();
    }
  }
  g.globalCompositeOperation = 'lighter';

  function shadow(x, z, w, h, strength) {
    g.save();
    g.translate(x, z);
    g.scale(w, h);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [r, a] of [
        [0, 1],
        [.56, .79],
        [.78, .3],
        [1, 0]
      ]) grad.addColorStop(r, 'rgba(0,255,0,' + a * strength + ')');
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  if (arena) {
    for (const w of objects) {
      const x = w.x + w.w / 2,
        z = w.y + w.h / 2;
      shadow(x, z, w.w * .76 + 1, w.h * .76 + 1, .92);
    }
  } else {
    shadow(0, 0, 4.8, 4.8, 1);
    for (const o of objects)
      if (o.r < 3) shadow(o.x, o.z, 1.25 + o.r, 1.25 + o.r, .74);
    for (const s of [-1, 1]) shadow(s * 10.6, -2.2, 3.55, 2.86, 1);
  }
  for (const [x, z, rad, bare, burnt] of spots) {
    if (burnt) shadow(x, z, rad * 1.05, rad * 1.05, burnt);
    g.save();
    g.translate(x, z);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, rad * 1.35);
    for (const [at, a] of [
        [0, 1],
        [.45, .82],
        [.75, .42],
        [1, 0]
      ]) grad.addColorStop(at, 'rgba(255,0,0,' + a * bare + ')');
    g.fillStyle = grad;
    g.fillRect(-rad * 1.4, -rad * 1.4, rad * 2.8, rad * 2.8);
    g.restore();
  }
  const mask = new T.CanvasTexture(canvas);
  mask.flipY = false;
  const dirt = mats.dirt.map;
  for (const key of (arena ? ['grass', 'dirt', 'cobble'] : ['cobble'])) {
    const mat = mats[key];
    if (!mat) continue;
    const trail = arena && key === 'grass';
    // Paving uses the same sky fill as the walls, plus ground contact shadows.
    const baseCompile = mat.onBeforeCompile,
      baseKey = mat.customProgramCacheKey();
    mat.customProgramCacheKey = () => baseKey + (trail ? 'trail-v2' : 'contact-' + extent);
    mat.onBeforeCompile = (shader, renderer) => {
      baseCompile.call(mat, shader, renderer);
      shader.uniforms.relief = {
        value: mask
      };
      shader.uniforms.soil = {
        value: dirt
      };
      shader.vertexShader = 'varying vec2 site;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsite=position.xz;');
      const paint = trail ? `
        vec3 earth=texture2D(soil,site*.27).rgb;
        float grain=earth.g-texture2D(map,site*.43).g;
        float track=smoothstep(.23,.86,terrain.r+clamp(grain*1.35,-.22,.21));
        diffuseColor.rgb=mix(diffuseColor.rgb,earth*vec3(.96,.87,.79),track);
      ` : '';
      shader.fragmentShader = 'varying vec2 site;uniform sampler2D relief,soil;\n' + shader.fragmentShader.replace('#include <map_fragment>', `
        #include <map_fragment>
        vec2 terrain=texture2D(relief,(site-vec2(${cx}.0,${cz}.0))/${extent}.0+.5).rg;
        ${paint}
        diffuseColor.rgb*=1.-terrain.g*vec3(.7,.65,.54);
      `);
    };
  }
}