// The screens inside a match: walk-in, half-time cards, jumping in late, replay frame. And the extra buttons of lobby, warm-up and results. Owner: interface.
import { BOOSTS } from '../data/boosts.js';
import { heroOf } from '../data/heroes.js';
import { TEAMS } from '../data/modes.js';
import { TEXT, fill } from '../data/strings.js';
import { FLOW } from '../data/tuning.js';
import { css, el, flag, kick, show, svg, text } from './dom.js';
import { lateOffer } from './logic.js';

const button = (cls, icon, label, onclick) => { const t = el('span', {}, label), b = el('button.lf-b' + cls, { type: 'button', onclick }, svg(icon), t); b.label = t; return b; };

/** @param {{ stage:any, client:any, hud:any, sound:(name:string)=>void, act:(name:string,data?:any)=>Promise<any>, go:(what:string)=>void }} o */
export function createMoments({ stage, client, hud, sound, act, go }) {
  const root = el('div.lf-moments'), top = el('div.lf-docks');
  stage.layer('hud').append(root); stage.layer('top').prepend(top);
  const person = (r) => { const f = el('span.lf-face-p'); hud.setFace(f, r.hero); return el('li' + (r.seat >= 0 && r.slot === client.me ? '.me' : ''), {}, f, el('span', {}, el('bdi', {}, r.name), el('small', {}, heroOf(r.hero).name))); };

  // ---- walk-in
  const intro = { names: [el('b'), el('b')], lists: [el('ul'), el('ul')], series: el('small') };
  intro.node = el('div.lf-intro', { hidden: true }, ...[0, 1].map((i) => el(`section.lf-intro-t.lf-team${i}`, { style: `--c:${TEAMS[i].color}` }, el('small', {}, TEXT.intro.the), intro.names[i], intro.lists[i])), el('b.lf-vs', {}, TEXT.intro.vs), intro.series);

  // ---- half-time
  const half = { title: el('h2', {}, TEXT.half.title), score: el('b.lf-half-s'), ring: el('span.lf-ring8', {}, el('b')), sub: el('p'), cards: el('div.lf-cards'), others: el('ul.lf-picked') };
  half.node = el('div.lf-halftime', { hidden: true }, el('header', {}, half.title, half.score, half.ring), half.sub, half.cards, half.others);
  let focus = 0, dealt = '', chosen = null;
  /** cards on the table right now, mine */
  const hand = () => { const d = client.net.shared?.draft; return d && client.me >= 0 ? d.seats[client.me] : null; };
  function choose(i) {
    const row = hand();
    if (!row || row.picked || chosen !== null || !row.cards[i]) return;
    chosen = i; sound('pick');
    act('card', { i }).catch(() => { chosen = null; });
    drawCards();
  }
  function drawCards() {
    const row = hand(), key = row ? row.cards.join() : '';
    if (key !== dealt) {
      dealt = key; focus = 0; chosen = null;
      half.cards.replaceChildren(...(row?.cards ?? []).map((id, i) => {
        const b = BOOSTS[id];
        const c = el('button.lf-card' + (b.wild ? '.wild' : ''), { type: 'button', style: `--i:${i}`, onclick: () => choose(i) }, el('span.lf-card-i', {}, svg(b.icon)), b.wild ? el('em', {}, TEXT.half.wild) : null, el('b', {}, b.name), el('p', {}, b.text), b.price ? el('small', {}, b.price) : null, el('kbd.lf-key', {}, String(i + 1)));
        c.addEventListener('pointerenter', () => { focus = i; mark(); });
        return c;
      }));
      if (row) sound('open');
    }
    mark();
  }
  function mark() {
    const row = hand(), at = row?.picked ? row.cards.indexOf(row.picked) : chosen;
    [...half.cards.children].forEach((n, i) => { flag(n, 'data-focus', i === focus && at === null); flag(n, 'data-took', i === at); flag(n, 'data-gone', at !== null && at !== undefined && i !== at); });
  }

  // ---- late guests and watchers
  const late = { title: el('b'), sub: el('p'), join: button('.lf-b1', 'boot', TEXT.late.join, () => jump()), watch: button('.lf-b3', 'eye', TEXT.late.watch, () => { small = true; sound('tap'); act('watch').catch(() => {}); }) };
  late.node = el('div.lf-late', { hidden: true }, late.title, late.sub, late.join, late.watch);
  let small = false, jumping = false;
  function jump() {
    if (jumping) return;
    jumping = true; sound('start');
    const offer = lateOffer(client.live.roster);
    act('jumpIn', offer ? { slot: offer.slot } : {}).catch(() => {}).finally(() => { jumping = false; });
  }

  // ---- replay
  const replay = { votes: el('small'), skip: button('.lf-b2', 'skip', TEXT.replay.skip, () => skip()), title: el('b', {}, TEXT.replay.title) };
  replay.node = el('div.lf-replay', { hidden: true }, el('i'), el('i'), el('span.lf-rec', {}, el('i'), replay.title), el('div.lf-skip', {}, replay.votes, replay.skip));
  let asked = false;
  function skip() {
    sound('tap');
    if (client.replay.pinned || client.live.phase !== 'goal') { client.replay.stop(); return go('replayEnd'); }
    if (client.me < 0) return void client.replay.stop();
    if (!asked) { asked = true; act('skip').catch(() => {}); }
  }
  root.append(intro.node, half.node, late.node, replay.node);

  // ---- warm-up bar, buttons of the lobby and of the results
  const warm = { back: button('.lf-b2', 'left', TEXT.lobby.back, () => go('lobby')), ready: button('.lf-b1', 'check', TEXT.lobby.ready, () => { const L = client.net.shared?.lobby, me = client.net.me; sound('ready'); if (client.net.isHost) act('start'); else act('ready', { ready: !L?.seats?.[me?.id]?.ready }); }), hint: el('span', {}, TEXT.lobby.warmHint) };
  warm.node = el('div.lf-warm', { hidden: true }, warm.back, el('div', {}, el('b', {}, TEXT.phases.warmup), warm.hint), warm.ready);
  root.append(warm.node);
  const dock = { warm: button('.lf-b2', 'ball', TEXT.lobby.warm, () => go('warmup')), keeper: button('.lf-b3', 'hand', TEXT.lobby.keeper, () => { const m = client.net.shared?.match, on = !m?.keepers?.includes(client.net.me?.id); sound('pick'); act('keeper', { on }).catch(() => {}); }), names: button('.lf-b3', 'dice', TEXT.lobby.names, () => { sound('tap'); act('reroll').catch(() => {}); }), gear: button('.lf-b3.lf-only-icon', 'gear', TEXT.lobby.settings, () => go('settings')) };
  dock.node = el('div.lf-dock', { hidden: true }, dock.warm, dock.keeper, dock.names, dock.gear);
  const end = { best: button('.lf-b2', 'play', TEXT.replay.again, () => go('best')), career: button('.lf-b3', 'trophy', TEXT.career.open, () => go('career')) };
  end.node = el('div.lf-dock.lf-dock-end', { hidden: true }, end.best, end.career);
  top.append(dock.node, end.node);

  /** Put a dock beside or above the footer of the stage, whatever the shape of the screen is. */
  function park(node, foot) {
    const f = stage.root.querySelector(foot), box = stage.root.getBoundingClientRect(), form = stage.root.dataset.form;
    if (!f) return;
    const r = f.getBoundingClientRect();
    if (form === 'tall') { css(node, 'left', r.left - box.left + 'px'); css(node, 'width', r.width + 'px'); css(node, 'top', r.top - box.top + 'px'); css(node, 'bottom', 'auto'); }
    else {
      const h = form === 'short' ? stage.root.querySelector('.st-lobby-h')?.getBoundingClientRect() : null, left = h ? h.right + 10 : r.left;
      css(node, 'left', left - box.left + 'px'); css(node, 'width', 'auto'); css(node, 'top', 'auto'); css(node, 'bottom', box.bottom - r.bottom + 'px');
    }
    flag(node, 'data-form', form);
  }

  return {
    root, choose, hand, skip, jump,
    /** Keys and gamepad while no body listens: digits, left, right, ok. @returns {boolean} used */
    menu(what, i) {
      if (!half.node.hidden && hand() && !hand().picked) {
        const n = hand().cards.length;
        if (what === 'digit') choose(i); else if (what === 'ok') choose(focus); else if (what === 'left' || what === 'right') { focus = (focus + (what === 'left' ? n - 1 : 1)) % n; sound('tap'); mark(); }
        return true;
      }
      if (!replay.node.hidden && what === 'ok') { skip(); return true; }
      if (!late.node.hidden && what === 'ok') { jump(); return true; }
      return false;
    },
    /** Shared state changed or the screen did. screen: what is on it now */
    changed(screen) {
      const net = client.net, m = net.shared?.match, L = net.shared?.lobby, me = net.me;
      show(dock.node, screen === 'lobby');
      if (screen === 'lobby') {
        const team = L?.seats?.[me?.id]?.team ?? 0, own = m?.keepers?.[team], mine = !!me && own === me.id, other = own && !mine ? net.players.find((p) => p.id === own)?.name : null;
        text(dock.keeper.label, mine ? TEXT.lobby.keeperOn : other ? fill(TEXT.lobby.keeperBy, { name: other }) : TEXT.lobby.keeper);
        flag(dock.keeper, 'data-on', mine); dock.keeper.disabled = !!other; show(dock.keeper, Array.isArray(m?.keepers)); show(dock.names, net.isHost);
        requestAnimationFrame(() => park(dock.node, '.st-lobby-f'));
      }
      const r = L?.results;
      show(end.node, screen === 'results');
      if (screen === 'results') { show(end.best, !!r?.replay && client.replay.has(r.replay)); requestAnimationFrame(() => park(end.node, '.st-results-f')); }
      show(warm.node, screen === 'warmup');
      if (screen === 'warmup') { const ready = !!L?.seats?.[me?.id]?.ready; text(warm.ready.label, net.isHost ? TEXT.lobby.start : ready ? TEXT.lobby.readyNow : TEXT.lobby.ready); flag(warm.ready, 'data-on', !net.isHost && ready); }
      if (client.live.phase === 'half') drawCards();
    },
    relayout(screen) { if (screen === 'lobby') park(dock.node, '.st-lobby-f'); if (screen === 'results') park(end.node, '.st-results-f'); },
    frame(f, live, screen) {
      const net = client.net, m = live.info, play = screen === 'play', phase = live.phase, L = net.shared?.lobby;
      // Walk-in
      const walking = play && phase === 'intro';
      if (walking && intro.node.hidden) {
        intro.lists.forEach((n, t) => n.replaceChildren(...live.roster.filter((r) => r.team === t).map(person)));
        const s = m?.series ?? [0, 0]; text(intro.series, s[0] + s[1] ? fill(TEXT.lobby.series, { a: s[0], b: s[1] }) : '');
      }
      show(intro.node, walking && !!m);
      if (walking && m) m.names.forEach((n, i) => text(intro.names[i], n));
      // Half-time
      const resting = play && phase === 'half', draft = net.shared?.draft, row = hand();
      if (resting && half.node.hidden) { dealt = ''; drawCards(); }
      if (!resting && dealt) { dealt = ''; chosen = null; }
      show(half.node, resting);
      if (resting && m) {
        text(half.score, m.score[0] + ' : ' + m.score[1]);
        const left = draft ? Math.max(0, (draft.until - net.time()) / 1000) : 0, H = TEXT.half, meRow = live.roster.find((r) => r.slot === client.me), behind = meRow ? m.score[1 - meRow.team] - m.score[meRow.team] : 0;
        show(half.ring, !!draft); text(half.ring.firstChild, String(Math.ceil(left))); css(half.ring, '--v', (left / FLOW.halfPick).toFixed(3)); flag(half.ring, 'data-low', left < 3);
        const picked = row?.picked ? BOOSTS[row.picked]?.name : null;
        text(half.sub, !draft ? H.walk : picked ? fill(H.took, { card: picked }) : row ? (row.cards.length > 3 && behind > 0 ? fill(H.trail, { n: behind }) : H.pick) : client.me >= 0 ? H.keeper : H.watch);
        flag(half.node, 'data-walk', !draft);
        mark();
        const list = Object.entries(draft?.seats ?? {}).filter(([slot, x]) => x.picked && +slot !== client.me), key = list.map(([s, x]) => s + x.picked).join();
        if (half.others.dataset.k !== key && draft) {
          half.others.dataset.k = key;
          half.others.replaceChildren(...list.map(([slot, x]) => { const w = hud.who(+slot); return el('li' + (BOOSTS[x.picked]?.wild ? '.wild' : ''), { style: `--c:${w.color}` }, el('bdi', {}, w.name), svg(BOOSTS[x.picked]?.icon ?? 'star'), el('span', {}, BOOSTS[x.picked]?.name ?? '')); }));
          const last = half.others.lastElementChild; if (last) kick(last, [{ scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 200 });
        }
      }
      // Late guests
      const outside = play && client.me < 0 && L?.phase === 'play' && phase !== 'end' && !!m;
      if (!outside) small = false;
      show(late.node, outside && !f.replay);
      if (outside) {
        const offer = lateOffer(live.roster), T = TEXT.late;
        flag(late.node, 'data-small', small); flag(late.node, 'data-full', !offer);
        text(late.title, small ? T.watching : offer ? fill(T.title, { team: TEAMS[offer.team].name }) : T.full); css(late.node, '--c', offer ? TEAMS[offer.team].color : 'var(--lf-gold)');
        const pick = heroOf(L.seats?.[net.me?.id]?.pick), label = offer ? T.join + (small ? '' : ' ' + (offer.keeper ? T.keeper : fill(T.as, { hero: pick.name }))) : '';
        text(late.join.label, label); show(late.join, !!offer); show(late.watch, !small && !!offer); text(late.sub, offer ? '' : T.next); show(late.sub, !offer);
      }
      // Replay
      const showing = f.replay;
      if (showing && replay.node.hidden) asked = false;
      show(replay.node, showing);
      if (showing) {
        const best = !!client.replay.pinned, need = m?.skipNeed ?? 1, votes = m?.skipVotes ?? 0;
        text(replay.title, best ? TEXT.replay.best : TEXT.replay.title); text(replay.skip.label, best ? TEXT.results.closeBest : asked ? TEXT.replay.skipped : TEXT.replay.skip);
        text(replay.votes, !best && need > 1 ? votes + ' / ' + need : ''); flag(replay.skip, 'data-on', asked);
      }
    },
    dispose() { root.remove(); top.remove(); },
  };
}
