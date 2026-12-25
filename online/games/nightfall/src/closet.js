// The dressing room: what this player wears, remembered between visits, and the card to change it.
import { draw, sheet, stamp } from './actors.js';
import { slots, bare, costumes, wearable, surprise } from './wardrobe.js';
const tabs = ['Costumes', 'Hats and hair', 'Glasses', 'Faces', 'Clothes', 'Extras'];
const same = (a, b) => String(a) === String(b);

export function closet(game, changed) {
  let look = null,
    revision = null,
    timer = 0,
    tab = 0,
    color = 0;
  const thumbs = new Map();
  const ready = Promise.resolve()
    .then(() => game.storage.get('undertow-look'))
    .then((doc) => {
      revision = doc?.revision ?? null;
      // Something picked before the answer came is newer.
      if (!look && wearable(doc?.value?.look)) {
        look = doc.value.look;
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
    look = next;
    save();
    changed();
  }
  // One small picture for every item, on a diver in your color. Drawn once.
  function thumb(slot, id, outfit) {
    const key = color + ':' + slot + ':' + id;
    if (!thumbs.has(key)) {
      const full = draw(color, 0, false, outfit),
        a = sheet(132, 132);
      // Hats, glasses, faces and clothes are shown close up, the rest from head to toe.
      const [x, y, size] = [
        [33, 0, 174],
        [46, 48, 148],
        [46, 48, 148],
        [46, 92, 148],
      ][slot] ?? [6, 8, 228];
      a.getContext('2d').drawImage(full, x, y, size, size, 0, 0, 132, 132);
      thumbs.set(key, a);
    }
    return thumbs.get(key);
  }
  function open(root, i) {
    color = i;
    root.innerHTML =
      '<div class="eyebrow">Dressing room</div><h2>Your look</h2><div class="closet"><div class="mirror"><canvas width="240" height="250"></canvas><div>' +
      '<button data-do="surprise">Surprise me</button><button data-do="clear">Take all off</button></div></div>' +
      '<div class="rack"><div class="tabs" role="tablist">' +
      tabs.map((name, n) => '<button role="tab" data-tab="' + n + '">' + name + '</button>').join('') +
      '</div><div class="items"></div></div></div><button class="primary" id="doneLook">Done</button>';
    const items = root.querySelector('.items'),
      mirror = root.querySelector('canvas'),
      now = () => look ?? bare;
    let queue = [];
    function tile(slot, id, name, outfit) {
      const b = document.createElement('button');
      b.dataset.slot = slot;
      b.dataset.id = id;
      b.append(document.createElement('i'), name);
      queue.push(() => b.firstChild.append(thumb(slot, id, outfit)));
      return b;
    }
    function mark() {
      for (const b of items.querySelectorAll('button')) {
        const { slot, id } = b.dataset;
        const on =
          slot < 0 ? same(costumes[id.split('.')[0]][1][id.split('.')[1]][1], now()) : now()[slot] === id;
        b.setAttribute('aria-pressed', on);
      }
      for (const b of root.querySelectorAll('[data-tab]'))
        b.setAttribute('aria-selected', +b.dataset.tab === tab);
    }
    function fill() {
      queue = [];
      items.replaceChildren();
      items.scrollTop = 0;
      if (!tab)
        costumes.forEach(([group, list], g) => {
          const title = document.createElement('h3');
          title.textContent = group;
          items.append(title, ...list.map(([name, outfit], n) => tile(-1, g + '.' + n, name, outfit)));
        });
      else {
        const slot = tab - 1,
          only = (id) => bare.map((_, n) => (n === slot ? id : ''));
        items.append(tile(slot, '', 'None', bare));
        for (const [id, { name }] of Object.entries(slots[slot]))
          items.append(tile(slot, id, name, only(id)));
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
      const d = b.dataset;
      if (d.tab !== undefined) {
        tab = +d.tab;
        b.scrollIntoView({ block: 'nearest', inline: 'center' });
        fill();
        return;
      }
      if (d.do === 'surprise') wear(surprise());
      else if (d.do === 'clear') wear([...bare]);
      else if (+d.slot < 0) {
        const [g, n] = d.id.split('.');
        wear([...costumes[g][1][n][1]]);
      } else if (d.slot !== undefined) wear(now().map((v, n) => (n === +d.slot ? d.id : v)));
      mark();
    });
    fill();
    // The diver in the mirror stands, walks and turns around, so capes and wings show too.
    const c = mirror.getContext('2d'),
      poses = new Map(),
      start = performance.now();
    let worn = '';
    const show = () => {
      if (!mirror.isConnected) return;
      requestAnimationFrame(show);
      if (worn !== String(now())) {
        worn = String(now());
        poses.clear();
      }
      const t = ((performance.now() - start) / 1000) % 8,
        back = t > 5.6 && t < 7.2,
        walks = t > 3.2 && t < 7.2,
        pose = walks ? 2 + (Math.floor(t * 12) % 8) : t % 3 > 2.86 ? 1 : 0,
        key = pose + ':' + back;
      if (mirror.dataset.pose === key + worn) return;
      mirror.dataset.pose = key + worn;
      if (!poses.has(key)) poses.set(key, draw(color, pose, back, now()));
      c.clearRect(0, 0, 240, 250);
      c.fillStyle = '#04142b66';
      c.beginPath();
      c.ellipse(120, 229, 62, 15, 0, 0, 7);
      c.fill();
      stamp(c, poses.get(key), 1, 1, 120, 228);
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
