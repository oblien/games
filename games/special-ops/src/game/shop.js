// shop.js: the shop, a screen of the main menu: weapons, attachments and skins for the coins that matches pay
// (armoury.js), each on the hologram table (shopstage.js) when it is picked.
//
// Exported API
//   createShop({ menu, armoury, engine, sound(name), reduced }) -> shop
//     shop.open                    the screen is up: main.js draws shop.render(dt) in place of the match
//     shop.render(dt)
//     shop.setArt(art, libs)       weaponart.js, for the pictures in the list; { mats, geo } for the table's models
//     shop.refresh()               the baked weapons came: every picture is taken again

import { boxOf, pageW, pageH, pointX, pointY } from '../engine/turn.js';
import { WP_LIST, WP_PARTS, wp_get, wp_slotsFor } from '../sim/weapons.js';
import { SKINS, SKIN_TIERS, skinById, skinSwatch } from '../actors/skins.js';
import { createShopStage } from './shopstage.js';
import { coinIcon, coinText, price } from './coins.js';

const ICON = '<path d="M4.500 8.500h15l-1.200 11.500H5.700Z"/><path d="M8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500"/><path d="M9 13.500l2.200 2.200 4-4.200"/>';
const TABS = [['weapon', 'Weapons'], ['part', 'Attachments'], ['skin', 'Skins']];
const PLACES = [['sight', 'Sights'], ['muzzle', 'Muzzles'], ['foregrip', 'Foregrips'], ['magazine', 'Magazines'], ['stock', 'Stocks'], ['rail', 'Lasers'], ['optic', 'Pistol optics']];
// the figures under a weapon: the table's numbers against the best of the table
const ROLE = {
  tsr9: 'Move fast and fire from the hip inside 16 m.',
  tsr9_shotgun: 'Stay within 6 m. Two solid body hits can kill a target without plates.',
  m4a1: 'Fire in short groups for control at medium range.',
  m4a1_dmr: 'Two body hits can kill an unarmoured target at 60 m.',
  tsr9_long: 'One body hit can kill at 60 m without plates. Take time to aim.',
  falcon: 'A quick draw and ten rounds for close fights.',
  warden: 'Two close body hits can kill without plates. Expect more kick.',
  mastiff: 'Six heavy rounds. Full damage out to 35 m.',
  kestrel: 'Rapid fire for tight spaces. Damage drops past 12 m.',
  shade: 'Shots leave no mark on the map. Bots hear the shot within 12 m.',
  rook: 'Hold a lane with a 60-round drum. Find cover for the three-second reload.',
};
const BARS = [
  ['Damage', (s) => s.dmg * Math.max(1, s.pellets | 0), 1], ['Fire rate', (s) => (s.shot > 0 ? 60 / s.shot : 0), 1], ['Range', (s) => s.range, 1],
  ['Control', (s) => 1 / Math.max(0.05, s.kickV + s.kickH), 1], ['Handling', (s) => s.ads * s.mob, 1], ['Magazine', (s) => s.mag, 1],
];

function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function createShop(d) {
  const { menu, armoury } = d;
  let art = null;
  let libs = null;
  let stage = null;
  let view = null;                    // the open screen
  const memory = { tab: 'weapon', weapon: '', part: '', skin: '', on: '', mounted: false };
  const pics = new Map();             // 'weapon' thumbs are weaponart's own; the parts' shots are kept here

  const carried = () => menu.fitted();
  const inUse = (kind, id) => {
    const f = carried();
    return kind === 'weapon' ? f.weapons.includes(id) : kind === 'part' ? f.parts[0].includes(id) || f.parts[1].includes(id) : armoury.skinOf(memory.on) === id;
  };
  const takes = (weaponId, partId) => wp_slotsFor(weaponId).some((p) => p.parts.includes(partId));
  // the weapon a part is shown with: one the player carries, else the first of the table that takes it
  function hostOf(partId) {
    const f = carried();
    const w = f.weapons.find((x) => takes(x, partId)) || (WP_LIST.find((x) => takes(x.id, partId)) || WP_LIST[0]).id;
    return w;
  }
  function mountedParts(weaponId, partId) {
    const place = WP_PARTS.find((p) => p.id === partId).place;
    const f = carried();
    const i = f.weapons.indexOf(weaponId);
    const now = i >= 0 ? f.parts[i] : wp_get(weaponId).parts;
    return now.filter((id) => WP_PARTS.find((p) => p.id === id).place !== place).concat(partId);
  }

  const maxes = BARS.map(() => 0);
  let measured = false;
  function measure() {
    if (measured) return;
    measured = true;
    for (const w of WP_LIST) { const s = menu.weaponStats(w.id); if (s) BARS.forEach((b, i) => { maxes[i] = Math.max(maxes[i], b[1](s) || 0); }); }
  }

  function render(body, api) {
    measure();
    if (!memory.on) memory.on = carried().weapons[0];
    const jobs = [];
    let cards = [];

    const btn = (cls, text, fn) => { const b = h('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };

    const area = h('div', 's-area');
    const top = h('div', 's-top');
    const title = h('h1', '', 'Shop');
    const tabs = h('div', 'm-tabs');
    tabs.setAttribute('role', 'tablist');
    const tabEls = TABS.map(([id, name]) => {
      const b = btn('m-tab', null, () => { d.sound('click'); openTab(id); });
      const n = h('small');
      b.append(h('span', '', name), n);
      b.setAttribute('role', 'tab');
      tabs.append(b);
      return { id, b, n };
    });
    const purse = h('div', 's-purse');
    const purseN = h('b', '', coinText(armoury.coins));
    const purseW = h('span', '', 'coins');
    purse.append(coinIcon(), purseN, purseW);
    top.append(title, tabs, purse);

    const left = h('div', 's-left');
    const picker = h('div', 's-picker');          // the skins' weapon
    const list = h('div', 's-list m-scroll');
    left.append(picker, list);

    const plate = h('div', 's-plate');
    const kindEl = h('span', 'k');
    const nameEl = h('h2');
    const noteEl = h('p', 'd');
    const bars = h('div', 'b');
    const barEls = BARS.map(([label]) => {
      const r = h('div', 'r');
      const i = h('i');
      const t = h('span', 't');
      t.append(i);
      r.append(h('span', 'l', label), t);
      bars.append(r);
      return i;
    });
    const act = h('div', 'a');
    const hint = h('p', 'h');
    plate.append(kindEl, nameEl, noteEl, bars, act, hint);

    const foot = h('div', 's-foot');
    foot.append(btn('m-btn', 'Back', () => { d.sound('back'); api.back(); }), h('span', 'e', 'Coins come from playing: every kill, round and match pays.'));
    const turn = h('span', 's-turn', 'Drag to turn');
    body.append(area, top, left, plate, turn, foot);

    // ---- the list
    function card(kind, id, name, sub, pic) {
      const b = btn('s-card', null, () => { d.sound('click'); pick(kind, id); });
      const p = h('span', 'p');
      const state = h('span', 's');
      b.append(p, h('span', 'n', name), h('span', 'u', sub), state);
      cards.push({ b, kind, id, state, p });
      if (pic) pic(p);
      return b;
    }
    function weaponPic(box, id) {
      jobs.push(() => { if (art) box.replaceChildren(art.thumb(id, [], 300, 130, armoury.skinOf(id))); });
    }
    function buildList() {
      list.textContent = '';
      picker.textContent = '';
      cards = [];
      jobs.length = 0;
      picker.hidden = memory.tab !== 'skin';
      if (memory.tab === 'weapon') {
        for (const [slot, text] of [[0, 'Main weapons'], [1, 'Sidearms']]) {
          list.append(h('h3', '', text));
          const g = h('div', 'g two');
          for (const w of WP_LIST.filter((x) => x.slot === slot).sort((a, b) => armoury.price('weapon', a.id) - armoury.price('weapon', b.id))) g.append(card('weapon', w.id, w.name, w.kind, (p) => weaponPic(p, w.id)));
          list.append(g);
        }
      } else if (memory.tab === 'part') {
        for (const [place, text] of PLACES) {
          const ps = WP_PARTS.filter((p) => p.place === place);
          if (!ps.length) continue;
          list.append(h('h3', '', text));
          const g = h('div', 'g');
          const byHost = new Map();
          for (const q of ps) {
            const sub = place === 'sight' || q.slot === 0 ? 'Main weapon' : 'Sidearm';
            g.append(card('part', q.id, q.name, sub, (p) => {
              const own = pics.get(q.id);
              if (own) { p.append(own); return; }
              p.append(menu.partPic(place, q.id));
              const host = q.slot === 0 ? 'm4a1' : 'falcon';
              if (!byHost.has(host)) byHost.set(host, []);
              byHost.get(host).push([q.id, p]);
            }));
          }
          for (const [host, waiting] of byHost) {
            jobs.push(() => {
              if (!art) return;
              for (const [id, p] of waiting) jobs.push(() => { const shot = art.partAlone(host, id, 448, 224); if (shot) { pics.set(id, shot); p.replaceChildren(shot); } });
            });
          }
          list.append(g);
        }
      } else {
        for (const w of WP_LIST) {
          const b = btn('m-opt', w.name, () => { d.sound('click'); memory.on = w.id; forWeapon(); buildList(); show(); paint(); });
          b.dataset.w = w.id;
          picker.append(b);
        }
        paintPicker();
        const group = (title, ss, worn) => {
          list.append(h('h3', '', title));
          const g = h('div', 'g');
          for (const s of ss.slice().sort((a, b) => b.tier - a.tier || b.price - a.price)) {
            const c = card('skin', s.id, s.name, SKIN_TIERS[s.tier].name, (p) => {
              p.classList.add('sw');
              if (worn) p.classList.add('gun');
              jobs.push(() => p.replaceChildren(worn && art ? art.thumb(memory.on, [], 384, 192, s.id) : skinSwatch(s.id, 256, 128)));
            });
            c.style.setProperty('--tier', SKIN_TIERS[s.tier].color);
            g.append(c);
          }
          list.append(g);
        };
        group('Made for the ' + wp_get(memory.on).name, SKINS.filter((s) => s.for === memory.on), true);
        group('For every weapon', SKINS.filter((s) => !s.for), false);
      }
      list.scrollTop = 0;
    }
    // a skin made for another weapon does not stay chosen
    function forWeapon() {
      const s = skinById(memory.skin);
      if (!s || (s.for && s.for !== memory.on)) memory.skin = armoury.skinOf(memory.on) || SKINS.find((x) => x.for === memory.on).id;
    }
    function paintPicker() {
      for (const b of picker.children) b.setAttribute('aria-pressed', String(b.dataset.w === memory.on));
    }

    // ---- what is on the table
    const chosen = () => memory[memory.tab];
    function show() {
      if (!stage) return;
      const id = chosen();
      if (memory.tab === 'weapon') {
        const i = carried().weapons.indexOf(id);
        stage.show({ kind: 'gun', weapon: id, parts: i >= 0 ? carried().parts[i] : null, skin: armoury.skinOf(id) });
      } else if (memory.tab === 'part') {
        const host = hostOf(id);
        stage.show(memory.mounted ? { kind: 'gun', weapon: host, parts: mountedParts(host, id), skin: armoury.skinOf(host) } : { kind: 'part', weapon: host, id });
      } else {
        const i = carried().weapons.indexOf(memory.on);
        stage.show({ kind: 'gun', weapon: memory.on, parts: i >= 0 ? carried().parts[i] : null, skin: id });
      }
    }
    function pick(kind, id) {
      memory[kind] = id;
      show();
      paint();
    }
    function openTab(id) {
      memory.tab = id;
      if (!chosen()) {
        memory[id] = id === 'weapon' ? carried().weapons[0] : id === 'part' ? WP_PARTS[0].id : '';
      }
      if (id === 'skin') forWeapon();
      buildList();
      show();
      paint();
    }

    function buy() {
      const kind = memory.tab;
      const id = chosen();
      if (armoury.coins < armoury.price(kind, id)) { d.sound('error'); return; }
      const why = armoury.buy(kind, id);
      if (why) { d.sound('error'); return; }
      d.sound('intro_hit');
      if (stage) stage.burst();
      plate.classList.remove('got');
      void plate.offsetWidth;
      plate.classList.add('got');
      if (kind === 'skin') armoury.wear(memory.on, id);
      show();
      paint();
    }

    function paint() {
      const kind = memory.tab;
      const id = chosen();
      const n = armoury.count();
      for (const t of tabEls) {
        t.b.setAttribute('aria-selected', String(t.id === kind));
        t.n.textContent = n[t.id][0] + '/' + n[t.id][1];
      }
      purseN.textContent = coinText(armoury.coins);
      for (const c of cards) {
        const own = armoury.owns(c.kind, c.id);
        const used = inUse(c.kind, c.id);
        c.b.setAttribute('aria-pressed', String(c.id === id));
        c.b.classList.toggle('own', own);
        c.b.classList.toggle('poor', !own && armoury.coins < armoury.price(c.kind, c.id));
        const k = used ? 'In use' : own ? 'Owned' : armoury.price(c.kind, c.id);
        if (c.k !== k) { c.k = k; c.state.replaceChildren(typeof k === 'number' ? price(k) : h('em', used ? 'on' : '', kind === 'skin' && used ? 'Worn' : k)); }
      }

      const own = armoury.owns(kind, id);
      const cost = armoury.price(kind, id);
      bars.hidden = kind !== 'weapon';
      act.textContent = '';
      hint.textContent = '';
      plate.style.removeProperty('--tier');
      if (kind === 'weapon') {
        const w = wp_get(id);
        kindEl.textContent = w.kind;
        nameEl.textContent = w.name;
        noteEl.textContent = ROLE[id] || '';
        const s = menu.weaponStats(id);
        barEls.forEach((e, i) => { e.style.transform = 'scaleX(' + Math.min(1, Math.max(0.04, (BARS[i][1](s) || 0) / (maxes[i] || 1))).toFixed(3) + ')'; });
      } else if (kind === 'part') {
        const p = WP_PARTS.find((x) => x.id === id);
        kindEl.textContent = (PLACES.find((x) => x[0] === p.place) || ['', 'Attachment'])[1].replace(/s$/, '');
        nameEl.textContent = p.name;
        noteEl.textContent = menu.partWords(id);
      } else {
        const s = skinById(id);
        kindEl.textContent = SKIN_TIERS[s.tier].name + ' skin' + (s.for ? ', ' + wp_get(s.for).name : '');
        plate.style.setProperty('--tier', SKIN_TIERS[s.tier].color);
        nameEl.textContent = s.name;
        noteEl.textContent = (s.note || '') + (s.for ? ' Made for the ' + wp_get(s.for).name + ' alone.' : own ? '' : ' Bought once, it fits every weapon.');
      }
      noteEl.hidden = !noteEl.textContent;

      const main = (text, fn, cls) => { const b = btn('s-go' + (cls ? ' ' + cls : ''), null, fn); b.append(h('span', '', text)); act.append(b); return b; };
      if (!own) {
        const short = cost - armoury.coins;
        const b = main(short > 0 ? 'Not enough coins' : 'Buy', buy, short > 0 ? 'no' : '');
        b.append(price(cost));
        if (short > 0) { b.setAttribute('aria-disabled', 'true'); hint.textContent = coinText(short) + ' more to go. A won match pays about 600.'; }
      } else if (kind === 'skin') {
        const worn = armoury.skinOf(memory.on) === id;
        main(worn ? 'Take it off' : 'Wear it', () => { d.sound(worn ? 'back' : 'deploy'); armoury.wear(memory.on, worn ? '' : id); paint(); }, worn ? 'soft' : '');
        const every = WP_LIST.filter((w) => armoury.owns('weapon', w.id));
        if (!skinById(id).for && !every.every((w) => armoury.skinOf(w.id) === id)) act.append(btn('m-btn', 'Wear it on every weapon', () => { d.sound('deploy'); for (const w of every) armoury.wear(w.id, id); paint(); }));
        if (!armoury.owns('weapon', memory.on)) hint.textContent = 'You do not own the ' + wp_get(memory.on).name + ' yet.';
      } else if (inUse(kind, id)) {
        act.append(h('span', 's-have', 'In your loadout'));
      } else {
        act.append(h('span', 's-have', 'In your inventory'));
        hint.textContent = 'Choose it in your loadout when a match opens.';
      }
      if (kind === 'part') {
        const b = btn('m-btn', memory.mounted ? 'Show it alone' : 'Show it on the weapon', () => { d.sound('click'); memory.mounted = !memory.mounted; show(); paint(); });
        act.append(b);
      }
      const f = list.querySelector('[data-first]');
      if (f) delete f.dataset.first;
      const on = cards.find((c) => c.id === id);
      if (on) on.b.dataset.first = '1';
    }

    // ---- turning it by hand
    let drag = null;
    area.addEventListener('pointerdown', (ev) => { drag = [pointX(ev), pointY(ev)]; try { area.setPointerCapture(ev.pointerId); } catch { /* gone */ } });
    area.addEventListener('pointermove', (ev) => { if (!drag || !stage) return; stage.drag(pointX(ev) - drag[0], pointY(ev) - drag[1]); drag = [pointX(ev), pointY(ev)]; });
    const let_ = () => { drag = null; };
    area.addEventListener('pointerup', let_);
    area.addEventListener('pointercancel', let_);

    const off = armoury.on((what) => { if (what === 'loaded' || what === 'coins') paint(); });
    view = {
      // the middle of what the panels leave free is the middle of the table
      place() {
        const W = pageW() || 1;
        const H = pageH() || 1;
        const l = boxOf(left);
        const p = boxOf(plate);
        if (W > H * 1.1) stage.centre((l.right + Math.max(l.right + 40, Math.min(W, p.left + p.width * 0.55))) / 2 / W, 0.47);
        else stage.centre(0.5, (boxOf(top).bottom + Math.min(l.top, p.top)) / 2 / H);
      },
      step() { if (jobs.length) { const j = jobs.shift(); try { j(); } catch (err) { console.warn('shop: ' + (err && err.message)); } } },
      again() { pics.clear(); buildList(); paint(); },
      show,
    };
    openTab(memory.tab);
    return {
      close() {
        off();
        view = null;
        if (stage) stage.rest();
      },
    };
  }

  menu.registerScreen('shop', {
    label: 'Shop', icon: ICON, bare: 'm-shop', order: -1,
    hint: 'Weapons, attachments and skins',
    render,
  });

  return {
    get open() { return !!view && !!libs; },
    render(dt) {
      if (!stage) {
        stage = createShopStage(d.engine, libs, { reduced: d.reduced });
        view.show();
      }
      view.place();
      view.step();
      stage.render(dt);
    },
    setArt(a, l) { art = a; libs = l; },
    refresh() { pics.clear(); if (stage) stage.refresh(); if (view) view.again(); },
    get stage() { return stage; },
  };
}
