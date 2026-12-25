// The dressing room: who this player is and what they wear, remembered between visits, and the
// card to change it.
import { draw, sheet, stamp, frame, shapeOf, MID, FLOOR } from './actors.js';
import { slots, bare, costumes, wearable, upgrade, surprise, SHAPE } from './wardrobe.js';
const tabs = ['Characters', 'Costumes', 'Hats and hair', 'Glasses', 'Faces', 'Clothes', 'Extras'];
const COSTUME = -1;
// Which list each tab shows: the character, whole costumes, then the single things.
const lists = [SHAPE, COSTUME, 0, 1, 2, 3, 4];
const same = (a, b) => String(a) === String(b);

export function closet(game, changed) {
  let look = null,
    revision = null,
    timer = 0,
    tab = 0,
    color = 0,
    dealt = () => '';
  const thumbs = new Map();
  const now = () => look ?? bare;
  // Whoever has not picked a character is drawn as the one the room gave them.
  const dressed = (clothes = now()) => [...clothes.slice(0, SHAPE), now()[SHAPE] || dealt() || ''];
  const ready = Promise.resolve()
    .then(() => game.storage.get('undertow-look'))
    .then((doc) => {
      revision = doc?.revision ?? null;
      const saved = upgrade(doc?.value?.look);
      // Something picked before the answer came is newer.
      if (!look && saved) {
        look = saved;
        changed();
      }
    })
    .catch(() => {});
  // Several taps in a row are saved once. Without storage the look simply lasts for this visit.
  function save() {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      await ready;
      for (let i = 0; i < 2; i++)
        try {
          revision = (await game.storage.set('undertow-look', { look }, revision)).revision;
          return;
        } catch (e) {
          if (i || e?.code !== 'conflict') return;
          revision = (await game.storage.get('undertow-look').catch(() => null))?.revision ?? null;
        }
    }, 700);
  }
  function wear(next) {
    if (!wearable(next)) return;
    look = next;
    save();
    changed();
  }
  // One small picture for every item, on your own character in your color. Drawn once.
  function thumb(slot, id, outfit) {
    const key = color + ':' + slot + ':' + id + ':' + outfit[SHAPE];
    if (!thumbs.has(key)) {
      if (thumbs.size > 500) thumbs.clear();
      const full = draw(color, 0, false, outfit),
        a = sheet(132, 132),
        { head, face, suit } = shapeOf(outfit);
      // Hats, glasses, faces and clothes are shown close up, the rest from head to toe.
      const [x, y, size] = [
        [head[0], head[1] - 16, 172 * head[2]],
        [face[0], face[1], 132 * Math.max(0.8, face[2])],
        [face[0], face[1] + 3, 140 * Math.max(0.8, face[2])],
        [1, suit[0] + 4, 152],
      ][slot] ?? [0, slot === SHAPE ? -43 : -52, slot === SHAPE ? 236 : 246];
      a.getContext('2d').drawImage(
        full,
        MID + x * 2 - size / 2,
        FLOOR + y * 2 - size / 2,
        size,
        size,
        0,
        0,
        132,
        132,
      );
      thumbs.set(key, a);
    }
    return thumbs.get(key);
  }
  function mystery() {
    const a = sheet(132, 132),
      c = a.getContext('2d');
    c.fillStyle = '#ffffff';
    c.strokeStyle = '#0b1834';
    c.lineWidth = 11;
    c.lineJoin = 'round';
    c.font = '900 96px system-ui';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.strokeText('?', 66, 71);
    c.fillText('?', 66, 71);
    return a;
  }
  function open(root, i, given) {
    color = i;
    dealt = given;
    root.innerHTML =
      '<div class="eyebrow">Dressing room</div><h2>Your character</h2><div class="closet"><div class="mirror"><canvas width="270" height="262"></canvas><p id="who"></p><div>' +
      '<button data-do="surprise">Surprise me</button><button data-do="clear">Take all off</button></div></div>' +
      '<div class="rack"><div class="tabs" role="tablist">' +
      tabs.map((name, n) => '<button role="tab" data-tab="' + n + '">' + name + '</button>').join('') +
      '</div><div class="items"></div></div></div><button class="primary" id="doneLook">Done</button>';
    const items = root.querySelector('.items'),
      mirror = root.querySelector('canvas'),
      who = root.querySelector('#who');
    let queue = [];
    function tile(slot, id, name, outfit) {
      const b = document.createElement('button');
      b.dataset.slot = slot;
      b.dataset.id = id;
      b.append(document.createElement('i'), name);
      queue.push(() => b.firstChild.append(outfit ? thumb(slot, id, outfit) : mystery()));
      return b;
    }
    function mark() {
      for (const b of items.querySelectorAll('button')) {
        const { slot, id } = b.dataset;
        const [group, n] = id.split('.');
        b.setAttribute(
          'aria-pressed',
          +slot === COSTUME ? same(costumes[group][1][n][1], now().slice(0, SHAPE)) : now()[slot] === id,
        );
      }
      for (const b of root.querySelectorAll('[data-tab]'))
        b.setAttribute('aria-selected', +b.dataset.tab === tab);
    }
    function fill() {
      const slot = lists[tab];
      queue = [];
      items.replaceChildren();
      items.scrollTop = 0;
      items.classList.toggle('people', slot === SHAPE);
      if (slot === COSTUME)
        costumes.forEach(([group, list], g) => {
          const title = document.createElement('h3');
          title.textContent = group;
          items.append(
            title,
            ...list.map(([name, outfit], n) => tile(slot, g + '.' + n, name, dressed(outfit))),
          );
        });
      else {
        const only = (id) => bare.map((_, n) => (n === slot ? id : ''));
        items.append(
          slot === SHAPE ? tile(slot, '', 'Random', null) : tile(slot, '', 'None', dressed(bare)),
          ...Object.entries(slots[slot]).map(([id, { name }]) =>
            tile(slot, id, name, slot === SHAPE ? only(id) : dressed(only(id))),
          ),
        );
      }
      mark();
      // A few pictures per frame, so opening a tab never freezes the game.
      const mine = queue;
      const step = () => {
        if (mine !== queue || !items.isConnected) return;
        for (const job of mine.splice(0, 6)) job();
        if (mine.length) requestAnimationFrame(step);
      };
      step();
    }
    root.querySelector('.closet').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset,
        // Clothes come and go, the character stays.
        dress = (clothes) => wear([...clothes.slice(0, SHAPE), now()[SHAPE]]);
      if (d.tab !== undefined) {
        tab = +d.tab;
        b.scrollIntoView({ block: 'nearest', inline: 'center' });
        fill();
        return;
      }
      if (d.do === 'surprise') dress(surprise());
      else if (d.do === 'clear') dress(bare);
      else if (+d.slot === COSTUME) {
        const [g, n] = d.id.split('.');
        dress(costumes[g][1][n][1]);
      } else if (d.slot !== undefined) wear(now().map((v, n) => (n === +d.slot ? d.id : v)));
      mark();
    });
    fill();
    // The character in the mirror stands, walks and turns around, so capes and wings show too.
    const c = mirror.getContext('2d'),
      poses = new Map(),
      start = performance.now();
    let worn = '';
    const show = () => {
      if (!mirror.isConnected) return;
      requestAnimationFrame(show);
      const outfit = dressed();
      if (worn !== String(outfit)) {
        worn = String(outfit);
        poses.clear();
      }
      const title = shapeOf(outfit).name + (now()[SHAPE] ? '' : ' · random');
      if (who.textContent !== title) who.textContent = title;
      const t = ((performance.now() - start) / 1000) % 8,
        back = t > 5.6 && t < 7.2,
        pose = frame(outfit, t > 3.2 && t < 7.2, t * 12, t, t % 3 > 2.86),
        key = pose + ':' + back;
      if (mirror.dataset.pose === key + worn) return;
      mirror.dataset.pose = key + worn;
      if (!poses.has(key)) poses.set(key, draw(color, pose, back, outfit));
      c.clearRect(0, 0, 270, 262);
      c.fillStyle = '#04142b66';
      c.beginPath();
      c.ellipse(MID, FLOOR + 1, 62, 15, 0, 0, 7);
      c.fill();
      stamp(c, poses.get(key), 1, 1, MID, FLOOR);
    };
    show();
  }
  return {
    open,
    get look() {
      return look;
    },
  };
}
