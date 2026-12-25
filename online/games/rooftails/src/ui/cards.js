// The cards between the action: role, reveal captions, round score, podium, waiting for the network.
import { AWARDS, BLASTERS, GADGETS, PERKS, POINTS, kindName, levelOf, offered } from '../core/tables.js';
import { TEXT, fill } from '../strings.js';
import { css, el, flag, html, onTap, rows, show, text } from './dom.js';
import { icon } from './icons.js';
import { button, faceOf } from './menus.js';
import { createTour } from './news.js';

const R = TEXT.results, TABLES = { perk: PERKS, blaster: BLASTERS, gadget: GADGETS };
const minutes = (s) => (s >= 60 ? Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0') : Math.round(s) + ' s');
/** Line on an award card. n is the number behind it, seconds for times */
export const awardLine = (award, n = 0) => fill(award.line, { n: Math.round(n), time: minutes(n) });
/** What may be chosen on the role card. Rows that are not ready never show, one row is no choice. */
export const choicesFor = (role) => (role === 'hider' ? [['perk', PERKS]] : role === 'patrol' ? [['blaster', BLASTERS], ['gadget', GADGETS]] : []).map(([key, list]) => [key, offered(list)]).filter(([, list]) => list.length > 1);

/** Two captions of a reveal stop: who it was, and the best story about it. The first name is always the hider's. */
export function revealLines(stop, seats, meSeat, world) {
  const V = TEXT.reveal, prop = kindName(stop.kind, world), who = seats.find((s) => s.seat === stop.seat), by = seats.find((s) => s.seat === stop.by), mine = stop.by === meSeat, lines = mine ? V.byYou : V, a = { by: by?.name ?? '', prop, name: who?.name ?? '' };
  const story = by && stop.looked >= 2 ? fill(lines.looked, { ...a, n: Math.round(stop.looked) }) : by && stop.walked > 1 ? fill(lines.passed, { ...a, n: stop.walked }) : by && stop.walked === 1 ? fill(lines.passedOnce, a) : V.quiet;
  return { name: stop.seat === meSeat ? '' : a.name, line: stop.seat === meSeat ? fill(V.you, a) : fill(V.was, a), story };
}

/** @param {{parent:HTMLElement, act:(name:string, data?:any) => void, tap:(n?:string) => void, playable:string[], looks:Record<string, any>, gear:(key:string, i:number) => void}} o */
export function createCards({ parent, act, tap, playable, looks, gear }) {
  // ---- role ----
  const card = el('rt-card rt-panel', parent), face = el('rt-face', card), cardT = el('rt-h', card), cardP = el('', card, 'p'), cardG = el('', card, 'small'), cardW = el('rt-dim', card), picks = el('rt-picks', card);
  let picked = '', offers = [];
  /** Take the n-th card of the first row, for the number keys */
  const pick = (n) => {
    const [what, items] = offers[0] ?? [], i = items?.[n] ? TABLES[what].indexOf(items[n]) : -1;
    if (i >= 0) tap('pick'), gear(what, i);
  };
  function role(f, chosen) {
    const { me, match } = f, on = match.phase === 'role', R2 = TEXT.roles[me.role] ?? TEXT.roles.watch;
    show(card, on);
    if (!on) return void ((picked = ''), (offers = []));
    html(face, faceOf({ looks: f.seats.find((s) => s.me)?.looks ?? [0], seat: 'me' }, { form: me.role === 'patrol' ? 'patrol' : me.role === 'ghost' || me.role === 'watch' ? 'ghost' : 'cat', mood: me.role === 'patrol' ? 'sly' : 'happy' }));
    text(cardT, R2.title);
    text(cardP, R2.line);
    text(cardG, R2.goal);
    const team = f.seats.filter((s) => !s.me && s.role === me.role), foes = f.seats.filter((s) => s.role === 'patrol'), names = (l) => l.slice(0, 3).map((s) => s.name).join(', ') + (l.length > 3 ? ' +' + (l.length - 3) : '');
    text(cardW, (match.golden ? fill(TEXT.card.golden, { x: POINTS.golden }) + '  ' : '') + (me.role === 'patrol' ? (team.length ? fill(TEXT.card.with, { names: names(team) }) : '') : foes.length ? fill(TEXT.card.against, { names: names(foes) }) : ''));
    const list = (offers = choicesFor(me.role)), key = me.role + JSON.stringify(chosen);
    show(picks, list.length > 0);
    if (key === picked) return;
    picked = key;
    picks.replaceChildren();
    for (const [what, items] of list) {
      const row = el('', picks);
      row.setAttribute('role', 'radiogroup');
      row.setAttribute('aria-label', TEXT.card[what]);
      items.forEach((item) => {
        const i = TABLES[what].indexOf(item), b = el('rt-pick', row, 'button', icon(item.id));
        el('', b, 'span').append(item.name);
        if (item.line) el('', b, 'small').append(item.line);
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(i === chosen[what]));
        onTap(b, () => (tap('pick'), gear(what, i)));
      });
    }
  }

  // ---- reveal ----
  const film = el('rt-film', parent), cap = el('rt-caption', film), skip = button(film, 'rt-bt rt-skip', TEXT.play.skip, 'skip', () => (tap(), act('skip')));
  const tour = createTour();
  let stopNow = -1;
  function reveal(f) {
    const { match } = f, on = match.phase === 'reveal', list = match.reveal ?? [];
    show(film, on);
    const i = tour(match, f.clock).n;
    if (!on) return void (stopNow = -1);
    if (i === stopNow && cap.childElementCount) return;
    stopNow = i;
    cap.replaceChildren();
    if (i < 0) return;
    const lines = revealLines(list[i], f.seats, f.me.seat, match.world), b = el('', cap, 'b');
    if (lines.name) {
      el('', b, 'em').append(lines.name);
      b.append(lines.line.slice(lines.line.indexOf(lines.name) + lines.name.length));
    } else b.append(lines.line);
    el('', cap, 'small').append(lines.story);
  }

  // ---- round score ----
  const over = el('rt-over', parent), score = el('rt-score rt-panel', over), scoreH = el('rt-score-h', score), scoreT = el('rt-h', scoreH), scoreR = el('', scoreH, 'small'), ranks = el('rt-ranks', score), jokes = el('rt-jokes', score), next = el('rt-next', score), nextT = el('', next, 'span'), nextS = el('', next, 'small');
  let shown = null, since = 0;
  const seatOf = (f, i) => f.seats.find((s) => s.seat === i);
  function results(f) {
    const { match, me } = f, r = match.result, on = match.phase === 'score' && !!r;
    show(over, on);
    if (!on) return void (shown = match.phase === 'podium' ? shown : null);
    if (shown !== match.round) {
      shown = match.round;
      since = 0;
      ranks.replaceChildren();
      ranks.__rows = null;
      ranks.scrollTop = 0;
    }
    since += f.dt;
    flag(over, 'winner', r.winner);
    text(scoreT, TEXT.over[r.winner] ?? '');
    text(scoreR, fill(R.round, { n: match.round, of: match.rounds }));
    const p = Math.min(1, Math.max(0, (since - 0.7) / 0.9));
    rows(ranks, r.rows, (x) => x.seat, () => el('rt-rank', null, 'div', '<span class="rt-num"></span><span class="rt-face"></span><b></b><em></em><strong></strong>'), (n, x, i) => {
      const s = seatOf(f, x.seat), [num, pic, name, gain, sum] = n.children;
      css(n, '--n', Math.min(i, 8));
      text(num, i + 1);
      if (s) html(pic, faceOf(s));
      text(name, x.seat === me.seat ? TEXT.lobby.you : (s?.name ?? '?'));
      text(gain, x.gain > 0 ? fill(TEXT.hud.points, { n: Math.round(x.gain * (p || 0.001)) || (p >= 1 ? x.gain : 0) }) : '');
      flag(gain, 'up', x.gain > 0);
      text(sum, Math.round(x.score - x.gain * (1 - p)));
      flag(n, 'me', x.seat === me.seat);
    });
    const mine = r.rows.find((x) => x.seat === me.seat), says = [...(mine?.notes ?? []).filter((v) => typeof v === 'string').slice(0, 1)];
    if (r.hurt > 0) says.push(fill(R.harmed, { n: r.hurt }));
    rows(jokes, says, (v, i) => i, () => el(''), (n, v) => text(n, v));
    const role2 = r.next?.[me.seat];
    show(next, !!role2);
    if (role2) {
      css(next, '--c', role2 === 'patrol' ? 'var(--rt-patrol)' : 'var(--rt-hider)');
      css(next, '--ci', role2 === 'patrol' ? 'var(--rt-on-patrol)' : 'var(--rt-on-hider)');
      text(nextT, R.next[role2]);
      text(nextS, fill(R.startsIn, { n: Math.max(0, Math.ceil(match.left)) }));
    }
  }

  // ---- podium ----
  const pod = el('rt-pod', parent), podH = el('rt-pod-h', pod), podT = el('rt-h', podH), podS = el('', podH, 'small'), awards = el('rt-awards', pod), xp = el('rt-xp', pod), xpA = el('', xp, 'b'), xpBar = el('', xp, 'i'), xpB = el('', xp, 'span'), note = el('rt-pod-note', pod), buttons = el('rt-pod-f', pod);
  let voted = false, otherWorld = '';
  const again = button(buttons, 'rt-go', TEXT.play.again, 'refresh', () => (tap('start'), (voted = !voted), act('rematch', { vote: voted })));
  const other = button(buttons, 'rt-bt', '', 'swap', () => (tap('start'), (voted = true), act('rematch', { vote: true, world: otherWorld })));
  const leave = button(buttons, 'rt-bt', TEXT.play.lobby, 'home', () => (tap('close'), act('toLobby')));
  function podium(f, { profile, news, host }) {
    const { match, me } = f, r = match.result, on = match.phase === 'podium' && !!r;
    show(pod, on);
    if (!on) return void (voted = false);
    const first = r.rows[0], s = first && seatOf(f, first.seat), lobby = match.lobby ?? {}, humans = f.seats.filter((x) => !x.isBot && x.connected);
    text(podT, first?.seat === me.seat ? R.youWin : fill(R.winner, { name: s?.name ?? '' }));
    text(podS, r.hurt > 0 ? fill(R.harmed, { n: r.hurt }) : '');
    // Your own award first, the others by place
    const list = [...(r.awards ?? [])].sort((a, b) => (b.seat === me.seat) - (a.seat === me.seat));
    rows(awards, list, (a) => a.seat, () => el('rt-award rt-panel', null, 'div', '<span class="rt-face"></span><i></i><b></b><small></small>'), (n, a, i) => {
      const row = AWARDS.find((v) => v.id === a.id) ?? AWARDS.at(-1), who = seatOf(f, a.seat);
      css(n, '--n', Math.min(i, 6));
      if (who) html(n.children[0], faceOf(who));
      text(n.children[1], a.seat === me.seat ? TEXT.lobby.you : (who?.name ?? ''));
      text(n.children[2], row.name);
      text(n.children[3], awardLine(row, a.n));
      flag(n, 'me', a.seat === me.seat);
    });
    const lv = levelOf(profile.xp);
    text(xpA, news[0] ? fill(R.unlocked, { name: news.map((v) => v.name).slice(0, 2).join(', ') }) : fill(TEXT.hud.level, { n: lv.level }));
    css(xpBar, '--v', (lv.into / lv.need).toFixed(3));
    text(xpB, fill(R.xp, { n: lv.need - lv.into, next: lv.level + 1 }));
    const votes = Object.values(lobby.votes ?? {}).filter(Boolean).length;
    text(note, votes > 0 && humans.length > 1 ? fill(R.again, { n: votes, of: humans.length }) : match.left > 0 && match.left < 90 ? fill(R.auto, { n: Math.ceil(match.left) }) : '');
    again.setText(TEXT.play.again);
    flag(again, 'hot', !voted);
    otherWorld = playable.find((id) => id !== match.world) ?? '';
    show(other, playable.length > 1 && host);
    show(leave, host);
    other.setText(fill(TEXT.play.againOther, { world: looks[otherWorld]?.title ?? '' }));
  }

  // ---- waiting ----
  const veil = el('rt-veil rt-panel', parent), veilF = el('rt-face', veil), veilT = el('', veil), veilA = el('rt-h', veilT, 'b'), veilB = el('', veilT, 'small');
  veil.setAttribute('role', 'status');
  function waiting(f, joined) {
    const n = f.match.net, N = TEXT.net, host = f.seats.find((s) => s.isHost)?.name, kind = n === 'joining' ? 'joining' : n === 'reconnecting' ? 'reconnecting' : n === 'host-away' ? 'away' : '';
    show(veil, !!kind);
    if (!kind) return false;
    html(veilF, faceOf({ looks: f.seats.find((s) => s.me)?.looks ?? [0], seat: 'veil' }, { mood: kind === 'joining' ? 'happy' : 'sleep' }));
    text(veilA, kind === 'away' ? (host ? fill(N.away, { name: host }) : N.awayPlain) : N[kind]);
    text(veilB, kind === 'joining' ? N.joiningSub : kind === 'reconnecting' ? N.reconnectingSub : N.awaySub);
    return true;
  }
  return { role, pick, reveal, results, podium, waiting };
}
