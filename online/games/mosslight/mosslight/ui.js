import { isles, onIsle, rings, balloons } from './sky.js';
import {
  cars,
  animals,
  gates,
  arena,
  jumps,
  targets,
  span,
  districts,
  route as roadPoint,
} from './county.js';
import styles from './style.css';
import keyArt from './royale/art/scout.webp';
import { nest, ducklings, duckPosition, beacons, shards, terrain, fish, materials } from './island.js';
import { dragons, shrines, onDragon, nextShrine, atNest } from './dragon-lands.js';
const heart = '<path d="M12 21 3 12C-2 4 7-1 12 6 17-1 26 4 21 12Z"/>';
const icons = {
  balloon:
    '<path d="M9 17C8 14 4 12 4 8a8 7 0 1 1 16 0c0 4-4 6-5 9H9Zm0-1h6m-5 4v2h4v-2M12 1C8 5 9 10 11 16m1-15c4 4 3 9 1 15"/>',
  dragon: '<path d="M3 21c-1-7 1-10 6-13L6 3l8 3 2-4 1 6 5 6-2 4-5-2-2-3-3 3 3 5M3 10l5-1m6 1 2 1"/>',
  fire: '<path d="M14 2c1 6-4 6-1 10 2 1 4-1 5-4 9 14-14 20-14 7 0-3 3-6 4-7 0 3 1 4 2 4-2-4 2-7 4-10Z"/>',
  frost:
    '<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4 0-1-4m10 12-1-4h4m-16 0h4l-1 4m10-12-1 4h4"/>',
  storm: '<path d="M14 2 4 14h7l-1 8 10-13h-7Z"/>',
  camera: '<path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4"/>',
  cruise:
    '<path d="M3 17a10 10 0 1 1 18 0M12 14l5-6M5 11H3m18 0h-2M12 4v2"/><circle cx="12" cy="14" r="2"/>',
  car: '<path d="m3 11 2.5-6h13l2.5 6v7H3zM3 11h18M5 18v2m14-2v2M6 14h2m8 0h2"/>',
  water: '<path d="M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z"/><path d="M8 15q0 3 3 3"/>',
  exit: '<path d="M13 4H4v16h9m-3-8h11m-5-5 5 5-5 5"/>',
  feed: heart,
  fly: '<path d="M3 19C2 10 8 4 22 3l-5 6-5 1 4 1-4 4-5 1-4 3ZM3 20l8-8"/>',
  down: '<path d="M12 3v15m-7-7 7 7 7-7M4 21h16"/>',
  boost: '<path d="M3 6l7 6-7 6M13 6l7 6-7 6"/>',
  chest: '<path d="M3 11V8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v11H3v-8Zm0 0h18m-9 0v3M7 5v14M17 5v14"/>',
  pop: '<circle cx="12" cy="12" r="8"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/>',
  refill: '<path d="M4 8a9 9 0 1 1-1 7M3 3v6h6"/>',
  portal: '<path d="M3 12h16m-7-7 7 7-7 7M22 4v16"/>',
  arrow: '<path fill="currentColor" d="M12 2 3 21l9-4 9 4z"/>',
  guide: heart,
  return: heart,
  map: '<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17"/>',
  gem: '<path fill="#ffc632" d="m12 1 8 10-8 12-8-12z"/><path d="m12 2-2 9h9m-9 0 2 11" stroke="#fff9ae"/>',
  add: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  hammer: '<path d="m14 11-9 10-3-3L12 8m-4-3 3-3 7 3 4 5-4 4-6-7z"/>',
  jump: '<path d="M12 19V4m-7 7 7-7 7 7M4 21h16"/>',
  lock: '<circle cx="12" cy="12" r="7.5"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/><circle cx="12" cy="12" r="1"/>',
  tie: '<path d="m8 2-4 6h2l-4 6h12l-4-6h2ZM8 14v8m-4 0h8M8 16c3 0 4 5 9 2 4-2 0-5-1-2-1 5 7 3 6-1-1-4-4-1-2 0"/>',
  wave: '<path d="m9 12-3-8q0-2 2-1l4 7m0-2-2-6q1-2 3 0l3 7m0 0-1-5q1-2 2 0l4 9q1 5-4 8-4 2-8-1l-6-5q-1-3 2-2l3 2 1-3m-6-4L1 6m20 1 1-2"/>',
  remove: '<path d="m4 8 8-5 8 5-8 5-8-5zm0 0v9l8 5 8-5V8m-8 5v9M2 2l20 20"/>',
  light: '<path d="M12 2c1 6-7 7-7 13a7 7 0 0 0 14 0c0-4-2-7-3-8v4z"/>',
  cast: '<path d="M3 12c4-8 14-7 18 0-4 7-14 8-18 0l-2 4V8l2 4zm12-3q-2 3 0 6m2-4v1"/>',
};
export const svg = (name) => '<svg viewBox="0 0 24 24">' + icons[name] + '</svg>';
export function ui(body) {
  const style = document.createElement('style');
  style.textContent = styles;
  document.head.append(style);
  const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
  body.innerHTML = `
 <canvas id="view" aria-label="Mosslight island"></canvas>
 <div id="hud">
 <div id="labels"><span id="selfName" dir="auto" hidden></span></div>
 <div id="reticle" hidden></div>
 <div id="modes">
   <span id="captured" hidden><kbd>C</kbd> or click to release</span>
   <span id="running" hidden><kbd>R</kbd> Stop moving</span>
 </div>
 <button id="royale" title="Arena and Dragon Hunt (P)" aria-label="Start Arena">${svg('balloon')}<span>Start Arena</span><kbd>P</kbd></button>
 <button id="journal" title="Island map (M)" aria-label="Open island map">${svg('gem')}<span id="qty"></span><i></i>${svg('map')}</button>
 <div id="saddleTools" class="gear" hidden>
   <button id="lockDragon" aria-label="Aim at next target" title="Aim at next target (Y)" aria-pressed="false">${svg('lock')}<kbd>Y</kbd></button>
   <button id="hitch" aria-label="Tether to a tree" title="Tether to a tree (P)">${svg('tie')}<kbd>P</kbd></button>
   <button id="surge" aria-label="Dragon dash" title="Dragon dash (B)">${svg('boost')}<kbd>B</kbd></button>
   <button id="dragonCamera" aria-label="Side view" title="Side view (Z)" aria-pressed="false">${svg('camera')}<kbd>Z</kbd></button>
   <button id="leaveDragon" aria-label="Dismount" title="Land and dismount (X)">${svg('exit')}<kbd>X</kbd></button>
 </div>
 <div id="gear" class="gear"><button id="dragon" aria-label="Dragon Lands" title="Dragon Lands (T)">${svg('dragon')}<kbd>T</kbd></button><button id="car" title="Enter or find a car (V)" aria-label="Drive">${svg('car')}<kbd>V</kbd></button><button id="blaster" aria-pressed="false" aria-label="Water pistol" title="Water pistol (G)">${svg('water')}<kbd>G</kbd></button></div>
 <div id="driveTools" class="gear" hidden>
   <button id="cruise" aria-pressed="false" title="Cruise control (R)" aria-label="Cruise control">${svg('cruise')}<kbd>R</kbd></button>
   <button id="cameraMode" aria-pressed="false" title="Scenic camera (Z)" aria-label="Scenic camera">${svg('camera')}<kbd>Z</kbd></button>
 </div>
 <div id="ride" hidden><canvas id="radar" width="220" height="220"></canvas><div><b id="speed">0</b> <small>km/h</small><span id="delivery"></span></div></div>
 <div id="splashed" hidden></div>
 <div id="vitals" hidden>${svg('dragon')}<i><em></em></i><b id="health"></b></div>
 <div id="damage" hidden></div>
 <div id="route" hidden><span id="bearing">${svg('arrow')}</span><span id="routeText"></span></div>
 <div id="message" role="status" hidden></div>
 <div id="cast" hidden><span>Reel in the green zone</span><div><i></i><b id="needle"></b></div></div>
 <div id="stick" class="touch"><i id="nub"></i></div>
 <div id="actions">
   <div id="pedals" hidden><button id="reverse" aria-label="Reverse">↓</button><button id="gas" aria-label="Accelerate">↑</button><button id="drift" aria-label="Handbrake">Drift</button></div>
   <button id="fly" title="Fly or land (F)" aria-label="Fly" aria-pressed="false">${svg('fly')}<span>Fly</span><kbd>F</kbd></button>
   <button id="down" hidden aria-label="Descend">${svg('down')}</button>
   <button id="skid" hidden class="touch" aria-label="Slide">Slide</button>
   <button id="build" title="Build mode (B)" aria-label="Build">${svg('hammer')}<kbd>B</kbd></button>
   <button id="use" aria-label="Interact"><span></span><b></b><kbd>E</kbd></button>
   <button id="jump" class="touch" aria-label="Jump or glide">${svg('jump')}</button>
 </div>
 <div id="tray" role="group" hidden>${materials.map((title, i) => '<button data-type="' + i + '" title="' + title + '" aria-label="' + title + '"><i></i><kbd>' + (i + 1) + '</kbd></button>').join('')}
 <button id="remove" title="Remove (X)" aria-label="Remove">${svg('remove')}<kbd>X</kbd></button></div>
 <div id="hint"></div>
 <div id="guide" hidden>
  <article>
  <header><h2>Island journal</h2><button id="x" aria-label="Close journal">×</button></header>
  <div id="atlasLayout">
  <section id="islandOverview">
   <button id="battleTravel" data-travel="battle" style="background-image:linear-gradient(90deg,#102c39f5 0%,#102c39c9 38%, transparent 76%),url(${keyArt})">
    <small>MOSSLIGHT</small><b>Start Arena</b><span>Royale · Dragon Hunt</span>
   </button>
   <button id="crown" hidden aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 5l5 4 5-7 5 7 5-4-3 13H5zm3 15h14v2H5z"/></svg> Victory crown <b></b></button>
   <div id="islandChart">
     <canvas id="map" width="520" height="520" aria-label="Island map"></canvas>
     <button id="mapGate" aria-label="Open Arena" title="Battle Royale">${svg('balloon')} Arena</button>
   </div>
   <strong id="quest"></strong>
   <div id="birds"></div>
   <div id="fish"></div>
  </section>
  <section id="islandTravel">
  <div id="dragonMap">
   <div><strong>Dragon Lands</strong><small id="awakened"></small></div>
   <div id="nests">${dragons.map((d) => '<button data-travel="' + d.key + '">' + svg(d.key) + '<b>' + d.name + '</b><small>' + d.element + '</small></button>').join('')}</div>
   <div id="bondList" hidden><span>Call to me</span>${dragons.map((d, i) => '<button data-call="' + i + '" hidden>' + svg(d.key) + d.name + '</button>').join('')}</div>
   <button id="findMount"  data-travel="parked" hidden>Find my dragon</button>
   <button id="resetDragon" hidden>Replay the shrines</button>
  </div>
  <p class="tripLabel">Fast travel</p>
  <div id="trips">
   <button data-travel="cars">Coastal drive<small></small></button>
   <button data-travel="splash">Splash park<small></small></button>
   <button data-travel="pets">Wildlife trail<small></small></button>
   <button data-travel="jumps">Jump pads<small></small></button>
   <button data-travel="rings">Wind rings<small></small></button>
   <button data-travel="range">Balloon Bluff<small></small></button>
   <button data-travel="chimes">Chime Garden<small></small></button>
   <button data-travel="chests">Sky treasure<small></small></button>
   <button data-travel="spring">Spring flowers<small>Launch into the air</small></button>
   <button data-travel="fish">Creek fishing<small>Cast from the bridge</small></button>
   <button data-travel="shrine">Sun shrines<small>Find the next shard</small></button>
   <button data-travel="duck">Ducklings<small>Guide one home</small></button>
  </div>
  <button id="weather" hidden></button>
  <button id="graphics">Graphics · Auto</button>
  </section>
  </div>
  <button id="home">Return to meadow</button>
  <details id="fieldNotes"><summary>Field notes and controls</summary>
  <p>Sprint with Shift or push the stick to its edge. Press Q or tap Slide while sprinting, then jump for extra height. Hold jump as you fall to glide. Visit the striped balloon by the bridge to join the Arena. Defeat a wild dragon to summon it from the journal.</p>
  <p>Find golden shards. Each shrine needs three. Light all three to bring out the rainbow.</p>
  <p>Find the three ducklings marked in pink. Lead them to the nest by the boathouse.</p>
  <p>Use the crosshair or Y to cycle targets. Move the camera to aim freely. With 100 HP, a dragon takes five direct hits before it glides down. Its rider stays safe. Dragons heal after six quiet seconds.</p>
  <p>Use the tree icon or P to land and tether. Exit or X parks anywhere. Find your dragon on this map. Fire burns trees and crates, frost restores them and lightning shatters crates and chains between dragons.</p>
  <p>Ride a dragon at its roost. Follow the arrow and use its breath within 38 m of a shrine. Awaken both shrines with each dragon to unlock the aurora.</p>
  <p>${touch ? 'Hold the breath button while steering, or tap a target. Use the camera icon to see your dragon from the side.' : 'Press T for Dragon Lands and E to ride. Click the world or press C to hide or release the cursor. Hold E or the breath button to fire. Dash with B, switch cameras with Z and dismount with X.'}</p>
  <p>Pass through eight checkered arches in a car. The inner road has three orange jump pads. Pull up beside a friend to give them a lift. Tap the speedometer to cruise. Tap the camera for an aerial view.</p>
  <p>Tap the droplet to equip your water pistol. Tap a friend or hold Splash to fire. Knock down all five targets at Splash park.</p>
  <p id="controls"></p>
  </details>
  </article>
 </div>
 </div>`;
  const $ = (id) => document.getElementById(id);
  body.classList.toggle('mobile', touch);
  $('hint').textContent = touch
    ? 'Push the stick to sprint · Tap the map to travel'
    : 'WASD Move  ·  Shift Sprint  ·  Space Jump  ·  M Map  ·  Click to look';
  $('controls').textContent = touch
    ? 'Push the left stick all the way to sprint, then tap Slide. Drag to look. Tap ↑ to jump, hold to glide. Tap Fly, hold ↑ or ↓ to change height and tap Boost to surge ahead. Use the hammer to build or remove.'
    : 'Click the world to look around. Press C to toggle the cursor or Esc to release it. WASD or arrows to move. Hold Shift to sprint on foot, then Q to slide. R toggles auto-run. Space jumps, hold to glide. F to fly or land, Space to climb, Q to descend, E to boost or interact. V to find or enter a car, R to cruise, Space to drift, Z to switch cameras, E to exit. G for the water pistol, E to fire. B to build, 1–4 to select, X to remove. H hides controls.';
  let timer, help;
  function hint() {
    clearTimeout(help);
    $('hint').hidden = false;
    help = setTimeout(() => ($('hint').hidden = true), 7500);
  }
  function say(text, ms = 2300) {
    clearTimeout(timer);
    $('message').textContent = text;
    $('message').hidden = false;
    timer = setTimeout(() => ($('message').hidden = true), ms);
  }
  let last;
  function action(kind, label) {
    if (last === label) return;
    last = label;
    $('use').querySelector('span').innerHTML = svg(kind);
    $('use').querySelector('b').textContent = label;
    $('use').setAttribute('aria-label', label);
  }
  let mapBase, northBase;
  function northMap(ctx, p, data, others) {
    const c = (u) => 260 + u * 2.35;
    if (!northBase) {
      northBase = document.createElement('canvas');
      northBase.width = northBase.height = 260;
      const pen = northBase.getContext('2d');
      for (let y = 0; y < 260; y++)
        for (let i = 0; i < 260; i++) {
          const x = (i - 130) / 1.175,
            z = (y - 130) / 1.175 - 280,
            h = terrain(x, z);
          const tones =
            x < -18
              ? ['#cb6840', '#8c3944', '#65334c']
              : x < 18
                ? ['#a3d8d1', '#507b9b', '#3b6386']
                : ['#ae84c3', '#805798', '#5e3d7c'];
          pen.fillStyle =
            h < -0.4 ? '#153b59' : h < 0.6 ? '#3597a5' : h < 9 ? tones[0] : h < 14 ? tones[1] : tones[2];
          pen.fillRect(i, y, 1, 1);
        }
    }
    ctx.drawImage(northBase, 0, 0, 520, 520);
    const dot = (x, z, r, fill) => {
      ctx.fillStyle = fill;
      ctx.strokeStyle = '#fff5d4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c(x), c(z + 280), r, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    };
    const label = (title, x, z) => {
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#13243e';
      ctx.strokeText(title, c(x), c(z + 280));
      ctx.fillStyle = '#fff5d4';
      ctx.fillText(title, c(x), c(z + 280));
    };
    for (const [id, d] of dragons.entries()) {
      ctx.beginPath();
      ctx.moveTo(c(d.x), c(d.z + 280));
      const [a, b] = shrines.slice(2 * id, 2 * id + 2);
      ctx.lineTo(c(a.x), c(a.z + 280));
      ctx.lineTo(c(b.x), c(b.z + 280));
      ctx.setLineDash([6, 7]);
      ctx.lineWidth = 2.7;
      ctx.strokeStyle = '#ffefaaba';
      ctx.stroke();
      ctx.setLineDash([]);
      dot(d.x, d.z, 7, '#182240');
      label(d.name, d.x, d.z + 15);
    }
    for (const [i, s] of shrines.entries()) {
      const lit = data.sigils?.includes(i);
      dot(s.x, s.z, lit ? 8 : 12, lit ? '#95ffd4' : '#ffce60');
      if (lit) label('✓', s.x, s.z + 2.55);
    }
    label('Dragon Lands', 0, -368);
    for (const other of others.values()) dot(other.pose.x, other.pose.z, 7, '#50ceff');
    dot(p.x, p.z, 9, '#f14325');
  }
  function map(p, data, others, birds, lookup, host, who) {
    $('battleTravel').querySelector('span').textContent = host
      ? 'Royale · Dragon Hunt'
      : 'Ask host to start';
    $('awakened').textContent = (data.sigils?.length ?? 0) + ' / 6 shrines';
    const mount = data.parked?.find((r) => r[0] === who);
    $('bondList').hidden = !data.bonds;
    for (const node of body.querySelectorAll('[data-call]'))
      node.hidden = !(data.bonds & (1 << Number(node.dataset.call)));
    $('findMount').hidden = !mount;
    if (mount)
      $('findMount').textContent =
        'Find ' + dragons[mount[1]].name + (mount[6] >= 0 ? ' · Tethered' : ' · Parked');
    $('resetDragon').hidden = data.sigils?.length !== 6;
    dragons.forEach((d, i) => {
      const count = data.sigils?.filter((k) => shrines[k].dragon === i).length ?? 0;
      document.querySelector('[data-travel="' + d.key + '"] small').textContent =
        d.element + ' · ' + count + '/2';
    });
    const status = (key, text) =>
      (document.querySelector('[data-travel="' + key + '"] small').textContent = text);
    const report = (arr, count, unit) => (arr?.length ?? 0) + ' / ' + count + ' ' + unit;
    status(
      'cars',
      data.stamps?.length === gates.length
        ? 'Replay the route'
        : report(data.stamps, gates.length, 'arches'),
    );
    status(
      'splash',
      data.targets?.length === targets.length
        ? 'Refill targets'
        : report(data.targets, targets.length, 'targets'),
    );
    status(
      'pets',
      data.fed?.length === animals.length ? 'Feed again' : report(data.fed, animals.length, 'animals fed'),
    );
    status(
      'jumps',
      data.tricks?.length === jumps.length ? 'Replay jumps' : report(data.tricks, jumps.length, 'jumps'),
    );
    status(
      'rings',
      data.rings?.length === rings.length
        ? 'Complete · Replay'
        : report(data.rings, rings.length, 'crossed'),
    );
    status(
      'range',
      data.popped?.length === balloons.length
        ? 'Complete · Replay'
        : report(data.popped, balloons.length, 'popped'),
    );
    status('chimes', (data.songs ?? 0) + ' songs · ' + (data.beat ?? 0) + '/5 notes');
    status('chests', report(data.chests, isles.length, 'opened'));
    status(
      'duck',
      birds.includes(who)
        ? 'Take your friend home'
        : report(
            birds.filter((v) => v === 1),
            3,
            'home',
          ),
    );
    status('shrine', report(data.lights, 3, 'lit'));
    $('weather').hidden = !host;
    $('weather').textContent = data.night ? 'Bring back daylight' : 'Switch to starlight';
    const ctx = $('map').getContext('2d');
    if (!mapBase) {
      mapBase = document.createElement('canvas');
      mapBase.width = mapBase.height = 260;
      const m = mapBase.getContext('2d');
      for (let j = 0; j < 260; j++)
        for (let i = 0; i < 260; i++) {
          const h = terrain(((i - 130) * span) / 130, ((j - 130) * span) / 130);
          m.fillStyle =
            h < -0.4
              ? '#167e8b'
              : h < 0.1
                ? '#36b4ad'
                : h < 0.6
                  ? '#ebd091'
                  : h < 2
                    ? '#8cbc57'
                    : h < 4
                      ? '#56a259'
                      : h < 7
                        ? '#36774d'
                        : '#25564d';
          m.fillRect(i, j, 1, 1);
        }
      m.lineWidth = 3.7;
      m.strokeStyle = '#ffe2a4';
      for (const inner of [false, true]) {
        m.beginPath();
        for (let i = 0; i <= 180; i++) {
          const { x, z } = roadPoint((i * Math.PI) / 90, 0, inner);
          m.lineTo(130 + (x * 130) / span, 130 + (z * 130) / span);
        }
        m.stroke();
      }
      for (let j = 0; j < 4; j++) {
        const a = (j * Math.PI) / 2;
        const to = roadPoint(a),
          from = j ? roadPoint(a, 0, true) : { x: -2, z: 16 };
        m.beginPath();
        m.moveTo(130 + (from.x * 130) / span, 130 + (from.z * 130) / span);
        m.lineTo(130 + (to.x * 130) / span, 130 + (to.z * 130) / span);
        m.stroke();
      }
    }
    ctx.drawImage(mapBase, 0, 0, 520, 520);
    const c = (x) => 260 + (x * 260) / span;
    const dot = (x, z, r, fill, border) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(c(x), c(z), r, 0, 6.29);
      ctx.fill();
      if (border) {
        ctx.lineWidth = 3;
        ctx.strokeStyle = border;
        ctx.stroke();
      }
    };
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    gates.forEach(({ x, z }, i) => dot(x, z, 6, data.stamps?.includes(i) ? '#115b59' : '#ffb331', 'white'));
    animals.forEach(({ x, z }, i) => {
      if (!data.fed?.includes(i)) dot(x, z, 4, '#ffb7d0', '#733344');
    });
    jumps.forEach(({ x, z }) => dot(x, z, 6, '#fa6221', 'white'));
    (data.fleet ?? cars).forEach((car) => {
      const q = (car.driver && lookup(car.driver)) || car;
      dot(q.x, q.z, 5, '#132b41', '#cdfaff');
    });
    dot(arena.x, arena.z, 9, '#41bbff', '#e1ffff');
    for (const { x, z, name: title } of districts) {
      ctx.fillStyle = '#153729';
      ctx.fillText(title, c(x), c(z) + 2);
      ctx.fillStyle = '#fff9da';
      ctx.fillText(title, c(x), c(z));
    }
    if (Math.hypot(p.x, p.z) < 64) {
      shards.forEach(([x, z], i) => {
        if (!data.picked.includes(i)) dot(x, z, 5, '#ffb405', '#fff7a1');
      });
      beacons.forEach(([x, z], i) =>
        dot(x, z, 10, data.lights.includes(i) ? '#ffe234' : '#99498b', 'white'),
      );
      dot(...nest, 12, '#8e563b', '#ffe89c');
      ctx.fillStyle = '#ffefbe';
      ctx.fillText('Nest', c(nest[0]), c(nest[1]) + 30);
      ducklings.forEach((v, i) => {
        if (birds[i] !== 1) dot(...duckPosition(i, birds[i], lookup), 8, '#ec5d94', '#ffece2');
      });
    }
    $('birds').textContent = birds.filter((v) => v === 1).length + ' / 3 ducklings home';
    if (p.flying)
      rings.forEach(([x, , z], i) => {
        if (!data.rings?.includes(i)) dot(x, z, 7, '#287fa7', '#ffe86e');
      });
    isles.forEach(({ x, z }, i) => {
      dot(x, z, 10, data.chests?.includes(i) ? '#308c6e' : '#f1843b', '#fff');
      ctx.fillStyle = 'white';
      ctx.fillText(String(i + 1), c(x), c(z) + 6);
    });
    for (const item of others.values()) dot(item.pose.x, item.pose.z, 7, '#6be1fb', '#fff');
    dot(p.x, p.z, 9, '#fe5632', '#fff');
    if (p.z < -195) northMap(ctx, p, data, others);
    $('quest').textContent =
      data.lights.length +
      ' / 3 shrines lit · ' +
      data.picked.length +
      ' / ' +
      shards.length +
      ' shards found';
    $('fish').textContent = fish.map((f, i) => f + ' × ' + data.fish[i]).join('　');
  }
  let airborne,
    route = '';
  function flightUI(p) {
    if (airborne === p.flying) return;
    airborne = p.flying;
    $('fly').setAttribute('aria-pressed', String(airborne));
    const label = airborne ? 'Land' : 'Fly';
    $('fly').setAttribute('aria-label', label);
    $('fly').querySelector('span').textContent = label;
    $('jump').setAttribute('aria-label', airborne ? 'Climb' : 'Jump or glide');
    $('build').hidden = airborne;
    $('down').hidden = !airborne || !touch;
    $('jump').classList.toggle('climb', airborne);
    $('hint').textContent = airborne
      ? touch
        ? 'Hold ↑ or ↓ · Tap Land to fold wings'
        : 'Space to climb · Q to descend · F to land'
      : touch
        ? 'Push the stick to sprint · Tap the map to travel'
        : 'WASD Move  ·  Shift Sprint  ·  Space Jump  ·  M Map  ·  Click to look';
    if (onDragon(p)) $('hint').hidden = true;
    else if (airborne) hint();
    else if (airborne === false && p.y > 4) $('hint').hidden = true;
  }
  function compass(p, data, yaw) {
    const deck = onIsle(p);
    let text = '',
      angle = null;
    const nest = atNest(p);
    if (onDragon(p)) {
      const s = shrines[nextShrine(data, p)],
        d = dragons[p.dragon];
      text = d.name + ' · ' + Math.round(p.y) + ' m';
      if (s) {
        const dist = Math.round(Math.hypot(s.x - p.x, s.z - p.z, s.y - p.y - 4));
        text += ' · ' + dist + ' m to go';
        angle = Math.atan2(s.x - p.x, p.z - s.z) - yaw;
      } else text += ' · 2/2';
    } else if (nest >= 0) {
      const d = dragons[nest];
      text = d.name + ' · ' + d.element + ' dragon';
    } else if (p.armed) {
      const hits = data.tags?.find(([id]) => id === p.playerId)?.[1] ?? 0;
      text =
        'Splash · ' + hits + (hits === 1 ? ' hit' : ' hits') + ' · ' + (data.targets?.length ?? 0) + '/5';
    } else if (p.flying) {
      let nearest,
        dist = Infinity;
      rings.forEach(([x, y, z], i) => {
        if (data.rings?.includes(i)) return;
        const d = Math.hypot(x - p.x, z - p.z, y - p.y);
        if (d < dist) {
          dist = d;
          nearest = [x, y, z];
        }
      });
      text = Math.round(p.y) + ' m';
      if (nearest) {
        const [x, y, z] = nearest;
        angle = Math.atan2(x - p.x, p.z - z) - yaw;
        const change = y - p.y - 1.2;
        text +=
          ' · ' +
          (data.rings?.length ?? 0) +
          '/' +
          rings.length +
          ' rings' +
          (Math.abs(change) > 2 ? ' ' + (change > 0 ? '↑' : '↓') : '');
      } else text += ' · Trail complete';
    } else if (deck === isles[0]) text = 'Step on the light · ' + (data.beat ?? 0) + '/5';
    else if (deck === isles[2])
      text =
        (data.popped?.length ?? 0) === balloons.length
          ? 'Range clear'
          : 'Tap balloons · ' + (data.popped?.length ?? 0) + '/' + balloons.length;
    else if (deck === isles[1])
      text = data.chests?.includes(1) ? 'Sunspire · Treasure found' : 'Sunspire · Find the chest';
    if (route !== text) {
      route = text;
      $('routeText').textContent = text;
      $('route').hidden = !text;
    }
    $('bearing').hidden = angle === null;
    if (angle !== null) $('bearing').style.transform = 'rotate(' + angle + 'rad)';
  }
  return { $, say, hint, action, map, flightUI, compass };
}
