import styles from './style.css';
import {
  rooms,
  stations,
  corridors,
  colors,
  paints,
  hatches,
  place,
  clock,
  WIDTH,
  HEIGHT,
  tasks,
  SCREENS,
} from './layout.js';
import { nearStation, distance } from './deck.js';
import { taskView } from './tasks.js';
import { cover, miniMap, closestTask } from './scene.js';
import { portrait } from './actors.js';
// Everybody as they look right now. Refreshed with every state.
let looks = [];
const pictures = new Map();
function face(i, full = false) {
  const key = i + ':' + (looks[i] ?? '') + ':' + full;
  if (!pictures.has(key)) {
    if (pictures.size > 60) pictures.clear();
    pictures.set(key, portrait(i, looks[i], full));
  }
  return '<img class="face" alt="" src="' + pictures.get(key) + '">';
}
const icons = {
  sonar:
    '<circle cx="12" cy="12" r="9"/><path d="M12 12 20 5 M7 12a5 5 0 0 0 10 0M12 3v2M3 12h2"/><circle cx="10" cy="8" r="1"/>',
  breach: '<path d="M12 2C10 6 4 11 4 15a8 7 0 0 0 16 0c0-4-6-9-8-13Z M12 10v4m0 3v1"/>',
  crew: '<path d="M10 6h4m-9 5V6c0-1 .7-2 2-2h10c1.3 0 2 1 2 2v13c0 1-.7 2-2 2H7c-1.3 0-2-1-2-2z"/><path d="m8 13 3 3 5-6"/>',
  kill: '<path fill="currentColor" d="M8 14 18 2l4-1-1 6-10 10M5 11l8 8m-9 2 5-6M2 19l3 3"/>',
  report: '<path d="M3 19h18M5 16v-4a7 7 0 1 1 14 0v4zM12 2V1M2 5l1 1m18 0 1-1M12 9v3"/>',
  dark: '<path d="m14 2-10 12h7l-1 8 10-13h-7z"/>',
  hatch: '<path d="M4 5h16v14H4zM7 9h10M7 12h10M7 15h10"/>',
  climb: '<path d="M4 21h16M8 17V4m8 13V4M8 7h8M8 11h8M8 15h8"/>',
  call: '<path d="M3 20h18M6 17v-6a6 6 0 0 1 12 0v6H6M12 2v3"/>',
  task: '<path d="M21 7a6 6 0 0 1-8 6L6 21a2 2 0 0 1-3-3l8-7a6 6 0 0 1 6-8l-3 4 3 3Z"/>',
  go: '<path d="M3 10 21 3l-7 18-3-8z"/>',
  shirt: '<path d="M8 3 2 7l3 5 2-1v10h10V11l2 1 3-5-6-4a4 4 0 0 1-8 0Z"/>',
  next: '<path d="M3 12h17M13 5l7 7-7 7"/>',
  screens: '<path d="M3 4h18v12H3zM12 4v12M3 10h18M8 20h8M12 16v4"/>',
  route: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
};
const svg = (k) =>
  '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  icons[k] +
  '</svg>';
// What the crew still has to do. Every task a crew member fixes, any of them, is one step to the win.
export const toWin = (s) => Math.max(0, s.target - s.score);
function crewPlan(s) {
  const left = toWin(s),
    mine = Math.min(s.done.length, s.score),
    team = s.score - mine,
    open = tasks.length - s.done.length;
  const cells = Array.from(
    { length: s.target },
    (_, i) => '<i' + (i < mine ? ' class="mine"' : i < s.score ? ' class="team"' : '') + '></i>',
  ).join('');
  return (
    '<div class="eyebrow">How the crew wins</div><h2>' +
    left +
    ' more to win</h2><p>' +
    (s.leak
      ? 'First seal the red valves, or the lab floods!'
      : open
        ? 'Fix any <b class="todo">!</b> before time runs out' +
          (meets(s) ? ', or vote out the killer.' : '.')
        : 'You fixed everything you can. Your teammates must do the rest.') +
    '</p><div class="tally"><div>' +
    cells +
    '</div><span class="mine">✓ You ' +
    mine +
    '</span><span class="team">✓ Teammates ' +
    team +
    '</span><span>Left ' +
    left +
    '</span></div>'
  );
}
// Hunts never have meetings. In a bigger round the host can switch them off.
const meets = (s) => !s.hunt && s.options.meetings === 'on';
function worldMap(s) {
  const me = s.players[s.me],
    crew = s.role === 'crew',
    // Standing at a machine, your dot sits on the corner of its label instead of covering it.
    here = stations.findIndex((q) => distance(q, me) < 24),
    dot = 'background:' + paints[me.i];
  const pos = (q) => 'left:' + (q.x / WIDTH) * 100 + '%;top:' + (q.y / HEIGHT) * 100 + '%';
  return (
    (crew && !s.scan
      ? crewPlan(s)
      : '<div class="eyebrow">Reef lab</div><h2>Where to?</h2><p>' +
        (s.leak
          ? 'Seal the red valves before the lab floods.'
          : s.scan
            ? 'Sonar shows other divers in each room.'
            : 'Tap a room to walk there.') +
        '</p>') +
    '<div class="blueprint"><svg viewBox="0 0 420 310">' +
    [...corridors, ...rooms]
      .map(
        ([x, y, w, h]) =>
          '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="#466689"/>',
      )
      .join('') +
    '</svg>' +
    stations
      .map((q, i) => {
        const done = s.done.includes(i);
        return (
          '<button data-station="' +
          i +
          '" style="' +
          pos(q) +
          '" ' +
          (s.leak?.sites.includes(i) ? 'class="fault"' : crew && done ? 'class="fixed"' : '') +
          '>' +
          (s.scan
            ? '<i>' + s.scan[i] + '</i>'
            : s.leak?.sites.includes(i)
              ? '<i>!</i>'
              : done
                ? '<i>✓</i>'
                : i >= 7
                  ? ''
                  : '<i>!</i>') +
          q.name +
          (i === here ? '<b class="here" style="' + dot + '"></b>' : '') +
          (crew && i < 7 && !s.scan ? '<small>' + (done ? 'Fixed' : tasks[i]) + '</small>' : '') +
          '</button>'
        );
      })
      .join('') +
    (here < 0 ? '<span style="' + pos(me) + ';' + dot + '"></span>' : '') +
    '</div>'
  );
}
function rulesCard(s) {
  const settings = [
    [
      'minutes',
      'Round length',
      [
        [3, '3 min'],
        [4, '4 min'],
        [6, '6 min'],
      ],
    ],
    [
      'tasks',
      'Team quota',
      [
        [2, '2 each'],
        [3, '3 each'],
        [4, '4 each'],
      ],
    ],
    [
      'kill',
      'Kill cooldown',
      [
        [12, '12 s'],
        [19, '19 s'],
        [26, '26 s'],
      ],
    ],
    [
      'meetings',
      'Meetings',
      [
        ['on', 'On'],
        ['off', 'Off'],
      ],
    ],
    // Without meetings everybody can talk all the time.
    s.options.meetings === 'on' && [
      'radio',
      'Deduction radio',
      [
        ['meetings', 'Meetings'],
        ['live', 'Live'],
      ],
    ],
  ].filter(Boolean);
  return (
    '<div class="eyebrow">' +
    (s.host ? 'Host controls' : 'Room rules') +
    '</div><h2>Dive plan</h2><p>2–3 players hunt. ' +
    (s.options.meetings === 'on'
      ? 'With 4 or more, report bodies and vote.'
      : 'With 4 or more, one hidden killer and no votes.') +
    '</p>' +
    settings
      .map(
        ([key, label, choices]) =>
          '<div class="rule"><span>' +
          label +
          '</span><div>' +
          choices
            .map(
              ([value, text]) =>
                '<button data-rule="' +
                key +
                '" data-choice="' +
                value +
                '" aria-pressed="' +
                (s.options[key] === value) +
                '" ' +
                (s.host ? '' : 'disabled') +
                '>' +
                text +
                '</button>',
            )
            .join('') +
          '</div></div>',
      )
      .join('') +
    '<p class="fine">Hunts have a shorter cooldown and no meetings. Ghosts finish tasks in a separate channel.</p><button class="primary" id="donePlan">Back to lobby</button>'
  );
}
const act = (id, icon, label, key) =>
  '<button class="action" id="' +
  id +
  '"><b>' +
  svg(icon) +
  '</b><span>' +
  label +
  '</span><kbd>' +
  key +
  '</kbd></button>';
function name(p) {
  return colors[p.i] + ' · ' + p.alias;
}
function entry() {
  return (
    '<section id="title"><div id="intro"><div class="eyebrow">Online &nbsp; / &nbsp; 2–8 players</div><h1>Undertow</h1><p>Finish your tasks. Find the killer.<br>Report a body to call a vote.</p><button class="primary" id="join">Play online ' +
    svg('next') +
    '</button><small id="fallback" hidden>Open Invite in the ONVO bar to create a room.</small></div></section>'
  );
}
export function hud(root, closet) {
  root.innerHTML =
    '<style>' +
    styles +
    '</style><canvas id="world" tabindex="0"></canvas><div id="hud">' +
    entry() +
    '<section id="play" hidden><div id="info"><div><strong id="role"></strong><small id="timer"></small></div><div id="progress"><i></i></div><button id="objective"></button></div>' +
    '<button id="map" aria-label="Open map"><canvas id="mini" width="420" height="310"></canvas><span id="place"></span></button>' +
    '<div id="stick"><i></i></div><div id="controls">WASD &nbsp; Move &nbsp; · &nbsp; M &nbsp; Map</div>' +
    '<div id="lobby"><strong id="seats"></strong><span id="mode"></span><button id="dress">' +
    svg('shirt') +
    'Character</button><button class="primary" id="start"></button></div>' +
    '<div id="actions">' +
    act('sonar', 'sonar', 'Sonar', 'C') +
    act('breach', 'breach', 'Flood', 'X') +
    act('hatch', 'hatch', 'Tunnel', 'F') +
    act('dark', 'dark', 'Lights', 'Z') +
    act('call', 'call', 'Meeting', 'V') +
    act('report', 'report', 'Report', 'R') +
    act('work', 'task', 'Use', 'E') +
    act('kill', 'kill', 'Kill', 'Q') +
    '</div><div id="pipes" hidden><strong>Hidden in the tunnel</strong><small>Nobody can see you. Pick a tunnel to move to.</small><div>' +
    hatches
      .map((q, i) => '<button data-pipe="' + i + '"><kbd>' + (i + 1) + '</kbd>' + place(q) + '</button>')
      .join('') +
    '</div></div></section>' +
    '<div id="sheet" hidden><div id="dialog"><button id="close" aria-label="Close">×</button><div id="content"></div></div></div><div id="note" hidden></div><div id="fps" hidden></div><div id="waiting" hidden></div></div>';
  const el = Object.fromEntries([...root.querySelectorAll('[id]')].map((e) => [e.id, e]));
  el.title.style.backgroundImage = 'url("' + cover + '")';
  let menu = '',
    key = '',
    wire = -1,
    choice = null,
    expiry = 0,
    lastMini = 0,
    lastScore = 0,
    miniKey = '';
  const set = (e, v) => {
    if (e.textContent !== v) e.textContent = v;
  };
  const show = (e, v) => {
    if (e.hidden === !!v) e.hidden = !v;
  };
  function reset() {
    menu = '';
    key = '';
    choice = null;
    wire = -1;
    expiry = 0;
    el.note.hidden = true;
    el.sheet.hidden = true;
  }
  function toast(str, ms = 1750) {
    set(el.note, str);
    expiry = performance.now() + ms;
    el.note.hidden = false;
  }
  function action(e, visible, enabled = true, title, icon) {
    show(e, visible);
    if (!visible) return;
    if (e.disabled === !!enabled) e.disabled = !enabled;
    if (title) set(e.querySelector('span'), title);
    const b = e.firstElementChild;
    if (icon && b.dataset.icon !== icon) {
      b.dataset.icon = icon;
      b.innerHTML = icons[icon] ? svg(icon) : icon;
    }
  }
  function draw(s, stats, now) {
    looks = s.looks;
    show(el.note, now < expiry);
    show(el.waiting, false);
    const p = s.players[s.me],
      lobby = s.phase === 'lobby',
      killer = s.role === 'killer',
      hiding = s.inside >= 0,
      dead = p?.dead;
    show(el.title, false);
    const visible = (lobby || s.phase === 'play') && !!p;
    show(el.play, visible && !s.intro);
    const v = s.vote;
    if (visible) {
      const i = nearStation(p),
        near = i >= 0 && i < 7 && !s.done.includes(i),
        next = near ? i : closestTask(s),
        can = next !== -1;
      set(el.place, place(p));
      if (now - lastMini > 75) {
        const changed = [s.token, Math.round(p.x), Math.round(p.y), s.done, s.scan, s.leak?.sites].join('|');
        if (changed !== miniKey) {
          miniMap(el.mini, s);
          miniKey = changed;
        }
        lastMini = now;
      }
      set(el.role, lobby ? colors[p.i] + ' · You' : dead ? 'Ghost' : killer ? 'Killer' : 'Crew');
      el.role.classList.toggle('evil', killer);
      set(el.timer, lobby ? 'Lobby' : clock(s.left));
      show(el.progress, !lobby);
      if (!lobby) {
        const progress = Math.min(100, (s.score / s.target) * 100).toFixed(2) + '%';
        if (el.progress.dataset.value !== progress) {
          el.progress.firstChild.style.width = progress;
          el.progress.style.setProperty('--n', s.target);
          el.progress.dataset.value = progress;
          // Somebody on the crew fixed something: the bar lights up for a moment.
          if (s.score > lastScore && !killer)
            el.progress.animate?.(
              [{ boxShadow: '0 0 0 4px #75fa8d' }, { boxShadow: '0 0 0 0 #75fa8d00' }],
              900,
            );
          lastScore = s.score;
        }
      }
      if (lobby) {
        set(el.seats, s.count + (s.count === 1 ? ' player' : ' players'));
        set(
          el.mode,
          s.count >= 4
            ? 'One hidden killer'
            : s.count === 1
              ? '2–3 hunt  ·  4–8 deduction'
              : 'Hunt  ·  4+ for ' + (s.options.meetings === 'on' ? 'voting' : 'a hidden killer'),
        );
        set(
          el.start,
          s.count === 1
            ? 'Invite friends'
            : s.host
              ? s.count < 4
                ? 'Start hunt'
                : 'Start round'
              : 'Waiting for host',
        );
        el.start.disabled = s.count > 1 && !s.host;
      }
      show(el.lobby, lobby);
      const site = s.leak?.sites.includes(i) ? i : s.leak?.sites[0];
      const repair = !!s.leak && !killer && !dead,
        screens = i === SCREENS && !repair;
      el.info.classList.toggle('crisis', !!s.leak);
      const verb = s.sealing
        ? 'Sealing valve · ' + s.sealing + 's'
        : s.leak
          ? 'Flood ' +
            s.leak.left +
            's · ' +
            (repair ? 'Seal ' : '') +
            s.leak.sites.map((n) => stations[n].name).join(' + ')
          : s.report >= 0
            ? 'Report ' + colors[s.report] + '’s body'
            : lobby
              ? s.host
                ? 'Edit round settings  ›'
                : 'View round settings  ›'
              : killer
                ? hiding
                  ? 'In the ' + place(p) + ' tunnel' + (s.kill ? ' · Kill in ' + s.kill + 's' : '')
                  : s.trail
                    ? 'Trail · ' + s.trail
                    : s.kill
                      ? 'Kill ready in ' + s.kill + 's'
                      : s.victim >= 0
                        ? 'Kill ' + colors[s.victim]
                        : 'Get close to kill'
                : can
                  ? 'Next: ' + stations[next].name + ' · ' + stations[next].task
                  : 'You fixed everything you can';
      const team = 'Team ' + s.score + '/' + s.target + ' · ' + toWin(s) + ' more to win\n';
      set(el.objective, (killer || lobby || s.leak || s.report >= 0 ? '' : team) + verb);
      const route = String(repair ? site : can && !killer ? next : -1);
      if (el.objective.dataset.route !== route) el.objective.dataset.route = route;
      action(
        el.sonar,
        !lobby && !killer && !dead,
        !s.ping && !s.dark,
        'Sonar',
        s.ping && !s.scan ? String(s.ping) : 'sonar',
      );
      action(
        el.breach,
        killer && !s.leak,
        !s.breach && !s.dark,
        'Flood',
        s.breach ? String(s.breach) : 'breach',
      );
      action(el.kill, killer, !s.kill && s.victim >= 0, 'Kill', s.kill ? String(s.kill) : 'kill');
      action(el.dark, killer && !s.leak, !s.lights, 'Lights', s.lights ? String(s.lights) : 'dark');
      action(
        el.hatch,
        killer && (hiding || s.vent >= 0),
        hiding || !s.hatch,
        hiding ? 'Climb out' : 'Hide',
        !hiding && s.hatch ? String(s.hatch) : hiding ? 'climb' : 'hatch',
      );
      show(el.pipes, hiding);
      if (hiding && el.pipes.dataset.at !== String(s.inside)) {
        el.pipes.dataset.at = s.inside;
        for (const b of el.pipes.querySelectorAll('button')) b.disabled = +b.dataset.pipe === s.inside;
      }
      action(el.call, s.call);
      action(el.report, s.report >= 0);
      action(
        el.work,
        !hiding && (repair || screens || (can && ((!killer && !lobby) || near))),
        !s.sealing,
        repair
          ? s.sealing
            ? 'Sealing'
            : site === i
              ? 'Seal'
              : 'To valve'
          : screens
            ? 'Watch'
            : near
              ? killer
                ? 'Fake'
                : 'Use'
              : 'Go to task',
        repair && site === i ? 'breach' : screens ? 'screens' : near && !repair ? 'task' : 'go',
      );
      const goal = String(repair ? site : screens ? SCREENS : next);
      if (el.work.dataset.goal !== goal) el.work.dataset.goal = goal;
      el.work.classList.toggle('repair', repair);
    }
    const screen = s.final
      ? 'result'
      : !p
        ? 'watch'
        : v
          ? 'vote'
          : s.intro
            ? 'role'
            : s.work
              ? 'task'
              : s.watch
                ? 'cams'
                : menu;
    show(el.sheet, screen);
    if (!screen) {
      key = '';
      return;
    }
    if (screen === 'vote') {
      const left = root.querySelector('#timeLeft');
      if (left) set(left, v.left + 's');
    }
    // The dressing room looks after itself. Drawing it again would lose your place in the list.
    const next =
      screen === 'look'
        ? 'look' + p.i
        : JSON.stringify([
            screen,
            screen === 'plan' ? s.options : null,
            screen === 'map' ? [s.scan, s.leak?.sites, s.done, s.score, s.target] : null,
            s.token,
            s.me,
            s.host,
            s.work,
            wire,
            choice,
            v?.cast,
            s.count,
            v?.id,
            screen === 'vote' ? s.players.map((q) => q.away) : null,
            screen === 'result' ? stats : null,
          ]);
    if (next === key) return;
    key = next;
    el.sheet.className = screen;
    if (screen === 'look') {
      show(el.close, true);
      closet.open(el.content, p.i, () => looks[p.i]?.at(-1));
      return;
    }
    el.dialog.scrollTop = 0;
    let html = '';
    show(el.close, !!s.work || !!s.watch || !!menu);
    if (screen === 'plan') html = rulesCard(s);
    if (screen === 'map') html = worldMap(s);
    if (screen === 'cams')
      html =
        '<div class="eyebrow">Live cameras</div><canvas id="cctv"></canvas><p>Everyone can see the camera lights blink red while you watch. Watch your back!</p>';
    if (screen === 'task') html = taskView(s.work, wire, killer, s.work.bad > 0);
    if (screen === 'role') {
      const r = s.verdict;
      if (r) {
        html =
          '<div class="eyebrow">Vote results</div>' +
          (r.out < 0
            ? '<h2>No one ejected</h2><p>Skip or tied vote</p>'
            : face(r.out, true) + '<h2>' + colors[r.out] + ' was crew</h2><p>The killer is still here.</p>');
      } else {
        html =
          '<div class="eyebrow">' +
          (s.hunt ? 'Quick hunt' : 'One hidden killer') +
          '</div>' +
          face(p.i, true) +
          '<h2 class="' +
          (killer ? 'evil' : '') +
          '">' +
          (killer ? 'You’re the killer' : 'You’re crew') +
          '</h2><p>' +
          (killer
            ? 'Get close and kill. ' +
              (s.hunt ? 'Leave no survivors.' : meets(s) ? 'Don’t get caught.' : 'Nobody can vote you out.')
            : 'Finish tasks marked ! ' + (meets(s) ? 'Report bodies. Vote out the killer.' : 'Stay alive.')) +
          '</p><small class="fine">' +
          (killer ? 'Flood the lab or cut the lights.' : 'Use sonar to count divers. Seal red valves.') +
          (meets(s) && s.options.radio === 'meetings' ? '<br>Chat and voice open at meetings.' : '') +
          '</small>';
      }
    }
    if (screen === 'vote') {
      const can = !dead && v.mine === null;
      html =
        '<div class="eyebrow">Meeting &nbsp; · &nbsp; <span id="timeLeft">' +
        v.left +
        's</span></div><h2>' +
        (v.body < 0 ? 'Emergency meeting' : colors[v.body] + ' was killed') +
        '</h2><p>' +
        colors[v.by] +
        (v.body < 0 ? ' called a meeting' : ' reported in ' + v.room) +
        (v.age == null
          ? '.'
          : ' · ' + (v.age < 5 ? 'just now' : v.age + '–' + (v.age + 4) + ' seconds ago')) +
        '</p><button id="discuss">' +
        (dead ? 'Open ghost chat' : 'Discuss in ONVO chat') +
        '</button><div class="votes">' +
        s.players
          .map(
            (q) =>
              '<button data-vote="' +
              q.i +
              '" class="' +
              (choice === q.i ? 'picked ' : '') +
              (q.dead ? 'gone' : '') +
              '" ' +
              (can && !q.dead ? '' : 'disabled') +
              '>' +
              face(q.i) +
              '<span>' +
              colors[q.i] +
              (q.i === s.me ? ' (You)' : '') +
              '<small>' +
              q.alias +
              (q.dead ? ' · Out' : q.away ? ' · Away' : v.cast.includes(q.i) ? ' · Voted' : '') +
              '</small></span></button>',
          )
          .join('') +
        '</div>' +
        (can
          ? '<div class="row"><button id="skip" data-vote="-1" class="' +
            (choice === -1 ? 'picked' : '') +
            '">Skip</button><button class="primary" id="confirm" ' +
            (choice === null ? 'disabled' : '') +
            '>' +
            (choice === null ? 'Vote' : choice < 0 ? 'Confirm skip' : 'Vote ' + colors[choice]) +
            '</button></div>'
          : '<p>' +
            (dead ? 'You can only talk to other ghosts.' : 'Vote recorded · ' + v.cast.length + ' voted') +
            '</p>');
    }
    if (screen === 'watch') html = '<h2>Round in progress</h2><p>You’ll play in the next round.</p>';
    if (screen === 'result') {
      const f = s.final,
        q = s.players[f.killer];
      html =
        '<div class="eyebrow">' +
        (p ? stats : 'Round over') +
        '</div>' +
        face(q.i, true) +
        '<h2 class="' +
        (f.crew ? '' : 'evil') +
        '">' +
        (f.crew ? 'Crew wins' : 'Killer wins') +
        '</h2><p>' +
        f.reason +
        '<br><b>' +
        name(q) +
        '</b> was the killer.</p>' +
        (s.host
          ? '<div class="row"><button id="back">Lobby</button><button id="replay" class="primary" ' +
            (s.count < 2 ? 'disabled' : '') +
            '>Play again</button></div>'
          : '<p>Waiting for the host</p>');
    }
    el.content.innerHTML = html;
  }
  return {
    el,
    reset,
    draw,
    toast,
    get menu() {
      return menu;
    },
    open(k) {
      menu = k;
      key = '';
    },
    get choice() {
      return choice;
    },
    choose(i) {
      choice = i;
    },
    get wire() {
      return wire;
    },
    plug(i) {
      wire = i;
    },
    idle() {
      reset();
      el.title.hidden = false;
      el.play.hidden = true;
      el.waiting.hidden = true;
    },
  };
}
