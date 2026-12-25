// Shells share the plaza batches. Blender joinery and the equipment are local to each house.
// House axes: +z faces the street, x runs along the facade, floor y=0.05.
import T from '../shared/three.js';
import {
  hex,
  lantern
} from './builder.js';
import {
  planter
} from './garden.js';
import {
  makeAnyArcher,
  animateArcher
} from '../shared/characters.js';
import {
  comfort
} from '../fx/comfort.js';
import {
  makeRng
} from '../shared/textures.js';

// Feature the two prestige pieces at the centre of each display case.
const bows = ['heavy', 'void', 'frost', 'wild', 'storm', 'recurve'];
const outfits = ['duskwing', 'emberfang', 'frostguard', 'suncrest', 'voidweave', 'thornveil'];
const oak = hex('#ba947d'),
  dark = hex('#844f33');
export function shopShell(B, h) {
  const tailor = h.shop === 'tailor',
    wall = {
      col: h.stone,
      courses: true,
      su: 2
    },
    timber = {
      col: oak,
      su: 1.6,
      bottom: true
    };
  B.box('stone', -4.3, 0, -4, 4.3, 3.7, -3.8, wall);
  for (const s of [-1, 1]) {
    B.box('stone', s * 4.17 - .13, 0, -4, s * 4.17 + .13, 3.7, 4, wall);
    B.box('stone', s * 2.86 - 1.27, 0, 3.56, s * 2.86 + 1.27, 3.7, 3.69, wall);
    for (const u of [1.56, 3.96]) B.box('wood', s * u - .1, 0, 3.52, s * u + .1, 3.64, 4.17, timber);
    for (const z of [-3.64, -1.08, 1.22, 3.44]) {
      const x = s * 3.96;
      B.box('wood', x - .12, 0, z - .11, x + .12, 3.69, z + .11, timber);
      B.box('wood', x - .2, 3.09, z - .18, x + .2, 3.51, z + .18, timber);
    }
    B.box('wood', s * 3.9 - .12, 3.3, -3.8, s * 3.9 + .12, 3.59, 3.65, timber);
    B.box('wood', s * 1.48 - .085, 3.38, -3.8, s * 1.48 + .085, 3.58, 3.65, timber);
    lantern(B, s * 1.485, 2.22, 4.03, true);
    if (!tailor) lantern(B, s * 1.224, 2.19, -3.67, true);
    B.push().sub(s * 3.86, 0, 4.76);
    planter(B, s === 1 ? 42 : 73);
    B.pop();
    // A garden gate at the end of each narrow side passage closes the view beyond town.
    B.box('wood', 5.37 * s - 1.075, 0, .65, 5.37 * s + 1.075, 3.06, .79, timber);
    if (!tailor) {
      B.box('iron', s * 1.52 - .018, 2.944, .61, s * 1.52 + .018, 3.62, .65);
      lantern(B, s * 1.52, 2.671, .23, true);
      B.quad('ivy', [s * 1.32 - .33, 2.05, -3.42], [s * 1.32 + .33, 2.05, -3.42], [s * 1.32 + .33, 3.38, -3.42], [s * 1.32 - .33, 3.38, -3.42]);
    }
  }
  for (const z of [-3.64, -1.08, 1.22, 3.44]) B.box('wood', -4, 3.39, z - .104, 4, 3.64, z + .104, timber);
  B.box('wood', -4.27, 3.17, 3.53, 4.27, 3.7, 4.1, timber);
  B.box('wood', -4.16, 3.585, -3.86, 4.16, 3.7, 3.8, {
    ...timber,
    col: hex('#d6c7be')
  });
  B.box('plain', -4.18, 0, -3.86, 4.18, .041, 4.19, {
    col: dark
  });
  const rng = makeRng(524);
  for (let i = 0; i < 21; i++) {
    const z = -3.86 + .383 * i;
    for (let x = -4.1; x < 4.1;) {
      const end = Math.min(4.1, x + (x === -4.1 ? .71 + rng() * 1.9 : 2.72));
      B.box(tailor ? 'cobble' : 'wood', x, .04, z, end - .006, .053, z + .377, {
        su: 2.45,
        col: (tailor ? hex('#ffdfbb') : hex('#ffdfba')).map(c => c * (.84 + rng() * .16))
      });
      x = end;
    }
  }
  if (tailor) {
    B.box('wood', -.926, .845, -3.78, .926, 3.23, -3.658, timber);
    B.box('pane', -.82, .969, -3.648, .82, 3.12, -3.615, {
      su: 1.62,
      col: hex('#e6ffff')
    });
    for (let x = -.76; x <= .77; x += .38) B.box('wood', x - .017, .92, -3.64, x + .017, 3.18, -3.561, timber);
    B.box('wood', -.92, 1.94, -3.64, .92, 1.99, -3.56, timber);
    B.push().sub(.086, 0, -3.26);
    planter(B, 74);
    B.pop();
  }
}

function fixture(group, object, x, y, z, angle = 0) {
  group.add(object);
  object.position.set(x, y, z);
  object.rotation.y = angle;
  return object;
}

// Reflect just the opening of the fitting mirror with an off-centre projection.
// Its near plane coincides with the glass, excluding the wall behind it.
function fittingMirror(group, player) {
  const x = 1.661,
    y = 1.524,
    z = -3.59,
    w = 1.415,
    h = 2.29;
  const rt = new T.WebGLRenderTarget(comfort.coarse ? 128 : 288, comfort.coarse ? 208 : 464);
  rt.texture.repeat.x = -1;
  rt.texture.offset.x = 1;
  const m = new T.MeshBasicMaterial({
    map: rt.texture,
    color: 0xfff5ff
  });
  const mirror = fixture(group, new T.Mesh(new T.PlaneGeometry(w, h), m), x, y, z);
  const virtual = new T.PerspectiveCamera(),
    eye = new T.Vector3(),
    dir = new T.Vector3();
  let last = -Infinity;
  mirror.onBeforeRender = (renderer, scene, camera) => {
    if (!camera.isPerspectiveCamera || !mirror.visible) return;
    group.worldToLocal(camera.getWorldPosition(eye));
    const d = eye.z - z,
      now = performance.now();
    if (d <= 0 || d > 10 || now - last < (comfort.coarse ? 100 : 33)) return;
    last = now;
    const l = eye.x - x - w / 2,
      b = y - eye.y - h / 2;
    virtual.position.copy(group.localToWorld(dir.set(eye.x, eye.y, z - d)));
    virtual.quaternion.copy(group.quaternion);
    virtual.rotateY(Math.PI);
    virtual.projectionMatrix.makePerspective(l, l + w, b + h, b, d + .01, 90);
    virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert();
    const target = renderer.getRenderTarget(),
      shadows = renderer.shadowMap.autoUpdate;
    const actor = player.root,
      visible = actor?.visible;
    // The local archer is normally hidden in first person, but has a reflection.
    if (actor) actor.visible = true;
    mirror.visible = false;
    try {
      renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, virtual);
    } finally {
      renderer.setRenderTarget(target);
      renderer.shadowMap.autoUpdate = shadows;
      mirror.visible = true;
      if (actor) actor.visible = visible;
    }
  };
  m.addEventListener('dispose', () => rt.dispose());
}

function mannequin(ctx, id) {
  // Freeze one idle pose per actual outfit. Reuse the costume shader, dropping the skin
  // and the skeleton so that mannequins never play idle animations or look like players.
  const holder = new T.Group(),
    a = makeAnyArcher('Ranger', '#704222', holder);
  if (!a.model) return null;
  ctx.cosmetics.applyLook(a.model, {
    outfit: id,
    race: 'elf',
    skin: 0,
    helmet: false
  });
  const mesh = a.model.userData.fitted?.mesh;
  if (!mesh) return null;
  animateArcher(a, {
    alive: true,
    drawing: false
  }, .016, 0);
  holder.updateMatrixWorld(true);
  mesh.skeleton.update();
  const src = mesh.geometry,
    panel = src.attributes._panel,
    pos = new T.Vector3();
  const geo = new T.BufferGeometry(),
    indices = [],
    vertices = [],
    uv = [],
    panels = [],
    shades = [];
  const remap = new Map();
  for (let i = 0; i < src.index.count; i += 3) {
    const k = src.index.getX(i);
    // Keep the suit's hands and bare sleeves as leather glove forms. Discard hair and face.
    if (panel.getX(k) < 9.5 && Math.abs(src.attributes.position.getX(k)) < 46) continue;
    for (let j = i; j < i + 3; j++) {
      const v = src.index.getX(j);
      if (!remap.has(v)) {
        remap.set(v, vertices.length / 3);
        mesh.getVertexPosition(v, pos).applyMatrix4(mesh.matrixWorld);
        vertices.push(pos.x, pos.y, pos.z);
        panels.push(panel.getX(v) < 9.5 ? 12 : panel.getX(v));
        shades.push(src.attributes._shade.getX(v));
        uv.push(0, 0);
      }
      indices.push(remap.get(v));
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('_panel', new T.Float32BufferAttribute(panels, 1));
  geo.setAttribute('_shade', new T.Float32BufferAttribute(shades, 1));
  // Baking the mirrored character rig into static geometry reverses the winding.
  if (mesh.matrixWorld.determinant() < 0) indices.reverse();
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  const root = new T.Group(),
    suit = new T.Mesh(geo, mesh.material);
  suit.name = 'armor-' + id;
  suit.frustumCulled = true;
  root.add(suit);
  const wood = new T.MeshStandardMaterial({
    color: 0x632b23,
    roughness: .47
  });
  fixture(root, new T.Mesh(new T.CylinderGeometry(.058, .078, .28, 10), wood), 0, 1.445, 0);
  fixture(root, new T.Mesh(new T.SphereGeometry(.115, 14, 10), wood), 0, 1.593, .022).scale.set(.95, 1.32, 1);
  const scale = 1.06;
  root.scale.setScalar(scale);
  suit.position.y = -geo.boundingBox.min.y;
  return root;
}

function displayBow(ctx, id) {
  const {
    g
  } = ctx.cosmetics.makeFpBow(id);
  g.rotation.y = Math.PI * .49;
  for (const child of g.children) child.castShadow = false;
  const box = new T.Box3().setFromObject(g, true),
    span = box.max.y - box.min.y;
  const k = Math.min(1.84 / span, .576 / (box.max.x - box.min.x));
  g.scale.setScalar(k);
  g.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-k);
  const holder = new T.Group();
  holder.add(g);
  holder.name = 'display-' + id;
  return holder;
}

function displaySpots(h) {
  const tailor = h.shop === 'tailor';
  return (tailor ? outfits : bows).map((item, i) => {
    const s = i < 3 ? -1 : 1,
      j = i % 3;
    const angle = tailor ? -s * (1.28 - j * .136) : -s * .18;
    const x = tailor ? s * 3.395 : s * 2.657 + (j - 1) * .69 * Math.cos(angle);
    const z = tailor ? 1.0 - j * 1.486 : -3.145 - (j - 1) * .69 * Math.sin(angle);
    return {
      item,
      x,
      y: tailor ? .386 : 1.715,
      z,
      angle
    };
  });
}

// Light pools on the velvet and warm edge lighting in the display niches are
// baked into small shared maps. No additional shadow maps or per-case lights.
function lightingMaps() {
  function texture(w, h, paint) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    paint(g, w, h);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }
  const glow = texture(128, 128, (g) => {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 62);
    for (const [r, v] of [
        [0, 1],
        [.15, .58],
        [.55, .15],
        [1, 0]
      ]) grad.addColorStop(r, 'rgba(255,220,125,' + v + ')');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  });
  const niche = texture(128, 256, (g) => {
    for (let y = 0; y < 256; y++) {
      const radius = 11 + .23 * y,
        grad = g.createLinearGradient(64 - radius, 0, 64 + radius, 0);
      for (const [r, v] of [
          [0, 0],
          [.18, .38],
          [.5, 1],
          [.82, .38],
          [1, 0]
        ]) grad.addColorStop(r, 'rgba(255,195,96,' + v * (.57 * Math.exp(-y / 42) + .18) + ')');
      g.fillStyle = grad;
      g.fillRect(0, y, 128, 1);
    }
  });
  const shadow = texture(256, 256, g => {
    const grad = g.createRadialGradient(128, 128, 4, 128, 128, 126);
    grad.addColorStop(0, 'rgba(24,10,18,.71)');
    grad.addColorStop(.52, 'rgba(40,15,26,.49)');
    grad.addColorStop(1, 'rgba(41,10,20,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  });
  const sun = texture(512, 512, g => {
    g.filter = 'blur(6px)';
    g.fillStyle = '#ffcf79';
    g.transform(1, -.23, .35, 1, -98, 54);
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 4; x++) g.fillRect(72 + x * 89, 102 + y * 63, 79, 55);
  });
  const additive = (map, opacity) => new T.MeshBasicMaterial({
    map,
    transparent: true,
    opacity,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  return {
    glow: new T.SpriteMaterial({
      map: glow,
      blending: T.AdditiveBlending,
      opacity: .48,
      transparent: true,
      depthWrite: false
    }),
    niche: additive(niche, .9),
    sun: additive(sun, .42),
    shadow: new T.MeshBasicMaterial({
      map: shadow,
      transparent: true,
      depthWrite: false
    })
  };
}

function lightRoom(room, tailor, maps) {
  function patch(mat, x, y, z, w, h, angle = 0, horizontal = false) {
    const m = fixture(room, new T.Mesh(new T.PlaneGeometry(w, h), mat), x, y, z, angle);
    if (horizontal) m.rotateX(-Math.PI / 2);
  }

  function flame(x, y, z, size) {
    const g = fixture(room, new T.Sprite(maps.glow), x, y, z);
    g.scale.set(size, size, 1);
  }
  for (const s of [-1, 1]) {
    flame(s * 1.485, 2.365, 4.61, 1.16);
    if (!tailor) {
      flame(s * 1.52, 2.8, .64, 1.46);
      flame(s * 1.229, 2.33, -3.12, 1.12);
    }
    for (const d of [-1, 1]) patch(maps.niche, s * 2.745 + d * .415, 1.69, 3.76, 1.14, 2.27);
    for (let i = 0; i < 3; i++) {
      if (tailor) {
        const z = 1.0 - 1.486 * i;
        patch(maps.niche, 3.799 * s, 1.66, z, 1.385, 2.355, -s * Math.PI / 2);
        patch(maps.shadow, s * 3.41, .388, z, 1.2, 1.01, 0, true);
        patch(maps.shadow, s * 3.26, .061, z, 2.37, 2.55, 0, true);
        flame(s * 3.36, 2.73, z, .86);
      } else {
        const x = s * 2.657 + (i - 1) * .687;
        patch(maps.niche, x, 1.776, -3.42 + (i - 1) * .122 * s, .973, 2.269, -s * .18);
        flame(x, 2.826, -3.06, .78);
      }
    }
    if (!tailor) patch(maps.shadow, 3.36 * s, .063, -1.43, 2.04, 4.36, 0, true);
    patch(maps.shadow, 2.87 * s, .052, 4.85, 4.47, 2.54, 0, true);
  }
  patch(maps.shadow, tailor ? -1.55 : 0, .065, -2.34, 4.37, 2.46, 0, true);
  if (tailor) {
    patch(maps.shadow, 1.66, .064, -2.885, 3.37, 3.02, 0, true);
    flame(0, 2.87, .32, 2.49);
  }
  patch(maps.sun, tailor ? -.94 : -1.59, .088, tailor ? -.61 : .744, 3.37, 2.36, tailor ? .32 : .29, true);
  // Motes in the doorway, lit by the afternoon sun.
  const rng = makeRng(tailor ? 90 : 79),
    g = new T.BufferGeometry(),
    p = [];
  for (let i = 0; i < 53; i++) p.push(rng() * 5 - 2.5, rng() * 2.46 + .21, rng() * 4.69 - 1.84);
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  const motes = new T.Points(g, new T.PointsMaterial({
    color: 0xffdb86,
    map: maps.glow.map,
    size: .073,
    transparent: true,
    opacity: .92,
    depthWrite: false,
    blending: T.AdditiveBlending
  }));
  room.add(motes);
  return motes;
}

function grain(material, finish) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 vLocal;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;');
    shader.fragmentShader = 'varying vec3 vLocal;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      vec3 p=vLocal;
      float band=sin(p.y*42.+sin(p.x*3.7+p.z*2.1)+.25*sin(p.x*8.));
      float thread=cos(p.x*55.+p.z*51.+1.9*band);
      float k=.96+.04*band+.028*thread;
      ${finish==='wood'?'k+=.064*sin(86.*p.y+thread*.23+band)+.029*sin(136.*p.y+thread*.3);':'k+=.02*cos(94.*p.z+band);'}
      diffuseColor.rgb*=k*(.75+.25*smoothstep(0.,.5,p.y));
    `);
  };
  material.customProgramCacheKey = () => 'joinery-' + finish;
}

// A single local light follows the nearest room. Keep its shader variant stable
// while crossing the plaza and limit the light's range to the interior.
export function furnishShops(scene, houses) {
  const rooms = new Map(),
    spots = [],
    maps = lightingMaps(),
    player = {
      root: null
    };
  const lamp = new T.PointLight(0xffcd92, 0, 6.25, 1.6);
  scene.add(lamp);
  for (const h of houses) {
    const room = fixture(scene, new T.Group(), h.x, 0, h.z, h.rot);
    room.name = h.shop;
    const wares = new T.Group();
    room.add(wares);
    const displays = displaySpots(h);
    for (const p of displays) {
      const wp = room.localToWorld(new T.Vector3(p.x, 0, p.z));
      spots.push({
        kind: 'display',
        id: h.shop,
        item: p.item,
        x: wp.x,
        z: wp.z,
        r: h.shop === 'tailor' ? 1.98 : 2.24
      });
    }
    if (h.shop === 'tailor') {
      fittingMirror(room, player);
      spots.push({
        kind: 'mirror',
        id: 'tailor',
        x: 24.55,
        z: 1.66,
        r: 1.63
      });
    }
    const motes = lightRoom(room, h.shop === 'tailor', maps);
    rooms.set(h.shop, {
      room,
      wares,
      h,
      displays,
      motes
    });
  }
  const finishes = {
    enamel: new T.MeshStandardMaterial({
      roughness: .84,
      vertexColors: true,
      side: T.DoubleSide
    }),
    wood: new T.MeshStandardMaterial({
      roughness: .72,
      vertexColors: true
    }),
    brass: new T.MeshStandardMaterial({
      metalness: .26,
      roughness: .35,
      vertexColors: true,
      emissive: 0x632b02,
      emissiveIntensity: .56
    }),
    lit: new T.MeshBasicMaterial({
      vertexColors: true,
      color: new T.Color(2.55, 1.98, 1.52)
    })
  };
  grain(finishes.wood, 'wood');
  grain(finishes.enamel, 'velvet');
  import('three/addons/loaders/GLTFLoader.js').then(async ({
    GLTFLoader
  }) => {
    const {
      scene: assets
    } = await new GLTFLoader().loadAsync('assets/props/shops.glb');
    for (const part of [...assets.children]) {
      const [shop, finish] = part.name.split('_');
      part.material = finishes[finish];
      part.receiveShadow = true;
      rooms.get(shop).room.add(part);
    }
  }).catch(e => console.error('Shop furniture failed to load', e));

  let stocked = false;

  function stock(ctx) {
    if (stocked) return;
    stocked = true;
    for (const {
        room,
        wares,
        h,
        displays
      }
      of rooms.values()) {
      const tailor = h.shop === 'tailor';
      for (const [i, p] of displays.entries()) {
        const obj = tailor ? mannequin(ctx, p.item) : displayBow(ctx, p.item);
        if (!obj) continue;
        fixture(wares, obj, p.x, p.y, p.z, p.angle);
        if (i === 0 || i === 3) {
          const s = i === 0 ? -1 : 1;
          const window = fixture(room, obj.clone(), s * 2.745, tailor ? .564 : 1.693, 4.09, -s * .126);
          window.scale.multiplyScalar(tailor ? 1.055 : 1.13);
        }
      }
    }
  }

  function update(t, pos) {
    const x = pos?.x || 0,
      z = pos?.z || 0;
    lamp.position.set(Math.sign(x) * 22.36, 2.38, -.86);
    lamp.intensity = 10 * T.MathUtils.smoothstep(Math.abs(x), 11, 17);
    for (const {
        wares,
        h,
        motes
      }
      of rooms.values()) {
      if (!comfort.reduced) {
        motes.position.y = .155 * Math.sin(.8 * t);
        motes.rotation.y = .17 * Math.sin(.55 * t);
      }
      wares.visible = Math.hypot(x - h.x, z - h.z) < 12.5;
    }
  }
  return {
    stock,
    spots,
    update,
    player
  };
}