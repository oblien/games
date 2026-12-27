// The battle on a phone. Four big buttons at the bottom are all a player needs: Build, Train,
// Workers and Army. Each opens a sheet with large cards. Whatever is selected shows a small
// panel with the orders that make sense for it, and the map is free the rest of the time.
//
// Nothing here changes the rules. Every button gives the same orders as a click on the map,
// so it also works in a battle with friends. The styles are in phone.css.
import {
  t as y, a as isAnt, g as isBuilding, i as isResource, l as about, v as icon, x as art, w as STOCK,
  n as roman, G as trains, b as settings, j as sound, L as notice,
} from './index-Cm8bdb08.js';
import { ME, WILD, COLOURS, friends, rivals, playing, homeOf, groundOf } from './field.js';
import { isFence, sections, brokenFence, mendPrice, gatePrice } from './fence.js';

const BUILD = ['farm', 'nursery', 'barracks', 'tower', 'fence', 'lodge', 'shrine'],
  ANTS = ['worker', 'soldier', 'spitter', 'guardian', 'wasp', 'beetle'],
  STUDY = ['age', 'harvest', 'attack', 'armor'],
  HOME = Object.fromEntries(['nest', 'barracks', 'shrine'].flatMap((b) => trains(b).map((k) => [k, b]))),
  far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
  nearest = (list, to) => list.reduce((best, e) => (!best || far(e, to) < far(best, to) ? e : best), undefined),
  done = (e) => (e.progress ?? 1) >= 1,
  no = (text) => (sound('fail'), notice(text, 1700), false),
  percent = (x) => Math.round(Math.max(0, Math.min(1, x)) * 100) + '%';

// "3 workers". Arabic has a form of its own for two, for a few and for many.
const workers = (n) => y(n + (n === 1 ? ' worker' : ' workers'), n + (n === 1 ? ' ouvrière' : ' ouvrières'), n === 0 ? 'لا أحد' : n === 1 ? 'عاملة واحدة' : n === 2 ? 'عاملتان' : n + (n < 11 ? ' عاملات' : ' عاملة')),
  fighters = (n) => y(n + (n === 1 ? ' fighter' : ' fighters'), n + (n === 1 ? ' combattante' : ' combattantes'), n === 1 ? 'مقاتل واحد' : n === 2 ? 'مقاتلان' : n + (n < 11 ? ' مقاتلين' : ' مقاتلًا')),
  waiting = (n) => y(n + (n === 1 ? ' worker is waiting' : ' workers are waiting'), n + (n === 1 ? ' ouvrière attend' : ' ouvrières attendent'), n === 1 ? 'عاملة واحدة تنتظر' : n === 2 ? 'عاملتان تنتظران' : n + (n < 11 ? ' عاملات تنتظر' : ' عاملة تنتظر'));

// What each ant and each improvement is for, in a few words.
const purpose = () => ({
  worker: y('Gathers and builds', 'Récolte et construit'),
  soldier: y('Strong up close', 'Forte au corps à corps'),
  spitter: y('Shoots from far away', 'Tire de loin'),
  guardian: y('Protects the others', 'Protège les autres'),
  wasp: y('Flies over every fence', 'Survole les clôtures'),
  beetle: y('Breaks buildings', 'Détruit les bâtiments'),
  age: y('New ants and buildings', 'Nouvelles fourmis et bâtiments'),
  harvest: y('Workers carry more', 'Les ouvrières portent plus'),
  attack: y('Your ants hit harder', 'Vos fourmis frappent plus fort'),
  armor: y('Your ants last longer', 'Vos fourmis résistent mieux'),
});

// `Hud` is the screen for a mouse (game-….js). `kit` has the parts of it that are used here.
export const phoneHud = (Hud, kit) =>
  class PhoneHud extends Hud {
    // The match asks this: taps work a little differently on a phone.
    get easy() {
      return true;
    }

    /* ---- The parts of the screen ---- */

    layout() {
      const g = this.game,
        radar = this.root.querySelector('#radar') ?? Object.assign(document.createElement('canvas'), { id: 'radar', width: 400, height: 400 });
      radar.setAttribute('aria-label', y('Minimap', 'Mini-carte'));
      this.stop ??= new AbortController();
      Object.assign(this, { sheet: undefined, asking: false, sent: new Map(), hushed: new Map(), drawn: new Map() });
      this.root.className = 'phone';
      const power = (kind) => `<button class="p-power" id="${kind}" data-act="${kind}" aria-label="${about(kind).name}" hidden>${art(kind)}<span></span></button>`,
        tab = (act, text, picture) => `<button data-act="${act}">${picture}<span>${text}</span><b hidden></b></button>`;
      this.root.innerHTML = `
  <header class="p-top">
   <div class="p-stock">
    ${STOCK.map((k) => `<button data-act="sheet:workers" aria-label="${about(k).name}">${art(k)}<strong id="${k}"></strong></button>`).join('')}
    <button class="population" data-act="sheet:train" aria-label="${y('Ants', 'Fourmis')}">${art('worker')}<strong id="pop"></strong></button>
   </div>
   <button class="p-menu" data-act="pause" aria-label="${y('Menu', 'Menu')}">${icon(g.net ? 'Settings' : 'Pause', 22)}</button>
  </header>
  <div class="p-side">
   <button class="p-chip" data-act="enemy" id="raid">${icon('Swords', 16)}<span id="raid-text"></span></button>
   <button class="p-chip" data-act="relic" id="claim">${icon('Sun', 16)}<span id="owner"></span></button>
   <div id="rivals" class="${g.net ? 'named' : ''}" ${g.state.sides.length > 2 || g.net ? '' : 'hidden'}>${this.others()}</div>
   <div id="messages"></div>
  </div>
  <div class="p-corner">
   <div class="p-map"></div>
   <div class="p-tools">
    <button data-act="nest" aria-label="${y('Go to your nest', 'Voir votre nid')}">${icon('Home', 20)}</button>
    <button data-act="speed" aria-label="${y('Change game speed', 'Changer la vitesse du jeu')}"><b id="speed"></b></button>
   </div>
   ${power('surge')}${power('summon')}
  </div>
  <div class="p-foot">
   <div class="p-advice"></div>
   <div class="p-panel"></div>
   <nav class="p-nav">
    ${tab('sheet:build', y('Build', 'Construire'), `<i>${kit.hammer}</i>`)}
    ${tab('sheet:train', y('Train', 'Former'), art('nest'))}
    ${tab('sheet:workers', y('Workers', 'Ouvrières'), art('worker'))}
    ${tab('army', y('Army', 'Armée'), art('soldier'))}
   </nav>
  </div>`;
      this.root.querySelector('.p-map').append(radar);
      // A button must not be drawn again while a finger is on it, or the tap is lost.
      const { signal } = this.stop,
        up = () => setTimeout(() => (this.held = false));
      this.root.addEventListener('pointerdown', () => (this.held = true), { signal, capture: true });
      for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, up, { signal, capture: true });
    }
    leave() {
      (this.stop.abort(), (this.root.className = ''));
    }
    destroy() {
      (this.leave(), super.destroy());
    }
    // Three lines are enough next to the map.
    addMessage(...message) {
      super.addMessage(...message);
      const list = this.root.querySelector('#messages');
      while (list.children.length > 2) list.firstChild.remove();
    }
    // Writes a part of the screen, but only when it has changed.
    draw(name, html) {
      if (this.held || this.drawn.get(name) === html) return;
      const part = this.root.querySelector(name),
        scroll = part.querySelector('.p-cards')?.scrollTop;
      ((part.innerHTML = html), this.drawn.set(name, html));
      if (scroll) part.querySelector('.p-cards') && (part.querySelector('.p-cards').scrollTop = scroll);
    }

    /* ---- What the colony has ---- */

    get mine() {
      return this.game.state.entities.filter((e) => e.team === ME && e.hp > 0);
    }
    get side() {
      return this.game.state.sides[ME];
    }
    lacks(cost) {
      return STOCK.some((k) => this.side[k] < (cost[k] ?? 0));
    }
    // Everything that is being trained: { building, index, kind, part }.
    get queue() {
      return this.mine.flatMap((e) => (e.queue ?? []).map((q, index) => ({ building: e, index, kind: q.kind, part: 1 - q.left / q.total })));
    }
    // What the workers do. An order needs a moment in a battle with friends, so an ant that
    // was just sent already counts for its new work.
    get jobs() {
      const jobs = { food: [], leaf: [], amber: [], build: [], idle: [], other: [] },
        idle = new Set(this.game.idle);
      for (const w of this.game.workers) {
        const sent = this.sent.get(w.id);
        if (sent && performance.now() - sent.at > 1500) this.sent.delete(w.id);
        jobs[this.sent.get(w.id)?.job ?? (w.order === 'build' ? 'build' : idle.has(w) ? 'idle' : (w.job ?? 'other'))].push(w);
      }
      return jobs;
    }
    // A worker for a new job: one without work, or else one from the biggest group.
    hand(to, not) {
      const jobs = this.jobs,
        groups = STOCK.filter((k) => k !== not).map((k) => jobs[k]).sort((a, b) => b.length - a.length),
        from = [jobs.idle, jobs.other, ...groups, jobs.build].find((list) => list.length);
      // One that carries nothing loses nothing.
      return from && nearest(from.some((w) => !w.carry) ? from.filter((w) => !w.carry) : from, to);
    }
    // The place to gather `kind` with the shortest way home.
    source(kind) {
      const g = this.game,
        stores = this.mine.filter((e) => ['nest', 'nursery', 'lodge'].includes(e.kind) && done(e)),
        way = (e) => Math.min(...stores.map((s) => far(s, e) - s.r));
      return g.world.visible.filter((e) => e.kind === kind && e.amount > 0).sort((a, b) => way(a) - way(b))[0];
    }
    gather(list, place) {
      if (!list.length) return no(y('Train workers at your nest', 'Formez des ouvrières au nid'));
      if (!place) return no(y('Nothing of this is in sight', 'Rien de tel en vue'));
      const ok = this.game.send({ type: 'order', ids: list.map((w) => w.id), point: { x: place.x, z: place.z }, target: place.id });
      if (ok) for (const w of list) this.sent.set(w.id, { job: place.kind, at: performance.now() });
      ok && this.learned('worker');
      return ok;
    }

    // New workers go straight to the food, leaves or amber where the fewest are. A meeting
    // place that the player has chosen stays.
    leadToWork(nest) {
      const same = (p) => p && this.meeting && p.x === this.meeting.x && p.z === this.meeting.z;
      if (nest.rally && !same(nest.rally)) return;
      const jobs = this.jobs,
        place = STOCK.map((k) => [jobs[k].length, this.source(k)]).filter(([, p]) => p).sort((a, b) => a[0] - b[0])[0]?.[1];
      if (!place || same(place)) return;
      this.meeting = { x: place.x, z: place.z };
      const order = { type: 'rally', ids: [nest.id], point: this.meeting };
      kit.quietly(this.game, order);
    }

    /* ---- What the buttons do ---- */

    // Returns true when the button belongs to the phone. The rest is done by the match.
    act(name) {
      this.held = false;
      const g = this.game,
        [what, which] = name.split(':'),
        chosen = g.selected[0],
        chosenArmy = g.units.filter((u) => u.kind !== 'worker'),
        army = chosenArmy.length ? chosenArmy : g.troops,
        ids = (list) => list.map((e) => e.id),
        ok = () => (sound('click'), true);
      switch (what) {
        case 'sheet': {
          const open = this.sheet !== which;
          g.mode = undefined;
          // "Build" keeps the workers that were chosen for it.
          if (which !== 'build' || !g.units.some((u) => u.kind === 'worker')) g.selected = [];
          ((this.asking = false), (this.sheet = open ? which : undefined), (this.last = g.selected));
          break;
        }
        case 'nest':
          // Only looks there. Its orders are under Train.
          if (!g.nest) return false;
          g.world.jump({ x: g.nest.x, z: g.nest.z + 1.7 });
          break;
        case 'close':
          ((this.sheet = undefined), (this.asking = false));
          break;
        case 'army':
          if (!g.troops.length) {
            notice(y('You have no fighters yet. Train some soldiers.', 'Vous n’avez pas encore de combattantes. Formez des soldats.'), 2600);
            this.sheet = 'train';
          } else if (!this.sheet && g.troops.every((u) => g.selected.includes(u))) {
            // Pressed again: show me where they are.
            const m = g.troops.reduce((s, u) => ({ x: s.x + u.x / g.troops.length, z: s.z + u.z / g.troops.length }), { x: 0, z: 0 });
            g.world.jump(nearest(g.troops, m));
          } else (g.select(g.troops), (this.sheet = undefined), (this.last = g.selected));
          break;
        case 'produce':
          // The match trains it. A new worker only has to know where to go.
          which === 'worker' && g.building && this.leadToWork(g.building);
          return false;
        case 'make': {
          const home = HOME[which],
            all = this.mine.filter((e) => e.kind === home && done(e)),
            wait = (e) => (e.improvement ? 1e3 : 0) + (e.queue.length > 5 ? 1e4 : 0) + e.queue.reduce((s, q) => s + q.left, 0),
            best = all.sort((a, b) => wait(a) - wait(b))[0];
          if (!best) return (g.fail(home === 'barracks' ? 'Build a barracks first' : 'Build a shrine first'), true);
          which === 'worker' && this.leadToWork(best);
          g.send({ type: 'produce', id: best.id, kind: which });
          break;
        }
        case 'undo': {
          const [id, index] = which.split('-').map(Number),
            q = g.state.entities.find((e) => e.id === id)?.queue?.[index];
          q && g.send({ type: 'cancel', id, index, kind: q.kind });
          break;
        }
        case 'plan': {
          const before = g.selected,
            mine = g.units.filter((u) => u.kind === 'worker'),
            one = mine.length ? mine : [this.hand(g.world.camera)].filter(Boolean);
          if (!one.length) return (no(y('Train workers at your nest', 'Formez des ouvrières au nid')), true);
          // The match looks at the price and offers a first place.
          ((g.selected = one), g.action('build:' + which));
          if (!g.mode) g.selected = before;
          else ((this.sheet = undefined), (this.last = g.selected));
          break;
        }
        case 'reset':
          // The worker was only chosen to build, so let it go again.
          if (isBuilding(g.mode)) g.selected = [];
          g.mode = undefined;
          break;
        case 'gather': {
          const place = this.source(which),
            mine = g.units.filter((u) => u.kind === 'worker'),
            one = this.sheet || !mine.length ? [place && this.hand(place, which)].filter(Boolean) : mine;
          this.gather(one, place) && !this.sheet && (g.selected = []);
          return ok();
        }
        case 'fetch':
          // One more worker for the food, leaves or amber that is selected.
          chosen && this.gather([this.hand(chosen, chosen.kind)].filter(Boolean), chosen);
          return ok();
        case 'work': {
          // Everyone without work goes where the fewest are.
          for (const w of this.jobs.idle) {
            const jobs = this.jobs,
              kind = STOCK.filter((k) => this.source(k)).sort((a, b) => jobs[a].length - jobs[b].length)[0];
            if (!this.gather([w], this.source(kind))) break;
          }
          return ok();
        }
        case 'all':
          g.select(g.workers);
          break;
        case 'help': {
          // The next workers come to build or to repair.
          const near = [...g.workers].filter((w) => w.target !== chosen?.id).sort((a, b) => far(a, chosen) - far(b, chosen)).slice(0, 1);
          near.length
            ? g.send({ type: 'order', ids: ids(near), point: { x: chosen.x, z: chosen.z }, target: chosen.id })
            : no(y('Train workers at your nest', 'Formez des ouvrières au nid'));
          break;
        }
        case 'charge': {
          const foes = rivals(g.state, ME);
          if (!army.length) return (g.fail('Train soldiers at your barracks'), true);
          if (which === undefined && foes.length > 1) {
            this.asking = !this.asking;
            break;
          }
          const goal = homeOf(g.state, which === undefined ? foes[0] : +which);
          (this.learned('army'), (this.asking = false));
          g.send({ type: 'attackMove', ids: ids(army), point: goal }) &&
            notice(y('Your army is on its way to the enemy nest', 'Votre armée marche vers le nid ennemi'), 2200);
          break;
        }
        case 'strike':
          chosen && army.length
            ? g.send({ type: 'attackMove', ids: ids(army), point: { x: chosen.x, z: chosen.z }, target: chosen.id })
            : g.fail('Train soldiers at your barracks');
          break;
        case 'retreat': {
          // To the side of the nest that looks at the middle of the map.
          const h = homeOf(g.state, ME),
            m = groundOf(g.state).size / 2,
            d = far(h, { x: m, z: m }) || 1;
          g.send({ type: 'order', ids: ids(g.units), point: { x: h.x + ((m - h.x) / d) * 7, z: h.z + ((m - h.z) / d) * 7 } });
          break;
        }
        case 'enough':
          this.steps = undefined;
          break;
        case 'hush':
          this.hushed.set(which, g.state.time + 90);
          break;
        default:
          return false;
      }
      (this.refresh(true), ['make', 'charge', 'strike', 'retreat', 'help', 'undo'].includes(what) || sound('click'));
      return true;
    }
    // A tap on the map closes an open sheet, and does nothing else.
    closes() {
      if (!this.sheet && !this.asking) return false;
      ((this.sheet = undefined), (this.asking = false), this.refresh(true));
      return true;
    }

    /* ---- Small pieces ---- */

    price(cost, own = this.side) {
      return `<em class="p-price">${STOCK.filter((k) => cost[k]).map((k) => `<b data-cost="${k}">${art(k)}${Math.ceil(cost[k])}</b>`).join('')}</em>`;
    }
    named(kind) {
      return kind === 'age' ? y('Age ', 'Âge ') + roman[Math.min(3, this.side.age + 1)] : (this.labels[kind] ?? about(kind).name);
    }
    // One card in a sheet: picture, name, what it is for, and the price.
    card(kind, act, { note, small, count } = {}) {
      const it = about(kind, this.side.age),
        cost = kind === 'fence' ? this.game.fenceCost : it.cost,
        home = HOME[kind],
        have = !home || this.mine.some((e) => e.kind === home && done(e)),
        closed = it.age > this.side.age ? y('Age ', 'Âge ') + roman[it.age] : have ? '' : y('Needs: ', 'Il faut : ') + about(home).name;
      return `<button class="p-card ${small ? 'small' : ''} ${closed ? 'locked' : ''}" data-kind="${kind}" data-act="${act}:${kind}">
   ${art(kind)}${count ? `<u>${count}</u>` : ''}<span><b>${this.named(kind)}</b>${note ? `<small>${note}</small>` : ''}${closed ? `<em class="p-lock">${icon('Lock', 13)}${closed}</em>` : this.price(cost)}</span></button>`;
    }
    order(act, picture, text, look = '') {
      return `<button class="p-do ${look}" data-act="${act}">${picture[0] === '<' ? picture : icon(picture, 24)}<span>${text}</span></button>`;
    }
    head(title, more = '', act = 'close') {
      return `<div class="p-head"><h3>${title}</h3>${more}<button class="p-x" data-act="${act}" aria-label="${y('Close', 'Fermer')}">${icon('X', 22)}</button></div>`;
    }

    /* ---- The sheets ---- */

    buildSheet() {
      const mine = this.mine,
        uses = kit.uses();
      return `${this.head(y('What do you want to build?', 'Que bâtir ?'))}
  <div class="p-cards">${BUILD.map((k) => this.card(k, 'plan', { note: uses[k], count: isFence(k) ? 0 : mine.filter((e) => e.kind === k).length })).join('')}</div>`;
    }
    trainSheet() {
      const me = this.side,
        queue = this.queue,
        notes = purpose(),
        count = (k) => this.mine.filter((e) => e.kind === k).length,
        open = STUDY.filter((k) => (k === 'age' ? me.age < 3 : !me.upgrades.includes(k)) && !queue.some((q) => q.kind === k)),
        full = me.pop >= me.cap;
      return `${this.head(y('Train', 'Former'), `<span class="p-count ${full ? 'red' : ''}">${art('worker')}<b data-live="pop"></b></span>`)}
  ${queue.length ? `<div class="p-queue">${queue.slice(0, 12).map((q) => `<button data-act="undo:${q.building.id}-${q.index}" aria-label="${y('Cancel ', 'Annuler · ')}${about(q.kind).name}">${art(q.kind)}<i data-part="${q.building.id}-${q.index}"></i>${icon('X', 12)}</button>`).join('')}</div>` : ''}
  ${full ? `<div class="p-full"><span>${me.cap >= groundOf(this.game.state).limit ? y('Your colony has reached its limit.', 'Votre colonie a atteint sa limite.') : y('There is no room for more ants.', 'Il n’y a plus de place pour d’autres fourmis.')}</span>${me.cap >= groundOf(this.game.state).limit ? '' : `<button data-act="plan:nursery">${y('Build a nursery', 'Bâtir une nurserie')}</button>`}</div>` : ''}
  <div class="p-cards">${ANTS.map((k) => this.card(k, 'make', { note: notes[k], count: count(k) })).join('')}
   ${open.length ? `<h4>${y('Improvements', 'Améliorations')}</h4>${open.map((k) => this.card(k, 'make', { note: notes[k] })).join('')}` : ''}</div>`;
    }
    workersSheet() {
      const jobs = this.jobs,
        n = this.game.workers.length,
        row = (k) => `<div class="p-row">${art(k)}<span><b>${about(k).name}</b><small>${workers(jobs[k].length)}</small></span>
    <button data-act="gather:${k}" aria-label="${y('Send one more worker', 'Envoyer une ouvrière de plus')}">${icon('Plus', 22)}<span>${y('Send one', 'En envoyer une')}</span></button></div>`;
      return `${this.head(y('Who gathers what?', 'Qui récolte quoi ?'), `<span class="p-count">${art('worker')}<b>${n}</b></span>`)}
  <div class="p-cards rows">${STOCK.map(row).join('')}
   ${jobs.idle.length ? `<div class="p-row idle">${icon('Hourglass', 26)}<span><b>${waiting(jobs.idle.length)}</b></span><button class="go" data-act="work">${y('Put to work', 'Au travail')}</button></div>` : ''}
  </div>
  <div class="p-orders">${this.order('make:worker', art('worker'), y('Train a worker', 'Former une ouvrière'))}${this.order('workers', icon('Target', 24), y('Pick one', 'En choisir une'))}${this.order('all', icon('Users', 24), y('Pick all', 'Toutes'))}</div>`;
    }

    /* ---- The panel for what is selected ---- */

    who(e, name, small, kinds = '') {
      return `<div class="p-head who">${art(e.kind)}<div><b>${name}</b>${kinds || `<small>${small}</small>`}<div class="p-life"><i data-live="life"></i></div></div><button class="p-x" data-act="clear" aria-label="${y('Clear selection', 'Désélectionner')}">${icon('X', 22)}</button></div>`;
    }
    panel() {
      const g = this.game,
        e = g.selected[0],
        units = g.units;
      if (units.some((u) => u.kind === 'worker')) return this.workerPanel(units.filter((u) => u.kind === 'worker'));
      if (units.length) return this.armyPanel(units);
      if (g.building) return done(e) ? this.buildingPanel(e) : this.sitePanel(e);
      return this.otherPanel(e);
    }
    workerPanel(list) {
      return `${this.who(list[0], list.length > 1 ? workers(list.length) : about('worker').name, y('Tap what they should gather, or a place on the map', 'Touchez une ressource ou un endroit de la carte'))}
  <div class="p-orders">${this.order('sheet:build', kit.hammer, y('Build', 'Construire'), 'main')}${STOCK.map((k) => this.order('gather:' + k, art(k), about(k).name)).join('')}${this.order('stop', 'CircleStop', y('Stop', 'Halte'))}</div>`;
    }
    armyPanel(list) {
      const g = this.game,
        kinds = [...new Set(list.map((u) => u.kind))],
        squads = Object.keys(g.groups).filter((k) => g.members(k).length),
        part = list.length < g.troops.length,
        chips = `<div class="p-kinds">${kinds.map((k) => `<button data-act="unit:${k}" aria-label="${about(k).name}">${art(k)}${list.filter((u) => u.kind === k).length}</button>`).join('')}</div>`;
      if (this.asking)
        return `${this.head(y('Whom do you want to attack?', 'Qui voulez-vous attaquer ?'))}
  <div class="p-orders">${rivals(g.state, ME).map((i) => `<button class="p-do foe" data-act="charge:${i}" style="--team:${COLOURS[i]}"><i></i><span>${kit.colonyName(i)}</span></button>`).join('')}</div>`;
      return `${this.who(list[0], fighters(list.length), '', chips)}
  ${squads.length ? `<div class="p-squads">${part ? `<button data-act="army">${y('All', 'Toutes')}</button>` : ''}${squads.map((k) => `<button data-act="group:${k}" aria-pressed="${g.squad === k}">${icon('Flag', 14)}${k}<small>${g.members(k).length}</small></button>`).join('')}</div>` : ''}
  <div class="p-orders two">${this.order('charge', `<img alt="" src="${kit.file('art/command-attack.webp')}">`, y('Attack the enemy', 'Attaquer l’ennemi'), 'main fire')}${this.order('retreat', icon('Home', 24), y('Come home', 'Au nid'), 'main')}</div>
  <div class="p-orders">${this.order('box', kit.box, y('Pick', 'Choisir'))}${list.length > 1 ? this.order('half', kit.half, y('Half', 'Moitié')) : ''}${g.others.length ? this.order('others', kit.swap, y('Others', 'Les autres')) : ''}${list.length > 1 ? this.order('squad', g.squad ? 'X' : 'Flag', g.squad ? y('Unsquad', 'Dissoudre') : y('Squad', 'Escouade')) : ''}${this.order('move', `<img alt="" src="${kit.file('art/command-move.webp')}">`, y('Only walk', 'Marcher'))}${this.order('stop', 'CircleStop', y('Stop', 'Halte'))}</div>`;
    }
    sitePanel(e) {
      return `${this.who(e, about(e.kind).name, y('Being built', 'En construction'))}
  <div class="p-orders two">${this.order('help', art('worker'), y('Send a helper', 'Envoyer de l’aide'), 'main')}${this.order('cancelBuild', 'X', y('Cancel', 'Annuler'))}</div>`;
    }
    buildingPanel(e) {
      const g = this.game,
        s = g.state,
        products = trains(e.kind).filter((k) => (k === 'age' ? this.side.age < 3 : isAnt(k) || !this.side.upgrades.includes(k))),
        fence = isFence(e.kind),
        hurt = !fence && e.hp < e.maxHp - 1,
        queue = this.queue.filter((q) => q.building === e),
        level = fence ? undefined : (e.age ?? e.level ?? 1),
        broken = fence && (brokenFence(s, ME).length || this.mine.some((f) => isFence(f.kind) && f.hp < f.maxHp - 1));
      return `${this.who(e, about(e.kind).name + (level ? ` <s>${roman[level]}</s>` : ''), kit.benefit(e.kind, e.level))}
  ${queue.length ? `<div class="p-queue">${queue.map((q) => `<button data-act="undo:${e.id}-${q.index}" aria-label="${y('Cancel ', 'Annuler · ')}${about(q.kind).name}">${art(q.kind)}<i data-part="${e.id}-${q.index}"></i>${icon('X', 12)}</button>`).join('')}</div>` : ''}
  ${products.length ? `<div class="p-cards line">${products.map((k) => this.card(k, 'produce', { small: true })).join('')}</div>` : ''}
  <div class="p-orders">${this.improve(e)}${fence ? `${broken ? this.order('mend', kit.hammer, y('Repair', 'Réparer') + this.price(mendPrice(s, ME))) : ''}${this.order('gate', kit.gate, e.kind === 'gate' ? y('Close it', 'Fermer') : y('Gate here', 'Porte ici') + this.price(gatePrice(e)))}${this.order('removeFence', 'X', y('Remove', 'Retirer'))}` : ''}${hurt ? this.order('help', kit.hammer, y('Repair', 'Réparer')) : ''}${trains(e.kind).some(isAnt) ? this.order('rally', 'Flag', y('Meeting place', 'Ralliement')) : ''}</div>`;
    }
    // The next level of a building, or how far it is.
    improve(e) {
      const next = kit.nextFor(e, this.game.state);
      if (e.kind === 'nest' || !next) return '';
      if (isFence(e.kind) ? next.busy : e.improvement)
        return `<button class="p-do main wide" data-act="cancelImprove">${icon('ChevronsUp', 22)}<span>${y('Level ', 'Niveau ') + roman[next.level]} · <b data-live="improve"></b> · ${y('Cancel', 'Annuler')}</span></button>`;
      const level = next.level - 1;
      return `<button class="p-do main wide" data-act="improve" data-price='${JSON.stringify(next.cost)}'>${next.age > this.side.age ? icon('Lock', 18) : icon('ChevronsUp', 22)}<span>${y('Upgrade ', 'Améliorer ') + roman[next.level]}${next.age > this.side.age ? ` · ${y('Age ', 'Âge ') + roman[next.age]}` : this.price(next.cost)}<small>${kit.gains(e.kind, level)[0]}</small></span></button>`;
    }
    otherPanel(e) {
      const g = this.game,
        foe = e.team !== WILD && !friends(g.state, e.team, ME);
      if (isResource(e.kind)) {
        const n = this.jobs[e.kind].filter((w) => w.target === e.id).length;
        return `${this.who(e, about(e.kind).name, `<span data-live="amount"></span> · ${workers(n)}`)}
  <div class="p-orders two">${this.order('fetch', art('worker'), y('Send a worker', 'Envoyer une ouvrière'), 'main')}</div>`;
      }
      const strike = g.troops.length && (foe || e.kind === 'relic');
      return `${this.who(e, about(e.kind).name, e.team === WILD ? about(e.kind).desc : foe ? kit.colonyName(e.team) : y('Your ally', 'Votre alliée'))}
  ${strike ? `<div class="p-orders two">${this.order('strike', `<img alt="" src="${kit.file('art/command-attack.webp')}">`, foe ? y('Attack this', 'Attaquer ceci') : y('Take it with the army', 'La prendre avec l’armée'), 'main fire')}</div>` : ''}`;
    }

    /* ---- While something is placed or aimed ---- */

    strip() {
      const g = this.game,
        q = g.mode === 'fence' ? g.fencePlacement() : undefined,
        b = !q && isBuilding(g.mode) && g.mode,
        text = q
          ? this.fenceText(q)
          : b
            ? `<b>${about(b).name}</b> ${b === 'lodge' ? y('Choose a glowing trunk', 'Choisissez un tronc lumineux') : y('Drag it to a green place', 'Faites-la glisser sur le sol vert')}`
            : kit.hints()[g.mode],
        yes = q ? q.list.length : b && g.touch;
      return `<div class="p-strip"><p>${text}</p><div><button class="no" data-act="reset">${icon('X', 20)}${y('Cancel', 'Annuler')}</button>${yes ? `<button class="yes" data-act="confirm">${icon('Check', 22)}${y('Build here', 'Construire ici')}${this.price(q ? q.cost : about(b).cost)}</button>` : ''}</div></div>`;
    }

    /* ---- One idea for the next step ---- */

    // Only a suggestion: nothing happens until the player presses it. Settings can switch it off.
    idea() {
      const g = this.game,
        s = g.state,
        me = this.side;
      if (!settings.tips || !g.nest || !playing(s, ME)) return;
      const mine = this.mine,
        queue = this.queue,
        have = (k) => mine.filter((e) => e.kind === k).length,
        coming = (k) => queue.filter((q) => q.kind === k).length,
        can = (k) => about(k, me.age).age <= me.age && !this.lacks(k === 'fence' ? g.fenceCost : about(k, me.age).cost),
        room = me.pop < me.cap,
        limit = groundOf(s).limit,
        idle = this.jobs.idle.length,
        force = g.troops.length + ANTS.filter((k) => k !== 'worker').reduce((n, k) => n + coming(k), 0),
        shrine = mine.some((e) => e.kind === 'shrine');
      const ideas = [
        [idle, 'work', idle === 1 ? y('A worker has nothing to do', 'Une ouvrière n’a rien à faire') : y('Some workers have nothing to do', 'Des ouvrières n’ont rien à faire'), y('Put to work', 'Au travail')],
        [!room && me.cap < limit && can('nursery') && !mine.some((e) => e.kind === 'nursery' && !done(e)), 'plan:nursery', y('There is no room for more ants', 'Il n’y a plus de place'), this.named('nursery')],
        [!have('barracks') && can('barracks'), 'plan:barracks', y('You need a barracks for fighters', 'Il faut une caserne pour combattre'), this.named('barracks')],
        [room && have('worker') + coming('worker') < 10 && coming('worker') < 2 && can('worker'), 'make:worker', y('More workers gather more', 'Plus d’ouvrières récoltent plus'), y('Train one', 'En former une')],
        [!have('farm') && can('farm'), 'plan:farm', y('A farm makes food by itself', 'Une ferme produit seule de la nourriture'), this.named('farm')],
        [room && have('barracks') && force < 8 && can('soldier'), 'make:soldier', y('Your nest needs defenders', 'Votre nid a besoin de défense'), y('Train one', 'En former une')],
        [s.time > 25 && !sections(s, ME).length && can('fence'), 'plan:fence', y('A fence slows the enemy down', 'Une clôture ralentit l’ennemi'), this.named('fence')],
        [me.age < 3 && !coming('age') && can('age'), 'make:age', y('You can reach the next age now', 'Vous pouvez changer d’âge'), this.named('age')],
        [me.age > 1 && !shrine && can('shrine'), 'plan:shrine', y('A shrine gives you royal powers', 'Un sanctuaire donne des pouvoirs'), about('shrine').name],
        [room && have('barracks') && force < 16 && can('soldier'), 'make:soldier', y('Make your army bigger', 'Agrandissez votre armée'), y('Train one', 'En former une')],
        [g.troops.length >= 14, 'army', y('Your army is strong enough to attack', 'Votre armée peut attaquer'), y('Army', 'Armée')],
      ];
      return ideas.find(([when, act]) => when && !((this.hushed.get(act.replace(':', '-')) ?? 0) > s.time));
    }

    /* ---- The first battle ---- */

    // It is learned by doing it: a line says what to tap, the button for it glows, and the next
    // line comes when that is done. The battle goes on meanwhile.
    teach() {
      ((this.steps = ['worker', 'farm', 'soldier', 'army']), this.refresh(true));
    }
    learned(step) {
      if (this.steps?.[0] !== step) return;
      this.steps.shift();
      if (!this.steps.length) ((this.steps = undefined), notice(y('Well done! Now the forest is yours to win.', 'Bravo ! À vous de conquérir la forêt.'), 3200));
      sound('ready');
    }
    lesson(view) {
      const g = this.game,
        step = this.steps?.[0];
      // Building and training show in the colony, whichever way they were ordered.
      if (step === 'farm' && (this.jobs.build.length || this.mine.some((e) => !done(e)))) this.learned(step);
      if (step === 'soldier' && this.queue.some((q) => isAnt(q.kind) && q.kind !== 'worker')) this.learned(step);
      const now = this.steps?.[0] ?? '';
      if (this.root.dataset.step !== now) this.root.dataset.step = now;
      // While a building is placed, the strip says what to do.
      if (!now || view === 'strip') return '';
      const text = {
        worker: () =>
          this.sheet === 'workers'
            ? y('Tap <b>Send one</b> next to what you need.', 'Touchez <b>En envoyer une</b> à côté de ce qu’il vous faut.')
            : y('Tap <b>Workers</b>. They bring food, leaves and amber.', 'Touchez <b>Ouvrières</b>. Elles rapportent nourriture, feuilles et ambre.'),
        farm: () =>
          this.sheet === 'build'
            ? y('Tap <b>Farm</b>. It makes food by itself.', 'Touchez <b>Ferme</b>. Elle produit seule de la nourriture.')
            : y('A colony needs food. Tap <b>Build</b>.', 'Une colonie a besoin de nourriture. Touchez <b>Construire</b>.'),
        soldier: () =>
          this.sheet === 'train'
            ? y('Tap <b>Soldier</b>, as often as you like.', 'Touchez <b>Soldat</b>, autant de fois que vous voulez.')
            : y('Now you need fighters. Tap <b>Train</b>.', 'Il vous faut des combattantes. Touchez <b>Former</b>.'),
        army: () =>
          view === 'panel' && g.units.some((u) => u.kind !== 'worker')
            ? y('Tap a place on the map and they go there. When you are many, tap <b>Attack the enemy</b>.', 'Touchez un endroit de la carte, elles y vont. Quand vous serez nombreux, touchez <b>Attaquer l’ennemi</b>.')
            : y('Tap <b>Army</b> to lead your fighters.', 'Touchez <b>Armée</b> pour mener vos combattantes.'),
      }[now]();
      return `<div class="p-coach"><u>${5 - this.steps.length}/4</u><p>${text}</p><button class="p-x" data-act="enough" aria-label="${y('Stop the lesson', 'Arrêter le tutoriel')}">${icon('X', 16)}</button></div>`;
    }

    /* ---- Every tenth of a second ---- */

    refresh(now = false) {
      const g = this.game,
        t = performance.now();
      if (!now && t - this.stamp < 90) return;
      this.stamp = t;
      (this.meet(), this.numbers());
      const shrine = this.mine.some((e) => e.kind === 'shrine' && done(e)),
        nav = this.root.querySelectorAll('.p-nav button'),
        idle = this.jobs.idle.length;
      for (const k of ['surge', 'summon']) this.root.querySelector('#' + k).hidden = !shrine;
      // Something else was selected on the map, or a place is being chosen: the sheet closes.
      if (g.mode || (g.selected !== this.last && g.selected.length)) ((this.sheet = undefined), (this.asking = this.asking && !g.mode));
      this.last = g.selected;
      const view = g.mode ? 'strip' : this.sheet ? 'sheet' : g.selected.length ? 'panel' : '';
      if (this.root.dataset.view !== view) this.root.dataset.view = view;
      const lesson = this.lesson(view);
      this.draw('.p-panel', (view ? lesson : '') + (view === 'strip' ? this.strip() : view === 'sheet' ? this[this.sheet + 'Sheet']() : view === 'panel' ? this.panel() : ''));
      // One idea stays for a while, so it does not change under the finger.
      if (view || this.steps) this.thought = undefined;
      else if (now || !(t - this.thoughtAt < 700)) ((this.thought = this.idea()), (this.thoughtAt = t));
      const idea = this.thought;
      this.draw('.p-advice', !view && lesson ? lesson : idea ? `<button class="idea" data-act="${idea[1]}"><span>${idea[2]}</span><b>${idea[3]}</b></button><button class="p-x" data-act="hush:${idea[1].replace(':', '-')}" aria-label="${y('Not now', 'Pas maintenant')}">${icon('X', 16)}</button>` : '');
      nav.forEach((b, i) => {
        const on = [this.sheet === 'build', this.sheet === 'train', this.sheet === 'workers', !this.sheet && !g.mode && g.units.some((u) => u.kind !== 'worker')][i],
          n = [0, this.queue.length, idle, g.troops.length][i],
          mark = b.lastElementChild;
        (b.setAttribute('aria-pressed', on), mark.textContent !== String(n) && (mark.textContent = n), (mark.hidden = !n), mark.classList.toggle('alarm', i === 2));
      });
      this.live();
    }
    // The numbers that change all the time are written into the panel without drawing it again.
    live() {
      const g = this.game,
        e = g.selected[0],
        put = (name, text) => {
          for (const x of this.root.querySelectorAll(`[data-live="${name}"]`)) x.textContent !== text && (x.textContent = text);
        };
      put('pop', this.side.pop + '/' + this.side.cap);
      if (e) {
        const sum = (k) => g.selected.reduce((n, u) => n + (u[k] ?? 0), 0),
          bar = this.root.querySelector('[data-live="life"]');
        if (bar) bar.style.width = percent(isResource(e.kind) ? e.amount / e.maxHp : done(e) ? sum('hp') / sum('maxHp') : e.progress);
        put('amount', Math.ceil(e.amount ?? 0) + y(' remaining', ' en réserve'));
        const work = isFence(e.kind) ? kit.nextFor(e, g.state)?.busy?.improvement : e.improvement;
        work && put('improve', percent(1 - work.left / work.total));
      }
      for (const x of this.root.querySelectorAll('[data-part]')) {
        const [id, index] = x.dataset.part.split('-').map(Number),
          q = g.state.entities.find((u) => u.id === id)?.queue?.[index];
        x.style.width = percent(q ? 1 - q.left / q.total : 0);
      }
      // What cannot be paid now is dark, and the missing part of the price is red.
      const cost = (x) => (x.dataset.price ? JSON.parse(x.dataset.price) : x.dataset.kind === 'fence' ? g.fenceCost : about(x.dataset.kind, this.side.age).cost);
      for (const x of this.root.querySelectorAll('.p-card, .p-do[data-price]')) {
        const price = cost(x),
          full = isAnt(x.dataset.kind) && this.side.pop >= this.side.cap;
        x.classList.toggle('short', this.lacks(price) || full);
        for (const b of x.querySelectorAll('[data-cost]')) b.classList.toggle('red', this.side[b.dataset.cost] < (price[b.dataset.cost] ?? 0));
      }
    }
  };
