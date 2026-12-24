import { clamp, heightAt, trailPoint } from './rules.mjs';
import { createOrnithopter } from './aircraft.mjs';
import { createWormEffects } from './worm-effects.mjs';
import { collideRock } from './collision.mjs';
import { createFlightRun, advanceFlight, fireRocket, advanceRocket, rayImpact, createWormPack, nextThreat, stepThreat, hitWorm, hurtAircraft, flightTuning } from './flight-rules.mjs';

export function createFlight({ T, scene, camera, desert, sand, puffMap, effect, explode, announce, finish, touch, reducedMotion }) {
  const $ = id => document.getElementById(id);
  const plane = createOrnithopter(T, true); scene.add(plane.root); plane.root.visible = false;
  plane.root.name = 'player-aircraft';
  const rockets = [], rocketGeometry = new T.CapsuleGeometry(.35, 2.8, 4, 8);
  const rocketMaterial = new T.MeshStandardMaterial({ color: 0xffd2a1, emissive: 0xff9f4a, emissiveIntensity: 4, roughness: .4, metalness: .6 });
  const ringGeometry = new T.RingGeometry(74, 75, 72); ringGeometry.rotateX(-Math.PI / 2);
  const ring = new T.Mesh(ringGeometry, new T.MeshBasicMaterial({ color: 0xe6ae6b, transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide }));
  ring.frustumCulled = false; ring.visible = false; scene.add(ring);
  const ringBase = Float32Array.from(ringGeometry.attributes.position.array);
  const rings = [ring, ...Array.from({ length: 3 }, () => {
    const copy = new T.Mesh(ringGeometry.clone(), ring.material.clone()); copy.visible = false; copy.frustumCulled = false; scene.add(copy); return copy;
  })];
  const destruction = createWormEffects({ T, scene, sand, touch });
  const extraMarkers = Array.from({ length: 3 }, (_, i) => {
    const point = document.createElement('div'); point.className = 'target worm-marker'; point.hidden = true;
    point.setAttribute('aria-label', `Worm ${i + 2}`); point.innerHTML = '<i></i><span class="worm-marker-health"></span>';
    $('hud').appendChild(point); return point;
  });
  const traces = Array.from({ length: 45 }, () => {
    const sprite = new T.Sprite(new T.SpriteMaterial({ map: puffMap, color: 0xffd6a0, transparent: true, opacity: 0, depthWrite: false }));
    sprite.visible = false; scene.add(sprite); return { sprite, age: 5 };
  });
  const effects = { hits: 0, defeats: 0, lastHit: null };
  const pointer = new T.Vector2(0, 0), raycaster = new T.Raycaster();
  let manualAim = false;
  const glowMaterial = new T.SpriteMaterial({ map: puffMap, color: 0xffb264, transparent: true, opacity: .95, depthWrite: false, blending: T.AdditiveBlending });
  const muzzle = new T.Sprite(glowMaterial); muzzle.visible = false; scene.add(muzzle);
  let traceCursor = 0, traceAge = 0, shotAt = -10, hitAt = -10, plan;
  const target = new T.Vector3(), wanted = new T.Vector3(), look = new T.Vector3(), currentLook = new T.Vector3();
  const forward = new T.Vector3(), side = new T.Vector3();
  const smoke = Array.from({ length: 18 }, () => {
    const sprite = new T.Sprite(new T.SpriteMaterial({ map: puffMap, color: 0x393b38, transparent: true, opacity: 0, depthWrite: false }));
    sprite.visible = false; scene.add(sprite); return { sprite, age: 10 };
  });
  let run = createFlightRun(), enemies = createWormPack(run, desert.obstacles), aim = { x: 0, y: run.y, z: 500 }, active = false, shake = 0, cameraView = 0;
  let impactTime = 0, finisher = null;
  let lastHurt = '', lastAnnouncement = -10, smokeAge = 0, smokeCursor = 0;

  function clear() {
    for (const rocket of rockets) scene.remove(rocket.mesh);
    rockets.length = 0; for (const r of rings) r.visible = false;
    destruction.reset(); impactTime = 0; finisher = null;
    for (const p of traces) { p.age = 5; p.sprite.visible = false; }
    for (const p of smoke) { p.age = 10; p.sprite.visible = false; }
    smokeAge = 0; muzzle.visible = false;
  }
  function damage(value, reason) {
    if (!hurtAircraft(run, value)) return;
    shake = 1; lastHurt = reason;
    $('hit-flash').style.opacity = '.7'; setTimeout(() => $('hit-flash').style.opacity = '0', 220);
    if (navigator.vibrate) navigator.vibrate(90);
    announce(reason, 2);
    if (run.health <= 0) { explode(run.x, run.z, 1.1, false, run.y); plane.root.visible = false; finish(false); }
  }
  function flash() {
    $('meal-flash').classList.remove('show'); void $('meal-flash').offsetWidth; $('meal-flash').classList.add('show');
  }
  function hitEffect(enemy, contact) {
    effects.hits++; if (!enemy.health) effects.defeats++;
    const screen = new T.Vector3(contact.x, contact.y, contact.z).project(camera);
    effects.lastHit = { x: contact.x, y: contact.y, z: contact.z, screenX: screen.x, screenY: screen.y, visible: Math.abs(screen.x) < 1 && Math.abs(screen.y) < 1 && screen.z < 1 };
    destruction.impact(enemy, contact);
    effect('bomb-impact', { volume: enemy.health ? .75 : 1, rate: enemy.health ? .9 : .65 });
    effect('rock-hit', { volume: .55, rate: .72 });
    if (!reducedMotion) impactTime = enemy.health ? .19 : .75;
    if (!enemy.health) finisher = { at: run.seconds, enemy };
    enemy.hitTime = run.seconds; enemy.hitFlash = 1; hitAt = run.seconds; shake = Math.max(shake, enemy.health ? .55 : 1);
    $('shot-feedback').textContent = enemy.health ? 'SKIN SHATTERED +200' : 'WORM DEFEATED +1000';
    $('shot-feedback').classList.add('hit');
  }
  function showThreat() {
    enemies.forEach((enemy, index) => {
      const r = rings[index], show = active && enemy.phase === 'warning'; r.visible = show;
      if (!show) return;
      const p = r.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = ringBase[i * 3] + enemy.target.x, z = ringBase[i * 3 + 2] + enemy.target.z;
        p.setXYZ(i, x, heightAt(x, z) + 1.1, z);
      }
      p.needsUpdate = true; r.material.opacity = .25 + Math.sin(enemy.age * 13) ** 2 * .32;
    });
  }
  function updateAim() {
    camera.updateMatrixWorld(true);
    if (touch && !manualAim) {
      let nearest = Infinity;
      for (const enemy of enemies) {
        if (!enemy.health) continue;
        const point = new T.Vector3(enemy.x, heightAt(enemy.x, enemy.z) - 5 + enemy.offset + 5, enemy.z);
        const view = point.clone().project(camera), distance = point.distanceTo(plane.root.position);
        if (view.z < 1 && Math.abs(view.x) < .85 && Math.abs(view.y) < .65 && distance < nearest) {
          pointer.set(view.x, view.y); nearest = distance;
        }
      }
      if (nearest === Infinity) pointer.set(0, 0);
    }
    raycaster.setFromCamera(pointer, camera);
    const origin = raycaster.ray.at(camera.position.distanceTo(new T.Vector3(run.x, run.y, run.z)) + 12, new T.Vector3());
    const end = origin.clone().addScaledVector(raycaster.ray.direction, 1350);
    const contact = rayImpact(origin, end, enemies, desert.obstacles);
    const point = contact || end;
    aim = { x: point.x, y: point.y, z: point.z };
    plan = { target: contact?.enemy?.slot ?? null };
    if (contact?.enemy) {
      const time = Math.hypot(aim.x - run.x, aim.y - run.y, aim.z - run.z) / flightTuning.rocketSpeed;
      aim.x += Math.sin(contact.enemy.heading) * contact.enemy.speed * time;
      aim.z += Math.cos(contact.enemy.heading) * contact.enemy.speed * time;
    }
  }
  function update(dt, input, fireHeld) {
    const before = { ...run };
    advanceFlight(run, input, dt);
    shake = Math.max(0, shake - dt * 1.6);
    const ground = heightAt(run.x, run.z);
    if (run.y < ground + 6) {
      run.y = ground + 6; run.offset = 6; run.pitch = Math.max(.15, run.pitch); run.speed *= .7;
      if (!run.immunity) { sand.impact({ kind: 'land', strength: .5 }, run); effect('rock-hit', { volume: .75 }); }
      damage(38, 'GROUND IMPACT · CLIMB');
    }
    if (!run.health) return;
    for (const rock of desert.obstacles) {
      if (Math.hypot(run.x - rock.x, run.z - rock.z) > rock.radius + 25) continue;
      const contact = collideRock({ ...before, offset: before.offset + 5 }, { ...run, offset: run.offset + 5 }, rock, 7);
      if (!contact) continue;
      run.x = contact.x; run.z = contact.z;
      if (contact.top) { run.y = contact.y; run.pitch = Math.max(.2, run.pitch); }
      else { run.heading = Math.atan2(contact.nx, contact.nz); run.speed = Math.max(30, run.speed * .5); }
      run.offset = run.y - heightAt(run.x, run.z);
      if (!run.immunity) { sand.rockImpact(contact, run); effect('rock-hit', { volume: .9 }); damage(42, 'ROCK IMPACT · STEER CLEAR'); }
    }
    for (let index = 0; index < enemies.length; index++) {
      const enemy = enemies[index];
      enemy.hitFlash = Math.max(0, (enemy.hitFlash || 0) - dt * 2.5);
      for (const event of stepThreat(enemy, run, dt, desert.obstacles, enemies)) {
        if (event === 'respawn') { enemies[index] = nextThreat(enemy, run, desert.obstacles, enemies); break; }
        if (event === 'warning') { effect('sand-dive', { volume: .6 }); }
        if (event === 'breach') { sand.impact({ kind: 'breach', strength: 1.3 }, enemy); effect('sand-breach', { volume: .95 }); }
        if (event === 'land') { sand.impact({ kind: 'land', strength: 1.3 }, enemy); effect('sand-dive', { volume: .9 }); }
        if (event === 'hit') {
          damage(42, 'WORM STRIKE · BREAK AWAY'); effect('plane-swallow', { volume: .8 });
          const sign = enemy.generation % 2 ? -1 : 1;
          run.recoilX = -Math.cos(run.heading) * sign * 95;
          run.recoilZ = Math.sin(run.heading) * sign * 95; run.recoilY = 40;
        }
        if (event === 'dodge') { announce('BREACH EVADED · +150', 1.7); flash(); }
      }
      if (!run.health) return;
      // Keep a damaged aircraft outside the solid body during its escape.
      if (enemy.phase === 'breach') for (let i = enemy.trail.length - 1; i >= 0; i -= 2) {
        const p = enemy.trail[i];
        if (p.distance < enemy.traveled - 145 || p.offset < 8) continue;
        const dx = run.x - p.x, dz = run.z - p.z, dy = run.y - (heightAt(p.x, p.z) - 5 + p.offset);
        const distance = Math.hypot(dx, dz, dy);
        if (distance >= 24) continue;
        const nx = distance > .1 ? dx / distance : -Math.cos(run.heading), nz = distance > .1 ? dz / distance : Math.sin(run.heading);
        const push = 24 - distance; run.x += nx * push; run.z += nz * push; run.y += Math.max(.2, dy / Math.max(.1, distance)) * push;
        damage(32, 'WORM IMPACT · BREAK AWAY');
      }
      if (!run.health) return;
      run.offset = run.y - heightAt(run.x, run.z);
    }
    updateAim();
    if (fireHeld) {
      const rocket = fireRocket(run, aim);
      if (rocket) {
        rocket.mesh = new T.Group();
        rocket.mesh.add(new T.Mesh(rocketGeometry, rocketMaterial));
        const glow = new T.Sprite(glowMaterial); glow.scale.setScalar(4); rocket.mesh.add(glow);
        rocket.mesh.position.set(rocket.x, rocket.y, rocket.z); scene.add(rocket.mesh); rockets.push(rocket);
        muzzle.position.copy(rocket.mesh.position); muzzle.scale.setScalar(8); muzzle.visible = true;
        effect('bomb-drop', { volume: .45, rate: 2.2 }); shotAt = run.seconds;
      }
    }
    muzzle.visible = run.seconds - shotAt < .075;
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rocket = rockets[i], contact = advanceRocket(rocket, dt, enemies, desert.obstacles);
      rocket.mesh.position.set(rocket.x, rocket.y, rocket.z);
      rocket.mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(rocket.vx, rocket.vy, rocket.vz).normalize());
      if (!contact) continue;
      if (!contact.expired) {
        if (contact.enemy && hitWorm(run, contact.enemy, contact)) {
          hitEffect(contact.enemy, contact);
          if (!contact.enemy.health) sand.impact({ kind: 'land', strength: 1.5 }, contact.enemy);
        } else if (contact.rock) {
          explode(rocket.x, rocket.z, .7, false, rocket.y);
          sand.rockImpact({ ...contact, nx: -Math.sin(run.heading), nz: -Math.cos(run.heading) }, { ...run, x: rocket.x, z: rocket.z });
          effect('rock-hit', { volume: .6 });
        } else {
          explode(rocket.x, rocket.z, .7, false, rocket.y);
          sand.impact({ kind: 'land', strength: .65 }, { ...run, x: rocket.x, z: rocket.z, speed: 0 });
        }
      }
      scene.remove(rocket.mesh); rockets.splice(i, 1);
    }
    showThreat();
    traceAge += dt;
    if (traceAge > .045) {
      traceAge = 0;
      for (const rocket of rockets) {
        const p = traces[traceCursor++ % traces.length]; p.age = 0;
        p.sprite.position.copy(rocket.mesh.position); p.sprite.visible = true;
      }
    }
    for (const p of traces) { p.age += dt; p.sprite.visible = p.age < .5; p.sprite.scale.setScalar(1.4 + p.age * 4); p.sprite.material.opacity = Math.max(0, 1 - p.age / .5) * .8; }
    destruction.update(dt, enemies, run);
    plane.root.position.set(run.x, run.y, run.z);
    plane.root.rotation.set(-run.pitch, run.heading, run.bank, 'YXZ');
    plane.update(run.seconds, run, cameraView === 1);
    smokeAge += dt;
    if (run.health < 50 && smokeAge > .12) {
      smokeAge = 0;
      const p = smoke[smokeCursor++ % smoke.length]; p.age = 0;
      p.sprite.position.copy(plane.root.position).add(new T.Vector3(-Math.sin(run.heading) * 7, -.5, -Math.cos(run.heading) * 7));
      p.sprite.visible = true;
    }
    for (const p of smoke) {
      p.age += dt;
      if (p.age >= 2.1) { p.sprite.visible = false; continue; }
      p.sprite.position.y += dt * 5;
      p.sprite.scale.setScalar(3 + p.age * 7);
      p.sprite.material.opacity = Math.min(1, p.age * 8) * (1 - p.age / 2.1) * .42;
    }
    if (run.surging && run.seconds > lastAnnouncement + 8) { effect('aircraft-pass', { volume: .38 }); lastAnnouncement = run.seconds; }
  }
  function updateCamera(dt, snap = false) {
    if (!active) return;
    forward.set(Math.sin(run.heading), 0, Math.cos(run.heading)); side.set(-forward.z, 0, forward.x);
    const cockpit = cameraView === 1;
    if (cockpit) {
      plane.root.updateMatrixWorld(true);
      const eyeHeight = touch && camera.aspect < 1 ? .68 : 1.02;
      wanted.set(0, eyeHeight, 3.5).applyMatrix4(plane.root.matrixWorld);
      look.set(0, eyeHeight, 120).applyMatrix4(plane.root.matrixWorld);
    } else {
      const framing = Math.max(1, 1.4 / camera.aspect);
      wanted.set(run.x, run.y + 15 * framing, run.z).addScaledVector(forward, -43 * framing);
      wanted.addScaledVector(side, -run.bank * 12);
      wanted.y -= run.pitch * 12;
      wanted.y = Math.max(wanted.y, heightAt(wanted.x, wanted.z) + 12);
      look.set(run.x, run.y + 1 + run.pitch * 35, run.z).addScaledVector(forward, 90);
      // Raise the chase camera above a cliff that blocks the view of the aircraft.
      for (const rock of desert.obstacles) {
        const dx = wanted.x - run.x, dz = wanted.z - run.z, length = dx * dx + dz * dz;
        const t = clamp(((rock.x - run.x) * dx + (rock.z - run.z) * dz) / Math.max(1, length), .2, 1);
        if (Math.hypot(run.x + dx * t - rock.x, run.z + dz * t - rock.z) < rock.radius + 8 && run.y < rock.maxY + 16)
          wanted.y = Math.max(wanted.y, (rock.maxY + 16 - run.y * (1 - t)) / t);
      }
      if (finisher && !reducedMotion) {
        const age = run.seconds - finisher.at, enemy = finisher.enemy;
        const weight = clamp(age / .2, 0, 1) * clamp(3.3 - age, 0, 1);
        const pullback = 65 + Math.min(160, age * run.speed * .85);
        wanted.addScaledVector(forward, -pullback * weight); wanted.y += 35 * weight;
        const center = new T.Vector3(enemy.x - Math.sin(enemy.heading) * 95, heightAt(enemy.x, enemy.z) + Math.max(8, enemy.offset), enemy.z - Math.cos(enemy.heading) * 95);
        look.lerp(center, weight * .55);
        if (age > 2.2) finisher = null;
      }
    }
    const alpha = snap || cockpit ? 1 : 1 - Math.exp(-dt * 5);
    camera.position.lerp(wanted, alpha); currentLook.lerp(look, snap || cockpit ? 1 : 1 - Math.exp(-dt * 7));
    if (!reducedMotion) {
      const distance = Math.min(...enemies.map(e => Math.hypot(run.x - e.x, run.z - e.z)));
      const trauma = shake * .5 + sand.shake * clamp(1 - distance / 400, 0, .25);
      camera.position.y += Math.sin(run.seconds * 37) * trauma;
      camera.position.x += Math.cos(run.seconds * 43) * trauma;
    }
    camera.lookAt(currentLook);
    if (!reducedMotion) camera.rotateZ(-run.bank * (cockpit ? 0 : .2));
    const fov = (cockpit ? touch ? 90 : 76 : 58) + (run.surging && !reducedMotion ? 9 : 0);
    camera.fov += (fov - camera.fov) * (snap ? 1 : 1 - Math.exp(-dt * 4)); camera.updateProjectionMatrix();
  }
  function marker(element, point, offscreen = false) {
    const projected = point.clone().project(camera), view = point.clone().applyMatrix4(camera.matrixWorldInverse);
    const visible = view.z < 0 && Math.abs(projected.x) < .88 && Math.abs(projected.y) < .75;
    element.hidden = !active || !visible && !offscreen;
    let x = projected.x, y = projected.y;
    if (view.z > 0) { x = -x; y = -y; }
    const px = clamp((x * .5 + .5) * innerWidth, 28, innerWidth - 28);
    const py = clamp((.5 - y * .5) * innerHeight, touch ? 225 : 95, innerHeight - (touch ? 265 : 130));
    element.style.left = `${px}px`; element.style.top = `${py}px`;
    element.classList.toggle('offscreen', !visible);
    element.style.setProperty('--direction', `${Math.atan2(py - innerHeight / 2, px - innerWidth / 2)}rad`);
  }
  function updateHud() {
    $('distance').textContent = `${(run.traveled / 1000).toFixed(1)} km`;
    const heading = (360 - run.heading * 180 / Math.PI) % 360;
    $('bearing').textContent = `${['N','NE','E','SE','S','SW','W','NW'][Math.round(heading / 45) % 8]} · ${String(Math.round(heading) % 360).padStart(3, '0')}°`;
    $('spice').textContent = String(Math.floor(run.score)).padStart(3, '0'); $('planes').textContent = String(run.kills).padStart(2, '0');
    $('speed').textContent = Math.round(run.speed * 3.6); $('depth').textContent = `${Math.round(run.offset)} M ABOVE SAND`;
    $('stamina').textContent = run.ammo; $('stamina-label').textContent = 'ROCKETS';
    $('stamina-fill').style.width = `${(run.ammo + (run.ammo < flightTuning.magazine ? run.reload / flightTuning.reload : 0)) / flightTuning.magazine * 100}%`;
    $('stamina-fill').classList.toggle('low', !run.ammo);
    $('health').textContent = Math.ceil(run.health); $('health-fill').style.width = `${run.health}%`;
    $('health-fill').style.background = run.health < 30 ? '#d49270' : '';
    $('energy').textContent = Math.floor(run.energy); $('energy-fill').style.width = `${run.energy}%`;
    $('hunt-hint').hidden = true;
    $('intercept').hidden = true;
    const locked = plan?.target !== null && plan?.target !== undefined;
    const reticle = $('flight-reticle');
    reticle.hidden = !active;
    reticle.style.left = `${(pointer.x * .5 + .5) * innerWidth}px`;
    reticle.style.top = `${(.5 - pointer.y * .5) * innerHeight}px`;
    reticle.classList.toggle('locked', locked);
    reticle.classList.toggle('hit', run.seconds - hitAt < .22);
    reticle.classList.toggle('firing', run.seconds - shotAt < .09);
    enemies.forEach((enemy, i) => {
      const element = i ? extraMarkers[i - 1] : $('target');
      target.set(enemy.x, heightAt(enemy.x, enemy.z) + Math.max(5, enemy.offset + 18), enemy.z);
      marker(element, target, i === 0); element.hidden ||= !enemy.health;
      element.classList.toggle('in-range', locked && plan.target === enemy.slot);
      element.classList.toggle('struck', run.seconds - (enemy.hitTime ?? -10) < .65);
      if (i) element.style.setProperty('--health', `${enemy.health}%`);
    });
    const enemy = enemies[0];
    $('worm-health').hidden = !enemy.health; $('worm-health-fill').style.width = `${enemy.health}%`;
    $('worm-health').style.left = $('target').style.left; $('worm-health').style.top = $('target').style.top;
    const warning = enemies.some(e => e.phase === 'warning' && Math.hypot(run.x - e.x, run.z - e.z) < 280);
    $('warning').hidden = !(warning || run.offset < 18);
    $('warning').textContent = run.offset < 18 ? 'PULL UP' : 'WORM BELOW · BREAK AWAY';
    $('tutorial').style.opacity = run.seconds > 12 ? '0' : '1';
    const fired = run.seconds - shotAt < .35;
    $('surge-touch').classList.toggle('fired', fired);
    $('surge-touch').classList.toggle('locked', locked);
    $('shot-feedback').hidden = run.seconds - hitAt > 1.1;
    $('boost-touch').style.setProperty('--charge', `${run.energy}%`);
  }
  return {
    get run() { return run; }, get enemy() { return enemies[0]; }, get actors() { return enemies; },
    get state() { return { run: { ...run }, enemy: { ...enemies[0], trail: undefined }, enemies: enemies.map(({ trail, ...e }) => ({ ...e })), bodies: enemies.map(e => Array.from({ length: 32 }, (_, i) => trailPoint(e.trail, e.traveled - i * 210 / 31))), hitEffects: destruction.state.clouds, destruction: destruction.state, effects: { ...effects }, aim: { ...aim }, rockets: rockets.map(({mesh, ...b}) => b), camera: cameraView, smoke: smoke.filter(p => p.sprite.visible).length, lastHurt }; },
    timeStep(dt) { impactTime = Math.max(0, impactTime - dt); return dt * (impactTime > 0 ? .32 : 1); },
    reset() { clear(); effects.hits = effects.defeats = 0; effects.lastHit = null; pointer.set(0, 0); manualAim = false; run = createFlightRun(); enemies = createWormPack(run, desert.obstacles); plan = { target: null }; aim = { x: 0, y: run.y, z: 500 }; shotAt = hitAt = -10; shake = 0; lastHurt = ''; lastAnnouncement = -10; active = true; plane.root.visible = true; cameraView = 0; plane.update(0, run); return run; },
    hide() { active = false; clear(); plane.root.visible = false; $('worm-health').hidden = true; $('shot-feedback').hidden = true; $('flight-reticle').hidden = true; muzzle.visible = false; for (const el of extraMarkers) el.hidden = true; },
    freeze() { for (const r of rings) r.visible = false; $('worm-health').hidden = true; $('shot-feedback').hidden = true; $('flight-reticle').hidden = true; muzzle.visible = false; for (const el of extraMarkers) el.hidden = true; },
    camera() { cameraView = (cameraView + 1) % 2; plane.update(run.seconds, run, cameraView === 1); updateCamera(1, true); return cameraView; },
    autoAim() { manualAim = false; },
    setSkin(model) { destruction.setSkin(model); },
    setAim(x, y) { pointer.set(clamp(x / innerWidth * 2 - 1, -.97, .97), clamp(1 - y / innerHeight * 2, -.94, .94)); manualAim = true; },
    update, updateCamera, updateHud,
    position() { plane.root.position.set(run.x, run.y, run.z); plane.root.rotation.set(-run.pitch, run.heading, run.bank, 'YXZ'); },
    model: plane.root
  };
}
