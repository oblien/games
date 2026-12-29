import * as T from 'three';
import { miniatureLens } from './lens.js';
import { terrainWindow, viewWindow } from './visibility.js';
import { bayIsland } from './island.js';
import { bayVillage } from './village.js';
import { bayGarden } from './garden.js';
import { bayGate, bayStamp } from './gate.js';
import { height } from './map.js';
import { delta, dist, stamps, paint, ramps } from './routes.js';
import { studioPaint } from './studio.js';
import { fleetCar } from '../vehicle.js';
import { actor } from '../actor.js';
import { wyrm } from '../dragon-model.js';
import { ferry } from './harbor.js';
import { scenery } from './details.js';
function sky(dusk) {
  const c = document.createElement('canvas');
  c.width = 1536;
  c.height = 768;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 470);
  const colors = dusk
    ? ['#2b3667', '#8773ab', '#ee9f8c', '#ffdda4', '#e0a17f']
    : ['#3481b8', '#70b8e4', '#ace1ee', '#ffedc7', '#95b39e'];
  [0, 0.48, 0.73, 0.83, 1].forEach((n, i) => grad.addColorStop(n, colors[i]));
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  let seed = 5;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 34; i++) {
    const x = random() * 1510,
      y = 265 + random() * 108,
      r = 5 + random() * 14;
    g.fillStyle = dusk ? 'rgba(255,215,181,.52)' : 'rgba(255,251,232,.76)';
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const left = x + (k - 4) * r * 0.93;
      g.moveTo(left, y);
      g.ellipse(
        left,
        y,
        r * (0.95 + random()),
        r * (0.32 + Math.sin((k / 8) * Math.PI) * random() * 0.85),
        0,
        0,
        Math.PI * 2,
      );
    }
    g.fill();
  }
  const glow = g.createRadialGradient(315, 338, 5, 315, 338, 127);
  glow.addColorStop(0, '#fffbe7');
  glow.addColorStop(0.15, '#fff3c199');
  glow.addColorStop(1, '#ffecba00');
  g.fillStyle = glow;
  g.fillRect(0, 0, c.width, c.height);
  const tex = new T.CanvasTexture(c);

  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
function placeGate(o, g) {
  const s = -Math.sin(g.yaw),
    c = Math.cos(g.yaw);
  const a = height(g.x - c * 4.75, g.z + s * 4.75),
    b = height(g.x + c * 4.75, g.z - s * 4.75);
  o.rotation.set(0, -g.yaw, Math.atan2(b - a, 9.5), 'YXZ');
  o.position.set(g.x, (a + b) * 0.5 - 0.04, g.z);
}

export function landscape(renderer, sim, host, seat, quality, software) {
  let dusk = sim.options.dusk;
  const autoReset = renderer.info.autoReset;
  const oldShadow = renderer.shadowMap.enabled,
    oldType = renderer.shadowMap.type;
  renderer.shadowMap.enabled = false;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(45, 1, 0.1, 355);
  const skies = [null, null];
  const dome = new T.Mesh(
    new T.SphereGeometry(297, 45, 24),
    new T.MeshBasicMaterial({ side: T.BackSide, depthWrite: false, fog: false }),
  );
  dome.renderOrder = -2;
  scene.add(dome);
  const ink = studioPaint();
  const lens = quality === 2 ? miniatureLens(renderer, camera, scene, !software) : null;
  renderer.info.autoReset = false;
  const sun = new T.DirectionalLight();
  const ambient = new T.HemisphereLight();
  const fill = new T.DirectionalLight(0xfff2d5, 0.55);
  fill.position.set(-5, 3, -7);
  scene.add(sun, sun.target, ambient, fill);
  if (quality > 0) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = quality === 2 ? T.PCFSoftShadowMap : T.PCFShadowMap;
    sun.castShadow = true;
    sun.shadow.autoUpdate = false;
    const size = quality === 2 ? 1536 : 768,
      radius = quality === 2 ? 34 : 25;
    sun.shadow.mapSize.set(size, size);
    Object.assign(sun.shadow.camera, {
      left: -radius,
      right: radius,
      top: radius,
      bottom: -radius,
      near: 1,
      far: 132,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.bias = -0.0002;
    sun.shadow.normalBias = 0.032;
  }
  const solar = new T.Vector3(),
    right = new T.Vector3(),
    up = new T.Vector3();
  const light = (evening) => {
    dusk = evening;
    solar.set(34, dusk ? 29 : 61, 27);
    right.set(27, 0, -34).normalize();
    up.crossVectors(solar, right).normalize();
    sun.shadow.needsUpdate = true;
    dome.material.map = skies[+dusk] ??= sky(dusk);
    ink.hour(dusk);

    scene.fog = new T.Fog(dusk ? 0xf9bd93 : 0xfff1cf, quality === 0 ? 22 : 34, quality === 0 ? 133 : 185);
    ambient.color.set(dusk ? 0xffdbcd : 0xfffbef);
    ambient.groundColor.set(dusk ? 0xbc8395 : 0xb8c198);
    ambient.intensity = dusk ? 1.38 : 1.75;
    sun.color.set(dusk ? 0xffac69 : 0xffefd0);
    sun.intensity = dusk ? 2.45 : 2.08;
    fill.color.set(dusk ? 0x9caaff : 0xc2e6ff);
  };
  light(dusk);
  const obstacles = [];
  const island = bayIsland(quality),
    town = bayVillage(quality, obstacles),
    garden = bayGarden(quality, obstacles);
  scene.add(island, town, garden);
  const cull = viewWindow([town, garden], quality);
  const groundView = terrainWindow(island);

  sim.setObstacles(obstacles);
  const dock = ferry(scene, true);
  const details = scenery(scene, sim, quality);
  const { min, max, sin, cos, hypot, exp, abs } = Math;
  const vehicle = (hero) =>
    fleetCar(scene, ink, {
      ground: height,
      scale: 0.694,
      hero,
      quality: hero ? quality : 0,
      range: quality ? 85 : 55,
    });
  function person(index) {
    const group = new T.Group();
    scene.add(group);
    const motor = vehicle(index === seat);
    let figure, dragon, kind;
    function draw(p, car, skin, r, dt, visible) {
      const onFoot = p.vehicle < 0;
      const showing = visible && dist(r, p) < (quality ? 90 : 54);
      group.visible = showing && onFoot;
      if (group.visible) {
        figure ??= actor(group, index, null);
        figure.root.scale.setScalar(0.846);
        figure.update(
          p,
          max(0.01, height(p.x, p.z)),
          elapsed,
          p.runSpeed > 0.12 || p.wingSpeed > 0.2,
          height,
        );
        if (p.dragon >= 0) {
          if (!dragon || kind !== p.dragon) {
            dragon?.destroy();
            dragon = wyrm(group, ink, p.dragon);
            kind = p.dragon;
          }
          dragon.draw(p, max(0, height(p.x, p.z)), elapsed, dt, false, 0, figure.root);
        } else dragon?.hide();
      }
      motor(!visible ? null : p.vehicle === 0 ? p : car, r, dt, skin);
    }
    function dispose() {
      motor.dispose();
      dragon?.destroy();
      figure?.destroy();
      scene.remove(group);
    }
    return { draw, dispose };
  }
  const hero = person(seat),
    friends = new Map();
  const rivals = Array.from({ length: 3 }, () => vehicle(false));
  const ghostPaint = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    forceSinglePass: true,
    uniforms: { fade: { value: 0 } },
    vertexShader: `
      varying vec3 pos;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        pos=v.xyz;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader: `
      uniform float fade;
      varying vec3 pos;
      void main(){
        vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
        float glow=pow(1.-abs(dot(n,normalize(pos))),2.);
        float a=.3+.45*glow+.12*n.y;
        gl_FragColor=vec4(mix(vec3(.016,.65,.79),vec3(.56,1.,1.),glow),a*fade);
        #include <colorspace_fragment>
      }`,
  });
  const phantom = fleetCar(
    scene,
    { solid: ghostPaint, flat: ghostPaint, enamel: ghostPaint },
    { scale: 0.694, ground: height, quality: 0, ghost: true, range: 70 },
  );
  const banner = bayGate(true),
    posts = bayGate(false);
  const token = bayStamp(),
    tokens = stamps.map((_, i) => (i ? token.clone() : token));
  scene.add(banner, posts, ...tokens);
  const point = new T.Vector3(),
    aim = new T.Vector3();
  function tag() {
    const div = document.createElement('span');
    div.className = 'cb-name';
    div.hidden = true;
    div.dir = 'auto';
    host.append(div);
    return div;
  }
  const badges = rivals.map(tag);
  const view = { yaw: sim.p.yaw - 0.09, tilt: 0.015, zoom: 1, snap: true, free: 1, wide: false };
  let yaw = 0,
    frames = 0,
    windowTime = 0,
    scale = 1,
    framesPerSec = 0,
    elapsed = 0,
    lastFov = 0,
    lastRatio = 0;
  let length = 0,
    eye = 0,
    shoulder = 0;
  function label(div, name, q, tall, tint, show) {
    if (show) {
      point.set(q.x, (q.y ?? height(q.x, q.z)) + tall, q.z).project(camera);
      show = point.z > 0 && point.z < 1 && abs(point.x) < 0.94 && point.y < 0.76 && point.y > -0.36;
    }
    div.hidden = !show;
    if (!show) return;
    const px = Math.round(((point.x + 1) * innerWidth) / 2),
      py = Math.round(((1 - point.y) * innerHeight) / 2);
    div.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0) translate(-50%,-100%)';
    if (div.textContent !== name) div.textContent = name;
    if (div.dataset.tint !== tint) {
      div.style.setProperty('--swatch', tint);
      div.dataset.tint = tint;
    }
  }
  let shadowTime = -1;
  function follow(dt, r) {
    if (r.y > eye + 2.5) view.snap = true;
    const ratio = innerWidth / innerHeight,
      portrait = ratio < 0.85;
    const driving = r.vehicle >= 0,
      dragon = r.dragon >= 0;
    const speed = driving ? abs(r.speed) : r.wingSpeed || 0;
    const fast = sim.boosting ? 1 : 0;
    shoulder += (fast - shoulder) * (1 - exp(-dt * 7));
    view.free = max(0, view.free - dt);
    if (driving && speed > 0.48 && !view.free) {
      view.yaw += delta(view.yaw, r.yaw) * (1 - exp(-dt * 5.7));
      view.tilt *= exp(-dt * 2.7);
    }
    yaw = view.snap
      ? view.yaw
      : yaw + delta(yaw, view.yaw) * (1 - exp(-dt * (driving && speed > 1 ? 12 : 30)));
    const s = sin(yaw),
      c = cos(yaw);
    // Keep the entire back bumper clear of the pedals in portrait. The dragon
    // needs a longer boom so the player can see the next mail ring.
    const frame = portrait
      ? dragon
        ? min(1.86, max(1.42, 0.8 / ratio))
        : driving
          ? min(1.54, max(1.18, 0.62 / ratio))
          : 1.15
      : 1;
    const wheelbase = driving ? 8.04 : dragon ? 18.3 : r.flying ? 9.8 : 5.1;
    const lift = driving ? 4.09 : dragon ? 7.72 : r.flying ? 4.75 : 2.55;
    const zoom = view.zoom * (view.wide ? 1.4 : 1);
    const along = (wheelbase * frame + speed * 0.077) * zoom;
    const tilt = view.tilt + (view.wide ? 0.24 : 0);
    const horizontal = along * cos(tilt);
    const h = height(r.x, r.z);
    const eyeLift = lift * frame * zoom + sin(tilt) * along + speed * 0.049 + (portrait ? 0.47 : 0);
    const focusY = r.y + (driving ? 0.72 : dragon ? 2.54 : 1.14);
    let distance = horizontal;
    for (const o of obstacles) {
      const dx = o.x - r.x,
        dz = o.z - r.z;
      const at = -dx * s + dz * c;
      if (dragon && r.y > h + 6) break;
      if (at <= 0 || at > horizontal + o.r || abs(dx * c + dz * s) > o.r + 0.32) continue;
      if (focusY + ((eyeLift - 1) * at) / horizontal > height(o.x, o.z) + (o.r > 1 ? 10 : 7)) continue;
      distance = min(distance, max(driving ? 2.32 : 1.41, at - o.r - 0.46));
    }
    length = view.snap || length > distance ? distance : length + (distance - length) * (1 - exp(-dt * 7));
    const x = r.x - s * length,
      z = r.z + c * length;
    const ahead = driving ? 3.3 : dragon ? 3.35 : r.flying ? 1.6 : 0.85;
    const next = height(r.x + s * ahead, r.z - c * ahead);
    const slope = driving ? (h - next) * 0.56 : 0;
    const groundY = max(0.07, height(x, z));
    const rise = r.y + eyeLift + slope + (driving ? 0.74 * (horizontal - length) : 0);
    const minY = groundY + (driving ? 1.04 : 0.46);
    eye = view.snap
      ? max(minY, rise)
      : max(minY, eye + (rise - eye) * (1 - exp(-dt * (driving ? 15 : 23))));
    camera.position.set(x, eye, z);
    aim.set(
      r.x + s * ahead,
      focusY + (driving ? (next - h) * 0.68 - 0.24 : 0.01) + 0.41 * (zoom - 1),
      r.z - c * ahead,
    );
    camera.lookAt(aim);
    const fov = (portrait ? 57 : 45) + (driving ? 0 : 6) + shoulder * 4.5;
    if (abs(fov - lastFov) > 0.035 || lastRatio !== ratio) {
      camera.aspect = lastRatio = ratio;
      camera.fov = lastFov = fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    dome.position.copy(camera.position);
    groundView(camera);
    const changed = cull(x, z, -yaw, ratio);
    // Cars have contact shadows. Of the scenery in the sunlight pass,
    // only the mill sails move. Reuse this map between culling changes
    // and snap the light to whole shadow texels to keep roofs steady.
    const sails = (r.x + 42) ** 2 + (r.z - 28) ** 2 < 40 ** 2 && elapsed - shadowTime >= 1 / 20;
    if (!quality || view.snap || changed || sails || sun.shadow.needsUpdate) {
      const target = sun.target.position.set(r.x, focusY, r.z);
      if (quality) {
        const pixel = (2 * sun.shadow.camera.right) / sun.shadow.mapSize.x;
        for (const axis of [right, up]) {
          const v = target.dot(axis);
          target.addScaledVector(axis, Math.round(v / pixel) * pixel - v);
        }
        sun.shadow.needsUpdate = true;
        shadowTime = elapsed;
      }
      sun.position.copy(target).add(solar);
    }
    view.snap = false;
    return hypot(length, eye - focusY);
  }
  function resize() {
    const w = innerWidth,
      h = innerHeight;
    const limit = quality === 2 ? 2180 : quality === 1 ? 1380 : software ? 850 : 1000;
    const factor = min(devicePixelRatio, limit / max(w, h)) * scale;
    const W = max(1, Math.round(w * factor)),
      H = max(1, Math.round(h * factor));
    if (renderer.domElement.width !== W || renderer.domElement.height !== H) renderer.setSize(W, H, false);
  }
  function draw(dt, peers) {
    elapsed += dt;
    resize();
    const r = sim.p;
    const focus = follow(dt, r);
    for (const group of [island, town, garden]) group.userData.animate?.(elapsed);
    dock(r, elapsed);
    details.update(dt, elapsed, dusk);
    hero.draw(r, sim.car, sim.options.skin, r, dt, true);
    for (const [id, item] of friends)
      if (!peers.has(id)) {
        item.body.dispose();
        item.label.remove();
        friends.delete(id);
      }
    for (const [id, peer] of peers) {
      if (!friends.has(id)) friends.set(id, { body: person(peer.seat), label: tag() });
      const { body, label: el } = friends.get(id),
        q = peer.pose;
      const visible = !sim.race && !peer.race;
      body.draw(q, peer.car, peer.skin, r, dt, visible);
      label(
        el,
        peer.honked != null && peer.honked + 1.25 > sim.time ? 'Beep beep!' : peer.name,
        q,
        q.dragon >= 0 ? 5.25 : 2.14,
        '#5fe9e1',
        visible && dist(q, r) < 45 && dist(q, r) > 1.4,
      );
    }
    const s = sin(yaw),
      c = cos(yaw);
    const gap = sim.echo ? dist(r, sim.echo) : 0;
    ghostPaint.uniforms.fade.value = min(1, max(0, (gap - 0.41) * 0.53));
    phantom(gap > 0.41 ? sim.echo : null, r, dt, sim.ghost?.skin);
    rivals.forEach((motor, i) => {
      const d = sim.drivers[i];
      if (!d) {
        motor(null, r, dt);
        if (i === 0 && sim.echo)
          label(badges[i], 'Personal best', sim.echo, 2.2, '#90fff8', gap > 2.65 && gap < 36);
        else badges[i].hidden = true;
        return;
      }
      const q = d.pose,
        dx = q.x - r.x,
        dz = q.z - r.z,
        range = dist(r, q);
      const behind = -dx * s + dz * c;
      const visible =
        range > 1.47 && range < 77 && !(behind > 1.1 && abs(dx * c + dz * s) < 1.76 && behind < length + 1);
      const vehiclePose = visible ? { ...q, steer: q.steer, brake: q.speed < 0.1 } : null;
      motor(vehiclePose, r, dt, d.skin);
      const reply = d.reply > 0 && sim.time > d.reply && sim.time < d.reply + 1.35;
      label(
        badges[i],
        reply ? ['Toot toot!', 'Beep!', 'Quack!'][i] : d.name,
        q,
        2.14,
        paint(d.color),
        visible && !r.flying && behind < 0.95 && range < 28,
      );
    });
    const start = sim.line.gates.at(-1);
    banner.visible = sim.race && (sim.next > 0 || dist(start, r) > 14);
    posts.visible = sim.race && sim.next < 9;
    if (banner.visible) placeGate(banner, start);
    if (posts.visible) placeGate(posts, sim.target);
    tokens.forEach((o, i) => {
      const p = stamps[i];
      o.visible = !sim.race && !sim.unlocked.has(i) && dist(p, r) < 47;
      if (!o.visible) return;
      o.position.set(p.x, height(p.x, p.z) + 1.21 + sin(elapsed * 2.7 + i) * 0.16, p.z);
      o.rotation.set(
        0.04,
        Math.atan2(camera.position.x - p.x, camera.position.z - p.z) + sin(elapsed * 2.1) * 0.51,
        0.13 * sin(elapsed + i),
      );
    });
    renderer.info.reset();
    if (lens && scale > 0.78) lens(focus);
    else renderer.render(scene, camera);
  }
  function measure(seconds, moving) {
    if (seconds > 2 || seconds <= 0) return;
    frames++;
    windowTime += seconds;
    if (windowTime >= 1.15) {
      framesPerSec = frames / windowTime;
      if (moving && sim.options.quality === 'auto') {
        if (framesPerSec < 39) scale = max(innerWidth < 500 ? 0.8 : 0.63, scale - 0.09);
        else if (framesPerSec > 56) scale = min(1, scale + 0.04);
      }
      windowTime = frames = 0;
    }
  }
  function dispose() {
    hero.dispose();
    for (const { body, label } of friends.values()) {
      body.dispose();
      label.remove();
    }
    for (const d of rivals) d.dispose();
    phantom.dispose();
    ghostPaint.dispose();
    for (const div of badges) div.remove();
    // Dispose all Bay scene allocations. Actor and vehicle templates belong
    // to both islands and were removed from the scene above.
    lens?.dispose();
    ink.dispose();
    sun.shadow.dispose();
    for (const map of skies) map?.dispose();
    island.userData.noise.dispose();
    const parts = new Set();
    scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry) parts.add(o.geometry);
      if (o.material && !o.material.userData.shared) {
        parts.add(o.material);
        if (o.material.map) parts.add(o.material.map);
      }
    });
    for (const p of parts) p.dispose();
    renderer.renderLists.dispose();
    renderer.shadowMap.enabled = oldShadow;
    renderer.shadowMap.type = oldType;
    renderer.info.autoReset = autoReset;
  }
  return {
    draw,
    measure,
    view,
    light,
    quality,
    dispose,
    stats: () => ({
      fps: Math.round(framesPerSec),
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      width: renderer.domElement.width,
      height: renderer.domElement.height,
      quality,
      scale,
    }),
  };
}
