import { dragons } from '../dragon-lands.js';
import { paintDirections } from './direction.js';
import { fallen, canRescue } from './rescue.js';
import { powers, danger, marks, sheltered } from './encounter.js';
import { modes, HUNT, ARENA } from './island-field.js';
import { mounted, wallCost, bloomCost, wingHealth } from './kinetics.js';
import { effects } from './fx.js';
import { nearbyGrenade } from './grenades.js';
import { createView } from './view.js';
import { controller } from './controls.js';
import { drawMap, mapPoint } from './map-view.js';
import { dropUI } from './drop-ui.js';
import { icon, markup, silhouette } from './interface.js';
import { clamp, distance } from './map.js';
import { alive, callsigns, supplies } from './match.js';
import { paintBoard } from './standings.js';
import { closestLoot, gunOf, guns } from './combat.js';

const degrees = (n) => Math.round(((n * 180) / Math.PI + 360) % 360);
const labels = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const clock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function compass(canvas, p, now, cues) {
  const yaw = p.yaw;
  const c = canvas.getContext('2d'),
    deg = degrees(yaw);
  c.clearRect(0, 0, 740, 90);
  c.textAlign = 'center';
  for (let i = -11; i <= 11; i++) {
    const a = Math.round(deg / 5) * 5 + i * 5,
      d = (a + 360) % 360,
      x = 370 + (a - deg) * 7.5;
    c.fillStyle = d === 0 ? '#ffe163' : 'white';
    c.fillRect(x - 1, 5, 2, d % 15 ? 8 : 16);
    if (d % 15 === 0 && Math.abs(x - 370) > 48) {
      c.font = '800 ' + (d % 45 ? 21 : 30) + 'px Barlow, sans-serif';
      c.fillText(d % 45 ? d : labels[d / 45], x, 51);
    }
  }
  c.fillStyle = '#132937';
  c.fillRect(332, 3, 76, 45);
  c.font = '800 32px Barlow, sans-serif';
  c.fillStyle = '#ffdc49';
  c.fillText(deg + '°', 370, 37);
  c.beginPath();
  c.moveTo(359, 54);
  c.lineTo(381, 54);
  c.lineTo(370, 67);
  c.fill();
  if (cues) paintDirections(c, cues, p, now);
}
export function createBattle(arena, game, net, stage, switchWorld) {
  const layer = arena.attachShadow({ mode: 'open' }),
    touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
  layer.innerHTML = markup(touch);
  const $ = (id) => layer.getElementById(id);
  const text = (node, str) => {
    if (node.textContent !== String(str)) node.textContent = String(str);
  };
  const set = (id, str) => text($(id), str);
  const label = (id, str) => text($(id).querySelector('span'), str);
  const offline = globalThis.__mosslightPreview === true;
  let view,
    controls,
    drop,
    panel = '',
    focus = true,
    sound = true,
    muted = false,
    backTo = '',
    screenTime = 0;
  const prefs = stage.options;
  let fps = false,
    watched = 0,
    localIndex = -1,
    notice = '',
    offerRide = false,
    expiry = 0,
    feed = [],
    seen = 0,
    damaged = 0,
    attacker = null,
    wasFlying = false,
    hitUntil = 0,
    hitTotal = 0,
    lastTarget = -1,
    paintedMap = -1,
    weaponKey = '',
    result = false,
    watch = false,
    lobbyAt = 0;
  const audio = effects();
  const online = () => game.snapshot.online;
  const name = (p) =>
    !p
      ? 'Unknown'
      : p.index === net.local()?.index
        ? 'You'
        : p.bot
          ? callsigns[p.index]
          : game.players.find((g) => g.id === p.id)?.displayName || 'Ranger ' + (p.index + 1);
  const levels = ['Relaxed', 'Regular', 'Expert'];
  const focusOn = () => net.state?.players[watched];
  function updateSound() {
    audio.set(focus && sound && !muted);
    $('mute').innerHTML = icon(muted || !sound ? 'mute' : 'sound');
  }
  function panelOpen(id = '') {
    panel = id;
    $('hud').hidden = net.screen !== 'play' || id === 'results';
    $('overlay').hidden = !id;
    for (const node of layer.querySelectorAll('#overlay>section')) node.hidden = node.id !== id;
    $('back').hidden = id === 'results';
    if (id === 'scores') paintBoard($, net.state, net.local(), name);
    if (id) {
      controls.reset();
      $(id).scrollTop = 0;
      if (id === 'guide') {
        set('quality', prefs.label('graphics'));
        set('sensitivity', prefs.label('speed'));
        set('cues', prefs.label('cues'));
      }
      if (id === 'chart') {
        const mode = net.state?.mode ?? net.settings.mode;
        set('mapTitle', modes[mode]);
        set(
          'mapNote',
          mode === HUNT
            ? 'The wing marker is your target. Tap to set a team waypoint.'
            : net.state
              ? mode === ARENA
                ? net.local() && net.state.duos && net.state.players[net.local().index ^ 1]?.bot
                  ? 'Tap a safe destination to guide your partner. Purple dots mark dragon eggs.'
                  : 'Tap to mark a destination. Purple dots are dragon eggs. Follow the dashed ring.'
                : 'Tap to mark a destination. The dashed white ring is the next zone.'
              : 'Choose your landing spot as you glide. Buildings and trees provide cover.',
        );
        drawMap($('map'), net.state, focusOn(), true, mode);
      }
      if (id === 'pauseMenu') {
        set('pauseMode', modes[net.settings.mode]);
        set('pauseTitle', online() ? 'In battle' : 'Paused');
        label('retire', online() ? 'End match' : 'Back to island');
        $('retire').hidden = !net.host();
        label('continue', watch ? 'Keep watching' : 'Resume');
      }
    }
    net.pause(!!id && !online() && id !== 'results');
  }
  function toggle(id) {
    if (drop?.active) return;
    if (id === 'scores' && (panel === 'pauseMenu' || panel === 'results')) {
      backTo = panel;
      panelOpen('scores');
      return;
    }
    if (panel) {
      if (panel === 'results') return;
      panelOpen(backTo);
      backTo = '';
    } else if (net.screen === 'play') panelOpen(id);
    else if (id === 'pauseMenu' && net.host()) net.show('island');
  }
  controls = controller(
    $,
    net,
    {
      panel: () => panel || drop?.active,
      focused: () => focus,
      toggle,
      sensitivity: () => prefs.sensitivity,
    },
    touch,
    audio,
  );
  drop = dropUI($, net, online, touch, controls, set);
  layer.addEventListener('pointerdown', () => audio.unlock(), true);
  layer.addEventListener('click', (e) => {
    if (e.target.closest('button')) audio.click();
  });
  function noticeFor(msg, duration = 2, ride = false) {
    notice = msg;
    offerRide = ride;
    expiry = performance.now() / 1000 + duration;
  }
  function spectate(next = true) {
    const s = net.state,
      living = alive(s),
      squad = living.filter((a) => a.team === net.local()?.team),
      options = s.duos && squad.length ? squad : living;
    if (!options.length) return;
    const index = options.findIndex((p) => p.index === watched);
    const ally = !next && options.find((a) => a.team === net.local()?.team);
    watched = (ally || options[next ? (index + 1) % options.length : 0]).index;
    watch = true;
    panelOpen('');
  }
  function ranked(s) {
    if (result) return;
    result = true;
    const p = net.local(),
      ended = s.winner !== null,
      win = p && p.team === s.winner;
    set('verdict', win ? 'Last standing' : ended ? 'Round complete' : 'Ranger down');
    const teamAlive = p && s.duos && alive(s).some((a) => a.team === p.team);
    set(
      'placement',
      win
        ? 'Victory!'
        : teamAlive
          ? 'Teammate alive'
          : p && p.rank
            ? (s.duos ? 'Duo #' : 'Placed #') + p.rank
            : ended
              ? 'Match over'
              : 'Eliminated',
    );
    const victor = s.players
      .filter((q) => q.team === s.winner)
      .map(name)
      .join(' & ');
    const rival = s.players[p?.attacker];
    set(
      'finish',
      ended
        ? win
          ? 'You secured ' + modes[s.mode] + '.'
          : s.winner < 0
            ? 'The storm claimed the island.'
            : victor + ' won the match.'
        : p?.cause <= -4
          ? 'Defeated by ' + dragons[-p.cause - 4].name + '.'
          : rival === p
            ? 'Caught in your own blast.'
            : rival
              ? 'Eliminated by ' + name(rival) + '.'
              : 'Caught in the storm.',
    );
    const hunt = s.mode === HUNT;
    if (hunt) {
      set('verdict', win ? 'Dragon Hunt · 3 / 3' : 'Dragon Hunt · ' + s.cleared + ' / 3');
      set('placement', win ? 'Dragons bonded' : s.time >= 240 ? 'Time’s up' : 'Hunt ended');
      set(
        'finish',
        win
          ? 'Cinder, Skadi and Veyra will answer your call in the island journal.'
          : s.cleared
            ? 'Your bonds are saved. Call a dragon on your next hunt.'
            : 'Move out of the attack circles. Track the dragon and keep firing.',
      );
    } else if (p?.earned) set('finish', $('finish').textContent + ' Dragon bond saved in your journal.');
    const card = $('results'),
      trophies = $('medals');
    card.classList.toggle('won', !!win);
    card.classList.toggle('hunt', hunt);
    trophies.replaceChildren();
    trophies.hidden = !p?.earned;
    if (p?.earned) {
      for (const [id, d] of dragons.entries())
        if (p.earned & (1 << id)) {
          const chip = document.createElement('span');
          chip.innerHTML = icon('dragon');
          chip.append(d.name);
          chip.style.color = ['#ffbe71', '#88ebff', '#cdb5ff'][id];
          trophies.append(chip);
        }
    }
    if (win) {
      audio.victory();
      if (!hunt && stage.awardCrown())
        set('finish', $('finish').textContent + ' Victory crown unlocked in the island journal.');
    }
    $('stats').innerHTML = [
      hunt ? [s.cleared, 'Dragons'] : [p?.kills || 0, 'KOs'],
      [p?.damage || 0, 'Damage'],
      [clock(Math.floor(s.time)), 'Time'],
    ]
      .map(([n, k]) => '<div><b>' + n + '</b>' + k + '</div>')
      .join('');
    $('again').hidden = !net.host() || (online() && !ended);
    $('return').hidden = !net.host();
    $('spectate').hidden = ended;
    label('return', online() ? (ended ? 'Battle room' : 'End match') : 'Back to island');
    if (!net.host() && ended) set('finish', $('finish').textContent + ' Waiting for the host.');
    backTo = '';
    panelOpen('results');
  }
  const briefs = [
    [
      'ISLAND',
      'ARENA',
      'Battle royale  ·  12 rangers',
      'Choose one of 18 districts. Find a dragon egg, outrun the storm and be the last ranger standing.',
    ],
    [
      'DRAGON',
      'HUNT',
      'Solo or co-op  ·  3 dragons',
      'Hunt Cinder, Skadi and Veyra in four minutes. Each victory unlocks a dragon to ride on the island.',
    ],
    [
      'VERDANT',
      'ISLE',
      'Battle royale  ·  12 rangers',
      'Glide onto the outer island. Gear up in coastal villages and outrun the storm.',
    ],
  ];
  function options() {
    const mode = net.settings.mode;
    for (const button of layer.querySelectorAll('[data-mode]')) {
      button.setAttribute('aria-pressed', String(+button.dataset.mode === mode));
      button.disabled = !net.host();
    }
    const [title, sub, info, objective] = briefs[mode];
    set('modeTitle', title);
    set('modeSub', sub);
    set('modeInfo', info);
    set('objective', objective);
    $('front').dataset.mode = mode;
    label('difficulty', levels[net.settings.level]);
    $('difficulty').title =
      (mode === HUNT ? 'Dragon strength' : 'Bots') + ' · ' + levels[net.settings.level];
    label('solo', mode === HUNT ? 'Start hunt' : 'Play solo');
    $('paired').hidden = mode !== ARENA;
    $('paired').title = 'Island Arena with a bot teammate';
  }
  for (const button of layer.querySelectorAll('[data-mode]')) {
    button.onclick = () => {
      if (!net.host()) return;
      net.settings.mode = +button.dataset.mode;
      if (online()) lobby();
      else options();
    };
  }
  function lobby() {
    options();

    const cfg = net.settings,
      members = game.players.filter((p) => p.connected);
    const hunt = cfg.mode === HUNT;
    $('format').parentElement.hidden = $('fill').parentElement.hidden = hunt;
    set('roomLine', members.length + ' / 8 friends connected · Use the invite to add players.');
    $('roster').replaceChildren(
      ...members.map((p, j) => {
        const el = document.createElement('span');
        el.textContent =
          (!hunt && cfg.duos ? 'D' + (1 + (j >> 1)) + ' · ' : '') +
          (p.id === game.snapshot.self ? 'You' : p.displayName) +
          (p.isHost ? ' ★' : '');
        return el;
      }),
    );
    $('classic').hidden = !net.host();
    for (const id of ['format', 'fill', 'level']) $(id).disabled = !net.host();
    set('format', cfg.duos ? 'Duos' : 'Free-for-all');
    set('fill', cfg.bots ? 'Fill to 12' : 'Friends only');
    set('level', levels[cfg.level]);
    $('level').parentElement.hidden = !hunt && !cfg.bots;
    const min = cfg.duos ? 3 : 2,
      short = !hunt && !cfg.bots && members.length < min;
    set(
      'teamLine',
      hunt
        ? 'Hunt together. Each downed dragon brings fallen teammates back and unlocks a mount.'
        : short
          ? 'Connect at least ' + min + ' players or turn on bot fill.'
          : cfg.duos
            ? cfg.mode === ARENA
              ? 'Pairs follow join order. Share pings and rescue a teammate at their beacon.'
              : 'Pairs follow join order. Teammates share pings and cannot hurt each other.'
            : 'Every ranger for themselves. Stay inside the moving ring.',
    );
    $('teamLine').classList.toggle('urgent', short);
    $('deploy').disabled = short || !net.host() || !game.snapshot.connected;
    label('deploy', net.host() ? (hunt ? 'Start hunt' : 'Start match') : 'Waiting for host');
  }
  function showScreen(mode) {
    drop.reset();
    controls.reset();
    panelOpen('');
    backTo = '';
    const play = mode === 'play',
      home = mode === 'home',
      room = mode === 'lobby',
      explore = mode === 'island';
    if (!play) {
      view?.exit();
      stage.exit();
    }
    switchWorld(explore);
    $('front').hidden = play || explore;
    $('home').hidden = !home;
    $('lobby').hidden = !room;
    $('prefs').hidden = !home;
    $('classic').hidden = room && !net.host();
    $('battle').hidden = $('hud').hidden = !play;
    if (room) lobby();
    if (home) options();
    if (play) {
      const p = net.local();
      fuseBeat = -1;
      result = false;
      watch = !p;
      seen = net.state.events.at(-1)?.[0] || 0;
      if (!p) spectate(false);
      else watched = p.index;
      localIndex = p?.index ?? -1;
      controls.init(p);
      expiry = damaged = hitUntil = 0;
      attacker = null;
      feed = [];
      weaponKey = '';
      paintedMap = -1;
      wasFlying = !!p?.chute;
      $('feed').replaceChildren();
      $('hit').hidden = $('partner').hidden = $('pickup').hidden = true;
      $('number').textContent = '';
      $('float').replaceChildren();
      drop.open(net.state);
      stage.enter($('battle'));
      if (!view) view = createView(stage, audio);
      screenTime = performance.now() / 1000;
      if (p && !touch && !net.state.field.wide && navigator.userActivation?.isActive) controls.capture();
    }
  }
  const bind = (id, fn) => ($(id).onclick = fn);
  bind('quality', () => set('quality', prefs.cycle('graphics')));
  bind('sensitivity', () => set('sensitivity', prefs.cycle('speed')));
  bind('cues', () => set('cues', prefs.cycle('cues')));
  controls.tap('perspective', () => {
    fps = !fps;
    set('perspective', fps ? 'TPP' : 'FPP');
  });
  const goHome = () => {
    if (net.host()) net.show(online() ? 'lobby' : 'island');
  };
  for (const id of ['solo', 'paired'])
    bind(id, () => {
      net.settings.partner = id === 'paired';
      net.launch();
    });
  bind('deploy', net.launch);
  bind('again', net.launch);
  bind('classic', () => {
    if (net.host()) net.show('island');
  });
  bind('return', goHome);
  bind('retire', goHome);
  bind('friends', () => {
    if (offline || !game.openRoom) {
      if (!offline) set('offlineInfo', 'Open Invite in the ONVO toolbar to make a room.');
      panelOpen('roomGuide');
    } else game.openRoom();
  });
  bind('format', () => {
    net.settings.duos = !net.settings.duos;
    lobby();
  });
  bind('fill', () => {
    net.settings.bots = !net.settings.bots;
    lobby();
  });
  function difficulty() {
    net.settings.level = (net.settings.level + 1) % 3;
    label('difficulty', levels[net.settings.level]);
    options();
    if (online()) lobby();
  }
  bind('level', difficulty);
  bind('difficulty', difficulty);
  bind('help', () => panelOpen('guide'));
  bind('armory', () => panelOpen('guns'));
  bind('atlas', () => panelOpen('chart'));
  bind('back', () => toggle(''));
  controls.tap('pause', () => panelOpen('pauseMenu'));
  for (const id of ['showBoard', 'finalBoard']) bind(id, () => toggle('scores'));
  bind('how', () => {
    backTo = 'pauseMenu';
    panelOpen('guide');
  });
  bind('continue', () => {
    panelOpen('');
    controls.capture();
  });
  controls.tap('expand', () => panelOpen('chart'));
  controls.tap('cycle', () => spectate());
  bind('spectate', () => spectate(false));
  bind('map', (e) => {
    if (!net.state) return;
    const f = net.state.field,
      { x, z } = mapPoint($('map'), f, e);
    if (f.island ? f.insideMap(x, z) : Math.hypot(x, z) < 121) {
      net.action('pin', x, z);
      panelOpen('');
    }
  });
  bind('mute', () => {
    muted = !muted;
    updateSound();
  });
  function handleEvents(s, p, now) {
    for (const [idx, type, a, b, n, head] of s.events) {
      if (idx <= seen) continue;
      seen = idx;
      if (type === 'spawn' && s.mode === HUNT && a > 0) {
        const id = (a + 2) % 3;
        if (!mounted(p) && p.bonds & (1 << id))
          noticeFor(
            dragons[id].name + ' counters ' + dragons[a].name + ' · ' + (touch ? 'Ride' : 'T'),
            2.1,
          );
      }
      if (type === 'build' && a === p.index) audio.grow(b === 1);
      if (type === 'blocked' && a === p.index) noticeFor('Wall blocked · Aim for open ground', 1.45);
      if (type === 'slash') {
        const source = s.players[a];
        const pan = Math.sin(Math.atan2(source.x - p.x, p.z - source.z) - p.yaw);
        const hit = b !== undefined;
        audio.slash(source === p ? 1 : 0.64 / (1 + distance(source, p) * 0.085), pan, hit);
        if (hit) view.effects.erupt(b / 10, n / 10, head / 10, 0x88ffb6, 17, 0.81);
      }
      if (type === 'break') view.effects.erupt(a / 10, b / 10, n / 10, 0x68bb5d, 24);
      if (type === 'bond' && a === p.index) noticeFor(dragons[b].name + ' ready', 3.1, true);
      if (type === 'fall' && a === p.index) noticeFor('Wings broken · Glide to safety');
      if (type === 'warn' && b === p.index) audio.warn(a);
      if (type === 'impact') {
        audio.breath(a, 0.79);
        view.effects.erupt(b / 10, n / 10, head / 10, dragons[a].glow, 36, 1.3);
      }
      if (type === 'chain') {
        const source = s.players[a] ?? s.boss,
          dest = s.players[b] ?? s.boss;
        if (source && dest)
          view.effects.cast({ ...source, y: source.y + 1 }, { ...dest, y: dest.y + 1 }, 2, now);
      }
      if (type === 'slain') {
        audio.blast();
        const d = s.boss;
        if (d) view.effects.erupt(d.x, d.y, d.z, dragons[b].glow, 69, 1.6);
        const ally = s.players[a]?.team === p.team;
        noticeFor(
          ally
            ? dragons[b].name + ' defeated'
            : p.earned & (1 << b)
              ? dragons[b].name + ' assist · Bond saved'
              : name(s.players[a]) + ' defeated ' + dragons[b].name,
          3.8,
          ally,
        );
      }
      if (type === 'revive' && s.players[a].team === p.team) {
        audio.grow(true);
        const ally = s.players[b];
        view.effects.erupt(ally.x, ally.y + 0.7, ally.z, 0x63ffe1, 27, 0.91);
        noticeFor(name(ally) + ' back in action');
      }
      if (type === 'blast') {
        view.burst(a / 10, b / 10, n / 10, true);
        audio.blast();
      }
      if (type === 'drop') noticeFor('Kestrel supply drop • Check map');
      if (type === 'get' && a === p.index && b !== 11)
        noticeFor(
          b < 6 ? guns[b].name + ' equipped' : b === 10 ? 'Kestrel + supplies' : supplies[b] + ' collected',
          1.45,
        );
      if (type === 'hit') {
        if (head & 2 && s.players[b]) {
          const target = s.players[b];
          if (s.field.island) view.effects.erupt(target.x, target.y + 1, target.z, 0x68e8ff, 21, 0.78);
          else view.burst(target.x, target.y + 1, target.z, false, true);
          if (p.index === b) audio.crack();
        }
        if (p.index === a && a !== b) {
          hitTotal = hitUntil > now && b === lastTarget ? hitTotal + n : n;
          lastTarget = b;
          hitUntil = now + 0.26;
          audio.hit(head & 1);
          if (head & 2) audio.crack();
          $('hit').hidden = false;
          $('number').style.color = $('hit').style.color =
            head & 2 ? '#80efff' : head & 1 ? '#ffd03c' : 'white';
          set('number', (head & 2 ? 'BREAK ' : head & 1 ? 'HEAD ' : '') + hitTotal);
        }
        if (b === p.index) {
          damaged = now + 0.8;
          attacker = a === 12 ? s.boss : s.players[a];
        }
      }
      if (type === 'out' && s.players[a]) {
        const dead = s.players[a],
          by = s.players[b];
        view.burst(dead.x, dead.y + 0.92, dead.z, true, true);
        if (a === p.index) {
          p.attacker = b;
          attacker = by;
        }
        if (b === p.index && a !== b)
          noticeFor(
            (dead.rescueUntil > s.time ? 'Downed ' : 'Eliminated ') +
              name(dead) +
              (head ? '  +' + head + ' armor' : ''),
          );
        const el = document.createElement('div');
        el.innerHTML = icon(
          n === -1
            ? 'storm'
            : n === -2
              ? 'grenade'
              : n === -3
                ? 'exit'
                : n === 9
                  ? 'blade'
                  : n <= -4 || n >= 6
                    ? 'dragon'
                    : 'gun',
        );
        el.prepend(
          document.createTextNode(
            by ? name(by) : n === -1 ? 'Storm' : n <= -4 ? dragons[-4 - n].name : 'Left',
          ),
        );
        el.append(document.createTextNode(name(dead)));
        $('feed').prepend(el);
        feed.push({ el, until: now + 4 });
      }
    }
    while (feed.length && (feed[0].until < now || feed.length > 3)) feed.shift().el.remove();
  }
  const pins = [];
  function floatTag(index, pt, str, color) {
    let el = pins[index];
    if (!el || !el.isConnected) {
      el = document.createElement('div');
      $('float').append(el);
      pins[index] = el;
    }
    el.hidden = !pt;
    if (pt) {
      el.style.left = pt.x + 'px';
      el.style.top = pt.y + 'px';
      text(el, str);
      el.style.color = color;
    }
  }
  function abilities(s, p) {
    const island = s.field.island,
      riding = mounted(p),
      boss = s.boss;
    const active = boss?.hp > 0 && (s.mode === HUNT || distance(p, boss) < (boss.enraged ? 85 : 37));
    $('powers').hidden = watch || !island || p.chute;
    $('energy').hidden = !island;
    $('reload').hidden = $('belt').hidden = riding;
    $('blade').hidden = !island || p.chute;
    $('blade').classList.toggle('slashing', !!p.cut);
    $('bossBar').hidden = !active;
    $('perspective').disabled = riding;
    $('shoot').classList.toggle('dragon', riding);
    if (!island) return;
    $('wall').hidden = $('bloom').hidden = riding;
    $('wall').disabled = p.energy < wallCost || !p.grounded || !!p.buildWait;
    $('bloom').disabled = p.energy < bloomCost || !p.grounded || !!p.buildWait || !!p.springWait;
    $('ride').hidden = !p.bonds;
    $('ride').disabled = !!p.rest;
    $('cycleDragon').hidden = riding || !(p.bonds & (p.bonds - 1));
    $('track').hidden = !active;
    $('track').classList.toggle('on', controls.tracking);
    label('track', controls.tracking ? 'Locked' : 'Track');
    const mountName = dragons[p.element].name;
    label('ride', riding ? 'Land' : p.rest ? Math.ceil(p.rest) + 's' : 'Ride');
    label('cycleDragon', mountName);
    $('ride').setAttribute('aria-label', riding ? 'Dismount' : 'Ride ' + mountName);
    $('cycleDragon').setAttribute('aria-label', 'Switch dragon. Selected ' + mountName);
    $('ride').title = riding ? 'Dismount (T)' : 'Ride ' + dragons[p.element].name + ' (T)';
    $('ride').classList.toggle('on', riding);
    if (active) {
      const d = dragons[boss.id];
      set(
        'bossStep',
        s.mode === HUNT
          ? boss.hp < 0.43 * boss.maxHP
            ? 'Fury'
            : s.cleared + 1 + ' / 3'
          : boss.enraged
            ? 'Enraged'
            : 'Wild',
      );
      set('bossName', d.name);
      set('bossHP', boss.hp + ' / ' + boss.maxHP);
      const bar = $('bossLife').firstElementChild;
      bar.style.width = (100 * boss.hp) / boss.maxHP + '%';
      bar.style.background = ['#ff8247', '#7ce2ff', '#cd9bff'][boss.id];
      $('bossBar').classList.toggle('charged', !!boss.attack && !boss.attack.hit);
    }
  }
  let fuseBeat = -1;
  function paint(s, p, now, r, project, locked, aim, cover) {
    abilities(s, p);
    const hunt = s.mode === HUNT,
      riding = mounted(p),
      attack = s.boss?.attack;
    const incoming = attack && !attack.hit && danger(s, p);
    const hazard =
      attack?.hit &&
      Math.abs(attack.y - p.y) < 1.95 &&
      marks(s.boss).some((a) => distance(a, p) < a.r * 0.91);
    const guarded = (incoming || hazard) && sheltered(s.field, s.boss, p);
    const closest = nearbyGrenade(s, p);
    const beat = closest ? Math.round(closest.fuse * 4) : -1;
    if (beat !== fuseBeat && closest && !watch)
      audio.fuse(Math.sin(Math.atan2(closest.x - p.x, p.z - closest.z) - p.yaw), closest.fuse);
    fuseBeat = beat;
    $('ribbon').classList.toggle('warning', !!closest || (!!(incoming || hazard) && !guarded));

    const g = gunOf(p),
      slot = p.bag[p.slot],
      outside = !hunt && distance(p, r) > r.r;
    const lost = fallen(s, p);
    const live = net.state,
      player = live.players[p.index];
    const help = canRescue(live, player);
    const timeLeft = lost ? Math.ceil(lost.rescueUntil - s.time) : 0;
    if (now - paintedMap > 0.079 || paintedMap < 0) {
      paintedMap = now;
      drawMap($('mini'), s, p);
      if (panel === 'chart') drawMap($('map'), s, p, true);
      compass($('compass'), p, now, prefs.hints && view.cues);
    }
    for (const el of pins) if (el) el.hidden = true;
    if (closest) {
      const label = project(closest.x, closest.y + 0.73, closest.z);
      if (label) floatTag(13, label, '! ' + Math.max(0.1, closest.fuse).toFixed(1) + 's', '#ff9e7d');
    }
    if (lost && !help) {
      const spot = project(lost.x, lost.y + 3.68, lost.z);
      const angle = Math.atan2(lost.x - p.x, p.z - lost.z) - p.yaw;
      const pt = spot
        ? { x: clamp(spot.x, 65, innerWidth - 65), y: clamp(spot.y, 140, innerHeight - 65) }
        : { x: innerWidth * (Math.sin(angle) > 0 ? 0.81 : 0.19), y: innerHeight * 0.42 };
      floatTag(14, pt, '✚ ' + Math.ceil(distance(p, lost)) + 'm · ' + timeLeft + 's', '#8affdc');
    }
    const mark = s.markers[p.team];
    if (mark?.end > s.time) {
      const angle = Math.atan2(mark.x - p.x, p.z - mark.z);
      const height = s.field.island ? s.field.floor(mark.x, mark.z, Infinity, 0.25) + 1.8 : 7.8;
      const v = project(mark.x, height, mark.z);
      // Keep the full label on screen as a ping crosses the edge of the view.
      const pin = v
        ? {
            x: clamp(v.x, 47, innerWidth - 47),
            y: clamp(v.y, Math.min(150, innerHeight * 0.39), innerHeight - 88),
          }
        : { x: innerWidth * (Math.sin(angle - p.yaw) > 0 ? 0.83 : 0.17), y: innerHeight * 0.41 };
      floatTag(0, pin, '◆ ' + Math.round(distance(p, mark)) + 'm', '#ffdf49');
    }
    for (const a of s.players)
      if (a !== p && a.team === p.team && a.hp > 0)
        floatTag(1 + a.index, project(a.x, a.y + 2.6, a.z), name(a) + ' · ' + a.hp, '#7effd3');
    // A teammate behind the camera should be just as easy to find as
    // one in front. Keep this strip clear of the minimap and compass.
    const me = net.local();
    const mate = me && s.duos && s.players[me.index ^ 1];
    const strip = $('partner');
    strip.hidden = !mate || (watch && !me.hp && p.team !== me.team);
    if (!strip.hidden) {
      set('partnerName', name(mate));
      const beacon = mate.rescueUntil - s.time;
      set(
        'partnerRange',
        mate.rescuing
          ? 'Rescuing'
          : mate.hp
            ? Math.round(distance(me, mate)) + ' m'
            : beacon > 0
              ? Math.ceil(beacon) + 's'
              : 'Out',
      );
      strip.classList.toggle('hurt', mate.hp < 40);
      strip.lastElementChild.style.transform = 'scaleX(' + mate.hp / 100 + ')';
    }
    set('alive', alive(s).length);
    set('kills', hunt ? s.cleared : p.kills);
    set('scoreLabel', hunt ? '/ 3' : 'KO');
    label(
      'countdown',
      hunt ? 'HUNT ' + clock(r.seconds) : (r.closing ? 'CLOSING ' : 'STORM ') + clock(r.seconds),
    );
    $('countdown').style.color = r.closing ? '#8fedff' : 'white';
    $('scope').hidden = riding || aim < 0.77 || g.zoom < 2.8;
    $('target').hidden = p.chute || watch;
    $('target').className = (locked ? 'hot ' : '') + (aim > 0.5 ? 'zoom' : '');
    $('target').style.setProperty(
      '--gap',
      7 + (p.heat || 0) * 6 + (p.move ? 4 : 0) + (g.pellets ? 14 : 0) + 'px',
    );
    const recent = damaged > now;
    $('danger').style.background = recent
      ? 'radial-gradient(ellipse,transparent 42%,#e43c2877)'
      : outside
        ? 'radial-gradient(ellipse,#3448db48 30%,#4746e8ac)'
        : p.hp < 30
          ? 'radial-gradient(ellipse,transparent 54%,#b825254a)'
          : 'none';
    $('wound').hidden = !recent || !attacker;
    if (recent && attacker)
      $('wound').style.transform =
        'translate(-50%,-50%) rotate(' + (Math.atan2(attacker.x - p.x, p.z - attacker.z) - p.yaw) + 'rad)';
    if (hitUntil < now) {
      $('hit').hidden = true;
      set('number', '');
    }
    const rideHint = offerRide && !riding && !p.rest && p.bonds && !watch;
    set('message', now < expiry ? notice + (rideHint ? (touch ? ' · Tap Ride' : ' · T to ride') : '') : '');
    const boundary = outside ? r : r.next,
      gap = Math.ceil(distance(p, boundary) - boundary.r);
    const bearing = Math.atan2(boundary.x - p.x, p.z - boundary.z) - p.yaw;
    const course =
      '↑↗→↘↓↙←↖'[((Math.round((bearing * 4) / Math.PI) % 8) + 8) % 8] + ' Safe zone · ' + gap + 'm';
    set(
      'ribbon',
      closest
        ? 'Grenade · Move away'
        : guarded
          ? 'In cover'
          : hazard
            ? ['Leave the fire', 'Leave the ice', 'Leave the storm'][s.boss.id]
            : incoming
              ? 'Dodge · ' + Math.max(0.1, attack.at - s.time).toFixed(1) + 's'
              : watch && hunt
                ? 'Revive at the next victory'
                : watch && lost
                  ? 'Rescue window · ' + timeLeft + 's'
                  : lost && !help
                    ? 'Rescue teammate · ' + timeLeft + 's'
                    : hunt && !s.boss?.hp
                      ? s.cleared === 3
                        ? 'All dragons defeated'
                        : s.cleared
                          ? 'Next dragon approaching'
                          : 'Find the dragon'
                      : hunt && !controls.tracking && s.time < 6
                        ? touch
                          ? 'Tap Track to follow'
                          : 'Y  Track dragon   ·   Hold fire'
                        : hunt
                          ? ''
                          : s.field.wide && !p.chute && gap > 0 && (outside || r.closing || r.seconds < 19)
                            ? course
                            : outside
                              ? 'Outside the zone · Move in'
                              : p.chute
                                ? touch
                                  ? 'Glide · Push stick to dive'
                                  : 'WASD  Glide    /    Shift  Dive'
                                : r.seconds < 6
                                  ? r.closing
                                    ? 'Zone closing'
                                    : 'Storm in ' + r.seconds + 's'
                                  : '',
    );
    set(
      'centerNote',
      controls.aimingFrag
        ? 'Release to throw · ' + hud.throwRange + 'm'
        : p.mantle
          ? 'Climbing'
          : p.slide
            ? 'Sliding'
            : p.glide
              ? 'Gliding'
              : p.chill
                ? 'Chilled'
                : riding && p.dash
                  ? 'Wing dash'
                  : p.reload > 0
                    ? 'Reloading  ' + p.reload.toFixed(1) + 's'
                    : p.heal > 0
                      ? (p.rescuing ? 'Rescuing  ' : 'First aid  ') + p.heal.toFixed(1) + 's'
                      : cover?.hp && !watch
                        ? (cover.index !== undefined ? 'Cache ' : 'Wall ') + cover.hp + ' HP'
                        : p.crouch
                          ? 'Crouched'
                          : '',
    );
    for (const [id, n, max] of [
      ['energy', riding ? p.wingHP : Math.floor(p.energy || 0), riding ? wingHealth : 100],
      ['shield', p.armor, 75],
      ['life', p.hp, 100],
    ]) {
      const row = $(id);
      text(row.lastChild, n);
      row.querySelector('em').style.width = (n / max) * 100 + '%';
      if (id === 'life') row.querySelector('em').style.background = n < 32 ? '#ff6657' : '#86f9ad';
    }
    $('frag').classList.toggle('primed', controls.aimingFrag);
    text($('frag').lastChild, p.frag);
    text($('heal').lastChild, p.med);
    $('weapon').disabled = riding;
    $('weapon').setAttribute('aria-label', riding ? powers[p.mount].name : 'Switch weapon');
    const k = riding
      ? 'dragon' + p.mount + '-' + Math.ceil(p.flight)
      : [slot.id, slot.ammo, slot.stock].join('-');
    if (weaponKey !== k) {
      weaponKey = k;
      $('weapon').innerHTML = riding
        ? icon('dragon') +
          '<div>' +
          dragons[p.mount].name +
          '<span>' +
          powers[p.mount].name +
          '</span></div><strong>' +
          Math.ceil(p.flight) +
          's</strong>'
        : silhouette(slot.id) +
          '<div>' +
          g.name +
          '<span>' +
          g.tag +
          '</span></div><strong>' +
          slot.ammo +
          '</strong><small>/ ' +
          (slot.id === 1 ? '∞' : slot.stock) +
          '</small>';
    }
    const pick = !watch && !riding && !p.chute && closestLoot(live, player);
    $('pickup').hidden = (!pick && (!help || watch)) || !!(p.rescuing && p.heal);
    if (help && !watch) {
      const key = 'rescue' + timeLeft;
      if ($('pickup').dataset.item !== key) {
        $('pickup').dataset.item = key;
        $('pickup').innerHTML =
          (touch ? icon('hp') : '<kbd>E</kbd>') + ' Rescue teammate <b>' + timeLeft + 's</b>';
      }
    } else if (pick) {
      const name = pick.k < 6 ? guns[pick.k].name : supplies[pick.k];
      if ($('pickup').dataset.item !== name) {
        $('pickup').dataset.item = name;
        $('pickup').innerHTML = (touch ? icon('pack') : '<kbd>E</kbd>') + ' Pick up <b>' + name + '</b>';
      }
    }
    $('bottom').hidden = $('portable').hidden = watch;
    $('watch').hidden = !watch;
    if (watch) text($('watch').firstChild, 'Spectating ' + name(p));
    set(
      'hint',
      riding
        ? 'Fire  ·  Space dash / climb  ·  C dive'
        : now - screenTime < 13
          ? s.field.island
            ? 'LMB Fire  ·  RMB Aim  ·  C Slide  ·  V View'
            : 'LMB Fire  ·  RMB Aim  ·  V View  ·  M Map'
          : '',
    );
    $('net').hidden = game.snapshot.connected && !game.snapshot.hostReturnAt && !net.waiting;
  }
  const hud = {
    paint,
    get aimingFrag() {
      return controls.aimingFrag;
    },
    fired: (g) => controls.recoil(g),
  };
  function frame(nowMs) {
    const now = nowMs / 1000,
      dt = Math.min(0.18, Math.max(0, now - last));
    last = now;
    requestAnimationFrame(frame);
    const play = net.screen === 'play';
    let kick = 0;
    if (play) kick = controls.frame(dt, net.local());
    hud.pressed = play && !net.host() && !!controls.state.pressed;
    net.update(dt, now, controls.state);
    if (net.screen === 'lobby' && now - lobbyAt > 0.35) {
      lobbyAt = now;
      lobby();
    }
    const s = net.state;
    if (!s || !focus) return;
    const me = net.local();
    if (panel === 'scores' && online() && now - lobbyAt > 0.35) {
      lobbyAt = now;
      paintBoard($, s, me, name);
    }
    if (me && me.index !== localIndex) {
      localIndex = me.index;
      watch = false;
      watched = me.index;
      controls.init(me);
      result = false;
    }
    if (!drop.update(s, focusOn() || s.players[0])) return;
    if (me && wasFlying && !me.chute) {
      wasFlying = false;
      if (!s.field.wide) controls.state.pitch = !s.bots && s.players.length === 2 ? 0 : -0.068;
    }
    handleEvents(s, focusOn() || s.players[0], now);
    if (
      me &&
      (s.mode === HUNT ||
        (s.duos && s.mode === ARENA && s.players.some((a) => a.team === me.team && a.hp))) &&
      s.winner === null
    ) {
      if (!me.hp && !watch) spectate(false);
      if (me.hp && watch) {
        watched = me.index;
        watch = false;
        controls.init(me);
        noticeFor(s.mode === HUNT ? 'Back in the hunt' : 'Rescued · Back in action');
      }
    } else if (me && !me.hp && !result) ranked(s);
    if (s.winner !== null && (!result || !$('spectate').hidden)) {
      result = false;
      ranked(s);
    }
    if (!focusOn()?.hp && watch && s.winner === null) spectate();
    const p = focusOn() || s.players[0];
    const free = !watch && me && me.hp > 0;
    const yaw = free ? controls.state.yaw : p.yaw,
      pitch = free ? controls.state.pitch + kick : p.pitch;
    // A paused offline view can keep its last frame. Live rooms still
    // update under menus so friends and the storm remain in sync.
    const viewport = innerWidth + 'x' + innerHeight;
    if (
      !panel ||
      (online() && panel !== 'results') ||
      now - screenTime < 0.5 ||
      viewport !== lastViewport
    ) {
      lastViewport = viewport;
      const picture = net.picture();
      view.draw(
        picture,
        picture.players[p.index],
        dt,
        yaw,
        p.chute && !s.field.wide ? Math.min(-0.18, pitch) : pitch,
        free && controls.state.aim,
        hud,
        now,
        fps && free,
        prefs.preset,
      );
    }
  }
  let lastViewport = '';
  let last = performance.now() / 1000;
  requestAnimationFrame(frame);
  return {
    showScreen,
    focus(active) {
      focus = active;
      if (!active) controls.reset();
      net.pause(!focus || (!!panel && panel !== 'results'));
      updateSound();
    },
    look(x, y) {
      controls.invert(x, y);
    },
    sound(v) {
      sound = v;
      updateSound();
    },
  };
}
