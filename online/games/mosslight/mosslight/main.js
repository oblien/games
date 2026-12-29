import { setCut } from './grove-scene.js';
import { resolution, playerOptions, pixelScale } from './resolution.js';
import * as T from 'three';
import {
  activity,
  apply,
  byWater,
  clamp,
  empty,
  fish,
  footing,
  beacons,
  shards,
  ducklings,
  nest,
  flock,
  materials,
  blocked,
  site,
  spawn,
  step,
  resetMotion,
  surface,
  terrain,
  valid,
  validPose,
} from './island.js';
import { createScene } from './scene.js';
import { actor, lights } from './actor.js';
import {
  isles,
  rings,
  ringStart,
  balloons,
  flowers,
  tones,
  nextPad,
  onIsle,
  padAt,
  through,
  takeOff,
  fold,
  dash,
} from './sky.js';
import { skyScene } from './sky-scene.js';
import { cameraInput } from './camera-input.js';
import { cars, carNames, animals, arena, gates, jumps, targets, onJumpRoad } from './county.js';
import { dragons, atNest, onDragon, shrines } from './dragon-lands.js';
import { dragonScene } from './dragon-scene.js';
import { health, restTime, opponents } from './dragon-battle.js';
import { parked, hitch, canRide, castAt, stableAction } from './dragon-world.js';
import { targetsFor, chooseTarget, touchAim, sight } from './dragon-aim.js';
import { dragonStep, flap, saddle, rush, breath } from './dragon-flight.js';
import { countryScene } from './county-scene.js';
import { coupe, particles } from './vehicle.js';
import { clover } from './clover/visit.js';
import { byFerry, ferry } from './clover/harbor.js';
import { factory } from './clover/garage.js';
import { dashboard } from './dashboard.js';
import {
  driveAction,
  countyValid,
  nearCar,
  carAt,
  garage,
  releaseMissing,
  seat,
  drive,
  seatPlayer,
  dismount,
  nearbyAnimal,
  deltaAngle,
  spray,
  scoreSplash,
} from './drive.js';
import { ui } from './ui.js';
import { balloon, atBalloon } from './balloon.js';
import { acceptMotion, advanceMotion, inMotion, movement, needsCorrection } from './multiplayer.js';
import { acceptDrive, advanceDrive, driveSample, followCar, needsDrive } from './ride.js';

export function mount(root, game, openBattle) {
  const { $, hint, say, action, map, flightUI, compass } = ui(root);
  const canvas = $('view');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const camera = new T.PerspectiveCamera(54, 1, 0.065, 430);
  const env = createScene();
  const { scene } = env;
  const sunlight = lights(scene);
  const sky = skyScene(env.village, env.paint);
  let data = valid(game.snapshot.data) && countyValid(game.snapshot.data) ? game.snapshot.data : empty();
  env.rebuild(data);
  sky.rebuild(data, false);
  $('tray').setAttribute('aria-label', data.blocks.length + ' / 330 objects placed');
  const spawnForSeat = () => spawn(Math.max(0, game.snapshot.seats.indexOf(game.snapshot.self)));
  const p = spawnForSeat();
  const self = actor(env.village, 0, env.trails);
  const floatBalloon = balloon(scene, env.paint);
  const launch = ferry(env.village ?? scene);
  env.paint.enamel = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  const others = new Map(),
    keys = new Set();
  const { sin, cos, hypot } = Math;
  let gardenView = 0,
    flightView = 0,
    descend = false,
    skid = false,
    previousNote = -1,
    lastShot = -1,
    night = Number(!!data.night);
  let lookX = 1,
    lookY = 1;
  let yaw = 0.065,
    pitch = 0.157,
    zoom = 8,
    camDist = 8;
  let buildView = 0,
    building = false,
    type = 0,
    jump = false,
    hold = false,
    focused = true;
  let stickX = 0,
    stickZ = 0,
    stickId,
    autoRun = false,
    time = 0,
    lastSent = -1;
  let cast = null,
    waveUntil = 0,
    queue = Promise.resolve(),
    sound = true,
    audio;
  const detail = resolution(),
    options = playerOptions(game);
  let quality = 1;
  const spot = () => site(data, p, yaw, type);
  const isHost = () => game.snapshot.self === game.snapshot.host;
  const me = () => (game.snapshot.online ? game.snapshot.self : 'solo');
  const team = () => (game.snapshot.online ? game.snapshot.players : ['solo']);
  const lookup = (id) => (id === me() ? p : others.get(id)?.pose);
  const nearby = () => activity(data, p, me(), team());
  const country = countryScene(scene, env.paint);
  const autos = cars.map((_, i) => coupe(env.village, env.paint, i));
  const drops = particles(env.village, env.paint);
  const dashBoard = dashboard($);
  const latest = (id) => (id === me() ? p : others.get(id)?.pending);
  const fleetFor = (value) => releaseMissing(value.fleet ?? garage, team(), latest);
  let fleet = fleetFor(data),
    driving = false,
    gas = false,
    reverse = false,
    slide = false,
    trigger = false;
  let lastLook = -2,
    lastWater = -1,
    lastGate = -1,
    lastTrick = -1,
    viewDrive = 0,
    scenic = false,
    overhead = 0,
    shoulder = 0,
    wetTimer;
  const cooldowns = new Map();
  const north = dragonScene(env.village, env.paint, scene),
    castsAt = new Map();
  let lastBreath = -3,
    releaseAtGround = false,
    dragonView = 0,
    dragonAngle = 0,
    cinematic = false;
  function goNorth() {
    const id = dragons.findIndex(
      (_, i) => !data.sigils?.includes(2 * i + 1) || !data.sigils?.includes(2 * i),
    );
    destination(dragons[Math.max(0, id)].key);
  }
  let lockKey,
    tetherOnLanding = false,
    waitingStable = 0,
    lastDamaged = -10,
    lastHit = -10;
  let clockOffset = 0;
  const roomTime = () => Date.now() + (isHost() ? 0 : clockOffset);
  const roster = () => (game.snapshot.online ? game.snapshot.seats : ['solo']);
  const homeDragon = () => parked(data, me());
  const rivals = () => opponents(data, me(), team(), latest, roomTime());
  const candidates = () => targetsFor(data, p, rivals(), roomTime());
  function selectTarget() {
    if (!onDragon(p) || p.downed) return;
    const target = chooseTarget(candidates(), lockKey, (t) => {
      // Only offer locks the breath can reach. Recheck cover at cast time.
      const { angle, tilt } = sight(p, t.x, t.y, t.z);
      const beam = breath(data, p, angle, tilt, rivals(), roomTime());
      return (
        beam && (beam.victim === t.key || 'stone' + beam.mark === t.key || 'tree' + beam.prop === t.key)
      );
    });
    lockKey = target?.key;
    if (!target) return say('Free aim', 730);
    const dir = sight(p, target.x, target.y, target.z);
    yaw = dir.angle;
    p.yaw = yaw;
    pitch = clamp(dir.tilt + 0.14, -0.87, 1.19);
    say(target.label + ' · ' + Math.round(target.distance) + ' m', 900);
  }
  function direction(x = 0, y = 0) {
    if (x || y) {
      lockKey = null;
      return touchAim(camera, p, x, y, candidates());
    }
    if (lockKey) {
      const target = candidates().find((t) => t.key === lockKey);
      if (target) return sight(p, target.x, target.y, target.z);
      lockKey = null;
    }
    return { angle: yaw, tilt: clamp(pitch - 0.14, -1.15, 1.15) };
  }
  function stable(kind) {
    if (time < waitingStable) return;
    waitingStable = time + 2;
    perform({ kind });
  }
  function mountDragon(saved) {
    if (!game.snapshot.connected) return;
    const id = saved?.dragon ?? atNest(p);
    if (id < 0) return;
    const remaining = restTime(data, me(), id, roomTime());
    if (remaining) return say(dragons[id].name + ' recovering · ' + remaining + ' s');
    if (!saved && homeDragon()?.dragon === id) return destination('parked');
    if (!saddle(p, saved)) return;
    resetMotion(p);
    arm(false);
    setBuilding(false);
    resetInput(true);
    waveUntil = 0;
    yaw = p.yaw;
    pitch = 0.51;
    zoom = 8;
    cinematic = false;
    dragonAngle = 0.24;
    $('dragonCamera').setAttribute('aria-pressed', 'false');
    lastBreath = -3;
    lastSent = -2;
    releaseAtGround = false;
    lockKey = null;
    chime(158);
    say(
      dragons[p.dragon].name +
        ' · ' +
        ($('hud').closest('.mobile') ? 'Tap the target icon to aim' : 'Y to aim · P to tether'),
      1850,
    );
  }
  function getOff(downed = false) {
    resetInput();
    const d = dragons[p.dragon];
    p.dragon = -1;
    p.wingSpeed = 0;
    p.cooldown = 0;
    p.boost = 0;
    p.bank = 0;
    p.downed = false;
    p.landing = false;
    pitch = 0.19;
    lastSent = -2;
    releaseAtGround = false;
    lockKey = null;
    if (downed) {
      sky.burst(p.x, p.y + 2, p.z, 68, 4);
      say(d.name + ' is resting · Rider safe', 2150);
    } else {
      // Move the rider out from under the parked dragon.
      const q = homeDragon();
      yaw = (q?.yaw ?? p.yaw) - (q?.post >= 0 ? 0.86 : 1.57);
      for (const side of [-1, 1]) {
        const x = p.x + sin(yaw) * side * 5,
          z = p.z - cos(yaw) * side * 5;
        const y = Math.max(0.04, footing(data, x, z, p.y));
        if (abs(y - p.y) > 2 || blocked(x, z, y, 0.42, null, data)) continue;
        if (side === 1) yaw += Math.PI;
        Object.assign(p, { x, z, y, yaw });
        break;
      }
      zoom = innerWidth < innerHeight ? 17.5 : 11.5;
      if (q?.post >= 0) {
        yaw += 0.248;
        pitch = 0.31;
      }
      say(d.name + (q?.post >= 0 ? ' tethered' : ' parked') + ' · Ride again nearby', 1950);
    }
  }
  function releaseDragon(tie = false) {
    if (!onDragon(p) || p.downed) return;
    if (tie && !hitch(data, p, me(), roomTime())) return say('Move within 14 m of a living tree');
    tetherOnLanding = tie;
    if (p.flying) {
      p.wingSpeed = 0;
      releaseAtGround = true;
      if (!p.landing) flap(p);
      resetInput();
      say(tie ? 'Landing to tether' : 'Landing to park', 1300);
    } else {
      releaseAtGround = false;
      resetInput();
      stable(tie ? 'hitch' : 'settle');
    }
  }
  function burst() {
    if (rush(p)) {
      chime(248);
      lastSent = -2;
    }
  }
  function exhale(x = 0, y = 0) {
    if (!onDragon(p) || p.downed || time - lastBreath < 1.17 || !game.snapshot.connected || releaseAtGround)
      return;
    const { angle, tilt } = direction(x, y);
    p.yaw = angle;
    lastBreath = time;
    lastSent = -2;
    const preview = breath(data, p, angle, tilt, rivals(), roomTime());
    if (preview) north.cast(me(), preview, time);
    perform({ kind: 'breath', angle, tilt });
    roar(p.dragon);
  }
  function impact(hit) {
    if (!team().includes(hit.from)) return;
    if (!isHost() && Number.isSafeInteger(hit.at)) {
      const difference = hit.at - Date.now();
      clockOffset = abs(difference) > 1600 ? difference : 0;
    }
    if (hit.from !== me() || hit.arcs) north.cast(hit.from, hit, time);
    if (hit.from !== me()) return;
    if (hit.victim) {
      lastHit = time;
      chime(854);
    }
    if (hit.changed?.length) {
      say(
        ['Fire spreading', 'Frost restored the grove', 'Crates shattered'][hit.type] +
          ' · ' +
          hit.changed.length,
        1050,
      );
    }
  }
  let rumble;
  function roar(kind) {
    if (!sound) return;
    chime([89, 380, 142][kind]);
    if (!audio) return;
    if (!rumble) {
      rumble = audio.createBuffer(1, audio.sampleRate * 1.35, audio.sampleRate);
      const samples = rumble.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    const now = audio.currentTime,
      wind = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      gain = audio.createGain();
    wind.buffer = rumble;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime([1240, 3760, 6360][kind], now);
    filter.frequency.exponentialRampToValueAtTime([180, 1030, 90][kind], now + 1.12);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(kind === 2 ? 0.153 : 0.198, now + 0.071);
    gain.gain.exponentialRampToValueAtTime(0.002, now + 1.25);
    wind.connect(filter).connect(gain).connect(audio.destination);
    wind.start();
  }
  function dragonCamera() {
    cinematic = !cinematic;
    $('dragonCamera').setAttribute('aria-pressed', String(cinematic));
  }
  bindAction($('hitch'), () => releaseDragon(true));
  bindAction($('lockDragon'), selectTarget);
  bindAction($('dragonCamera'), dragonCamera);
  bindAction($('dragon'), goNorth);
  bindAction($('surge'), burst);
  bindAction($('leaveDragon'), releaseDragon);
  $('resetDragon').onclick = () => perform({ kind: 'resetShrines' });
  const slot = () => p.vehicle;
  const inCar = () => slot() >= 0;
  const driver = () => inCar() && fleet[slot()]?.driver === me();
  function arm(enabled) {
    p.armed = enabled;
    document.body.classList.toggle('armed', enabled);
    $('blaster').setAttribute('aria-pressed', String(enabled));
    trigger = false;
    if (enabled) {
      setBuilding(false);
      cast = null;
      p.yaw = yaw;
      waveUntil = 0;
    }
    lastSent = -2;
  }
  function equip() {
    if (p.flying || inCar() || onDragon(p)) return;
    arm(!p.armed);
    if (p.armed) say('Water pistol · Aim and splash', 1450);
  }
  function syncSeats() {
    const next = seat(fleet, me()),
      previous = slot();
    if (next !== previous) {
      resetMotion(p);
      if (previous >= 0) {
        const parked = fleet[previous];
        if (!parked.driver) seatPlayer(p, parked, previous);
        dismount(p, data, driving ? 1 : -1);
      }
      if (next >= 0) {
        p.dragon = -1;
        releaseAtGround = false;
        setBuilding(false);
        arm(false);
        cast = null;
        waveUntil = 0;
        const q = carAt(fleet[next], next, latest);
        seatPlayer(p, q, next);
        yaw = p.yaw;
        pitch = 0.33;
        camDist = 8.6;
        const tip = onJumpRoad(p) ? 'Hit the orange jump pads' : 'Drive through the arches';
        say(driver() ? carNames[next] + ' · ' + tip : 'Riding with a friend', 1850);
        chime(244);
      }
      lastSent = -2;
      lastLook = -2;
      setAutoRun(false);
      gas = slide = reverse = jump = hold = false;
    }
    driving = driver();
    $('driveTools').hidden = !inCar();
    $('garageKey').hidden = !driving;
    $('cruise').hidden = !driving;
    document.body.classList.toggle('driving', inCar());
    $('ride').hidden = !inCar();
    $('pedals').hidden = !driving;
    $('jump').hidden = inCar();
    $('stick').hidden = inCar() && !driving;
    if (!inCar()) dashBoard.motor(null);
  }
  function vehicle() {
    if (onDragon(p)) return;
    if (inCar()) {
      if (driving) {
        resetInput();
        p.speed = 0;
        p.brake = true;
        lastSent = -2;
      }
      return perform({ kind: 'park' });
    }
    if (p.flying || !p.grounded) return say('Land beside a car first');
    const id = nearCar(fleet, p, latest);
    if (id === -1) return destination('cars');
    perform({ kind: 'board', id, ride: !!fleet[id].driver });
  }
  function splashFX(hit) {
    const vector = (a) =>
      Array.isArray(a) && a.length === 3 && a.every((v) => Number.isFinite(v) && Math.abs(v) < 240);
    if (!vector(hit?.start) || !vector(hit?.end)) return;
    drops.splash(hit);
    if (hit.target === me()) {
      $('splashed').hidden = false;
      $('splashed')
        .getAnimations()
        .forEach((a) => {
          a.currentTime = 0;
        });
      clearTimeout(wetTimer);
      wetTimer = setTimeout(() => ($('splashed').hidden = true), 690);
      say('Splashed!', 800);
      chime(228);
    } else if (hit.from === me() && hit.target !== null) {
      if (typeof hit.target === 'string') say('Splash hit!', 740);
      chime(812);
    }
  }
  function shoot(x = 0, y = 0) {
    if (!p.armed || time - lastWater < 0.34) return;
    lastWater = time;
    const origin = new T.Vector3(p.x, p.y + 1.34, p.z);
    const ray = new T.Raycaster();
    ray.setFromCamera({ x, y }, camera);
    const dir = ray.ray.direction;
    let aim = null,
      closest = 1;
    const assist = x === 0 && y === 0;
    // Small magnetic target area for touch, with a tighter cone when using the reticle.
    function pick(a, b, c, friend) {
      const point = new T.Vector3(a, b, c);
      const d = point.distanceTo(origin);
      if (d < 0.15 || d > 26.9 || point.clone().sub(camera.position).dot(dir) <= 0) return;
      const ndc = point.clone().project(camera);
      const err = hypot((ndc.x - x) * camera.aspect, ndc.y - y);
      const limit = assist ? (friend ? 0.255 : 1.04) : friend ? 0.19 : 0.143;
      if (err > limit) return;
      const rank = assist && !friend ? 0.5 + err * 0.48 : (err / limit) * 0.49;
      if (rank < closest) {
        closest = rank;
        aim = point;
      }
    }
    for (const peer of others.values())
      if (peer.pending && !(peer.pose.vehicle >= 0))
        pick(peer.pose.x, peer.pose.y + 1.12, peer.pose.z, true);
    targets.forEach(([a, b], i) => {
      if (!data.targets?.includes(i)) pick(a, terrain(a, b) + 1.67, b, false);
    });
    aim ??= ray.ray.at(29, new T.Vector3());
    const direction = aim.sub(origin).normalize().toArray();
    p.yaw = Math.atan2(direction[0], -direction[2]);
    perform({ kind: 'spray', aim: direction });
    chime(393);
  }
  function pedal(node, set) {
    node.onpointerdown = (e) => {
      e.preventDefault();
      setAutoRun(false);
      node.setPointerCapture(e.pointerId);
      set(true);
    };
    node.onpointercancel = node.onpointerup = node.onlostpointercapture = () => set(false);
  }
  pedal($('gas'), (v) => (gas = v));
  pedal($('reverse'), (v) => (reverse = v));
  pedal($('drift'), (v) => (slide = v));
  bindAction($('car'), vehicle);
  bindAction($('blaster'), equip);
  function changeView() {
    scenic = !scenic;
    $('cameraMode').setAttribute('aria-pressed', String(scenic));
  }
  bindAction($('cameraMode'), changeView);
  bindAction($('cruise'), () => setAutoRun(!autoRun && game.snapshot.connected));
  function steeringUI() {
    const airborne = p.flying,
      inside = inCar();
    const riding = onDragon(p);
    document.body.classList.toggle('rider', riding);
    $('saddleTools').hidden = !riding;
    $('vitals').hidden = !riding;
    $('damage').hidden = time - lastDamaged > 0.42 || !riding;
    if (riding) {
      const hp = p.downed ? 0 : health(data, me(), p.dragon, roomTime());
      if ($('health').textContent !== String(hp)) {
        $('health').textContent = String(hp);
        $('vitals').style.setProperty('--hp', hp + '%');
        $('vitals').dataset.low = String(hp < 41);
        $('vitals').setAttribute('aria-label', dragons[p.dragon].name + ' · ' + hp + ' HP');
      }
      $('hitch').dataset.near = String(!!hitch(data, p, me(), roomTime()));
      $('saddleTools').hidden = p.downed;
      $('lockDragon').setAttribute('aria-pressed', String(!!lockKey));
      $('surge').dataset.resting = String(p.cooldown > 0);
      $('surge').hidden = !airborne;
      document.body.style.setProperty('--element', ['#ffb16b', '#91f6ff', '#deaeff'][p.dragon]);
    }
    $('gear').hidden = riding || inside || airborne || building || !!cast;
    $('car').dataset.near = String(!inside && !airborne && nearCar(fleet, p, latest) >= 0);
    $('fly').hidden = inside;
    $('build').hidden = riding || inside || airborne || p.z < -195;
    if (inside) {
      dashBoard.draw(p, time, data, driving, others, yaw);
    }
    dashBoard.motor(focused && sound && inside ? audio : null, p);
  }
  const controls = { throttle: 0, wheel: 0, slide: false, cruise: false };
  function driveTick(dt, x, z) {
    if (driving) {
      const throttle = clamp(-z + Number(gas) - Number(reverse), -1, 1);
      controls.throttle = throttle;
      controls.wheel = clamp(x, -1, 1);
      controls.slide = !!(slide || hold);
      controls.cruise = !!autoRun;
      p.brake = slide || hold || throttle * Math.sign(p.speed) < 0;
      const obstacles = fleet.flatMap((c, i) => (i === slot() ? [] : [carAt(c, i, latest)]));
      for (let rest = dt; rest > 0.00001; rest -= 1 / 60) {
        const id = drive(
          p,
          Math.min(rest, 1 / 60),
          throttle,
          controls.wheel,
          controls.slide,
          data,
          obstacles,
          controls.cruise,
        );
        if (id >= 0) {
          chime(735);
          if (!data.tricks?.includes(id) && time - lastTrick > 1) {
            perform({ kind: 'trick', id });
            lastTrick = time;
          }
        }
      }
      if (time - lastGate > 1) {
        const id = gates.findIndex(
          (g, i) => !data.stamps?.includes(i) && hypot(g.x - p.x, g.z - p.z) < 5.63,
        );
        if (id >= 0) {
          lastGate = time;
          perform({ kind: 'stamp', id });
        }
      }
    }
    if (time - lastLook > 1.3 && Math.abs(p.speed) > 0.45) {
      yaw += deltaAngle(p.yaw, yaw) * (1 - Math.exp(-dt * 5.2));
      pitch += (0.33 - pitch) * (1 - Math.exp(-dt * 3));
    }
  }
  function audioContext() {
    if (!sound || !window.AudioContext || !navigator.userActivation?.hasBeenActive) return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    return audio;
  }
  function chime(hz = 560) {
    if (!audioContext()) return;
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      now = audio.currentTime;
    osc.frequency.value = hz;
    osc.type = 'sine';
    gain.gain.value = 0.12;
    osc.frequency.exponentialRampToValueAtTime(hz * 1.35, now + 0.115);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(now + 0.35);
  }
  const pose = () => ({
    x: p.x,
    y: p.y,
    z: p.z,
    yaw: p.yaw,
    walk: 0,
    vehicle: p.vehicle,
    dragon: p.dragon,
    speed: p.speed,
    steer: p.steer,
    brake: p.brake,
    armed: p.armed,
    grounded: p.grounded,
    glide: p.glide,
    flying: p.flying,
    boost: p.boost > 0,
    cast: !!cast,
    wave: time < waveUntil,
  });
  const selfName = $('selfName');
  const labelSizes = new WeakMap();
  const measureLabels = new ResizeObserver((entries) => {
    for (const { target, borderBoxSize } of entries) {
      const size = borderBoxSize[0];
      if (size.inlineSize) labelSizes.set(target, size);
    }
  });
  measureLabels.observe(selfName);
  function setName(tag, player) {
    const name = player?.displayName ?? '';
    if (tag.textContent !== name) tag.textContent = name;
  }
  function updateNames(players = game.players) {
    setName(selfName, game.player);
    for (const [id, item] of others)
      setName(
        item.tag,
        players.find((player) => player.id === id),
      );
  }
  function reconcile() {
    const { players, self: me } = game.snapshot;
    for (const [id, item] of others)
      if (!players.includes(id)) {
        item.model.destroy();
        measureLabels.unobserve(item.tag);
        item.tag.remove();
        others.delete(id);
      }
    const palette = game.snapshot.seats;
    self.outfit(palette.indexOf(me));
    for (const id of players) {
      if (id === me) continue;
      if (others.has(id)) {
        others.get(id).model.outfit(palette.indexOf(id));
        continue;
      }
      const tag = document.createElement('span');
      tag.className = 'peer';
      tag.dir = 'auto';
      $('labels').append(tag);
      measureLabels.observe(tag);
      const model = actor(env.village, palette.indexOf(id), env.trails);
      model.root.visible = false;
      tag.hidden = true;
      others.set(id, { model, tag, pose: { ...spawn(), playerId: id }, pending: null, moving: false });
      lastSent = -2;
    }
    updateNames();
  }
  function relocate() {
    lockKey = null;
    waitingStable = 0;
    lastBreath = -3;
    releaseAtGround = false;
    dragonView = 0;
    arm(false);
    Object.assign(p, spawnForSeat());
    p.y = surface(data, p.x, p.z);
    cast = null;
    previousNote = -1;
    gardenView = 0;
    waveUntil = 0;
    setBuilding(false);
    yaw = 0.065;
    pitch = 0.157;
    zoom = 8;
    lastSent = -1;
    resetInput();
  }
  function update(old) {
    bay.change(old);
    const next = game.snapshot;
    if (next.session !== old.session || next.host !== old.host) clockOffset = 0;
    if (next.connected && (!old.connected || next.host !== old.host)) lastSent = -2;
    if (next.session !== old.session || next.version !== old.version) {
      const value = valid(next.data) && countyValid(next.data) ? next.data : empty();
      if (value.lights.length > data.lights.length) {
        chime(930);
        say(value.lights.length === 3 ? 'All shrines lit · Look to the sky!' : 'Shrine awakened ✦');
      }
      if (next.session === old.session && value.ducks?.includes(me()) && !data.ducks?.includes(me())) {
        chime(714);
        say('A new friend! Walk to the nest by the boathouse.', 4700);
      }
      const homeCount = (d) => d.ducks?.filter((v) => v === 1).length ?? 0;
      if (homeCount(value) > homeCount(data)) {
        chime(882);
        say(
          homeCount(value) === 3
            ? 'The whole family is home!'
            : 'Duckling reunited · ' + homeCount(value) + ' / 3',
        );
      }
      const sameWorld = next.session === old.session;
      sky.rebuild(value, sameWorld);
      if (sameWorld) {
        const grew = (k) => (value[k]?.length ?? 0) > (data[k]?.length ?? 0);
        if (grew('sigils')) {
          const sigil = value.sigils.at(-1),
            s = shrines[sigil];
          if (s) {
            sky.burst(s.x, s.y + 2, s.z, 72, s.dragon + 1);
            const reward = ['Forge lit', 'Ice bridge raised', 'Updraft awakened'][s.dragon];
            say(
              value.sigils.length === 6
                ? 'Aurora awakened · Faster flight for everyone'
                : reward + ' · ' + value.sigils.length + ' / 6',
              2100,
            );
            chime(694);
          }
        }
        if (grew('fed')) {
          say('New friend · ' + value.fed.length + ' / ' + animals.length + ' fed');
          chime(825);
        }
        if (grew('stamps')) {
          say(
            value.stamps.length === gates.length
              ? 'Coast explored!'
              : 'Arch · ' + value.stamps.length + ' / ' + gates.length,
          );
          chime(745);
        }
        if (grew('tricks')) {
          say('Air time · ' + value.tricks.length + ' / 3 jumps');
          chime(956);
        }
        if (grew('targets')) {
          say(
            value.targets.length === targets.length
              ? 'All targets down!'
              : 'Target · ' + value.targets.length + ' / 5',
            1040,
          );
        }
        if (grew('rings')) {
          say(
            value.rings.length === rings.length
              ? 'Sky trail complete!'
              : 'Wind rings · ' + value.rings.length + ' / ' + rings.length,
          );
          chime(470 + value.rings.length * 31);
        }
        if (grew('chests')) {
          chime(830);
          say(
            value.chests.length === 3
              ? 'All three sky treasures found!'
              : 'Sky treasure · ' + value.chests.length + ' / 3',
          );
        }
        if (grew('popped')) {
          chime(515 + value.popped.length * 32);
          if (value.popped.length === balloons.length) say('All balloons burst!');
        }
        if ((value.beat ?? 0) !== (data.beat ?? 0)) {
          const tune = tones[nextPad(data)];
          chime(tune);
          if (value.beat === 0) say('Song complete! Step on the next light for a new tune.');
        }
      }
      const oldMount = homeDragon();
      const prevHealth = onDragon(p) ? health(data, me(), p.dragon, roomTime()) : 100;
      data = value;
      if (sameWorld) {
        const newMount = homeDragon();
        if (newMount && onDragon(p) && p.dragon === newMount.dragon && !p.downed) {
          waitingStable = 0;
          getOff();
        } else if (!newMount && canRide(p, oldMount)) {
          waitingStable = 0;
          mountDragon(oldMount);
        }
        if (onDragon(p)) {
          const hp = health(data, me(), p.dragon, roomTime());
          if (hp < prevHealth) {
            lastDamaged = time;
            chime(98);
            sky.burst(p.x, p.y + 2, p.z, 42, 3);
          }
          if (!hp && !p.downed) {
            p.downed = true;
            p.landing = true;
            p.boost = 0;
            p.wingSpeed = 0;
            releaseAtGround = true;
            lockKey = null;
            lastSent = -2;
            resetInput();
            say(dragons[p.dragon].name + ' down · Gliding to safety', 1600);
          }
        }
      }
      env.rebuild(data);
      $('tray').setAttribute('aria-label', data.blocks.length + ' / 330 objects placed');
      if (next.session !== old.session) {
        cooldowns.clear();
        castsAt.clear();
        north.clear();
        relocate();
        $('guide').hidden = true;
      }
    }
    fleet = fleetFor(data);
    const changed = fleet.some((car, i) => car !== (data.fleet ?? garage)[i]);
    // A room seeded from solo play inherits its creator's parked dragon.
    // Preserve reserved seats across reconnects and release abandoned ropes.
    const reassign = data.parked?.some(([owner]) => !next.seats.includes(owner));
    if ((changed || reassign) && isHost() && next.connected && next.online) {
      const removed = fleet;
      const current = data.fleet;
      const session = next.session;
      queue = queue
        .then(() => {
          if (session !== game.snapshot.session || !isHost() || !game.snapshot.connected) return;
          let fresh = data;
          if (changed && data.fleet === current) fresh = { ...fresh, fleet: removed };
          if (reassign && data.parked) {
            const parked = [];
            for (const row of data.parked) {
              if (game.snapshot.seats.includes(row[0])) parked.push(row);
              else if (row[0] === 'solo' && !homeDragon()) parked.push([me(), ...row.slice(1)]);
            }
            if (parked.some((r, i) => r !== data.parked[i]) || parked.length !== data.parked.length)
              fresh = { ...fresh, parked };
          }
          if (fresh !== data) return keep(fresh);
        })
        .catch(() => {});
    }
    reconcile();
    syncSeats();
    if (!$('guide').hidden) map(p, data, others, flock(data, team()), lookup, isHost(), me());
    if (!next.connected) resetInput();
  }
  // While a save is in flight, group the next shots by player. Resolve
  // them against one shared snapshot and send at most one score save.
  let pendingShots;
  // Events and saves of the host share one room budget (20 a second, burst of 2, the rest is refused).
  // Space them out, and try a refused save again while it still fits the world it was made from.
  let wireAt = 0;
  function paced(send) {
    const now = performance.now(),
      wait = Math.max(0, wireAt - now);
    wireAt = Math.max(now, wireAt) + 70;
    return wait ? new Promise((done) => setTimeout(done, wait)).then(send) : send();
  }
  async function keep(state) {
    const base = data,
      session = game.snapshot.session;
    for (let tries = 0; ; tries++) {
      try {
        return await paced(() => {
          if (game.snapshot.session !== session || !isHost() || !game.snapshot.connected)
            throw new Error('Island session changed');
          return game.save(state);
        });
      } catch (error) {
        const stale =
          data !== base || game.snapshot.session !== session || !isHost() || !game.snapshot.connected;
        if (tries >= 4 || stale) throw error;
        await new Promise((done) => setTimeout(done, 180 + tries * 160));
      }
    }
  }
  function submit(cmd, position, from) {
    const session = game.snapshot.session;
    let batch;
    if (cmd?.kind === 'spray') {
      const now = performance.now();
      if (now - (cooldowns.get(from) ?? -Infinity) < 275) return;
      cooldowns.set(from, now);
      if (pendingShots?.session === session) {
        pendingShots.shots.set(from, { position, aim: cmd.aim });
        return;
      }
      batch = pendingShots = { session, shots: new Map([[from, { position, aim: cmd.aim }]]) };
    } else pendingShots = null;
    queue = queue
      .then(async () => {
        if (batch === pendingShots) pendingShots = null;
        if (game.snapshot.session !== session || !isHost() || !game.snapshot.connected) return;
        if (batch) {
          let state = data;
          const hits = [];
          for (const [id, shot] of batch.shots) {
            if (seat(fleet, id) >= 0) continue;
            const hit = spray(state, shot.position, shot.aim, id, team(), latest);
            if (!hit) continue;
            splashFX(hit);
            hits.push(hit);
            state = scoreSplash(state, hit, team()) ?? state;
          }
          // One message for all splashes of this batch, not one for each.
          if (hits.length && game.snapshot.online)
            paced(() => game.emit(hits.length === 1 ? hits[0] : { kind: 'waters', hits })).catch(() => {});
          if (state !== data) await keep(state);
          return;
        }
        let next;
        const kind = cmd?.kind;
        if (!team().includes(from)) return;
        if (kind === 'breath') {
          if (seat(fleet, from) >= 0) return;
          const now = performance.now();
          if (now - (castsAt.get(from) ?? -Infinity) < 980) return;
          const result = castAt(
            data,
            position,
            cmd.angle,
            cmd.tilt,
            from,
            team(),
            roster(),
            latest,
            Date.now(),
          );
          if (!result) return;
          castsAt.set(from, now);
          const { hit } = result;
          next = result.next;
          impact(hit);
          if (game.snapshot.online) paced(() => game.emit(hit)).catch(() => {});
        } else if (['mount', 'settle', 'hitch'].includes(kind)) {
          if (seat(fleet, from) >= 0) return;
          next = stableAction(data, kind, position, from, roster(), Date.now());
        } else if (kind === 'resetShrines' && data.sigils?.length === 6) next = { ...data, sigils: [] };
        else if (kind === 'skyTime' && from === me()) next = { ...data, night: !data.night };
        else if (
          [
            'board',
            'customize',
            'park',
            'feed',
            'stamp',
            'trick',
            'replayDrive',
            'replayJumps',
            'replayTrail',
            'refillRange',
          ].includes(kind)
        ) {
          next = driveAction(data, cmd, position, from, team(), latest);
        } else if (seat(fleet, from) < 0) next = apply(data, cmd, position, from, team());
        if (next) await keep(next);
      })
      .catch(() => say('World changed. Try that action again.'));
  }
  function perform(cmd) {
    if (!game.snapshot.connected) return say('Reconnecting…');
    if (isHost()) submit(cmd, pose(), me());
    else
      game
        .emit({ kind: 'act', cmd, pose: pose() }, game.snapshot.host)
        .catch(() => say('Action interrupted. Try again.'));
  }
  function receive(from, msg) {
    const peer = others.get(from);
    if (!peer || !msg?.pose) return;
    if (
      msg.pose.vehicle >= 0 &&
      fleet[msg.pose.vehicle]?.driver !== from &&
      fleet[msg.pose.vehicle]?.rider !== from
    )
      return;
    if (msg.kind === 'act') {
      if (isHost() && validPose(msg.pose)) submit(msg.cmd, msg.pose, from);
      return;
    }
    if (msg.kind === 'drive') {
      if (fleet[msg.pose.vehicle]?.driver === from) acceptDrive(peer, msg.pose, time);
      return;
    }
    if (msg.kind === 'move' && acceptMotion(peer, msg.pose, time)) {
      peer.ride = null;
      peer.model.root.visible = true;
    }
  }
  let lastAnchor,
    anchorAt = 0,
    confirmAt = Infinity;
  function motion(x, y, z, dt, active) {
    const s = game.snapshot;
    if (!s.online || !s.connected || others.size === 0) return;
    const hz = s.rates ? Math.min(24, s.rates.playerHz, s.rates.roomHz / s.players.length) : 1000 / 82;
    const interval = 1 / hz;
    const force = lastSent < 0;
    if (!force && time - lastSent < interval) return;
    // Carry fractional render time without catching up after a long pause.
    lastSent = time - lastSent < 1.5 * interval ? lastSent + interval : time;
    const passenger = inCar() && !driving;
    // Only the driver transmits motion. A passenger confirms their seat once.
    if (passenger && !force && lastAnchor?.vehicle === slot() && time < confirmAt) return;
    const q = driving
      ? driveSample(p, time, controls, active)
      : movement(p, x, y, z, dt, !!cast, time < waveUntil);
    if (passenger) q.vx = q.vy = q.vz = q.speed = 0;
    let changed = force;
    if (!changed) {
      if (driving) changed = needsDrive(lastAnchor, q, dt);
      else if (passenger) changed = lastAnchor?.vehicle !== q.vehicle;
      else changed = needsCorrection(lastAnchor, q, time - anchorAt);
    }
    if (!changed && time < confirmAt) return;
    const kind = driving ? 'drive' : 'move';
    const accepted = game.sync ? game.sync(kind, q) : game.signal({ kind, pose: { ...q, walk: 0 } });
    if (!accepted) return;
    // Repeat the final stop once in case the original was skipped, then go silent.
    confirmAt = changed && !(driving ? q.moving : inMotion(q)) ? time + 0.25 : Infinity;
    lastAnchor = q;
    anchorAt = time;
  }
  function advancePeers(dt) {
    for (const peer of others.values()) {
      peer.moving = peer.ride ? advanceDrive(peer, dt, data) : advanceMotion(peer, time, dt);
    }
    if (inCar() && !driving) {
      const owner = lookup(fleet[slot()]?.driver);
      if (owner?.vehicle === slot()) followCar(p, owner);
    }
  }
  // Attach remote riders after the local simulation too. This keeps both
  // occupants, the car and the camera on the same display frame.
  function attachRiders() {
    for (const car of fleet) {
      if (!car.rider || car.rider === me()) continue;
      const rider = others.get(car.rider),
        owner = lookup(car.driver);
      if (!rider?.pending || !owner || fleet[owner.vehicle] !== car) continue;
      followCar(rider.pose, owner);
    }
  }
  function setBuilding(active) {
    if (active && (inCar() || onDragon(p) || p.z < -195)) return;
    if (active) arm(false);
    if (active && (p.flying || onIsle(p))) return say('Land on the main island to build');

    building = active;
    cast = null;
    $('tray').hidden = !active;
    $('hint').hidden = true;
    $('build').classList.toggle('active', active);
    for (const node of document.querySelectorAll('[data-type]'))
      node.classList.toggle('active', Number(node.dataset.type) === type);
    if (active) say(materials[type] + ' · Drag to aim', 1350);
  }
  function build(remove = false) {
    const s = spot();
    if (remove && !s.top) return say('Aim at a block you placed');
    if (!remove && !s.allowed) return say('Move to an open tile');
    if (!remove && data.blocks.length >= 330) return say('Building limit reached · Remove a block');
    perform({ kind: remove ? 'remove' : 'add', x: s.x, z: s.z, height: s.height, yaw, type });
    chime(remove ? 206 : 332);
  }
  function fly() {
    if (!game.snapshot.connected || inCar()) return;
    if (onDragon(p)) {
      if (p.downed) return;
      releaseAtGround = false;
      flap(p);
      lastSent = -2;
      if (p.landing) setAutoRun(false);
      return;
    }
    arm(false);
    if (p.flying) {
      fold(p);
      chime(358);
    } else {
      setBuilding(false);
      takeOff(p);
      p.yaw = yaw;
      sky.burst(p.x, p.y + 1, p.z, 36, 3);
      chime(650);
    }
    jump = hold = descend = false;
    lastSent = -1;
  }
  function pop(id) {
    if (time - lastShot < 0.23) return;
    lastShot = time;
    perform({ kind: 'pop', id });
  }
  function destination(key, id) {
    if (p.downed || time < waitingStable) return;
    if (inCar()) return say('Exit your car before traveling');
    let target,
      armOnArrival = false,
      angle = 0;
    const next = (list, ids) => list.findIndex((v, i) => !ids?.includes(i));
    const roost = dragons.find((d) => d.key === key);
    const mount = homeDragon();
    if (mount && (key === 'parked' || dragons[mount.dragon] === roost)) {
      target = [mount.x, mount.y, mount.z + 4.4];
      angle = 0;
      const h = Math.max(0.04, footing(data, target[0], target[2], mount.y));
      if (abs(h - mount.y) < 3 && !blocked(target[0], target[2], h, 0.35, null, data)) target[1] = h;
      else target = [mount.x, Math.max(0.04, mount.y), mount.z];
    } else if (roost) {
      target = [roost.x, roost.y, roost.z + 7.26];
    } else if (key === 'cars' || key === 'jumps') {
      const start = garage[key === 'jumps' ? 3 : 1];
      let i = -1,
        distance = Infinity;
      fleet.forEach((car, index) => {
        const d = hypot(car.x - start.x, car.z - start.z);
        if (!car.driver && d < distance) {
          i = index;
          distance = d;
        }
      });
      if (i < 0) return say('All cars are in use · Join a friend');
      const car = fleet[i];
      if (key === 'jumps' && data.tricks?.length === jumps.length) perform({ kind: 'replayJumps' });
      if (key === 'cars' && data.stamps?.length === gates.length) perform({ kind: 'replayDrive' });
      angle = car.yaw;
      target = [
        car.x - 2.04 * sin(angle) - 1.9 * cos(angle),
        0,
        car.z + 2.04 * cos(angle) - 1.9 * sin(angle),
      ];
    } else if (key === 'splash') {
      const offset = Math.max(0, game.snapshot.seats.indexOf(game.snapshot.self));
      angle = offset % 2 ? Math.PI : 0;
      target = [arena.x + [0, 4, -4, 7][Math.floor(offset / 2) % 4], 0, arena.z + (offset % 2 ? -1 : 7)];
      armOnArrival = true;
      if (data.targets?.length === targets.length) perform({ kind: 'refillRange' });
    } else if (key === 'pets') {
      if (data.fed?.length === animals.length) perform({ kind: 'replayTrail' });
      const v = animals[Math.max(0, next(animals, data.fed))];
      target = [v.x, 0, v.z + 3.46];
    } else if (key === 'rings') {
      let i = next(rings, data.rings);
      if (i < 0) {
        perform({ kind: 'restartRings' });
        i = 0;
      }
      const start = ringStart(i);
      target = [start.x, start.y, start.z];
      angle = start.yaw;
    } else if (key === 'shrine') {
      const findGem = data.picked.length - 3 * data.lights.length < 3;
      const list = findGem ? shards : beacons;
      const i = next(list, findGem ? data.picked : data.lights);
      const [x, z] = list[Math.max(0, i)];
      target = [x, 0, z + 1.91];
    } else if (key === 'duck') {
      const owners = flock(data, team());
      const [x, z] = owners.includes(me()) ? nest : (ducklings[owners.indexOf(0)] ?? nest);
      target = [x, 0, z + 1.4];
    } else if (key === 'fish') target = [8.5, 0, 5];
    else if (key === 'spring') target = [flowers[0][0], 0, flowers[0][1] + 2.1];
    else if (key === 'home') target = null;
    else {
      const index =
        key === 'chests'
          ? Math.max(0, next(isles, data.chests))
          : key === 'chimes'
            ? 0
            : key === 'range'
              ? 2
              : id;
      const island = isles[index];
      if (!island) return;

      target = [island.x, island.y, island.z + (key === 'chests' ? -3.36 : 2.17)];
    }
    if (!$('guide').hidden) journal();
    relocate();
    previousNote = -1;
    $('message').hidden = true;
    if (target) {
      const [x, y, z] = target;
      Object.assign(p, { x, z, y: y || Math.max(-0.36, surface(data, x, z)), yaw: angle });
      yaw = angle;
      if (key === 'rings') {
        p.flying = true;
        p.flightHeight = p.y;
        p.grounded = false;
      }
      if (armOnArrival) {
        arm(true);
        pitch = 0.225;
      }
      if (key === 'cars' || key === 'jumps') pitch = 0.32;
      if (key === 'pets') pitch = 0.26;
      if (key === 'range') pitch = 0.01;
      if (roost) {
        pitch = 0.16;
        zoom = innerWidth < innerHeight ? 15.9 : 8.45;
      }
      if (key === 'chimes') pitch = 1.04;
      if (key === 'spring') pitch = 0.36;
      if (key === 'chests') pitch = 0.51;
    }
    if (key === 'range' && data.popped?.length === balloons.length) perform({ kind: 'refill' });
    flightView = Number(p.flying);
    camDist = p.flying ? 12 : zoom;
    gardenView = key === 'chimes' ? 1 : 0;
    lastSent = -2;
    chime(574);
    if (!roost) sky.burst(p.x, p.y + 1, p.z, 40, 4);
  }
  function use() {
    if (inCar()) return vehicle();
    if (onDragon(p)) return exhale();
    if (p.armed) return shoot();
    if (!building && canRide(p, homeDragon())) return stable('mount');
    if (!building && atNest(p) >= 0) return mountDragon();
    if (building) return build();
    if (p.flying) {
      if (dash(p)) {
        chime(563);
        lastSent = -1;
      }
      return;
    }
    const near = nearby();
    if (near.kind === 'portal') return destination('isle', (isles.indexOf(onIsle(p)) + 1) % isles.length);
    if (near.kind === 'wave' && onIsle(p) === isles[2]) {
      const aim = sky.target(p, camera);
      if (aim >= 0) return pop(aim);
    }
    if (!cast && atBalloon(p)) return enterRoyale();
    if (!cast && byFerry(p)) return bay.enter(true);
    if (cast) {
      const result = cast;
      cast = null;
      if (result.phase >= 0.37 && result.phase <= 0.63) {
        chime(790);
        say('Caught a ' + fish[result.id] + '!');
        perform({ kind: 'catch', id: result.id });
      } else say('It slipped away. Try again!');
      return;
    }
    const a = near;
    const animal = nearbyAnimal(p);
    if (animal >= 0 && !data.fed?.includes(animal)) return perform({ kind: 'feed', id: animal });
    if (a.kind === 'wave' && nearCar(fleet, p, latest) >= 0) return vehicle();
    if (a.kind === 'wave') {
      waveUntil = time + 1.5;
      lastSent = -1;
      chime(454);
      return;
    }
    if (a.kind === 'cast') {
      cast = { start: time, phase: 0, id: Math.floor(Math.random() * 3) };
      chime(336);
      lastSent = -1;
      return;
    }
    if (a.kind === 'light' && data.picked.length - data.lights.length * 3 < 3)
      return say('Gather three shards to light this shrine');
    perform(a);
    if (a.kind === 'gem') {
      say('Sun shard · Bring three to a shrine');
      chime(746);
    }
  }
  let requestedAt = -10;
  function enterRoyale() {
    if (!game.snapshot.connected) return say('Reconnecting…');
    if (!$('guide').hidden) journal();
    if (!isHost()) {
      if (time - requestedAt < 5) return say('Waiting for the host');
      requestedAt = time;
      game.emit({ kind: 'battleRequest' }, game.snapshot.host).catch(() => say('Could not reach the host'));
      return say('Asked the host to open Battle Royale');
    }
    resetInput();
    openBattle();
  }
  // The host serializes permanent hunt rewards with normal island actions.
  // Never apply an old room's result after a leave or a solo reset.
  function unlock(mask) {
    const session = game.snapshot.session;
    queue = queue
      .then(async () => {
        if (session !== game.snapshot.session || !isHost() || !game.snapshot.connected) return;
        const bonds = (data.bonds || 0) | (mask & 7);
        if (bonds !== data.bonds) await keep({ ...data, bonds });
      })
      .catch(() => say('Could not save your dragon bond. Check the connection.'));
  }
  for (const node of root.querySelectorAll('[data-call]')) {
    node.onclick = () => {
      const id = Number(node.dataset.call);
      if (!(data.bonds & (1 << id))) return;
      journal();
      if (onDragon(p) || inCar() || !p.grounded || p.flying)
        return say('Stand on the ground to call a dragon');
      if (homeDragon()?.dragon === id) return destination('parked');
      mountDragon({ dragon: id, x: p.x, y: Math.max(p.y, 0.1), z: p.z, yaw });
    };
  }
  // A copied island can include its owner's crown. A guest has to
  // earn their own, and only the personal adapter or solo save keeps it.
  let roomCrown = null,
    wearCrown = true;
  const hasCrown = () =>
    game.snapshot.online
      ? (roomCrown !== null && roomCrown === game.snapshot.session) || !!game.hasCrown?.()
      : !!data.crown;
  function awardCrown() {
    if (hasCrown()) return false;
    wearCrown = true;
    const session = game.snapshot.session;
    if (game.snapshot.online) {
      roomCrown = session;
      game.earnCrown?.();
    } else {
      queue = queue
        .then(async () => {
          if (game.snapshot.session === session && !game.snapshot.online && !data.crown)
            await keep({ ...data, crown: true });
        })
        .catch(() => say('Could not save your crown. Check the connection.'));
    }
    return true;
  }
  function showCrown() {
    $('crown').hidden = !hasCrown();
    $('crown').setAttribute('aria-pressed', String(wearCrown));
    $('crown').lastElementChild.textContent = wearCrown ? 'Take off' : 'Wear';
  }
  $('crown').onclick = () => {
    wearCrown = !wearCrown;
    showCrown();
  };
  function journal() {
    $('guide').hidden = !$('guide').hidden;
    resetInput();
    if (!$('guide').hidden) {
      $('guide').querySelector('article').scrollTop = 0;
      showCrown();
      $('graphics').textContent =
        'Graphics · ' + (options.preset === 2 ? 'Lite' : options.label('graphics'));
      map(p, data, others, flock(data, team()), lookup, isHost(), me());
    }
  }
  function resetInput(keepCapture = false) {
    resetMotion(p);
    keys.clear();
    gas = reverse = slide = trigger = false;
    hold = jump = descend = skid = false;
    setAutoRun(false);
    if (keepCapture !== true) mouse.release();
    stickId = undefined;
    stickX = stickZ = 0;
    $('nub').style.transform = '';
  }
  $('royale').onclick = $('mapGate').onclick = enterRoyale;
  $('home').onclick = () => destination('home');
  $('weather').onclick = () => {
    if (isHost()) {
      perform({ kind: 'skyTime' });
      journal();
    }
  };
  for (const node of document.querySelectorAll('[data-travel]'))
    node.onclick = node.dataset.travel === 'battle' ? enterRoyale : () => destination(node.dataset.travel);
  $('down').onpointerdown = (e) => {
    e.preventDefault();
    $('down').setPointerCapture(e.pointerId);
    descend = true;
  };
  $('down').onlostpointercapture =
    $('down').onpointercancel =
    $('down').onpointerup =
      () => (descend = false);
  bindAction($('fly'), fly);
  bindAction($('skid'), () => (skid = true));
  // A phone can send both a touch and a synthetic click, or skip the
  // click while a second finger steers. Handle one press per pointer.
  function bindAction(button, act) {
    button.onpointerdown = (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      act();
    };
    button.onclick = (event) => {
      if (event.detail === 0 && !event.pointerType) act();
    };
  }
  $('x').onclick = journal;
  bindAction($('journal'), journal);
  bindAction($('build'), () => setBuilding(!building));
  bindAction($('remove'), () => build(true));
  bindAction($('use'), () => {
    const riding = onDragon(p);
    use();
    trigger = p.armed || riding;
  });
  $('use').onpointerup =
    $('use').onpointercancel =
    $('use').onlostpointercapture =
      () => {
        trigger = false;
      };
  for (const node of document.querySelectorAll('[data-type]')) {
    bindAction(node, () => {
      type = Number(node.dataset.type);
      setBuilding(true);
    });
  }
  addEventListener('keydown', (e) => {
    if (!focused || e.ctrlKey || e.metaKey || e.altKey) return;
    if (['Space', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (bay.active) return bay.key(e);
    if (e.code === 'KeyI') return bay.enter();
    if (e.code === 'KeyM') return journal();
    if (e.code === 'KeyP' && !onDragon(p)) return enterRoyale();
    if (!$('guide').hidden) {
      if (e.code === 'Escape') journal();
      return;
    }
    if (e.code === 'KeyT') return goNorth();
    if (onDragon(p)) {
      if (e.code === 'KeyP') return releaseDragon(true);
      if (e.code === 'KeyY') return selectTarget();
      if (e.code === 'KeyB') return burst();
      if (e.code === 'KeyX') return releaseDragon();
    }
    if (e.code === 'KeyV') return vehicle();
    if (e.code === 'KeyG') return driver() ? bay.garage() : equip();
    if (e.code === 'KeyZ' && onDragon(p)) return dragonCamera();
    if (e.code === 'KeyZ' && inCar()) return changeView();
    if (e.code === 'KeyC') return mouse.toggle();
    if (e.code === 'KeyR') return setAutoRun(!autoRun && game.snapshot.connected);
    if (autoRun && /^(Key[WASD]|Arrow)/.test(e.code)) setAutoRun(false);
    keys.add(e.code);
    if (e.code === 'Space') {
      hold = true;
      jump = !inCar();
      chime(296);
    }
    if (e.code === 'KeyQ' && !p.flying && !inCar() && !onDragon(p)) skid = true;
    if (e.code === 'KeyF') fly();
    if (e.code === 'KeyB') setBuilding(!building);
    if (e.code === 'KeyE') use();
    if (e.code === 'KeyX' && building) build(true);
    if (e.code === 'KeyH') $('hud').hidden = !$('hud').hidden;
    if (e.code === 'Escape') {
      mouse.release();
      arm(false);
      setAutoRun(false);
      setBuilding(false);
      $('hud').hidden = false;
    }
    if (/^Digit[1-4]$/.test(e.code)) {
      type = Number(e.code.slice(-1)) - 1;
      setBuilding(true);
    }
  });
  addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (e.code === 'Space') hold = false;
  });
  addEventListener('blur', resetInput);
  addEventListener('resize', resetInput);
  $('jump').onpointerdown = (e) => {
    e.preventDefault();
    $('jump').setPointerCapture(e.pointerId);
    hold = jump = true;
    chime(297);
  };
  $('jump').onlostpointercapture = $('jump').onpointerup = $('jump').onpointercancel = () => (hold = false);
  function steer(e) {
    if (e.pointerId !== stickId) return;
    const r = $('stick').getBoundingClientRect(),
      radius = r.width * 0.335;
    const x = e.clientX - r.left - r.width / 2,
      z = e.clientY - r.top - r.height / 2;
    const d = Math.max(radius, hypot(x, z));
    stickX = x / d;
    stickZ = z / d;
    $('nub').style.transform = 'translate(' + stickX * radius + 'px,' + stickZ * radius + 'px)';
  }
  $('stick').onpointerdown = (e) => {
    setAutoRun(false);
    if (stickId !== undefined) return;
    stickId = e.pointerId;
    $('stick').setPointerCapture(stickId);
    steer(e);
  };
  $('stick').onpointermove = steer;
  $('stick').onlostpointercapture =
    $('stick').onpointerup =
    $('stick').onpointercancel =
      (e) => {
        if (stickId !== e.pointerId) return;
        stickId = undefined;
        stickX = stickZ = 0;
        $('nub').style.transform = '';
      };
  function setAutoRun(enabled) {
    autoRun = enabled && (!inCar() || driver());
    $('cruise').setAttribute('aria-pressed', String(autoRun && inCar()));
    $('running').hidden = !autoRun || inCar();
  }
  const mouse = cameraInput(canvas, {
    say,
    active: () => focused && !bay.active && $('guide').hidden && game.snapshot.connected,
    turn(dx, dy, touch) {
      lastLook = time;
      if (Math.abs(dx) + Math.abs(dy) > 1.5) lockKey = null;
      yaw += dx * (touch ? 0.008 : 0.005) * lookX;
      pitch = clamp(pitch + dy * 0.005 * lookY, -0.87, 1.19);
    },
    touchTarget(x, y) {
      if (onDragon(p)) {
        exhale(x, y);
        return true;
      }
      if (p.armed) {
        shoot(x, y);
        return true;
      }
      if (building || inCar()) return false;
      const id = sky.target(p, camera, x, y, true);
      if (id < 0) return false;
      pop(id);
      return true;
    },
    change(locked) {
      $('reticle').hidden = $('captured').hidden = !locked;
      if (locked && !p.flying) $('hint').hidden = true;
      if (!locked) setAutoRun(false);
    },
  });
  canvas.onwheel = (e) => {
    e.preventDefault();
    if (bay.active) return;
    zoom = clamp(zoom + e.deltaY * 0.006, 4.2, 12);
  };

  let sprintView = 0,
    slideView = 0,
    cameraLift = 0;
  function aim(dt) {
    const portrait = innerWidth < innerHeight;
    // Lift the build camera over the player's shoulder so the target tile stays visible.
    buildView += ((building ? 1 : 0) - buildView) * (1 - Math.exp(-dt * 12));
    const rise = building ? Math.min(3.2, spot().height * 0.52) : 0;
    // Give airborne players room to look up without taking the lens below the ground.
    const clearance = p.y - Math.max(-0.36, footing(data, p.x, p.z, p.y));
    pitch = Math.max(pitch, -0.25 - 0.62 * clamp(clearance / 4, 0, 1));
    viewDrive += (Number(inCar()) - viewDrive) * (1 - Math.exp(-dt * 9));
    overhead += (Number(inCar() && scenic) - overhead) * (1 - Math.exp(-dt * 6));
    shoulder += (Number(p.armed) - shoulder) * (1 - Math.exp(-dt * 13));
    // Follow small changes in ground elevation with a short spring. Big
    // displacements such as fast travel snap so they never drag the camera.
    const ease = 1 - Math.exp(-dt * 9);
    sprintView += (Number(p.sprinting && !building && !p.armed) - sprintView) * ease;
    slideView += (Number(!!p.sliding) - slideView) * ease;
    const followFloor = p.grounded && !inCar() && !onDragon(p) && !building;
    if (!followFloor || Math.abs(cameraLift - p.y) > 0.6 || !dt) cameraLift = p.y;
    else cameraLift += (p.y - cameraLift) * (1 - Math.exp(-dt * 20));
    const tilt = pitch + (1.08 - pitch) * buildView + (0.84 - pitch) * overhead;
    dragonView += (Number(onDragon(p)) - dragonView) * (1 - Math.exp(-dt * 5.8));
    const follow = cinematic
      ? portrait
        ? 0.68
        : 1.16
      : lockKey
        ? portrait
          ? 0.286
          : 0.48
        : portrait
          ? 0.153
          : 0.247;
    dragonAngle += (follow - dragonAngle) * (1 - Math.exp(-dt * 5.2));
    const orbit = yaw - dragonAngle * dragonView;
    const advance = overhead * 5.4 + dragonView * (cinematic ? 4.3 : 1.55);
    const offset = shoulder * (portrait ? 1.32 : 1.84);
    const q = new T.Vector3(
      p.x + sin(yaw) * (1.12 * buildView + advance) + cos(yaw) * offset,
      cameraLift +
        1.23 -
        slideView * 0.39 +
        rise * buildView +
        0.71 * viewDrive +
        0.32 * shoulder +
        dragonView * 3.1,
      p.z - cos(yaw) * (1.12 * buildView + advance) + sin(yaw) * offset,
    );
    // Frame the whole musical puzzle while the player moves among the pads.
    const deck = onIsle(p);
    const garden = deck === isles[0] && !p.flying ? clamp((tilt - 0.55) * 3, 0, 1) : 0;
    gardenView += (garden - gardenView) * (1 - Math.exp(-dt * 6));
    q.x += (isles[0].x - p.x) * gardenView * 0.82;
    q.z += (isles[0].z + 1 - p.z) * gardenView * 0.82;
    const v = new T.Vector3(-sin(orbit) * cos(tilt), sin(tilt), cos(orbit) * cos(tilt));
    flightView += (Number(p.flying) - flightView) * (1 - Math.exp(-dt * 5));
    let wanted = zoom + flightView * (portrait ? 6.6 : 4.7);
    wanted +=
      viewDrive * ((portrait ? 4.7 : 1.55) + Math.abs(p.speed) * 0.059) +
      overhead * (portrait ? 17 : 23) -
      shoulder * 0.48;
    wanted += gardenView * (portrait ? 11 : 4);
    wanted +=
      dragonView *
      ((portrait ? 33 : 19.97) + (cinematic ? 1.36 : 0) - (8 + flightView * (portrait ? 6.6 : 4.7)));
    if (portrait && deck === isles[2] && !p.flying) wanted += 9 * clamp((0.48 - tilt) * 3, 0, 1);
    // Check the whole camera ray, including hills and the player's own builds.
    for (let d = 1.15; d < wanted; d += 0.35) {
      const x = q.x + v.x * d,
        z = q.z + v.z * d,
        y = q.y + v.y * d;
      if (
        y < footing(data, x, z, p.y) + 0.4 ||
        (overhead < 0.38 && blocked(x, z, y, p.z < -195 ? 0.54 : 0.13, null, data))
      ) {
        wanted = Math.max(2.35, d - 0.25);
        break;
      }
    }
    camDist = Math.min(wanted, camDist + (wanted - camDist) * (1 - Math.exp(-dt * 8)));
    camera.position.copy(q).addScaledVector(v, camDist);
    camera.lookAt(
      q.x - cos(yaw) * offset * 0.46,
      q.y + Math.min(0.74, camDist * 0.09) * (1 - buildView),
      q.z - sin(yaw) * offset * 0.46,
    );
    const aspect = innerWidth / innerHeight;
    camera.fov = (portrait ? 63 : 55) + Math.max(0, 5 - camDist) * 7 + flightView * (p.boost > 0 ? 14 : 7);
    camera.fov += sprintView * 5 + slideView * 3 + viewDrive * (3 + Math.abs(p.speed) * 0.25);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const ratio = pixelScale(options.preset, quality, innerWidth, innerHeight, devicePixelRatio, 2200000);
    const w = Math.round(innerWidth * ratio),
      h = Math.round(innerHeight * ratio);
    if (w !== canvas.width || h !== canvas.height) renderer.setSize(w, h, false);
    env.paint.uniforms.viewport.value.set(w, h);
    env.paint.uniforms.pixelScale.value = h / (2 * Math.tan((camera.fov * Math.PI) / 360));
  }
  const firePoint = new T.Vector3();
  function targetFlight() {
    const ring = $('reticle');
    ring.hidden = p.downed || (!mouse.locked() && !onDragon(p));
    if (!onDragon(p) || p.downed) {
      if (ring.style.left) {
        ring.style.left = ring.style.top = '';
        delete ring.dataset.focus;
      }
      return;
    }
    const sustained = trigger || keys.has('KeyE');
    const { angle, tilt } = direction();
    const hit = breath(data, p, angle, tilt, rivals(), roomTime());
    if (!hit) return;
    let end = hit.end;
    if (sustained) {
      p.yaw = angle;
      end = north.aim(me(), hit, time) ?? end;
    }
    firePoint.fromArray(end).project(camera);
    ring.hidden = firePoint.z > 1 || firePoint.z < 0 || abs(firePoint.x) > 1 || abs(firePoint.y) > 1;
    ring.style.left = clamp((firePoint.x + 1) * 50, 2, 98) + '%';
    ring.style.top = clamp((1 - firePoint.y) * 50, 3, 97) + '%';
    const focus =
      time - lastHit < 0.52
        ? 'hit'
        : hit.victim
          ? 'rival'
          : hit.mark >= 0
            ? 'shrine'
            : hit.prop !== null
              ? 'tree'
              : 'free';
    if (ring.dataset.focus !== focus) ring.dataset.focus = focus;
  }
  const labelPoint = new T.Vector3();
  const placedLabels = [];
  function placeName(tag, pose) {
    const pt = labelPoint.set(pose.x, pose.y + (onDragon(pose) ? 6.2 : 2.92), pose.z).project(camera);
    tag.hidden = !tag.firstChild || pt.z > 1 || pt.z < 0 || abs(pt.x) > 0.95 || abs(pt.y) > 0.94;
    if (tag.hidden) return;
    const size = labelSizes.get(tag);
    const half = (size?.inlineSize ?? 96) / 2;
    const height = size?.blockSize ?? 27;
    const x = clamp((pt.x + 1) * innerWidth * 0.5, half + 6, innerWidth - half - 6);
    let y = (1 - pt.y) * innerHeight * 0.5;
    let hit;
    while (
      (hit = placedLabels.find(
        (other) => abs(x - other.x) < half + other.half + 3 && y > other.top && y - height < other.bottom,
      ))
    )
      y = hit.top;
    placedLabels.push({ x, half, top: y - height - 3, bottom: y + 3 });
    tag.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-100%)';
  }
  function present(dt, moving) {
    if (lockKey && onDragon(p) && !p.downed) {
      const dir = direction();
      const f = 1 - Math.exp(-dt * 12);
      yaw += deltaAngle(dir.angle, yaw) * f;
      pitch += (clamp(dir.tilt + 0.14, -0.87, 1.19) - pitch) * f;
    }
    aim(dt);
    night += (Number(!!data.night) - night) * (1 - Math.exp(-dt * 1.6));
    env.paint.uniforms.night.value = night;
    env.paint.uniforms.lamps.value.set(p.x, p.z, inCar() ? sin(p.yaw) : 0, inCar() ? -cos(p.yaw) : 0);
    sunlight(night);
    env.update(p, time, camera, building ? spot() : null, quality < 0.85);
    floatBalloon(p, time);
    launch(p, time);
    env.paint.enamel.color.setRGB(1 - night * 0.59, 1 - night * 0.52, 1 - night * 0.32);
    country(p, time, data, quality < 0.85);
    drops.update(dt, p);
    sky.update(p, time, dt);
    env.wildlife(time, dt, flock(data, team()), lookup, data);
    p.playerId = me();
    p.wave = waveUntil > time;
    p.cast = !!cast;
    self.update(p, footing(data, p.x, p.z, p.y), time, moving);
    placedLabels.length = 0;
    placeName(selfName, p);
    for (const { model, tag, pose: r, pending, moving: walking } of others.values()) {
      if (!pending) continue;
      if (bay.away(r.playerId)) {
        model.root.visible = false;
        tag.hidden = true;
        continue;
      }
      const hp = onDragon(r) ? health(data, r.playerId, r.dragon, roomTime()) : null;
      r.downed = hp === 0;
      if (hp !== null) {
        if (tag.dataset.hp !== String(hp)) {
          tag.dataset.hp = String(hp);
          tag.style.setProperty('--hp', hp + '%');
          tag.dataset.low = String(hp < 41);
        }
      } else if (tag.dataset.hp !== undefined) delete tag.dataset.hp;
      model.update(r, footing(data, r.x, r.z, r.y), time, walking);
      placeName(tag, r);
    }
    targetFlight();
    north.update(p, self, others, data, time, dt, roomTime(), roster());
    fleet.forEach((car, i) => autos[i](carAt(car, i, lookup), p, dt, car.skin));
    const qty = String(data.picked.length - 3 * data.lights.length);
    if ($('qty').textContent !== qty) $('qty').textContent = qty;
    if (cast) {
      const phase = (time - cast.start) * 0.724;
      cast.phase = 0.5 - 0.5 * cos(phase * Math.PI);
      $('needle').style.left = cast.phase * 98 + '%';
      if (time - cast.start > 9 || !byWater(p)) {
        cast = null;
        say('Line reeled in');
      }
    }
    $('cast').hidden = !cast;
    flightUI(p);
    compass(p, data, yaw);
    $('royale').hidden = !$('route').hidden || inCar() || onDragon(p) || building;
    $('bayTrip').hidden = $('royale').hidden;
    $('stick').classList.toggle('sprinting', !!p.sprinting);
    $('skid').hidden = !p.sprinting || !p.grounded || building || p.armed || inCar() || onDragon(p);
    $('skid').classList.toggle('active', !!p.sliding);
    steeringUI();
    if (inCar()) action('exit', 'Exit');
    else if (onDragon(p)) {
      const d = dragons[p.dragon];
      action(d.key, p.downed ? 'Down' : d.skill);
    } else if (p.armed) action('water', 'Splash');
    else if (!building && canRide(p, homeDragon()))
      action('dragon', homeDragon().post >= 0 ? 'Untie' : 'Ride');
    else if (!building && atNest(p) >= 0) {
      const remaining = restTime(data, me(), atNest(p), roomTime());
      action('dragon', remaining ? 'Rest ' + remaining + 's' : 'Ride');
    } else if (p.flying) action('boost', p.cooldown > 0 ? 'Wait' : 'Boost');
    else if (building) action('add', 'Place');
    else if (!cast && byFerry(p)) action('portal', 'Clover Bay');
    else if (cast) action('cast', 'Reel');
    else if (atBalloon(p)) action('balloon', isHost() ? 'Start Arena' : 'Request Arena');
    else {
      const a = nearby();
      const animal = nearbyAnimal(p),
        car = nearCar(fleet, p, latest);
      if (animal >= 0 && !data.fed?.includes(animal)) action('feed', 'Feed');
      else if (a.kind === 'wave' && car >= 0) action('car', fleet[car].driver ? 'Ride' : 'Drive');
      else if (a.kind === 'wave' && onIsle(p) === isles[2] && sky.target(p, camera) >= 0)
        action('pop', 'Pop');
      else action(a.kind, a.title);
    }
    renderer.render(scene, camera);
  }
  const abs = Math.abs;
  const held = (...codes) => Number(codes.some((code) => keys.has(code)));
  let previous = 0;
  function frame(now) {
    if (root.hidden) {
      previous = now;
      requestAnimationFrame(frame);
      return;
    }
    const dt = previous ? clamp((now - previous) / 1000, 0, 0.27) : 0;
    previous = now;
    time += dt;
    advancePeers(dt);
    p.crown = wearCrown && hasCrown();
    if (bay.active) {
      bay.frame(now, dt, game.snapshot.connected);
      requestAnimationFrame(frame);
      return;
    }
    const beforeX = p.x,
      beforeY = p.y,
      beforeZ = p.z;
    const run = focused && $('guide').hidden && game.snapshot.connected;
    const x = run ? stickX + held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') : 0;
    const z = run ? stickZ + held('KeyS', 'ArrowDown') - (autoRun ? 1 : held('KeyW', 'ArrowUp')) : 0;
    const vertical = Number(hold) - Number(descend || held('KeyQ', 'ShiftLeft', 'ShiftRight'));
    const len = Math.max(1, hypot(x, z));
    const dx = (x * cos(yaw) - z * sin(yaw)) / len,
      dz = (z * cos(yaw) + x * sin(yaw)) / len;
    const steering = hypot(dx, dz) > 0.07;
    const sprint = !building && !!(held('ShiftLeft', 'ShiftRight') || hypot(stickX, stickZ) > 0.94);
    const moving = steering || (p.flying && p.boost > 0);
    if (run || p.downed) {
      yaw += dt * 1.67 * (held('KeyL') - held('KeyJ'));
      if (moving) {
        cast = null;
      }
      if (inCar()) driveTick(dt, x, z);
      else if (onDragon(p)) {
        for (let rest = dt; rest > 0.00001; rest -= 1 / 60)
          dragonStep(p, dx, dz, Math.min(rest, 1 / 60), vertical, data);
        if (releaseAtGround && !p.flying) {
          if (p.downed) getOff(true);
          else releaseDragon(tetherOnLanding);
        }
        jump = false;
      } else
        for (let rest = dt; rest > 0.00001; rest -= 1 / 60) {
          const prev = p.flying ? { x: p.x, y: p.y, z: p.z } : null;
          const drift = p.flying && p.boost > 0;
          step(
            p,
            steering ? dx : drift ? sin(yaw) : 0,
            steering ? dz : drift ? -cos(yaw) : 0,
            Math.min(rest, 1 / 60),
            jump,
            hold,
            data,
            vertical,
            sprint,
            skid && !building && !p.armed,
          );
          skid = false;
          if (prev && p.flying) {
            const id = rings.findIndex((ring, i) => !data.rings?.includes(i) && through(p, prev, ring));
            if (id >= 0) perform({ kind: 'ring', id, prev });
          }
          const pad = p.grounded ? padAt(p) : -1;
          if (pad >= 0 && pad !== previousNote) {
            if (pad === nextPad(data))
              perform({ kind: 'note', id: pad, beat: data.beat ?? 0, songs: data.songs ?? 0 });
            else chime(tones[pad] * 0.5);
          }
          previousNote = pad;
          jump = false;
        }
    }
    if (run && onDragon(p) && (trigger || held('KeyE'))) exhale();
    if (run && p.armed) {
      if (trigger || held('KeyE')) shoot();
      else if (!moving && time - lastWater > 0.28) p.yaw = yaw;
    }
    if (others.size) attachRiders();
    motion(beforeX, beforeY, beforeZ, dt, run);
    // Keep room actions and motion live behind the journal and chat.
    // Reuse the last island frame under the blur so touch interaction
    // and scrolling can run at the display rate on smaller devices.
    if (!focused || !$('guide').hidden) {
      dashBoard.motor(null);
      requestAnimationFrame(frame);
      return;
    }
    present(dt, moving);
    quality =
      options.preset === 2 ? 0.62 : options.preset === 3 ? 0.79 : options.preset === 1 ? 1 : detail(dt);
    requestAnimationFrame(frame);
  }
  const bay = clover({
    graphics: options,
    root,
    game,
    renderer,
    $,
    say,
    motor: dashBoard.motor,
    audio: audioContext,
    homeSkin: () => (driver() ? (fleet[slot()].skin ?? factory[slot()]) : null),
    customize(id) {
      if (driver()) perform({ kind: 'customize', id });
    },
    before(crossing) {
      if (p.downed || !game.snapshot.connected) return false;
      if (!$('guide').hidden) journal();
      resetInput();
      if (inCar() && driver()) {
        p.speed = p.steer = 0;
        p.brake = true;
        lastSent = -2;
        motion(p.x, p.y, p.z, 0, false);
      }
      if (crossing && inCar()) vehicle();
      cast = null;
      dashBoard.motor(null);
      return true;
    },
    after() {
      previous = frames = 0;
      lastSize = time;
      lastSent = -2;
      resetInput();
    },
  });
  game.onPlayersChanged(updateNames);
  reconcile();
  syncSeats();
  present(0, false);
  hint();
  requestAnimationFrame(frame);
  const stage = {
    detail,
    options,
    awardCrown,
    renderer,
    scene,
    paint: env.paint,
    enter(target) {
      // Combat uses fixed cover for the whole round. A tree with an
      // expiring village fire must match that cover on every screen.
      // The grove restores its current burn timers when we return.
      for (const [id] of data.burns || []) setCut(env.paint, id, false);
      env.village.visible = false;
      renderer.autoClear = false;
      target.append(canvas);
    },
    update(a, cam, t, nightShift, low) {
      const uniforms = env.paint.uniforms;
      uniforms.night.value = nightShift;
      uniforms.viewport.value.set(canvas.width, canvas.height);
      uniforms.pixelScale.value = canvas.height / (2 * Math.tan((cam.fov * Math.PI) / 360));
      uniforms.lamps.value.set(0, 0, 0, 0);
      uniforms.aurora.value = 0;
      sunlight(nightShift);
      env.update(a, t, cam, null, low);
      country(a, t, data, low);
      north.land(a, t, data);
      floatBalloon({ x: a.x, z: a.z, flying: true }, t, true);
    },
    exit() {
      if (canvas.parentElement !== root) root.prepend(canvas);
      env.village.visible = true;
      renderer.autoClear = true;
      env.paint.uniforms.breathGlow.value.w = 0;
      env.paint.uniforms.breathColor.value.setScalar(0);
    },
  };
  return {
    stage,
    unlock,
    change: update,
    event(from, msg) {
      if (msg?.kind === 'bay') return bay.event(from, msg.op);
      if (
        msg?.kind === 'battleRequest' &&
        isHost() &&
        game.snapshot.players.includes(from) &&
        time - requestedAt >= 5
      ) {
        requestedAt = time;
        const name = game.players.find((u) => u.id === from)?.displayName || 'A friend';
        say(name + ' wants to play Arena · Open the map to start', 4400);
      }
      if (msg?.kind === 'element' && from === game.snapshot.host) impact(msg);
      if (msg?.kind === 'water' && from === game.snapshot.host) splashFX(msg);
      if (msg?.kind === 'waters' && from === game.snapshot.host && Array.isArray(msg.hits))
        for (const hit of msg.hits.slice(0, 16)) if (hit?.kind === 'water') splashFX(hit);
      if (msg?.kind === 'act') receive(from, msg);
    },
    sync(from, name, pose) {
      if (name === 'bay') return bay.sync(from, pose);
      if (name === 'move' || name === 'drive') {
        bay.back(from);
        receive(from, { kind: name, pose });
      }
    },
    signal(from, msg) {
      if (msg?.kind === 'bay') return bay.sync(from, msg.pose);
      if (msg?.kind === 'move' || msg?.kind === 'drive') {
        bay.back(from);
        receive(from, msg);
      }
    },
    viewport({ insets }) {
      for (const edge of ['top', 'left', 'right', 'bottom']) {
        root.style.setProperty('--onvo-' + edge, insets[edge] + 'px');
      }
    },
    look(x, y) {
      bay.look(x, y);
      lookX = x;
      lookY = y;
    },
    focus(v) {
      bay.focus(v);
      focused = v;
      if (!v) {
        resetInput();
        dashBoard.motor(null);
        if (root.hidden) {
          $('guide').hidden = true;
          cast = null;
          $('hint').hidden = $('message').hidden = true;
        }
      } else {
        lastSent = -2;
        previous = 0;
      }
    },
    sound(on) {
      sound = on;
    },
  };
}
