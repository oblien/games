import { effects } from './fx.js';
import { createView } from './view.js';
import { controller } from './controls.js';
import { drawMap } from './map-view.js';
import { icon, markup, silhouette } from './interface.js';
import { clamp, distance } from './map.js';
import { alive, callsigns, supplies } from './match.js';
import { closestLoot, gunOf, guns } from './combat.js';

const degrees = (n) => Math.round(((n * 180) / Math.PI + 360) % 360);
const labels = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const clock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function compass(canvas, yaw) {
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
}
export function createBattle(arena, game, net, switchWorld) {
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
    panel = '',
    focus = true,
    sound = true,
    muted = false,
    backTo = '',
    screenTime = 0;
  let fidelity = 0,
    sensitivity = 1;
  let fps = false,
    watched = 0,
    localIndex = -1,
    notice = '',
    expiry = 0,
    feed = [],
    seen = 0,
    damaged = 0,
    attacker = null,
    wasFlying = false,
    hitUntil = 0,
    hitTotal = 0,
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
      : p === net.local()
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
    if (id) {
      controls.reset();
      $(id).scrollTop = 0;
      if (id === 'chart') {
        set(
          'mapNote',
          net.state
            ? 'Tap to mark a destination. The dashed white ring is the next zone.'
            : 'Choose your landing spot as you glide. Buildings and trees provide cover.',
        );
        drawMap($('map'), net.state, focusOn(), true);
      }
      if (id === 'pauseMenu') {
        set('pauseTitle', online() ? 'In battle' : 'Paused');
        label('retire', online() ? 'End match' : 'Back to island');
        $('retire').hidden = !net.host();
        label('continue', watch ? 'Keep watching' : 'Resume');
      }
    }
    net.pause(!!id && !online() && id !== 'chart' && id !== 'results');
  }
  function toggle(id) {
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
      panel: () => panel,
      focused: () => focus,
      toggle,
      sensitivity: () => [0.68, 1, 1.35, 1.72][sensitivity],
    },
    touch,
    audio,
  );
  layer.addEventListener('pointerdown', () => audio.unlock(), true);
  layer.addEventListener('click', (e) => {
    if (e.target.closest('button')) audio.click();
  });
  function noticeFor(msg, duration = 2) {
    notice = msg;
    expiry = performance.now() / 1000 + duration;
  }
  function spectate(next = true) {
    const s = net.state,
      options = alive(s);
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
          ? 'You secured Verdant Isle.'
          : s.winner < 0
            ? 'The storm claimed the island.'
            : victor + ' won the match.'
        : rival === p
          ? 'Caught in your own blast.'
          : rival
            ? 'Eliminated by ' + name(rival) + '.'
            : 'Caught in the storm.',
    );
    $('stats').innerHTML = [
      [p?.kills || 0, 'KOs'],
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
    panelOpen('results');
  }
  function lobby() {
    const cfg = net.settings,
      members = game.players.filter((p) => p.connected);
    set('roomLine', members.length + ' / 8 friends connected · Use the invite to add players.');
    $('roster').replaceChildren(
      ...members.map((p, j) => {
        const el = document.createElement('span');
        el.textContent =
          (cfg.duos ? 'D' + (1 + (j >> 1)) + ' · ' : '') +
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
    $('level').parentElement.hidden = !cfg.bots;
    const min = cfg.duos ? 3 : 2,
      short = !cfg.bots && members.length < min;
    set(
      'teamLine',
      short
        ? 'Connect at least ' + min + ' players or turn on bot fill.'
        : cfg.duos
          ? 'Pairs follow join order. Teammates share map pings and cannot hurt each other.'
          : 'Every ranger for themselves. Stay inside the moving ring.',
    );
    $('deploy').disabled = short || !net.host() || !game.snapshot.connected;
    label('deploy', net.host() ? 'Start match' : 'Waiting for host');
  }
  function showScreen(mode) {
    controls.reset();
    panelOpen('');
    backTo = '';
    const play = mode === 'play',
      home = mode === 'home',
      room = mode === 'lobby',
      explore = mode === 'island';
    switchWorld(explore);
    $('front').hidden = play || explore;
    $('home').hidden = !home;
    $('lobby').hidden = !room;
    $('prefs').hidden = !home;
    $('classic').hidden = room && !net.host();
    $('battle').hidden = $('hud').hidden = !play;
    if (room) lobby();
    if (play) {
      const p = net.local();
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
      $('hit').hidden = true;
      $('number').textContent = '';
      $('float').replaceChildren();
      if (!view) view = createView($('battle'), audio);
      screenTime = performance.now() / 1000;
      if (p && !touch && navigator.userActivation?.isActive) controls.capture();
    }
  }
  const bind = (id, fn) => ($(id).onclick = fn);
  bind('quality', () => {
    fidelity = (fidelity + 1) % 3;
    set('quality', ['Auto', 'High', 'Performance'][fidelity]);
  });
  bind('sensitivity', () => {
    sensitivity = (sensitivity + 1) % 4;
    set('sensitivity', ['Low', 'Normal', 'High', 'Very high'][sensitivity]);
  });
  bind('perspective', () => {
    fps = !fps;
    set('perspective', fps ? 'TPP' : 'FPP');
  });
  const goHome = () => {
    if (net.host()) net.show(online() ? 'lobby' : 'island');
  };
  bind('solo', net.launch);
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
    $('difficulty').title = 'Bots · ' + levels[net.settings.level];
    if (online()) lobby();
  }
  bind('level', difficulty);
  bind('difficulty', difficulty);
  bind('help', () => panelOpen('guide'));
  bind('armory', () => panelOpen('guns'));
  bind('atlas', () => panelOpen('chart'));
  bind('back', () => toggle(''));
  bind('pause', () => panelOpen('pauseMenu'));
  bind('how', () => {
    backTo = 'pauseMenu';
    panelOpen('guide');
  });
  bind('continue', () => {
    panelOpen('');
    controls.capture();
  });
  bind('expand', () => panelOpen('chart'));
  bind('cycle', () => spectate());
  bind('spectate', () => spectate(false));
  bind('map', (e) => {
    if (!net.state) return;
    const b = $('map').getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * 250 - 125,
      z = ((e.clientY - b.top) / b.height) * 250 - 125;
    if (Math.hypot(x, z) < 121) {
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
      if (type === 'blast') {
        view.burst(a / 10, b / 10, n / 10, true);
        audio.blast();
      }
      if (type === 'drop') noticeFor('Kestrel supply drop • Check map');
      if (type === 'get' && a === p.index)
        noticeFor(
          b < 6 ? guns[b].name + ' equipped' : b === 10 ? 'Kestrel + supplies' : supplies[b] + ' collected',
          1.45,
        );
      if (type === 'hit') {
        if (p.index === a && a !== b) {
          hitTotal = hitUntil > now ? hitTotal + n : n;
          hitUntil = now + 0.26;
          audio.hit(head);
          $('hit').hidden = false;
          $('number').style.color = $('hit').style.color = head ? '#ffd03c' : 'white';
          set('number', (head ? 'HEAD ' : '') + hitTotal);
        }
        if (b === p.index) {
          damaged = now + 0.8;
          attacker = s.players[a];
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
        if (b === p.index && a !== b) noticeFor('Eliminated ' + name(dead) + '  +15 armor');
        const el = document.createElement('div');
        el.innerHTML = icon(n === -1 ? 'storm' : n === -2 ? 'grenade' : n === -3 ? 'exit' : 'gun');
        el.prepend(document.createTextNode(by ? name(by) : n === -1 ? 'Storm' : 'Left'));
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
  function paint(s, p, now, r, project, locked, aim) {
    const g = gunOf(p),
      slot = p.bag[p.slot],
      outside = distance(p, r) > r.r;
    if (now - paintedMap > 0.079 || paintedMap < 0) {
      paintedMap = now;
      drawMap($('mini'), s, p);
      if (panel === 'chart') drawMap($('map'), s, p, true);
      compass($('compass'), p.yaw);
    }
    for (const el of pins) if (el) el.hidden = true;
    const mark = s.markers[p.team];
    if (mark?.end > s.time) {
      const angle = Math.atan2(mark.x - p.x, p.z - mark.z);
      const v = project(mark.x, 7.8, mark.z);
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
    set('alive', alive(s).length);
    set('kills', p.kills);
    label('countdown', (r.closing ? 'CLOSING ' : 'STORM ') + clock(r.seconds));
    $('countdown').style.color = r.closing ? '#8fedff' : 'white';
    $('scope').hidden = aim < 0.77 || g.zoom < 2.8;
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
    set('message', now < expiry ? notice : '');
    set(
      'ribbon',
      outside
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
      p.reload > 0
        ? 'Reloading  ' + p.reload.toFixed(1) + 's'
        : p.heal > 0
          ? 'First aid  ' + p.heal.toFixed(1) + 's'
          : p.crouch
            ? 'Crouched'
            : '',
    );
    for (const [id, n, max] of [
      ['shield', p.armor, 75],
      ['life', p.hp, 100],
    ]) {
      const row = $(id);
      text(row.lastChild, n);
      row.querySelector('em').style.width = (n / max) * 100 + '%';
      if (id === 'life') row.querySelector('em').style.background = n < 32 ? '#ff6657' : '#86f9ad';
    }
    text($('frag').lastChild, p.frag);
    text($('heal').lastChild, p.med);
    const k = [slot.id, slot.ammo, slot.stock].join('-');
    if (weaponKey !== k) {
      weaponKey = k;
      $('weapon').innerHTML =
        silhouette(slot.id) +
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
    const pick = !watch && !p.chute && closestLoot(s, p);
    $('pickup').hidden = !pick;
    if (pick) {
      const name = pick.k < 6 ? guns[pick.k].name : supplies[pick.k];
      if ($('pickup').dataset.item !== name) {
        $('pickup').dataset.item = name;
        $('pickup').innerHTML = (touch ? icon('pack') : '<kbd>E</kbd>') + ' Pick up <b>' + name + '</b>';
      }
    }
    $('bottom').hidden = $('portable').hidden = watch;
    $('watch').hidden = !watch;
    if (watch) text($('watch').firstChild, 'Spectating ' + name(p));
    set('hint', now - screenTime < 13 ? 'LMB Fire   ·   RMB Aim   ·   V View   ·   M Map' : '');
    $('net').hidden = game.snapshot.connected && !game.snapshot.hostReturnAt && !net.waiting;
  }
  const hud = { paint, fired: (g) => controls.recoil(g) };
  function frame(nowMs) {
    const now = nowMs / 1000,
      dt = Math.min(0.18, Math.max(0, now - last));
    last = now;
    requestAnimationFrame(frame);
    const play = net.screen === 'play';
    let kick = 0;
    if (play) kick = controls.frame(dt, net.local());
    net.update(dt, now, controls.state);
    if (net.screen === 'lobby' && now - lobbyAt > 0.35) {
      lobbyAt = now;
      lobby();
    }
    const s = net.state;
    if (!s || !focus) return;
    const me = net.local();
    if (me && me.index !== localIndex) {
      localIndex = me.index;
      watch = false;
      watched = me.index;
      controls.init(me);
      result = false;
    }
    if (me && wasFlying && !me.chute) {
      wasFlying = false;
      controls.state.pitch = !s.bots && s.players.length === 2 ? 0 : -0.068;
    }
    handleEvents(s, focusOn() || s.players[0], now);
    if (me && !me.hp && !result) ranked(s);
    if (s.winner !== null && (!result || !$('spectate').hidden)) {
      result = false;
      ranked(s);
    }
    if (!focusOn()?.hp && watch && s.winner === null) spectate();
    const p = focusOn() || s.players[0];
    const free = !watch && me && me.hp > 0;
    const yaw = free ? controls.state.yaw : p.yaw,
      pitch = free ? controls.state.pitch + kick : p.pitch;
    if (panel !== 'results' || now - screenTime < 0.5)
      view.draw(
        s,
        p,
        dt,
        yaw,
        p.chute ? Math.min(-0.18, pitch) : pitch,
        free && controls.state.aim,
        hud,
        now,
        fps && free,
        fidelity,
      );
  }
  let last = performance.now() / 1000;
  requestAnimationFrame(frame);
  return {
    showScreen,
    focus(active) {
      focus = active;
      if (!active) controls.reset();
      net.pause(!focus || (!!panel && panel !== 'chart' && panel !== 'results'));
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
