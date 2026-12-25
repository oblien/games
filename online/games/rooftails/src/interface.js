import style from './hud.css';
import { approach, spots } from './district.js';
import { score, isHidden, SEARCH_TIME } from './match.js';
import { objective, details } from './rules.js';
import { roundMenu } from './rounds.js';
const paths = {
  paw: '<g fill="currentColor" stroke="none"><ellipse cx="4.3" cy="9" rx="2.37" ry="3.15"/><ellipse cx="9.3" cy="5.6" rx="2.3" ry="3.2"/><ellipse cx="15.3" cy="5.6" rx="2.3" ry="3.2"/><ellipse cx="20" cy="9" rx="2.3" ry="3.1"/><path d="M5 15Q12 4 19 15C23 21 18 23 14 21Q12 20 10 21C4 23 2 19 5 15"/></g>',
  seek: '<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.3"/>',
  hide: '<path d="M4 10L4 3L10 7Q12 6 14 7L20 3L20 10Q25 21 12 21Q-1 21 4 10ZM8 13v1m8-1v1m-5 3h2"/>',
  fly: '<path d="M3 4c8 2 14-1 18 2-1 3-3 5-6 5l-4 1 5 1-3 3-5 1-3 4 2-7c2-3 5-5 9-6M5 11 3 4"/>',
  down: '<path d="m5 11 7 7 7-7M12 18V4M4 21H20"/>',
  again: '<path d="M4 10a8 8 0 1 1 1.6 7M4 4v6h6"/>',
  jump: '<path d="M5 12L12 5L19 12M12 5V18M4 21H20"/>',
  sprint: '<path d="M3 5L10 12L3 19M12 5L19 12L12 19"/>',
};
const icon = (name) =>
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true">' +
  paths[name] +
  '</svg>';
const text = (el, value) => {
  if (el.textContent !== value) el.textContent = value;
};
export function interfaceFor(root) {
  root.innerHTML = `<style>${style}</style>
 <canvas tabindex="0" aria-label="Rooftails rooftop hide and seek"></canvas>
 <div id="shade"></div><span id="fps" hidden></span>
 ${roundMenu}
 <div id="hud" class="hud" hidden>
   <div class="status"><span id="role"></span><b id="clock"></b><span id="remaining">${icon('paw')}<span id="alive"></span></span></div>
   <div id="mission" hidden></div>
   <div id="tip"></div>
 </div>
 <div role="status" id="message" hidden></div>
 <div id="menu" class="menu">
   <div id="eyebrow">${icon('paw')}<span>Lantern Market</span></div>
   <h1>Rooftails</h1><div id="guide"></div>
   <div class="choice">
     <button id="seek" class="action">${icon('seek')}Seek</button>
     <button id="hide">${icon('hide')}Hide</button>
     <button id="coat" aria-label="Change coat" title="Change coat"><i></i></button>
   </div>
 </div>
 <div id="hint">
   <div><kbd>WASD</kbd>Move <kbd>Space</kbd>Jump</div>
   <div><kbd>C</kbd>Toggle cursor · Drag to look</div>
 </div>
 <button id="again" aria-label="Return to solo lobby" title="Return to solo lobby" hidden>${icon('again')}</button>
 <div id="pad" aria-label="Move"><i></i></div>
 <div id="energy" hidden>${icon('sprint')}<span class="meter"><i></i></span><span id="move"></span></div>
 <div class="skills" id="skills" hidden>
   <button id="action" data-cmd="power" hidden>${icon('hide')}<span>Hide</span><kbd>E</kbd><i></i></button>
   <button id="down" data-cmd="down" hidden>${icon('down')}Dive<kbd>Q</kbd></button>
   <button id="fly" data-cmd="fly">${icon('fly')}<span>Fly</span><kbd>F</kbd></button>
   <button id="jump" data-cmd="jump">${icon('jump')}<span>Jump</span><kbd>Space</kbd></button>
 </div><div id="waiting" hidden></div>`;
  root.classList.toggle('touch', matchMedia('(pointer:coarse)').matches);
  const el = Object.fromEntries([...root.querySelectorAll('[id]')].map((e) => [e.id, e]));
  let expiry = 0,
    mode = '',
    started = 0;
  function message(value, duration = 2100) {
    text(el.message, value);
    el.message.hidden = false;
    expiry = performance.now() + duration;
  }
  const jump = el.jump.querySelector('span'),
    fly = el.fly.querySelector('span'),
    power = el.action.querySelector('span');
  const meter = el.energy.querySelector('i'),
    eyebrow = el.eyebrow.querySelector('span');
  const progress = el.action.querySelector('i');
  const title = root.querySelector('h1');
  function paint(net, s, me, stats) {
    const w = net.world,
      active = w.phase === 'hide' || w.phase === 'hunt',
      done = w.phase === 'end',
      host = net.host(),
      count = score(w);
    const mine = net.mine(),
      observer = !mine || mine.out,
      seek = !!mine?.seek;
    const inside = !!mine && isHidden(mine),
      waiting = w.phase === 'hide' && seek,
      air = !!mine?.flying;
    const now = performance.now(),
      touch = root.classList.contains('touch');
    const key = [
      w.round,
      w.phase,
      seek,
      observer,
      s.session,
      host,
      s.connected,
      s.players.length,
      stats.wins,
      stats.rounds,
      w.next.mode,
    ].join();
    if (mode !== key) {
      mode = key;
      started = now;
      root.classList.toggle('playing', active);
      root.classList.toggle('rush', active && w.rules.mode === 1);
      el.menu.hidden = active;
      el.hud.hidden = !active;
      el.hint.hidden = active;
      el.seek.hidden = el.hide.hidden = !host || !s.connected;
      text(
        eyebrow,
        done
          ? w.lit === 3
            ? 'Three lanterns lit'
            : 'Round ' + w.round + ' · ' + stats.wins + ' wins'
          : 'Lantern Market',
      );
      text(title, done ? (w.winner === 'seek' ? 'Seekers win' : 'Hiders win') : 'Rooftails');
      text(
        el.guide,
        !host
          ? 'Waiting for the host to choose a role.'
          : w.next.mode
            ? details[w.next.mode]
            : done
              ? 'Choose a side for the next round.'
              : 'Fly across the market. Hide inside a chest, basket or crate, or search for the cats.',
      );
      el.role.classList.toggle('seek', seek);
      el.role.innerHTML =
        icon(observer ? 'paw' : seek ? 'seek' : 'hide') + (observer ? 'Watching' : seek ? 'Seeker' : 'Hider');
    }
    const play = active && !observer && s.connected && !waiting;
    el.shade.classList.toggle('boxed', active && inside);
    el.shade.classList.toggle('blind', active && waiting);
    el.shade.classList.toggle(
      'metal',
      inside && ['Locker', 'Fish cooler'].includes(spots[mine.hidden]?.style),
    );
    if (expiry <= now || !active) el.message.hidden = true;
    el.waiting.hidden = s.connected && (!observer || !active);
    text(
      el.waiting,
      !s.connected ? 'Reconnecting…' : mine?.out ? 'Caught · Watching the chase' : 'Spectating',
    );
    el.again.hidden = !(active && !s.online && host);
    el.skills.hidden = !play;
    el.energy.hidden = el.pad.hidden = !play || inside;
    if (!active) return;
    const goal = objective(w);
    el.mission.hidden = !goal;
    if (goal) text(el.mission, 'Lanterns · ' + w.lit + '/3');
    const left = Math.ceil(w.time);
    text(el.clock, Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'));
    el.clock.classList.toggle('urgent', left < 10);
    text(el.alive, count.runners + ' left');
    let tip = '';
    if (waiting) tip = 'Eyes closed · Let them hide';
    else if (!observer && now - started < 4500) {
      if (w.phase === 'hide')
        tip =
          touch && now - started < 2300
            ? 'Left thumb to move · Drag right side to look'
            : 'Move close to a container to hide';
      else if (w.rules.mode === 1) tip = seek ? 'Guard the lantern' : 'Light three lanterns to win';
      else if (w.rules.mode === 2) tip = seek ? 'Tag cats to grow your pack' : 'Tagged cats become seekers';
      else tip = seek ? 'Search containers or touch a cat' : 'Stay hidden until the bell';
    } else if (!observer && w.phase === 'hide' && now - started < 8500) {
      tip = touch ? 'Push the stick to its edge to sprint' : 'Hold Shift to sprint';
    }
    if (play) {
      const i = mine.search > 0 ? mine.checking : approach(mine);
      const item = spots[i]?.style;
      const sprint = mine.stamina >= 0.22 && me.grounded && Math.hypot(me.vx, me.vz) > 4.4;
      const powerReady = mine.cool <= 0.01 && mine.stun <= 0 && mine.search <= 0;
      const flyReady = air || (mine.grounded && mine.fuel >= 0.32 && mine.stun <= 0 && mine.y < 6.8);
      el.skills.classList.toggle('inside', inside);
      el.action.hidden = !inside && !item;
      el.action.classList.toggle('checking', mine.search > 0);
      progress.hidden = mine.search <= 0;
      if (mine.search > 0) progress.style.transform = 'scaleX(' + (1 - mine.search / SEARCH_TIME) + ')';
      el.action.disabled = !(inside ? mine.hidden >= 0 : powerReady);
      el.down.hidden = !air;
      el.jump.hidden = el.fly.hidden = inside;
      el.jump.disabled = mine.search > 0 || mine.stun > 0;
      el.fly.disabled = !flyReady || mine.search > 0;
      el.fly.classList.toggle('flying', air);
      text(
        power,
        inside
          ? 'Exit'
          : mine.search > 0
            ? 'Checking'
            : mine.cool > 0.01
              ? Math.ceil(mine.cool) + 's'
              : seek
                ? 'Search'
                : 'Hide',
      );
      text(jump, air ? 'Rise' : sprint ? 'Pounce' : 'Jump');
      text(fly, air ? 'Land' : mine.fuel < 0.32 ? Math.floor(mine.fuel * 100) + '%' : 'Fly');
      el.jump.classList.toggle('primed', sprint);
      const recharge = !air && mine.fuel < 1 && mine.stamina > 0.99;
      el.energy.classList.toggle('wing', air || recharge);
      meter.style.transform = 'scaleX(' + (air || recharge ? mine.fuel : mine.stamina) + ')';
      text(
        el.move,
        air
          ? 'Hold Space to rise · Q to dive'
          : recharge
            ? 'Wings recharging'
            : mine.exhausted
              ? 'Catching breath'
              : sprint
                ? 'Space to pounce'
                : 'Shift to sprint',
      );
      if (inside)
        tip = mine.hidden < 0 ? 'Taking cover…' : 'Hidden · ' + spots[mine.hidden].style + ' · Drag to peek';
      else if (mine.search > 0) tip = 'Searching ' + item.toLowerCase() + '…';
      else if (item && powerReady) tip = (seek ? 'Search · ' : 'Hide · ') + item;
      else if (air)
        tip = mine.fuel < 0.2 ? 'Land on a rooftop' : touch ? 'Hold Rise or Dive to change height' : '';
      else if (mine.converted && mine.stun > 0) tip = 'Get ready to chase';
    }
    el.tip.hidden = !tip || !el.message.hidden;
    text(el.tip, tip);
  }
  return { canvas: root.querySelector('canvas'), el, paint, message };
}
